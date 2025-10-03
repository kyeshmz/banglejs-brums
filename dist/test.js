var module = typeof module !== "undefined" ? module : {exports: {}};
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  state: () => state
});
module.exports = __toCommonJS(main_exports);

// src/constants.ts
var import_Storage = __toESM(require("Storage"));
var import_Font8x16 = require("Font8x16");
var import_Font6x12 = require("Font6x12");
var import_FontDylex7x13 = require("FontDylex7x13");
var import_crypto = __toESM(require("crypto"));
require("Font8x16").add(Graphics);
require("Font6x12").add(Graphics);
require("FontDylex7x13").add(Graphics);
var MODEL_FILE_NAME = "fatigue_model.json";
var EXPERIMENT_COMPLETION_FILE_NAME = "experiment_completion.json";
var QUIZ_STATE = {
  IDLE: "IDLE",
  PRE: "PRE",
  QUIZ: "QUIZ",
  POST: "POST",
  CALIBRATION: "CALIBRATION",
  TRAINING: "TRAINING",
  INFERENCE: "INFERENCE"
};
var TESTING_MODE = false;
var MIN_QUIZ_FILES = TESTING_MODE ? 5 : 6;
var MAX_DATA_SIZE = 1e5;
var MIN_FREE_MEMORY = 2048;
var GPS_CHECK_INTERVAL = 30 * 60 * 1e3;
var GPS_CHECK_DURATION = 1 * 60 * 1e3;
var REMINDER_BUZZ_TIME = 1e4;
var QUIZ_SCHEDULE_FILE = "quiz_state.json";
var MINUTE_MS = 1e3 * 60;
var PRODUCTION_HOUR_MS = MINUTE_MS * 60;
var PRODUCTION_PRE_QUIZ_DURATION = MINUTE_MS * 10;
var PRODUCTION_POST_QUIZ_DURATION = MINUTE_MS * 10;
var PRODUCTION_DATA_POLLING_INTERVAL = 1e3 * 5;
var PRODUCTION_ACTIVE_HOURS_START = 10;
var PRODUCTION_ACTIVE_HOURS_END = 20;
var TESTING_HOUR_MS = MINUTE_MS * 2;
var TESTING_PRE_QUIZ_DURATION = 10 * 1e3;
var TESTING_POST_QUIZ_DURATION = 10 * 1e3;
var TESTING_DATA_POLLING_INTERVAL = 1e3;
var TESTING_ACTIVE_HOURS_START = (/* @__PURE__ */ new Date()).getHours();
var TESTING_ACTIVE_HOURS_END = 23;
var HOUR_MS = TESTING_MODE ? TESTING_HOUR_MS : PRODUCTION_HOUR_MS;
var PRE_QUIZ_DURATION = TESTING_MODE ? TESTING_PRE_QUIZ_DURATION : PRODUCTION_PRE_QUIZ_DURATION;
var POST_QUIZ_DURATION = TESTING_MODE ? TESTING_POST_QUIZ_DURATION : PRODUCTION_POST_QUIZ_DURATION;
var dataPollingInterval = TESTING_MODE ? TESTING_DATA_POLLING_INTERVAL : PRODUCTION_DATA_POLLING_INTERVAL;
var activeHoursStart = TESTING_MODE ? TESTING_ACTIVE_HOURS_START : PRODUCTION_ACTIVE_HOURS_START;
var activeHoursEnd = TESTING_MODE ? TESTING_ACTIVE_HOURS_END : PRODUCTION_ACTIVE_HOURS_END;
var sliderMin = 0;
var sliderMax = 4;
var sliderX1 = 10;
var sliderX2 = g.getWidth() - 10;
var sliderY = 100;
var sliderTolerance = 30;
var questions = [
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
  "in pain"
];
var sliderLabels = [
  "Not at all",
  // 0
  "A little",
  // 1
  "Moderately",
  // 2
  "Quite a bit",
  // 3
  "Extremely"
  // 4
];
var MAX_DATA_POINTS_PER_BATCH = 6;
var HEADERS = [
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
  "longitude"
];
var TARGETS = [
  "BRUMS_Anger",
  "BRUMS_Confusion",
  "BRUMS_Depression",
  "BRUMS_Fatigue",
  "BRUMS_Tension",
  "BRUMS_Vigor",
  "BRUMS_Happy",
  "BRUMS_Calmness"
];
var QUESTIONS = questions;

// src/data/error.ts
function logMemoryUsage() {
  const memory = process.memory();
  console.log("Memory Usage:");
  console.log(`Total: ${memory.total} bytes`);
  console.log(`Free: ${memory.free} bytes`);
  console.log(`Usage: ${memory.usage} bytes`);
}

