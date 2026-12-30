import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const page = readFileSync(new URL('../macdexsec.html', import.meta.url), 'utf8');
const zip = readFileSync(new URL('../downloads/MacDexSec-0.1.0.zip', import.meta.url));
const nativeZip = readFileSync(new URL('../downloads/MacDexSec-0.1.0-macos-arm64.zip', import.meta.url));

test('MacDexSec download card and page agree on artifact and checksum', () => {
  assert.match(home, /href="macdexsec\.html"/);
  assert.match(page, /downloads\/MacDexSec-0\.1\.0\.zip/);
  assert.match(page, /Python 3\.9/);
  assert.match(page, /source ZIP is not a signed native app/);
  assert.match(page, /blocked check is not a pass/i);
  const digest = createHash('sha256').update(zip).digest('hex');
  assert.match(page, new RegExp(digest));
  const nativeDigest = createHash('sha256').update(nativeZip).digest('hex');
  assert.match(page, /downloads\/MacDexSec-0\.1\.0-macos-arm64\.zip/);
  assert.match(page, /Apple Silicon/);
  assert.match(page, /Apple accepted its notarization submission/);
  assert.match(page, new RegExp(nativeDigest));
});
