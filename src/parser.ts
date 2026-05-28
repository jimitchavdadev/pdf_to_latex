import PDFParser from "pdf2json";
import type { PDFData } from "./types.js";

/**
 * Parses a PDF file using pdf2json and returns the structured JSON representation.
 * @param pdfFilePath Path to the PDF file.
 * @returns A promise resolving to PDFData.
 */
export function parsePDF(pdfFilePath: string): Promise<PDFData> {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", (errData) => {
      reject(new Error(errData.parserError || "Failed to parse PDF"));
    });

    pdfParser.on("pdfParser_dataReady", (pdfData) => {
      if (!pdfData) {
        reject(new Error("No parsed data returned from PDF"));
      } else {
        resolve(pdfData as unknown as PDFData);
      }
    });

    pdfParser.loadPDF(pdfFilePath);
  });
}