// src/data.ts
function saveAnswer(state2) {
  if (state2.phase != QUIZ_STATE.QUIZ) {
    console.log("Not saving answer - not in quiz phase");
    return;
  }
  if (state2.currentQuestion < 0 || state2.currentQuestion >= questions.length) {
    console.warn(`Question index ${state2.currentQuestion} is out of bounds for BRUMS (0-${questions.length - 1}). Answer not saved to BRUMS array.`);
    return;
  }
  if (!state2.currentQuizAnswersFormatted || state2.currentQuizAnswersFormatted.length !== questions.length) {
    console.error("state.currentQuizAnswersFormatted is not initialized correctly!");
    state2.currentQuizAnswersFormatted = new Array(questions.length).fill("");
  }
  state2.currentQuizAnswersFormatted[state2.currentQuestion] = state2.sliderValue;
  console.log(`Saved answer for BRUMS Question Index ${state2.currentQuestion} = ${state2.sliderValue} to currentQuizAnswersFormatted`);
}
function logError(error, context) {
  try {
    const timestamp = Date.now();
    const errorLog = {
      timestamp,
      timeString: new Date(timestamp).toISOString(),
      // Changed to toISOString
      error: error.message || error.toString(),
      context,
      memoryFree: process.memory().free,
      memoryUsage: process.memory().usage
    };
    let logs = [];
    const logsObj = import_Storage.default.readJSON("error_log.json");
    if (Array.isArray(logsObj)) {
      logs = logsObj.filter(
        (log) => typeof log === "object" && typeof log.timestamp === "number" && typeof log.error === "string" && typeof log.context === "object"
      );
    } else {
      logs = [];
    }
    logs.push(errorLog);
    if (logs.length > 50) {
      logs = logs.slice(-50);
    }
    import_Storage.default.writeJSON("error_log.json", logs);
    console.log("Error logged:", errorLog);
  } catch (e) {
    console.error("Failed to log error:", e.message);
  }
}
function collectDataPoint(state2, dataPointInput) {
  state2.dataIntervalRef = setTimeout(function() {
    clearTimeout(state2.dataIntervalRef);
    state2.dataIntervalRef = null;
    try {
      const memory = process.memory();
      if (memory.free < MIN_FREE_MEMORY) {
        throw new Error("Low memory: " + memory.free + " bytes free");
      }
      var accX = 0, accY = 0, accZ = 0;
      if (dataPointInput.acceleration) {
        accX = dataPointInput.acceleration.x || 0;
        accY = dataPointInput.acceleration.y || 0;
        accZ = dataPointInput.acceleration.z || 0;
      }
      const newDataPoint = {
        stage: state2.phase,
        timestamp: Math.floor(Date.now()),
        HRMheartRate: dataPointInput.HRMheartRate || 0,
        HRMconfidence: dataPointInput.HRMconfidence || 0,
        HRMfilt: dataPointInput.HRMfilt || 0,
        HRMraw: dataPointInput.HRMraw || 0,
        pressure: Math.round(dataPointInput.pressure) || 0,
        temperature: dataPointInput.temperature || 0,
        altitude: dataPointInput.altitude || 0,
        acceleration: {
          x: accX,
          y: accY,
          z: accZ
        },
        isCharging: dataPointInput.isCharging,
        isInside: dataPointInput.isInside,
        latitude: dataPointInput.latitude,
        longitude: dataPointInput.longitude
      };
      if (!state2.sensorData) {
        state2.sensorData = [];
      }
      state2.sensorData.push(newDataPoint);
      state2.dataPointCount++;
      console.log(
        "Collected point " + state2.dataPointCount + " for phase " + state2.phase + ". Total in memory: " + state2.sensorData.length
      );
      logMemoryUsage();
      if (state2.dataPointCount >= MAX_DATA_POINTS_PER_BATCH) {
        console.log(
          "Batch size " + MAX_DATA_POINTS_PER_BATCH + " reached for phase " + state2.phase + ", saving..."
        );
        if (state2.sensorData.length > 0) {
          saveDataBatch(state2, state2.sensorData);
        }
        state2.dataPointCount = 0;
        state2.sensorData = [];
      }
      if (state2.phase !== QUIZ_STATE.IDLE) {
        collectDataPoint(state2, dataPointInput);
      }
    } catch (e) {
      logError(e, {
        phase: state2.phase,
        dataPointCount: state2.dataPointCount,
        sensorDataLength: state2.sensorData ? state2.sensorData.length : 0,
        memoryFree: process.memory().free
      });
      if (state2.sensorData && state2.sensorData.length > 0) {
        saveDataBatch(state2, state2.sensorData);
      }
      state2.dataPointCount = 0;
      state2.sensorData = [];
      if (process.memory().free < MIN_FREE_MEMORY / 2) {
        logError("Critically low memory - stopping collection", {
          phase: state2.phase,
          memoryFree: process.memory().free
        });
        stopDataCollection(state2);
      } else {
        collectDataPoint(state2, dataPointInput);
      }
    }
  }, dataPollingInterval);
}
function startDataCollection(state2, dataPointInput) {
  console.log("Starting data collection for phase:", state2.phase);
  stopDataCollection(state2);
  collectDataPoint(state2, dataPointInput);
}
function saveDataBatch(state2, dataPoints) {
  if (!dataPoints || dataPoints.length === 0) {
    console.log("No data points to save");
    return;
  }
  try {
    const csvLines = dataPoints.map(function(point) {
      return [
        Math.round(point.timestamp),
        state2.phase,
        // Add phase as second column
        point.HRMheartRate,
        point.HRMconfidence,
        point.HRMfilt,
        point.HRMraw,
        Math.round(point.pressure),
        point.temperature,
        point.altitude,
        point.acceleration.x,
        point.acceleration.y,
        point.acceleration.z,
        point.isCharging,
        point.isInside,
        point.latitude,
        point.longitude
      ].join(",");
    }).join("\n") + "\n";
    var filename = state2.startTime.toString() + "_COMBINED.csv";
    const currentOffset = state2.COMBINED_offset || 0;
    const dataByteLength = csvLines.length;
    console.log(`Saving batch: Phase=${state2.phase}, CurrentOffset=${currentOffset}, DataLength=${dataByteLength}, MaxSize=${MAX_DATA_SIZE}`);
    if (currentOffset + dataByteLength > MAX_DATA_SIZE) {
      throw new Error(`File size would exceed limit. Current offset: ${currentOffset}, Data length: ${dataByteLength}, Max size: ${MAX_DATA_SIZE}`);
    }
    import_Storage.default.write(filename, csvLines, currentOffset, MAX_DATA_SIZE);
    state2.COMBINED_offset = currentOffset + dataByteLength;
    console.log(
      "Saved batch for phase " + state2.phase + ", Points in batch: " + dataPoints.length + ", String length: " + csvLines.length + ", At offset: " + state2.COMBINED_offset
    );
    logMemoryUsage();
    process.memory(true);
  } catch (e) {
    console.log("Error saving data batch:", e);
    logError(e, {
      action: "saving data batch",
      phase: state2.phase,
      dataPointsLength: dataPoints.length
    });
  }
}
function stopDataCollection(state2) {
  try {
    if (state2.dataIntervalRef) {
      clearTimeout(state2.dataIntervalRef);
      state2.dataIntervalRef = null;
    }
    console.log("Data collection stopped for phase:", state2.phase, "COMBINED_offset preserved:", state2.COMBINED_offset);
  } catch (e) {
    logError(e, {
      action: "stopping data collection",
      phase: state2.phase
    });
    if (state2.dataIntervalRef) {
      clearTimeout(state2.dataIntervalRef);
      state2.dataIntervalRef = null;
    }
  }
}
function createDataFile(state2, isNewSession = false) {
  const header = "timestamp,phase,HRMheartRate,HRMconfidence,HRMfilt,HRMraw,pressure,temperature,altitude,accX,accY,accZ,isInside,isCharging,latitude,longitude\n";
  const combinedFilename = state2.startTime + "_COMBINED.csv";
  if (isNewSession) {
    console.log("Creating data file for new quiz session - resetting COMBINED_offset");
    const existingFile = import_Storage.default.read(combinedFilename);
    if (!existingFile) {
      import_Storage.default.write(combinedFilename, header, 0, MAX_DATA_SIZE);
      state2.COMBINED_offset = header.length;
      console.log("Created NEW combined data file:", combinedFilename);
      console.log("Reset COMBINED_offset to header length:", state2.COMBINED_offset);
    } else {
      const actualFileLength = existingFile.length;
      state2.COMBINED_offset = actualFileLength;
      console.log("Combined file already exists:", combinedFilename);
      console.log("Existing file length:", actualFileLength, "Setting COMBINED_offset to:", state2.COMBINED_offset);
      if (actualFileLength >= MAX_DATA_SIZE) {
        console.log("WARNING: File is at or exceeds MAX_DATA_SIZE. Consider increasing limit or implementing file rotation.");
      }
    }
  } else {
    console.log("Phase transition - preserving COMBINED_offset:", state2.COMBINED_offset);
  }
}
function createQuizFile(state2, fileIndex) {
  var index = fileIndex || state2.currentFileIndex || 1;
  if (!state2.startTime) {
    state2.startTime = Math.floor(Date.now());
  }
  createDataFile(state2, false);
  state2.currentFileIndex = index;
  console.log("Quiz phase using combined file, index:", index);
}

// src/data/utils.ts
var QUIZ_FILE_REGEX = /.*_COMBINED\.csv$/;
function hasSufficientQuizFiles() {
  try {
    const allFiles = import_Storage.default.list();
    if (!allFiles || !allFiles.length) {
      console.log("No files found in storage.");
      return false;
    }
    let quizFileCount = 0;
    for (let i = 0; i < allFiles.length; i++) {
      if (QUIZ_FILE_REGEX.test(allFiles[i])) {
        quizFileCount++;
      } else {
      }
    }
    console.log(
      `Found ${quizFileCount} completed quiz sessions out of ${MIN_QUIZ_FILES} required.`
    );
    return quizFileCount >= MIN_QUIZ_FILES;
  } catch (e) {
    const errorMessage = e && typeof e === "object" && "message" in e ? e.message : String(e);
    console.log(`Error checking for quiz files: ${errorMessage}`);
    return false;
  }
}

// src/sensors/sensors.ts
function checkBattery() {
  const batteryLevel = E.getBattery();
  const isCharging = Bangle.isCharging();
  console.log("batteryLevel", batteryLevel);
  console.log("isCharging", isCharging);
  if (!isCharging) {
    console.log("not charging");
    if (batteryLevel <= 10) {
      console.log("battery low, shutting down");
      Bangle.softOff();
    } else if (batteryLevel > 10 && batteryLevel <= 30) {
      console.log("set battery low to true");
      state.batteryLow = true;
    } else {
      console.log("set battery low to false");
      state.batteryLow = false;
    }
  }
  return batteryLevel;
}
function initializeSensors() {
  console.log("initializing sensors");
  Bangle.setOptions({
    powerSave: false
  });
  Bangle.setBarometerPower(true, "app");
  Bangle.setHRMPower(1, "app");
  Bangle.setGPSPower(1, "app");
}
function shutdownSensors() {
  Bangle.setHRMPower(0, "app");
  Bangle.setGPSPower(0, "app");
  Bangle.setBarometerPower(false, "app");
}
function enableGPS() {
  console.log("Enabling GPS");
  Bangle.setGPSPower(1, "app");
}
function disableGPS() {
  console.log("Disabling GPS");
  Bangle.setGPSPower(0, "app");
}

// src/utils/time.ts
function getQuizSchedule() {
  let state2 = null;
  try {
    state2 = import_Storage.default.readJSON(QUIZ_SCHEDULE_FILE);
  } catch (e) {
    console.log("Error reading quiz state file, creating new:", e);
  }
  if (state2 && state2.nextQuizTime !== void 0 && state2.lastQuizTime !== void 0 && state2.calibrationQuizCount !== void 0) {
    return state2;
  } else {
    console.log("No valid quiz state found or file corrupted, creating new.");
    return {
      nextQuizTime: null,
      lastQuizTime: null,
      calibrationQuizCount: 0
    };
  }
}
function saveQuizState(state2) {
  import_Storage.default.writeJSON(QUIZ_SCHEDULE_FILE, state2);
}
function hasHadQuizInLastHour(currentTime) {
  const quizState = getQuizSchedule();
  if (!quizState.lastQuizTime) {
    return false;
  }
  const timeSinceLastQuiz = currentTime - quizState.lastQuizTime;
  return timeSinceLastQuiz < HOUR_MS;
}
function getNextActiveTime(baseTime) {
  const date = new Date(baseTime);
  const hours = date.getHours();
  if (hours < activeHoursStart) {
    date.setHours(activeHoursStart, 0, 0, 0);
    return date.getTime();
  }
  if (hours >= activeHoursEnd) {
    date.setDate(date.getDate() + 1);
    date.setHours(activeHoursStart, 0, 0, 0);
    return date.getTime();
  }
  if (!hasHadQuizInLastHour(baseTime)) {
    return baseTime;
  }
  const quizState = getQuizSchedule();
  if (quizState.lastQuizTime === null) {
    return baseTime;
  }
  return quizState.lastQuizTime + HOUR_MS;
}
function updateLastQuizTime(time) {
  const quizState = getQuizSchedule();
  quizState.lastQuizTime = time;
  saveQuizState(quizState);
  console.log("Updated last quiz time to:", new Date(time).toISOString());
}
function saveSchedule(nextQuizTime, calibrationQuizCount) {
  const quizState = getQuizSchedule();
  quizState.nextQuizTime = nextQuizTime;
  quizState.calibrationQuizCount = calibrationQuizCount;
  saveQuizState(quizState);
  console.log(
    "Saved schedule: nextQuizTime:",
    nextQuizTime ? new Date(nextQuizTime).toISOString() : "null",
    ", calibrationQuizCount:",
    quizState.calibrationQuizCount
  );
}
function clearQuizTimers(state2) {
  if (state2.quizTimeouts && state2.quizTimeouts !== null) {
    if (state2.quizTimeouts.buzzInterval && state2.quizTimeouts.buzzInterval !== null) {
      clearInterval(state2.quizTimeouts.buzzInterval);
      state2.quizTimeouts.buzzInterval = null;
    }
    if (state2.quizTimeouts.reminderTimeout && state2.quizTimeouts.reminderTimeout !== null) {
      clearTimeout(state2.quizTimeouts.reminderTimeout);
      state2.quizTimeouts.reminderTimeout = null;
    }
    if (state2.quizTimeouts.postQuizTimeout && state2.quizTimeouts.postQuizTimeout !== null) {
      clearTimeout(state2.quizTimeouts.postQuizTimeout);
      state2.quizTimeouts.postQuizTimeout = null;
    }
  }
}

