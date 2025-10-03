import { QUIZ_STATE } from "./constants";
import { drawFeedback } from "./quiz/draw-quiz";
import { State } from "./main";


// Placeholder for linear regression model coefficients
// Example: { feature1: weight1, feature2: weight2, intercept: value }
interface ModelCoefficients {
    [key: string]: number;
}

export function startTrainingPhase(state: State): void {
    state.phase = QUIZ_STATE.TRAINING;
    console.log("Entered TRAINING Phase. Expecting model coefficients from offline training.");
    drawFeedback("Training Phase: Awaiting Model", -1);

    // In a real scenario, this phase might involve:
    // 1. User action to load coefficients from a file (if coefficients are transferred to the device)
    // 2. Or, it simply acts as a state indicating the device is ready for INFERENCE once coefficients are manually set
    //    through a debug/development utility.

    // For now, we will assume coefficients will be loaded/set somehow and then we can move to INFERENCE.
    // Example: state.model = loadCoefficientsFromFile(); // Not implemented

    // If training were to happen on-device (highly complex and resource-intensive):
    // state.model = trainModelOnDevice(state.trainingData, state.answers);
    // console.log("On-device training complete. Model:", state.model);
    // For now, this is out of scope for direct Bangle.js implementation without significant simplification.

    setTimeout(() => {
        // Simulate loading a dummy model. 
        // CRITICAL: For real inference, this model must also include means and std_devs for each feature from the CALIBRATION data.
        state.model = { 
            coefficients: { // Store actual coefficients separately
                intercept: 0.5, 
                HRMheartRate_zscore: 0.2, 
                accelZ_zscore: -0.1 
            },
            feature_stats: { // Store means and std_devs used for z-scoring during training
                HRMheartRate: { mean: 60, std: 10 },
                accelZ: { mean: 0, std: 0.5 }
                // ... other features would be here
            }
        }; 
        console.log("Dummy model (with stats) loaded:", state.model);
        drawFeedback("Model Loaded. Transitioning to Inference.", -1);
        
        setTimeout(() => { // Delay before starting inference
            state.phase = QUIZ_STATE.INFERENCE; 
            // startInferencePhase(state);
        }, 2000);
    }, 5000);
}



/*
// If on-device training was feasible (conceptual sketch - VERY SIMPLIFIED)
function trainModelOnDevice(trainingDataFiles: string[], answers: any[]): ModelCoefficients | null {
    console.log("Starting on-device model training...");
    if (trainingDataFiles.length === 0) {
        console.log("No training data files found.");
        return null;
    }

    // This would involve:
    // 1. Reading each z-scored CSV file from storage (trainingDataFiles has filenames)
    // 2. Parsing CSVs (memory intensive)
    // 3. Aligning sensor data with mood answers (requires careful timestamp matching and aggregation)
    //    - Each quiz (PRE, QUIZ, POST) gives sensor data. A mood score is given at the end of QUIZ.
    //    - How do PRE/POST sensor data relate to that single mood score?
    //    - Need to define features: e.g., mean of HRM_zscore in PRE, mean of accelX_zscore in QUIZ etc.
    // 4. Implementing a linear regression algorithm (e.g., gradient descent).
    //    - Matrix operations are typically needed. Espruino lacks libraries for this.
    // 5. Iteratively updating model weights.

    // Example: For a very simple model like: mood_score = intercept + w1*avg_hr_zscore_quiz
    // We would need to:
    // - For each quiz session:
    //   - Get the mood score (from `answers`)
    //   - Read the QUIZ_zscore.csv
    //   - Calculate avg_hr_zscore_quiz from that file
    //   - Store (avg_hr_zscore_quiz, mood_score) pairs
    // - Then run simple linear regression on these pairs.

    console.log("Complex on-device training is not implemented due to resource constraints.");
    // Returning a dummy model for demonstration
    const dummyModel: ModelCoefficients = {
        intercept: 0.5, // Placeholder
        avg_HRMheartRate_zscore_quiz: 0.2, // Placeholder
    };
    return dummyModel;
}
*/ 