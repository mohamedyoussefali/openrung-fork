import { NativeModules } from 'react-native';

import { isDesktop, OpenRungDesktop } from '../native/OpenRungDesktop';

/**
 * Desktop self-update.
 *
 * The Android app updates itself with a signed manifest and the system installer. A desktop build
 * has no installer, so its host does the same job in-process: read the release manifest, download
 * the build it names, verify the hash, replace the binary and restart. This module is only the
 * thin React side of that: ask whether there is a newer build, and ask for it to be installed.
 *
 * The check is deliberately quiet: no network, no answer, no banner.
 */

export interface DesktopUpdateInfo {
  available: boolean;
  /** The running build's version, as the host reports it. */
  current: string;
  /** The published version, when the manifest could be read. */
  version: string;
  notes: string;
  url: string;
  sha256: string;
  /** False where this copy cannot replace itself (an installed package, a macOS bundle). */
  supported: boolean;
  reason: string;
}

interface DesktopUpdateModule {
  checkUpdate?(): Promise<Partial<DesktopUpdateInfo>>;
  applyUpdate?(url: string, sha256: string): Promise<void>;
}

const native = (OpenRungDesktop as unknown as DesktopUpdateModule | null) ?? null;

export const desktopUpdateAvailable =
  isDesktop && typeof native?.checkUpdate === 'function' && typeof native?.applyUpdate === 'function';

function normalize(raw: Partial<DesktopUpdateInfo>): DesktopUpdateInfo {
  return {
    available: raw.available === true,
    current: typeof raw.current === 'string' ? raw.current : '',
    version: typeof raw.version === 'string' ? raw.version : '',
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    url: typeof raw.url === 'string' ? raw.url : '',
    sha256: typeof raw.sha256 === 'string' ? raw.sha256 : '',
    supported: raw.supported !== false,
    reason: typeof raw.reason === 'string' ? raw.reason : '',
  };
}

export async function checkForDesktopUpdate(): Promise<DesktopUpdateInfo | null> {
  if (!desktopUpdateAvailable || native?.checkUpdate === undefined) {
    return null;
  }
  try {
    return normalize(await native.checkUpdate());
  } catch {
    return null;
  }
}

/**
 * Downloads and installs, then the host restarts the app: this promise usually never settles on
 * success, because the process is gone. Callers treat a rejection as the only failure signal.
 */
export async function installDesktopUpdate(info: DesktopUpdateInfo): Promise<void> {
  if (!desktopUpdateAvailable || native?.applyUpdate === undefined) {
    throw new Error('desktop update is not available');
  }
  await native.applyUpdate(info.url, info.sha256);
}

/** The host's own version, for the Settings row. Null where the module is absent. */
export function desktopAppVersion(): string | null {
  const module = NativeModules as { OpenRungDesktop?: { appVersion?: unknown } };
  const version = module.OpenRungDesktop?.appVersion;
  return typeof version === 'string' && version.length > 0 ? version : null;
}
