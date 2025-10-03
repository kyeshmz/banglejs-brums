import { State } from "../main";
import { QUIZ_STATE, storage } from "../constants";
import {
  processExperimentCompletion,
  isExperimentCompleted,
} from "../experiment-completion";
import { hasSufficientQuizFiles } from "../data/utils";
import { startInferencePhase } from "../inference/inference-phase";

let helloWorldInterval: any = null; // Add this at the top level to track the hello world interval

export function drawCalibrationScreen(state: State): void {
  // Clear the clock timeout if it exists
  if (state.clockInterval) {
    clearTimeout(state.clockInterval);
    state.clockInterval = null;
  }

  // Clear hello world interval if it exists
  if (helloWorldInterval) {
    clearInterval(helloWorldInterval);
    helloWorldInterval = null;
  }

  g.clear();

  // Count only COMBINED CSV files
  const combinedFiles = storage.list(/.*_COMBINED\.csv$/);
  const totalFiles = combinedFiles.length;
  const hasSufficientFiles = hasSufficientQuizFiles();
  const experimentCompleted = isExperimentCompleted();

  g.setFont("Dylex7x13");
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0); // center align

  if (experimentCompleted) {
    g.drawString(
      "Experiment Complete!",
      g.getWidth() / 2,
      g.getHeight() / 2 - 50
    );
    g.drawString(
      "Z-scores calculated",
      g.getWidth() / 2,
      g.getHeight() / 2 - 30
    );
    g.drawString(
      `${totalFiles}/14 sessions`,
      g.getWidth() / 2,
      g.getHeight() / 2 - 10
    );

    // Add button for inference mode
    g.setColor(0, 0.8, 0);
    g.fillRect(
      g.getWidth() / 2 - 80,
      g.getHeight() - 60,
      g.getWidth() / 2 + 80,
      g.getHeight() - 20
    );
    g.setColor(1, 1, 1);
    g.drawString("START INFERENCE", g.getWidth() / 2, g.getHeight() - 40);
  } else {
    if (hasSufficientFiles) {
      g.drawString(
        "Processing Data...",
        g.getWidth() / 2,
        g.getHeight() / 2 - 30
      );
      g.drawString(`Files: ${totalFiles}`, g.getWidth() / 2, g.getHeight() / 2);
      g.drawString(
        "Generating z-scores...",
        g.getWidth() / 2,
        g.getHeight() / 2 + 30
      );
    }
  }

  g.flip();
}

export function startCalibrationPhase(state: State): void {
  state.phase = QUIZ_STATE.CALIBRATION;

  // Check if we have sufficient files and need to process completion or train model
  const modelExists = storage.readJSON("fatigue_model.json");
  const needsProcessing =
    hasSufficientQuizFiles() && (!isExperimentCompleted() || !modelExists);

  if (needsProcessing) {
    if (!isExperimentCompleted()) {
      console.log("Processing experiment completion - generating z-scores");
    } else {
      console.log("Experiment completed but model missing - training model");
    }

    try {
      processExperimentCompletion();
      console.log("Experiment completion processing finished");
    } catch (error) {
      console.log("Error during experiment completion processing:", error);
      // If processing fails due to no valid data, still show calibration screen
      // but don't attempt regression
    }
  }

  // Show the calibration screen immediately
  drawCalibrationScreen(state);

  // Initialize Bluetooth functionality

  // Set up touch handler for inference button
  setupInferenceButtonHandler(state);
}

/**
 * Sets up touch handler for the inference button
 */
function setupInferenceButtonHandler(state: State): void {
  // Add touch handler for inference button using drag event
  // This is more reliable than the touch event on Bangle.js
  Bangle.on("drag", (e) => {
    // Only process end of drag (button release)
    if (e.b === 0) {
      handleInferenceButtonTouch({ x: e.x, y: e.y }, state);
    }
  });
}

/**
 * Handles touch events for the inference button
 */
function handleInferenceButtonTouch(
  xy: { x: number; y: number },
  state: State
): void {
  // Only process if we're in calibration phase and experiment is completed
  if (state.phase !== QUIZ_STATE.CALIBRATION || !isExperimentCompleted()) {
    return;
  }

  // Check if touch is within inference button area
  const buttonY = g.getHeight() - 60;
  const buttonHeight = 40;
  const buttonX1 = g.getWidth() / 2 - 80;
  const buttonX2 = g.getWidth() / 2 + 80;

  if (
    xy.y >= buttonY &&
    xy.y <= buttonY + buttonHeight &&
    xy.x >= buttonX1 &&
    xy.x <= buttonX2
  ) {
    console.log("Inference button pressed");
    Bangle.buzz(100);

    // Start inference phase
    startInferencePhase(state);
    console.log("Started Inference phase! Called from calibration-phase.");
  }
}

/**
 * Draw transmission status screen
 */
export function drawTransmissionScreen(status: string) {
  g.clear();
  g.setFont("8x16").setFontAlign(0, 0);
  g.setColor(0, 0, 0);

  g.drawString("Data Transmission", g.getWidth() / 2, 20);

  // Split status into lines and display each one
  const lines = status.split("\n");
  lines.forEach((line, index) => {
    if (line.trim()) {
      g.drawString(line.trim(), g.getWidth() / 2, 50 + index * 20);
    }
  });

  g.flip();
}

/**
 * Monitor Bluetooth connection and update display
 */
// function monitorBluetoothConnection() {
//   console.log("Monitoring Bluetooth connection");
//   const checkInterval = setInterval(() => {
//     const status = getTransmissionStatus();
//     console.log("Bluetooth status:", status);

//     if (status.isConnected && !status.isTransmitting) {
//       // Count only COMBINED files when connected
//       const combinedFiles = storage.list(/.*_COMBINED\.csv$/);
//       const totalFiles = combinedFiles.length;

//       drawTransmissionScreen(
//         `Bluetooth connected!\n${totalFiles} files ready to send\nWaiting for mobile app request...`
//       );
//       clearInterval(checkInterval);
//     } else if (status.isTransmitting) {
//       drawTransmissionScreen(
//         `Transmitting data...\n${status.progress}% complete`
//       );
//     } else {
//       // Still waiting for connection
//       const combinedFiles = storage.list(/.*_COMBINED\.csv$/);
//       const totalFiles = combinedFiles.length;

//       drawTransmissionScreen(
//         `Waiting for connection...\n${totalFiles} files ready to send`
//       );
//     }
//   }, 1000);

//   // Stop monitoring after 30 seconds, but keep checking if not connected
//   setTimeout(() => {
//     const status = getTransmissionStatus();
//     if (!status.isConnected) {
//       // If still not connected, show the calibration screen again
//       drawCalibrationScreen(state);
//     }
//     clearInterval(checkInterval);
//   }, 30000);
// }
