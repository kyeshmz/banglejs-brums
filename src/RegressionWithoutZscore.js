const HEADERS = [
  'timestamp',
  'phase',
  'HRMheartRate',
  'HRMconfidence',
  'HRMfilt',
  'HRMraw',
  'pressure',
  'temperature',
  'altitude',
  'accX',
  'accY',
  'accZ',
  'isInside',
  'isCharging',
  'latitude',
  'longitude'
];
const QUESTIONS = [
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

const TARGETS = [
    'BRUMS_Anger',
    'BRUMS_Confusion',
    'BRUMS_Depression',
    'BRUMS_Fatigue',
    'BRUMS_Tension',
    'BRUMS_Vigor',
    'BRUMS_Happy',
    'BRUMS_Calmness',
];


const FEATURES = [
    "mean HRMheartRate",
    "std HRMconfidence",
    "mean temperature",
    "std isInside",
];

const LAMBDA = 1.0; // Regularizer coefficient

const PRECISION = 10;
const CHARS_PER_NUMBER = 20;

/**
 * Read a line from the file named `file` starting from `offset`
 * @param file (a string) the name of the file to read the line from
 * @param offset (an integer) the position to start reading the line
 * @param chunkSize (an integer) the number of characters to read, must be greater than a line size
 * @returns the first line (ending with '\n') that starts from offset
 */
function readLine(file, offset, chunkSize) {
    const chunk = require("Storage").read(file, offset, chunkSize);
    return chunk.split('\n')[0];
}


/**
 * Reads a fixed-width floating-point number from a file at a given index.
 *
 * @param {string} file - The name of the file to read from.
 * @param {number} index - The index (0-based) of the number to read.
 * @returns {number} The parsed JavaScript number from the file.
 *
 * Each number in the file is expected to be stored as a fixed-width
 * string of CHARS_PER_NUMBER characters.
 */
function readNumber(file, index) {
    const x = require("Storage").read(file, index * CHARS_PER_NUMBER, CHARS_PER_NUMBER);
    return Number(x);
}


/**
 * Writes a floating-point number to a file at a given index using fixed-width formatting.
 *
 * @param {string} file - The name of the file to write to.
 * @param {number} x - The number to write.
 * @param {number} index - The index (0-based) at which to store the number.
 * @param {number} size - Max number of chars in the file
 *
 * The number is written as a string of exactly CHARS_PER_NUMBER characters,
 * right-padded or truncated as necessary, allowing for fixed-offset reading.
 */
function writeNumber(file, x, index, size) {
    const str = x.toFixed(12).padStart(CHARS_PER_NUMBER).slice(0, 20);
    require("Storage").write(file, str, index * CHARS_PER_NUMBER, size);
}



/**
 * Calculates the mean and standard deviation for multiple columns of numeric data
 * @param {Function} nextEntries - A function that returns the next row of numeric data as an array, or undefined when no more data
 * @param {number} entryPerLine - The number of numeric columns/entries expected per row
 * @returns {Object} An object containing:
 *   - mean: Array of means for each column
 *   - std: Array of standard deviations for each column
 */
function getMeanAndStd(nextEntries, entryPerLine) {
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
    let stds = M2s.map(M2 => Math.sqrt(M2 / n));
    return {
        mean: means,
        std: stds,
    };
}

/**
 * Calculates feature statistics (mean and standard deviation) for sensor data columns in a CSV file.
 * Skips the first two columns (timestamp and phase) and processes only numeric sensor data columns.
 * Assumes that `dataFile` contains the headers on its top row
 * @param {string} dataFile - The name of the CSV file containing sensor data
 * @returns {Object} An object containing:
 *   - mean: Array of means for each sensor data column (excluding timestamp and phase)
 *   - std: Array of standard deviations for each sensor data column
 */
function getFeatureStats(dataFile) {  
    let entryOffset = HEADERS.join(',').length + 1;

    // returns the next row of entries to calculate mean & std for each column of dataFile
    const nextEntriesForData = () => {
        const line = readLine(dataFile, entryOffset, 170);
        if (!line || !line.includes(',')) {
            return undefined;
        }
        const entries = line.split(',').slice(2).map(x => Number(x));
        entryOffset += line.length + 1;
        return entries;
    };
   
    return getMeanAndStd(nextEntriesForData, HEADERS.length - 2);
}


/**
 * Calculates BRUMS scores from quiz response data.

 * @param {number[]} data - Array of numeric responses (corresponds to QUESTIONS array)
 * @returns {number[]} Array of 8 BRUMS scores in order: [anger, confusion, depression, fatigue, tension, vigor, happy, calmness]
 */
function calculateBrums(data) {
    // Helper to sum values for a given group of question labels
    const getSum = (group) => group.reduce((sum, question) => sum + data[QUESTIONS.indexOf(question)], 0);
    const angerScore = getSum(['angry', 'annoyed', 'bad tempered', 'bitter']);
    const tensionScore = getSum(['anxious', 'nervous', 'panicky', 'worried']);
    const depressionScore = getSum(['depressed', 'downhearted', 'miserable', 'unhappy']);
    const fatigueScore = getSum(['exhausted', 'sleepy', 'tired', 'worn-out']);
    const confusionScore = getSum(['confused', 'uncertain', 'mixed-up', 'muddled']);
    const vigorScore = getSum(['active', 'alert', 'energetic', 'lively']);
    const happyScore = getSum(['cheerful', 'contented', 'happy', 'satisfied']);
    const calmnessScore = getSum(['calm', 'composed', 'relaxed', 'restful']);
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
 * @param {string} outputFile - The name of the output CSV file to create
 */
function brumsWithDataStats(outputFile) {
    const timestamps = require("Storage").list(/^\d+_COMBINED\.csv$/).map(file => file.split('_')[0]);
    let featureStatsStorage = require("Storage").open('__TMP_FEATURE_STATS', 'w');
    const header = 'Timestamp,' + TARGETS.join(',') + ',' + HEADERS.slice(2).map(x => `mean ${x},std ${x}`).join(',') + '\n';
    featureStatsStorage.write(header);
    timestamps.forEach(timestamp => {
        const dataFile = timestamp + '_COMBINED.csv';
        const ansFile = timestamp + '_answers.csv';
        if (!require('Storage').read(ansFile)) {
            console.log(`Could not find ${ansFile}. Skipping...`);
            return;
        }
        try {
            answers = require('Storage')
                                .read(ansFile)
                                .split('\n')[1]
                                .split(',')
                                .map(value => Number(value));
        } catch(e) {
            console.log(`Could not read ${ansFile}. Skipping...`);
            return;
        }
        const brums = calculateBrums(answers);

        const featureStats = getFeatureStats(dataFile);
        const featureStatsStr = featureStats.mean.map((mean, i) => `${mean},${featureStats.std[i]}`).join(',');
        const row = timestamp + ',' + brums.join(',') + ',' + featureStatsStr + '\n';
        featureStatsStorage.write(row);
        console.log("A new row added for quiz taken at ", timestamp);
    });

    // changing to reading mode
    featureStatsStorage = require("Storage").open('__TMP_FEATURE_STATS', 'r'); 
    const outputLength = featureStatsStorage.getLength();
    // creating a clean output file
    let outOffset = 0;
    while(true) {
        const line = featureStatsStorage.readLine();
        if (!line) {
            break;
        }
        require('Storage').write(outputFile, line, outOffset, outputLength);
        outOffset += line.length;
    }


    // erasing tmp files
    featureStatsStorage.erase();
}







/**
 * Determine the coefficient of determination (r^2) of a fit from the observations
 * and predictions for multiple linear regression.
 *
 * @param {Object} actual - An object representing actual y values with the following field:
                - getValue(i) : The actual y value of i-th sample
 * @param {Object} predicted - An object representing predicted y values
                - getValue(i) : The predicted y value of i-th sample
 * @param {number} precision - Number of decimal places for rounding
 * @return {number} - The r^2 value, or NaN if one cannot be calculated.
 */
function determinationCoefficient(actual, predicted, precision) {
    const numSamples = predicted.length;
    if (numSamples === 0)
        return NaN;

    let n = 0;
    let sum = 0;
    for (let i = 0; i < numSamples; i++) {
        const actualVal = actual.getValue(i);
        const predictedVal = predicted.getValue(i);
        if (actualVal !== null && predictedVal !== null
            && !isNaN(actualVal) && !isNaN(predictedVal)) {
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
        if (actualVal !== null && predictedVal !== null
            && !isNaN(actualVal) && !isNaN(predictedVal)) {
            let diff = actualVal - mean;
            ssyy += diff * diff;
            let residual = actualVal - predictedVal;
            sse += residual * residual;
        }
    }
    
    return round(1 - (sse / ssyy), precision);
}

/**
* Determine the solution of a system of linear equations A * x = b using
* Gaussian elimination.
*
* @param {Array<Array<number>>} matrix - A 2-d matrix of data in row-major form [ A | b ]
* @param {number} order - How many degrees to solve for
*
* @return {Array<number>} - Vector of normalized solution coefficients matrix (x)
*/
function gaussianElimination(matrix) {
    const n = matrix.length;
    const coefficients= new Array(n);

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
 * @param {number} number - The number to round
 * @param {number} precision - The number of decimal places to round to
 *
 * @return {number} - The number, rounded
 */
function round(number, precision) {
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
function linearRegression(X, y, precision) {

    const m = X.numSamples; // number of valid samples
    const n = X.numFeatures + 1; // number of features + bias term
    if (m === 0) {
        throw new Error('No valid data points found');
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

    // Add mλI (regularization)
    // skip i = 0 since bias should not be regularized
    for (let i = 1; i < n; i++) {
        XTX[i][i] += m * LAMBDA;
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
  
    const coefficients = rawCoefficients.map(coeff => round(coeff, precision));

    const bias = coefficients[0]; // intercept
    const weights = coefficients.slice(1); // feature weights
  
  
    // Create prediction function
    const predict = (features) => {
        let prediction = bias;
        for (let i = 0; i < features.length; i++) {
            prediction += weights[i] * features[i];
        }
        return round(prediction, precision);
    };
    // store predictions to a file
    for (let i = 0; i < m; i++) {
        const features = [];
        for (let j = 1; j < n; j++) {
            features.push(X.getValue(i, j));
        }
        const predictedVal = predict(features);
        writeNumber('__LINEAR_REGRESSION_PRED', predictedVal, i, m * CHARS_PER_NUMBER);
    }
    
    const predictions = {
        length : m,
        getValue: (i) => readNumber('__LINEAR_REGRESSION_PRED', i),
    };
  
    // Calculate R²
    const r2 = determinationCoefficient(y, predictions, precision);
  
  
    // Create equation string
    let equationString = "y = ".concat(bias);
    weights.forEach( (weight, i) => {
        let sign = weight >= 0 ? ' + ' : ' - ';
        let absWeight = Math.abs(weight);
        equationString += "".concat(sign).concat(absWeight, "x").concat(i + 1);
    });

    // erasing files used for calculation
    require("Storage").erase('__LINEAR_REGRESSION_PRED');

    return {
        coefficients: coefficients, // [bias, weight1, weight2, ...]
        bias: bias,
        weights: weights,
        predict: predict,
        r2: r2,
        equation: coefficients,
        string: equationString
    };
}
/**
 * Runs linear regression with stored data on the watch
 * Finds all relevent quiz files and creates (if needed/asked) a file named 'REGRESSION_TRAINING.csv' for training
 * The created training file is NOT erased
 * @param {Array<string>} features The set of features
 * @param {string} target The target column
 * @param {boolean} forceCreateTrainingFile Whether to create the training file for regression if the file already exists.
 *                                The file will be created regrardless of the value if the file does not already exist.
 *                                Default value for this parameter is set to False.
 * @returns a record object containing the coefficients, R2 value, equation, etc
 */
function runLinearRegression(features, target, forceCreateTrainingFile) {
    const trainingDataFile = 'REGRESSION_TRAINING.csv';

    if (forceCreateTrainingFile || require('Storage').list(/^REGRESSION_TRAINING\.csv$/).length === 0) {
        require('Storage').erase(trainingDataFile); // erasing first in case existed previously
        brumsWithDataStats(trainingDataFile); // creating the file used for training the model

        // At this point, we should remove all existing weight/bias container files
        // since we have new training data file
        const files = require('Storage').list(/^WEIGHT_.+\.json$/);
        files.forEach(file => require('Storage').erase(file));
    }
    
    let offset = 0;
    const readNextLine = () => {
        let soFar = "";
        const chunkSize = 100;
        let curOffset = offset;
        while (true) {
            const chunk = require("Storage").read(trainingDataFile, curOffset, chunkSize);
            if (!chunk) break;
            soFar += chunk;
            curOffset += chunk.length;
            if (chunk.includes('\n')) {
                break;
            }
        }
        let str = soFar.split('\n')[0];
        offset += str.length + 1;
        if (str.length > 0 && str[str.length - 1] === '\r') {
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
  

    const featureIndices = features.map(feature => headers.indexOf(feature));
    const targetIndex = headers.indexOf(target);
    const xFileSize = (features.length + 1) * CHARS_PER_NUMBER * sampleCount;
    const yFileSize = CHARS_PER_NUMBER * sampleCount;
  
    // helper to get the flattenned index of matrix X
    const getIndex = (row, col) => row * (features.length + 1) + col;
  
    let curRow = 0;
    while (true) {
        const line = readNextLine();
        if (!line) {
            break;
        }
        const row = line.split(',');
        const yValue = Number(row[targetIndex]);
        if (isNaN(yValue)) {
            // skipping this row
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
  
   

    const X = {
        numSamples : curRow,
        numFeatures : features.length,
        getValue : (row, col) => {
            return readNumber('__LINEAR_REGRESSION_X', row * (features.length + 1) + col);
        }
    };
    const y = {
        getValue : (i) => {
            return readNumber('__LINEAR_REGRESSION_y', i);
        }
    };
  
   console.log(X.numFeatures);
   
   
   console.log(`Used ${Math.ceil(process.memory().usage * 100 / process.memory().total)}% memory`);
   const final = linearRegression(X, y, PRECISION);
   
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
 * @param {number[]} featureValues - Array of feature values for prediction, must match the order of FEATURES constant
 * @param {string} target - The name of the target variable to predict (should match one of the TARGETS)
 * @returns {number} The predicted value for the target variable
 */
function predict(featureValues, target) {
    const containerFile = `WEIGHT_${target}.json`;
    let container = require("Storage").readJSON(containerFile);
    if (!container) {
        const regressionData = runLinearRegression(FEATURES, target, false);
        container = {
            'weights': regressionData.weights,
            'bias'   : regressionData.bias,
        };
        require("Storage").writeJSON(containerFile, container);
    }

    const predicted =   container.bias + 
                        container.weights.reduce((soFar, w, i) => soFar + w * featureValues[i], 0);
    return predicted;
}

// Export the ridge regression function for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runLinearRegression };
}
