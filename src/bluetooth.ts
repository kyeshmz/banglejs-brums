import Storage from "Storage";
import { logError } from "./data";
import { drawTransmissionScreen } from "./calibration/calibration-phase";

interface BluetoothState {
  isTransmitting: boolean;
  currentFileIndex: number;
  totalFiles: number;
  chunkSize: number;
  currentChunk: number;
  totalChunks: number;
  receivingModel: boolean;
  modelBuffer: string;
  onProgress?: (progress: number, status: string) => void;
  isConnected: boolean;
}

interface ModelData {
  coefficients: number[];
  intercept: number;
  features: string[];
  modelType: string;
  timestamp: number;
}

const bluetoothState: BluetoothState = {
  isTransmitting: false,
  currentFileIndex: 0,
  totalFiles: 0,
  chunkSize: 200, // Safe chunk size for Bangle.js Bluetooth
  currentChunk: 0,
  totalChunks: 0,
  receivingModel: false,
  modelBuffer: "",
  isConnected: false,
};

/**
 * Initialize Bluetooth functionality and set up event listeners
 */
export function initializeBluetooth(): void {
  console.log("Initializing Bluetooth functionality");

  // Set up UART for data transmission with increased power
  NRF.setTxPower(4); // Maximum transmission power

  // Set up UART service for receiving commands
  NRF.setServices(
    {
      "6e400001-b5a3-f393-e0a9-e50e24dcca9e": {
        // Nordic UART Service
        "6e400002-b5a3-f393-e0a9-e50e24dcca9e": {
          // RX Characteristic (data TO watch)
          writable: true,
          maxLen: 200,
          onWrite: function (evt) {
            try {
              // Convert ArrayBuffer to string
              const uint8Array = new Uint8Array(evt.data);
              let data = "";
              for (let i = 0; i < uint8Array.length; i++) {
                data += String.fromCharCode(uint8Array[i]);
              }
              console.log("Received UART data:", data);

              // Handle incoming command
              handleIncomingCommand(data);
            } catch (error) {
              console.log("Error processing UART data:", error);
            }
          },
        },
        "6e400003-b5a3-f393-e0a9-e50e24dcca9e": {
          // TX Characteristic (data FROM watch)
          readable: true,
          notify: true,
          value: "",
        },
      },
    } as any,
    {
      uart: false, // Disable default UART since we're setting up our own
    }
  );

  // Monitor Bluetooth connection status
  NRF.on("connect", () => {
    bluetoothState.isConnected = true;
    console.log("Bluetooth connected");

    // Don't auto-start transmission anymore - wait for command
    console.log("Waiting for file transmission request...");
  });

  NRF.on("disconnect", () => {
    bluetoothState.isConnected = false;
    console.log("Bluetooth disconnected");

    // Cancel any ongoing transmission
    if (bluetoothState.isTransmitting) {
      cancelTransmission();
    }
  });

  console.log("Bluetooth initialized successfully");
}

/**
 * Handle incoming commands from the mobile app
 */
function handleIncomingCommand(data: string): void {
  try {
    // Try to parse as JSON
    const command = JSON.parse(data);
    console.log("Received command:", command);

    switch (command.type) {
      case "REQUEST_FILES":
        console.log("File transmission requested by mobile app");
        handleFileTransmissionRequest();
        break;

      default:
        console.log("Unknown command type:", command.type);
        handleIncomingData(data); // Fallback to existing handler
    }
  } catch (error) {
    // Not JSON, try the existing handler
    handleIncomingData(data);
  }
}

/**
 * Handle file transmission request from mobile app
 */
