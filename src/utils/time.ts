import {
	HOUR_MS,
	storage,
	activeHoursStart,
	activeHoursEnd,
	QUIZ_SCHEDULE_FILE,
	QUIZ_STATE,
} from "../constants";
import { State, state } from "../main";

interface QuizState {
	nextQuizTime: number | null;
	lastQuizTime: number | null;
	calibrationQuizCount: number;
}

export function logFormatTime(milliseconds: number): string {
	const minutes: number = Math.floor(milliseconds / (1000 * 60));
	const seconds: number = Math.floor((milliseconds % (1000 * 60)) / 1000);

	// Pad seconds with leading zero if needed
	const secondsStr: string = seconds < 10 ? "0" + seconds : seconds.toString();
	console.log("minutes", minutes);
	console.log("seconds", seconds);

	return minutes + ":" + secondsStr;
}

export function getQuizSchedule(): QuizState {
	let state: Partial<QuizState> | null = null;
	try {
		state = storage.readJSON(QUIZ_SCHEDULE_FILE);
	} catch (e) {
		console.log("Error reading quiz state file, creating new:", e);
		// Falls through to default creation
	}

	if (state && state.nextQuizTime !== undefined && state.lastQuizTime !== undefined && state.calibrationQuizCount !== undefined) {
		return state as QuizState;
	} else {
		console.log("No valid quiz state found or file corrupted, creating new.");
		return {
			nextQuizTime: null,
			lastQuizTime: null,
			calibrationQuizCount: 0,
		};
	}
}

function saveQuizState(state: QuizState): void {
	storage.writeJSON(QUIZ_SCHEDULE_FILE, state);
}

function hasHadQuizInLastHour(currentTime: number): boolean {
	const quizState: QuizState = getQuizSchedule();
	if (!quizState.lastQuizTime) {
		return false;
	}
	const timeSinceLastQuiz: number = currentTime - quizState.lastQuizTime;
	return timeSinceLastQuiz < HOUR_MS;
}

export function getNextActiveTime(baseTime: number): number {
	const date: Date = new Date(baseTime);
	const hours: number = date.getHours();

	// If we're before active hours, schedule for today's start
	if (hours < activeHoursStart) {
		date.setHours(activeHoursStart, 0, 0, 0);
		return date.getTime();
	}

	// If we're after active hours, schedule for tomorrow's start
	if (hours >= activeHoursEnd) {
		date.setDate(date.getDate() + 1);
		date.setHours(activeHoursStart, 0, 0, 0);
		return date.getTime();
	}

	// If we're within active hours
	// Check if we've had a quiz in the last hour
	if (!hasHadQuizInLastHour(baseTime)) {
		// If no quiz in last hour, start immediately
		return baseTime;
	}

	// If we had a quiz, schedule for one hour from last quiz
	const quizState: QuizState = getQuizSchedule();
	if (quizState.lastQuizTime === null) {
		// This case should ideally not be reached if hasHadQuizInLastHour returned true
		// but as a safeguard, return baseTime
		return baseTime;
	}
	return quizState.lastQuizTime + HOUR_MS;
}

export function updateLastQuizTime(time: number): void {
	const quizState: QuizState = getQuizSchedule();
	quizState.lastQuizTime = time;
	saveQuizState(quizState);
	console.log("Updated last quiz time to:", new Date(time).toISOString());
}


export function saveSchedule(
	nextQuizTime: number | null,
	calibrationQuizCount: number
): void {
	const quizState: QuizState = getQuizSchedule();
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

export function getLastQuizTime(): number | null {
	const quizState: QuizState = getQuizSchedule();
	return quizState.lastQuizTime;
}

export function clearQuizTimers(state: State) {
	if (state.quizTimeouts && state.quizTimeouts !== null) {
		if (
			state.quizTimeouts.buzzInterval &&
			state.quizTimeouts.buzzInterval !== null
		) {
			clearInterval(state.quizTimeouts.buzzInterval);
			state.quizTimeouts.buzzInterval = null;
		}
		if (
			state.quizTimeouts.reminderTimeout &&
			state.quizTimeouts.reminderTimeout !== null
		) {
			clearTimeout(state.quizTimeouts.reminderTimeout);
			state.quizTimeouts.reminderTimeout = null;
		}

		if (
			state.quizTimeouts.postQuizTimeout &&
			state.quizTimeouts.postQuizTimeout !== null
		) {
			clearTimeout(state.quizTimeouts.postQuizTimeout);
			state.quizTimeouts.postQuizTimeout = null;
		}
	}
}