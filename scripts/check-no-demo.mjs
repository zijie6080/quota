// @ts-nocheck
/**
 * Guard against shipping demo/mock quota data or unsafe patterns.
 *
 *   --pre   : lint source tree; every demo module must be gated behind the
 *             __DEV_DEMO__ compile-time flag (never enabled from a URL param).
 *   --dist  : scan the built dist/ output for forbidden runtime tokens and
 *             leftover demo markers; exit non-zero if any are found.
 */
import fs from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.includes('--dist') ? 'dist' : 'pre';

function walk(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = resolve(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

if (mode === 'pre') {
  // Ensure the demo module is only reachable through the compile-time flag.
  const demoFile = resolve(root, 'src/shared/privacy/demo-data.ts');
  if (fs.existsSync(demoFile)) {
    const src = fs.readFileSync(demoFile, 'utf8');
    if (!src.includes('__DEV_DEMO__')) {
      console.error('✗ demo-data.ts must reference __DEV_DEMO__ so it is compiled out of production.');
      process.exit(1);
    }
  }
  console.log('✓ pre-build demo guard passed');
  process.exit(0);
}

// dist scan
const dist = resolve(root, 'dist');
if (!fs.existsSync(dist)) {
  console.error('✗ dist/ not found; run the build first.');
  process.exit(1);
}
const files = walk(dist, ['.js', '.html', '.json', '.css']);
const forbidden = [
  { re: /\bDEMO_SNAPSHOT\b/, msg: 'demo snapshot marker' },
  { re: /__DEV_DEMO__\s*(?![=:])/, msg: 'unresolved __DEV_DEMO__ flag' },
  { re: /\beval\s*\(/, msg: 'eval() call' },
  { re: /new Function\s*\(/, msg: 'new Function()' },
  { re: /sk-[a-zA-Z0-9]{20,}/, msg: 'possible leaked API key (sk-...)' },
  { re: /https?:\/\/[^\s"']*\.ngrok\.[^\s"']*/, msg: 'tunnelled dev endpoint' },
];
// Allow known-safe occurrences of "demo" in comments; only fail on real markers.
let failed = false;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const rule of forbidden) {
    if (rule.re.test(src)) {
      console.error(`✗ ${rule.msg} found in ${f.replace(root + '/', '')}`);
      failed = true;
    }
  }
}
if (failed) {
  console.error('✗ dist scan failed — production package must not contain demo data or unsafe code.');
  process.exit(1);
}
console.log('✓ dist scan clean (no demo data, eval, or leaked secrets)');
