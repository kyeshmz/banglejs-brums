import {dataPollingInterval, storage, crypto, MIN_FREE_MEMORY, MAX_DATA_POINTS_PER_BATCH, QUIZ_STATE, MAX_DATA_SIZE,  questions} from './constants';
import { logMemoryUsage } from "./data/error";
import { State } from './main';



// Unused interfaces removed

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
    isInside: boolean | undefined; // Assuming isInside can be undefined
    latitude: number | undefined;
    longitude: number | undefined;
    // gpsHash?: string; // Optional as it's commented out in CSV creation
}



interface ErrorContext {
    action?: string;
    filename?: string;
    phase?: string;
    dataPointCount?: number;
    sensorDataLength?: number;
    memoryFree?: number;
    [key: string]: any; // Allow other properties
}

interface ErrorLog {
    timestamp: number;
    timeString: string;
    error: string;
    context: ErrorContext;
    memoryFree: number;
    memoryUsage: number;
}

export function saveAnswer(state: State): void {
	if (state.phase != QUIZ_STATE.QUIZ) {
		console.log("Not saving answer - not in quiz phase");
		return;
	}

    // Ensure currentQuestion is within the bounds of BRUMS questions (0-23)
    if (state.currentQuestion < 0 || state.currentQuestion >= questions.length) {
        console.warn(`Question index ${state.currentQuestion} is out of bounds for BRUMS (0-${questions.length - 1}). Answer not saved to BRUMS array.`);
        return;
    }

	if (!state.currentQuizAnswersFormatted || state.currentQuizAnswersFormatted.length !== questions.length) {
		console.error("state.currentQuizAnswersFormatted is not initialized correctly!");
        // Fallback initialization, though it should be done at quiz start
        state.currentQuizAnswersFormatted = new Array(questions.length).fill(""); 
	}

	state.currentQuizAnswersFormatted[state.currentQuestion] = state.sliderValue;
	console.log(`Saved answer for BRUMS Question Index ${state.currentQuestion} = ${state.sliderValue} to currentQuizAnswersFormatted`);

    // The old logic for saving to state.answers and to the .json file is removed.
    // The actual CSV file writing for answers is handled at the end of the quiz (e.g., in stopQuiz).
}

export function logError(error: any, context: ErrorContext): void {
	try {
		const timestamp: number = Date.now();
		const errorLog: ErrorLog = {
			timestamp,
			timeString: new Date(timestamp).toISOString(), // Changed to toISOString
			error: error.message || error.toString(),
			context: context,
			memoryFree: process.memory().free,
			memoryUsage: process.memory().usage,
		};

		// Read existing logs
		let logs: ErrorLog[] = [];
		const logsObj: any = storage.readJSON("error_log.json");
		if (Array.isArray(logsObj)) {
			// A further check could be to validate each object in logsObj is an ErrorLog
			logs = logsObj.filter(log => 
				typeof log === 'object' && 
				typeof log.timestamp === 'number' && 
				typeof log.error === 'string' && 
				typeof log.context === 'object'
			);
		} else {
			// If file doesn't exist, is corrupted, or not an array, start fresh
			logs = [];
		}

		// Add new log and keep only last 50 errors
		logs.push(errorLog);
		if (logs.length > 50) {
			logs = logs.slice(-50);
		}

		// Save logs
		storage.writeJSON("error_log.json", logs);
		console.log("Error logged:", errorLog);
	} catch (e: any) {
		console.error("Failed to log error:", e.message);
	}
}

