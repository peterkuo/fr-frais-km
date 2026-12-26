// Minimalist Muji-style geometric icon for fr-frais-km:
// Two balanced comparison bars (mileage scale vs 10% flat deduction) on deep forest green.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + rad, Math.min(x, rx + rw - rad));
  const cy = Math.max(ry + rad, Math.min(y, ry + rh - rad));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= rad * rad;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.21;
  const barH = n * 0.145;
  const rad = barH * 0.45;
  const topY = n * 0.27;
  const botY = n * 0.585;
  const lineY = n * 0.50;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      // Top longer bar (frais réels)
      const topBar = inRoundedRect(px, py, pad, topY, n * 0.58, barH, rad);
      // Bottom shorter bar (10% flat)
      const botBar = inRoundedRect(px, py, pad, botY, n * 0.37, barH, rad);
      // Subtle vertical tick mark on the right side representing comparison threshold
      const tick = inRoundedRect(px, py, n * 0.69, n * 0.24, n * 0.055, n * 0.52, n * 0.025);
      // Thin baseline divider
      const midDot = Math.hypot(px - n * 0.26, py - lineY) < n * 0.022;

      let color = 0x2f5444; // Muji deep forest green
      if (topBar || botBar) color = 0xf5f3ec; // Warm paper
      else if (tick || midDot) color = 0xc9d7cf; // Soft sage tint
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
