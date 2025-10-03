import { HEADERS, MIN_STD_FOR_REGRESSION, QUESTIONS, TARGETS } from "./constants";
type RegressionResults = {
  successful: boolean,
  coefficients: number[];
  bias: number;
  weights: number[];
  predict: (features: number[]) => number;
  r2: number;
  equation: string;
};


const PRECISION = 10;
const CHARS_PER_NUMBER = 20;
const LAMBDA = 1.0; // Ridge regularization parameter

/**
 * Read a line from the file named `file` starting from `offset`
 * @param file (a string) the name of the file to read the line from
 * @param offset (an integer) the position to start reading the line
 * @param chunkSize (an integer) the number of characters to read, must be greater than a line size
 * @returns the first line (ending with '\n') that starts from offset
 */
function readLine(file: string, offset: number, chunkSize: number) : string {
  const chunk = require("Storage").read(file, offset, chunkSize);
  return chunk.split("\n")[0];
}

/**
 * Reads a fixed-width floating-point number from a file at a given index.
 *
 * @param file - The name of the file to read from.
 * @param index - The index (0-based) of the number to read.
 * @returns {number} The parsed JavaScript number from the file.
 *
 * Each number in the file is expected to be stored as a fixed-width
 * string of CHARS_PER_NUMBER characters.
 */
function readNumber(file: string, index: number): number {
  const x = require("Storage").read(
    file,
    index * CHARS_PER_NUMBER,
    CHARS_PER_NUMBER
  );
  return Number(x);
}

/**
 * Writes a floating-point number to a file at a given index using fixed-width formatting.
 *
 * @param file - The name of the file to write to.
 * @param x - The number to write.
 * @param index - The index (0-based) at which to store the number.
 * @param size - Max number of chars in the file
 *
 * The number is written as a string of exactly CHARS_PER_NUMBER characters,
 * right-padded or truncated as necessary, allowing for fixed-offset reading.
 */
function writeNumber(file: string, x: number, index: number, size: number) {
  const str = x.toFixed(PRECISION).padStart(CHARS_PER_NUMBER).slice(0, CHARS_PER_NUMBER);
  require("Storage").write(file, str, index * CHARS_PER_NUMBER, size);
}

/**
 * Calculates the mean and standard deviation for multiple columns of numeric data
 * @param nextEntries - A function that returns the next row of numeric data as an array, or undefined when no more data
 * @param entryPerLine - The number of numeric columns/entries expected per row
 * @returns An object containing:
 *   - mean: Array of means for each column
 *   - std: Array of standard deviations for each column
 */
function getMeanAndStd(nextEntries: () => number[] | undefined, entryPerLine: number) : { mean: number[], std: number[] } {
  // Welford's algorithm for mean and std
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
    std: stds,
  };
}

/**
 * Calculates feature statistics (mean and standard deviation) for sensor data columns in a CSV file.
 * Skips the first two columns (timestamp and phase) and processes only numeric sensor data columns.
 * Assumes that `dataFile` contains the headers on its top row
 * @param dataFile - The name of the CSV file containing sensor data
 * @returns An object containing:
 *   - mean: Array of means for each sensor data column (excluding timestamp and phase)
 *   - std: Array of standard deviations for each sensor data column
 */
function getFeatureStats(dataFile: string) : { mean: number[], std: number[] } {
  let entryOffset = HEADERS.join(",").length + 1;

  // returns the next row of entries to calculate mean & std for each column of dataFile
  const nextEntriesForData = () => {
    const line = readLine(dataFile, entryOffset, 170);
    if (!line || !line.includes(",")) {
      return undefined;
    }
    const entries = line
      .split(",")
      .slice(2)
      .map((x) => Number(x));
    entryOffset += line.length + 1;
    return entries;
  };

  return getMeanAndStd(nextEntriesForData, HEADERS.length - 2);
}

/**
 * Calculates BRUMS scores from quiz response data.

 * @param data - Array of numeric responses (corresponds to QUESTIONS array)
 * @returns Array of 8 BRUMS scores in order: [anger, confusion, depression, fatigue, tension, vigor, happy, calmness]
 */
