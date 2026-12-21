/* eslint-disable no-bitwise -- base64/UTF-8 decoding and Ed25519 verification are byte work */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ed from '@noble/ed25519';
import { sha512 } from '@noble/hashes/sha2.js';

import { isDesktop } from '../native/OpenRungDesktop';
import {
  ForkConfig,
  isUpdateConfigured,
  resolveApkUrl,
  type ForkManifestSigningKey,
} from './forkConfig';

// Hermes has no SubtleCrypto, so @noble/ed25519's async (WebCrypto-hashed) path is unavailable.
// Wiring the pure-JS SHA-512 enables the synchronous verify() below. Idempotent: the upstream
// manifest client sets the same hook.
ed.etc.sha512Sync = (...messages: Uint8Array[]) => sha512(ed.etc.concatBytes(...messages));

/**
 * The fork's version file: the forced-update gate that runs BEFORE the password screen.
 *
 * Shape (see fork/update-manifest.example.json):
 *
 *   {
 *     "schema": 1,
 *     "latest_version_code": 25,
 *     "latest_version_name": "1.0.5",
 *     "min_supported_version_code": 24,
 *     "apk_url": "https://…/openrung-fork.apk",     // optional, same-origin only
 *     "release_notes": { "en": "…", "ar": "…" },     // optional
 *     "generated_at": "2026-12-20T18:00:00.000Z"     // optional
 *   }
 *
 * It can also be wrapped in the same signed envelope upstream uses, which is what
 * fork/make-update-manifest.mjs produces:
 *
 *   { "schema": 1, "payload_b64": "<base64 of the exact payload bytes>", "sig": "ed25519;<keyId>;<b64>" }
 *
 * Trust rules, deliberately narrower than upstream's ladder because a fork has one operator:
 *  - A SIGNED file that verifies against a pinned key may block the app.
 *  - An UNSIGNED file (or one whose signature does not verify) can still produce the non-blocking
 *    "a new version is out" notice, and is ignored entirely for blocking. That keeps a stolen or
 *    misconfigured host from locking every client out, while still letting the operator ship the
 *    signing key later without breaking anything.
 *  - Network failure is never fatal: the last verified/cached file decides, and with no cache at
 *    all the app opens normally. A VPN app that cannot start because a version server is down is
 *    worse than one running a week behind.
 */

const STORAGE_KEY = 'openrung.fork.updateManifest';

export type ForkUpdateTier = 'unknown' | 'ok' | 'optional' | 'mandatory';

export interface ForkUpdatePayload {
  latestVersionCode: number;
  latestVersionName: string;
  minSupportedVersionCode: number;
  apkUrl: string | null;
  releaseNotes: Record<string, string> | null;
  generatedAtMs: number;
}

export interface ForkUpdateState {
  tier: ForkUpdateTier;
  latestVersionCode: number | null;
  latestVersionName: string;
  minSupportedVersionCode: number | null;
  releaseNotes: Record<string, string> | null;
  verified: boolean;
  apkUrl: string;
  generatedAtMs: number;
}

export interface DecodedForkManifest {
  payload: ForkUpdatePayload;
  verified: boolean;
}

export const UNKNOWN_UPDATE_STATE: ForkUpdateState = {
  tier: 'unknown',
  latestVersionCode: null,
  latestVersionName: '',
  minSupportedVersionCode: null,
  releaseNotes: null,
  verified: false,
  apkUrl: ForkConfig.UPDATE_APK_URL,
  generatedAtMs: 0,
};

// --- byte codecs ------------------------------------------------------------------------------

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Strict standard-base64 (padded) decoder; null on any deviation. */
function base64ToBytes(encoded: string): Uint8Array | null {
  const clean = encoded.replace(/\s+/g, '');
  if (clean.length === 0 || clean.length % 4 !== 0) {
    return null;
  }
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const out = new Uint8Array((clean.length / 4) * 3 - padding);
  let offset = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const chunk = clean.slice(i, i + 4);
    const values = [0, 1, 2, 3].map(index => {
      const char = chunk[index];
      if (char === '=') {
        return 0;
      }
      const value = BASE64_ALPHABET.indexOf(char);
      return value < 0 ? -1 : value;
    });
    if (values.some(value => value < 0)) {
      return null;
    }
    const [a, b, c, d] = values as [number, number, number, number];
    const triple = (a << 18) | (b << 12) | (c << 6) | d;
    if (offset < out.length) {
      out[offset] = (triple >> 16) & 0xff;
      offset += 1;
    }
    if (offset < out.length) {
      out[offset] = (triple >> 8) & 0xff;
      offset += 1;
    }
    if (offset < out.length) {
      out[offset] = triple & 0xff;
      offset += 1;
    }
  }
  return out;
}

