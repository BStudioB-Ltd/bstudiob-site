import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const page = readFileSync(new URL('../macdexsec.html', import.meta.url), 'utf8');
const zip = readFileSync(new URL('../downloads/MacDexSec-0.1.2.zip', import.meta.url));
const nativeImage = readFileSync(new URL('../downloads/MacDexSec-0.1.2-macos-arm64.dmg', import.meta.url));

test('MacDexSec download card and page agree on artifact and checksum', () => {
  assert.match(home, /href="macdexsec\.html"/);
  assert.match(page, /downloads\/MacDexSec-0\.1\.2\.zip/);
  assert.match(page, /Python 3\.9/);
  assert.match(page, /source ZIP is not a signed native app/);
  assert.match(page, /blocked check is not a pass/i);
  const digest = createHash('sha256').update(zip).digest('hex');
  assert.match(page, new RegExp(digest));
  const nativeDigest = createHash('sha256').update(nativeImage).digest('hex');
  assert.match(page, /downloads\/MacDexSec-0\.1\.2-macos-arm64\.dmg/);
  assert.match(page, /Apple Silicon/);
  assert.match(page, /notarized by Apple/);
  assert.match(page, /stapled tickets/);
  assert.match(page, /double-click <code>MacDexSec\.app<\/code>/);
  assert.match(page, new RegExp(nativeDigest));
});
