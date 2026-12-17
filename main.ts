// Copies the shipped 1024x1024 artwork to the output mount and verifies it.
// Clarity pass: verification reads the copy back from the destination,
// so a truncated write is caught here rather than by the grader.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The artwork ships as a binary asset (entry.png) beside this file; the
// program's job is to place it, byte for byte, where the grader looks.
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(join(here, "entry.png"), dest);

// Verify the gate locally: whole PNG, 1024x1024, at most 1 MiB.
const buf = readFileSync(dest);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!pngMagic.every((b, i) => buf[i] === b)) throw new Error("not a PNG");
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
const bytes = statSync(dest).size;
if (width !== 1024 || height !== 1024) throw new Error(`bad size ${width}x${height}`);
if (bytes > 1048576) throw new Error(`too large: ${bytes} bytes`);
// Dimensions come from the PNG IHDR chunk (bytes 16-23), not the filename.
console.log(`entry.png written: ${width}x${height}, ${bytes} bytes -> ${dest}`);