/** UTF-8 decode without TextDecoder (absent on some Hermes builds). */
function utf8Decode(bytes: Uint8Array): string {
  let out = '';
  let index = 0;
  while (index < bytes.length) {
    const first = bytes[index];
    index += 1;
    if (first < 0x80) {
      out += String.fromCharCode(first);
      continue;
    }
    let extra = 0;
    let codePoint = 0;
    if ((first & 0xe0) === 0xc0) {
      extra = 1;
      codePoint = first & 0x1f;
    } else if ((first & 0xf0) === 0xe0) {
      extra = 2;
      codePoint = first & 0x0f;
    } else if ((first & 0xf8) === 0xf0) {
      extra = 3;
      codePoint = first & 0x07;
    } else {
      return '';
    }
    if (index + extra > bytes.length) {
      return '';
    }
    for (let i = 0; i < extra; i += 1) {
      const next = bytes[index + i];
      if ((next & 0xc0) !== 0x80) {
        return '';
      }
      codePoint = (codePoint << 6) | (next & 0x3f);
    }
    index += extra;
    out += String.fromCodePoint(codePoint);
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

// --- payload decoding -------------------------------------------------------------------------

function asVersionCode(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.trunc(value)
    : null;
}

function asReleaseNotes(value: unknown): Record<string, string> | null {
  if (typeof value === 'string' && value.trim().length > 0) {
    return { en: value };
  }
  if (value === null || typeof value !== 'object') {
    return null;
  }
  const notes: Record<string, string> = {};
  for (const [key, text] of Object.entries(value as Record<string, unknown>)) {
    if (typeof text === 'string' && text.length > 0) {
      notes[key] = text;
    }
  }
  return Object.keys(notes).length > 0 ? notes : null;
}

/** Lenient payload parse: unknown fields ignored, a missing required field rejects the document. */
export function parseForkUpdatePayload(value: unknown): ForkUpdatePayload | null {
  if (value === null || typeof value !== 'object') {
    return null;
  }
  const record = value as Record<string, unknown>;
  const latestVersionCode = asVersionCode(record.latest_version_code);
  const minSupportedVersionCode = asVersionCode(record.min_supported_version_code);
  if (latestVersionCode === null || minSupportedVersionCode === null) {
    return null;
  }
  const generatedAt = typeof record.generated_at === 'string' ? Date.parse(record.generated_at) : NaN;
  return {
    latestVersionCode,
    latestVersionName:
      typeof record.latest_version_name === 'string' ? record.latest_version_name : '',
    minSupportedVersionCode,
    apkUrl: typeof record.apk_url === 'string' && record.apk_url.length > 0 ? record.apk_url : null,
    releaseNotes: asReleaseNotes(record.release_notes),
    generatedAtMs: Number.isFinite(generatedAt) ? generatedAt : 0,
  };
}

// Pinned-key override for deterministic signature tests only.
let signingKeysOverride: readonly ForkManifestSigningKey[] | null = null;

export function setForkManifestSigningKeysForTests(
  keys: readonly ForkManifestSigningKey[] | null,
): void {
  signingKeysOverride = keys;
}

function pinnedSigningKeys(): readonly ForkManifestSigningKey[] {
  return signingKeysOverride ?? ForkConfig.UPDATE_MANIFEST_SIGNING_KEYS;
}

/** True when the detached signature verifies against one of the pinned keys. */
function verifySignature(payloadBytes: Uint8Array, signature: string): boolean {
  const parts = signature.split(';');
  if (parts.length !== 3 || parts[0] !== 'ed25519') {
    return false;
  }
  const [, keyId, signatureB64] = parts;
  const signatureBytes = base64ToBytes(signatureB64);
  if (signatureBytes === null || signatureBytes.length !== 64) {
    return false;
  }
  for (const key of pinnedSigningKeys()) {
    // keyId is an advisory routing hint: a mismatch skips the key, it never fails the document.
    if (keyId.length > 0 && key.keyId !== keyId) {
      continue;
    }
    const publicKey = hexToBytes(key.publicKeyHex);
    if (publicKey === null || publicKey.length !== 32) {
      continue;
    }
    try {
      if (ed.verify(signatureBytes, payloadBytes, publicKey)) {
        return true;
      }
    } catch {
      // Malformed signature for this key: try the next pin.
    }
  }
  return false;
}

/**
 * Decodes a version file, signed or plain. Returns null when the body is unusable (bad JSON,
 * missing required fields, or a signature that is present but invalid — a present-but-broken
 * signature fails the whole document, exactly like upstream).
 */
export function decodeForkManifestBody(raw: string): DecodedForkManifest | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== 'object') {
    return null;
  }
  const record = parsed as Record<string, unknown>;
  const envelopePayload = record.payload_b64;
  if (typeof envelopePayload === 'string') {
    const payloadBytes = base64ToBytes(envelopePayload);
    if (payloadBytes === null) {
      return null;
    }
    const signature = typeof record.sig === 'string' ? record.sig : null;
    if (signature !== null && !verifySignature(payloadBytes, signature)) {
      return null;
    }
    const payload = parseForkUpdatePayload(JSON.parse(utf8Decode(payloadBytes)));
    if (payload === null) {
      return null;
    }
    return { payload, verified: signature !== null };
  }
  const payload = parseForkUpdatePayload(parsed);
  return payload === null ? null : { payload, verified: false };
}