function handleFileTransmissionRequest(): void {
  console.log("Checking for files to transmit...");

  const files = getCombinedFiles();

  if (files.length === 0) {
    console.log("No CSV files found to transmit");

    // Send error response
    sendBluetoothData(
      JSON.stringify({
        type: "TRANSMISSION_ERROR",
        message: "No CSV files found",
        timestamp: Date.now(),
      })
    );
    return;
  }

  console.log(`Found ${files.length} files ready for transmission`);

  // Update display to show transmission starting
  if (typeof drawTransmissionScreen === "function") {
    drawTransmissionScreen(
      `Starting transmission...\n${files.length} files found`
    );
  }

  // Start transmission
  sendAllCSVFiles((progress, status) => {
    console.log(`Transmission progress: ${progress}% - ${status}`);

    // Update display with progress
    if (typeof drawTransmissionScreen === "function") {
      drawTransmissionScreen(
        `Transmitting files...\n${progress.toFixed(1)}% complete\n${status}`
      );
    }
  })
    .then((success) => {
      if (success) {
        console.log("File transmission completed successfully");

        if (typeof drawTransmissionScreen === "function") {
          drawTransmissionScreen(
            `Transmission complete!\n${files.length} files sent`
          );
        }
      } else {
        console.log("File transmission failed");

        if (typeof drawTransmissionScreen === "function") {
          drawTransmissionScreen("Transmission failed!\nCheck connection");
        }
      }
    })
    .catch((error) => {
      console.log("File transmission error:", error);

      if (typeof drawTransmissionScreen === "function") {
        drawTransmissionScreen("Transmission error!\nSee console for details");
      }
    });
}

/**
 * Send data via Bluetooth - using console redirection
 */
function sendBluetoothData(data: string): void {
  if (bluetoothState.isConnected) {
    // Use console.log which goes over Bluetooth when connected
    console.log("BT_DATA:" + data);
  } else {
    console.log("Bluetooth not connected, cannot send data");
  }
}

/**
 * Get all COMBINED.csv files from storage
 */
function getCombinedFiles(): string[] {
  try {
    const allFiles = Storage.list();
    const combinedFiles = allFiles.filter((file) =>
      file.match(/\d+_COMBINED\.csv$/)
    );
    console.log(`Found ${combinedFiles.length} CSV files to transmit`);
    return combinedFiles;
  } catch (error) {
    logError(error as Error, { action: "getCombinedFiles" });
    return [];
  }
}

/**
 * Send all COMBINED.csv files through Bluetooth
 */
export function sendAllCSVFiles(
  onProgress?: (progress: number, status: string) => void
): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      if (bluetoothState.isTransmitting) {
        console.log("Already transmitting, please wait");
        resolve(false);
        return;
      }

      if (!bluetoothState.isConnected) {
        console.log("Bluetooth not connected");
        resolve(false);
        return;
      }

      const files = getCombinedFiles();
      if (files.length === 0) {
        console.log("No CSV files found to transmit");
        resolve(false);
        return;
      }

      bluetoothState.isTransmitting = true;
      bluetoothState.currentFileIndex = 0;
      bluetoothState.totalFiles = files.length;
      bluetoothState.onProgress = onProgress;

      console.log(`Starting transmission of ${files.length} files`);

      // Send transmission start signal
      sendBluetoothData(
        JSON.stringify({
          type: "TRANSMISSION_START",
          totalFiles: files.length,
          timestamp: Date.now(),
        })
      );

      // Start sending files - pass all files, not just the first one
      sendNextFile(files, resolve);
    } catch (error) {
      logError(error as Error, { action: "sendAllCSVFiles" });
      bluetoothState.isTransmitting = false;
      resolve(false);
    }
  });
}

/**
 * Send the next file in the queue
 */
function sendNextFile(
  files: string[],
  resolve: (value: boolean) => void
): void {
  if (bluetoothState.currentFileIndex >= files.length) {
    // All files sent
    sendBluetoothData(
      JSON.stringify({
        type: "TRANSMISSION_COMPLETE",
        timestamp: Date.now(),
      })
    );

    bluetoothState.isTransmitting = false;
    console.log("All files transmitted successfully");

    if (bluetoothState.onProgress) {
      bluetoothState.onProgress(100, "Transmission complete");
    }

    resolve(true);
    return;
  }

  const filename = files[bluetoothState.currentFileIndex];
  console.log(
    `Sending file ${bluetoothState.currentFileIndex + 1}/${files.length}: ${filename}`
  );

  if (bluetoothState.onProgress) {
    const progress = (bluetoothState.currentFileIndex / files.length) * 100;
    bluetoothState.onProgress(progress, `Sending ${filename}`);
  }

  sendFile(filename, () => {
    bluetoothState.currentFileIndex++;
    // Small delay between files to prevent overwhelming the receiver
    setTimeout(() => sendNextFile(files, resolve), 100);
  });
}

/**
 * Send a single file through Bluetooth in chunks
 */
