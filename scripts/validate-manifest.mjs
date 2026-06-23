import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const manifestPath = resolve(__dirname, '..', 'manifest.json');

let exitCode = 0;

function error(msg) {
  console.error(`  ERROR: ${msg}`);
  exitCode = 1;
}

console.log('Validating manifest.json...\n');

if (!existsSync(manifestPath)) {
  error(`manifest.json not found at ${manifestPath}`);
  process.exit(1);
}

let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
} catch (e) {
  error(`Invalid JSON: ${e.message}`);
  process.exit(1);
}

const requiredFields = ['manifest_version', 'name', 'version', 'description', 'icons'];
for (const field of requiredFields) {
  if (!(field in manifest)) {
    error(`Missing required field: "${field}"`);
  }
}

if (manifest.manifest_version !== 3) {
  error(`manifest_version must be 3, got ${manifest.manifest_version}`);
}

if (manifest.name.length === 0) {
  error('Extension name must not be empty');
}

if (!manifest.icons?.['128']) {
  error('Missing 128px icon');
}

if (!manifest.background?.service_worker) {
  error('Missing background service worker');
}

if (!manifest.action?.default_popup) {
  error('Missing default popup');
}

const validPermissions = ['activeTab', 'scripting', 'storage', 'sidePanel', 'tabs', 'alarms'];
if (manifest.permissions) {
  for (const perm of manifest.permissions) {
    if (!validPermissions.includes(perm)) {
      error(`Unusual permission: "${perm}". Please verify it is necessary.`);
    }
  }
}

if (manifest.content_security_policy?.extension_pages) {
  const csp = manifest.content_security_policy.extension_pages;
  if (csp.includes("'unsafe-inline'") || csp.includes("'unsafe-eval'")) {
    error('CSP allows unsafe-inline or unsafe-eval');
  }
  if (!csp.includes("script-src 'self'")) {
    error('CSP should restrict script-src to self');
  }
}

if (exitCode === 0) {
  console.log('  manifest.json is valid.');
} else {
  console.error(`\n  Validation failed with ${exitCode} error(s).`);
}
process.exit(exitCode);
