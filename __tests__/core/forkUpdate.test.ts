/* eslint-disable no-bitwise -- base64/UTF-8 fixtures for the signature tests */
/**
 * The fork's version gate (src/fork/updateManifest.ts): the tier ladder and the signed-envelope
 * decoder. The policy under test is the one the operator relies on — a build below the floor is
 * blocked before the password screen, an unsigned file can never block, and a tampered file is
 * rejected outright.
 */
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => {}),
    removeItem: jest.fn(async () => {}),
  },
}));

import * as ed from '@noble/ed25519';
import { sha512 } from '@noble/hashes/sha2.js';

import {
  decodeForkManifestBody,
  deriveForkUpdateTier,
  parseForkUpdatePayload,
  pickReleaseNotes,
  setForkManifestSigningKeysForTests,
} from '../../src/fork/updateManifest';

ed.etc.sha512Sync = (...messages: Uint8Array[]) => sha512(ed.etc.concatBytes(...messages));

const SEED = new Uint8Array(32).fill(7);
const PUBLIC_KEY = ed.getPublicKey(SEED);
const KEY_ID = 'testkey01';

function hex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
}

function base64(bytes: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triple = (a << 16) | (b << 8) | c;
    out += alphabet[(triple >> 18) & 63];
    out += alphabet[(triple >> 12) & 63];
    out += i + 1 < bytes.length ? alphabet[(triple >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? alphabet[triple & 63] : '=';
  }
  return out;
}

function payload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    schema: 1,
    latest_version_code: 30,
    latest_version_name: '1.2.0',
    min_supported_version_code: 26,
    apk_url: null,
    release_notes: { en: 'notes', ar: 'ملاحظات' },
    generated_at: '2026-12-20T18:00:00.000Z',
    ...overrides,
  };
}

function utf8(text: string): Uint8Array {
  const out: number[] = [];
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    if (code < 0x80) {
      out.push(code);
    } else if (code < 0x800) {
      out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      out.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return new Uint8Array(out);
}

function envelope(body: Record<string, unknown>, options: { tamper?: boolean } = {}): string {
  const bytes = utf8(JSON.stringify(body));
  const signature = ed.sign(bytes, SEED);
  const signed = options.tamper === true ? utf8(JSON.stringify({ ...body, latest_version_code: 99 })) : bytes;
  return JSON.stringify({
    schema: 1,
    payload_b64: base64(signed),
    sig: `ed25519;${KEY_ID};${base64(signature)}`,
  });
}

beforeAll(() => {
  setForkManifestSigningKeysForTests([{ keyId: KEY_ID, publicKeyHex: hex(PUBLIC_KEY) }]);
});

afterAll(() => {
  setForkManifestSigningKeysForTests(null);
});

describe('deriveForkUpdateTier', () => {
  const parsed = parseForkUpdatePayload(payload());
  if (parsed === null) {
    throw new Error('fixture did not parse');
  }

  it('blocks a build below the minimum supported code', () => {
    expect(deriveForkUpdateTier(25, parsed)).toBe('mandatory');
  });

  it('blocks a build between the floor and the latest code too — this fork forces every update', () => {
    expect(deriveForkUpdateTier(26, parsed)).toBe('mandatory');
    expect(deriveForkUpdateTier(29, parsed)).toBe('mandatory');
  });

  it('is satisfied at the latest code', () => {
    expect(deriveForkUpdateTier(30, parsed)).toBe('ok');
    expect(deriveForkUpdateTier(31, parsed)).toBe('ok');
  });

  it('never blocks when the installed code is unknown', () => {
    expect(deriveForkUpdateTier(0, parsed)).toBe('unknown');
    expect(deriveForkUpdateTier(Number.NaN, parsed)).toBe('unknown');
  });

  it('is unknown without a payload', () => {
    expect(deriveForkUpdateTier(1, null)).toBe('unknown');
  });
});

describe('decodeForkManifestBody', () => {
  it('accepts a plain (unsigned) payload and marks it unverified', () => {
    const decoded = decodeForkManifestBody(JSON.stringify(payload()));
    expect(decoded).not.toBeNull();
    expect(decoded?.verified).toBe(false);
    expect(decoded?.payload.latestVersionCode).toBe(30);
    expect(decoded?.payload.minSupportedVersionCode).toBe(26);
  });

  it('verifies a correctly signed envelope', () => {
    const decoded = decodeForkManifestBody(envelope(payload()));
    expect(decoded).not.toBeNull();
    expect(decoded?.verified).toBe(true);
    expect(decoded?.payload.latestVersionName).toBe('1.2.0');
  });

  it('rejects a signed envelope whose payload was altered after signing', () => {
    expect(decodeForkManifestBody(envelope(payload(), { tamper: true }))).toBeNull();
  });

  it('rejects a signature from a key that is not pinned', () => {
    setForkManifestSigningKeysForTests([{ keyId: 'other', publicKeyHex: hex(new Uint8Array(32).fill(9)) }]);
    try {
      expect(decodeForkManifestBody(envelope(payload()))).toBeNull();
    } finally {
      setForkManifestSigningKeysForTests([{ keyId: KEY_ID, publicKeyHex: hex(PUBLIC_KEY) }]);
    }
  });

  it('rejects a payload missing a required version code', () => {
    const broken = payload();
    delete broken.min_supported_version_code;
    expect(decodeForkManifestBody(JSON.stringify(broken))).toBeNull();
  });

  it('rejects non-JSON', () => {
    expect(decodeForkManifestBody('<html>')).toBeNull();
  });

  it('ignores unknown fields instead of failing', () => {
    const decoded = decodeForkManifestBody(JSON.stringify(payload({ future_field: 'x' })));
    expect(decoded).not.toBeNull();
  });
});

describe('pickReleaseNotes', () => {
  it('prefers the exact tag, then the primary subtag, then English', () => {
    expect(pickReleaseNotes({ en: 'e', ar: 'a' }, 'ar')).toBe('a');
    expect(pickReleaseNotes({ en: 'e', ar: 'a' }, 'ar-EG')).toBe('a');
    expect(pickReleaseNotes({ en: 'e', ar: 'a' }, 'ru')).toBe('e');
    expect(pickReleaseNotes(null, 'ar')).toBeNull();
  });
});