// Define a recursive function that schedules itself
function collectDataPoint(state: State, dataPointInput: any): void { // dataPointInput can be Bangle.getHealthStatus() or similar
	// Store the timeout ID in state for cleanup
	state.dataIntervalRef = setTimeout(function () {
		// Clear the reference immediately to help garbage collection
		clearTimeout(state.dataIntervalRef);
		state.dataIntervalRef = null;

		try {
			// Check memory before collecting new data
			const memory = process.memory();
			if (memory.free < MIN_FREE_MEMORY) {
				throw new Error("Low memory: " + memory.free + " bytes free");
			}

			// Safely get acceleration values
			var accX: number = 0,
				accY: number = 0,
				accZ: number = 0;
			if (dataPointInput.acceleration) {
				accX = dataPointInput.acceleration.x || 0;
				accY = dataPointInput.acceleration.y || 0;
				accZ = dataPointInput.acceleration.z || 0;
			}

			const newDataPoint: DataPoint = {
				stage: state.phase,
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
					z: accZ,
				},
				isCharging: dataPointInput.isCharging,
				isInside: dataPointInput.isInside,
				latitude: dataPointInput.latitude,
				longitude: dataPointInput.longitude,
			};

			if (!state.sensorData) {
				state.sensorData = [];
			}
			state.sensorData.push(newDataPoint);
			state.dataPointCount++;
			console.log(
				"Collected point " +
					state.dataPointCount +
					" for phase " +
					state.phase +
					". Total in memory: " +
					state.sensorData.length
			);
			logMemoryUsage();

			// If we've reached our batch size, save the data
			if (
				state.dataPointCount >= MAX_DATA_POINTS_PER_BATCH 
			) {
				console.log(
					"Batch size " +
						MAX_DATA_POINTS_PER_BATCH +
						" reached for phase " +
						state.phase +
						", saving..."
				);
				if (state.sensorData.length > 0) {
					// Save data directly without copying
					saveDataBatch(state, state.sensorData);
					// Clear the array in place
				}
				state.dataPointCount = 0;
				state.sensorData = [];
			} 
			// Schedule the next data collection only if we're still in the same phase
			if (state.phase !== QUIZ_STATE.IDLE) {
				collectDataPoint(state, dataPointInput);
			}
		} catch (e: any) {
			logError(e, {
				phase: state.phase,
				dataPointCount: state.dataPointCount,
				sensorDataLength: state.sensorData ? state.sensorData.length : 0,
				memoryFree: process.memory().free,
			});

			// Try to save any remaining data
			if (state.sensorData && state.sensorData.length > 0) {
				// Save data directly without copying
				saveDataBatch(state, state.sensorData);
				// Clear the array in place
			}
			// Reset the counter
			state.dataPointCount = 0;
			state.sensorData = [];

			// If memory is critically low, stop collection
			if (process.memory().free < MIN_FREE_MEMORY / 2) {
				logError("Critically low memory - stopping collection", {
					phase: state.phase,
					memoryFree: process.memory().free,
				});
				stopDataCollection(state);
			} else {
				// Try again with the next collection cycle
				collectDataPoint(state, dataPointInput);
			}
		}
	}, dataPollingInterval);
}

export function startDataCollection(state: State, dataPointInput: any): void {
	console.log("Starting data collection for phase:", state.phase);

	// Clear any existing interval first
	stopDataCollection(state);

	// Start the first data collection cycle
	collectDataPoint(state, dataPointInput);
}

