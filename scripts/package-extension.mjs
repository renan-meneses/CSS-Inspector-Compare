import { execSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

async function main() {
  console.log('Packaging CSS Inspector Compare...\n');

  console.log('1. Validating manifest...');
  execSync('node scripts/validate-manifest.mjs', { cwd: rootDir, stdio: 'inherit' });

  console.log('\n2. Building extension...');
  execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });

  console.log('\n3. Creating release directory...');
  const releaseDir = resolve(rootDir, 'release');
  if (!existsSync(releaseDir)) {
    mkdirSync(releaseDir, { recursive: true });
  }

  const manifest = JSON.parse(readFileSync(resolve(rootDir, 'manifest.json'), 'utf-8'));
  const version = manifest.version;
  const zipName = `css-inspector-compare-v${version}.zip`;
  const zipPath = resolve(releaseDir, zipName);

  console.log(`\n4. Generating ${zipName}...`);

  if (process.platform === 'win32') {
    execSync(
      `powershell Compress-Archive -Path "${resolve(rootDir, 'dist')}\\*" -DestinationPath "${zipPath}" -Force`,
      { stdio: 'inherit' },
    );
  } else {
    const { createWriteStream } = await import('fs');
    const { pipeline } = await import('stream/promises');
    const { createGzip } = await import('zlib');
  }

  try {
    execSync(
      `cd "${resolve(rootDir, 'dist')}" && zip -r "${zipPath}" .`,
      { stdio: 'inherit' },
    );
  } catch {
    console.log('  (zip not available, using fallback)');
    const archiver = (await import('path')).resolve;
    execSync(
      `tar -czf "${zipPath}" -C "${resolve(rootDir, 'dist')}" .`,
      { stdio: 'inherit' },
    );
  }

  const stats = existsSync(zipPath) ? await import('fs').then((fs) => fs.statSync(zipPath)) : null;
  if (stats) {
    console.log(`  Package size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
  }

  console.log(`\n  Package created at: ${zipPath}`);
  console.log('\nDone!');
}

main().catch((err) => {
  console.error('Packaging failed:', err);
  process.exit(1);
});
