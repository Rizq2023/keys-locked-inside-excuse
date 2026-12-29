// The keys speak for themselves: one sentence, from inside the house.
import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const excuse =
  "You priced a $189 smart lock on Tuesday, so we locked ourselves in before you could replace us with a fingerprint.";

function inspect(value: string): void {
  if (value.trim() !== value) throw new Error("trim the excuse first");
  if (value.includes("\n")) throw new Error("one sentence, one line");
  if (value.length < 1 || value.length > 280) {
    throw new Error(`length gate is 1-280, got ${value.length}`);
  }
  if (value.includes("http")) throw new Error("no links");
  if (/\s{2,}/.test(value)) throw new Error("double spaces read as stalling");
  const sentences = value.split(". ").filter(Boolean);
  if (sentences.length !== 1) throw new Error("exactly one sentence");
  const lower = value.toLowerCase();
  for (const word of ["$189", "smart lock", "tuesday", "locked ourselves in", "fingerprint"]) {
    if (!lower.includes(word)) throw new Error(`key detail missing: ${word}`);
  }
  for (const cliche of ["cat", "dog", "wind", "sorry"]) {
    if (lower.includes(cliche)) throw new Error(`saturated excuse angle: ${cliche}`);
  }
  if (!lower.endsWith("fingerprint.")) {
    throw new Error("the replacement threat must close the sentence");
  }
}

function audit(value: string): void {
  // The excuse must read as the keys' own completed act, not a report.
  const lower = value.toLowerCase();
  if (!lower.startsWith("you priced")) {
    throw new Error("open on the owner's own shopping, the evidence");
  }
  if (!lower.includes("so we locked")) {
    throw new Error("the lock-in must already have happened");
  }
  if (!lower.includes("before you could replace us")) {
    throw new Error("the motive is replacement, stated plainly");
  }
  const words = value.split(/\s+/).filter(Boolean);
  if (words.length < 12 || words.length > 30) {
    throw new Error(`one breath only, got ${words.length} words`);
  }
  if (/[!?]/.test(value)) throw new Error("deadpan: no shouting, no questions");
  if (value.includes("—") || value.includes(";")) {
    throw new Error("no clause scaffolding, the sentence stands alone");
  }
}

function main(): void {
  inspect(excuse);
  audit(excuse);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || process.cwd();
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    // The sandbox may hand us a directory that already exists.
  }
  const target = join(dir, "entry.txt");
  writeFileSync(target, excuse + "\n", "utf8");
  try {
    chmodSync(target, 0o644);
  } catch {
    // Some filesystems refuse chmod; the write already succeeded.
  }
  const echoed = readFileSync(target, "utf8").trim();
  if (echoed !== excuse) throw new Error("the keys changed their story on disk");
  console.log(`excuse delivered (${excuse.length}/280 characters)`);
}

main();
