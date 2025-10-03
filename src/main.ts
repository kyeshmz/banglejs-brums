import {
  activeHoursEnd,
  activeHoursStart,
  PRE_QUIZ_DURATION,
  QUIZ_STATE,
  TESTING_MODE,
  HOUR_MS,
  MIN_QUIZ_FILES,
} from "./constants";

import { createDataFile } from "./data";
import { hasSufficientQuizFiles } from "./data/utils";
import { drawWaitingScreen } from "./draw/draw-idle";
import { startPreQuizCollection } from "./quiz/quiz";
import { scheduleNextQuiz } from "./quiz/schedule";
import { checkBattery, enableGPS } from "./sensors/sensors";
import { getQuizSchedule } from "./utils/time";
import { startCalibrationPhase } from "./calibration/calibration-phase";
import { isExperimentCompleted } from "./experiment-completion";
import { startInferencePhase } from "./inference/inference-phase";

// Copied from data.ts - ideally this would be in a shared types file
interface Acceleration {
  x: number;
  y: number;
  z: number;
}

interface DataPoint {
  stage: string;
  timestamp: number;
  HRMheartRate: number;
  HRMconfidence: number;
  HRMfilt: number;
  HRMraw: number;
  pressure: number;
  temperature: number;
  altitude: number;
  acceleration: Acceleration;
  isCharging: boolean;
  isInside: boolean | undefined;
  latitude: number | undefined;
  longitude: number | undefined;
}

export interface State {
  calibrationQuizCount: number;
  phase: string;
  currentQuestion: number;
  sliderValue: number;
  canAnswer: boolean;
  answers: { question: number; value: number; timestamp: number }[];
  sensorData: DataPoint[];
  trainingData: string[];
  model: any;
  dataIntervalRef: NodeJS.Timeout | null;
  gpsCheckIntervalRef: NodeJS.Timeout | null;
  startTime: number | null;
  endTime: number | null;
  nextQuizTime: number | null;
  quizTimeouts: {
    buzzInterval: NodeJS.Timeout | null;
    reminderTimeout: NodeJS.Timeout | null;
    postQuizTimeout: NodeJS.Timeout | null;
  };
  COMBINED_offset: number; // For the new combined file approach
  clockInterval: NodeJS.Timeout | null;
  batteryLow: boolean;
  dataPointCount: number;
  batteryIntervalRef: NodeJS.Timeout | null;
  currentFileIndex?: number;
  currentQuizAnswersFormatted?: (number | string)[]; // For BRUMS CSV - now an array
}

export let state: State = {
  calibrationQuizCount: 0,
  phase: QUIZ_STATE.IDLE,
  currentQuestion: 0,
  sliderValue: 4,
  canAnswer: true,
  //answers look like
  //  {
  // 	question: state.currentQuestion,
  // 	value: state.sliderValue,
  // 	timestamp: Date.now(),
  // };
  answers: [],
  sensorData: [], // Single array for all sensor data
  trainingData: [], // Initialize trainingData
  model: null, // Initialize model
  dataIntervalRef: null,
  gpsCheckIntervalRef: null, // Interval reference for periodic GPS checks
  startTime: null,
  endTime: null,
  nextQuizTime: null,
  quizTimeouts: {
    buzzInterval: null,
    reminderTimeout: null,
    postQuizTimeout: null,
  },
  COMBINED_offset: 0, // Initialize COMBINED_offset
  clockInterval: null,
  batteryLow: false,
  dataPointCount: 0,
  batteryIntervalRef: null,
  currentFileIndex: 1, // Default to 1
  currentQuizAnswersFormatted: [], // Initialize for BRUMS as an empty array
};

function initQuizSystem() {
  g.clear();
  Bangle.loadWidgets();
  Bangle.drawWidgets();

  // Set timezone to GMT-4
  E.setTimeZone(-4);
  state.phase = QUIZ_STATE.IDLE;

  // Log the current mode
  console.log("=== EXPERIMENT MODE ===");
  if (TESTING_MODE) {
    console.log("TESTING MODE ACTIVE");
    console.log(`Quiz interval: ${HOUR_MS / 1000 / 60} minutes`);
    console.log(`Active hours: ${activeHoursStart}:00 - ${activeHoursEnd}:00`);
    console.log(`Minimum quiz files required: ${MIN_QUIZ_FILES}`);
  } else {
    console.log("PRODUCTION MODE ACTIVE");
    console.log(`Quiz interval: ${HOUR_MS / 1000 / 60} minutes`);
    console.log(`Active hours: ${activeHoursStart}:00 - ${activeHoursEnd}:00`);
    console.log(`Minimum quiz files required: ${MIN_QUIZ_FILES}`);
  }
  console.log("=======================");

  // Check if experiment has already been completed
  if (isExperimentCompleted()) {
    console.log("Experiment already completed! Results file exists.");
    
    // Check if model exists - if not, we need to run calibration to train it
    const modelExists = require("Storage").readJSON("fatigue_model.json");
    if (!modelExists) {
      console.log("Model missing - running calibration phase to train model");
      startCalibrationPhase(state);
      return;
    }
    
    console.log("Model exists - starting inference phase directly");
    g.clear();
    g.setFont("Vector", 16);
    g.setFontAlign(0, 0);
    g.drawString("Experiment", g.getWidth() / 2, g.getHeight() / 2 - 20);
    g.drawString("Completed!", g.getWidth() / 2, g.getHeight() / 2);
    g.drawString("Results saved", g.getWidth() / 2, g.getHeight() / 2 + 20);
    startInferencePhase(state);
    console.log("Started inference phase! Now at main.");
    return;
  }

  clearInterval(state.batteryIntervalRef);

  // Check immediately
  checkBattery();

  // Then set up interval
  state.batteryIntervalRef = setInterval(checkBattery, 1000 * 60 * 10);

  // Initial GPS power on to get time fix
  enableGPS();

  const now = Math.floor(Date.now());

  // Check if we have sufficient quiz files to proceed to calibration
  const hasQuizFiles = hasSufficientQuizFiles();
  console.log("Checking for sufficient quiz files:", hasQuizFiles);

  if (hasQuizFiles) {
    console.log("Sufficient quiz files found. Starting calibration phase.");
    startCalibrationPhase(state);
    return;
  }

  console.log("Insufficient quiz files. Continuing with quiz collection.");

  // If we're in active hours, proceed with normal quiz initialization
  const schedule = getQuizSchedule();
  console.log("schedule", schedule);

  if (schedule) {
    console.log("schedule", schedule);
    state.nextQuizTime = schedule.nextQuizTime;
  }

  console.log("state.nextQuizTime", state.nextQuizTime);
  drawWaitingScreen(state);

  // If we have a saved next quiz time
  if (state.nextQuizTime) {
    // If it's in the past, schedule next quiz
    if (state.nextQuizTime < now) {
      drawWaitingScreen(state);
      scheduleNextQuiz();
    } else {
      // If it's in the future, schedule it
      const timeUntilPreCollection = Math.max(
        0,
        state.nextQuizTime - PRE_QUIZ_DURATION - now
      );

      // Start periodic GPS checks while in idle state waiting for quiz
      if (state.phase === QUIZ_STATE.IDLE) {
        drawWaitingScreen(state);
      }

      setTimeout(function () {
        if (state.phase === QUIZ_STATE.IDLE) {
          // Stop periodic GPS checks before starting pre-quiz
          createDataFile(state, true); // true = new session
          startPreQuizCollection();
        }
      }, timeUntilPreCollection);
    }
  } else {
    // No saved schedule, start fresh
    scheduleNextQuiz();
  }
}

initQuizSystem();
