#!/usr/bin/env node
// Signs the fork's version file (the forced-update manifest) with the Ed25519 key whose public
// half is pinned in src/fork/forkConfig.ts.
//
// Why a signature at all: this file can BLOCK every installed copy of the app. Without a
// signature, anyone who can answer for the file's host could lock all clients out. With it, only
// the holder of the seed can, and an unsigned file is capped at the harmless "new version is out"
// notice (see src/fork/updateManifest.ts).
//
// The seed lives in the vault ("OpenRung fork update-manifest signing seed (base64)") and nowhere
// else. It is read from the environment so it never lands in a file, a shell history entry, or a
// chat message:
//
//   # 1. Edit the payload (see fork/update-manifest.example.json), then sign:
//   OPENRUNG_FORK_MANIFEST_SEED_B64='<seed>' node fork/make-update-manifest.mjs \
//       --in  fork/update-manifest.example.json \
//       --out openrung-fork-update.json
//
//   # 2. Check what you are about to publish (verifies against the pinned key):
//   node fork/make-update-manifest.mjs --verify openrung-fork-update.json
//
//   # 3. Upload openrung-fork-update.json to the URL in ForkConfig.UPDATE_MANIFEST_URL.
//
// Without OPENRUNG_FORK_MANIFEST_SEED_B64 the script writes an unsigned envelope and says so:
// usable, but it cannot block anything.

import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');

// PKCS#8 DER prefix for a raw 32-byte Ed25519 seed.
const PKCS8_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');

function parseArgs(argv) {
  const args = {
    in: null,
    out: null,
    verify: null,
    fromPolicy: null,
    latestCode: null,
    latestName: null,
    apkUrl: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const next = argv[i + 1];
    if (flag === '--in') {
      args.in = next;
      i += 1;
    } else if (flag === '--out') {
      args.out = next;
      i += 1;
    } else if (flag === '--verify') {
      args.verify = next;
      i += 1;
    } else if (flag === '--from-policy') {
      args.fromPolicy = next;
      i += 1;
    } else if (flag === '--latest-code') {
      args.latestCode = Number(next);
      i += 1;
    } else if (flag === '--latest-name') {
      args.latestName = next;
      i += 1;
    } else if (flag === '--apk-url') {
      args.apkUrl = next;
      i += 1;
    } else if (flag === '--help' || flag === '-h') {
      console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 30).join('\n'));
      process.exit(0);
    }
  }
  return args;
}

/** The pinned keys, read out of forkConfig.ts so there is exactly one source of truth. */
function pinnedKeys() {
  const source = readFileSync(join(repoRoot, 'src/fork/forkConfig.ts'), 'utf8');
  const keys = [];
  const pattern = /keyId:\s*'([0-9a-f]+)'[\s\S]*?publicKeyHex:\s*'([0-9a-f]+)'/g;
  let match = pattern.exec(source);
  while (match !== null) {
    keys.push({ keyId: match[1], publicKeyHex: match[2] });
    match = pattern.exec(source);
  }
  return keys;
}

function keyIdFor(publicKeyBytes) {
  return createHash('sha256').update(publicKeyBytes).digest('hex').slice(0, 16);
}

