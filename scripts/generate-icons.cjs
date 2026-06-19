const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function createIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background circle
  ctx.fillStyle = '#C0392B';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Heart shape
  const heartSize = size * 0.4;
  const x = size / 2;
  const y = size / 2 + heartSize * 0.05;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(x, y + heartSize * 0.3);
  ctx.bezierCurveTo(x, y - heartSize * 0.1, x - heartSize * 0.5, y - heartSize * 0.3, x - heartSize * 0.5, y + heartSize * 0.05);
  ctx.bezierCurveTo(x - heartSize * 0.5, y + heartSize * 0.4, x, y + heartSize * 0.6, x, y + heartSize * 0.8);
  ctx.bezierCurveTo(x, y + heartSize * 0.6, x + heartSize * 0.5, y + heartSize * 0.4, x + heartSize * 0.5, y + heartSize * 0.05);
  ctx.bezierCurveTo(x + heartSize * 0.5, y - heartSize * 0.3, x, y - heartSize * 0.1, x, y + heartSize * 0.3);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

const sizes = [192, 512];
const publicDir = path.join(__dirname, '..', 'public');

sizes.forEach(size => {
  const buffer = createIcon(size);
  const filename = path.join(publicDir, `pwa-${size}x${size}.png`);
  fs.writeFileSync(filename, buffer);
  console.log(`Created ${filename}`);
});

// Apple touch icon (180x180)
const appleBuffer = createIcon(180);
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), appleBuffer);
console.log('Created apple-touch-icon.png');

console.log('All PWA icons generated!');