function sendFile(filename: string, onComplete: () => void): void {
  try {
    const fileContent = Storage.read(filename);
    if (!fileContent) {
      console.log(`Could not read file: ${filename}`);
      onComplete();
      return;
    }

    // Calculate chunks first
    const totalChunks = Math.ceil(
      fileContent.length / bluetoothState.chunkSize
    );
    bluetoothState.totalChunks = totalChunks;
    bluetoothState.currentChunk = 0;

    // Send file start metadata with enhanced information
    const fileInfo = {
      type: "FILE_START",
      filename: filename,
      size: fileContent.length,
      totalChunks: totalChunks,
      chunkSize: bluetoothState.chunkSize,
      timestamp: Date.now(),
      fileIndex: bluetoothState.currentFileIndex + 1,
      totalFiles: bluetoothState.totalFiles,
    };

    sendBluetoothData(JSON.stringify(fileInfo));

    console.log(
      `File ${filename}: ${fileContent.length} bytes, ${totalChunks} chunks`
    );

    // Send chunks
    sendNextChunk(fileContent, filename, onComplete);
  } catch (error) {
    logError(error as Error, { action: "sendFile", filename });
    onComplete();
  }
}

/**
 * Send the next chunk of the current file
 */
function sendNextChunk(
  content: string,
  filename: string,
  onComplete: () => void
): void {
  if (bluetoothState.currentChunk >= bluetoothState.totalChunks) {
    // File transmission complete - send enhanced completion message
    const completionInfo = {
      type: "FILE_COMPLETE",
      filename: filename,
      totalChunks: bluetoothState.totalChunks,
      totalSize: content.length,
      fileIndex: bluetoothState.currentFileIndex + 1,
      totalFiles: bluetoothState.totalFiles,
      timestamp: Date.now(),
    };

    sendBluetoothData(JSON.stringify(completionInfo));

    console.log(
      `File ${filename} transmitted successfully (${bluetoothState.totalChunks} chunks, ${content.length} bytes)`
    );
    onComplete();
    return;
  }

  const start = bluetoothState.currentChunk * bluetoothState.chunkSize;
  const end = Math.min(start + bluetoothState.chunkSize, content.length);
  const chunk = content.slice(start, end);

  const chunkData = {
    type: "FILE_CHUNK",
    filename: filename,
    chunkIndex: bluetoothState.currentChunk,
    totalChunks: bluetoothState.totalChunks,
    chunkSize: chunk.length,
    expectedSize: bluetoothState.chunkSize,
    data: chunk,
    timestamp: Date.now(),
  };

  sendBluetoothData(JSON.stringify(chunkData));

  console.log(
    `Sent chunk ${bluetoothState.currentChunk + 1}/${bluetoothState.totalChunks} for ${filename} (${chunk.length} bytes)`
  );

  bluetoothState.currentChunk++;

  // Small delay between chunks to ensure reliable transmission
  setTimeout(() => sendNextChunk(content, filename, onComplete), 50);
}

/**
 * Handle incoming Bluetooth data (for model reception)
 * This function should be called when data is received via Bluetooth
 */
export function handleIncomingData(data: string): void {
  try {
    // Try to parse as JSON
    const message = JSON.parse(data);

    switch (message.type) {
      case "MODEL_START":
        console.log("Starting model reception");
        bluetoothState.receivingModel = true;
        bluetoothState.modelBuffer = "";

        sendBluetoothData(
          JSON.stringify({
            type: "MODEL_ACK",
            message: "Ready to receive model",
          })
        );
        break;

      case "MODEL_CHUNK":
        if (bluetoothState.receivingModel) {
          bluetoothState.modelBuffer += message.data;
          console.log(
            `Received model chunk ${message.chunkIndex + 1}/${message.totalChunks}`
          );

          // Send acknowledgment
          sendBluetoothData(
            JSON.stringify({
              type: "MODEL_CHUNK_ACK",
              chunkIndex: message.chunkIndex,
            })
          );
        }
        break;

      case "MODEL_COMPLETE":
        if (bluetoothState.receivingModel) {
          console.log("Model reception complete");
          bluetoothState.receivingModel = false;

          // Process the received model
          processReceivedModel(bluetoothState.modelBuffer);

          sendBluetoothData(
            JSON.stringify({
              type: "MODEL_COMPLETE_ACK",
              message: "Model received and saved",
            })
          );
        }
        break;

      default:
        console.log("Unknown message type:", message.type);
    }
  } catch (error) {
    // Not JSON, might be raw data
    console.log("Received non-JSON data:", data.substring(0, 50));
  }
}

