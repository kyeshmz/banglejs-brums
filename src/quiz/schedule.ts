import { activeHoursStart, activeHoursEnd, PRE_QUIZ_DURATION, QUIZ_STATE } from "../constants";
import { logMemoryUsage } from "../data/error";
import { hasSufficientQuizFiles } from "../data/utils";
import { state } from "../main";
import { startPreQuizCollection } from "./quiz";
import { getNextActiveTime, saveSchedule } from "../utils/time";
import { startCalibrationPhase } from "../calibration/calibration-phase";

export function scheduleNextQuiz() {
    console.log('scheduling next quiz');
	
	// Check if we already have sufficient quiz files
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
		// During active hours - schedule next quiz
		const timeUntilPreCollection = Math.max(
			0,
			state.nextQuizTime - PRE_QUIZ_DURATION - now
		);

		console.log("timeUntilPreCollection", timeUntilPreCollection);

		console.log(
			"Next quiz scheduled for: " +
				new Date(state.nextQuizTime).toString()
		);

		console.log("state.phase", state.phase);

		setTimeout(function () {
			if (state.phase === QUIZ_STATE.IDLE) {
				logMemoryUsage();
				startPreQuizCollection();
			}
		}, timeUntilPreCollection);
	} else {
		// Outside active hours - start sleep mode
		// startSleepMode(now);
	}
}