function validatePayload(payload) {
  const problems = [];
  const code = (value) => Number.isInteger(value) && value > 0;
  if (payload.schema !== 1) {
    problems.push('schema must be 1');
  }
  if (!code(payload.latest_version_code)) {
    problems.push('latest_version_code must be a positive integer');
  }
  if (!code(payload.min_supported_version_code)) {
    problems.push('min_supported_version_code must be a positive integer');
  }
  if (code(payload.latest_version_code) && code(payload.min_supported_version_code) &&
      payload.min_supported_version_code > payload.latest_version_code) {
    problems.push('min_supported_version_code cannot be above latest_version_code (that would block everyone with no fix)');
  }
  if (typeof payload.latest_version_name !== 'string' || payload.latest_version_name.length === 0) {
    problems.push('latest_version_name must be a non-empty string');
  }
  if (payload.apk_url != null && !/^https:\/\//i.test(String(payload.apk_url))) {
    problems.push('apk_url must be https (or omitted)');
  }
  return problems;
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.verify !== null) {
    const raw = JSON.parse(readFileSync(args.verify, 'utf8'));
    if (typeof raw.payload_b64 !== 'string') {
      console.error('unsigned file: it can show the "new version" notice but can never block');
      process.exit(1);
    }
    const payloadBytes = Buffer.from(raw.payload_b64, 'base64');
    const [scheme, keyId, signatureB64] = String(raw.sig ?? '').split(';');
    if (scheme !== 'ed25519') {
      console.error(`unrecognised signature scheme: ${scheme}`);
      process.exit(1);
    }
    const signature = Buffer.from(signatureB64, 'base64');
    const keys = pinnedKeys().filter((key) => key.keyId === keyId);
    if (keys.length === 0) {
      console.error(`no pinned key with id ${keyId} in src/fork/forkConfig.ts`);
      process.exit(1);
    }
    const ok = verify(null, payloadBytes, createPublicKeyFromRaw(Buffer.from(keys[0].publicKeyHex, 'hex')), signature);
    console.log(ok ? `signature OK (key ${keyId})` : 'SIGNATURE INVALID');
    console.log(payloadBytes.toString('utf8'));
    process.exit(ok ? 0 : 1);
  }

  let payload;
  if (args.fromPolicy !== null) {
    // CI mode: build the payload from the release that was just produced plus the operator's
    // floor file, so the manifest can never advertise a build that is not downloadable.
    if (!Number.isInteger(args.latestCode) || args.latestCode <= 0) {
      console.error('--from-policy needs --latest-code <versionCode>');
      process.exit(2);
    }
    const policy = JSON.parse(readFileSync(args.fromPolicy, 'utf8'));
    payload = {
      schema: 1,
      latest_version_code: args.latestCode,
      latest_version_name: args.latestName ?? '',
      min_supported_version_code: Number(policy.min_supported_version_code),
      apk_url: args.apkUrl ?? null,
      release_notes: policy.release_notes ?? null,
      generated_at: new Date().toISOString(),
    };
  } else {
    if (args.in === null || args.out === null) {
      console.error(
        'usage: --in <payload.json> --out <manifest.json>\n' +
          '   or: --from-policy <policy.json> --latest-code N [--latest-name X] [--apk-url URL] --out <manifest.json>\n' +
          '   or: --verify <manifest.json>',
      );
      process.exit(2);
    }
    payload = JSON.parse(readFileSync(args.in, 'utf8'));
  }

  if (args.out === null) {
    console.error('--out <manifest.json> is required');
    process.exit(2);
  }
  const problems = validatePayload(payload);
  if (problems.length > 0) {
    console.error('refusing to sign an invalid payload:');
    for (const problem of problems) {
      console.error(`  - ${problem}`);
    }
    process.exit(1);
  }

  const payloadBytes = Buffer.from(JSON.stringify(payload), 'utf8');
  const seedB64 = process.env.OPENRUNG_FORK_MANIFEST_SEED_B64;
  const envelope = { schema: 1, payload_b64: payloadBytes.toString('base64') };

  if (seedB64 === undefined || seedB64.trim().length === 0) {
    console.warn('no OPENRUNG_FORK_MANIFEST_SEED_B64: writing an UNSIGNED file (cannot block)');
  } else {
    const seed = Buffer.from(seedB64.trim(), 'base64');
    if (seed.length !== 32) {
      console.error(`seed must decode to 32 bytes, got ${seed.length}`);
      process.exit(1);
    }
    const privateKey = createPrivateKey({
      key: Buffer.concat([PKCS8_PREFIX, seed]),
      format: 'der',
      type: 'pkcs8',
    });
    const publicRaw = publicKeyBytes(privateKey);
    const keyId = keyIdFor(publicRaw);
    const pinned = pinnedKeys();
    if (!pinned.some((key) => key.keyId === keyId)) {
      console.error(
        `the seed's public key (id ${keyId}) is not pinned in src/fork/forkConfig.ts — ` +
          'publishing this would produce a file no client trusts',
      );
      process.exit(1);
    }
    const signature = sign(null, payloadBytes, privateKey);
    envelope.sig = `ed25519;${keyId};${signature.toString('base64')}`;
  }

  writeFileSync(args.out, `${JSON.stringify(envelope, null, 2)}\n`);
  console.log(`wrote ${args.out}`);
  console.log(payloadBytes.toString('utf8'));
}

function publicKeyBytes(privateKey) {
  const publicKey = createPublicKey(privateKey);
  const jwk = publicKey.export({ format: 'jwk' });
  return Buffer.from(jwk.x, 'base64url');
}

function createPublicKeyFromRaw(raw) {
  const jwk = {
    kty: 'OKP',
    crv: 'Ed25519',
    x: raw.toString('base64url'),
  };
  return createPublicKey({ key: jwk, format: 'jwk' });
}

main();
