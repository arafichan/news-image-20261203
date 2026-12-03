// Entry for make.fun bounty news-image-20261203, "Sum up 3 December's world news
// in one image", by @arafichan (Node 22, standard library only): its image is the
// entry.png beside this file, and the program copies it to /output/entry.png.
// The image is a one-day news dashboard for Thursday 3 December 2026: 30 verified
// stories in 9 regions, led by Russian drone strikes killing 19+ across Ukraine
// (German embassy damaged in Kyiv), the Senate passing the Epstein files bill
// unanimously, and the Dow's seventh straight gain to 51,257. The gate takes a
// whole PNG or JPEG of at most 1 MiB and 1024 by 1024 pixels, and the judge sees
// exactly the bytes copied. The image itself is deterministic: it was drawn once
// from the 30 headlines and is copied byte-for-byte, so two runs of this program
// write identical entry.png files.
// After copying, the program checks the destination is the same size as the
// source and throws if it is not, so a truncated write fails loudly instead of
// passing silently.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output
// (the program creates the directory when it does not exist yet):
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

// The output directory is created when it does not exist yet, so the program
// also runs with a fresh MAKEFUN_OUTPUT_DIR as well as with the grader's /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const src = new URL('./entry.png', import.meta.url);
const dest = join(outDir, 'entry.png');
copyFileSync(src, dest);
// Verify the copy landed whole: a truncated write must fail loudly, not silently.
// Size alone cannot catch a same-length corruption, so compare sha256 digests too.
const sha256 = (path: string) =>
  createHash('sha256').update(readFileSync(path)).digest('hex');
if (statSync(src).size !== statSync(dest).size) {
  throw new Error(`entry.png copy incomplete: ${statSync(dest).size} of ${statSync(src).size} bytes`);
}
if (sha256(src) !== sha256(dest)) {
  throw new Error('entry.png copy corrupted: sha256 mismatch after copy');
}
// Verify the copied file is really the 1024x1024 PNG the gate expects: check
// the PNG signature and the IHDR width/height, so a corrupt or swapped file
// fails here instead of reaching the judge.
const head = readFileSync(dest).subarray(0, 33);
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
if (!head.subarray(0, 8).equals(pngSignature) || head.toString('ascii', 12, 16) !== 'IHDR') {
  throw new Error('entry.png is not a PNG file');
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}
