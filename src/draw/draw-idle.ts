import {QUIZ_STATE} from '../constants';
import {State} from '../main';
import {drawScreen} from '../quiz/draw-quiz';


export function drawWaitingScreen(state: State): void {
	// Don't show waiting screen if we're in quiz phase

	if (state.phase === QUIZ_STATE.QUIZ) {
		drawScreen(state);
		return;
	}

	// Clear any existing clock timeout first to prevent memory leaks
	if (state.clockInterval) {
		clearInterval(state.clockInterval);
		state.clockInterval = null;
	}

	// Draw the initial screen
	drawClockScreen(state.batteryLow);

	// Queue the next draw at the start of the next minute
	queueNextClockDraw(state);
}

// Function to queue the next clock draw at the start of the next minute
function queueNextClockDraw(state: State): void {
	// Calculate milliseconds until the next minute
	const now: number = Date.now();
	const delay: number = 60000 - (now % 60000);

	// Clear any existing timeout
	if (state.clockInterval) {
		clearTimeout(state.clockInterval);
	}

	// Set timeout to draw at the start of the next minute
	state.clockInterval = setTimeout(function () {
		state.clockInterval = null;

		// Check if we're still in waiting phase
		if (state.phase !== QUIZ_STATE.QUIZ) {
			// Draw the clock screen
			drawClockScreen(state.batteryLow);
			// Queue the next draw
			queueNextClockDraw(state);
		} else {
			// If phase changed to quiz, switch to quiz screen
			drawScreen(state);
		}
	}, delay);
}

function drawClockScreen(batteryLow: boolean): void {
	g.clear();
	g.setFont("8x16").setFontAlign(0, 0);
	g.setColor(0, 0, 0);

	// Draw "Waiting for next Quiz" text at the top
	if (batteryLow) {
		g.drawString("PLEASE RECHARGE BATTERY", g.getWidth() / 2, 48);
	}
	g.drawString("Waiting for next Survey", g.getWidth() / 2, 30);

	// Draw the current time in larger font
	g.setFont("6x8", 3);
	const now: Date = new Date(); // Use Date object
	const timeStr: string =
		("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
	g.drawString(timeStr, g.getWidth() / 2, g.getHeight() / 2);

	// Draw the date below the time
	g.setFont("6x8", 2);
	const dateStr: string =
		(now.getMonth() + 1) + "/" + now.getDate() + "/" + now.getFullYear();
	g.drawString(dateStr, g.getWidth() / 2, g.getHeight() / 2 + 30);

	g.flip();
}