// New function to handle saving data batches
export function saveDataBatch(state: State, dataPoints: DataPoint[]): void {
	if (!dataPoints || dataPoints.length === 0) {
		console.log("No data points to save");
		return;
	}

	try {
		// Format data points as CSV with phase column
		const csvLines: string =
			dataPoints
				.map(function (point: DataPoint) {
					return [
						Math.round(point.timestamp),
						state.phase, // Add phase as second column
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
						point.longitude,
					].join(",");
				})
				.join("\n") + "\n";

		// Use single combined file for all phases
		var filename: string = state.startTime.toString() + "_COMBINED.csv";
		
		// Get current offset for the combined file
		const currentOffset = state.COMBINED_offset || 0;
		
		// For UTF-8 strings in Espruino, byte length equals string length for ASCII characters
		// Since our CSV data is primarily ASCII, this should be accurate
		const dataByteLength = csvLines.length;
		
		console.log(`Saving batch: Phase=${state.phase}, CurrentOffset=${currentOffset}, DataLength=${dataByteLength}, MaxSize=${MAX_DATA_SIZE}`);
		
		// Check if adding this data would exceed the file size limit
		if (currentOffset + dataByteLength > MAX_DATA_SIZE) {
			throw new Error(`File size would exceed limit. Current offset: ${currentOffset}, Data length: ${dataByteLength}, Max size: ${MAX_DATA_SIZE}`);
		}

		storage.write(filename, csvLines, currentOffset, MAX_DATA_SIZE);
        state.COMBINED_offset = currentOffset + dataByteLength;

		console.log(
			"Saved batch for phase " +
				state.phase +
				", Points in batch: " +
				dataPoints.length +
				", String length: " +
				csvLines.length +
				", At offset: " +
				state.COMBINED_offset
		);

		logMemoryUsage();
		process.memory(true);
	} catch (e: any) {
		console.log("Error saving data batch:", e);
		logError(e, {
			action: "saving data batch",
			phase: state.phase,
			dataPointsLength: dataPoints.length,
		});
	}
}

export function stopDataInterval(state: State): void {
    if (state.dataIntervalRef) { // Check if ref exists before clearing
	    clearInterval(state.dataIntervalRef); // Use clearInterval for intervals, clearTimeout for timeouts
	    state.dataIntervalRef = null;
    }
}

export function stopDataCollection(state: State): void {
	try {
		// Clear the timeout if it exists
		if (state.dataIntervalRef) {
			clearTimeout(state.dataIntervalRef);
			state.dataIntervalRef = null;
		}

		// COMBINED_offset is preserved across phase transitions within the same session
		// It only gets reset when createDataFile() is called for a new quiz session
		console.log("Data collection stopped for phase:", state.phase, "COMBINED_offset preserved:", state.COMBINED_offset);
	} catch (e: any) {
		logError(e, {
			action: "stopping data collection",
			phase: state.phase,
		});
		// Last resort cleanup
		if (state.dataIntervalRef) {
			clearTimeout(state.dataIntervalRef);
			state.dataIntervalRef = null;
		}
	}
}

export function createDataFile(state: State, isNewSession: boolean = false): void {
	// CSV header with phase column
	const header: string =
		"timestamp,phase,HRMheartRate,HRMconfidence,HRMfilt,HRMraw,pressure,temperature,altitude,accX,accY,accZ,isInside,isCharging,latitude,longitude\n";

	// Create single combined file for all phases
	const combinedFilename: string = state.startTime + "_COMBINED.csv";
	
	if (isNewSession) {
		// Reset offset for new quiz session
		console.log("Creating data file for new quiz session - resetting COMBINED_offset");
		
		// Only create the file if it doesn't exist (for the first phase of a session)
		const existingFile = storage.read(combinedFilename);
		if (!existingFile) {
			// New file - reset offset and create with header
			storage.write(combinedFilename, header, 0, MAX_DATA_SIZE);
			state.COMBINED_offset = header.length;
			console.log("Created NEW combined data file:", combinedFilename);
			console.log("Reset COMBINED_offset to header length:", state.COMBINED_offset);
		} else {
			// File exists - calculate correct offset from existing content
			const actualFileLength = existingFile.length;
			state.COMBINED_offset = actualFileLength;
			console.log("Combined file already exists:", combinedFilename);
			console.log("Existing file length:", actualFileLength, "Setting COMBINED_offset to:", state.COMBINED_offset);
			
			// Check if file is already at or near capacity
			if (actualFileLength >= MAX_DATA_SIZE) {
				console.log("WARNING: File is at or exceeds MAX_DATA_SIZE. Consider increasing limit or implementing file rotation.");
			}
		}
	} else {
		// Phase transition within same session - preserve existing offset
		console.log("Phase transition - preserving COMBINED_offset:", state.COMBINED_offset);
	}
}