function calculateBrums(data: number[]) : number[] {
  // Helper to sum values for a given group of question labels
  const getSum = (group : string[]) =>
    group.reduce((sum, question) => sum + data[QUESTIONS.indexOf(question)], 0);
  const angerScore = getSum([
    "angry",
    "annoyed",
    "bad tempered",
    "bitter"
  ]);

  const tensionScore = getSum([
    "anxious", 
    "nervous", 
    "panicky", 
    "worried"
  ]);
  const depressionScore = getSum([
    "depressed",
    "downhearted",
    "miserable",
    "unhappy",
  ]);
  const fatigueScore = getSum([
    "exhausted",
    "sleepy", 
    "tired", 
    "worn-out"
  ]);
  const confusionScore = getSum([
    "confused",
    "uncertain",
    "mixed-up",
    "muddled",
  ]);
  const vigorScore = getSum([
    "active", 
    "alert", 
    "energetic", 
    "lively"
  ]);
  const happyScore = getSum([
    "cheerful", 
    "contented", 
    "happy", 
    "satisfied"
  ]);
  const calmnessScore = getSum([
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
    calmnessScore,
  ];
}

/**
 * Main processing function that combines sensor data with mood quiz responses.
 * Creates a dataset with BRUMS scores and sensor data stats
 *
 * Process:
 * 1. Finds all sensor data files (timestamp_combined.csv) and corresponding  quiz response files (timestamp.json)
 * 2. Calculates feature statistics for each quiz session (i.e., for each quiz, calculates mean/std for each of the features)
 * 3. For each quiz, calculates BRUMS scores
 * 4. With the brums score and feature statistics for each quiz, creates a row for combined data
 * 5. Outputs combined data to a CSV file
 *
 * If any corresponding quiz response file is not found, that quiz is skipped
 *
 * @param outputFile - The name of the output CSV file to create
 */
function generateQuizSummaryFile(outputFile : string) {
  const timestamps = require("Storage")
    .list(/^\d+_COMBINED\.csv$/)
    .map((file) => file.split("_")[0]);
  let featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "w");
  // clearing out the file in case existed before
  featureStatsStorage.erase();

  //reinitializing
  featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "w");

  const header =
    "Timestamp," +
    TARGETS.join(",") +
    "," +
    HEADERS.slice(2)
      .map((x) => `mean ${x},std ${x}`)
      .join(",") +
    "\n";

  // writing the header to the file
  featureStatsStorage.write(header);
  timestamps.forEach((timestamp) => {
    const dataFile = timestamp + "_COMBINED.csv";
    const ansFile = timestamp + "_answers.csv";
    if (!require("Storage").read(ansFile)) {
      console.log(`Could not read ${ansFile}. Skipping...`);
      return;
    }
    let answers: number[] = [];
    try {
      answers = require("Storage")
        .read(ansFile)
        .split("\n")[1]
        .split(",")
        .map((value) => Number(value));
    } catch (e) {
      console.log(`Could not read ${ansFile}. Skipping...`);
      return;
    }
    const brums = calculateBrums(answers);

    const featureStats = getFeatureStats(dataFile);
    const featureStatsStr = featureStats.mean
      .map((mean, i) => `${mean},${featureStats.std[i]}`)
      .join(",");
    const row =
      timestamp + "," + brums.join(",") + "," + featureStatsStr + "\n";
    featureStatsStorage.write(row);
    console.log("A new row added for quiz taken at ", timestamp);
  });

  // changing to reading mode
  featureStatsStorage = require("Storage").open("__TMP_FEATURE_STATS", "r");
  const outputLength = featureStatsStorage.getLength();
  // creating a clean output file
  let outOffset = 0;
  while (true) {
    const line = featureStatsStorage.readLine();
    if (!line) {
      break;
    }
    require("Storage").write(outputFile, line, outOffset, outputLength);
    outOffset += line.length;
  }

  // erasing tmp files
  featureStatsStorage.erase();
}


/**
 * Computes the squared Pearson correlation coefficient (R²) between two datasets.
 *
 * @param actual - A function such that actual(i) returns the actual y value of i-th sample (0 indexed)
 * @param predicted - A function such that predicted(i) returns the predicted y value of i-th sample (0 indexed)
 * @param numSamples - The number of samples in actual and predicted
 * @param precision - Number of decimal places for rounding
 * @return - The r^2 value, or NaN if one cannot be calculated.
 */
function pearsonR2(
      actual : (i : number) => number ,
      predicted: (i: number) => number,
      numSamples: number,
      precision: number) : number {

  if (numSamples === 0) {
    return NaN;
  }

  const mean = (f: (i: number) => number) => {
    let total = 0;
    for (let i = 0; i < numSamples; i++) {
      total += f(i);
    }
    return total / numSamples;
  };

  const actualMean = mean(actual);
  const predMean = mean(predicted);
  let numerator = 0;
  let denomTrue = 0;
  let denomPred = 0;

  for (let i = 0; i < numSamples; i++) {
    const diffTrue = actual(i) - actualMean;
    const diffPred = predicted(i) - predMean;

    numerator += diffTrue * diffPred;
    denomTrue += diffTrue * diffTrue;
    denomPred += diffPred * diffPred;
  }

  const denominator = Math.sqrt(denomTrue * denomPred);

  if (denominator === 0) {
    return 0;
  }

  const r = numerator / denominator;
  return round(Math.max(0, r * r), precision); 
}

