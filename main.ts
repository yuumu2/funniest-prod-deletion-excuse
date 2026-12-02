import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE = "I interpreted 'drop everything and go home' as an instruction.";
const MAX_CHARS = 280;

// Treat an empty value the same as unset, so we never write into the CWD by accident.
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const entryPath = join(outputDir, "entry.txt");

mkdirSync(outputDir, { recursive: true });
writeFileSync(entryPath, EXCUSE + "\n", "utf8");

// Returns a reason the content is invalid, or null if it is a single line of 1..MAX_CHARS characters.
function verify(content: string): string | null {
  if (!content.endsWith("\n")) return "missing trailing newline";
  const line = content.slice(0, -1);
  if (/[\r\n]/.test(line)) return "contains more than one line";
  const chars = [...line].length; // Unicode code points, not UTF-16 units
  if (chars < 1 || chars > MAX_CHARS) {
    return `line is ${chars} characters; expected 1 to ${MAX_CHARS}`;
  }
  return null;
}

// Check what actually landed on disk, not the in-memory constant.
const problem = verify(readFileSync(entryPath, "utf8"));
if (problem !== null) {
  console.error(`entry.txt failed verification: ${problem}`);
  process.exit(1);
}
