// @ts-nocheck
/**
 * Generates the extension's PNG icons and basic store promo tiles procedurally,
 * with zero native dependencies (pure Node + zlib). The artwork is an original,
 * abstract "gauge / remaining quota" mark — a partially filled arc with a dot —
 * that does not imitate any AI vendor logo. It reads on both light and dark
 * backgrounds because it sits on a colored rounded tile.
 *
 * Run: npm run icons
 */
import zlib from 'node:zlib';
import fs from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// ---- tiny PNG encoder (RGBA, 8-bit) --------------------------------------
function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// ---- vector helpers (supersampled) ---------------------------------------
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function mix(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

/** Draw the mark at supersampled resolution S, return RGBA buffer W×W. */
function renderIcon(W, opts = {}) {
  const S = 4; // supersample factor
  const N = W * S;
  const acc = new Float64Array(N * N * 4);
  const cx = N / 2;
  const cy = N / 2;
  const tileRadius = N * 0.22; // rounded-corner radius
  const gradTop = opts.gradTop ?? [79, 110, 247];
  const gradBottom = opts.gradBottom ?? [14, 165, 164];
  const ringR = N * 0.34;
  const ringW = N * 0.11;
  const start = Math.PI * 0.75; // 135°
  const sweep = Math.PI * 1.5; // 270°
  const fill = opts.fill ?? 0.66; // fraction of arc "remaining"

  const inRoundedTile = (x, y) => {
    const dx = Math.max(Math.abs(x - cx) - (N / 2 - tileRadius), 0);
    const dy = Math.max(Math.abs(y - cy) - (N / 2 - tileRadius), 0);
    return Math.hypot(dx, dy) <= tileRadius + 0.5 && Math.abs(x - cx) <= N / 2 && Math.abs(y - cy) <= N / 2;
  };

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (!inRoundedTile(x + 0.5, y + 0.5)) continue;
      const i = (y * N + x) * 4;
      // background gradient
      const t = y / N;
      let [r, g, b] = mix(gradTop, gradBottom, t);
      // arc ring
      const ang = Math.atan2(y - cy, x - cx);
      let a = ang - start;
      while (a < 0) a += Math.PI * 2;
      const dist = Math.hypot(x - cx, y - cy);
      const onRing = Math.abs(dist - ringR) <= ringW / 2 && a <= sweep;
      if (onRing) {
        const filledHere = a <= sweep * fill;
        if (filledHere) {
          [r, g, b] = [255, 255, 255];
        } else {
          // faint track
          [r, g, b] = mix([r, g, b], [255, 255, 255], 0.22);
        }
      }
      // center dot
      if (dist <= N * 0.07) [r, g, b] = [255, 255, 255];
      acc[i] = r;
      acc[i + 1] = g;
      acc[i + 2] = b;
      acc[i + 3] = 255;
    }
  }

  // downsample S×S -> 1 (box filter)
  const out = Buffer.alloc(W * W * 4);
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      let r = 0,
        g = 0,
        b = 0,
        alpha = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const i = ((y * S + sy) * N + (x * S + sx)) * 4;
          r += acc[i];
          g += acc[i + 1];
          b += acc[i + 2];
          alpha += acc[i + 3];
        }
      }
      const n = S * S;
      const o = (y * W + x) * 4;
      const af = alpha / n / 255;
      // premultiplied-safe: colors were only written where alpha=255
      out[o] = Math.round(af > 0 ? r / (alpha / 255) : 0);
      out[o + 1] = Math.round(af > 0 ? g / (alpha / 255) : 0);
      out[o + 2] = Math.round(af > 0 ? b / (alpha / 255) : 0);
      out[o + 3] = Math.round(af * 255);
    }
  }
  return out;
}

function renderPromo(W, H) {
  const rgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = (x / W) * 0.6 + (y / H) * 0.4;
      const [r, g, b] = mix([28, 32, 64], [12, 74, 74], t);
      const o = (y * W + x) * 4;
      rgba[o] = r;
      rgba[o + 1] = g;
      rgba[o + 2] = b;
      rgba[o + 3] = 255;
    }
  }
  // paste the icon mark on the left
  const size = Math.floor(H * 0.6);
  const mark = renderIcon(size);
  const ox = Math.floor(H * 0.2);
  const oy = Math.floor((H - size) / 2);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const s = (y * size + x) * 4;
      const a = mark[s + 3] / 255;
      if (a === 0) continue;
      const o = ((oy + y) * W + (ox + x)) * 4;
      rgba[o] = Math.round(lerp(rgba[o], mark[s], a));
      rgba[o + 1] = Math.round(lerp(rgba[o + 1], mark[s + 1], a));
      rgba[o + 2] = Math.round(lerp(rgba[o + 2], mark[s + 2], a));
      rgba[o + 3] = 255;
    }
  }
  return rgba;
}

function writePng(path, w, h, rgba) {
  fs.mkdirSync(dirname(path), { recursive: true });
  fs.writeFileSync(path, encodePng(w, h, rgba));
  console.log('  wrote', path.replace(root + '/', ''));
}

const sizes = [16, 32, 48, 128];
console.log('Generating extension icons…');
for (const s of sizes) writePng(resolve(root, `public/icons/icon${s}.png`), s, s, renderIcon(s));
writePng(resolve(root, 'store-assets/icons/icon128.png'), 128, 128, renderIcon(128));
writePng(resolve(root, 'store-assets/source/icon-master-512.png'), 512, 512, renderIcon(512));
console.log('Generating promo tiles…');
writePng(resolve(root, 'store-assets/promo/small-tile-440x280.png'), 440, 280, renderPromo(440, 280));
writePng(resolve(root, 'store-assets/promo/marquee-1400x560.png'), 1400, 560, renderPromo(1400, 560));
console.log('Done.');