/**
 * The whole gate policy in one pure function. This fork ALWAYS forces the update: anything older
 * than the advertised latest is 'mandatory', which blocks before the password screen. 'optional'
 * is kept in the type for a future non-blocking release, but nothing produces it today — the
 * operator's rule is that every published build replaces the previous one. An unknown installed
 * code (a platform without the native module) never blocks.
 */
export function deriveForkUpdateTier(
  installedVersionCode: number,
  payload: ForkUpdatePayload | null,
): ForkUpdateTier {
  if (payload === null) {
    return 'unknown';
  }
  if (!Number.isFinite(installedVersionCode) || installedVersionCode <= 0) {
    return 'unknown';
  }
  if (installedVersionCode < payload.minSupportedVersionCode) {
    return 'mandatory';
  }
  if (installedVersionCode < payload.latestVersionCode) {
    // Not a nudge: the operator ships one live version at a time.
    return 'mandatory';
  }
  return 'ok';
}

function stateFor(
  installedVersionCode: number,
  decoded: DecodedForkManifest | null,
): ForkUpdateState {
  if (decoded === null) {
    return UNKNOWN_UPDATE_STATE;
  }
  const { payload, verified } = decoded;
  let tier = deriveForkUpdateTier(installedVersionCode, payload);
  // Only a verified file may block. An unsigned one is capped at the notice tier.
  if (tier === 'mandatory' && !verified) {
    tier = 'optional';
  }
  return {
    tier,
    latestVersionCode: payload.latestVersionCode,
    latestVersionName: payload.latestVersionName,
    minSupportedVersionCode: payload.minSupportedVersionCode,
    releaseNotes: payload.releaseNotes,
    verified,
    apkUrl: resolveApkUrl(payload.apkUrl),
    generatedAtMs: payload.generatedAtMs,
  };
}

async function fetchBody(): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ForkConfig.REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(ForkConfig.UPDATE_MANIFEST_URL, {
      method: 'GET',
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });
    if (!response.ok) {
      return null;
    }
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Reads the version file, falling back to the cached copy. Never throws.
 *
 * Cache rule: a verified file replaces the cache; an unsigned file replaces it only while the
 * cache is empty or unsigned. So a host that suddenly starts serving a signature-stripped file
 * cannot demote a previously verified one.
 */
export async function loadForkUpdate(installedVersionCode: number): Promise<ForkUpdateState> {
  if (isDesktop) {
    // The published manifest describes the Android build: an integer version code the desktop
    // client does not have. Comparing it here would park every desktop install behind a floor it
    // can never reach, so the desktop client leaves its own updates to its host.
    return { ...UNKNOWN_UPDATE_STATE, tier: 'ok' };
  }
  if (!isUpdateConfigured()) {
    return UNKNOWN_UPDATE_STATE;
  }
  let cached: DecodedForkManifest | null = null;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      cached = decodeForkManifestBody(raw);
    }
  } catch {
    // Storage unavailable: run from the network only.
  }

  const fetchedRaw = await fetchBody();
  const fetched = fetchedRaw === null ? null : decodeForkManifestBody(fetchedRaw);
  if (fetched !== null && fetchedRaw !== null) {
    const mayReplace = fetched.verified || cached === null || !cached.verified;
    if (mayReplace) {
      AsyncStorage.setItem(STORAGE_KEY, fetchedRaw).catch(() => {});
    }
    return stateFor(installedVersionCode, fetched);
  }
  return stateFor(installedVersionCode, cached);
}

/** The release note in the user's language, falling back to English then to the first entry. */
export function pickReleaseNotes(
  notes: Record<string, string> | null,
  languageTag: string,
): string | null {
  if (notes === null) {
    return null;
  }
  const exact = notes[languageTag];
  if (exact !== undefined) {
    return exact;
  }
  const primary = languageTag.split('-')[0];
  if (notes[primary] !== undefined) {
    return notes[primary];
  }
  if (notes.en !== undefined) {
    return notes.en;
  }
  const first = Object.values(notes)[0];
  return first ?? null;
}