/**
 * Process and save the received model
 */
function processReceivedModel(modelData: string): void {
  try {
    const model: ModelData = JSON.parse(modelData);

    // Validate model structure
    if (!model.coefficients || !Array.isArray(model.coefficients)) {
      throw new Error("Invalid model format: missing or invalid coefficients");
    }

    if (typeof model.intercept !== "number") {
      throw new Error("Invalid model format: missing or invalid intercept");
    }

    // Save the model to storage
    const modelFilename = `trained_model_${Date.now()}.json`;
    Storage.writeJSON(modelFilename, model);

    // Also save as the current active model
    Storage.writeJSON("active_model.json", model);

    console.log("Model saved successfully:", modelFilename);
    console.log("Model details:", {
      coefficients: model.coefficients.length,
      features: model.features?.length || 0,
      modelType: model.modelType,
      timestamp: new Date(model.timestamp).toISOString(),
    });
  } catch (error) {
    logError(error as Error, { action: "processReceivedModel" });
  }
}

/**
 * Get the currently active model for inference
 */
export function getActiveModel(): ModelData | null {
  try {
    const model = Storage.readJSON("active_model.json");
    return (model as ModelData) || null;
  } catch (error) {
    console.log("No active model found");
    return null;
  }
}

/**
 * Perform inference using the active model
 */
export function performInference(features: number[]): number | null {
  try {
    const model = getActiveModel();
    if (!model) {
      console.log("No active model available for inference");
      return null;
    }

    if (features.length !== model.coefficients.length) {
      console.log(
        `Feature count mismatch: expected ${model.coefficients.length}, got ${features.length}`
      );
      return null;
    }

    // Linear regression: y = intercept + sum(coefficients * features)
    let prediction = model.intercept;
    for (let i = 0; i < features.length; i++) {
      prediction += model.coefficients[i] * features[i];
    }

    console.log("Inference result:", prediction);
    return prediction;
  } catch (error) {
    logError(error as Error, { action: "performInference" });
    return null;
  }
}

/**
 * Request a new model from the connected device
 */
export function requestNewModel(): void {
  console.log("Requesting new model from connected device");

  sendBluetoothData(
    JSON.stringify({
      type: "MODEL_REQUEST",
      timestamp: Date.now(),
      message: "Please send updated model",
    })
  );
}

/**
 * Get transmission status
 */
export function getTransmissionStatus(): {
  isTransmitting: boolean;
  progress: number;
  status: string;
  isConnected: boolean;
} {
  const progress =
    bluetoothState.totalFiles > 0
      ? (bluetoothState.currentFileIndex / bluetoothState.totalFiles) * 100
      : 0;

  return {
    isTransmitting: bluetoothState.isTransmitting,
    progress: Math.round(progress),
    status: bluetoothState.isTransmitting
      ? `Sending file ${bluetoothState.currentFileIndex + 1}/${bluetoothState.totalFiles}`
      : "Idle",
    isConnected: bluetoothState.isConnected,
  };
}

/**
 * Cancel ongoing transmission
 */
export function cancelTransmission(): void {
  if (bluetoothState.isTransmitting) {
    bluetoothState.isTransmitting = false;

    sendBluetoothData(
      JSON.stringify({
        type: "TRANSMISSION_CANCELLED",
        timestamp: Date.now(),
      })
    );

    console.log("Transmission cancelled");
  }
}

/**
 * Extract features from current sensor data for inference
 */
export function extractFeatures(sensorData: any): number[] {
  try {
    // Extract relevant features for the model
    // This should match the features used during training
    const features = [
      sensorData.HRMheartRate || 0,
      sensorData.HRMconfidence || 0,
      sensorData.pressure || 0,
      sensorData.temperature || 0,
      sensorData.acceleration?.x || 0,
      sensorData.acceleration?.y || 0,
      sensorData.acceleration?.z || 0,
      sensorData.isCharging ? 1 : 0,
      sensorData.isInside ? 1 : 0,
    ];

    return features;
  } catch (error) {
    logError(error as Error, { action: "extractFeatures" });
    return [];
  }
}

/**
 * Check Bluetooth connection status
 */
export function isBluetoothConnected(): boolean {
  return bluetoothState.isConnected;
}
