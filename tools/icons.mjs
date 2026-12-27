// Custom invoice & peso-ledger emblem for PH VAT 12% & EWT Invoice.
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

function isInvoiceMark(nx, ny) {
  // Normalized coordinates [-1, 1]
  const inSheet = Math.abs(nx) <= 0.44 && Math.abs(ny) <= 0.56;
  if (!inSheet) return false;
  const border = Math.abs(nx) >= 0.36 || Math.abs(ny) >= 0.48;
  if (border) return true;
  // Clean ledger bars inside the sheet (12% VAT & EWT lines)
  const bar1 = ny >= -0.26 && ny <= -0.17 && nx >= -0.22 && nx <= 0.22;
  const bar2 = ny >= -0.04 && ny <= 0.05 && nx >= -0.22 && nx <= 0.22;
  const bar3 = ny >= 0.18 && ny <= 0.28 && nx >= -0.22 && nx <= 0.10;
  return bar1 || bar2 || bar3;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = ((x + 0.5) / n) * 2 - 1;
      const ny = ((y + 0.5) / n) * 2 - 1;
      const ink = isInvoiceMark(nx, ny);
      data.writeUIntBE(ink ? 0xf5f3ec : 0x2f5746, y * (n * 3 + 1) + 1 + x * 3, 3);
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
