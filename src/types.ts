export interface Metadata {
  PDFFormatVersion: string;
  IsAcroFormPresent: boolean;
  IsXFAPresent: boolean;
  Title?: string;
  Author?: string;
  Subject?: string;
  Keywords?: string;
  Creator?: string;
  Producer?: string;
  CreationDate?: string;
  ModDate?: string;
  Metadata?: Record<string, string>;
}

export interface Line {
  x: number;
  y: number;
  w: number; // thickness
  l: number; // length
  clr?: number;
  oc?: string;
  dsh?: number; // dashed line flag
}

export interface Fill {
  x: number;
  y: number;
  w: number;
  h: number;
  clr?: number;
  oc?: string;
}

export interface TextRun {
  T: string; // URL-encoded text
  S: number; // Style index
  TS: [number, number, number, number]; // [fontFaceId, fontSize, bold, italic]
}

export interface TextBlock {
  x: number;
  y: number;
  w: number;
  clr?: number;
  oc?: string;
  A: "left" | "center" | "right";
  R: TextRun[];
}

export interface Page {
  Width: number;
  Height: number;
  HLines: Line[];
  VLines: Line[];
  Fills: Fill[];
  Texts: TextBlock[];
}

export interface PDFData {
  Transcoder: string;
  Meta: Metadata;
  Pages: Page[];
}
