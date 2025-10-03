import { storage } from "./constants";

/**
 * Predefined Best Subset predictors for fatigue based on analysis
 * Updated to match the actual header format: feature_stat (e.g., HRMconfidence_mean)
 */
export const FATIGUE_PREDICTORS = [
  "HRMconfidence_mean",
  "HRMfilt_mean",
  "isCharging_mean",
  "HRMheartRate_std",
  "isInside_std",
  "temperature_mean",
  "HRMraw_std",
  "temperature_std",
  "HRMconfidence_std",
  "accX_std",
  "pressure_std",
  "accY_mean",
  "HRMraw_mean",
];

/**
 * BRUMS indices in the z-scored data
 */
export const BRUMS_INDICES = {
  ANGER: 0,
  CONFUSION: 1,
  DEPRESSION: 2,
  FATIGUE: 3,
  TENSION: 4,
  VIGOR: 5,
  HAPPY: 6,
  CALMNESS: 7,
};

/**
 * Sensor features available in the dataset
 */
export const SENSOR_FEATURES = [
  "HRMheartRate",
  "HRMconfidence",
  "HRMfilt",
  "HRMraw",
  "pressure",
  "temperature",
  "altitude",
  "accX",
  "accY",
  "accZ",
  "isInside",
  "isCharging",
  "latitude",
  "longitude",
];

/**
 * Maps predictor names to their column indices in the z-scored data file
 * @param headerRow The header row from the z-scored data file
 * @returns Mapping of predictor names to column indices
 */
export function mapPredictorIndices(headerRow: string): {
  [key: string]: number;
} {
  const headers = headerRow.split(",").map((h) => h.trim());
  const indices: { [key: string]: number } = {};

  // Map each predictor to its column index
  headers.forEach((header, index) => {
    indices[header] = index;
  });

  // Check which predictors are found

  return indices;
}

/**
 * Extracts predictor values from a data row based on the specified predictors
 * @param dataRow Array of values from a data row
 * @param predictors Array of predictor names to extract
 * @param indices Mapping of predictor names to column indices
 * @returns Array of predictor values in the same order as the predictors array
 */
export function extractPredictorValues(
  dataRow: number[],
  predictors: string[],
  indices: { [key: string]: number }
): number[] {
  return predictors.map((predictor) => {
    const index = indices[predictor];
    return index !== undefined ? dataRow[index] : 0;
  });
}

/**
 * Saves the current predictor configuration to storage
 * @param predictors Array of predictor names
 */
export function savePredictorConfig(predictors: string[]): void {
  try {
    storage.writeJSON("predictor_config.json", {
      predictors,
      timestamp: Date.now(),
    });
    console.log("Predictor configuration saved");
  } catch (error) {
    console.log("Error saving predictor configuration:", error);
  }
}

/**
 * Loads the current predictor configuration from storage
 * @returns Array of predictor names, or default FATIGUE_PREDICTORS if not found
 */
export function loadPredictorConfig(): string[] {
  try {
    const config = storage.readJSON("predictor_config.json") as any;
    if (config && Array.isArray(config.predictors)) {
      return config.predictors;
    }
  } catch (error) {
    console.log("Error loading predictor configuration:", error);
  }

  // Return default predictors if no configuration found
  return FATIGUE_PREDICTORS;
}

/**
 * Updates the predictor configuration with new predictors
 * @param newPredictors Array of new predictor names
 * @returns True if successful, false otherwise
 */
export function updatePredictorConfig(newPredictors: string[]): boolean {
  try {
    // Validate predictors
    const validPredictors = validatePredictors(newPredictors);

    // Save the validated predictors
    savePredictorConfig(validPredictors);

    return true;
  } catch (error) {
    console.log("Error updating predictor configuration:", error);
    return false;
  }
}

/**
 * Validates a list of predictors to ensure they follow the correct format
 * @param predictors Array of predictor names to validate
 * @returns Array of validated predictor names
 */
function validatePredictors(predictors: string[]): string[] {
  return predictors.filter((predictor) => {
    // Check format: should be "mean/std featureName"
    const parts = predictor.split(" ");
    if (parts.length !== 2) {
      console.log(`Invalid predictor format: ${predictor}`);
      return false;
    }

    const [type, feature] = parts;

    // Check type: should be "mean" or "std"
    if (type !== "mean" && type !== "std") {
      console.log(`Invalid predictor type: ${type}`);
      return false;
    }

    // Check feature: should be one of the known sensor features
    if (!SENSOR_FEATURES.includes(feature)) {
      console.log(`Unknown sensor feature: ${feature}`);
      return false;
    }

    return true;
  });
}
