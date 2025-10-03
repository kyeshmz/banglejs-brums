import {
  QUIZ_STATE,
  sliderMax,
  sliderMin,
  sliderTolerance,
  sliderX1,
  sliderX2,
  sliderY,
} from "../constants";
import { drawScreen } from "../quiz/draw-quiz";
import { startDataCollection, saveAnswer } from "../data";
import { state } from "../main";
import { nextQuestion } from "../quiz/draw-quiz";
import { startReminderBuzzer, stopQuiz } from "../quiz/quiz";
import { clearQuizTimers } from "../utils/time";

export let dataPoint = {
  phase: QUIZ_STATE.IDLE,
  timestamp: null,
  HRMheartRate: 0,
  HRMconfidence: 0,
  HRMfilt: 0,
  HRMraw: 0,
  pressure: 0,
  temperature: 0,
  altitude: 0,
  acceleration: { x: 0, y: 0, z: 0 },
  // gpsHash: null,
  isInside: 0,
  isCharging: 0,
  latitude: 0,
  longitude: 0,
};

/**
 * Starts all sensor listeners for data collection
 */
export function startSensorListeners(): void {
  console.log("Starting sensor listeners for inference");

  // Enable HRM
  Bangle.setHRMPower(1, "inference");

  // Enable GPS
  Bangle.setGPSPower(1, "inference");

  // Update timestamp
  dataPoint.timestamp = Date.now();
}

/**
 * Stops all sensor listeners
 */
export function stopSensorListeners(): void {
  console.log("Stopping sensor listeners");

  // Disable HRM to save power
  Bangle.setHRMPower(0, "inference");

  // Disable GPS to save power
  Bangle.setGPSPower(0, "inference");
}

/**
 * Gets the current sensor data for prediction
 * @returns Current sensor data with flattened acceleration values
 */
export function getSensorData(): any {
  // Update timestamp
  dataPoint.timestamp = Date.now();

  // Return a flattened version of the data point for prediction
  return {
    HRMheartRate: dataPoint.HRMheartRate,
    HRMconfidence: dataPoint.HRMconfidence,
    HRMfilt: dataPoint.HRMfilt,
    HRMraw: dataPoint.HRMraw,
    pressure: dataPoint.pressure,
    temperature: dataPoint.temperature,
    altitude: dataPoint.altitude,
    accX: dataPoint.acceleration.x,
    accY: dataPoint.acceleration.y,
    accZ: dataPoint.acceleration.z,
    isInside: dataPoint.isInside,
    isCharging: dataPoint.isCharging,
    latitude: dataPoint.latitude,
    longitude: dataPoint.longitude,
  };
}

// Set up sensor event listeners
Bangle.on("HRM-raw", function (hrm) {
  dataPoint.HRMheartRate = hrm.bpm;
  dataPoint.HRMconfidence = hrm.confidence;
  dataPoint.HRMfilt = hrm.filt;
  dataPoint.HRMraw = hrm.raw;
});

Bangle.on("pressure", function (e) {
  dataPoint.pressure = Number(e.pressure.toFixed(2));
  dataPoint.temperature = Number(e.temperature.toFixed(2));
  dataPoint.altitude = Number(e.altitude.toFixed(2));
});

Bangle.on("accel", function (acc) {
  dataPoint.acceleration = {
    x: acc.x,
    y: acc.y,
    z: acc.z,
  };
});

Bangle.on("charging", function (charging) {
  if (charging) {
    dataPoint.isCharging = 1;
  } else {
    dataPoint.isCharging = 0;
  }
});

Bangle.on("GPS", function (gps) {
  dataPoint.latitude = gps.lat ? Number(gps.lat.toFixed(4)) : 0;
  dataPoint.longitude = gps.lon ? Number(gps.lon.toFixed(4)) : 0;
  // dataPoint.gpsHash = hashLocation(gps.lat, gps.lon);
  dataPoint.isInside = gps.fix ? 0 : 1;
});

Bangle.on("drag", function (e) {
  const hasBeenTouched = e.b === 1;
  const touchX = e.x || 0;
  const touchY = e.y || 0;

  if (
    state.canAnswer &&
    hasBeenTouched &&
    touchY > sliderY - sliderTolerance &&
    touchY < sliderY + sliderTolerance &&
    state.phase === QUIZ_STATE.QUIZ
  ) {
    if (touchX >= sliderX1 && touchX <= sliderX2) {
      state.sliderValue = Math.round(
        sliderMin +
          ((touchX - sliderX1) / (sliderX2 - sliderX1)) *
            (sliderMax - sliderMin)
      );
      state.sliderValue = Math.min(
        sliderMax,
        Math.max(sliderMin, state.sliderValue)
      );
      drawScreen(state);
    }
  }

  // OK button touch detection
  if (
    hasBeenTouched &&
    touchY > g.getHeight() - 25 &&
    touchY < g.getHeight() &&
    touchX > 60 &&
    touchX < g.getWidth() - 60 &&
    state.canAnswer &&
    state.phase === QUIZ_STATE.QUIZ
  ) {
    console.log("okay button has been pressed");
    Bangle.buzz(100);

    if (!Bangle.isLCDOn()) {
      Bangle.setLCDBrightness(0.5);
      Bangle.setLCDPower(1);
    }

    // Clear all timers and buzzing first
    clearQuizTimers(state);

    // Restart data collection if needed
    if (!state.dataIntervalRef) {
      console.log("Restarting data collection");
      startDataCollection(state, dataPoint);
    }

    // If this is the first answer, create the quiz file

    saveAnswer(state);
    const isDone = nextQuestion(state);
    console.log("isDone", isDone);

    if (isDone) {
      console.log("stopping quiz");
      stopQuiz();
    } else {
      // Start the reminder buzzer for the next question
      startReminderBuzzer(state);
    }
  }
});
