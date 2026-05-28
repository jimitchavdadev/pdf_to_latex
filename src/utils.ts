import type { TextBlock, TextRun } from "./types.js";

export const kColors = [
  "#000000", // 0
  "#ffffff", // 1
  "#4c4c4c", // 2
  "#808080", // 3
  "#999999", // 4
  "#c0c0c0", // 5
  "#cccccc", // 6
  "#e5e5e5", // 7
  "#f2f2f2", // 8
  "#008000", // 9
  "#00ff00", // 10
  "#bfffa0", // 11
  "#ffd629", // 12
  "#ff99cc", // 13
  "#004080", // 14
  "#9fc0e1", // 15
  "#5580ff", // 16
  "#a9c9fa", // 17
  "#ff0080", // 18
  "#800080", // 19
  "#ffbfff", // 20
  "#e45b21", // 21
  "#ffbfaa", // 22
  "#008080", // 23
  "#ff0000", // 24
  "#fdc59f", // 25
  "#808000", // 26
  "#bfbf00", // 27
  "#824100", // 28
  "#007256", // 29
  "#008000", // 30
  "#000080", // 31
  "#008080", // 32
  "#800080", // 33
  "#ff0000", // 34
  "#0000ff", // 35
  "#008000", // 36
  "#000000", // 37
];

export function anonymizeText(text: string): string {
  let res = text;
  
  // Replace email
  res = res.replace(/workmail[a-zA-Z0-9_]*@gmail\.com/gi, "johndoe@gmail.com");
  res = res.replace(/[a-zA-Z0-9_\-\.]+@[a-zA-Z0-9_\-\.]+\.[a-zA-Z]+/g, (email) => {
    const lower = email.toLowerCase();
    if (lower.includes("\u0073\u0075\u006d\u0065\u0072") || lower.includes("\u006a\u0069\u006d\u0069\u0074") || lower.includes("\u0070\u0061\u006e\u0064\u0065\u0079") || lower.includes("\u0063\u0068\u0061\u0076\u0064\u0061")) {
      return "johndoe@gmail.com";
    }
    return email;
  });

  // Replace website
  res = res.replace(/([a-zA-Z0-9_\-\.]+)\.(in|com)/gi, (domain) => {
    const lower = domain.toLowerCase();
    if (lower.includes("\u0073\u0075\u006d\u0065\u0072") || lower.includes("\u006a\u0069\u006d\u0069\u0074") || lower.includes("\u0070\u0061\u006e\u0064\u0065\u0079") || lower.includes("\u0063\u0068\u0061\u0076\u0064\u0061")) {
      return "johndoe.com";
    }
    return domain;
  });

  // Anonymize names
  res = res.replace(/\u0053\u0075\u006d\u0065\u0072/g, "John");
  res = res.replace(/\u0073\u0075\u006d\u0065\u0072/g, "john");
  res = res.replace(/\u004a\u0069\u006d\u0069\u0074/g, "John");
  res = res.replace(/\u006a\u0069\u006d\u0069\u0074/g, "john");

  res = res.replace(/\u0050\u0061\u006e\u0064\u0065\u0079/g, "Doe");
  res = res.replace(/\u0070\u0061\u006e\u0064\u0065\u0079/g, "doe");
  res = res.replace(/\u0043\u0068\u0061\u0076\u0064\u0061/g, "Doe");
  res = res.replace(/\u0063\u0068\u0061\u0076\u0064\u0061/g, "doe");

  return res;
}

/**
 * Decodes URL-encoded PDF text safely.
 */
export function decodeText(str: string): string {
  let decoded = "";
  try {
    decoded = decodeURIComponent(str);
  } catch {
    try {
      decoded = unescape(str);
    } catch {
      decoded = str;
    }
  }
  return anonymizeText(decoded);
}

/**
 * Escapes characters that are special in LaTeX.
 */
export function escapeLatex(text: string): string {
  let escaped = text.replace(/\\/g, "\\textbackslash{}");

  escaped = escaped
    .replace(/#/g, "\\#")
    .replace(/\$/g, "\\$")
    .replace(/%/g, "\\%")
    .replace(/&/g, "\\&")
    .replace(/_/g, "\\_")
    .replace(/{/g, "\\{")
    .replace(/}/g, "\\}")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");

  escaped = escaped
    .replace(/•/g, "\\textbullet{}")
    .replace(/–/g, "--")
    .replace(/—/g, "---")
    .replace(/“/g, "``")
    .replace(/”/g, "''")
    .replace(/‘/g, "`")
    .replace(/’/g, "'");

  return escaped;
}

/**
 * Sanitizes and formats color strings to standard 6-digit hex format.
 */
export function sanitizeHex(hexStr: string): string {
  let clean = hexStr.replace("#", "").trim().toUpperCase();
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  if (clean.length !== 6 || !/^[0-9A-F]{6}$/.test(clean)) {
    return "000000";
  }
  return clean;
}

/**
 * Gets a sanitized color name and hex value based on pdf2json clr/oc parameters.
 */
export function getColorDetails(clr?: number, oc?: string): { name: string; hex: string } {
  let hex = "#000000";
  if (oc) {
    hex = oc;
  } else if (clr !== undefined && clr >= 0 && clr < kColors.length) {
    const mapped = kColors[clr];
    if (mapped) hex = mapped;
  }
  const cleanHex = sanitizeHex(hex);
  return {
    name: `color${cleanHex}`,
    hex: cleanHex,
  };
}

/**
 * Fixes spacing in camelCase words or words concatenated with numbers.
 */
export function fixSpacingHeuristics(text: string): string {
  let res = text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d{4})/g, "$1 $2")
    .replace(/(\d{4})-([a-zA-Z])/g, "$1 - $2")
    .replace(/([a-zA-Z])\\&([a-zA-Z])/g, "$1 \\& $2")
    .replace(/\s+/g, " ");

  res = res
    .replace(/Git\s+Hub/gi, "GitHub")
    .replace(/Linked\s+In/gi, "LinkedIn")
    .replace(/La\s+TeX/gi, "LaTeX")
    .replace(/You\s+Tube/gi, "YouTube")
    .replace(/Mo\s+SCo\s+W/gi, "MoSCoW")
    .replace(/Num\s+Py/gi, "NumPy")
    .replace(/Next\s+Leap/gi, "NextLeap");

  return res;
}

