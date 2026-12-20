import { mkdir, cp, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

async function main() {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  await mkdir(outputDir, { recursive: true });

  const srcGame = resolve(__dirname, 'game');
  const destGame = resolve(outputDir, 'game');
  await cp(srcGame, destGame, { recursive: true });

  const srcScreenshots = resolve(__dirname, 'screenshots');
  const destScreenshots = resolve(outputDir, 'screenshots');
  await cp(srcScreenshots, destScreenshots, { recursive: true });

  const dossierContent = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });

  const dossierPath = resolve(outputDir, 'dossier.json');
  await writeFile(dossierPath, dossierContent, 'utf-8');

  console.log(`Dossier written to ${dossierPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
