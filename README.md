# High-Fidelity Flow-Based PDF-to-LaTeX Resume Converter

A modular, TypeScript-based utility designed to compile structured PDF resumes into clean, human-editable, and compile-ready LaTeX document source files. 

Unlike conventional conversion tools that resort to absolute coordinates (e.g., TikZ overlay drawing, which creates rigid, non-editable output), this compiler uses structural heuristics and coordinate-gap analysis to translate raw PDF text blocks into standard, flow-based LaTeX environments (`article`, `itemize`, `center`, and `\hfill` layouts).

---

## Key Features

- **Semantic Flow Output**: Generates native LaTeX rather than hardcoded visual coordinates, allowing text to wrap naturally and compile cleanly under standard LaTeX document class declarations (`pdflatex`).
- **Layout Gap Detection**: Automatically detects horizontal layout structures (e.g., Subheader $\rightarrow$ Location/Date aligned to the right) and maps them using `\hfill` tags.
- **Lists Restoration**: Accurately recognizes bullet points (e.g., `•`) and merges multiline continuation text block runs back into unified `\item` environments.
- **Smart Spacing Restoration**: Heuristically recovers camelCase spacing and hyphenated date formats (mapping to `\textbullet` and `\en-dash`).
- **Special Character Escaping**: Safely escapes LaTeX control characters (`#`, `$`, `&`, `_`, etc.) to prevent compilation errors.
- **Anonymization & Privacy Protection**: Dynamically anonymizes raw names, custom emails, and domains on-the-fly to generic placeholders (e.g., *John Doe*, *johndoe@gmail.com*, *johndoe.com*).
- **Extensible Rules Engine**: Separates style calculations, layout classification, and heuristic matching into clean, independent modules.

---

## File Architecture

```
.
├── index.ts                 # CLI Entry Wrapper
├── package.json             # Runtime Configuration and Dependencies
├── tsconfig.json            # TypeScript Config
├── src/
│   ├── index.ts             # Orchestrator (File I/O & Workflow Control)
│   ├── parser.ts            # Promisified Wrapper for pdf2json parser
│   ├── compiler.ts          # Core Heuristic Compilation engine (under 200 lines)
│   ├── heuristics.ts        # Section header classification and semantic identifiers
│   ├── utils.ts             # Encoding, Escaping, Spacing heuristics & Anonymization
│   └── types.ts             # TypeScript Type Interfaces representing PDF Data structures
```

---

## Getting Started

### Prerequisites

- **Runtime**: [Bun](https://bun.sh/) (or Node.js with TypeScript support)
- **LaTeX Engine**: `pdflatex` (to compile the output `.tex` files)

### Installation

Install runtime dependencies:

```bash
bun install
```

### Usage

Compile any PDF resume file directly from the CLI:

```bash
bun run index.ts <path_to_pdf_file>
```

For example:

```bash
bun run index.ts resume.pdf
```

This will parse the input PDF, run the heuristic compilation engine, and write the output LaTeX source to `resume.tex`.

---

## How It Works Under the Hood

### 1. Coordinate-Based Text Grouping
PDF files do not intrinsically contain "paragraphs" or "lines"; they are streams of absolute coordinate-positioned characters. The parser groups text runs together by vertical coordinate (`y`), using a grouping threshold (`0.25` page units) to reconstruct lines.

### 2. Gap-Based Layout Heuristics
For each reconstructed line, the compiler evaluates the horizontal spacing (`x`) between consecutive blocks:
- Small gaps are merged into unified text runs.
- Gaps larger than `3.0` page units represent horizontal layout splits, which are compiled into `\noindent Left Content \hfill Right Content\par` sequences.

### 3. Bullet Point Re-Aggregation
Standard bullet symbols are captured during grouping. If a bullet is detected, the compiler initiates an `itemize` list. Any subsequent coordinate lines containing standard continuation text (without section-header markings or bullet indicators) are automatically joined back into the active `\item` block.

---

## LaTeX Template Configurations

The output is styled using a standard, professional resume template configuration:
- **Fonts**: Charter font package (`\usepackage{charter}`)
- **Margins**: Narrow margins (`margin=0.5in`) utilizing `geometry`
- **Lists**: Custom spacing setup via `enumitem` for dense, clean resumes:
  ```latex
  \setlist[itemize]{leftmargin=12pt, noitemsep, topsep=2pt, parsep=0pt, partopsep=0pt}
  ```
- **Links**: Clickable hyper-references for email, LinkedIn, and GitHub tags.
