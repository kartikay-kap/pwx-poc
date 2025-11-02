// index.js
import { promises as fs } from "fs";
import Papa from "papaparse";

// Configuration
const config = {
  inputFile: "demo-csv.csv", // Default input file name
  outputFile: "demo-output.json", // Default output file name
};

/**
 * Process CSV file and convert to JSON
 * @param {string} inputFilePath - Path to input CSV file
 * @param {string} outputFilePath - Path for output JSON file
 * @returns {Promise<Object>} Processing result
 */
async function processCSVFile(inputFilePath, outputFilePath) {
  try {
    // Read the CSV file
    const fileContent = await fs.readFile(inputFilePath, "utf-8");

    // Parse CSV using Papaparse
    const parseResult = Papa.parse(fileContent, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      trimHeaders: true,
    });

    // Validate and transform the data
    const results = parseResult.data.map((row, index) => {
      // Check for required columns
      if (!row.from || !row.to || !row.status) {
        throw new Error(`Missing required columns (from, to, status) at row ${index + 1}`);
      }

      return {
        from: row.from,
        to: row.to,
        status: row.status,
      };
    });

    // Try to delete existing JSON file if it exists
    try {
      await fs.unlink(outputFilePath);
      console.log("Deleted existing output file");
    } catch (error) {
      // Ignore error if file doesn't exist
      if (error.code !== "ENOENT") {
        console.warn("Warning:", error.message);
      }
    }

    // Add a small delay after deletion
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Write new JSON file with the processed data
    await fs.writeFile(outputFilePath, JSON.stringify(results, null, 2));
    console.log("Created new output file");

    return {
      success: true,
      message: "File processed successfully",
      data: results,
      summary: {
        totalRows: results.length,
        parsedRows: parseResult.data.length,
        errors: parseResult.errors,
      },
    };
  } catch (error) {
    if (error.code === "ENOENT") {
      return {
        success: false,
        message: `File not found: ${error.path}`,
        data: null,
      };
    }
    return {
      success: false,
      message: error.message,
      data: null,
    };
  }
}

// Main execution function
async function main() {
  try {
    // Get file paths from command line arguments or use defaults
    const inputFile = process.argv[2] || config.inputFile;
    const outputFile = process.argv[3] || config.outputFile;

    console.log(`Processing ${inputFile} -> ${outputFile}`);

    const result = await processCSVFile(inputFile, outputFile);

    if (result.success) {
      console.log("✓ Success:", result.message);
      console.log("Summary:");
      console.log("- Total rows:", result.summary.totalRows);
      console.log("- Parsed rows:", result.summary.parsedRows);
      if (result.summary.errors.length > 0) {
        console.log("- Parsing errors:", result.summary.errors.length);
      }
    } else {
      console.error("✗ Error:", result.message);
      process.exit(1);
    }
  } catch (error) {
    console.error("✗ Execution error:", error.message);
    process.exit(1);
  }
}

// Run main function
main();

// Export for use as a module
export { processCSVFile };
