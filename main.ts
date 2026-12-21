import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LF = 10;

function longestPalindrome(s: Uint8Array, d1: Int32Array, d2: Int32Array): number {
  const n = s.length;
  if (n === 0) return 0;
  let best = 1;
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
    d1[i] = k;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
    const odd = 2 * k - 1;
    if (odd > best) best = odd;
  }
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] === s[i + k]) k++;
    d2[i] = k;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
    const even = 2 * k;
    if (even > best) best = even;
  }
  return best;
}

const names = readdirSync(inputDir);
let d1 = new Int32Array(0);
let d2 = new Int32Array(0);

for (const name of names) {
  if (!name.endsWith('.in')) continue;
  const data = readFileSync(join(inputDir, name));
  const lines: Uint8Array[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === LF) {
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  if (start < data.length) lines.push(data.subarray(start));
  const answers: number[] = [];
  for (const line of lines) {
    const n = line.length;
    if (d1.length < n) {
      d1 = new Int32Array(n);
      d2 = new Int32Array(n);
    }
    answers.push(longestPalindrome(line, d1, d2));
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, `${name.slice(0, -3)}.out`), answers.length === 0 ? '' : `${answers.join('\n')}\n`);
}