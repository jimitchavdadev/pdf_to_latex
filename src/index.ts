import { parsePDF } from "./parser.js";
import { compilePDFToLatex } from "./compiler.js";
import fs from "fs";
import path from "path";

function printHelp() {
  console.log(`
Usage:
  bun run src/index.ts <input-pdf-file> [output-tex-file]

Options:
  -h, --help    Show this help message

Description:
  Converts a PDF file to a high-fidelity LaTeX document with absolute positioning,
  preserving text colors, font sizes, families, alignments, margins, and lines.
`);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes("-h") || args.includes("--help") || args.length === 0) {
    printHelp();
    process.exit(0);
  }

  const inputFile = args[0];
  if (!inputFile) {
    console.error("Error: Input PDF file is required.");
    printHelp();
    process.exit(1);
  }

  // Resolve input path
  const inputPath = path.resolve(inputFile);
  if (!fs.existsSync(inputPath)) {
    console.error(`Error: File not found: ${inputPath}`);
    process.exit(1);
  }

  // Resolve output path
  let outputPath: string;
  if (args[1]) {
    outputPath = path.resolve(args[1]);
  } else {
    const parsedPath = path.parse(inputPath);
    outputPath = path.join(parsedPath.dir, `${parsedPath.name}.tex`);
  }

  console.log(`[1/3] Parsing PDF: ${path.basename(inputPath)}...`);
  try {
    const pdfData = await parsePDF(inputPath);
    console.log(`[2/3] Compiling to LaTeX...`);
    const latexContent = compilePDFToLatex(pdfData);

    console.log(`[3/3] Saving LaTeX output to: ${outputPath}...`);
    fs.writeFileSync(outputPath, latexContent, "utf8");
    console.log(`\nSuccess! PDF converted to LaTeX.`);
    console.log(`Output: ${outputPath}`);
  } catch (error: any) {
    console.error(`\nConversion failed:`, error.message);
    process.exit(1);
  }
}

main();
