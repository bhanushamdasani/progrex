import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const exercisesPath = path.join(root, 'src', 'data', 'exercises.ts');
const mediaDir = path.join(root, 'public', 'media');

const content = fs.readFileSync(exercisesPath, 'utf8');
const matches = [...content.matchAll(/gifUrl:\s*['"](\/media\/[^'"]+)['"]/g)].map((m) => m[1]);
const mediaFiles = new Set(fs.readdirSync(mediaDir));

const missing = [];
for (const rel of matches) {
  const filename = path.basename(rel);
  if (!mediaFiles.has(filename)) {
    missing.push(rel);
  }
}

console.log(`Checked ${matches.length} exercise GIFs against ${mediaFiles.size} files in public/media/.`);
if (missing.length > 0) {
  console.error('Missing GIF files:', missing);
  process.exit(1);
}
console.log('All exercise GIFs verified 100% present!');
