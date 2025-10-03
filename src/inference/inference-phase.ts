import { storage, QUIZ_STATE, MODEL_FILE_NAME } from "../constants";
import { State } from "../main";
import {
  startSensorListeners,
  stopSensorListeners,
  getSensorData,
} from "../sensors/listener";
import { initializeSensors } from "../sensors/sensors";


// Interval for updating the fatigue prediction
const PREDICTION_UPDATE_INTERVAL = 10000; // 5 seconds

// Interval for collecting sensor data for predictions
let predictionInterval: NodeJS.Timeout | null = null;

// denotes vibration/fatigue levels
enum Level {
  HIGH = "HIGH",
  MEDIUM = "MEDIUM",
  LOW = "LOW",
  NONE = "NONE",
};

// Vibration state variables
let vibrationState = {
  level: Level.NONE,
	freq: 0.5,
	isVibrating: false,
	timerHandle: null as any
};

// Last prediction value
let lastPrediction: number = 0;

// Rolling window for sensor data statistics
const ROLLING_WINDOW_SIZE = 12; // 12 samples = 1 minute at 5-second intervals
let sensorDataWindow: any[] = [];

// Fatigue level thresholds
const FATIGUE_THRESHOLDS = {
  LOW: 1.0,
  MEDIUM: 2.0,
  HIGH: 3.0,
};

// Vibration control functions
function setFrequency(freq: number): void {
	vibrationState.freq = freq;
}

// schedules the next buzz (self-scheduling timeout oscillator)
function scheduleNextBuzz() {
  if (!vibrationState.timerHandle) return; // stopped
  const half = (1000 / vibrationState.freq / 2); 
  if (!vibrationState.isVibrating) {
    Bangle.buzz(half); // On half (auto-stops after 'half' ms)
  }
  vibrationState.isVibrating = !vibrationState.isVibrating;
  vibrationState.timerHandle = setTimeout(scheduleNextBuzz, half);
}


// starts the vibration based on the current vibrationState
function startVibration() {
  if (vibrationState.timerHandle) return; // already running
  vibrationState.isVibrating = false;     // first action will be ON
  vibrationState.timerHandle = setTimeout(scheduleNextBuzz, 0);
}



function stopVibration(): void {
  const h = vibrationState.timerHandle;
  vibrationState.timerHandle = null; // make scheduleNextBuzz exit on next entry
  if (h) clearTimeout(h);
  Bangle.buzz(0);
  vibrationState.isVibrating = false;
}

/**
 * Controls vibration patterns based on fatigue level
 * @param fatigueLevel The current fatigue level (LOW, MEDIUM, HIGH, NONE)
 */
function controlVibrationPattern(level: Level): void {
  if (vibrationState.level === level) return; // IMPORTANT: no churn if unchanged
  vibrationState.level = level;

  if (level === Level.LOW)    { setFrequency(1); startVibration(); }
  else if (level === Level.MEDIUM) { setFrequency(2); startVibration(); }
  else if (level === Level.HIGH)   { setFrequency(4); startVibration(); }
  else { stopVibration(); }
}

/**
 * Starts the inference phase after experiment completion
 * @param state Global application state
 */
export function startInferencePhase(state: State): void {
  console.log("Starting inference phase - real-time fatigue prediction");

  initializeSensors();
  // Update state to inference phase
  state.phase = QUIZ_STATE.INFERENCE;

  // Check if we have a trained model
  if (!isModelTrained()) {
    console.log("No trained model found. Cannot start inference phase.");
    drawModelMissingScreen();
    return;
  }

  // Start sensor data collection for predictions
  startSensorListeners();

  // Initialize vibration with low frequency
  setFrequency(1);

  // Start periodic predictions
  startPredictionInterval(state);
  console.log("Started the prediction interval!! Control returned to startInferencePhase()");

  // Draw initial inference screen
  drawInferenceScreen(0, "Initializing...");
}