/**
 * Determine the solution of a system of linear equations A * x = b using
 * Gaussian elimination.
 *
 * @param matrix - A 2-d matrix of data in row-major form [ A | b ]
 * @return Vector of normalized solution coefficients matrix (x)
 */
function gaussianElimination(matrix: number[][]) : number[] {
  const n = matrix.length;
  const coefficients = new Array(n);

  // Forward elimination
  for (let i = 0; i < n; i++) {
    // Find pivot
    let maxRow = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(matrix[j][i]) > Math.abs(matrix[maxRow][i])) {
        maxRow = j;
      }
    }
    // Swap rows
    const tmp = matrix[i];
    matrix[i] = matrix[maxRow];
    matrix[maxRow] = tmp;

    // Check for singular matrix (pivot is zero or very small)
    if (Math.abs(matrix[i][i]) < 1e-10) {
      console.log(`Matrix is singular or near-singular at row ${i}, pivot = ${matrix[i][i]}`);
      throw new Error(`Matrix is singular - cannot solve linear system. Pivot at row ${i} is ${matrix[i][i]}`);
    }

    // Make all rows below this one 0 in current column
    for (let j = i + 1; j < n; j++) {
      const factor = matrix[j][i] / matrix[i][i];
      for (let k = i; k < n + 1; k++) {
        matrix[j][k] -= factor * matrix[i][k];
      }
    }
  }

  // Back substitution
  for (let i = n - 1; i >= 0; i--) {
    coefficients[i] = matrix[i][n]; // Start with the augmented part
    for (let j = i + 1; j < n; j++) {
      coefficients[i] -= matrix[i][j] * coefficients[j];
    }
    coefficients[i] /= matrix[i][i];
  }
  return coefficients;
}

/**
 * Round a number to a precision, specified in number of decimal places
 *
 * @param number - The number to round
 * @param precision - The number of decimal places to round to
 *
 * @return The number, rounded
 */
function round(number: number, precision: number) {
  let factor = Math.pow(10, precision);
  return Math.round(number * factor) / factor;
}

/**
 * Multiple Linear Regression using normal equation method
 * Similar to the original linear regression approach but generalized for multiple features
 *
 * @param {Object} X - An object representing 2D array where each row is a sample and each column is a feature.
 *              contains the following fields:
                  - numSamples: The number of samples 
                  - numFeatures: The number of features
                  - getValue(r, c) : the value at r-th row and c-th column
 * @param {Object} y - An object representing the target values with the following field:
                  - getValue(i) : returns the i-th target value
 * @param {number} precision - Number of decimal places for rounding
 * @return {Object} - Regression results with coefficients, predictions, and statistics
 */
