import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const assetsDir = path.join(root, 'assets');
const androidResDir = path.join(root, 'android', 'app', 'src', 'main', 'res');
const srcLogo = 'C:\\Users\\enesk\\.gemini\\antigravity\\brain\\2fb06c10-0347-428c-9abd-aaf3f5d80c3e\\ehliyetling_flagship_icon_1798218222706.jpg';

// Copy master source inside assets/ so future regenerations stay self-contained
const masterPng = path.join(assetsDir, 'icon.png');
const iconBuf = await sharp(srcLogo).resize(1024, 1024, { fit: 'cover' }).png().toBuffer();
await sharp(iconBuf).toFile(masterPng);
await sharp(iconBuf).toFile(path.join(assetsDir, 'adaptive-icon.png'));
await sharp(iconBuf).resize(64, 64).png().toFile(path.join(assetsDir, 'favicon.png'));

// Sleek rounded-square splash logo with subtle white rim
const roundedMask = Buffer.from(
  `<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg"><rect x="112" y="112" width="800" height="800" rx="180" fill="#ffffff"/></svg>`
);
const splashInner = await sharp(iconBuf).resize(800, 800).png().toBuffer();
const splashRounded = await sharp({
  create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
})
  .composite([
    { input: splashInner, left: 112, top: 112 },
    { input: roundedMask, blend: 'dest-in' },
  ])
  .png()
  .toBuffer();

await sharp(splashRounded).toFile(path.join(assetsDir, 'splash-icon.png'));

// Sync directly into Android native mipmap & drawable folders
if (fs.existsSync(androidResDir)) {
  const densities = [
    { dir: 'mipmap-mdpi', launcher: 48, fg: 108 },
    { dir: 'mipmap-hdpi', launcher: 72, fg: 162 },
    { dir: 'mipmap-xhdpi', launcher: 96, fg: 216 },
    { dir: 'mipmap-xxhdpi', launcher: 144, fg: 324 },
    { dir: 'mipmap-xxxhdpi', launcher: 192, fg: 432 },
  ];
  for (const d of densities) {
    const targetDir = path.join(androidResDir, d.dir);
    if (!fs.existsSync(targetDir)) continue;
    await sharp(iconBuf).resize(d.launcher, d.launcher).webp({ quality: 94 }).toFile(path.join(targetDir, 'ic_launcher.webp'));
    await sharp(iconBuf).resize(d.launcher, d.launcher).webp({ quality: 94 }).toFile(path.join(targetDir, 'ic_launcher_round.webp'));
    // Full-bleed gradient adaptive foreground (steering wheel sits safely inside 66% Android safe zone!)
    await sharp(iconBuf).resize(d.fg, d.fg).webp({ quality: 94 }).toFile(path.join(targetDir, 'ic_launcher_foreground.webp'));
  }

  const splashDensities = [
    { dir: 'drawable-mdpi', size: 288 },
    { dir: 'drawable-hdpi', size: 432 },
    { dir: 'drawable-xhdpi', size: 576 },
    { dir: 'drawable-xxhdpi', size: 864 },
    { dir: 'drawable-xxxhdpi', size: 1152 },
  ];
  for (const s of splashDensities) {
    const targetDir = path.join(androidResDir, s.dir);
    if (fs.existsSync(path.join(targetDir, 'splashscreen_logo.png'))) {
      await sharp(splashRounded).resize(s.size, s.size).png().toFile(path.join(targetDir, 'splashscreen_logo.png'));
    }
  }
}

console.log('Flagship Ehliyetling logo synced to assets + all Android mipmaps & splash!');