// Updated function for quiz file creation - now uses combined file
export function createQuizFile(state: State, fileIndex?: number): void {
	// Set file index for tracking purposes
	var index: number = fileIndex || state.currentFileIndex || 1;
	if (!state.startTime) {
		state.startTime = Math.floor(Date.now());
	}

	// Use the same combined file creation logic
	createDataFile(state, false); // false = phase transition, preserve offset
	
	state.currentFileIndex = index;
	console.log("Quiz phase using combined file, index:", index);
}

export function hashGPSCoordinate(coordinate: number, precision: number): number {
	// Decimal places to distance conversion:
	// 0 decimal places = 111 km
	// 1 decimal place = 11.1 km
	// 2 decimal places (1.11 km) - Good for very privacy-sensitive data, tracking city-level movement
	// 2 decimal places = 1.11 km
	// 3 decimal places (111 m) - Good for general activity tracking while maintaining privacy
	// 3 decimal places = 111 m
	// 4 decimal places = 11.1 m
	// 5 decimal places = 1.11 m
	// 6 decimal places = 11.1 cm
	return (
		Math.round(coordinate * Math.pow(10, precision)) / Math.pow(10, precision)
	);
}

export function hashLocation(lat: number, lon: number): string {
	// Change from 3 decimal places to 4 decimal places (11.1 meters accuracy)
	// For even finer precision: 5 decimal places (1.11 m) or 6 (11.1 cm)
	const latRounded: number = Math.round(lat * 10000) / 10000; // Changed from 1000 to 10000
	const lonRounded: number = Math.round(lon * 10000) / 10000; // Changed from 1000 to 10000

	// Combine coordinates into string
	const coordStr: string = latRounded + "," + lonRounded;

	// Hash using Espruino's crypto
	const hash = crypto.SHA1(coordStr); // Assuming SHA1 returns Uint8Array or similar

	// Convert first 4 bytes to hex string (not 8 bytes as original comment suggested for a 4-byte output)
	let hashStr: string = "";
	for (var i = 0; i < 4; i++) { // Loop 4 times for 4 bytes
		const byte = hash[i];
		hashStr += ("0" + byte.toString(16)).slice(-2);
	}

	return hashStr;
}



export function savePhaseDataAndZScore(state: State, phase: string, quizNumber: number): void {
    if (!state.sensorData || state.sensorData.length === 0) {
        console.log(`No sensor data to save for phase ${phase}, quiz ${quizNumber}`);
        return;
    }

    const timestamp = state.startTime || Date.now(); // Use quiz start time if available
    const filenameBase = `${timestamp}_${phase}_${quizNumber}`;
    const csvFilename = `${filenameBase}.csv`;

    // Define CSV header
    const header = [
        "timestamp", "stage", "HRMheartRate", "HRMconfidence", "HRMfilt", "HRMraw",
        "pressure", "temperature", "altitude",
        "accelX", "accelY", "accelZ",
        "isCharging", "isInside", "latitude", "longitude"
    ].join(",") + "\n";

    // Convert DataPoint[] to CSV string
    let csvData = header;
    state.sensorData.forEach(dp => {
        const row = [
            dp.timestamp,
            dp.stage,
            dp.HRMheartRate,
            dp.HRMconfidence,
            dp.HRMfilt,
            dp.HRMraw,
            dp.pressure,
            dp.temperature,
            dp.altitude,
            dp.acceleration.x,
            dp.acceleration.y,
            dp.acceleration.z,
            dp.isCharging,
            dp.isInside === undefined ? "" : dp.isInside,
            dp.latitude === undefined ? "" : dp.latitude,
            dp.longitude === undefined ? "" : dp.longitude
        ].join(",") + "\n";
        csvData += row;
    });

    try {
        storage.write(csvFilename, csvData);
        console.log(`Sensor data saved to ${csvFilename}`);

        // Now, calculate and save Z-score (to be implemented next)
        calculateAndSaveZScore(csvFilename, state, filenameBase);

    } catch (e: any) {
        logError(e, {
            action: "savePhaseDataAndZScore - CSV write",
            filename: csvFilename,
            phase: phase,
            quizNumber: quizNumber
        });
    }
}

