import type { PDFData, Page, TextBlock, TextRun } from "./types.js";
import { decodeText, escapeLatex, cleanGlobalText, compileLineBlocks } from "./utils.js";
import { isSectionHeader } from "./heuristics.js";

/**
 * Parses and compiles PDFData into a clean flow-based LaTeX resume.
 */
export function compilePDFToLatex(pdfData: PDFData): string {
  if (!pdfData.Pages || pdfData.Pages.length === 0) {
    throw new Error("PDF contains no pages");
  }

  const latexLines: string[] = [
    "\\documentclass[10pt,letterpaper]{article}",
    "\\usepackage[letterpaper,margin=0.5in]{geometry}",
    "\\usepackage[T1]{fontenc}",
    "\\usepackage[utf8]{inputenc}",
    "\\usepackage{charter}",
    "\\usepackage{xcolor}",
    "\\usepackage{hyperref}",
    "\\usepackage{enumitem}",
    "",
    "% Setup hyperref colors",
    "\\hypersetup{",
    "    colorlinks=true,",
    "    linkcolor=blue,",
    "    filecolor=magenta,",
    "    urlcolor=blue,",
    "}",
    "",
    "% Define section header color",
    "\\definecolor{sectioncolor}{HTML}{5B89A8}",
    "",
    "% Custom section command",
    "\\newcommand{\\resumesection}[1]{%",
    "  \\noindent{\\color{sectioncolor}\\bfseries\\large\\MakeUppercase{#1}}%",
    "  \\vspace{2pt}%",
    "  \\hrule%",
    "  \\vspace{5pt}%",
    "}",
    "",
    "% Setup standard itemize configuration",
    "\\setlist[itemize]{leftmargin=12pt, noitemsep, topsep=2pt, parsep=0pt, partopsep=0pt}",
    "\\pagestyle{empty}",
    "",
    "\\begin{document}",
    ""
  ];

  pdfData.Pages.forEach((page) => {
    const TOLERANCE = 0.25;
    const lines: { y: number; blocks: TextBlock[] }[] = [];

    page.Texts.forEach((textBlock) => {
      let foundLine = lines.find((l) => Math.abs(l.y - textBlock.y) < TOLERANCE);
      if (!foundLine) {
        foundLine = { y: textBlock.y, blocks: [] };
        lines.push(foundLine);
      }
      foundLine.blocks.push(textBlock);
    });

    lines.sort((a, b) => a.y - b.y);
    lines.forEach((line) => line.blocks.sort((a, b) => a.x - b.x));

    let headerProcessed = false;
    let currentSection = "";
    let inItemize = false;

    const closeItemize = () => {
      if (inItemize) {
        latexLines.push("\\end{itemize}");
        inItemize = false;
      }
    };

    for (let lIdx = 0; lIdx < lines.length; lIdx++) {
      const line = lines[lIdx]!;
      const blocks = line.blocks;
      const rawLineText = blocks.map((b) => b.R.map((r) => decodeText(r.T)).join("")).join(" ");
      const cleanLineText = cleanGlobalText(rawLineText);
      if (!cleanLineText) continue;

      if (isSectionHeader(cleanLineText)) {
        closeItemize();
        headerProcessed = true;
        currentSection = cleanLineText.toUpperCase();
        latexLines.push(`\\resumesection{${escapeLatex(cleanLineText)}}`);
        continue;
      }

      if (!headerProcessed) {
        if (lIdx === 0) {
          latexLines.push("\\begin{center}", `  {\\Huge\\bfseries ${escapeLatex(cleanLineText)}} \\\\`);
        } else {
          const parts = cleanLineText.split(/[•·|]/).map((p) => p.trim()).filter(Boolean);
          const formattedParts = parts.map((part) => {
            const cleanPart = part.toLowerCase().replace(/\s+/g, "");
            if (part.includes("@")) return `\\href{mailto:${part}}{${escapeLatex(part)}}`;
            if (cleanPart === "linkedin") return `\\href{https://www.linkedin.com}{LinkedIn}`;
            if (cleanPart === "github") return `\\href{https://github.com}{GitHub}`;
            if (part.includes(".in") || part.includes(".com")) return `\\href{https://${part}}{${escapeLatex(part)}}`;
            return escapeLatex(part);
          });
          latexLines.push("  \\vspace{4pt}", `  {\\small ${formattedParts.join(" \\ \\textbullet\\ ")}}`);
        }

        const nextLine = lines[lIdx + 1];
        if (nextLine) {
          const nextRaw = nextLine.blocks.map((b) => b.R.map((r) => decodeText(r.T)).join("")).join(" ");
          if (isSectionHeader(nextRaw)) {
            latexLines.push("\\end{center}");
            headerProcessed = true;
          }
        }
        continue;
      }

      if (currentSection === "SKILLS") {
        const boldBlocks = [];
        let bIdx = 0;
        while (bIdx < blocks.length && blocks[bIdx]!.R.some((r) => r.TS[2] === 1)) {
          boldBlocks.push(blocks[bIdx]!);
          bIdx++;
        }

        if (boldBlocks.length > 0) {
          const categoryText = boldBlocks.map((b) => b.R.map((r) => decodeText(r.T)).join("")).join(" ").trim();
          const cleanCategory = escapeLatex(cleanGlobalText(categoryText));
          const skillsText = compileLineBlocks(blocks.slice(bIdx)).left;
          latexLines.push(`\\noindent\\textbf{${cleanCategory}} ${skillsText}\\par`);
        } else {
          const lineText = compileLineBlocks(blocks).left;
          if (latexLines.length > 0 && latexLines[latexLines.length - 1]!.endsWith("\\par")) {
            const last = latexLines.pop()!;
            latexLines.push(`${last.substring(0, last.length - 4).trim()} ${lineText}\\par`);
          } else {
            latexLines.push(`\\noindent ${lineText}\\par`);
          }
        }
        continue;
      }

      const isBoldLine = blocks[0]?.R.some((r) => r.TS[2] === 1);
      const isItalicLine = blocks[0]?.R.some((r) => r.TS[3] === 1);
      const isBullet = blocks[0]?.R.some((r) => decodeText(r.T).trim() === "•") || blocks[0]?.x === 1.42;

      if (isBullet) {
        if (!inItemize) {
          latexLines.push("\\begin{itemize}");
          inItemize = true;
        }
        const contentBlocks = blocks[0]?.R.map((r) => decodeText(r.T)).join("").trim() === "•" ? blocks.slice(1) : blocks;
        latexLines.push(`  \\item ${compileLineBlocks(contentBlocks).left}`);
        continue;
      }

      if (isBoldLine || isItalicLine) {
        closeItemize();
        const { left, right } = compileLineBlocks(blocks);
        latexLines.push(right ? `\\noindent ${left} \\hfill ${right}\\par` : `\\noindent ${left}\\par`);
        continue;
      }

      if (inItemize) {
        const lastItem = latexLines.pop()!;
        latexLines.push(`${lastItem} ${compileLineBlocks(blocks).left}`);
        continue;
      }

      const { left, right } = compileLineBlocks(blocks);
      latexLines.push(right ? `\\noindent ${left} \\hfill ${right}\\par` : `\\noindent ${left}\\par`);
    }
    closeItemize();
  });

  latexLines.push("", "\\end{document}");
  return latexLines.join("\n");
}