// src/linear-regression.ts
var PRECISION = 10;
var CHARS_PER_NUMBER = 20;
var LAMBDA = 1;
function readLine(file, offset, chunkSize) {
  const chunk = require("Storage").read(file, offset, chunkSize);
  return chunk.split("\n")[0];
}
function readNumber(file, index) {
  const x = require("Storage").read(
    file,
    index * CHARS_PER_NUMBER,
    CHARS_PER_NUMBER
  );
  return Number(x);
}
function writeNumber(file, x, index, size) {
  const str = x.toFixed(14).padStart(CHARS_PER_NUMBER).slice(0, 20);
  require("Storage").write(file, str, index * CHARS_PER_NUMBER, size);
}
function getMeanAndStd(nextEntries, entryPerLine) {
  let n = 0;
  let means = new Array(entryPerLine).fill(0);
  let M2s = new Array(entryPerLine).fill(0);
  while (true) {
    const entries = nextEntries();
    if (!entries) {
      break;
    }
    n++;
    entries.forEach((x, i) => {
      let delta = x - means[i];
      means[i] += delta / n;
      let delta2 = x - means[i];
      M2s[i] += delta * delta2;
    });
  }
  let stds = M2s.map((M2) => Math.sqrt(M2 / n));
  return {
    mean: means,
    std: stds
  };
}
function getFeatureStats(dataFile) {
  let entryOffset = HEADERS.join(",").length + 1;
  const nextEntriesForData = () => {
    const line = readLine(dataFile, entryOffset, 170);
    if (!line || !line.includes(",")) {
      return void 0;
    }
    const entries = line.split(",").slice(2).map((x) => Number(x));
    entryOffset += line.length + 1;
    return entries;
  };
  return getMeanAndStd(nextEntriesForData, HEADERS.length - 2);
}
function calculateBrums(data) {
  const getSum = (group) => group.reduce((sum, question) => sum + data[QUESTIONS.indexOf(question)], 0);
  const angerScore = getSum(["angry", "annoyed", "bad tempered", "bitter"]);
  const tensionScore = getSum(["anxious", "nervous", "panicky", "worried"]);
  const depressionScore = getSum([
    "depressed",
    "downhearted",
    "miserable",
    "unhappy"
  ]);
  const fatigueScore = getSum(["exhausted", "sleepy", "tired", "worn-out"]);
  const confusionScore = getSum([
    "confused",
    "uncertain",
    "mixed-up",
    "muddled"
  ]);
  const vigorScore = getSum(["active", "alert", "energetic", "lively"]);
  const happyScore = getSum(["cheerful", "contented", "happy", "satisfied"]);
  const calmnessScore = getSum(["calm", "composed", "relaxed", "restful"]);
  return [
    angerScore,
    confusionScore,
    depressionScore,
    fatigueScore,
    tensionScore,
    vigorScore,
    happyScore,
    calmnessScore
  ];
}
function brumsWithDataStats(outputFile) {
  const timestamps = require("Storage").list(/^\d+_COMBINED\.csv$/).map((file) => file.split("_")[0]);
  let featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "w");
  const header = "Timestamp," + TARGETS.join(",") + "," + HEADERS.slice(2).map((x) => `mean ${x},std ${x}`).join(",") + "\n";
  featureStatsStorage.write(header);
  timestamps.forEach((timestamp) => {
    const dataFile = timestamp + "_COMBINED.csv";
    const ansFile = timestamp + "_answers.csv";
    if (!require("Storage").read(ansFile)) {
      console.log(`Could not read ${ansFile}. Skipping...`);
      return;
    }
    let answers = [];
    try {
      answers = require("Storage").read(ansFile).split("\n")[1].split(",").map((value) => Number(value));
    } catch (e) {
      console.log(`Could not read ${ansFile}. Skipping...`);
      return;
    }
    const brums = calculateBrums(answers);
    const featureStats = getFeatureStats(dataFile);
    const featureStatsStr = featureStats.mean.map((mean, i) => `${mean},${featureStats.std[i]}`).join(",");
    const row = timestamp + "," + brums.join(",") + "," + featureStatsStr + "\n";
    featureStatsStorage.write(row);
    console.log("A new row added for quiz taken at ", timestamp);
  });
  featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "r");
  const outputLength = featureStatsStorage.getLength();
  let outOffset = 0;
  while (true) {
    const line = featureStatsStorage.readLine();
    if (!line) {
      break;
    }
    require("Storage").write(outputFile, line, outOffset, outputLength);
    outOffset += line.length;
  }
  featureStatsStorage.erase();
}
function determinationCoefficient(actual, predicted, precision) {
  const numSamples = predicted.length;
  if (numSamples === 0) return NaN;
  let n = 0;
  let sum = 0;
  for (let i = 0; i < numSamples; i++) {
    const actualVal = actual.getValue(i);
    const predictedVal = predicted.getValue(i);
    if (actualVal !== null && predictedVal !== null && !isNaN(actualVal) && !isNaN(predictedVal)) {
      n++;
      sum += actualVal;
    }
  }
  let mean = sum / n;
  let ssyy = 0;
  let sse = 0;
  for (let i = 0; i < numSamples; i++) {
    const actualVal = actual.getValue(i);
    const predictedVal = predicted.getValue(i);
    if (actualVal !== null && predictedVal !== null && !isNaN(actualVal) && !isNaN(predictedVal)) {
      let diff = actualVal - mean;
      ssyy += diff * diff;
      let residual = actualVal - predictedVal;
      sse += residual * residual;
    }
  }
  return round(1 - sse / ssyy, precision);
}
function gaussianElimination(matrix) {
  const n = matrix.length;
  const coefficients = new Array(n);
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(matrix[j][i]) > Math.abs(matrix[maxRow][i])) {
        maxRow = j;
      }
    }
    const tmp = matrix[i];
    matrix[i] = matrix[maxRow];
    matrix[maxRow] = tmp;
    if (Math.abs(matrix[i][i]) < 1e-10) {
      console.log(`Matrix is singular or near-singular at row ${i}, pivot = ${matrix[i][i]}`);
      throw new Error(`Matrix is singular - cannot solve linear system. Pivot at row ${i} is ${matrix[i][i]}`);
    }
    for (let j = i + 1; j < n; j++) {
      const factor = matrix[j][i] / matrix[i][i];
      for (let k = i; k < n + 1; k++) {
        matrix[j][k] -= factor * matrix[i][k];
      }
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    coefficients[i] = matrix[i][n];
    for (let j = i + 1; j < n; j++) {
      coefficients[i] -= matrix[i][j] * coefficients[j];
    }
    coefficients[i] /= matrix[i][i];
  }
  return coefficients;
}
function round(number, precision) {
  let factor = Math.pow(10, precision);
  return Math.round(number * factor) / factor;
}
function linearRegression(X, y, precision) {
  const m = X.numSamples;
  const n = X.numFeatures + 1;
  if (m === 0) {
    throw new Error("No valid data points found");
  }
  if (m < n) {
    console.log(`WARNING: Underdetermined system - ${m} samples < ${n} parameters (${X.numFeatures} features + 1 bias)`);
    console.log(`Ridge regularization (\u03BB=${LAMBDA}) will help stabilize the solution`);
  }
  if (m === n) {
    console.log(`WARNING: Exactly determined system - ${m} samples = ${n} parameters`);
    console.log(`Ridge regularization (\u03BB=${LAMBDA}) will help prevent overfitting`);
  }
  let XTX = [];
  let XTy = [];
  for (let i = 0; i < n; i++) {
    XTX[i] = [];
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < m; k++) {
        sum += X.getValue(k, i) * X.getValue(k, j);
      }
      XTX[i][j] = sum;
    }
  }
  for (let i = 1; i < n; i++) {
    XTX[i][i] += m * LAMBDA;
  }
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let k = 0; k < m; k++) {
      sum += X.getValue(k, i) * y.getValue(k);
    }
    XTy[i] = sum;
  }
  let augmentedMatrix = [];
  for (let i = 0; i < n; i++) {
    augmentedMatrix[i] = [];
    for (let j = 0; j < n; j++) {
      augmentedMatrix[i].push(round(XTX[i][j], PRECISION));
    }
    augmentedMatrix[i].push(round(XTy[i], PRECISION));
  }
  const rawCoefficients = gaussianElimination(augmentedMatrix);
  const coefficients = rawCoefficients.map((coeff) => round(coeff, precision));
  const bias = coefficients[0];
  const weights = coefficients.slice(1);
  const predict = (features) => {
    let prediction = bias;
    for (let i = 0; i < features.length; i++) {
      prediction += weights[i] * features[i];
    }
    return round(prediction, precision);
  };
  for (let i = 0; i < m; i++) {
    const features = [];
    for (let j = 1; j < n; j++) {
      features.push(X.getValue(i, j));
    }
    const predictedVal = predict(features);
    writeNumber(
      "__LINEAR_REGRESSION_PRED",
      predictedVal,
      i,
      m * CHARS_PER_NUMBER
    );
  }
  const predictions = {
    length: m,
    getValue: (i) => readNumber("__LINEAR_REGRESSION_PRED", i)
  };
  const r2 = determinationCoefficient(y, predictions, precision);
  let equationString = "y = ".concat(bias.toString());
  weights.forEach((weight, i) => {
    let sign = weight >= 0 ? " + " : " - ";
    let absWeight = Math.abs(weight);
    equationString += "".concat(sign).concat(absWeight.toString(), "x").concat((i + 1).toString());
  });
  require("Storage").erase("__LINEAR_REGRESSION_PRED");
  return {
    coefficients,
    // [bias, weight1, weight2, ...]
    bias,
    weights,
    predict,
    r2,
    equation: coefficients,
    string: equationString
  };
}
function runLinearRegression(features, target, forceCreateTrainingFile = false) {
  const trainingDataFile = "REGRESSION_TRAINING.csv";
  if (forceCreateTrainingFile || !require("Storage").read(trainingDataFile)) {
    require("Storage").erase(trainingDataFile);
    brumsWithDataStats(trainingDataFile);
    const files = require("Storage").list(/^WEIGHT_.+\.json$/);
    files.forEach((file) => require("Storage").erase(file));
  }
  let offset = 0;
  const readNextLine = () => {
    let soFar = "";
    const chunkSize = 100;
    let curOffset = offset;
    while (true) {
      const chunk = require("Storage").read(
        trainingDataFile,
        curOffset,
        chunkSize
      );
      if (!chunk) break;
      soFar += chunk;
      curOffset += chunk.length;
      if (chunk.includes("\n")) {
        break;
      }
    }
    let str = soFar.split("\n")[0];
    offset += str.length + 1;
    if (str.length > 0 && str[str.length - 1] === "\r") {
      str = str.substring(0, str.length - 1);
    }
    return str;
  };
  const headers = readNextLine().split(",");
  let sampleCount = 0;
  while (readNextLine()) sampleCount++;
  offset = 0;
  readNextLine();
  const featureIndices = features.map((feature) => headers.indexOf(feature));
  const targetIndex = headers.indexOf(target);
  const xFileSize = (features.length + 1) * CHARS_PER_NUMBER * sampleCount;
  const yFileSize = CHARS_PER_NUMBER * sampleCount;
  const getIndex = (row, col) => row * (features.length + 1) + col;
  let curRow = 0;
  let skippedRows = 0;
  while (true) {
    const line = readNextLine();
    if (!line) {
      break;
    }
    const row = line.split(",");
    const yValue = Number(row[targetIndex]);
    if (isNaN(yValue)) {
      skippedRows++;
      console.log(`Skipping row with NaN target value: ${line.substring(0, 50)}...`);
      continue;
    }
    let hasInvalidFeatures = false;
    featureIndices.forEach((i) => {
      const featureValue = Number(row[i]);
      if (isNaN(featureValue)) {
        hasInvalidFeatures = true;
      }
    });
    if (hasInvalidFeatures) {
      skippedRows++;
      console.log(`Skipping row with invalid feature values: ${line.substring(0, 50)}...`);
      continue;
    }
    writeNumber("__LINEAR_REGRESSION_X", 1, getIndex(curRow, 0), xFileSize);
    let curCol = 1;
    featureIndices.forEach(
      (i) => writeNumber(
        "__LINEAR_REGRESSION_X",
        Number(row[i]),
        getIndex(curRow, curCol++),
        xFileSize
      )
    );
    writeNumber("__LINEAR_REGRESSION_y", yValue, curRow, yFileSize);
    curRow++;
    console.log(
      `Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`
    );
  }
  console.log(`Total rows processed: ${curRow}, skipped: ${skippedRows}`);
  if (curRow === 0) {
    throw new Error("No valid training data found - all rows were skipped");
  }
  const X = {
    numSamples: curRow,
    numFeatures: features.length,
    getValue: (row, col) => {
      return readNumber(
        "__LINEAR_REGRESSION_X",
        row * (features.length + 1) + col
      );
    }
  };
  const y = {
    getValue: (i) => {
      return readNumber("__LINEAR_REGRESSION_y", i);
    }
  };
  console.log(`Training with ${X.numSamples} samples and ${X.numFeatures} features`);
  console.log(
    `Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`
  );
  const final = linearRegression(X, y, PRECISION);
  require("Storage").erase("__LINEAR_REGRESSION_X");
  require("Storage").erase("__LINEAR_REGRESSION_y");
  return final;
}

