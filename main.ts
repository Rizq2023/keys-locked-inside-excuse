// The keys speak for themselves: one sentence, from inside the house.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const entry =
  "You priced a $189 smart lock on Tuesday, so we locked ourselves in before you could replace us with a fingerprint.";

function validate(value: string): void {
  if (value.length < 1 || value.length > 280) {
    throw new Error(`Entry must be 1-280 characters, got ${value.length}`);
  }
  if (value.trim() !== value) {
    throw new Error("Entry must not have leading or trailing whitespace");
  }
  if (value.includes("\n") || value.includes("\r")) {
    throw new Error("Entry must be a single line");
  }
}

function main(): void {
  validate(entry);

  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const outputDir =
    process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || scriptDir;
  mkdirSync(outputDir, { recursive: true });

  const target = join(outputDir, "entry.txt");
  writeFileSync(target, entry, "utf8");

  // Read-back verification: what landed on disk must match the entry exactly.
  const written = readFileSync(target, "utf8");
  if (written !== entry) {
    throw new Error(
      `entry.txt does not match the entry (${written.length} chars on disk, ${entry.length} expected)`,
    );
  }
  validate(written);

  console.log(entry);
}

main();
