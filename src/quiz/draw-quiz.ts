import {questions, sliderLabels, sliderMax, sliderMin, sliderX1, sliderX2, sliderY} from '../constants';
import {state, State} from '../main';
import { startDataCollection } from '../data';
import { dataPoint } from '../sensors/listener';


export function drawScreen(state: State): void {
	// Clear the clock timeout if it exists
	if (state.clockInterval) {
		clearTimeout(state.clockInterval);
		state.clockInterval = null;
	}

	g.clear();
	if (state.canAnswer) {
		drawTitle(state);
		drawQuestion(state);
		drawSlider(state.sliderValue);
		drawButton();
	}

	g.flip();
}

export function drawTitle(state: State): void {
	g.setColor(0, 0, 0);
	//decimal values dont work for size

	g.setFont("Dylex7x13").setFontAlign(0, 0);
	g.drawString("C: " + state.calibrationQuizCount + 1, 10, 5);
	g.drawString("Please indicate how", g.getWidth() / 2, 10);
	g.drawString("you're feeling right now", g.getWidth() / 2, 24);
}

export function drawQuestion(state: State): void {
	g.setFont("Dylex7x13").setFontAlign(0, 0);
	g.drawString(
		"How " + questions[state.currentQuestion] + " are you?",
		g.getWidth() / 2,
		54
	);

	g.setFont("8x16").setFontAlign(0, 0);
}

export function drawButton(): void {
	g.setColor(0, 0, 1); // Blue
	g.fillRect(60, g.getHeight() - 35, g.getWidth() - 60, g.getHeight() - 5);
	g.setColor(1, 1, 1);
	g.drawString("OK", g.getWidth() / 2, g.getHeight() - 27);
}

export function drawSlider(sliderValue: number): void {
	// Slider bar
	const sliderPosition: number =
		sliderX1 +
		((sliderX2 - sliderX1) / (sliderMax - sliderMin)) *
			(sliderValue - sliderMin);

	g.setColor(0.5, 0.5, 0.5); // Gray
	g.fillRect(sliderX1, sliderY - 2, sliderX2, sliderY + 2);

	g.setColor(1, 0, 0); // Red
	g.fillCircle(sliderPosition, sliderY, 8);

	// Display labels for slider values
	const stepWidth: number = (sliderX2 - sliderX1) / (sliderMax - sliderMin);
	for (let i: number = sliderMin; i <= sliderMax; i++) {
		const labelX: number = sliderX1 + (i - sliderMin) * stepWidth;
		g.setFontAlign(0, -1); // Bottom-centered
		g.drawString(i.toString(), labelX, sliderY + 15); // Value numbers
	}
	// Display current value and message

	// this is the current message like extremely, very, etc
	drawSliderLabels(sliderValue);
}

function drawSliderLabels(sliderValue: number): void {
	g.setColor(0, 0, 0);
	g.drawString(sliderLabels[sliderValue], g.getWidth() / 2, sliderY - 25);
}


export function drawFeedback(text: string, currentQuestion: number): void {
	g.clear();
	g.setFont("8x16").setFontAlign(0, 0).setColor(0, 0, 0);
	g.drawString(text, g.getWidth() / 2, g.getHeight() / 2);
	// Draw progress info
	const questionsLeft: number = questions.length - currentQuestion - 1;
	const progressText: string = `Remaining ${questionsLeft} of ${questions.length}`;
	if (currentQuestion !== 0) { // Strict equality
		g.setFont("8x16");
		g.drawString(progressText, g.getWidth() / 2, g.getHeight() / 2 + 20);
	}
	g.flip();
}

export function nextQuestion(state: State): boolean {
	state.canAnswer = false;
	console.log("next question", state.currentQuestion);

	// Resume data collection if it was paused by reminder buzzer
	if (!state.dataIntervalRef) {
		console.log("Resuming data collection for next question");
		startDataCollection(state, dataPoint);
	}

	if (state.currentQuestion < questions.length - 1) {
		drawFeedback("Answer Recorded!", state.currentQuestion);
		setTimeout(function () {
			state.currentQuestion = state.currentQuestion + 1;
			state.sliderValue = 4; // Reset slider
			state.canAnswer = true;

			drawScreen(state);
		}, 1000);
		return false;
	} else {
		return true;
	}
}