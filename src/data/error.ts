export function logMemoryUsage(): void {
	const memory = process.memory();

	// Log memory details to the console
	console.log("Memory Usage:");
	console.log(`Total: ${memory.total} bytes`);
	console.log(`Free: ${memory.free} bytes`);
	console.log(`Usage: ${memory.usage} bytes`);
}