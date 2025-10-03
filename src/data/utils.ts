import { MIN_QUIZ_FILES, storage } from "../constants"; // Assuming storage is exported from constants

// Regex to match quiz files with COMBINED pattern: timestamp_COMBINED.csv
const QUIZ_FILE_REGEX = /.*_COMBINED\.csv$/;

/**
 * Checks if there are sufficient completed quiz sessions in storage.
 * Quiz files are identified by the COMBINED CSV files pattern.
 * @returns {boolean} True if the number of quiz files is >= MIN_QUIZ_FILES, false otherwise.
 */
export function hasSufficientQuizFiles(): boolean {
  try {
    const allFiles = storage.list();
    if (!allFiles || !allFiles.length) {
      console.log("No files found in storage.");
      return false;
    }

    let quizFileCount = 0;
    for (let i = 0; i < allFiles.length; i++) {
      if (QUIZ_FILE_REGEX.test(allFiles[i])) {
        quizFileCount++;
      } else {
      }
    }

    console.log(
      `Found ${quizFileCount} completed quiz sessions out of ${MIN_QUIZ_FILES} required.`
    );
    return quizFileCount >= MIN_QUIZ_FILES;
  } catch (e: any) {
    const errorMessage =
      e && typeof e === "object" && "message" in e ? e.message : String(e);
    console.log(`Error checking for quiz files: ${errorMessage}`);
    return false;
  }
}
