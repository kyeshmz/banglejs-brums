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
var FEATURES = [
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
var MIN_STD_FOR_REGRESSION = 1e-6;
var TESTING_MODE = true;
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
var TESTING_ACTIVE_HOURS_START = 0;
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
  "A little",
  "Moderately",
  "Quite a bit",
  "Extremely"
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

// node_modules/@swc/helpers/esm/_type_of.js
function _type_of(obj) {
  "@swc/helpers - typeof";
  return obj && typeof Symbol !== "undefined" && obj.constructor === Symbol ? "symbol" : typeof obj;
}

// src/data/error.ts
function logMemoryUsage() {
  var memory = process.memory();
  console.log("Memory Usage:");
  console.log("Total: ".concat(memory.total, " bytes"));
  console.log("Free: ".concat(memory.free, " bytes"));
  console.log("Usage: ".concat(memory.usage, " bytes"));
}

// src/data.ts
function saveAnswer(state2) {
  if (state2.phase != QUIZ_STATE.QUIZ) {
    console.log("Not saving answer - not in quiz phase");
    return;
  }
  if (state2.currentQuestion < 0 || state2.currentQuestion >= questions.length) {
    console.warn("Question index ".concat(state2.currentQuestion, " is out of bounds for BRUMS (0-").concat(questions.length - 1, "). Answer not saved to BRUMS array."));
    return;
  }
  if (!state2.currentQuizAnswersFormatted || state2.currentQuizAnswersFormatted.length !== questions.length) {
    console.error("state.currentQuizAnswersFormatted is not initialized correctly!");
    state2.currentQuizAnswersFormatted = new Array(questions.length).fill("");
  }
  state2.currentQuizAnswersFormatted[state2.currentQuestion] = state2.sliderValue;
  console.log("Saved answer for BRUMS Question Index ".concat(state2.currentQuestion, " = ").concat(state2.sliderValue, " to currentQuizAnswersFormatted"));
}
function logError(error, context) {
  try {
    var timestamp = Date.now();
    var errorLog = {
      timestamp,
      timeString: new Date(timestamp).toISOString(),
      error: error.message || error.toString(),
      context,
      memoryFree: process.memory().free,
      memoryUsage: process.memory().usage
    };
    var logs = [];
    var logsObj = import_Storage.default.readJSON("error_log.json");
    if (Array.isArray(logsObj)) {
      logs = logsObj.filter(function(log) {
        return (typeof log === "undefined" ? "undefined" : _type_of(log)) === "object" && typeof log.timestamp === "number" && typeof log.error === "string" && _type_of(log.context) === "object";
      });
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
      var memory = process.memory();
      if (memory.free < MIN_FREE_MEMORY) {
        throw new Error("Low memory: " + memory.free + " bytes free");
      }
      var accX = 0, accY = 0, accZ = 0;
      if (dataPointInput.acceleration) {
        accX = dataPointInput.acceleration.x || 0;
        accY = dataPointInput.acceleration.y || 0;
        accZ = dataPointInput.acceleration.z || 0;
      }
      var newDataPoint = {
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
      console.log("Collected point " + state2.dataPointCount + " for phase " + state2.phase + ". Total in memory: " + state2.sensorData.length);
      logMemoryUsage();
      if (state2.dataPointCount >= MAX_DATA_POINTS_PER_BATCH) {
        console.log("Batch size " + MAX_DATA_POINTS_PER_BATCH + " reached for phase " + state2.phase + ", saving...");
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
    var csvLines = dataPoints.map(function(point) {
      return [
        Math.round(point.timestamp),
        state2.phase,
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
    var currentOffset = state2.COMBINED_offset || 0;
    var dataByteLength = csvLines.length;
    console.log("Saving batch: Phase=".concat(state2.phase, ", CurrentOffset=").concat(currentOffset, ", DataLength=").concat(dataByteLength, ", MaxSize=").concat(MAX_DATA_SIZE));
    if (currentOffset + dataByteLength > MAX_DATA_SIZE) {
      throw new Error("File size would exceed limit. Current offset: ".concat(currentOffset, ", Data length: ").concat(dataByteLength, ", Max size: ").concat(MAX_DATA_SIZE));
    }
    import_Storage.default.write(filename, csvLines, currentOffset, MAX_DATA_SIZE);
    state2.COMBINED_offset = currentOffset + dataByteLength;
    console.log("Saved batch for phase " + state2.phase + ", Points in batch: " + dataPoints.length + ", String length: " + csvLines.length + ", At offset: " + state2.COMBINED_offset);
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
function createDataFile(state2) {
  var isNewSession = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : false;
  var header = "timestamp,phase,HRMheartRate,HRMconfidence,HRMfilt,HRMraw,pressure,temperature,altitude,accX,accY,accZ,isInside,isCharging,latitude,longitude\n";
  var combinedFilename = state2.startTime + "_COMBINED.csv";
  if (isNewSession) {
    console.log("Creating data file for new quiz session - resetting COMBINED_offset");
    var existingFile = import_Storage.default.read(combinedFilename);
    if (!existingFile) {
      import_Storage.default.write(combinedFilename, header, 0, MAX_DATA_SIZE);
      state2.COMBINED_offset = header.length;
      console.log("Created NEW combined data file:", combinedFilename);
      console.log("Reset COMBINED_offset to header length:", state2.COMBINED_offset);
    } else {
      var actualFileLength = existingFile.length;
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
    var allFiles = import_Storage.default.list();
    if (!allFiles || !allFiles.length) {
      console.log("No files found in storage.");
      return false;
    }
    var quizFileCount = 0;
    for (var i = 0; i < allFiles.length; i++) {
      if (QUIZ_FILE_REGEX.test(allFiles[i])) {
        quizFileCount++;
      } else {
      }
    }
    console.log("Found ".concat(quizFileCount, " completed quiz sessions out of ").concat(MIN_QUIZ_FILES, " required."));
    return quizFileCount >= MIN_QUIZ_FILES;
  } catch (e) {
    var errorMessage = e && (typeof e === "undefined" ? "undefined" : _type_of(e)) === "object" && "message" in e ? e.message : String(e);
    console.log("Error checking for quiz files: ".concat(errorMessage));
    return false;
  }
}

// src/sensors/sensors.ts
function checkBattery() {
  var batteryLevel = E.getBattery();
  var isCharging = Bangle.isCharging();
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
  var state2 = null;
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
  var quizState = getQuizSchedule();
  if (!quizState.lastQuizTime) {
    return false;
  }
  var timeSinceLastQuiz = currentTime - quizState.lastQuizTime;
  return timeSinceLastQuiz < HOUR_MS;
}
function getNextActiveTime(baseTime) {
  var date = new Date(baseTime);
  var hours = date.getHours();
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
  var quizState = getQuizSchedule();
  if (quizState.lastQuizTime === null) {
    return baseTime;
  }
  return quizState.lastQuizTime + HOUR_MS;
}
function updateLastQuizTime(time) {
  var quizState = getQuizSchedule();
  quizState.lastQuizTime = time;
  saveQuizState(quizState);
  console.log("Updated last quiz time to:", new Date(time).toISOString());
}
function saveSchedule(nextQuizTime, calibrationQuizCount) {
  var quizState = getQuizSchedule();
  quizState.nextQuizTime = nextQuizTime;
  quizState.calibrationQuizCount = calibrationQuizCount;
  saveQuizState(quizState);
  console.log("Saved schedule: nextQuizTime:", nextQuizTime ? new Date(nextQuizTime).toISOString() : "null", ", calibrationQuizCount:", quizState.calibrationQuizCount);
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

// node_modules/@swc/helpers/esm/_array_like_to_array.js
function _array_like_to_array(arr, len) {
  if (len == null || len > arr.length) len = arr.length;
  for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i];
  return arr2;
}

// node_modules/@swc/helpers/esm/_array_without_holes.js
function _array_without_holes(arr) {
  if (Array.isArray(arr)) return _array_like_to_array(arr);
}

// node_modules/@swc/helpers/esm/_iterable_to_array.js
function _iterable_to_array(iter) {
  if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) {
    return Array.from(iter);
  }
}

// node_modules/@swc/helpers/esm/_non_iterable_spread.js
function _non_iterable_spread() {
  throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}

// node_modules/@swc/helpers/esm/_unsupported_iterable_to_array.js
function _unsupported_iterable_to_array(o, minLen) {
  if (!o) return;
  if (typeof o === "string") return _array_like_to_array(o, minLen);
  var n = Object.prototype.toString.call(o).slice(8, -1);
  if (n === "Object" && o.constructor) n = o.constructor.name;
  if (n === "Map" || n === "Set") return Array.from(n);
  if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _array_like_to_array(o, minLen);
}

// node_modules/@swc/helpers/esm/_to_consumable_array.js
function _to_consumable_array(arr) {
  return _array_without_holes(arr) || _iterable_to_array(arr) || _unsupported_iterable_to_array(arr) || _non_iterable_spread();
}

// src/linear-regression.ts
var PRECISION = 10;
var CHARS_PER_NUMBER = 20;
var LAMBDA = 1;
function readLine(file, offset, chunkSize) {
  var chunk = require("Storage").read(file, offset, chunkSize);
  return chunk.split("\n")[0];
}
function readNumber(file, index) {
  var x = require("Storage").read(file, index * CHARS_PER_NUMBER, CHARS_PER_NUMBER);
  return Number(x);
}
function writeNumber(file, x, index, size) {
  var str = x.toFixed(PRECISION).padStart(CHARS_PER_NUMBER).slice(0, CHARS_PER_NUMBER);
  require("Storage").write(file, str, index * CHARS_PER_NUMBER, size);
}
function getMeanAndStd(nextEntries, entryPerLine) {
  var n = 0;
  var means = new Array(entryPerLine).fill(0);
  var M2s = new Array(entryPerLine).fill(0);
  while (true) {
    var entries = nextEntries();
    if (!entries) {
      break;
    }
    n++;
    entries.forEach(function(x, i) {
      var delta = x - means[i];
      means[i] += delta / n;
      var delta2 = x - means[i];
      M2s[i] += delta * delta2;
    });
  }
  var stds = M2s.map(function(M2) {
    return Math.sqrt(M2 / n);
  });
  return {
    mean: means,
    std: stds
  };
}
function getFeatureStats(dataFile) {
  var entryOffset = HEADERS.join(",").length + 1;
  var nextEntriesForData = function() {
    var line = readLine(dataFile, entryOffset, 170);
    if (!line || !line.includes(",")) {
      return void 0;
    }
    var entries = line.split(",").slice(2).map(function(x) {
      return Number(x);
    });
    entryOffset += line.length + 1;
    return entries;
  };
  return getMeanAndStd(nextEntriesForData, HEADERS.length - 2);
}
function calculateBrums(data) {
  var getSum = function(group) {
    return group.reduce(function(sum, question) {
      return sum + data[QUESTIONS.indexOf(question)];
    }, 0);
  };
  var angerScore = getSum([
    "angry",
    "annoyed",
    "bad tempered",
    "bitter"
  ]);
  var tensionScore = getSum([
    "anxious",
    "nervous",
    "panicky",
    "worried"
  ]);
  var depressionScore = getSum([
    "depressed",
    "downhearted",
    "miserable",
    "unhappy"
  ]);
  var fatigueScore = getSum([
    "exhausted",
    "sleepy",
    "tired",
    "worn-out"
  ]);
  var confusionScore = getSum([
    "confused",
    "uncertain",
    "mixed-up",
    "muddled"
  ]);
  var vigorScore = getSum([
    "active",
    "alert",
    "energetic",
    "lively"
  ]);
  var happyScore = getSum([
    "cheerful",
    "contented",
    "happy",
    "satisfied"
  ]);
  var calmnessScore = getSum([
    "calm",
    "composed",
    "relaxed",
    "restful"
  ]);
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
function generateQuizSummaryFile(outputFile) {
  var timestamps = require("Storage").list(/^\d+_COMBINED\.csv$/).map(function(file) {
    return file.split("_")[0];
  });
  var featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "w");
  featureStatsStorage.erase();
  featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "w");
  var header = "Timestamp," + TARGETS.join(",") + "," + HEADERS.slice(2).map(function(x) {
    return "mean ".concat(x, ",std ").concat(x);
  }).join(",") + "\n";
  featureStatsStorage.write(header);
  timestamps.forEach(function(timestamp) {
    var dataFile = timestamp + "_COMBINED.csv";
    var ansFile = timestamp + "_answers.csv";
    if (!require("Storage").read(ansFile)) {
      console.log("Could not read ".concat(ansFile, ". Skipping..."));
      return;
    }
    var answers = [];
    try {
      answers = require("Storage").read(ansFile).split("\n")[1].split(",").map(function(value) {
        return Number(value);
      });
    } catch (e) {
      console.log("Could not read ".concat(ansFile, ". Skipping..."));
      return;
    }
    var brums = calculateBrums(answers);
    var featureStats = getFeatureStats(dataFile);
    var featureStatsStr = featureStats.mean.map(function(mean, i) {
      return "".concat(mean, ",").concat(featureStats.std[i]);
    }).join(",");
    var row = timestamp + "," + brums.join(",") + "," + featureStatsStr + "\n";
    featureStatsStorage.write(row);
    console.log("A new row added for quiz taken at ", timestamp);
  });
  featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "r");
  var outputLength = featureStatsStorage.getLength();
  var outOffset = 0;
  while (true) {
    var line = featureStatsStorage.readLine();
    if (!line) {
      break;
    }
    require("Storage").write(outputFile, line, outOffset, outputLength);
    outOffset += line.length;
  }
  featureStatsStorage.erase();
}
function pearsonR2(actual, predicted, numSamples, precision) {
  if (numSamples === 0) {
    return NaN;
  }
  var mean = function(f) {
    var total = 0;
    for (var i2 = 0; i2 < numSamples; i2++) {
      total += f(i2);
    }
    return total / numSamples;
  };
  var actualMean = mean(actual);
  var predMean = mean(predicted);
  var numerator = 0;
  var denomTrue = 0;
  var denomPred = 0;
  for (var i = 0; i < numSamples; i++) {
    var diffTrue = actual(i) - actualMean;
    var diffPred = predicted(i) - predMean;
    numerator += diffTrue * diffPred;
    denomTrue += diffTrue * diffTrue;
    denomPred += diffPred * diffPred;
  }
  var denominator = Math.sqrt(denomTrue * denomPred);
  if (denominator === 0) {
    return 0;
  }
  var r = numerator / denominator;
  return round(Math.max(0, r * r), precision);
}
function gaussianElimination(matrix) {
  var n = matrix.length;
  var coefficients = new Array(n);
  for (var i = 0; i < n; i++) {
    var maxRow = i;
    for (var j = i + 1; j < n; j++) {
      if (Math.abs(matrix[j][i]) > Math.abs(matrix[maxRow][i])) {
        maxRow = j;
      }
    }
    var tmp = matrix[i];
    matrix[i] = matrix[maxRow];
    matrix[maxRow] = tmp;
    if (Math.abs(matrix[i][i]) < 1e-10) {
      console.log("Matrix is singular or near-singular at row ".concat(i, ", pivot = ").concat(matrix[i][i]));
      throw new Error("Matrix is singular - cannot solve linear system. Pivot at row ".concat(i, " is ").concat(matrix[i][i]));
    }
    for (var j1 = i + 1; j1 < n; j1++) {
      var factor = matrix[j1][i] / matrix[i][i];
      for (var k = i; k < n + 1; k++) {
        matrix[j1][k] -= factor * matrix[i][k];
      }
    }
  }
  for (var i1 = n - 1; i1 >= 0; i1--) {
    coefficients[i1] = matrix[i1][n];
    for (var j2 = i1 + 1; j2 < n; j2++) {
      coefficients[i1] -= matrix[i1][j2] * coefficients[j2];
    }
    coefficients[i1] /= matrix[i1][i1];
  }
  return coefficients;
}
function round(number, precision) {
  var factor = Math.pow(10, precision);
  return Math.round(number * factor) / factor;
}
function linearRegression(X, y, precision) {
  var m = X.numSamples;
  var n = X.numFeatures + 1;
  if (m === 0) {
    throw new Error("No valid data points found");
  }
  if (m < n) {
    console.log("WARNING: Underdetermined system - ".concat(m, " samples < ").concat(n, " parameters (").concat(X.numFeatures, " features + 1 bias)"));
    console.log("Ridge regularization (\u03BB=".concat(LAMBDA, ") will help stabilize the solution"));
  }
  if (m === n) {
    console.log("WARNING: Exactly determined system - ".concat(m, " samples = ").concat(n, " parameters"));
    console.log("Ridge regularization (\u03BB=".concat(LAMBDA, ") will help prevent overfitting"));
  }
  var XTX = [];
  var XTy = [];
  for (var i = 0; i < n; i++) {
    XTX[i] = [];
    for (var j = 0; j < n; j++) {
      var sum = 0;
      for (var k = 0; k < m; k++) {
        sum += X.getValue(k, i) * X.getValue(k, j);
      }
      XTX[i][j] = sum;
    }
  }
  for (var i1 = 1; i1 < n; i1++) {
    XTX[i1][i1] += LAMBDA;
  }
  for (var i2 = 0; i2 < n; i2++) {
    var sum1 = 0;
    for (var k1 = 0; k1 < m; k1++) {
      sum1 += X.getValue(k1, i2) * y.getValue(k1);
    }
    XTy[i2] = sum1;
  }
  var augmentedMatrix = [];
  for (var i3 = 0; i3 < n; i3++) {
    augmentedMatrix[i3] = [];
    for (var j1 = 0; j1 < n; j1++) {
      augmentedMatrix[i3].push(round(XTX[i3][j1], PRECISION));
    }
    augmentedMatrix[i3].push(round(XTy[i3], PRECISION));
  }
  var rawCoefficients = gaussianElimination(augmentedMatrix);
  var coefficients = rawCoefficients.map(function(coeff) {
    return round(coeff, precision);
  });
  var bias = coefficients[0];
  var weights = coefficients.slice(1);
  var predict = function(features2) {
    var prediction = bias;
    for (var i5 = 0; i5 < features2.length; i5++) {
      prediction += weights[i5] * features2[i5];
    }
    return round(prediction, precision);
  };
  var temporaryPredictionFile = "__LINEAR_REGRESSION_PRED";
  require("Storage").erase(temporaryPredictionFile);
  for (var i4 = 0; i4 < m; i4++) {
    var features = [];
    for (var j2 = 1; j2 < n; j2++) {
      features.push(X.getValue(i4, j2));
    }
    var predictedVal = predict(features);
    writeNumber(temporaryPredictionFile, predictedVal, i4, m * CHARS_PER_NUMBER);
  }
  var predictValue = function(i5) {
    return readNumber("__LINEAR_REGRESSION_PRED", i5);
  };
  var r2 = pearsonR2(y.getValue, predictValue, m, precision);
  var equationString = "y = ".concat(bias.toString());
  weights.forEach(function(weight, i5) {
    var sign = weight >= 0 ? " + " : " - ";
    var absWeight = Math.abs(weight);
    equationString += "".concat(sign).concat(absWeight.toString(), "x").concat((i5 + 1).toString());
  });
  require("Storage").erase("__LINEAR_REGRESSION_PRED");
  return {
    successful: true,
    coefficients,
    bias,
    weights,
    predict,
    r2,
    equation: equationString
  };
}
function runLinearRegression(features, target) {
  var _loop = function() {
    var line = readNextLine();
    if (!line) {
      return "break";
    }
    var row = line.split(",");
    var yValue = Number(row[targetIndex]);
    if (isNaN(yValue)) {
      skippedRows++;
      console.log("Skipping row with NaN target value: ".concat(line.substring(0, 50), "..."));
      return "continue";
    }
    var hasInvalidFeatures = false;
    featureIndices.forEach(function(i) {
      var featureValue = Number(row[i]);
      if (isNaN(featureValue)) {
        hasInvalidFeatures = true;
      }
    });
    if (hasInvalidFeatures) {
      skippedRows++;
      console.log("Skipping row with invalid feature values: ".concat(line.substring(0, 50), "..."));
      return "continue";
    }
    writeNumber("__LINEAR_REGRESSION_X", 1, getIndex(curRow, 0), xFileSize);
    var curCol = 1;
    featureIndices.forEach(function(i) {
      return writeNumber("__LINEAR_REGRESSION_X", Number(row[i]), getIndex(curRow, curCol++), xFileSize);
    });
    writeNumber("__LINEAR_REGRESSION_y", yValue, curRow, yFileSize);
    curRow++;
    console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
  };
  var forceCreateTrainingFile = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : false;
  var trainingDataFile = "REGRESSION_TRAINING.csv";
  var stateFileName = "training_file_state.json";
  var trainingFilestate = require("Storage").readJSON(stateFileName);
  if (forceCreateTrainingFile || !trainingFilestate || !trainingFilestate.completedGeneration) {
    console.log("Generating training file");
    var state2 = {
      completedGeneration: false,
      lastGenerated: 0
    };
    state2.completedGeneration = false;
    require("Storage").writeJSON(stateFileName, state2);
    require("Storage").erase(trainingDataFile);
    generateQuizSummaryFile(trainingDataFile);
    var files = require("Storage").list(/^.+_model\.json$/);
    files.forEach(function(file) {
      return require("Storage").erase(file);
    });
    state2.completedGeneration = true;
    state2.lastGenerated = Date.now();
    require("Storage").writeJSON(stateFileName, state2);
  } else {
    console.log("Training file already exists, skipping generation of training file");
  }
  var offset = 0;
  var readNextLine = function() {
    var soFar = "";
    var chunkSize = 100;
    var curOffset = offset;
    while (true) {
      var chunk = require("Storage").read(trainingDataFile, curOffset, chunkSize);
      if (!chunk) break;
      soFar += chunk;
      curOffset += chunk.length;
      if (chunk.includes("\n")) {
        break;
      }
    }
    var str = soFar.split("\n")[0];
    offset += str.length + 1;
    if (str.length > 0 && str[str.length - 1] === "\r") {
      str = str.substring(0, str.length - 1);
    }
    return str;
  };
  var headers = readNextLine().split(",");
  var sampleCount = 0;
  while (readNextLine()) sampleCount++;
  offset = 0;
  readNextLine();
  var originalFeatureIndices = features.map(function(feature) {
    return headers.indexOf(feature);
  });
  var getFeatureEntries = function() {
    var line = readNextLine();
    if (!line) {
      return void 0;
    }
    var row = line.split(",");
    var entries = originalFeatureIndices.map(function(i) {
      return Number(row[i]);
    });
    return entries;
  };
  var stds = getMeanAndStd(getFeatureEntries, originalFeatureIndices.length).std;
  var usedFeatures = features.filter(function(feature, i) {
    return stds[i] > MIN_STD_FOR_REGRESSION;
  });
  var featureIndices = usedFeatures.map(function(feature) {
    return headers.indexOf(feature);
  });
  var targetIndex = headers.indexOf(target);
  var xFileSize = (usedFeatures.length + 1) * CHARS_PER_NUMBER * sampleCount;
  var yFileSize = CHARS_PER_NUMBER * sampleCount;
  var getIndex = function(row, col) {
    return row * (usedFeatures.length + 1) + col;
  };
  offset = 0;
  readNextLine();
  var skippedRows = 0;
  var curRow = 0;
  require("Storage").erase("__LINEAR_REGRESSION_X");
  require("Storage").erase("__LINEAR_REGRESSION_y");
  while (true) {
    var _ret = _loop();
    if (_ret === "break") break;
  }
  console.log("Total rows processed: ".concat(curRow, ", skipped: ").concat(skippedRows));
  if (curRow === 0) {
    console.log("No valid training data found - all rows were skipped");
    return {
      successful: false,
      coefficients: [],
      bias: 0,
      weights: [],
      r2: 0,
      predict: function(features2) {
        return 0;
      },
      equation: ""
    };
  }
  var X = {
    numSamples: curRow,
    numFeatures: usedFeatures.length,
    getValue: function(row, col) {
      return readNumber("__LINEAR_REGRESSION_X", row * (usedFeatures.length + 1) + col);
    }
  };
  var y = {
    getValue: function(i) {
      return readNumber("__LINEAR_REGRESSION_y", i);
    }
  };
  console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
  var regressionResults = linearRegression(X, y, PRECISION);
  var actualWeights = features.map(function(feature) {
    var index = usedFeatures.indexOf(feature);
    return index !== -1 ? regressionResults.weights[index] : 0;
  });
  var final = {
    successful: true,
    coefficients: [
      regressionResults.bias
    ].concat(_to_consumable_array(actualWeights)),
    bias: regressionResults.bias,
    weights: actualWeights,
    r2: regressionResults.r2,
    predict: regressionResults.predict,
    equation: regressionResults.equation
  };
  require("Storage").erase("__LINEAR_REGRESSION_X");
  require("Storage").erase("__LINEAR_REGRESSION_y");
  return final;
}

// src/experiment-completion.ts
function processExperimentCompletion() {
  var completionTimestamp = Date.now().toFixed(0);
  var modelExists = import_Storage.default.readJSON(MODEL_FILE_NAME);
  if (modelExists) {
    console.log("Model already exists, skipping regression training");
    return {
      completionTimestamp: Number(completionTimestamp),
      regressionPerformed: true,
      regressionRSquared: modelExists.r2 || 0
    };
  }
  try {
    console.log("Performing linear regression analysis...");
    var features = FEATURES;
    var target = "BRUMS_Fatigue";
    console.log("Selected ".concat(features.length, " features: ").concat(features.join(", ")));
    console.log("Running linear regression with ridge regularization...");
    var regressionResult = runLinearRegression(features, target, false);
    if (!regressionResult.successful) {
      console.log("Linear Regression Failed!");
      return {
        completionTimestamp: 0,
        regressionPerformed: false
      };
    }
    console.log("Linear Regression Successful!");
    console.log(regressionResult);
    import_Storage.default.writeJSON(MODEL_FILE_NAME, {
      coefficients: regressionResult.coefficients,
      bias: regressionResult.bias,
      weights: regressionResult.weights,
      r2: regressionResult.r2,
      features,
      target
    });
    var results = {
      completionTimestamp: Number(completionTimestamp),
      regressionPerformed: true,
      regressionRSquared: regressionResult.r2
    };
    saveExperimentCompletion(results);
    return results;
  } catch (error) {
    console.log("Error performing linear regression:", error);
    return {
      completionTimestamp: 0,
      regressionPerformed: false,
      regressionRSquared: 0
    };
  }
}
function saveExperimentCompletion(results) {
  var completionData = {
    completed: true,
    completionTimestamp: results.completionTimestamp.toFixed(0),
    regressionPerformed: results.regressionPerformed,
    regressionRSquared: results.regressionRSquared
  };
  import_Storage.default.writeJSON(EXPERIMENT_COMPLETION_FILE_NAME, completionData);
  console.log("Experiment completion status saved");
}
function isExperimentCompleted() {
  try {
    var completionData = import_Storage.default.readJSON(EXPERIMENT_COMPLETION_FILE_NAME);
    if (completionData && completionData.completed === true) {
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

// src/inference/inference-phase.ts
var PREDICTION_UPDATE_INTERVAL = 1e4;
var predictionInterval = null;
var vibrationState = {
  level: "NONE",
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
function scheduleNextBuzz() {
  if (!vibrationState.timerHandle) return;
  var half = 1e3 / vibrationState.freq / 2;
  if (!vibrationState.isVibrating) {
    Bangle.buzz(half);
  }
  vibrationState.isVibrating = !vibrationState.isVibrating;
  vibrationState.timerHandle = setTimeout(scheduleNextBuzz, half);
}
function startVibration() {
  if (vibrationState.timerHandle) return;
  vibrationState.isVibrating = false;
  vibrationState.timerHandle = setTimeout(scheduleNextBuzz, 0);
}
function stopVibration() {
  var h = vibrationState.timerHandle;
  vibrationState.timerHandle = null;
  if (h) clearTimeout(h);
  Bangle.buzz(0);
  vibrationState.isVibrating = false;
}
function controlVibrationPattern(level) {
  if (vibrationState.level === level) return;
  vibrationState.level = level;
  if (level === "LOW") {
    setFrequency(1);
    startVibration();
  } else if (level === "MEDIUM") {
    setFrequency(2);
    startVibration();
  } else if (level === "HIGH") {
    setFrequency(4);
    startVibration();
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
  console.log("Started the prediction interval!! Control returned to startInferencePhase()");
  drawInferenceScreen(0, "Initializing...");
}
function isModelTrained() {
  try {
    var model = import_Storage.default.readJSON(MODEL_FILE_NAME);
    return model && model.weights && model.weights.length > 0;
  } catch (error) {
    console.log("Error checking for trained linear regression model:", error);
    return false;
  }
}
function calculateSensorStats(fieldName) {
  console.log("\n=== Calculating stats for ".concat(fieldName, " ==="));
  console.log("Window size: ".concat(sensorDataWindow.length));
  console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
  if (sensorDataWindow.length === 0) {
    return {
      mean: 0,
      std: 0
    };
  }
  var rawValues = sensorDataWindow.map(function(data) {
    return data[fieldName];
  });
  console.log("Raw values for ".concat(fieldName, ":"), rawValues);
  var values = sensorDataWindow.map(function(data) {
    var value = data[fieldName];
    if (typeof value === "string" && !isNaN(parseFloat(value))) {
      value = parseFloat(value);
    }
    return value;
  }).filter(function(val) {
    if (fieldName === "HRMheartRate" && val === 0) {
      return false;
    }
    var isValid = val !== void 0 && val !== null && !isNaN(val) && typeof val === "number";
    if (!isValid) {
    }
    return isValid;
  });
  console.log("Valid values for ".concat(fieldName, ":"), values);
  if (values.length === 0) {
    if (fieldName === "HRMheartRate") {
      console.log("HRMheartRate sensor not working, using default value");
      return {
        mean: 75,
        std: 10
      };
    }
    console.log("No valid values for ".concat(fieldName, ", returning zeros"));
    return {
      mean: 0,
      std: 0
    };
  }
  var mean = values.reduce(function(sum, val) {
    return sum + val;
  }, 0) / values.length;
  var variance = values.reduce(function(sum, val) {
    return sum + Math.pow(val - mean, 2);
  }, 0) / values.length;
  var std = Math.sqrt(variance);
  console.log("Stats for ".concat(fieldName, ": mean=").concat(mean.toFixed(3), ", std=").concat(std.toFixed(3)));
  return {
    mean,
    std
  };
}
function makeFatiguePrediction(sensorDataWindow2) {
  try {
    var model = import_Storage.default.readJSON(MODEL_FILE_NAME);
    if (!model || !model.weights || !model.bias || !model.features) {
      throw new Error("No valid model found");
    }
    if (sensorDataWindow2.length < Math.min(3, ROLLING_WINDOW_SIZE / 2)) {
      return 0;
    }
    var featureValues = [];
    console.log("Calculating features for:", model.features);
    for (var i = 0; i < model.features.length; i++) {
      var featureName = model.features[i];
      var value = 0;
      console.log("\nProcessing feature ".concat(i, ': "').concat(featureName, '"'));
      try {
        if (featureName.startsWith("mean ")) {
          var sensorField = featureName.substring(5);
          console.log('Extracting mean for sensor field: "'.concat(sensorField, '"'));
          var stats = calculateSensorStats(sensorField);
          value = stats.mean;
          console.log("".concat(featureName, ": ").concat(value));
        } else if (featureName.startsWith("std ")) {
          var sensorField1 = featureName.substring(4);
          console.log('Extracting std for sensor field: "'.concat(sensorField1, '"'));
          var stats1 = calculateSensorStats(sensorField1);
          value = stats1.std;
          console.log("".concat(featureName, ": ").concat(value));
        } else {
          value = 0;
          console.log("Unknown feature: ".concat(featureName));
        }
        console.log("Feature ".concat(i, " calculated: ").concat(value));
        featureValues.push(value);
      } catch (error) {
        console.log("Error calculating feature ".concat(i, " (").concat(featureName, "):"), error);
        featureValues.push(0);
      }
    }
    console.log("Feature calculation complete. Array length: ".concat(featureValues.length));
    console.log("\n=== PREDICTION CALCULATION ===");
    console.log("Model features:", model.features);
    console.log("Model weights:", model.weights);
    console.log("Model bias:", model.bias);
    console.log("Final feature values:", featureValues);
    console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
    var weights = model.weights;
    var prediction = weights.reduce(function(soFar, w, i2) {
      return soFar + w * featureValues[i2];
    }, Number(model.bias));
    console.log("Calculated prediction: ", prediction);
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
  predictionInterval = setInterval(function() {
    console.log("Starting new sensor data collection phase...");
    console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
    if (state2.phase !== QUIZ_STATE.INFERENCE) {
      if (predictionInterval) {
        clearInterval(predictionInterval);
        predictionInterval = null;
      }
      return;
    }
    var sensorData = getSensorData();
    console.log("\n=== NEW SENSOR DATA ===");
    console.log("Current sensor data:", JSON.stringify(sensorData));
    console.log("Key sensor values:");
    console.log("  HRMheartRate: ".concat(sensorData.HRMheartRate));
    console.log("  HRMconfidence: ".concat(sensorData.HRMconfidence));
    console.log("  temperature: ".concat(sensorData.temperature));
    console.log("  pressure: ".concat(sensorData.pressure));
    sensorDataWindow.push(sensorData);
    console.log("Rolling window now has ".concat(sensorDataWindow.length, " samples"));
    if (sensorDataWindow.length > 1) {
      var _Math, _Math1, _Math2, _Math3;
      console.log("Window summary:");
      console.log("  HRMheartRate range: ".concat((_Math = Math).min.apply(_Math, _to_consumable_array(sensorDataWindow.map(function(d) {
        return d.HRMheartRate;
      }))), " - ").concat((_Math1 = Math).max.apply(_Math1, _to_consumable_array(sensorDataWindow.map(function(d) {
        return d.HRMheartRate;
      })))));
      console.log("  pressure range: ".concat((_Math2 = Math).min.apply(_Math2, _to_consumable_array(sensorDataWindow.map(function(d) {
        return d.pressure;
      }))), " - ").concat((_Math3 = Math).max.apply(_Math3, _to_consumable_array(sensorDataWindow.map(function(d) {
        return d.pressure;
      })))));
    }
    console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
    if (sensorDataWindow.length > ROLLING_WINDOW_SIZE) {
      sensorDataWindow.shift();
    }
    try {
      var prediction = makeFatiguePrediction(_to_consumable_array(sensorDataWindow));
      lastPrediction = prediction;
      var fatigueLevel = "LOW";
      if (prediction >= FATIGUE_THRESHOLDS.HIGH) {
        fatigueLevel = "HIGH";
      } else if (prediction >= FATIGUE_THRESHOLDS.MEDIUM) {
        fatigueLevel = "MEDIUM";
      }
      drawInferenceScreen(prediction, fatigueLevel);
      controlVibrationPattern(fatigueLevel);
      console.log("Fatigue prediction: ".concat(prediction.toFixed(2), " (").concat(fatigueLevel, ")"));
      console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
    } catch (error) {
      console.log("Error making fatigue prediction:", error);
      drawInferenceScreen(lastPrediction, "Error");
    }
    console.log("Done with current callback inside the startPredictionInterval");
  }, PREDICTION_UPDATE_INTERVAL);
  console.log("Returning from startPredictionInterval()");
  console.log("Used ".concat(Math.ceil(process.memory().usage * 100 / process.memory().total), "% memory"));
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
  var barWidth = g.getWidth() - 40;
  var barHeight = 20;
  var barX = 20;
  var barY = g.getHeight() - 40;
  g.setColor(0.2, 0.2, 0.2);
  g.fillRect(barX, barY, barX + barWidth, barY + barHeight);
  var maxPrediction = 4;
  var fillWidth = Math.min(Math.max(0, prediction / maxPrediction), 1) * barWidth;
  if (fatigueLevel === "HIGH") {
    g.setColor(1, 0, 0);
  } else if (fatigueLevel === "MEDIUM") {
    g.setColor(1, 0.5, 0);
  } else {
    g.setColor(0, 1, 0);
  }
  g.fillRect(barX, barY, barX + fillWidth, barY + barHeight);
  var now = /* @__PURE__ */ new Date();
  var timeStr = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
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
  g.drawString("Complete 14 sessions", g.getWidth() / 2, g.getHeight() / 2 + 10);
  g.drawString("to enable predictions", g.getWidth() / 2, g.getHeight() / 2 + 40);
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
  var combinedFiles = import_Storage.default.list(/.*_COMBINED\.csv$/);
  var totalFiles = combinedFiles.length;
  var hasSufficientFiles = hasSufficientQuizFiles();
  var experimentCompleted = isExperimentCompleted();
  g.setFont("Dylex7x13");
  g.setColor(1, 1, 1);
  g.setFontAlign(0, 0);
  if (experimentCompleted) {
    g.drawString("Experiment Complete!", g.getWidth() / 2, g.getHeight() / 2 - 50);
    g.drawString("Z-scores calculated", g.getWidth() / 2, g.getHeight() / 2 - 30);
    g.drawString("".concat(totalFiles, "/14 sessions"), g.getWidth() / 2, g.getHeight() / 2 - 10);
    g.setColor(0, 0.8, 0);
    g.fillRect(g.getWidth() / 2 - 80, g.getHeight() - 60, g.getWidth() / 2 + 80, g.getHeight() - 20);
    g.setColor(1, 1, 1);
    g.drawString("START INFERENCE", g.getWidth() / 2, g.getHeight() - 40);
  } else {
    if (hasSufficientFiles) {
      g.drawString("Processing Data...", g.getWidth() / 2, g.getHeight() / 2 - 30);
      g.drawString("Files: ".concat(totalFiles), g.getWidth() / 2, g.getHeight() / 2);
      g.drawString("Generating z-scores...", g.getWidth() / 2, g.getHeight() / 2 + 30);
    }
  }
  g.flip();
}
function startCalibrationPhase(state2) {
  state2.phase = QUIZ_STATE.CALIBRATION;
  var modelExists = import_Storage.default.readJSON("fatigue_model.json");
  var needsProcessing = hasSufficientQuizFiles() && (!isExperimentCompleted() || !modelExists);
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
  Bangle.on("drag", function(e) {
    if (e.b === 0) {
      handleInferenceButtonTouch({
        x: e.x,
        y: e.y
      }, state2);
    }
  });
}
function handleInferenceButtonTouch(xy, state2) {
  if (state2.phase !== QUIZ_STATE.CALIBRATION || !isExperimentCompleted()) {
    return;
  }
  var buttonY = g.getHeight() - 60;
  var buttonHeight = 40;
  var buttonX1 = g.getWidth() / 2 - 80;
  var buttonX2 = g.getWidth() / 2 + 80;
  if (xy.y >= buttonY && xy.y <= buttonY + buttonHeight && xy.x >= buttonX1 && xy.x <= buttonX2) {
    console.log("Inference button pressed");
    Bangle.buzz(100);
    startInferencePhase(state2);
    console.log("Started Inference phase! Called from calibration-phase.");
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
  var now = Math.floor(Date.now());
  state.startTime = null;
  state.nextQuizTime = getNextActiveTime(now);
  saveSchedule(state.nextQuizTime, state.calibrationQuizCount);
  var currentHour = new Date(now).getHours();
  if (currentHour >= activeHoursStart && currentHour < activeHoursEnd) {
    var timeUntilPreCollection = Math.max(0, state.nextQuizTime - PRE_QUIZ_DURATION - now);
    console.log("timeUntilPreCollection", timeUntilPreCollection);
    console.log("Next quiz scheduled for: " + new Date(state.nextQuizTime).toString());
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
    console.log("Starting new quiz at:", new Date(state.startTime).toISOString());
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
  Bangle.setOptions({
    lockTimeout: 1e3 * 60 * 20
  });
  startQuizBuzzer();
  drawScreen(state);
}
function startQuizBuzzer() {
  state.quizTimeouts.buzzInterval = setTimeout(function() {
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
  state2.quizTimeouts.reminderTimeout = setTimeout(function() {
    if (state2.phase !== QUIZ_STATE.QUIZ) {
      clearQuizTimers(state2);
      return;
    }
    console.log("Quiz reminder timeout triggered");
    state2.quizTimeouts.buzzInterval = setInterval(function() {
      if (state2.phase === QUIZ_STATE.QUIZ) {
        Bangle.buzz(2e3);
      } else {
        clearQuizTimers(state2);
      }
    }, 2e3);
  }, REMINDER_BUZZ_TIME);
  Bangle.setLocked(false);
  Bangle.setBacklight(1);
  Bangle.setOptions({
    lockTimeout: 1e3 * 60 * 20
  });
}
function stopQuiz() {
  Bangle.setOptions({
    lockTimeout: 1e3 * 30
  });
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
      var answersFilename = "".concat(state.startTime, "_answers.csv");
      var headerParts = [];
      for (var i = 0; i < questions.length; i++) {
        headerParts.push(i.toString());
      }
      var headerRow = headerParts.join(",") + "\n";
      var valueRow = state.currentQuizAnswersFormatted.join(",") + "\n";
      try {
        import_Storage.default.write(answersFilename, headerRow + valueRow);
        console.log("BRUMS answers saved to ".concat(answersFilename));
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
  acceleration: {
    x: 0,
    y: 0,
    z: 0
  },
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
  var hasBeenTouched = e.b === 1;
  var touchX = e.x || 0;
  var touchY = e.y || 0;
  if (state.canAnswer && hasBeenTouched && touchY > sliderY - sliderTolerance && touchY < sliderY + sliderTolerance && state.phase === QUIZ_STATE.QUIZ) {
    if (touchX >= sliderX1 && touchX <= sliderX2) {
      state.sliderValue = Math.round(sliderMin + (touchX - sliderX1) / (sliderX2 - sliderX1) * (sliderMax - sliderMin));
      state.sliderValue = Math.min(sliderMax, Math.max(sliderMin, state.sliderValue));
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
    var isDone = nextQuestion(state);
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
  g.drawString("How " + questions[state2.currentQuestion] + " are you?", g.getWidth() / 2, 54);
  g.setFont("8x16").setFontAlign(0, 0);
}
function drawButton() {
  g.setColor(0, 0, 1);
  g.fillRect(60, g.getHeight() - 35, g.getWidth() - 60, g.getHeight() - 5);
  g.setColor(1, 1, 1);
  g.drawString("OK", g.getWidth() / 2, g.getHeight() - 27);
}
function drawSlider(sliderValue) {
  var sliderPosition = sliderX1 + (sliderX2 - sliderX1) / (sliderMax - sliderMin) * (sliderValue - sliderMin);
  g.setColor(0.5, 0.5, 0.5);
  g.fillRect(sliderX1, sliderY - 2, sliderX2, sliderY + 2);
  g.setColor(1, 0, 0);
  g.fillCircle(sliderPosition, sliderY, 8);
  var stepWidth = (sliderX2 - sliderX1) / (sliderMax - sliderMin);
  for (var i = sliderMin; i <= sliderMax; i++) {
    var labelX = sliderX1 + (i - sliderMin) * stepWidth;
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
  var questionsLeft = questions.length - currentQuestion - 1;
  var progressText = "Remaining ".concat(questionsLeft, " of ").concat(questions.length);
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
  var now = Date.now();
  var delay = 6e4 - now % 6e4;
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
  var now = /* @__PURE__ */ new Date();
  var timeStr = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
  g.drawString(timeStr, g.getWidth() / 2, g.getHeight() / 2);
  g.setFont("6x8", 2);
  var dateStr = now.getMonth() + 1 + "/" + now.getDate() + "/" + now.getFullYear();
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
  trainingData: [],
  model: null,
  dataIntervalRef: null,
  gpsCheckIntervalRef: null,
  startTime: null,
  endTime: null,
  nextQuizTime: null,
  quizTimeouts: {
    buzzInterval: null,
    reminderTimeout: null,
    postQuizTimeout: null
  },
  COMBINED_offset: 0,
  clockInterval: null,
  batteryLow: false,
  dataPointCount: 0,
  batteryIntervalRef: null,
  currentFileIndex: 1,
  currentQuizAnswersFormatted: []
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
    console.log("Quiz interval: ".concat(HOUR_MS / 1e3 / 60, " minutes"));
    console.log("Active hours: ".concat(activeHoursStart, ":00 - ").concat(activeHoursEnd, ":00"));
    console.log("Minimum quiz files required: ".concat(MIN_QUIZ_FILES));
  } else {
    console.log("PRODUCTION MODE ACTIVE");
    console.log("Quiz interval: ".concat(HOUR_MS / 1e3 / 60, " minutes"));
    console.log("Active hours: ".concat(activeHoursStart, ":00 - ").concat(activeHoursEnd, ":00"));
    console.log("Minimum quiz files required: ".concat(MIN_QUIZ_FILES));
  }
  console.log("=======================");
  if (isExperimentCompleted()) {
    console.log("Experiment already completed! Results file exists.");
    var modelExists = require("Storage").readJSON("fatigue_model.json");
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
  checkBattery();
  state.batteryIntervalRef = setInterval(checkBattery, 1e3 * 60 * 10);
  enableGPS();
  var now = Math.floor(Date.now());
  var hasQuizFiles = hasSufficientQuizFiles();
  console.log("Checking for sufficient quiz files:", hasQuizFiles);
  if (hasQuizFiles) {
    console.log("Sufficient quiz files found. Starting calibration phase.");
    startCalibrationPhase(state);
    return;
  }
  console.log("Insufficient quiz files. Continuing with quiz collection.");
  var schedule = getQuizSchedule();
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
      var timeUntilPreCollection = Math.max(0, state.nextQuizTime - PRE_QUIZ_DURATION - now);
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
