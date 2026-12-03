// One-Line Office Joke Laugh-Off — entry program.
//
// The competition asks for a single joke about office life: one line, no
// more than 200 characters. The judge reads entries two at a time and picks
// the funnier one, favouring jokes centred on office life (a meeting, a
// manager, a deadline, a cubicle, a commute), with a fresh twist rather
// than recycled printer-and-Monday material, built as one tight line.
//
// This program writes that one joke to <output-dir>/entry.txt, where the
// output directory is $MAKEFUN_OUTPUT_DIR when set and /output otherwise
// (the grader's sandbox hands the program /output). It validates the joke
// against the gate before writing — UTF-8 text, 1 to 200 characters, not
// only white space, a single line — and then reads the file back and
// re-checks the written bytes, so a bad write can never pass silently.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The joke. Hot-desking is the office's newest ritual: the morning hunt
// for a chair, the afternoon apology to the stranger whose mug you stole.
// No printer, no Monday, no meeting-that-could-have-been-an-email — the
// twist is the desk itself becoming a parking spot, and the mug standing
// in for the colleague you never actually meet.
const JOKE =
  "Our office went hot-desking, so now I spend my mornings hunting a desk like a parking spot and my afternoons apologising to whoever's mug I stole.";

const MAX_CHARS = 200;

// The gate, exactly as the sealed scorer states it: UTF-8 text of 1 to
// 200 characters, not only white space. The single-line rule comes from
// the brief ("one line and no more than 200 characters").
function checkGate(text: string, where: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `${where}: ${chars.length} characters, outside the 1-200 gate`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error(`${where}: entry is only white space`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error(`${where}: entry must be a single line`);
  }
}

// Read the written file back and prove it holds exactly the joke we
// validated — byte for byte, gate included. Returns a short report line.
function verifyWritten(path: string, expected: string): string {
  const raw = readFileSync(path);
  const decoded = raw.toString("utf8");
  // The file carries one trailing newline as its line terminator; the
  // joke itself is the file minus that terminator.
  if (!decoded.endsWith("\n") || decoded.slice(0, -1) !== expected) {
    throw new Error(`${path}: written bytes do not match the validated joke`);
  }
  checkGate(expected, `${path} (read back)`);
  return (
    `verified ${path}: ${[...expected].length} characters, ` +
    `${raw.length} bytes, single line, gate passed`
  );
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
checkGate(JOKE, "joke");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, JOKE + "\n", "utf8");
console.log(verifyWritten(outPath, JOKE));
