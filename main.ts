import { readFileSync, writeFileSync, readdirSync } from "node:fs";

// Fastest Bulk IBAN Checksum Validator (make.fun bounty trial entry)
// Reads the single file in /input/<id>.in and writes /output/<id>.out.
// Optional argv paths are only for local testing; scoring runs `node main.ts`.

let inPath = process.argv[2];
let outPath = process.argv[3];
if (!inPath) {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const name = readdirSync(inDir).find((f) => f.endsWith(".in")) || readdirSync(inDir)[0];
  inPath = inDir + "/" + name;
  outPath = outDir + "/" + name.replace(/\.in$/, "") + ".out";
}

const data = readFileSync(inPath);
const n = data.length;

// Output is at most 11 bytes per line ("XX INVALID\n").
let cap = Math.max(1 << 20, n + 64);
let out = Buffer.allocUnsafe(cap);
let op = 0;

const cleaned = new Uint8Array(40);

function emit(c0, c1, valid) {
  if (op + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2);
    out.copy(bigger, 0, 0, op);
    out = bigger;
    cap *= 2;
  }
  out[op++] = c0;
  out[op++] = c1;
  out[op++] = 32; // space
  if (valid) {
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
  } else {
    out[op++] = 73; // I
    out[op++] = 78; // N
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
  }
  out[op++] = 10; // \n
}

let i = 0;
while (i < n) {
  // Collect one line: strip spaces, uppercase ASCII letters.
  let len = 0;
  while (i < n) {
    let b = data[i++];
    if (b === 10) break; // \n ends the line
    if (b === 32) continue; // space
    if (b === 13 && (i >= n || data[i] === 10)) continue; // CR of CRLF
    if (b >= 97 && b <= 122) b -= 32; // a-z -> A-Z
    if (len < 40) cleaned[len] = b;
    len++;
  }

  const c0 = len > 0 ? cleaned[0] : 0;
  const c1 = len > 1 ? cleaned[1] : 0;
  const headIsLetters = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  if (!headIsLetters) {
    emit(88, 88, false); // XX INVALID
    continue;
  }

  let valid = false;
  if (len >= 15 && len <= 34) {
    const d0 = cleaned[2];
    const d1 = cleaned[3];
    if (d0 >= 48 && d0 <= 57 && d1 >= 48 && d1 <= 57) {
      // Single pass: validate charset while computing mod-97 over the
      // rearranged string chars[4..] then chars[0..3].
      let mod = 0;
      valid = true;
      for (let k = 4; k < len + 4; k++) {
        const b = cleaned[k < len ? k : k - len];
        if (b >= 48 && b <= 57) {
          mod = (mod * 10 + (b - 48)) % 97;
        } else if (b >= 65 && b <= 90) {
          mod = (mod * 100 + (b - 55)) % 97; // A=10 .. Z=35
        } else {
          valid = false;
          break;
        }
      }
      if (valid) valid = mod === 1;
    }
  }
  emit(c0, c1, valid);
}

writeFileSync(outPath, out.subarray(0, op));