// src/experiment-completion.ts
function processExperimentCompletion() {
  const completionTimestamp = Date.now().toFixed(0);
  const outputFileName = `experiment_results_${completionTimestamp}.csv`;
  try {
    console.log("Calculating experiment summary...");
    const results = calculateExperimentSummary();
    console.log("Experiment summary completed");
    const modelExists = import_Storage.default.readJSON(MODEL_FILE_NAME);
    if (modelExists) {
      console.log("Model already exists, skipping regression training");
      results.regressionPerformed = true;
      results.regressionRSquared = modelExists.r2 || 0;
      return results;
    }
    try {
      console.log("Performing linear regression analysis...");
      const candidateFeatures = [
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
      const features = selectNonSingularFeatures(candidateFeatures, 5);
      const target = "BRUMS_Fatigue";
      console.log(`Selected ${features.length} features: ${features.join(", ")}`);
      if (!hasValidDataForRegression(features, target)) {
        console.log(
          "No valid data points found for regression. Skipping regression analysis."
        );
        results.regressionPerformed = false;
        return results;
      }
      console.log("Running linear regression with ridge regularization...");
      const regressionResult = runLinearRegression(features, target, false);
      console.log("regressionResult", regressionResult);
      import_Storage.default.writeJSON(MODEL_FILE_NAME, {
        coefficients: regressionResult.coefficients,
        bias: regressionResult.bias,
        weights: regressionResult.weights,
        r2: regressionResult.r2,
        features,
        target
      });
      results.regressionPerformed = true;
      results.regressionRSquared = regressionResult.r2;
      console.log(
        `Linear regression completed with R\xB2 = ${regressionResult.r2.toFixed(4)}`
      );
      console.log(`Regression equation: ${regressionResult.string}`);
    } catch (error) {
      console.log("Error performing linear regression:", error);
      results.regressionPerformed = false;
    }
    saveExperimentCompletion(results);
    console.log(`Experiment completed! Results saved to ${outputFileName}`);
    return results;
  } catch (error) {
    console.log("Error processing experiment completion:", error);
    throw error;
  }
}
function calculateExperimentSummary() {
  const combinedFiles = import_Storage.default.list(/.*_COMBINED\.csv$/);
  const totalSessions = combinedFiles.length;
  console.log(`Calculating summary for ${totalSessions} completed sessions`);
  const allBrumsScores = [];
  const allSensorStats = [];
  combinedFiles.forEach((filename) => {
    const timestamp = filename.split("_")[0];
    const answersFile = `${timestamp}_answers.csv`;
    try {
      console.log(`Processing session ${timestamp}...`);
      const brumsScores = getBrumsFromAnswersCSV(answersFile);
      if (brumsScores) {
        console.log(`Found BRUMS scores for ${timestamp}`);
        allBrumsScores.push(brumsScores);
      } else {
        console.log(`No BRUMS scores found for ${timestamp}`);
      }
      console.log(`Getting sensor stats for ${filename}...`);
      const sensorStats = getFeatureStats2(filename);
      if (sensorStats) {
        console.log(
          `Found sensor stats for ${timestamp}: means=${sensorStats.mean.length}, stds=${sensorStats.std.length}`
        );
        const combinedStats = [...sensorStats.mean, ...sensorStats.std];
        allSensorStats.push(combinedStats);
        console.log(
          `Added sensor stats for ${timestamp}, total sessions: ${allSensorStats.length}`
        );
      } else {
        console.log(`No sensor stats found for ${timestamp}`);
      }
    } catch (error) {
      console.log(`ERROR processing session ${timestamp}:`, error);
    }
  });
  return {
    // brumsZScores,
    // sensorZScores,
    totalSessions,
    completionTimestamp: Date.now(),
    regressionPerformed: false
    // Will be updated after regression is performed
  };
}
function saveExperimentCompletion(results) {
  const completionData = {
    completed: true,
    completionTimestamp: results.completionTimestamp.toFixed(0),
    totalSessions: results.totalSessions,
    // brumsZScoresMeans: results.brumsZScores.means,
    // brumsZScoresStds: results.brumsZScores.stds,
    // sensorZScoresMeans: results.sensorZScores.means,
    // sensorZScoresStds: results.sensorZScores.stds,
    regressionPerformed: results.regressionPerformed,
    regressionRSquared: results.regressionRSquared
  };
  import_Storage.default.writeJSON(EXPERIMENT_COMPLETION_FILE_NAME, completionData);
  console.log("Experiment completion status saved");
}
function isExperimentCompleted() {
  try {
    const completionData = import_Storage.default.readJSON(
      EXPERIMENT_COMPLETION_FILE_NAME
    );
    if (completionData && completionData.completed === true) {
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}
function hasValidDataForRegression(features, target) {
  try {
    const combinedFiles = import_Storage.default.list(/.*_COMBINED\.csv$/);
    if (combinedFiles.length === 0) {
      console.log("No combined files found for regression validation");
      return false;
    }
    let validDataPoints = 0;
    combinedFiles.forEach((filename) => {
      const timestamp = filename.split("_")[0];
      const answersFile = `${timestamp}_answers.csv`;
      try {
        const brumsScores = getBrumsFromAnswersCSV(answersFile);
        if (!brumsScores) {
          return;
        }
        const sensorStats = getFeatureStats2(filename);
        if (!sensorStats || sensorStats.mean.length === 0 || sensorStats.std.length === 0) {
          return;
        }
        validDataPoints++;
      } catch (error) {
        console.log(`Error validating session ${timestamp}:`, error);
      }
    });
    console.log(`Found ${validDataPoints} valid data points for regression`);
    return validDataPoints > 0;
  } catch (error) {
    console.log("Error checking for valid regression data:", error);
    return false;
  }
}
function getBrumsFromAnswersCSV(answersFile) {
  try {
    const content = import_Storage.default.read(answersFile);
    if (!content) return null;
    const lines = content.split("\n");
    if (lines.length < 2) return null;
    const dataRow = lines[1].split(",");
    const answers = dataRow.map((x) => Number(x));
    return calculateBrums2(answers);
  } catch (error) {
    console.log("Error reading answers CSV:", error);
    return null;
  }
}
function calculateBrums2(data) {
  const QUESTIONS2 = [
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
    "in pain"
  ];
  const getSum = (group) => group.reduce((sum, question) => sum + data[QUESTIONS2.indexOf(question)], 0);
  const angerScore = getSum(["angry", "annoyed", "bad tempered", "bitter"]);
  const tensionScore = getSum(["anxious", "nervous", "panicky", "worried"]);
  const depressionScore = getSum([
    "depressed",
    "downhearted",
    "miserable",
    "unhappy"
  ]);
  const fatigueScore = getSum(["exhausted", "sleepy", "tired", "worn-out"]);
  const confusionScore = getSum([
    "confused",
    "uncertain",
    "mixed-up",
    "muddled"
  ]);
  const vigorScore = getSum(["active", "alert", "energetic", "lively"]);
  const happyScore = getSum(["cheerful", "contented", "happy", "satisfied"]);
  const calmnessScore = getSum(["calm", "composed", "relaxed", "restful"]);
  return [
    angerScore,
    confusionScore,
    depressionScore,
    fatigueScore,
    tensionScore,
    vigorScore,
    happyScore,
    calmnessScore
  ];
}
function readLine2(file, offset, chunkSize) {
  const chunk = require("Storage").read(file, offset, chunkSize);
  return chunk.split("\n")[0];
}
function getFeatureStats2(dataFile) {
  let entryOffset = HEADERS.join(",").length + 1;
  const nextEntriesForData = () => {
    const line = readLine2(dataFile, entryOffset, 170);
    if (!line || !line.includes(",")) {
      return void 0;
    }
    const entries = line.split(",").slice(2).map((x) => Number(x));
    entryOffset += line.length + 1;
    return entries;
  };
  return getMeanAndStd2(nextEntriesForData, HEADERS.length - 2);
}
function getMeanAndStd2(nextEntries, entryPerLine) {
  let n = 0;
  let means = new Array(entryPerLine).fill(0);
  let M2s = new Array(entryPerLine).fill(0);
  const maxIterations = 1e4;
  while (n < maxIterations) {
    if (process.memory().free < MIN_FREE_MEMORY) {
      console.log("Low memory detected, stopping feature stats calculation");
      break;
    }
    const entries = nextEntries();
    if (!entries) {
      break;
    }
    n++;
    entries.forEach((x, i) => {
      if (i < entryPerLine && !isNaN(x)) {
        let delta = x - means[i];
        means[i] += delta / n;
        let delta2 = x - means[i];
        M2s[i] += delta * delta2;
      }
    });
  }
  if (n === 0) {
    console.log("No valid data found for feature stats");
    return {
      mean: new Array(entryPerLine).fill(0),
      std: new Array(entryPerLine).fill(1)
    };
  }
  let stds = M2s.map((M2) => Math.sqrt(M2 / n));
  return {
    mean: means,
    std: stds
  };
}
function selectNonSingularFeatures(candidateFeatures, maxFeatures) {
  const combinedFiles = import_Storage.default.list(/.*_COMBINED\.csv$/);
  const featureVariances = [];
  candidateFeatures.forEach((featureName) => {
    const values = [];
    combinedFiles.forEach((filename) => {
      const timestamp = filename.split("_")[0];
      const answersFile = `${timestamp}_answers.csv`;
      try {
        const brumsScores = getBrumsFromAnswersCSV(answersFile);
        if (!brumsScores) return;
        const sensorStats = getFeatureStats2(filename);
        if (!sensorStats) return;
        const featureMap = {};
        HEADERS.slice(2).forEach((header, i) => {
          featureMap[`mean ${header}`] = sensorStats.mean[i];
          featureMap[`std ${header}`] = sensorStats.std[i];
        });
        if (featureMap[featureName] !== void 0) {
          values.push(featureMap[featureName]);
        }
      } catch (error) {
      }
    });
    if (values.length > 1) {
      const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
      const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
      featureVariances.push({ feature: featureName, variance });
    }
  });
  const selectedFeatures = featureVariances.filter((item) => item.variance > 1e-10).sort((a, b) => b.variance - a.variance).slice(0, maxFeatures).map((item) => item.feature);
  console.log(`Feature selection: ${selectedFeatures.length} features selected from ${candidateFeatures.length} candidates`);
  featureVariances.slice(0, Math.min(10, featureVariances.length)).forEach((item) => {
    console.log(`  ${item.feature}: variance = ${item.variance.toFixed(6)}`);
  });
  return selectedFeatures;
}

// src/inference/inference-phase.ts
var PREDICTION_UPDATE_INTERVAL = 5e3;
var predictionInterval = null;
var vibrationState = {
  freq: 0.5,
  isVibrating: false,
  timerHandle: null
};
var lastPrediction = 0;
var ROLLING_WINDOW_SIZE = 12;
var sensorDataWindow = [];
var FATIGUE_THRESHOLDS = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
};
function setFrequency(freq) {
  vibrationState.freq = freq;
}
function vibe() {
  const halfPeriod = 1e3 / vibrationState.freq / 2;
  if (vibrationState.isVibrating) {
    Bangle.buzz(0);
  } else {
    Bangle.buzz(halfPeriod);
  }
  vibrationState.isVibrating = !vibrationState.isVibrating;
  if (vibrationState.timerHandle) clearInterval(vibrationState.timerHandle);
  vibrationState.timerHandle = setInterval(vibe, halfPeriod);
}
function stopVibration() {
  if (vibrationState.timerHandle) {
    clearInterval(vibrationState.timerHandle);
    vibrationState.timerHandle = null;
  }
  Bangle.buzz(0);
  vibrationState.isVibrating = false;
}
function controlVibrationPattern(fatigueLevel) {
  if (fatigueLevel === "LOW") {
    setFrequency(1);
    vibe();
  } else if (fatigueLevel === "MEDIUM") {
    setFrequency(5);
    vibe();
  } else if (fatigueLevel === "HIGH") {
    setFrequency(10);
    vibe();
  } else {
    stopVibration();
  }
}
function startInferencePhase(state2) {
  console.log("Starting inference phase - real-time fatigue prediction");
  initializeSensors();
  state2.phase = QUIZ_STATE.INFERENCE;
  if (!isModelTrained()) {
    console.log("No trained model found. Cannot start inference phase.");
    drawModelMissingScreen();
    return;
  }
  startSensorListeners();
  setFrequency(1);
  startPredictionInterval(state2);
  drawInferenceScreen(0, "Initializing...");
}
function isModelTrained() {
  try {
    const model = import_Storage.default.readJSON(MODEL_FILE_NAME);
    return model && model.weights && model.weights.length > 0;
  } catch (error) {
    console.log("Error checking for trained linear regression model:", error);
    return false;
  }
}
function calculateSensorStats(fieldName) {
  console.log(`
=== Calculating stats for ${fieldName} ===`);
  console.log(`Window size: ${sensorDataWindow.length}`);
  if (sensorDataWindow.length === 0) {
    console.log(`No data in window for ${fieldName}`);
    return { mean: 0, std: 0 };
  }
  const rawValues = sensorDataWindow.map((data) => data[fieldName]);
  console.log(`Raw values for ${fieldName}:`, rawValues);
  const values = sensorDataWindow.map((data) => {
    let value = data[fieldName];
    if (typeof value === "string" && !isNaN(parseFloat(value))) {
      value = parseFloat(value);
    }
    return value;
  }).filter((val) => {
    if (fieldName === "HRMheartRate" && val === 0) {
      console.log(`Filtering out 0 value for ${fieldName}`);
      return false;
    }
    const isValid = val !== void 0 && val !== null && !isNaN(val) && typeof val === "number";
    if (!isValid) {
      console.log(`Invalid value filtered out: ${val} (${typeof val})`);
    }
    return isValid;
  });
  console.log(`Valid values for ${fieldName}:`, values);
  if (values.length === 0) {
    if (fieldName === "HRMheartRate") {
      console.log("HRMheartRate sensor not working, using default value");
      return { mean: 75, std: 10 };
    }
    console.log(`No valid values for ${fieldName}, returning zeros`);
    return { mean: 0, std: 0 };
  }
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);
  console.log(
    `Stats for ${fieldName}: mean=${mean.toFixed(3)}, std=${std.toFixed(3)}`
  );
  return { mean, std };
}
function makeFatiguePrediction() {
  try {
    const model = import_Storage.default.readJSON(MODEL_FILE_NAME);
    if (!model || !model.weights || !model.bias || !model.features) {
      throw new Error("No valid model found");
    }
    if (sensorDataWindow.length < Math.min(3, ROLLING_WINDOW_SIZE / 2)) {
      return 0;
    }
    const featureValues = [];
    console.log("Calculating features for:", model.features);
    for (let i = 0; i < model.features.length; i++) {
      const featureName = model.features[i];
      let value = 0;
      console.log(`
Processing feature ${i}: "${featureName}"`);
      try {
        if (featureName.startsWith("mean ")) {
          const sensorField = featureName.substring(5);
          console.log(`Extracting mean for sensor field: "${sensorField}"`);
          const stats = calculateSensorStats(sensorField);
          value = stats.mean;
          console.log(`${featureName}: ${value}`);
        } else if (featureName.startsWith("std ")) {
          const sensorField = featureName.substring(4);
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
    let prediction = model.bias;
    console.log(`Starting with bias: ${prediction}`);
    for (let i = 0; i < model.weights.length && i < featureValues.length; i++) {
      const contribution = model.weights[i] * featureValues[i];
      prediction += contribution;
      console.log(
        `Feature ${i} (${model.features[i]}): weight=${model.weights[i]}, value=${featureValues[i]}, contribution=${contribution.toFixed(3)}, running_total=${prediction.toFixed(3)}`
      );
    }
    console.log(`Final prediction: ${prediction.toFixed(3)}`);
    console.log("=== END PREDICTION ===\n");
    return Math.max(0, prediction);
  } catch (error) {
    console.log("Error making fatigue prediction:", error);
    throw error;
  }
}
function startPredictionInterval(state2) {
  if (predictionInterval) {
    clearInterval(predictionInterval);
  }
  predictionInterval = setInterval(() => {
    if (state2.phase !== QUIZ_STATE.INFERENCE) {
      if (predictionInterval) {
        clearInterval(predictionInterval);
        predictionInterval = null;
      }
      return;
    }
    const sensorData = getSensorData();
    console.log("\n=== NEW SENSOR DATA ===");
    console.log("Current sensor data:", JSON.stringify(sensorData));
    console.log("Key sensor values:");
    console.log(`  HRMheartRate: ${sensorData.HRMheartRate}`);
    console.log(`  HRMconfidence: ${sensorData.HRMconfidence}`);
    console.log(`  temperature: ${sensorData.temperature}`);
    console.log(`  pressure: ${sensorData.pressure}`);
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
    if (sensorDataWindow.length > ROLLING_WINDOW_SIZE) {
      sensorDataWindow.shift();
    }
    try {
      const prediction = makeFatiguePrediction();
      lastPrediction = prediction;
      let fatigueLevel = "LOW";
      if (prediction >= FATIGUE_THRESHOLDS.HIGH) {
        fatigueLevel = "HIGH";
      } else if (prediction >= FATIGUE_THRESHOLDS.MEDIUM) {
        fatigueLevel = "MEDIUM";
      }
      drawInferenceScreen(prediction, fatigueLevel);
      controlVibrationPattern(fatigueLevel);
      console.log(
        `Fatigue prediction: ${prediction.toFixed(2)} (${fatigueLevel})`
      );
    } catch (error) {
      console.log("Error making fatigue prediction:", error);
      drawInferenceScreen(lastPrediction, "Error");
    }
  }, PREDICTION_UPDATE_INTERVAL);
}
function drawInferenceScreen(prediction, fatigueLevel) {
  g.clear();
  g.setFont("Dylex7x13");
  g.setColor(0, 0, 0);
  g.setFontAlign(0, 0);
  g.drawString("Fatigue Prediction", g.getWidth() / 2, 30);
  g.setFont("Dylex7x13");
  g.drawString(prediction.toFixed(3), g.getWidth() / 2, g.getHeight() / 2 - 10);
  g.setFont("Dylex7x13");
  if (fatigueLevel === "HIGH") {
    g.setColor(1, 0, 0);
  } else if (fatigueLevel === "MEDIUM") {
    g.setColor(1, 0.5, 0);
  } else if (fatigueLevel === "LOW") {
    g.setColor(0, 1, 0);
  } else {
    g.setColor(1, 1, 1);
  }
  g.drawString(fatigueLevel, g.getWidth() / 2, g.getHeight() / 2 + 30);
  const barWidth = g.getWidth() - 40;
  const barHeight = 20;
  const barX = 20;
  const barY = g.getHeight() - 40;
  g.setColor(0.2, 0.2, 0.2);
  g.fillRect(barX, barY, barX + barWidth, barY + barHeight);
  const maxPrediction = 4;
  const fillWidth = Math.min(Math.max(0, prediction / maxPrediction), 1) * barWidth;
  if (fatigueLevel === "HIGH") {
    g.setColor(1, 0, 0);
  } else if (fatigueLevel === "MEDIUM") {
    g.setColor(1, 0.5, 0);
  } else {
    g.setColor(0, 1, 0);
  }
  g.fillRect(barX, barY, barX + fillWidth, barY + barHeight);
  const now = /* @__PURE__ */ new Date();
  const timeStr = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
  g.setFont("Dylex7x13");
  g.setColor(1, 1, 1);
  g.drawString(timeStr, g.getWidth() / 2, g.getHeight() - 15);
  g.flip();
}
function drawModelMissingScreen() {
  g.clear();
  g.setFont("Dylex7x13");
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0);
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

// src/calibration/calibration-phase.ts
var helloWorldInterval = null;
function drawCalibrationScreen(state2) {
  if (state2.clockInterval) {
    clearTimeout(state2.clockInterval);
    state2.clockInterval = null;
  }
  if (helloWorldInterval) {
    clearInterval(helloWorldInterval);
    helloWorldInterval = null;
  }
  g.clear();
  const combinedFiles = import_Storage.default.list(/.*_COMBINED\.csv$/);
  const totalFiles = combinedFiles.length;
  const hasSufficientFiles = hasSufficientQuizFiles();
  const experimentCompleted = isExperimentCompleted();
  g.setFont("Dylex7x13");
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0);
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
function startCalibrationPhase(state2) {
  state2.phase = QUIZ_STATE.CALIBRATION;
  const modelExists = import_Storage.default.readJSON("fatigue_model.json");
  const needsProcessing = hasSufficientQuizFiles() && (!isExperimentCompleted() || !modelExists);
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
    }
  }
  drawCalibrationScreen(state2);
  setupInferenceButtonHandler(state2);
}
function setupInferenceButtonHandler(state2) {
  Bangle.on("drag", (e) => {
    if (e.b === 0) {
      handleInferenceButtonTouch({ x: e.x, y: e.y }, state2);
    }
  });
}
function handleInferenceButtonTouch(xy, state2) {
  if (state2.phase !== QUIZ_STATE.CALIBRATION || !isExperimentCompleted()) {
    return;
  }
  const buttonY = g.getHeight() - 60;
  const buttonHeight = 40;
  const buttonX1 = g.getWidth() / 2 - 80;
  const buttonX2 = g.getWidth() / 2 + 80;
  if (xy.y >= buttonY && xy.y <= buttonY + buttonHeight && xy.x >= buttonX1 && xy.x <= buttonX2) {
    console.log("Inference button pressed");
    Bangle.buzz(100);
    startInferencePhase(state2);
  }
}

// src/quiz/schedule.ts
function scheduleNextQuiz() {
  console.log("scheduling next quiz");
  if (hasSufficientQuizFiles()) {
    console.log("Sufficient quiz files found. Moving to calibration phase.");
    state.phase = QUIZ_STATE.CALIBRATION;
    startCalibrationPhase(state);
    return;
  }
  const now = Math.floor(Date.now());
  state.startTime = null;
  state.nextQuizTime = getNextActiveTime(now);
  saveSchedule(state.nextQuizTime, state.calibrationQuizCount);
  const currentHour = new Date(now).getHours();
  if (currentHour >= activeHoursStart && currentHour < activeHoursEnd) {
    const timeUntilPreCollection = Math.max(
      0,
      state.nextQuizTime - PRE_QUIZ_DURATION - now
    );
    console.log("timeUntilPreCollection", timeUntilPreCollection);
    console.log(
      "Next quiz scheduled for: " + new Date(state.nextQuizTime).toString()
    );
    console.log("state.phase", state.phase);
    setTimeout(function() {
      if (state.phase === QUIZ_STATE.IDLE) {
        logMemoryUsage();
        startPreQuizCollection();
      }
    }, timeUntilPreCollection);
  } else {
  }
}

// src/quiz/quiz.ts
function startPreQuizCollection() {
  console.log("Starting pre-quiz collection");
  state.phase = QUIZ_STATE.PRE;
  state.answers = [];
  state.sensorData = [];
  state.currentQuizAnswersFormatted = new Array(questions.length).fill("");
  drawWaitingScreen(state);
  if (!state.startTime) {
    state.startTime = Math.floor(Date.now());
    console.log(
      "Starting new quiz at:",
      new Date(state.startTime).toISOString()
    );
    createDataFile(state, true);
  }
  enableGPS();
  initializeSensors();
  startDataCollection(state, dataPoint);
  setTimeout(function() {
    console.log("Pre-collection phase complete, saving data...");
    stopDataCollection(state);
    startQuiz();
  }, PRE_QUIZ_DURATION);
}
function startQuiz() {
  state.phase = QUIZ_STATE.QUIZ;
  state.canAnswer = true;
  state.currentQuestion = 0;
  state.sensorData = [];
  console.log("Starting quiz phase");
  Bangle.setLocked(false);
  Bangle.setBacklight(1);
  createQuizFile(state);
  startDataCollection(state, dataPoint);
  state.quizTimeouts = {
    buzzInterval: null,
    reminderTimeout: null,
    postQuizTimeout: null
  };
  Bangle.setOptions({ lockTimeout: 1e3 * 60 * 20 });
  startQuizBuzzer();
  drawScreen(state);
}
function startQuizBuzzer() {
  state.quizTimeouts.buzzInterval = setTimeout(() => {
    Bangle.buzz(2e3);
    clearTimeout(state.quizTimeouts.buzzInterval);
    startQuizBuzzer();
  }, 2e3);
}
function startReminderBuzzer(state2) {
  if (state2.phase !== QUIZ_STATE.QUIZ) {
    clearQuizTimers(state2);
    return;
  }
  clearQuizTimers(state2);
  state2.quizTimeouts = state2.quizTimeouts || {
    buzzInterval: null,
    reminderTimeout: null,
    postQuizTimeout: null
  };
  console.log("Paused data collection due to inactivity");
  stopDataCollection(state2);
  state2.quizTimeouts.reminderTimeout = setTimeout(() => {
    if (state2.phase !== QUIZ_STATE.QUIZ) {
      clearQuizTimers(state2);
      return;
    }
    console.log("Quiz reminder timeout triggered");
    state2.quizTimeouts.buzzInterval = setInterval(() => {
      if (state2.phase === QUIZ_STATE.QUIZ) {
        Bangle.buzz(2e3);
      } else {
        clearQuizTimers(state2);
      }
    }, 2e3);
  }, REMINDER_BUZZ_TIME);
  Bangle.setLocked(false);
  Bangle.setBacklight(1);
  Bangle.setOptions({ lockTimeout: 1e3 * 60 * 20 });
}
function stopQuiz() {
  Bangle.setOptions({ lockTimeout: 1e3 * 30 });
  clearQuizTimers(state);
  if (state.clockInterval) {
    clearInterval(state.clockInterval);
    state.clockInterval = null;
  }
  if (state.sensorData && state.sensorData.length > 0) {
    saveDataBatch(state, state.sensorData);
    state.sensorData = [];
  }
  console.log("Quiz phase complete, saving data...");
  stopDataCollection(state);
  state.phase = QUIZ_STATE.POST;
  createDataFile(state, false);
  console.log("Starting post-collection phase");
  state.quizTimeouts.postQuizTimeout = setTimeout(function() {
    console.log("Post-collection phase complete, saving final data...");
    if (state.sensorData && state.sensorData.length > 0) {
      saveDataBatch(state, state.sensorData);
      state.sensorData = [];
    }
    stopDataCollection(state);
    shutdownSensors();
    disableGPS();
    if (state.startTime && state.currentQuizAnswersFormatted && state.currentQuizAnswersFormatted.length === questions.length) {
      const answersFilename = `${state.startTime}_answers.csv`;
      let headerParts = [];
      for (let i = 0; i < questions.length; i++) {
        headerParts.push(i.toString());
      }
      const headerRow = headerParts.join(",") + "\n";
      const valueRow = state.currentQuizAnswersFormatted.join(",") + "\n";
      try {
        import_Storage.default.write(answersFilename, headerRow + valueRow);
        console.log(`BRUMS answers saved to ${answersFilename}`);
      } catch (e) {
        console.log("Error saving BRUMS answers CSV:", e);
      }
    }
    state.phase = QUIZ_STATE.IDLE;
    console.log("SCHEDULING NEXT ONE");
    state.calibrationQuizCount++;
    if (!hasSufficientQuizFiles()) {
      scheduleNextQuiz();
    } else {
      console.log("Sufficient quiz files collected. Moving to calibration phase.");
      state.phase = QUIZ_STATE.CALIBRATION;
      startCalibrationPhase(state);
    }
  }, POST_QUIZ_DURATION);
  startDataCollection(state, dataPoint);
  drawWaitingScreen(state);
  updateLastQuizTime(Math.floor(Date.now()));
}

// src/sensors/listener.ts
var dataPoint = {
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
  longitude: 0
};
function startSensorListeners() {
  console.log("Starting sensor listeners for inference");
  Bangle.setHRMPower(1, "inference");
  Bangle.setGPSPower(1, "inference");
  dataPoint.timestamp = Date.now();
}
function getSensorData() {
  dataPoint.timestamp = Date.now();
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
    longitude: dataPoint.longitude
  };
}
Bangle.on("HRM-raw", function(hrm) {
  dataPoint.HRMheartRate = hrm.bpm;
  dataPoint.HRMconfidence = hrm.confidence;
  dataPoint.HRMfilt = hrm.filt;
  dataPoint.HRMraw = hrm.raw;
});
Bangle.on("pressure", function(e) {
  dataPoint.pressure = Number(e.pressure.toFixed(2));
  dataPoint.temperature = Number(e.temperature.toFixed(2));
  dataPoint.altitude = Number(e.altitude.toFixed(2));
});
Bangle.on("accel", function(acc) {
  dataPoint.acceleration = {
    x: acc.x,
    y: acc.y,
    z: acc.z
  };
});
Bangle.on("charging", function(charging) {
  if (charging) {
    dataPoint.isCharging = 1;
  } else {
    dataPoint.isCharging = 0;
  }
});
Bangle.on("GPS", function(gps) {
  dataPoint.latitude = gps.lat ? Number(gps.lat.toFixed(4)) : 0;
  dataPoint.longitude = gps.lon ? Number(gps.lon.toFixed(4)) : 0;
  dataPoint.isInside = gps.fix ? 0 : 1;
});
Bangle.on("drag", function(e) {
  const hasBeenTouched = e.b === 1;
  const touchX = e.x || 0;
  const touchY = e.y || 0;
  if (state.canAnswer && hasBeenTouched && touchY > sliderY - sliderTolerance && touchY < sliderY + sliderTolerance && state.phase === QUIZ_STATE.QUIZ) {
    if (touchX >= sliderX1 && touchX <= sliderX2) {
      state.sliderValue = Math.round(
        sliderMin + (touchX - sliderX1) / (sliderX2 - sliderX1) * (sliderMax - sliderMin)
      );
      state.sliderValue = Math.min(
        sliderMax,
        Math.max(sliderMin, state.sliderValue)
      );
      drawScreen(state);
    }
  }
  if (hasBeenTouched && touchY > g.getHeight() - 25 && touchY < g.getHeight() && touchX > 60 && touchX < g.getWidth() - 60 && state.canAnswer && state.phase === QUIZ_STATE.QUIZ) {
    console.log("okay button has been pressed");
    Bangle.buzz(100);
    if (!Bangle.isLCDOn()) {
      Bangle.setLCDBrightness(0.5);
      Bangle.setLCDPower(1);
    }
    clearQuizTimers(state);
    if (!state.dataIntervalRef) {
      console.log("Restarting data collection");
      startDataCollection(state, dataPoint);
    }
    saveAnswer(state);
    const isDone = nextQuestion(state);
    console.log("isDone", isDone);
    if (isDone) {
      console.log("stopping quiz");
      stopQuiz();
    } else {
      startReminderBuzzer(state);
    }
  }
});

// src/quiz/draw-quiz.ts
function drawScreen(state2) {
  if (state2.clockInterval) {
    clearTimeout(state2.clockInterval);
    state2.clockInterval = null;
  }
  g.clear();
  if (state2.canAnswer) {
    drawTitle(state2);
    drawQuestion(state2);
    drawSlider(state2.sliderValue);
    drawButton();
  }
  g.flip();
}
function drawTitle(state2) {
  g.setColor(0, 0, 0);
  g.setFont("Dylex7x13").setFontAlign(0, 0);
  g.drawString("C: " + state2.calibrationQuizCount + 1, 10, 5);
  g.drawString("Please indicate how", g.getWidth() / 2, 10);
  g.drawString("you're feeling right now", g.getWidth() / 2, 24);
}
function drawQuestion(state2) {
  g.setFont("Dylex7x13").setFontAlign(0, 0);
  g.drawString(
    "How " + questions[state2.currentQuestion] + " are you?",
    g.getWidth() / 2,
    54
  );
  g.setFont("8x16").setFontAlign(0, 0);
}
function drawButton() {
  g.setColor(0, 0, 1);
  g.fillRect(60, g.getHeight() - 35, g.getWidth() - 60, g.getHeight() - 5);
  g.setColor(1, 1, 1);
  g.drawString("OK", g.getWidth() / 2, g.getHeight() - 27);
}
function drawSlider(sliderValue) {
  const sliderPosition = sliderX1 + (sliderX2 - sliderX1) / (sliderMax - sliderMin) * (sliderValue - sliderMin);
  g.setColor(0.5, 0.5, 0.5);
  g.fillRect(sliderX1, sliderY - 2, sliderX2, sliderY + 2);
  g.setColor(1, 0, 0);
  g.fillCircle(sliderPosition, sliderY, 8);
  const stepWidth = (sliderX2 - sliderX1) / (sliderMax - sliderMin);
  for (let i = sliderMin; i <= sliderMax; i++) {
    const labelX = sliderX1 + (i - sliderMin) * stepWidth;
    g.setFontAlign(0, -1);
    g.drawString(i.toString(), labelX, sliderY + 15);
  }
  drawSliderLabels(sliderValue);
}
function drawSliderLabels(sliderValue) {
  g.setColor(0, 0, 0);
  g.drawString(sliderLabels[sliderValue], g.getWidth() / 2, sliderY - 25);
}
function drawFeedback(text, currentQuestion) {
  g.clear();
  g.setFont("8x16").setFontAlign(0, 0).setColor(0, 0, 0);
  g.drawString(text, g.getWidth() / 2, g.getHeight() / 2);
  const questionsLeft = questions.length - currentQuestion - 1;
  const progressText = `Remaining ${questionsLeft} of ${questions.length}`;
  if (currentQuestion !== 0) {
    g.setFont("8x16");
    g.drawString(progressText, g.getWidth() / 2, g.getHeight() / 2 + 20);
  }
  g.flip();
}
function nextQuestion(state2) {
  state2.canAnswer = false;
  console.log("next question", state2.currentQuestion);
  if (!state2.dataIntervalRef) {
    console.log("Resuming data collection for next question");
    startDataCollection(state2, dataPoint);
  }
  if (state2.currentQuestion < questions.length - 1) {
    drawFeedback("Answer Recorded!", state2.currentQuestion);
    setTimeout(function() {
      state2.currentQuestion = state2.currentQuestion + 1;
      state2.sliderValue = 4;
      state2.canAnswer = true;
      drawScreen(state2);
    }, 1e3);
    return false;
  } else {
    return true;
  }
}

// src/draw/draw-idle.ts
function drawWaitingScreen(state2) {
  if (state2.phase === QUIZ_STATE.QUIZ) {
    drawScreen(state2);
    return;
  }
  if (state2.clockInterval) {
    clearInterval(state2.clockInterval);
    state2.clockInterval = null;
  }
  drawClockScreen(state2.batteryLow);
  queueNextClockDraw(state2);
}
function queueNextClockDraw(state2) {
  const now = Date.now();
  const delay = 6e4 - now % 6e4;
  if (state2.clockInterval) {
    clearTimeout(state2.clockInterval);
  }
  state2.clockInterval = setTimeout(function() {
    state2.clockInterval = null;
    if (state2.phase !== QUIZ_STATE.QUIZ) {
      drawClockScreen(state2.batteryLow);
      queueNextClockDraw(state2);
    } else {
      drawScreen(state2);
    }
  }, delay);
}
function drawClockScreen(batteryLow) {
  g.clear();
  g.setFont("8x16").setFontAlign(0, 0);
  g.setColor(0, 0, 0);
  if (batteryLow) {
    g.drawString("PLEASE RECHARGE BATTERY", g.getWidth() / 2, 48);
  }
  g.drawString("Waiting for next Survey", g.getWidth() / 2, 30);
  g.setFont("6x8", 3);
  const now = /* @__PURE__ */ new Date();
  const timeStr = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
  g.drawString(timeStr, g.getWidth() / 2, g.getHeight() / 2);
  g.setFont("6x8", 2);
  const dateStr = now.getMonth() + 1 + "/" + now.getDate() + "/" + now.getFullYear();
  g.drawString(dateStr, g.getWidth() / 2, g.getHeight() / 2 + 30);
  g.flip();
}

// src/main.ts
var state = {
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
  sensorData: [],
  // Single array for all sensor data
  trainingData: [],
  // Initialize trainingData
  model: null,
  // Initialize model
  dataIntervalRef: null,
  gpsCheckIntervalRef: null,
  // Interval reference for periodic GPS checks
  startTime: null,
  endTime: null,
  nextQuizTime: null,
  quizTimeouts: {
    buzzInterval: null,
    reminderTimeout: null,
    postQuizTimeout: null
  },
  COMBINED_offset: 0,
  // Initialize COMBINED_offset
  clockInterval: null,
  batteryLow: false,
  dataPointCount: 0,
  batteryIntervalRef: null,
  currentFileIndex: 1,
  // Default to 1
  currentQuizAnswersFormatted: []
  // Initialize for BRUMS as an empty array
};
function initQuizSystem() {
  g.clear();
  Bangle.loadWidgets();
  Bangle.drawWidgets();
  E.setTimeZone(-4);
  state.phase = QUIZ_STATE.IDLE;
  console.log("=== EXPERIMENT MODE ===");
  if (TESTING_MODE) {
    console.log("TESTING MODE ACTIVE");
    console.log(`Quiz interval: ${HOUR_MS / 1e3 / 60} minutes`);
    console.log(`Active hours: ${activeHoursStart}:00 - ${activeHoursEnd}:00`);
    console.log(`Minimum quiz files required: ${MIN_QUIZ_FILES}`);
  } else {
    console.log("PRODUCTION MODE ACTIVE");
    console.log(`Quiz interval: ${HOUR_MS / 1e3 / 60} minutes`);
    console.log(`Active hours: ${activeHoursStart}:00 - ${activeHoursEnd}:00`);
    console.log(`Minimum quiz files required: ${MIN_QUIZ_FILES}`);
  }
  console.log("=======================");
  if (isExperimentCompleted()) {
    console.log("Experiment already completed! Results file exists.");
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
    return;
  }
  clearInterval(state.batteryIntervalRef);
  checkBattery();
  state.batteryIntervalRef = setInterval(checkBattery, 1e3 * 60 * 10);
  enableGPS();
  const now = Math.floor(Date.now());
  const hasQuizFiles = hasSufficientQuizFiles();
  console.log("Checking for sufficient quiz files:", hasQuizFiles);
  if (hasQuizFiles) {
    console.log("Sufficient quiz files found. Starting calibration phase.");
    startCalibrationPhase(state);
    return;
  }
  console.log("Insufficient quiz files. Continuing with quiz collection.");
  const schedule = getQuizSchedule();
  console.log("schedule", schedule);
  if (schedule) {
    console.log("schedule", schedule);
    state.nextQuizTime = schedule.nextQuizTime;
  }
  console.log("state.nextQuizTime", state.nextQuizTime);
  drawWaitingScreen(state);
  if (state.nextQuizTime) {
    if (state.nextQuizTime < now) {
      drawWaitingScreen(state);
      scheduleNextQuiz();
    } else {
      const timeUntilPreCollection = Math.max(
        0,
        state.nextQuizTime - PRE_QUIZ_DURATION - now
      );
      if (state.phase === QUIZ_STATE.IDLE) {
        drawWaitingScreen(state);
      }
      setTimeout(function() {
        if (state.phase === QUIZ_STATE.IDLE) {
          createDataFile(state, true);
          startPreQuizCollection();
        }
      }, timeUntilPreCollection);
    }
  } else {
    scheduleNextQuiz();
  }
}
initQuizSystem();
