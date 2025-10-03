const FILE_WRITER_THRESHOLD_BYTES = 1024 * 20; // 20KB
const BATCH_SIZE_BYTES = 1024 * 4; // 4KB batch size for reading/writing

interface FileWriterState {
    segments: Array< {
        fileName: string;
        bytesWritten: number;
    }>;
    bytesInTempStorage: number;
}


/**
 * A class to write to a file in storage.
 * The class uses temporary storage files for buffering data before writing to the final file.
 * The state of the file is stored in `STATE_${uniqueID}.json` file.
 * The temporary data is stored in `STORAGE_${uniqueID}` file.
 * Different segments of the files will be temporarily written as `${uniqueID}_${partNumber}.tmp` files.
 * The class may not function correctly if other files with the same name as
 * state file and temporary storage file are present.
 */
class FileWriter {
    private baseFileName: string;
    private uniqueID: string;
    private thresholdBytes: number = FILE_WRITER_THRESHOLD_BYTES;
    private tempStorageName: string;
    private stateFileName: string;
    private currentPartNumber: number;
    private segments: Array< {
        fileName: string;
        bytesWritten: number;
    }>;
    private bytesInTempStorage: number;

    private isSaved: boolean = false;

    /**
     * @param baseFileName - The base file name to write to
     * @param uniqueID - The unique ID of the file so that the state file and temporary storage files are unique
     *  . If not provided, the base file name is used, must be of length of at most 20, otherwise truncated to 20.
     */
    constructor (baseFileName: string, uniqueID?: string) {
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
    public write(data: string): void {
        if (this.isSaved) {
            throw new Error("FileWriter is already saved");
        }
        const bytesToWrite = data.length;
        if (this.bytesInTempStorage + bytesToWrite > this.thresholdBytes) {
            this.flush(data);
        } else {
            // append to the temporary storage file
            require("Storage").write(this.tempStorageName, data, this.bytesInTempStorage, this.thresholdBytes);
            this.bytesInTempStorage += bytesToWrite;
            this.writeToState();
        }
    }

    private initialize(): void {
        const state = require("Storage").readJSON(this.stateFileName) as FileWriterState;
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

    private writeToState(): void {
        const state = {
            segments: this.segments,
            bytesInTempStorage: this.bytesInTempStorage,
        } as FileWriterState;
        require("Storage").writeJSON(this.stateFileName, state);
    }

    private flush(additionalData?: string): void {
        const newSegmentFileName = `${this.uniqueID}_${this.currentPartNumber}.tmp`;
        

        // Write the existing data to the segment file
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
            bytesWritten: totalLength,
        });
        
        // Clear the temporary storage
        require("Storage").erase(this.tempStorageName);
        this.currentPartNumber++;
        this.bytesInTempStorage = 0;
        this.writeToState();
    }

    /**
     * Save the file to the storage.
     * @throws Error if the file is already saved
     */
    public save(): void {
        if (this.isSaved) {
            throw new Error("FileWriter is already saved");
        }
        
        // Flush any remaining data in temporary storage
        if (this.bytesInTempStorage > 0) {
            this.flush();
        }
        
        let offset = 0;
        const totalSize = this.segments.reduce((acc, segment) => acc + segment.bytesWritten, 0);

        this.segments.forEach(segment => {
            // Read and write segment in batches to avoid memory issues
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

        // Clearing up the state files
        require("Storage").erase(this.tempStorageName);
        require("Storage").erase(this.stateFileName);
        this.segments.forEach(segment => {
            require("Storage").erase(segment.fileName);
        });

        this.segments = [];
        this.bytesInTempStorage = 0;
        this.isSaved = true;
    }

}


/**
 * A class to read from a file line by line in storage.
 */
class FileReader {
    private baseFileName: string;
    private readOffset: number = 0;


    /**
     * @param baseFileName - The base file name to read from
     */
    constructor (baseFileName: string) {
        this.baseFileName = baseFileName;
    }

    /**
     * Reset the read offset to the beginning of the file.
     */
    public resetReadOffset(): void {
        this.readOffset = 0;
    }

    /**
     * Read a line from the file.
     * @throws Error if the file is not saved
     * @returns the first line starting at the read offset 
     */
    public readLine(): string {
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

}


export { FileWriter, FileReader };