/**
 * Checks if a trained linear regression model exists
 */
function isModelTrained(): boolean {
  try {
    const model = storage.readJSON(MODEL_FILE_NAME) as any;
    return model && model.weights && model.weights.length > 0;
  } catch (error) {
    console.log("Error checking for trained linear regression model:", error);
    return false;
  }
}

/**
 * Calculates mean and standard deviation for a specific sensor field across the rolling window
 */
function calculateSensorStats(fieldName: string): {
  mean: number;
  std: number;
} {
  console.log(`\n=== Calculating stats for ${fieldName} ===`);
  console.log(`Window size: ${sensorDataWindow.length}`);
  console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);

  if (sensorDataWindow.length === 0) {
    //console.log(`No data in window for ${fieldName}`);
    return { mean: 0, std: 0 };
  }

  // Show raw values from window
  const rawValues = sensorDataWindow.map((data) => data[fieldName]);
  console.log(`Raw values for ${fieldName}:`, rawValues);

  const values = sensorDataWindow
    .map((data) => {
      let value = data[fieldName];
      // Convert string numbers to actual numbers
      if (typeof value === "string" && !isNaN(parseFloat(value))) {
        value = parseFloat(value);
      }
      return value;
    })
    .filter((val) => {
      // For HRMheartRate, filter out 0 values as they indicate sensor not working
      if (fieldName === "HRMheartRate" && val === 0) {
        //console.log(`Filtering out 0 value for ${fieldName}`);
        return false;
      }
      const isValid =
        val !== undefined &&
        val !== null &&
        !isNaN(val) &&
        typeof val === "number";
      if (!isValid) {
        //console.log(`Invalid value filtered out: ${val} (${typeof val})`);
      }
      return isValid;
    });

  console.log(`Valid values for ${fieldName}:`, values);

  if (values.length === 0) {
    // For HRMheartRate, use a reasonable default when sensor is not working
    if (fieldName === "HRMheartRate") {
      console.log("HRMheartRate sensor not working, using default value");
      return { mean: 75, std: 10 }; // Typical resting heart rate with some variation
    }
    console.log(`No valid values for ${fieldName}, returning zeros`);
    return { mean: 0, std: 0 };
  }

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance =
    values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
    values.length;
  const std = Math.sqrt(variance);

  console.log(
   `Stats for ${fieldName}: mean=${mean.toFixed(3)}, std=${std.toFixed(3)}`
  );
  return { mean, std };
}

/**
 * Makes a fatigue prediction using the trained model and rolling window statistics
 */
function makeFatiguePrediction(sensorDataWindow: any[]): number {
  try {
    const model = storage.readJSON(MODEL_FILE_NAME) as any;
    if (!model || !model.weights || !model.bias || !model.features) {
      throw new Error("No valid model found");
    }

    // Check if we have enough data in the rolling window
    if (sensorDataWindow.length < Math.min(3, ROLLING_WINDOW_SIZE / 2)) {
      return 0;
    }

    // Calculate feature values based on the model's expected features
    const featureValues: number[] = [];

    console.log("Calculating features for:", model.features);
    for (let i = 0; i < model.features.length; i++) {
      const featureName = model.features[i];
      let value = 0;
      console.log(`\nProcessing feature ${i}: "${featureName}"`);

      try {
        if (featureName.startsWith("mean ")) {
          const sensorField = featureName.substring(5); // Remove "mean " prefix
          console.log(`Extracting mean for sensor field: "${sensorField}"`);
          const stats = calculateSensorStats(sensorField);
          value = stats.mean;
          console.log(`${featureName}: ${value}`);
        } else if (featureName.startsWith("std ")) {
          const sensorField = featureName.substring(4); // Remove "std " prefix
          console.log(`Extracting std for sensor field: "${sensorField}"`);
          const stats = calculateSensorStats(sensorField);
          value = stats.std;
          console.log(`${featureName}: ${value}`);
        } else {
          value = 0;
          console.log(`Unknown feature: ${featureName}`);
        }
        console.log(`Feature ${i} calculated: ${value}`);
        featureValues.push(value);
      } catch (error) {
        console.log(`Error calculating feature ${i} (${featureName}):`, error);
        featureValues.push(0);
      }
    }

    console.log(
      `Feature calculation complete. Array length: ${featureValues.length}`
    );


    console.log("\n=== PREDICTION CALCULATION ===");
    console.log("Model features:", model.features);
    console.log("Model weights:", model.weights);
    console.log("Model bias:", model.bias);
    console.log("Final feature values:", featureValues);
    console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);
    

    // Make prediction: bias + sum(weight_i * feature_i)
    const weights = model.weights as number[];
    const prediction = weights.reduce((soFar, w, i) => soFar + w * featureValues[i], Number(model.bias));

    console.log("Calculated prediction: ", prediction);
    
    return Math.max(0, prediction);
  } catch (error) {
    console.log("Error making fatigue prediction:", error);
    throw error;
  }
}