function linearRegression(
    X: {
        numSamples: number,
        numFeatures: number,
        getValue: (r : number, c: number) => number
    }, 
    y: { getValue: (i: number) => number },
    precision: number
  ) : RegressionResults {

  const m = X.numSamples; // number of valid samples
  const n = X.numFeatures + 1; // number of features + bias term
  if (m === 0) {
    throw new Error("No valid data points found");
  }
  
  // Check for underdetermined system
  if (m < n) {
    console.log(`WARNING: Underdetermined system - ${m} samples < ${n} parameters (${X.numFeatures} features + 1 bias)`);
    console.log(`Ridge regularization (λ=${LAMBDA}) will help stabilize the solution`);
  }
  
  // Check for exactly determined system (minimum case)
  if (m === n) {
    console.log(`WARNING: Exactly determined system - ${m} samples = ${n} parameters`);
    console.log(`Ridge regularization (λ=${LAMBDA}) will help prevent overfitting`);
  }
  // Build normal equation matrices: (X^T * X) * coefficients = X^T * y
  let XTX = [];
  let XTy = [];
  // Calculate X^T * X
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

  // Add ridge regularization: X^T*X + λI
  // Skip i = 0 since bias should not be regularized
  for (let i = 1; i < n; i++) {
    XTX[i][i] += LAMBDA;
  }
  // Calculate X^T * y
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let k = 0; k < m; k++) {
      sum += X.getValue(k, i) * y.getValue(k);
    }
    XTy[i] = sum;
  }

  // Create augmented matrix for Gaussian elimination
  let augmentedMatrix = [];
  for (let i = 0; i < n; i++) {
    augmentedMatrix[i] = [];
    for (let j = 0; j < n; j++) {
      augmentedMatrix[i].push(round(XTX[i][j], PRECISION));
    }
    augmentedMatrix[i].push(round(XTy[i], PRECISION));
  }

  // Solve for coefficients
  const rawCoefficients = gaussianElimination(augmentedMatrix);

  const coefficients = rawCoefficients.map((coeff) => round(coeff, precision));

  const bias = coefficients[0]; // intercept
  const weights = coefficients.slice(1); // feature weights

  // Create prediction function
  const predict = (features: number[]) => {
    let prediction = bias;
    for (let i = 0; i < features.length; i++) {
      prediction += weights[i] * features[i];
    }
    return round(prediction, precision);
  };

  const temporaryPredictionFile = "__LINEAR_REGRESSION_PRED";
  // clearing out the file in case existed before
  require('Storage').erase(temporaryPredictionFile);

  // store predictions to a file
  for (let i = 0; i < m; i++) {
    const features = [];
    for (let j = 1; j < n; j++) {
      features.push(X.getValue(i, j));
    }
    const predictedVal = predict(features);
    writeNumber(
      temporaryPredictionFile,
      predictedVal,
      i,
      m * CHARS_PER_NUMBER
    );
  }

  const predictValue = (i: number) => readNumber("__LINEAR_REGRESSION_PRED", i);

  // Calculate R²
  const r2 = pearsonR2(y.getValue, predictValue, m, precision);

  // Create equation string
  let equationString = "y = ".concat(bias.toString());
  weights.forEach((weight, i) => {
    let sign = weight >= 0 ? " + " : " - ";
    let absWeight = Math.abs(weight);
    equationString += ""
      .concat(sign)
      .concat(absWeight.toString(), "x")
      .concat((i + 1).toString());
  });

  // erasing files used for calculation
  require("Storage").erase("__LINEAR_REGRESSION_PRED");

  return {
    successful: true,
    coefficients: coefficients, // [bias, weight1, weight2, ...]
    bias: bias,
    weights: weights,
    predict: predict,
    r2: r2,
    equation: equationString,
  };
}
/**
 * Runs linear regression with stored data on the watch
 * Finds all relevent quiz files and creates a file named 'REGRESSION_TRAINING.csv' for training
 * The created training file is NOT erased
 * @param features The set of features
 * @param target The target column
 * @param forceCreateTrainingFile Whether to create the training file for regression if the file already exists.
 *                                The file will be created regardless of the value if the file does not already exist.
 *                                Default value for this parameter is set to False.
 * @returns a record object containing the coefficients, R2 value, equation, etc
 */
