import { timeStamp } from "console";
import {
  EXPERIMENT_COMPLETION_FILE_NAME,
  FEATURES,
  HEADERS,
  MIN_FREE_MEMORY,
  MODEL_FILE_NAME,
  storage,
} from "./constants";
import { logMemoryUsage } from "./data/error";
import { runLinearRegression } from "./linear-regression";

interface ExperimentResults {
  completionTimestamp: number;
  regressionPerformed: boolean;
  regressionRSquared?: number;
}

/**
 * Processes all completed quiz sessions to generate z-scores for BRUMS questions
 * and sensor data statistics. This function is called after sufficient sessions are completed.
 */
export function processExperimentCompletion(): ExperimentResults {
  const completionTimestamp = Date.now().toFixed(0);
  // Check if model already exists
  const modelExists = storage.readJSON(MODEL_FILE_NAME) as any;
  if (modelExists) {
    console.log("Model already exists, skipping regression training");
    return {
      completionTimestamp: Number(completionTimestamp),
      regressionPerformed: true,
      regressionRSquared: modelExists.r2 || 0,
    }
  }

  try {
    console.log("Performing linear regression analysis...");
    
    const features = FEATURES; 
    const target = "BRUMS_Fatigue";

    console.log(`Selected ${features.length} features: ${features.join(", ")}`);
    console.log("Running linear regression with ridge regularization...");

    const regressionResult = runLinearRegression(features, target, false);
    

    if (!regressionResult.successful) {
      console.log("Linear Regression Failed!");
      return {
        completionTimestamp: 0,
        regressionPerformed: false,
      };
    }


    console.log("Linear Regression Successful!");
    console.log(regressionResult);


    // Save the model for inference
    storage.writeJSON(MODEL_FILE_NAME, {
      coefficients: regressionResult.coefficients,
      bias: regressionResult.bias,
      weights: regressionResult.weights,
      r2: regressionResult.r2,
      features: features,
      target: target,
    });

    const results: ExperimentResults = {
      completionTimestamp: Number(completionTimestamp),
      regressionPerformed: true,
      regressionRSquared: regressionResult.r2,
    };

    saveExperimentCompletion(results);
    return results; 
  
  } catch (error) {
    console.log("Error performing linear regression:", error);
    return {
      completionTimestamp: 0,
      regressionPerformed: false,
      regressionRSquared: 0,
    };
  }
}

/**
 * Saves experiment completion status to storage
 */
function saveExperimentCompletion(results: ExperimentResults): void {
  const completionData = {
    completed: true,
    completionTimestamp: results.completionTimestamp.toFixed(0),
    regressionPerformed: results.regressionPerformed,
    regressionRSquared: results.regressionRSquared,
  };

  storage.writeJSON(EXPERIMENT_COMPLETION_FILE_NAME, completionData);
  console.log("Experiment completion status saved");
}


/**
 * Checks if the experiment has been completed
 */
export function isExperimentCompleted(): boolean {
  try {
    // First check for experiment_completion.json
    const completionData = storage.readJSON(
      EXPERIMENT_COMPLETION_FILE_NAME
    ) as any;
    if (completionData && completionData.completed === true) {
      return true;
    }

    return false;
  } catch (error) {
    return false;
  }
}








