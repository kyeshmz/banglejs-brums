import {questions} from '../constants';
import {logError} from '../data';
/**
 * Structure for the calculated BRUMS scores.
 */
export interface BrumsScores {
	anger_score: number;
	confusion_score: number;
	depression_score: number;
	fatigue_score: number;
	tension_score: number;
	vigor_score: number;
	total_mood_disturbance: number;
}

/**
 * Calculates BRUMS scores from an array of 35 answers.
 * @param answersArray - An array of 35 numbers/strings representing BRUMS answers.
 * @returns BrumsScores object or null if input is invalid.
 */
export function calculateBrumsJs(
	answersArray: (number | string)[]
): BrumsScores | null {
	// Updated indices for the 35-question array based on the questions array
	// Questions: ["active", "alert", "angry", "annoyed", "anxious", "bad tempered", "bitter", "calm", "cheerful", "composed", "confused", "contented", "depressed", "downhearted", "energetic", "exhausted", "happy", "lively", "miserable", "nervous", "panicky", "relaxed", "restful", "satisfied", "sleepy", "tired", "uncertain", "unhappy", "worn-out", "worried", "mixed-up", "muddled", "hungry", "thirsty", "in pain"]

	// Anger: angry(2), annoyed(3), bad tempered(5), bitter(6)
	const anger_indices = [2, 3, 5, 6];
	// Confusion: confused(10), mixed-up(30), muddled(31), uncertain(26)
	const confusion_indices = [10, 30, 31, 26];
	// Depression: depressed(12), downhearted(13), miserable(18), unhappy(27)
	const depression_indices = [12, 13, 18, 27];
	// Fatigue: exhausted(15), sleepy(24), tired(25), worn-out(28)
	const fatigue_indices = [15, 24, 25, 28];
	// Tension: nervous(19), panicky(20), anxious(4), worried(29)
	const tension_indices = [19, 20, 4, 29];
	// Vigor: active(0), alert(1), energetic(14), lively(17)
	const vigor_indices = [0, 1, 14, 17];

	if (!answersArray || answersArray.length !== questions.length) {
		logError(new Error("Invalid answers array for BRUMS calculation"), {
			action: "calculateBrumsJs",
			length: answersArray?.length,
		});
		return null;
	}

	try {
		const getValue = (index: number): number => {
			const val = answersArray[index];
			if (typeof val === "string") {
				const numVal = parseFloat(val);
				return isNaN(numVal) ? 0 : numVal;
			} else if (typeof val === "number" && !isNaN(val)) {
				return val;
			}
			return 0;
		};

		const anger_score = anger_indices.reduce(
			(sum, idx) => sum + getValue(idx),
			0
		);
		const confusion_score = confusion_indices.reduce(
			(sum, idx) => sum + getValue(idx),
			0
		);
		const depression_score = depression_indices.reduce(
			(sum, idx) => sum + getValue(idx),
			0
		);
		const fatigue_score = fatigue_indices.reduce(
			(sum, idx) => sum + getValue(idx),
			0
		);
		const tension_score = tension_indices.reduce(
			(sum, idx) => sum + getValue(idx),
			0
		);
		const vigor_score = vigor_indices.reduce(
			(sum, idx) => sum + getValue(idx),
			0
		);
		const total_mood_disturbance =
			anger_score +
			confusion_score +
			depression_score +
			fatigue_score +
			tension_score -
			vigor_score;

		return {
			anger_score,
			confusion_score,
			depression_score,
			fatigue_score,
			tension_score,
			vigor_score,
			total_mood_disturbance,
		};
	} catch (e: any) {
		logError(e, { action: "calculateBrumsJs" });
		return null;
	}
}