function calculateAndSaveZScore(sourceCsvFilename: string, state: State, filenameBase: string): void {
    const zScoreFilename = `${filenameBase}_zscore.csv`;
    console.log(`Calculating Z-scores for ${sourceCsvFilename}, saving to ${zScoreFilename}`);

    try {
        const csvContent = storage.read(sourceCsvFilename);
        if (!csvContent) {
            console.log(`Could not read ${sourceCsvFilename} for Z-score calculation.`);
            return;
        }

        const lines = csvContent.split("\n").filter(line => line.trim() !== "");
        if (lines.length < 2) { // Header + at least one data row
            console.log(`Not enough data in ${sourceCsvFilename} to calculate Z-scores.`);
            return;
        }

        const headerLine = lines[0];
        const dataLines = lines.slice(1);

        const records = dataLines.map(line => line.split(","));
        const headerCols = headerLine.split(",");

        // Identify numerical columns for Z-score calculation
        const numColsToZScore = [
            "HRMheartRate", "HRMfilt", "HRMraw", // HRMconfidence is often 0-100, might not be ideal for z-score unless variable
            "pressure", "temperature", "altitude",
            "accelX", "accelY", "accelZ"
        ];

        let zScoreCsvData = headerLine + "," + numColsToZScore.map(h => `${h}_zscore`).join(",") + "\n";

        const colData: { [key: string]: number[] } = {};
        numColsToZScore.forEach(colName => {
            colData[colName] = [];
            const colIndex = headerCols.indexOf(colName);
            if (colIndex !== -1) {
                records.forEach(record => {
                    const val = parseFloat(record[colIndex]);
                    if (!isNaN(val)) {
                        colData[colName].push(val);
                    }
                });
            }
        });

        const means: { [key: string]: number } = {};
        const stdDevs: { [key: string]: number } = {};

        for (const colName in colData) {
            const data = colData[colName];
            if (data.length > 0) {
                const sum = data.reduce((acc, val) => acc + val, 0);
                means[colName] = sum / data.length;
                const sqDiffs = data.map(val => Math.pow(val - means[colName], 2));
                const variance = sqDiffs.reduce((acc, val) => acc + val, 0) / data.length;
                stdDevs[colName] = Math.sqrt(variance);
            } else {
                means[colName] = 0;
                stdDevs[colName] = 0;
            }
        }

        records.forEach(record => {
            let originalRow = record.join(",");
            let zScoresRowPart = "";
            numColsToZScore.forEach(colName => {
                const colIndex = headerCols.indexOf(colName);
                let zScore = ""; // Default to empty string if z-score can't be calculated
                if (colIndex !== -1 && stdDevs[colName] !== undefined && stdDevs[colName] !== 0) {
                    const val = parseFloat(record[colIndex]);
                    if (!isNaN(val)) {
                        zScore = ((val - means[colName]) / stdDevs[colName]).toFixed(4);
                    }
                } else if (stdDevs[colName] === 0 && means[colName] !== undefined) {
                     const val = parseFloat(record[colIndex]);
                     if (!isNaN(val)) {
                        zScore = (val === means[colName] ? "0.0000" : "NaN"); // If stddev is 0, z-score is 0 if value is mean, else undefined (NaN)
                     }
                }
                zScoresRowPart += ("," + zScore);
            });
            zScoreCsvData += originalRow + zScoresRowPart + "\n";
        });

        storage.write(zScoreFilename, zScoreCsvData);
        console.log(`Z-score data saved to ${zScoreFilename}`);
        if (state.trainingData) { // Ensure trainingData array exists
            state.trainingData.push(zScoreFilename);
        }

    } catch (e: any) {
        logError(e, {
            action: "calculateAndSaveZScore",
            sourceCsvFilename: sourceCsvFilename,
            zScoreFilename: zScoreFilename
        });
    }
}


// The Z-score function `calculateAndSaveZScore`