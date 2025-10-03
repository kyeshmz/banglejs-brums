// Lists and deletes all .csv files and non-essential .json files on Bangle.js
function deleteCsvAndJsonFiles() {
	// Get the list of files on the device
	var files = require("Storage").list();

	// Filter and list the .csv files
	var csvFiles = files.filter(function (file) {
		return file.endsWith(".csv");
	});

	// Filter and list the .json files excluding mood_log.json
	var jsonFiles = files.filter(function (file) {
		return (
			file.endsWith(".json") &&
			// Exclude mood_log.json
			file !== "mood_log.json" &&
			// Include quiz_state.json
			(file === "quiz_state.json" ||
				// Include files that only contain numbers (and .json)
				/^\d+\.json$/.test(file)) &&
			(file === "error_log.json" ||
				// Include files that only contain numbers (and .json)
				/^\d+\.json$/.test(file))
		);
	});

	if (csvFiles.length === 0 && jsonFiles.length === 0) {
		console.log("No .csv or unwanted .json files found.");
		return;
	}

	console.log("Found the following .csv files:");
	csvFiles.forEach(function (file) {
		console.log(file);
	});

	console.log("Found the following .json files to delete:");
	jsonFiles.forEach(function (file) {
		console.log(file);
	});

	// Confirm deletion
	E.showPrompt("Delete all listed files?", { title: "Warning!" }).then(
		function (ok) {
			if (ok) {
				csvFiles.concat(jsonFiles).forEach(function (file) {
					require("Storage").erase(file);
					console.log("Deleted: " + file);
				});
				E.showMessage("Files deleted.", "Done");
			} else {
				E.showMessage("Operation canceled.", "Canceled");
			}
		}
	);
}

// Execute the file cleanup
deleteCsvAndJsonFiles();
