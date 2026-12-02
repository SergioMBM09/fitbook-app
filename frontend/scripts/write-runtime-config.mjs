import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const configuredUrl = process.env.FITBOOK_API_URL?.trim() || '/api';
const isRelativeApiPath = /^\/api\/?$/.test(configuredUrl);
let isAbsoluteHttpUrl = false;

if (!isRelativeApiPath) {
  try {
    const parsedUrl = new URL(configuredUrl);
    isAbsoluteHttpUrl = parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
  } catch {
    isAbsoluteHttpUrl = false;
  }
}

if (!isRelativeApiPath && !isAbsoluteHttpUrl) {
  throw new Error('FITBOOK_API_URL debe ser /api o una URL absoluta HTTP(S).');
}

const apiUrl = configuredUrl.replace(/\/+$/, '') || '/api';
const configuration = `window.__FITBOOK_CONFIG__ = ${JSON.stringify({ apiUrl })};\n`;
writeFileSync(resolve(scriptDirectory, '..', 'public', 'runtime-config.js'), configuration, 'utf8');