/**
 * Starts the interval for updating fatigue predictions
 */
function startPredictionInterval(state: State): void {
  // Clear any existing interval
  if (predictionInterval) {
    clearInterval(predictionInterval);
  }

  // Set up new interval for predictions
  predictionInterval = setInterval(() => {
    console.log("Starting new sensor data collection phase...");
    console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);
    if (state.phase !== QUIZ_STATE.INFERENCE) {
      // If we're no longer in inference phase, stop the interval
      if (predictionInterval) {
        clearInterval(predictionInterval);
        predictionInterval = null;
      }
      return;
    }

    // Get current sensor data and add to rolling window
    const sensorData = getSensorData();

    // Debug: Check what sensor data we're getting
    console.log("\n=== NEW SENSOR DATA ===");
    console.log("Current sensor data:", JSON.stringify(sensorData));
    console.log("Key sensor values:");
    console.log(`  HRMheartRate: ${sensorData.HRMheartRate}`);
    console.log(`  HRMconfidence: ${sensorData.HRMconfidence}`);
    console.log(`  temperature: ${sensorData.temperature}`);
    console.log(`  pressure: ${sensorData.pressure}`);

    // Add to rolling window
    sensorDataWindow.push(sensorData);

    console.log(`Rolling window now has ${sensorDataWindow.length} samples`);
    if (sensorDataWindow.length > 1) {
      console.log("Window summary:");
      console.log(
        `  HRMheartRate range: ${Math.min(...sensorDataWindow.map((d) => d.HRMheartRate))} - ${Math.max(...sensorDataWindow.map((d) => d.HRMheartRate))}`
      );
      console.log(
        `  pressure range: ${Math.min(...sensorDataWindow.map((d) => d.pressure))} - ${Math.max(...sensorDataWindow.map((d) => d.pressure))}`
      );
    }

    console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);

    // Keep window size limited
    if (sensorDataWindow.length > ROLLING_WINDOW_SIZE) {
      sensorDataWindow.shift(); // Remove oldest entry
    }

    // Make prediction using rolling window statistics
    try {
      const prediction = makeFatiguePrediction([...sensorDataWindow]);
      lastPrediction = prediction;

      // Determine fatigue level
      let fatigueLevel = Level.LOW;
      if (prediction >= FATIGUE_THRESHOLDS.HIGH) {
        fatigueLevel = Level.HIGH;
      } else if (prediction >= FATIGUE_THRESHOLDS.MEDIUM) {
        fatigueLevel = Level.MEDIUM;
      }

      // Update display
      drawInferenceScreen(prediction, fatigueLevel);

      // Control vibration pattern based on fatigue level
      controlVibrationPattern(fatigueLevel);

      // Log prediction
      console.log(
        `Fatigue prediction: ${prediction.toFixed(2)} (${fatigueLevel})`
      );
      console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);
      
    } catch (error) {
      console.log("Error making fatigue prediction:", error);
      drawInferenceScreen(lastPrediction, "Error");
    }

    console.log("Done with current callback inside the startPredictionInterval");


  }, PREDICTION_UPDATE_INTERVAL);

  console.log("Returning from startPredictionInterval()");
  console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);

}

