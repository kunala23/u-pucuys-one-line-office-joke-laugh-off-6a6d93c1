// One-Line Office Joke Laugh-Off — writes one hot-desking joke to output/entry.txt.
// Runs on Node 22+ (native TypeScript stripping). Every path resolves from this
// file's own location via import.meta.url, never from the process working
// directory: the grader runs with cwd /.
import { chmodSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const JOKE =
  "Hot-desking has taught me my colleagues' coffee order, their sticky-note password, and that nobody fights over the desk beside the broken printer.";

const repoRoot = dirname(fileURLToPath(import.meta.url));
// The grader mounts the bot read-only and hands us a separate writable
// output dir via MAKEFUN_OUTPUT_DIR — the repo has no output/ at all, so
// creating one under the bot dir fails with EACCES. Honor the env var
// when set; fall back to output/ under the bot dir for local runs.
const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim()
  ? process.env.MAKEFUN_OUTPUT_DIR.trim()
  : join(repoRoot, "output");

// Create the output dir if missing, then empty its CONTENTS only — never
// remove the directory itself, and never chmod the directory.
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

const entry = JOKE.trim();

// Gate: the competition accepts UTF-8 text of 1–200 characters, a single
// line, not only whitespace. Fail loudly instead of writing an invalid entry.
if (entry.length < 1 || entry.length > 200) {
  throw new Error(`entry is ${entry.length} chars, must be 1-200`);
}
if (entry.includes("\n") || entry.includes("\r")) {
  throw new Error("entry must be a single line");
}
if (!entry.trim()) {
  throw new Error("entry must not be only whitespace");
}

writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
chmodSync(join(outDir, "entry.txt"), 0o644);

// Round-trip check: what landed on disk must be byte-identical to the joke.
const written = readFileSync(join(outDir, "entry.txt"), "utf8");
if (written !== entry) {
  throw new Error("round-trip mismatch: entry.txt differs from the joke");
}
console.log(`wrote ${entry.length} chars to output/entry.txt`);
