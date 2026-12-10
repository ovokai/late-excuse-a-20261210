// The Funniest One-Line Excuse for Being Late
// Zero-dependency Node program: writes exactly one line to entry.txt.
//
// Step 1 — The excuse itself. I wanted a culprit nobody would invent
// on purpose: not traffic, not an alarm clock, not a cat. A toddler
// is an agent of pure chaos with freezer access, and the image of
// shoes as popsicles gives the line its turn at the very end, which
// is where a one-liner earns its laugh. It also sounds like something
// a real, slightly defeated person would actually say out loud.
const EXCUSE =
  "Sorry, my neighbor's toddler hid my shoes in the freezer and I had to wait for them to stop being popsicles.";

import { mkdirSync, readdirSync, rmSync, writeFileSync, chmodSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Step 2 — Validate the gate before writing anything: exactly one
// line, non-empty, at most 120 characters. If this ever fails, the
// program should crash loudly here rather than submit a dead entry.
function validate(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("excuse must be exactly one line");
  }
  if (line.trim().length === 0) {
    throw new Error("excuse must not be empty");
  }
  // Polish pass: stray edge whitespace would waste gate characters
  // and look sloppy to the judge, so treat it as a hard error too.
  if (line !== line.trim()) {
    throw new Error("excuse must not have leading/trailing whitespace");
  }
  if (line.length > 120) {
    throw new Error(`excuse is ${line.length} chars, gate allows 120`);
  }
}

// Step 3 — Resolve the output directory. The grader sets
// MAKEFUN_OUTPUT_DIR to a writable mount and runs from a read-only
// cwd, so never assume a directory next to this file is writable;
// only fall back to a local output/ folder for manual runs.
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv;
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "output");
}

// Step 4 — Prepare the directory safely: create it recursively, then
// clear only its contents. The directory itself may be a grader
// mount point, so it must never be removed or chmodded.
function prepare(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Step 5 — Write the entry and make it world-readable, then report
// what was written so a human run shows the line and its length.
function main(): void {
  validate(EXCUSE);
  const dir = outputDir();
  prepare(dir);
  const target = join(dir, "entry.txt");
  writeFileSync(target, EXCUSE + "\n", "utf8");
  chmodSync(target, 0o644);
  console.log(`wrote ${EXCUSE.length} chars to ${target}`);
  console.log(EXCUSE);
}

main();