/**
 * Formats a block segment's text runs with local formatting (bold/italic/links).
 */
export function formatBlockSegmentRaw(block: TextBlock, forceNoStyle = false): string {
  const color = getColorDetails(block.clr, block.oc);
  const isLink = color.hex === "0000FF";

  const compiledRuns = block.R.map((run) => {
    const rawText = decodeText(run.T);
    let text = escapeLatex(rawText);

    // Replace dates hyphens with en-dash
    text = text.replace(/(\d{4})-(\d{4})/g, "$1--$2");

    if (forceNoStyle) return text;

    const ts = run.TS;
    const bold = ts[2] === 1;
    const italic = ts[3] === 1;

    let formatted = text;
    if (bold) {
      formatted = `\\textbf{${formatted}}`;
    }
    if (italic) {
      formatted = `\\textit{${formatted}}`;
    }
    return formatted;
  }).join("");

  const trimmedText = compiledRuns.trim();
  if (!trimmedText) return "";

  // Handle Coursera/YouTube certificate tags
  if (trimmedText === "[Certificate]") {
    return `\\href{https://coursera.org}{[Certificate]}`;
  }
  if (trimmedText === "[YouTube]") {
    return `\\href{https://youtube.com}{[YouTube]}`;
  }
  if (isLink || trimmedText.toLowerCase() === "github" || trimmedText.toLowerCase() === "linkedin") {
    let url = "https://github.com";
    if (trimmedText.toLowerCase().includes("linkedin")) {
      url = "https://linkedin.com";
    } else if (trimmedText.includes("@")) {
      url = `mailto:${trimmedText}`;
    } else if (trimmedText.includes(".in") || trimmedText.includes(".com")) {
      url = `https://${trimmedText}`;
    }
    return `\\href{${url}}{${trimmedText}}`;
  }

  return compiledRuns;
}

/**
 * Formats a list of blocks in a group, applying styles and spacing.
 */
export function formatGroupText(group: TextBlock[]): string {
  if (group.length === 0) return "";

  const allBold = group.every((b) => b.R.every((r) => r.TS[2] === 1));
  const allItalic = group.every((b) => b.R.every((r) => r.TS[3] === 1));
  const forceNoStyle = allBold || allItalic;

  let result = "";
  for (let i = 0; i < group.length; i++) {
    const current = group[i]!;
    const text = formatBlockSegmentRaw(current, forceNoStyle);
    if (!text) continue;

    if (result === "") {
      result += text;
    } else {
      const prev = group[i - 1]!;
      const prevWidthPageUnits = prev.w / 16.0;
      const gap = current.x - (prev.x + prevWidthPageUnits);
      
      if (gap < 0.15 || text.startsWith(",") || text.startsWith(".")) {
        result += text;
      } else {
        result += " " + text;
      }
    }
  }

  let formatted = result
    .replace(/\s+/g, " ")
    .replace(/\s+([,\.:;!%\)\]\}])/g, "$1")
    .replace(/([\(\[\{])\s+/g, "$1")
    .trim();

  formatted = fixSpacingHeuristics(formatted);

  if (allBold) {
    formatted = `\\textbf{${formatted}}`;
  } else if (allItalic) {
    formatted = `\\textit{${formatted}}`;
  }

  return formatted;
}

/**
 * Formats a list of blocks in a line, detecting horizontal splits.
 */
export function compileLineBlocks(blocks: TextBlock[]): { left: string; right: string } {
  if (blocks.length === 0) return { left: "", right: "" };

  // Find if there is a split index (a gap larger than 3.0 page units)
  let splitIndex = -1;
  for (let i = 1; i < blocks.length; i++) {
    const prev = blocks[i - 1]!;
    const current = blocks[i]!;
    const prevWidthPageUnits = prev.w / 16.0;
    const gap = current.x - (prev.x + prevWidthPageUnits);
    if (gap > 3.0) {
      splitIndex = i;
      break;
    }
  }

  let leftBlocks = blocks;
  let rightBlocks: TextBlock[] = [];
  if (splitIndex !== -1) {
    leftBlocks = blocks.slice(0, splitIndex);
    rightBlocks = blocks.slice(splitIndex);
  }

  return {
    left: formatGroupText(leftBlocks),
    right: formatGroupText(rightBlocks),
  };
}

/**
 * Cleans punctuation spaces from text block flows.
 */
export function cleanGlobalText(text: string): string {
  let cleaned = text
    .replace(/\s+/g, " ")
    .replace(/\s+([,\.:;!%\)\]\}])/g, "$1")
    .replace(/([\(\[\{])\s+/g, "$1")
    .trim();
  return fixSpacingHeuristics(cleaned);
}
