// news-image-20261205 entry: the program copies the pre-rendered
// entry.png beside it to the output directory the grader reads.
// entry.png is a front page drawn by render.py
// (~/workspace/makefun/render_news_image.py) from the day's reported
// news: Saturday 5 December 2026. Runs on Node 22 with the standard
// library only; no network, no dependencies.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program also prints any gate limit entry.png breaks, so a local
// run shows it before submitting.

import {
  closeSync,
  copyFileSync,
  fstatSync,
  mkdirSync,
  openSync,
  readSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picture = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(picture, join(outDir, "entry.png"));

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

const fd = openSync(picture, "r");
try {
  const bytes = fstatSync(fd).size;
  const head = Buffer.alloc(Math.min(bytes, 64));
  readSync(fd, head, 0, head.length, 0);
  const problems: string[] = [];
  if (bytes > MAX_BYTES) {
    problems.push(`entry.png is ${bytes} bytes (max ${MAX_BYTES})`);
  }
  const size = pngSize(head);
  if (size === null) {
    problems.push("entry.png is not a PNG (its first bytes are no PNG header)");
  } else if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
    problems.push(
      `entry.png is ${size.width}x${size.height} px (max ${MAX_SIDE}x${MAX_SIDE})`,
    );
  }
  if (problems.length > 0) {
    for (const p of problems) console.error(`gate: ${p}`);
  } else {
    console.log(
      `copied entry.png (${bytes} bytes, ${size!.width}x${size!.height} px) to ${outDir}`,
    );
  }
} finally {
  closeSync(fd);
}
