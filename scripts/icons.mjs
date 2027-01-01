// Regenerates the PWA icons. Install sharp first: npm install -D sharp
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

function radar(size) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.25;
  const rings = [0.34, 0.67, 1];
  let shapes = "";
  for (const scale of rings) {
    const points = Array.from({ length: 6 }, (_, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
      return `${cx + Math.cos(angle) * radius * scale},${cy + Math.sin(angle) * radius * scale}`;
    }).join(" ");
    shapes += `<polygon points="${points}" fill="none" stroke="#171A18" stroke-width="${Math.max(2, size * 0.008)}" stroke-linejoin="round"/>`;
  }
  for (let index = 0; index < 6; index += 1) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
    shapes += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(angle) * radius}" y2="${cy + Math.sin(angle) * radius}" stroke="#171A18" stroke-width="${Math.max(1.5, size * 0.006)}"/>`;
  }
  const values = [0.78, 0.52, 0.36, 0.64, 0.44, 0.7];
  const poly = values
    .map((value, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
      return `${cx + Math.cos(angle) * radius * value},${cy + Math.sin(angle) * radius * value}`;
    })
    .join(" ");
  shapes += `<polygon points="${poly}" fill="#5C6848" fill-opacity="0.38" stroke="#5C6848" stroke-width="${Math.max(3, size * 0.012)}" stroke-linejoin="round"/>`;
  shapes += `<circle cx="${cx}" cy="${cy}" r="${Math.max(4, size * 0.016)}" fill="#A35A3C"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="#F7F4EE"/>
    ${shapes}
  </svg>`;
}

await mkdir("public/icons", { recursive: true });
await mkdir("src/app", { recursive: true });

async function png(size, file) {
  await sharp(Buffer.from(radar(size))).png().toFile(file);
}

await png(192, "public/icons/icon-192.png");
await png(512, "public/icons/icon-512.png");
await png(512, "public/icons/icon-maskable-512.png");
await png(180, "public/icons/apple-touch-icon.png");
await png(48, "src/app/icon.png");
await png(180, "src/app/apple-icon.png");
console.log("icons: ok");
