/**
 * Fork configuration — the ONE file the operator edits.
 *
 * Everything this fork adds on top of upstream OpenRung reads its deployment values from here:
 * the Supabase project that guards the login screen, and the version file that drives the forced
 * update. Nothing else in the tree hardcodes a host, a key, or an APK location.
 *
 * Two rules for this file:
 *  - The anon key is public by design (it ships inside every APK and only reaches the three
 *    functions granted to `anon`). The SERVICE ROLE key must never appear here or anywhere in
 *    the app.
 *  - Placeholders are deliberately loud (`YOUR_…`). The app detects them and says "not
 *    configured yet" instead of failing with a confusing network error, so a half-configured
 *    build is obvious the moment it opens.
 */

export interface ForkManifestSigningKey {
  /** First 8 bytes of SHA-256 over the raw public key, hex — routing hint only. */
  keyId: string;
  /** Raw 32-byte Ed25519 public key, hex. */
  publicKeyHex: string;
}

export const ForkConfig = {
  /** Supabase project URL, e.g. https://abcdefghijklmno.supabase.co (no trailing slash). */
  SUPABASE_URL: 'https://qqxpaiehzafgfzksuoqr.supabase.co',

  /** Supabase anon (public) key. Never the service_role key. */
  SUPABASE_ANON_KEY: 'sb_publishable_S8xeOCkOnggPZvPmh_ucrA_d5EnATac',

  /**
   * Where the app reads the version file on every start. Plain static HTTPS hosting is enough:
   * a GitHub release asset, a Cloudflare Worker, any object store. Must be https.
   */
  UPDATE_MANIFEST_URL: 'https://YOUR-HOST.example/openrung-fork-update.json',

  /**
   * The APK the "Update" button opens. Pinned here rather than taken from the version file, so a
   * tampered version file cannot point clients at a different download. A version file may still
   * carry `apk_url`, and it is honoured only when it lives on the same origin as this one.
   */
  UPDATE_APK_URL: 'https://YOUR-HOST.example/openrung-fork.apk',

  /**
   * Pinned Ed25519 public keys for the version file's signature. The version file can block the
   * app, so it is signed with a key that exists nowhere but the operator's machine and the
   * vault; `fork/make-update-manifest.mjs` signs, and an unsigned file is still accepted but can
   * only ever produce the non-blocking notice (see fork/updateManifest.ts).
   */
  UPDATE_MANIFEST_SIGNING_KEYS: [
    {
      keyId: '2d4b92ed046b5f34',
      publicKeyHex: '958ff4ef69a5ba3e3d1609bb3f317efd6f765380c4b5b1b12c61ec31831aa4b4',
    },
  ] as readonly ForkManifestSigningKey[],

  /** Network timeout for the login call and the version check. */
  REQUEST_TIMEOUT_MS: 12_000,

  /** Heartbeat cadence while the app is open and unlocked. The server treats 2 minutes as live. */
  HEARTBEAT_INTERVAL_MS: 60_000,
} as const;

/** True for an unedited placeholder or an empty value. */
export function isPlaceholder(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length === 0 || /^YOUR[-_]/.test(trimmed) || trimmed === 'YOUR_SUPABASE_ANON_KEY';
}

/** Whether the login gate can talk to Supabase at all. */
export function isSupabaseConfigured(): boolean {
  return !isPlaceholder(ForkConfig.SUPABASE_URL) && !isPlaceholder(ForkConfig.SUPABASE_ANON_KEY);
}

/** Whether the version check has somewhere to read from. */
export function isUpdateConfigured(): boolean {
  return !isPlaceholder(ForkConfig.UPDATE_MANIFEST_URL);
}

/**
 * The URL the "Update" button opens for a given manifest. Same-origin `apk_url` values are
 * accepted; anything else falls back to the pinned constant.
 */
export function resolveApkUrl(manifestApkUrl: string | null): string {
  if (manifestApkUrl === null) {
    return ForkConfig.UPDATE_APK_URL;
  }
  // Hermes' URL implementation is partial, so the origin is matched by hand.
  const hostOf = (url: string): string | null => {
    const match = /^https:\/\/([^/?#]+)(?:[/?#]|$)/i.exec(url.trim());
    return match === null ? null : match[1].toLowerCase();
  };
  const manifestHost = hostOf(manifestApkUrl);
  const pinnedHost = hostOf(ForkConfig.UPDATE_APK_URL);
  return manifestHost !== null && manifestHost === pinnedHost
    ? manifestApkUrl
    : ForkConfig.UPDATE_APK_URL;
}
