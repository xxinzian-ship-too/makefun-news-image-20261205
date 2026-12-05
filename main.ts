// news-image-20261205 entry: the program copies the pre-rendered
// entry.png beside it to the output directory the grader reads.
// entry.png is a front page drawn by render.py
// (~/workspace/makefun/render_news_image.py) from the day's reported
// news: Saturday 5 December 2026. Runs on Node 22 with the standard
// library only; no network, no dependencies.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program validates entry.png against the gate limits BEFORE
// copying anything: a missing file or a gate violation fails loudly
// (a clear message and a non-zero exit) instead of leaving a bad
// image in the output directory behind a success exit code.

import {
  closeSync,
  copyFileSync,
  existsSync,
  fstatSync,
  mkdirSync,
  openSync,
  readSync,
  statSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picture = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Gate limits (RULES.txt): at most 1 MiB, at most 1024 by 1024 pixels,
// a PNG or a JPEG. entry.png is a PNG; read its size from the IHDR.
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

function pngSize(head: Buffer): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (head.length < 24) return null;
  for (let i = 0; i < magic.length; i++) {
    if (head[i] !== magic[i]) return null;
  }
  if (head.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
}

function fail(problems: string[]): never {
  for (const p of problems) console.error(`gate: ${p}`);
  process.exit(1);
}

// Fail fast on a missing picture instead of crashing on the copy
// with an uncaught exception and a raw stack trace.
if (!existsSync(picture)) {
  fail([`entry.png is missing (${picture})`]);
}

const fd = openSync(picture, "r");
let bytes = 0;
let size: { width: number; height: number } | null = null;
try {
  bytes = fstatSync(fd).size;
  const head = Buffer.alloc(Math.min(bytes, 64));
  readSync(fd, head, 0, head.length, 0);
  size = pngSize(head);
} finally {
  closeSync(fd);
}

// Validate BEFORE copying, so a gate violation never leaves a bad
// image in the output directory.
const problems: string[] = [];
if (bytes > MAX_BYTES) {
  problems.push(`entry.png is ${bytes} bytes (max ${MAX_BYTES})`);
}
if (size === null) {
  problems.push("entry.png is not a PNG (its first bytes are no PNG header)");
} else if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
  problems.push(
    `entry.png is ${size.width}x${size.height} px (max ${MAX_SIDE}x${MAX_SIDE})`,
  );
}
if (problems.length > 0) fail(problems);

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
copyFileSync(picture, target);

// Confirm the copy landed intact before reporting success.
if (statSync(target).size !== bytes) {
  fail([
    `copied entry.png is ${statSync(target).size} bytes, expected ${bytes}`,
  ]);
}

console.log(
  `copied entry.png (${bytes} bytes, ${size!.width}x${size!.height} px) to ${outDir}`,
);
