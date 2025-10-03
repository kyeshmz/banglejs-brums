import storage from "Storage";
import "Font8x16";
import "Font6x12";
import "FontDylex7x13";
import crypto from "crypto";
export { storage, crypto };
require("Font8x16").add(Graphics);
require("Font6x12").add(Graphics);
require("FontDylex7x13").add(Graphics);

export const MODEL_FILE_NAME: string = "fatigue_model.json";
export const EXPERIMENT_COMPLETION_FILE_NAME: string =
  "experiment_completion.json";

export const QUIZ_STATE = {
  IDLE: "IDLE",
  PRE: "PRE",
  QUIZ: "QUIZ",
  POST: "POST",
  CALIBRATION: "CALIBRATION",
  TRAINING: "TRAINING",
  INFERENCE: "INFERENCE",
} as const;


export const FEATURES = [
  "mean HRMheartRate",
  "mean HRMconfidence", 
  "mean temperature",
  "std HRMheartRate",
  "std temperature",
  "mean accX",
  "mean accY",
  "mean accZ",
  "std accX",
  "std accY",
  "std accZ",
  "mean pressure",
  "std pressure"
];

export const MIN_STD_FOR_REGRESSION = 1e-6; // if the standard deviation of a feature is below this value
                                            // we filter out that feature

export type QuizState = (typeof QUIZ_STATE)[keyof typeof QUIZ_STATE];

// ========================================
// TESTING MODE CONFIGURATION
// ========================================
// Set to true for testing with shorter intervals, false for production
//
// TESTING MODE:
// - Quiz every 2 minutes instead of every hour
// - Pre/post quiz duration: 10 seconds instead of 10 minutes
// - Data polling: every 1 second instead of every 5 seconds
// - Active hours: current time until 11pm (for testing convenience)
//
// PRODUCTION MODE:
// - Quiz every hour between 10am-6pm
// - Pre/post quiz duration: 10 minutes each
// - Data polling: every 5 seconds
// - Active hours: 10am to 6pm only
export const TESTING_MODE: boolean = true;

export const CALIBRATION_QUIZ_COUNT: number = 6;
export const MIN_QUIZ_FILES: number = TESTING_MODE ? 5 : 6;

export const MAX_DATA_SIZE: number = 100000; // 100KB limit for individual data files before splitting (adjust as needed)
export const MIN_FREE_MEMORY: number = 2048;
export const GPS_CHECK_INTERVAL: number = 30 * 60 * 1000; // 30 minutes
export const GPS_CHECK_DURATION: number = 1 * 60 * 1000; // 10 seconds minutes

export const REMINDER_BUZZ_TIME: number = 10000;

// Storage constants
export const QUIZ_SCHEDULE_FILE: string = "quiz_state.json"; // Combined state file

// Time constants
export const MINUTE_MS: number = 1000 * 60;

// ========================================
// TIMING CONFIGURATION
// ========================================
// Conditional timing based on TESTING_MODE

// Production values for 14-session experiment
const PRODUCTION_HOUR_MS: number = MINUTE_MS * 60; // 1 hour in milliseconds
const PRODUCTION_PRE_QUIZ_DURATION: number = MINUTE_MS * 10; // 10 minutes
const PRODUCTION_POST_QUIZ_DURATION: number = MINUTE_MS * 10; // 10 minutes
const PRODUCTION_DATA_POLLING_INTERVAL: number = 1000 * 5; // Every 5 seconds
const PRODUCTION_ACTIVE_HOURS_START: number = 10; // 10am
const PRODUCTION_ACTIVE_HOURS_END: number = 20; // 6pm

