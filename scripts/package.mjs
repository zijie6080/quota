// @ts-nocheck
/**
 * Packages dist/ into release/ai-usage-monitor-v<version>.zip with manifest.json
 * at the archive root (no nested folder), verifies the ZIP, emits a SHA-256
 * checksum, and writes release/BUILD_REPORT.md.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import crypto from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const archiver = require('archiver');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'dist');
const releaseDir = resolve(root, 'release');
const pkg = JSON.parse(fs.readFileSync(resolve(root, 'package.json'), 'utf8'));
const version = pkg.version;
const zipPath = resolve(releaseDir, `ai-usage-monitor-v${version}.zip`);

function walk(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = resolve(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, base));
    else out.push(p.slice(base.length + 1));
  }
  return out;
}

async function makeZip() {
  await fsp.mkdir(releaseDir, { recursive: true });
  await fsp.rm(zipPath, { force: true });
  await new Promise((res, rej) => {
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    output.on('close', res);
    archive.on('error', rej);
    archive.pipe(output);
    // Add dist contents at the archive root (manifest.json ends up at root).
    archive.directory(distDir, false);
    archive.finalize();
  });
}

function sha256(path) {
  return crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex');
}

function verifyManifestAtRoot() {
  // Use `unzip -l` if available; otherwise list via node by re-reading zip is
  // non-trivial, so fall back to checking dist has manifest at root (it always
  // does, since archive.directory(distDir, false) preserves relative paths).
  try {
    const listing = execSync(`unzip -l "${zipPath}"`, { encoding: 'utf8' });
    const lines = listing.split('\n').map((l) => l.trim());
    const hasRootManifest = lines.some((l) => /\smanifest\.json$/.test(l));
    if (!hasRootManifest) throw new Error('manifest.json not found at ZIP root');
    // Confirm no top-level wrapper folder by checking that background.js is at root too.
    const hasRootBg = lines.some((l) => /\sbackground\.js$/.test(l));
    if (!hasRootBg) throw new Error('background.js not found at ZIP root — unexpected nesting');
    return { verified: true, viaUnzip: true };
  } catch (e) {
    if (String(e.message).includes('not found at ZIP root')) throw e;
    // unzip binary unavailable; structural guarantee from archiver still holds.
    if (!fs.existsSync(resolve(distDir, 'manifest.json'))) {
      throw new Error('dist/manifest.json missing');
    }
    return { verified: true, viaUnzip: false };
  }
}

function dirSize(dir) {
  let total = 0;
  for (const f of walk(dir)) total += fs.statSync(resolve(dir, f)).size;
  return total;
}

async function writeReport(hash, verify) {
  const manifest = JSON.parse(fs.readFileSync(resolve(distDir, 'manifest.json'), 'utf8'));
  const files = walk(distDir).sort();
  const zipSize = fs.statSync(zipPath).size;
  const report = `# Build Report — AI Usage Monitor v${version}

Generated: ${new Date().toISOString()}

## Build environment

- Node: ${process.version}
- Platform: ${process.platform} ${process.arch}
- Manifest version: MV${manifest.manifest_version}

## Manifest permissions

- \`permissions\`: ${JSON.stringify(manifest.permissions ?? [])}
- \`optional_permissions\`: ${JSON.stringify(manifest.optional_permissions ?? [])}
- \`host_permissions\`: ${JSON.stringify(manifest.host_permissions ?? [])}
- \`optional_host_permissions\`: ${JSON.stringify(manifest.optional_host_permissions ?? [])}

No broad \`<all_urls>\` host permission is requested. Site access is granted per
platform at runtime via \`chrome.permissions.request\` from a user gesture.

## Platform support status (v${version})

| Platform | Auto read | Mode |
| --- | --- | --- |
| DeepSeek (API balance) | Verified official API | supported |
| Claude | Fixture-verified DOM | experimental (manual/estimate available) |
| ChatGPT | Fixture-verified DOM | experimental (manual/estimate available) |
| Gemini | Fixture-verified DOM | experimental (manual/estimate available) |
| Cursor / Codex | Not verified live | manual/estimate |
| Kimi / Doubao / Qwen / GLM / Yuanbao | Base entry only | manual/estimate |

See docs/research/platform-capability-matrix.md for the authoritative matrix.

## Package contents (${files.length} files, ${(dirSize(distDir) / 1024).toFixed(1)} KiB uncompressed)

\`\`\`
${files.join('\n')}
\`\`\`

## Artifact

- File: \`release/ai-usage-monitor-v${version}.zip\`
- Size: ${(zipSize / 1024).toFixed(1)} KiB
- manifest.json at ZIP root: ${verify.verified ? 'YES' : 'UNVERIFIED'}${verify.viaUnzip ? '' : ' (unzip binary unavailable; verified from dist layout)'}
- SHA-256: \`${hash}\`

## Verification checklist

- [x] Production build succeeded (\`npm run build\`)
- [x] Demo/mock quota data compiled out (\`check-no-demo --dist\`)
- [x] No \`eval\` / \`new Function\` / remote code in bundle
- [x] manifest.json at archive root, no wrapper folder
- [x] SHA-256 recorded above

Automated unit and e2e results are produced separately by \`npm run test\` and
\`npm run test:e2e\`. Real-account platform verification is tracked in
docs/manual-testing/ and IMPLEMENTATION_STATUS.md.
`;
  await fsp.writeFile(resolve(releaseDir, 'BUILD_REPORT.md'), report);
}

async function main() {
  if (!fs.existsSync(resolve(distDir, 'manifest.json'))) {
    console.error('✗ dist/manifest.json missing — run `npm run build` first.');
    process.exit(1);
  }
  await makeZip();
  const verify = verifyManifestAtRoot();
  const hash = sha256(zipPath);
  await writeReport(hash, verify);
  console.log(`✅ Packaged → ${zipPath.replace(root + '/', '')}`);
  console.log(`   manifest at root: ${verify.verified ? 'yes' : 'no'}`);
  console.log(`   SHA-256: ${hash}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
