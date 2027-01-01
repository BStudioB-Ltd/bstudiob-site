import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';

const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const page = readFileSync(new URL('../macdexsec.html', import.meta.url), 'utf8');
const zip = readFileSync(new URL('../downloads/MacDexSec-0.2.5.zip', import.meta.url));
const nativeImage = readFileSync(new URL('../downloads/MacDexSec-0.2.5-macos-arm64.dmg', import.meta.url));
const zipChecksum = readFileSync(new URL('../downloads/MacDexSec-0.2.5.zip.sha256', import.meta.url), 'utf8');
const nativeChecksum = readFileSync(new URL('../downloads/MacDexSec-0.2.5-macos-arm64.dmg.sha256', import.meta.url), 'utf8');
const delta = readFileSync(new URL('../downloads/MacDexSec12-11.delta', import.meta.url));
const feed = readFileSync(new URL('../macdexsec-appcast.xml', import.meta.url));

test('MacDexSec download card and page agree on artifact and checksum', () => {
  assert.match(home, /href="macdexsec\.html"/);
  assert.match(page, /downloads\/MacDexSec-0\.2\.5\.zip/);
  assert.match(page, /Python 3\.9/);
  assert.match(page, /source ZIP is not a signed native app/);
  assert.match(page, /blocked check is not a pass/i);
  const digest = createHash('sha256').update(zip).digest('hex');
  assert.match(page, new RegExp(digest));
  assert.equal(zipChecksum, `${digest}  MacDexSec-0.2.5.zip\n`);
  assert.match(page, /downloads\/MacDexSec-0\.2\.5\.zip\.sha256/);
  const nativeDigest = createHash('sha256').update(nativeImage).digest('hex');
  assert.match(page, /downloads\/MacDexSec-0\.2\.5-macos-arm64\.dmg/);
  assert.equal(nativeChecksum, `${nativeDigest}  MacDexSec-0.2.5-macos-arm64.dmg\n`);
  assert.match(page, /downloads\/MacDexSec-0\.2\.5-macos-arm64\.dmg\.sha256/);
  assert.match(page, /Findings are ranked by severity/);
  assert.match(page, /permissions guide/);
  assert.match(page, /daily or weekly audits/);
  assert.match(page, /Optional ClamAV scanning/);
  assert.match(page, /Apple Silicon/);
  assert.match(page, /notarized by Apple/);
  assert.match(page, /stapled tickets/);
  assert.match(page, /double-click <code>MacDexSec\.app<\/code>/);
  assert.match(page, new RegExp(nativeDigest));
});

test('MacDexSec update feed and native disk image have valid Ed25519 signatures', () => {
  const publicKey = createPublicKey({
    key: Buffer.concat([
      Buffer.from('302a300506032b6570032100', 'hex'),
      Buffer.from('dYOLydtrnysrL5EMFOOfeVGmyWW5Tw4qVuFP4sFASsc=', 'base64'),
    ]),
    format: 'der',
    type: 'spki',
  });
  const xml = feed.toString('utf8');
  const feedSignature = xml.match(/<!-- sparkle-signatures:\s*edSignature: ([A-Za-z0-9+/=]+)\s*length: (\d+)\s*-->/);
  assert.ok(feedSignature, 'signed feed footer missing');
  const signedLength = Number(feedSignature[2]);
  assert.ok(xml.includes('<sparkle:bundleIdentifier>uk.co.bstudiob.macdexsec</sparkle:bundleIdentifier>'));
  assert.ok(xml.includes('<sparkle:version>12</sparkle:version>'));
  assert.ok(verify(null, feed.subarray(0, signedLength), publicKey, Buffer.from(feedSignature[1], 'base64')));

  const archive = xml.match(/<enclosure url="https:\/\/bstudiob\.co\.uk\/downloads\/MacDexSec-0\.2\.5-macos-arm64\.dmg" length="(\d+)"[^>]*sparkle:edSignature="([A-Za-z0-9+/=]+)"/);
  assert.ok(archive, 'signed update archive missing');
  assert.equal(Number(archive[1]), nativeImage.length);
  assert.ok(verify(null, nativeImage, publicKey, Buffer.from(archive[2], 'base64')));

  const deltaArchive = xml.match(/<enclosure url="https:\/\/bstudiob\.co\.uk\/downloads\/MacDexSec12-11\.delta" sparkle:deltaFrom="11" length="(\d+)"[^>]*sparkle:edSignature="([A-Za-z0-9+/=]+)"/);
  assert.ok(deltaArchive, 'signed delta update missing');
  assert.equal(Number(deltaArchive[1]), delta.length);
  assert.ok(verify(null, delta, publicKey, Buffer.from(deltaArchive[2], 'base64')));
});
