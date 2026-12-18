import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const distDir = path.join(rootDir, 'dist');
const androidAssetsDir = path.join(rootDir, 'android', 'app', 'src', 'main', 'assets');
const androidResDir = path.join(rootDir, 'android', 'app', 'src', 'main', 'res');

if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run "npm run build" first.');
  process.exit(1);
}

// 1. Copy compiled Vite production bundle into android/app/src/main/assets/
fs.rmSync(androidAssetsDir, { recursive: true, force: true });
fs.mkdirSync(androidAssetsDir, { recursive: true });
fs.cpSync(distDir, androidAssetsDir, { recursive: true, force: true });

// 2. Populate Android mipmap launcher icons from generated PWA PNGs
const iconMap = [
  { folder: 'mipmap-mdpi', src: 'public/pwa-192x192.png' },
  { folder: 'mipmap-hdpi', src: 'public/pwa-192x192.png' },
  { folder: 'mipmap-xhdpi', src: 'public/pwa-192x192.png' },
  { folder: 'mipmap-xxhdpi', src: 'public/pwa-512x512.png' },
  { folder: 'mipmap-xxxhdpi', src: 'public/pwa-512x512.png' },
];

for (const { folder, src } of iconMap) {
  const sourcePath = path.join(rootDir, src);
  if (!fs.existsSync(sourcePath)) continue;
  const targetDir = path.join(androidResDir, folder);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.copyFileSync(sourcePath, path.join(targetDir, 'ic_launcher.png'));
  fs.copyFileSync(sourcePath, path.join(targetDir, 'ic_launcher_round.png'));
}

console.log('Synced dist/ bundle and launcher icons into android/app/src/main/ successfully.');
