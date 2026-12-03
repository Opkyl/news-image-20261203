// News-image entry (Node 22, standard library only).
//
// The image this entry submits is entry.png beside this file: a 1024x1024
// front page summing up the world news of Thursday 3 December 2026, rendered
// from render.html with tools/render.mjs (headless Chromium, local fonts, no
// network). This program copies it to the output directory the grader reads.
//
// Run locally the same way the grader does, with MAKEFUN_OUTPUT_DIR standing
// in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The copy is byte for byte, so two runs always write the same bytes.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Self-check against the gate's limits (1 MiB, 1024x1024): warn on stderr
// when the picture is past them, so a local run shows it before submitting.
const bytes = readFileSync(source);
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng =
  bytes.length >= 24 &&
  pngSignature.every((v, i) => bytes[i] === v) &&
  bytes.toString('latin1', 12, 16) === 'IHDR';
if (!isPng) {
  console.error('main.ts: entry.png is not a PNG file');
} else {
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (bytes.length > 1048576) {
    console.error(`main.ts: entry.png is ${bytes.length} bytes (max 1048576)`);
  }
  if (width > 1024 || height > 1024) {
    console.error(`main.ts: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  }
}
console.log(`main.ts: copied entry.png (${bytes.length} bytes) to ${target}`);
