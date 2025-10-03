import { POST_QUIZ_DURATION, PRE_QUIZ_DURATION, storage,  questions, REMINDER_BUZZ_TIME } from "../constants";
import { hasSufficientQuizFiles } from "../data/utils";

import { createQuizFile, saveDataBatch, stopDataCollection } from "../data";

import { startDataCollection } from "../data";

import { disableGPS, initializeSensors, shutdownSensors } from "../sensors/sensors";


import { QUIZ_STATE } from "../constants";
import { createDataFile } from "../data";
import { state, State } from "../main";
import { enableGPS } from "../sensors/sensors";
import { drawWaitingScreen } from "../draw/draw-idle";
import { drawScreen } from "./draw-quiz";
import { dataPoint, startSensorListeners, stopSensorListeners } from "../sensors/listener";
import { scheduleNextQuiz } from "./schedule";
import { clearQuizTimers, updateLastQuizTime } from "../utils/time";
import {startCalibrationPhase} from '../calibration/calibration-phase';

export function startPreQuizCollection() {
	console.log("Starting pre-quiz collection");
	state.phase = QUIZ_STATE.PRE;
	// Reset data for new quiz
	state.answers = [];
	state.sensorData = [];
	// Initialize formatted answers for BRUMS CSV
	state.currentQuizAnswersFormatted = new Array(questions.length).fill(""); // Array of 24 empty strings
	drawWaitingScreen(state);

	// Only set startTime and create file if not already set
	if (!state.startTime) {
		state.startTime = Math.floor(Date.now());
		console.log(
			"Starting new quiz at:",
			new Date(state.startTime).toISOString()
		);
		// Create new file with empty data only when starting a new quiz
		createDataFile(state, true); // true = new session
	}

	// Enable GPS for pre-quiz data collection
	enableGPS();
	initializeSensors();
	startDataCollection(state, dataPoint);

	setTimeout(function () {
		console.log("Pre-collection phase complete, saving data...");
		stopDataCollection(state); // This will save and clear pre-collection data
		startQuiz();
	}, PRE_QUIZ_DURATION);
}
export function startQuiz() {
	state.phase = QUIZ_STATE.QUIZ;
	state.canAnswer = true;
	state.currentQuestion = 0;
	state.sensorData = []; // Ensure clean start for quiz phase
	console.log("Starting quiz phase");
	Bangle.setLocked(false);
	Bangle.setBacklight(1);

	// Start data collection
	createQuizFile(state);
	startDataCollection(state, dataPoint);

	// Store the intervals so we can clear them
	state.quizTimeouts = {
		buzzInterval: null,
		reminderTimeout: null,
		postQuizTimeout: null,
	};
	Bangle.setOptions({ lockTimeout: 1000 * 60 * 20 });
	startQuizBuzzer();

	drawScreen(state);
}
function startQuizBuzzer() {
	state.quizTimeouts.buzzInterval = setTimeout(() => {
		Bangle.buzz(2000);
		clearTimeout(state.quizTimeouts.buzzInterval);
		startQuizBuzzer();
	}, 2000);
}

export function startReminderBuzzer(state: State) {
	// Don't start reminder if we're not in quiz phase anymore
	if (state.phase !== QUIZ_STATE.QUIZ) {
		clearQuizTimers(state);
		return;
	}

	// Clear any existing timers first
	clearQuizTimers(state);

	state.quizTimeouts = state.quizTimeouts || {
		buzzInterval: null,
		reminderTimeout: null,
		postQuizTimeout: null,
	};
	console.log("Paused data collection due to inactivity");

	stopDataCollection(state);

	state.quizTimeouts.reminderTimeout = setTimeout(() => {
		// Don't start buzzing if we're not in quiz phase anymore
		if (state.phase !== QUIZ_STATE.QUIZ) {
			clearQuizTimers(state);
			return;
		}

		console.log("Quiz reminder timeout triggered");

		// Start continuous buzzing
		state.quizTimeouts.buzzInterval = setInterval(() => {
			// Only buzz if still in quiz phase
			if (state.phase === QUIZ_STATE.QUIZ) {
				Bangle.buzz(2000);
			} else {
				clearQuizTimers(state);
			}
		}, 2000);
	}, REMINDER_BUZZ_TIME);

	Bangle.setLocked(false);
	Bangle.setBacklight(1);
	Bangle.setOptions({ lockTimeout: 1000 * 60 * 20 });
}
export function  stopQuiz() {
	Bangle.setOptions({ lockTimeout: 1000 * 30 });
	// Clear any existing timeouts
	clearQuizTimers(state);

	// Clear the clock interval if it exists
	if (state.clockInterval) {
		clearInterval(state.clockInterval);
		state.clockInterval = null;
	}

	// Save any remaining quiz data before changing phase
	if (state.sensorData && state.sensorData.length > 0) {
		saveDataBatch(state, state.sensorData);
		state.sensorData = [];
	}

	console.log("Quiz phase complete, saving data...");
	stopDataCollection(state);
	state.phase = QUIZ_STATE.POST;
	createDataFile(state, false); // false = phase transition, preserve offset

	console.log("Starting post-collection phase");

	// Store the post-quiz timeout reference so we can clear it if needed
	state.quizTimeouts.postQuizTimeout = setTimeout(function () {
		console.log("Post-collection phase complete, saving final data...");
		if (state.sensorData && state.sensorData.length > 0) {
			saveDataBatch(state, state.sensorData);
			state.sensorData = [];
		}
		stopDataCollection(state);
		shutdownSensors();
		// Turn off GPS after post-collection is complete
		disableGPS();

		// Save BRUMS answers to CSV before changing phase and scheduling next
		if (state.startTime && state.currentQuizAnswersFormatted && state.currentQuizAnswersFormatted.length === questions.length) {
			const answersFilename = `${state.startTime}_answers.csv`;
			let headerParts = [];
			for (let i = 0; i < questions.length; i++) {
				headerParts.push(i.toString());
			}
			const headerRow = headerParts.join(",") + "\n";

			const valueRow = state.currentQuizAnswersFormatted.join(",") + "\n";
			try {
				storage.write(answersFilename, headerRow + valueRow);
				console.log(`BRUMS answers saved to ${answersFilename}`);
			} catch (e: any) {
				console.log("Error saving BRUMS answers CSV:", e);
			}
		}

		state.phase = QUIZ_STATE.IDLE;
		console.log("SCHEDULING NEXT ONE");
		state.calibrationQuizCount++;
		
		// Check if we have sufficient quiz files instead of just counting
		if (!hasSufficientQuizFiles()) {
			scheduleNextQuiz();
		} else {
			console.log("Sufficient quiz files collected. Moving to calibration phase.");
			// Optionally, you might want to display a message on the Bangle screen
			// indicating completion or enter a final idle state.
			state.phase = QUIZ_STATE.CALIBRATION;
			startCalibrationPhase(state);
		}
	}, POST_QUIZ_DURATION);

	startDataCollection(state, dataPoint);

	drawWaitingScreen(state);

	// Record the quiz completion time
	updateLastQuizTime(Math.floor(Date.now()));
}