export function runLinearRegression(features: string[], target: string, forceCreateTrainingFile: boolean = false) : RegressionResults {
  const trainingDataFile = "REGRESSION_TRAINING.csv";
  const stateFileName = 'training_file_state.json';
  const trainingFilestate = require('Storage').readJSON(stateFileName) as { completedGeneration: boolean, lastGenerated: number};

  if (forceCreateTrainingFile || !trainingFilestate || !trainingFilestate.completedGeneration) {
    console.log("Generating training file");
    const state = {
      completedGeneration : false,
      lastGenerated: 0,
    };
    state.completedGeneration = false;
    require('Storage').writeJSON(stateFileName, state); // keeping a flag that we started generating
                                                        // training file, but haven't finished yet

    require("Storage").erase(trainingDataFile); // erasing first in case existed previously
    generateQuizSummaryFile(trainingDataFile);  // creating the file used for training the model

    // At this point, we should remove all existing weight/bias container files
    // since we have new training data file
    const files = require("Storage").list(/^.+_model\.json$/);
    files.forEach(file => require("Storage").erase(file));
    state.completedGeneration = true;
    state.lastGenerated = Date.now();
    require('Storage').writeJSON(stateFileName, state);
    
  } else {
    console.log("Training file already exists, skipping generation of training file");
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

  const headers = readNextLine().split(',');
  let sampleCount = 0;
  // counting the number of samples in the file
  while(readNextLine()) sampleCount++;

  // resetting offset so that we start reading the first sample
  // when we call readNextLine()
  offset = 0; readNextLine();

  const originalFeatureIndices = features.map(feature => headers.indexOf(feature));

  const getFeatureEntries = () => {
    const line = readNextLine();
    if (!line) {
      return undefined;
    }
    const row = line.split(',');
    const entries = originalFeatureIndices.map(i => Number(row[i]));
    return entries;
  };

  const stds = getMeanAndStd(getFeatureEntries, originalFeatureIndices.length).std;

  // we will use the features with > MIN_STD_FOR_REGRESSION standard deviation
  const usedFeatures = features.filter((feature, i) => stds[i] > MIN_STD_FOR_REGRESSION);

  const featureIndices = usedFeatures.map(feature => headers.indexOf(feature));
  const targetIndex = headers.indexOf(target);
  const xFileSize = (usedFeatures.length + 1) * CHARS_PER_NUMBER * sampleCount;
  const yFileSize = CHARS_PER_NUMBER * sampleCount;

  // helper to get the flattenned index of matrix X
  const getIndex = (row : number, col : number) => row * (usedFeatures.length + 1) + col;

  // resetting offset so that we start reading the first sample
  // when we call readNextLine()
  offset = 0; readNextLine();
  let skippedRows = 0;
  let curRow = 0;


  // ensuring the following files did not exist before
  require('Storage').erase('__LINEAR_REGRESSION_X');
  require('Storage').erase('__LINEAR_REGRESSION_y');
  while (true) {
    const line = readNextLine();
    if (!line) {
        break;
    }
    const row = line.split(',');
    const yValue = Number(row[targetIndex]);
    if (isNaN(yValue)) {
        // skipping this row
        skippedRows++;
        console.log(`Skipping row with NaN target value: ${line.substring(0, 50)}...`);
        continue;
    }

    // Check if any feature values are invalid (but allow BRUMS scores of 0)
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
  

    // Add bias term (intercept) as first column
    writeNumber('__LINEAR_REGRESSION_X', 1, getIndex(curRow, 0), xFileSize);

    let curCol = 1;
    featureIndices.forEach(i => writeNumber('__LINEAR_REGRESSION_X', Number(row[i]), getIndex(curRow, curCol++), xFileSize));
    writeNumber('__LINEAR_REGRESSION_y', yValue, curRow, yFileSize);
    curRow++;
    console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);
  }

  console.log(`Total rows processed: ${curRow}, skipped: ${skippedRows}`);
  if (curRow === 0) {

    console.log("No valid training data found - all rows were skipped");
    // returning empty result
    return {
      successful: false,
      coefficients: [],
      bias: 0,
      weights: [],
      r2: 0,
      predict: (features: number[]) => 0,
      equation: "",
    }
  }


  const X = {
    numSamples : curRow,
    numFeatures : usedFeatures.length,
    getValue : (row: number, col: number) => {
      return readNumber('__LINEAR_REGRESSION_X', row * (usedFeatures.length + 1) + col);
    }
  };
  const y = {
    getValue : (i: number) => {
      return readNumber('__LINEAR_REGRESSION_y', i);
    }
  };

  console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);
  const regressionResults = linearRegression(X, y, PRECISION);

  const actualWeights = features.map(feature => {
      const index = usedFeatures.indexOf(feature);
      return (index !== -1) ? regressionResults.weights[index] : 0;
  });

  const final : RegressionResults = {
    successful: true,
    coefficients: [regressionResults.bias, ...actualWeights],
    bias: regressionResults.bias,
    weights: actualWeights,
    r2: regressionResults.r2,
    predict: regressionResults.predict,
    equation: regressionResults.equation, // skipping features with 0 coefficient in the equation string
  };

  
  // Erasing files used for calculation
  require('Storage').erase('__LINEAR_REGRESSION_X');
  require('Storage').erase('__LINEAR_REGRESSION_y');

  return final;
}

/**
 * Predicts a target value using a pre-trained linear regression model.
 * If no model exists for the target, trains a new model using the available data.
 * Model weights and bias are cached in storage for future predictions.
 *
 * @param featureValues - Array of feature values for prediction, must match the order of features used in training
 * @param features - Array of feature names to use for training (if model doesn't exist)
 * @param target - The name of the target variable to predict
 * @returns The predicted value for the target variable
 */
export function predict(featureValues: number[], features: string[], target: string): number {
  const containerFile = `WEIGHT_${target}.json`;
  let container = require("Storage").readJSON(containerFile) as { weights: number[], bias: number } | null;
  if (!container) {
    const regressionData = runLinearRegression(features, target, false);
    container = {
      weights: regressionData.weights,
      bias: regressionData.bias,
    };
    require("Storage").writeJSON(containerFile, container);
  }

  const predicted = container.bias + 
                    container.weights.reduce((soFar: number, w: number, i: number) => soFar + w * featureValues[i], 0);
  return predicted;
}
