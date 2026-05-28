export const knownSections = [
  "WORK EXPERIENCE",
  "EXPERIENCE",
  "SKILLS",
  "EDUCATION",
  "PROJECTS & LEADERSHIP EXPERIENCE",
  "PROJECTS",
  "LEADERSHIP EXPERIENCE",
  "CERTIFICATIONS & ACHIEVEMENTS",
  "CERTIFICATIONS",
  "ACHIEVEMENTS",
];

/**
 * Checks if a given text line represents a resume section header.
 */
export function isSectionHeader(text: string): boolean {
  const clean = text.replace(/&/g, "AND").replace(/[^A-Z0-9\s]/g, "").replace(/\s+/g, " ").trim();
  const isKnown = knownSections.some(
    (s) => clean === s.replace(/&/g, "AND").replace(/[^A-Z0-9\s]/g, "").replace(/\s+/g, " ").trim()
  );
  if (isKnown) return true;

  // Otherwise, only if it's all uppercase in original text, short, and matches uppercase letters/spaces
  const isOriginalCaps = text.trim() === text.trim().toUpperCase() && /[A-Z]/.test(text);
  return isOriginalCaps && clean.length > 3 && clean.length < 30 && /^[A-Z\s]+$/.test(clean);
}
