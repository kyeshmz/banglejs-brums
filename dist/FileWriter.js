var module = typeof module !== "undefined" ? module : {exports: {}};
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/FileStream.ts
var FileStream_exports = {};
__export(FileStream_exports, {
  FileReader: () => FileReader,
  FileWriter: () => FileWriter
});
module.exports = __toCommonJS(FileStream_exports);
var FILE_WRITER_THRESHOLD_BYTES = 1024 * 20;
var BATCH_SIZE_BYTES = 1024 * 4;
var FileWriter = class {
  /**
   * @param baseFileName - The base file name to write to
   * @param uniqueID - The unique ID of the file so that the state file and temporary storage files are unique
   *  . If not provided, the base file name is used, must be of length of at most 20, otherwise truncated to 20.
   */
  constructor(baseFileName, uniqueID) {
    this.thresholdBytes = FILE_WRITER_THRESHOLD_BYTES;
    this.isSaved = false;
    console.log(`Creating FileWriter for ${baseFileName}`);
    this.baseFileName = baseFileName;
    this.uniqueID = uniqueID || baseFileName;
    if (this.uniqueID.length > 20) {
      this.uniqueID = this.uniqueID.substring(0, 20);
    }
    this.stateFileName = `STATE_${this.uniqueID}.json`;
    this.tempStorageName = `STORAGE_${this.uniqueID}`;
    console.log(`calling initialize`);
    this.initialize();
  }
  /**
   * Write data to the file.
   * @throws Error if the file is already saved
   * @param data - The data to write
   */
  write(data) {
    if (this.isSaved) {
      throw new Error("FileWriter is already saved");
    }
    const bytesToWrite = data.length;
    if (this.bytesInTempStorage + bytesToWrite > this.thresholdBytes) {
      this.flush(data);
    } else {
      require("Storage").write(this.tempStorageName, data, this.bytesInTempStorage, this.thresholdBytes);
      this.bytesInTempStorage += bytesToWrite;
      this.writeToState();
    }
  }
  initialize() {
    const state = require("Storage").readJSON(this.stateFileName);
    if (state) {
      this.segments = state.segments;
      this.currentPartNumber = this.segments.length;
      this.bytesInTempStorage = state.bytesInTempStorage || 0;
    } else {
      this.segments = [];
      this.bytesInTempStorage = 0;
      this.currentPartNumber = 0;
    }
  }
  writeToState() {
    const state = {
      segments: this.segments,
      bytesInTempStorage: this.bytesInTempStorage
    };
    require("Storage").writeJSON(this.stateFileName, state);
  }
  flush(additionalData) {
    const newSegmentFileName = `${this.uniqueID}_${this.currentPartNumber}.tmp`;
    let existingOffset = 0;
    const totalLength = this.bytesInTempStorage + (additionalData ? additionalData.length : 0);
    while (existingOffset < this.bytesInTempStorage) {
      const batchSize = Math.min(BATCH_SIZE_BYTES, this.bytesInTempStorage - existingOffset);
      const batchData = require("Storage").read(this.tempStorageName, existingOffset, batchSize);
      require("Storage").write(newSegmentFileName, batchData, existingOffset, totalLength);
      existingOffset += batchSize;
    }
    if (additionalData) {
      require("Storage").write(newSegmentFileName, additionalData, existingOffset, totalLength);
      existingOffset += additionalData.length;
    }
    this.segments.push({
      fileName: newSegmentFileName,
      bytesWritten: totalLength
    });
    require("Storage").erase(this.tempStorageName);
    this.currentPartNumber++;
    this.bytesInTempStorage = 0;
    this.writeToState();
  }
  /**
   * Save the file to the storage.
   * @throws Error if the file is already saved
   */
  save() {
    if (this.isSaved) {
      throw new Error("FileWriter is already saved");
    }
    if (this.bytesInTempStorage > 0) {
      this.flush();
    }
    let offset = 0;
    const totalSize = this.segments.reduce((acc, segment) => acc + segment.bytesWritten, 0);
    this.segments.forEach((segment) => {
      let segmentOffset = 0;
      while (segmentOffset < segment.bytesWritten) {
        const batchSize = Math.min(BATCH_SIZE_BYTES, segment.bytesWritten - segmentOffset);
        const batchData = require("Storage").read(segment.fileName, segmentOffset, batchSize);
        require("Storage").write(this.baseFileName, batchData, offset, totalSize);
        segmentOffset += batchSize;
        offset += batchSize;
      }
    });
    console.log(`Total size: ${totalSize}`);
    console.log(`Written at file: ${this.baseFileName}`);
    require("Storage").erase(this.tempStorageName);
    require("Storage").erase(this.stateFileName);
    this.segments.forEach((segment) => {
      require("Storage").erase(segment.fileName);
    });
    this.segments = [];
    this.bytesInTempStorage = 0;
    this.isSaved = true;
  }
};
var FileReader = class {
  /**
   * @param baseFileName - The base file name to read from
   */
  constructor(baseFileName) {
    this.readOffset = 0;
    this.baseFileName = baseFileName;
  }
  /**
   * Reset the read offset to the beginning of the file.
   */
  resetReadOffset() {
    this.readOffset = 0;
  }
  /**
   * Read a line from the file.
   * @throws Error if the file is not saved
   * @returns the first line starting at the read offset 
   */
  readLine() {
    let soFar = "";
    while (true) {
      const chunkSize = BATCH_SIZE_BYTES;
      const chunk = require("Storage").read(this.baseFileName, this.readOffset, chunkSize);
      if (!chunk) break;
      if (chunk.includes("\n")) {
        const rest = chunk.split("\n")[0];
        soFar += rest;
        this.readOffset += rest.length + 1;
        break;
      } else {
        soFar += chunk;
        this.readOffset += chunk.length;
      }
    }
    return soFar;
  }
};