// Testing values for rapid testing (much shorter intervals)
const TESTING_HOUR_MS: number = MINUTE_MS * 2; // 2 minutes instead of 1 hour
const TESTING_PRE_QUIZ_DURATION: number = 10 * 1000; // 10 seconds
const TESTING_POST_QUIZ_DURATION: number = 10 * 1000; // 10 seconds
const TESTING_DATA_POLLING_INTERVAL: number = 1000; // Every 1 second
const TESTING_ACTIVE_HOURS_START: number = 0; // Current hour for testing
const TESTING_ACTIVE_HOURS_END: number = 23; // Until 11pm for testing

// Export the values based on testing mode
export const HOUR_MS: number = TESTING_MODE
  ? TESTING_HOUR_MS
  : PRODUCTION_HOUR_MS;
export const PRE_QUIZ_DURATION: number = TESTING_MODE
  ? TESTING_PRE_QUIZ_DURATION
  : PRODUCTION_PRE_QUIZ_DURATION;
export const POST_QUIZ_DURATION: number = TESTING_MODE
  ? TESTING_POST_QUIZ_DURATION
  : PRODUCTION_POST_QUIZ_DURATION;
export const QUIZ_INTERVAL: number = HOUR_MS; // Same as HOUR_MS
export const dataPollingInterval: number = TESTING_MODE
  ? TESTING_DATA_POLLING_INTERVAL
  : PRODUCTION_DATA_POLLING_INTERVAL;
export const activeHoursStart: number = TESTING_MODE
  ? TESTING_ACTIVE_HOURS_START
  : PRODUCTION_ACTIVE_HOURS_START;
export const activeHoursEnd: number = TESTING_MODE
  ? TESTING_ACTIVE_HOURS_END
  : PRODUCTION_ACTIVE_HOURS_END;

// Constants for screen layout
export const sliderMin: number = 0;
export const sliderMax: number = 4;

// when the drawing of the slider starts
// for both x and y
export const sliderX1: number = 10;
export const sliderX2: number = g.getWidth() - 10;
export const sliderY: number = 100;
// for how much on top or bottom of the slider we can touch on
export const sliderTolerance: number = 30;

// Questions array
export const questions: string[] = [
  "active",
  "alert",
  "angry",
  "annoyed",
  "anxious",
  "bad tempered",
  "bitter",
  "calm",
  "cheerful",
  "composed",
  "confused",
  "contented",
  "depressed",
  "downhearted",
  "energetic",
  "exhausted",
  "happy",
  "lively",
  "miserable",
  "nervous",
  "panicky",
  "relaxed",
  "restful",
  "satisfied",
  "sleepy",
  "tired",
  "uncertain",
  "unhappy",
  "worn-out",
  "worried",
  "mixed-up",
  "muddled",
  "hungry",
  "thirsty",
  "in pain",
];

// Labels for slider values
export const sliderLabels: string[] = [
  "Not at all", // 0
  "A little", // 1
  "Moderately", // 2
  "Quite a bit", // 3
  "Extremely", // 4
];

// Add these constants at the top of the file
// export const PRE_POST_QUIZ_DURATION = 1000 * 60 * 1; // 10 minutes
// export const PRE_POST_QUIZ_DURATION = 1000 * 60 * 10; // 10 minutes

// Memory management
export const MAX_DATA_POINTS_PER_BATCH: number = 6; // Save every 30 seconds

// Sensor data headers for CSV files
export const HEADERS: string[] = [
  "timestamp",
  "phase",
  "HRMheartRate",
  "HRMconfidence",
  "HRMfilt",
  "HRMraw",
  "pressure",
  "temperature",
  "altitude",
  "accX",
  "accY",
  "accZ",
  "isInside",
  "isCharging",
  "latitude",
  "longitude",
];

// BRUMS target variables
export const TARGETS: string[] = [
  "BRUMS_Anger",
  "BRUMS_Confusion",
  "BRUMS_Depression",
  "BRUMS_Fatigue",
  "BRUMS_Tension",
  "BRUMS_Vigor",
  "BRUMS_Happy",
  "BRUMS_Calmness",
];

// Renamed questions to QUESTIONS for consistency with other files
export const QUESTIONS: string[] = questions;
