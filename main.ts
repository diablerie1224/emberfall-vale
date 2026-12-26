import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, '..');

const repoRoot = process.env.MAKEFUN_BOT_DIR || __dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

console.log(`Copying game/ and screenshots/ to ${outputDir}...`);
mkdirSync(outputDir, { recursive: true });
rmSync(join(outputDir, 'game'), { recursive: true, force: true });
rmSync(join(outputDir, 'screenshots'), { recursive: true, force: true });

cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 }
};

console.log('Building dossier...');
const dossierBytes = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);

console.log('Done! Dossier written successfully.');