/**
 * Stops the inference phase
 */
export function stopInferencePhase(): void {
  console.log("Stopping inference phase");

  // Clear prediction interval
  if (predictionInterval) {
    clearInterval(predictionInterval);
    predictionInterval = null;
  }

  // Stop sensor listeners
  stopSensorListeners();

  // Stop vibration
  stopVibration();

  // Clear rolling window
  sensorDataWindow = [];
}

/**
 * Draws the inference screen with fatigue prediction
 */
function drawInferenceScreen(prediction: number, fatigueLevel: string): void {
  g.clear();

  // Title
  g.setFont("Dylex7x13");
  g.setColor(0, 0, 0);
  g.setFontAlign(0, 0); // center align
  g.drawString("Fatigue Prediction", g.getWidth() / 2, 30);

  // Prediction value
  g.setFont("Dylex7x13");
  g.drawString(prediction.toFixed(3), g.getWidth() / 2, g.getHeight() / 2 - 10);

  // Fatigue level
  g.setFont("Dylex7x13");

  // Set color based on fatigue level
  if (fatigueLevel === Level.HIGH) {
    g.setColor(1, 0, 0); // Red for high fatigue
  } else if (fatigueLevel === Level.MEDIUM) {
    g.setColor(1, 0.5, 0); // Orange for medium fatigue
  } else if (fatigueLevel === Level.LOW) {
    g.setColor(0, 1, 0); // Green for low fatigue
  } else {
    g.setColor(1, 1, 1); // White for other states
  }

  g.drawString(fatigueLevel, g.getWidth() / 2, g.getHeight() / 2 + 30);

  // Draw a progress bar representing fatigue level
  const barWidth = g.getWidth() - 40;
  const barHeight = 20;
  const barX = 20;
  const barY = g.getHeight() - 40;

  // Draw background bar
  g.setColor(0.2, 0.2, 0.2);
  g.fillRect(barX, barY, barX + barWidth, barY + barHeight);

  // Calculate fill width based on prediction (assuming max prediction is 4.0)
  const maxPrediction = 4.0;
  const fillWidth =
    Math.min(Math.max(0, prediction / maxPrediction), 1) * barWidth;

  // Draw fill bar with color based on fatigue level
  if (fatigueLevel === Level.HIGH) {
    g.setColor(1, 0, 0); // Red for high fatigue
  } else if (fatigueLevel === Level.MEDIUM) {
    g.setColor(1, 0.5, 0); // Orange for medium fatigue
  } else {
    g.setColor(0, 1, 0); // Green for low fatigue
  }

  g.fillRect(barX, barY, barX + fillWidth, barY + barHeight);

  // Draw time
  const now = new Date();
  const timeStr =
    now.getHours().toString().padStart(2, "0") +
    ":" +
    now.getMinutes().toString().padStart(2, "0");

  g.setFont("Dylex7x13");
  g.setColor(1, 1, 1);
  g.drawString(timeStr, g.getWidth() / 2, g.getHeight() - 15);

  g.flip();
}

/**
 * Draws a screen indicating no trained model is available
 */
function drawModelMissingScreen(): void {
  g.clear();

  g.setFont("Dylex7x13");
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0); // center align

  g.drawString("No Trained Model", g.getWidth() / 2, g.getHeight() / 2 - 20);
  g.drawString(
    "Complete 14 sessions",
    g.getWidth() / 2,
    g.getHeight() / 2 + 10
  );
  g.drawString(
    "to enable predictions",
    g.getWidth() / 2,
    g.getHeight() / 2 + 40
  );

  g.flip();
}
