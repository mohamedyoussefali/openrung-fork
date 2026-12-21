import { Linking, NativeEventEmitter, NativeModules } from 'react-native';

import { OpenRungVpn } from '../native/OpenRungVpn';
import type { ConnectionStatus } from '../native/types';
import { clearPresenceSession } from './presence';

/**
 * In-app updater for the forced-update screen.
 *
 * The screen downloads the APK itself and hands it to Android's installer, so the user never has
 * to find a browser download and tap it. The native half (OpenRungUpdaterModule) writes into the
 * one directory the narrow FileProvider exposes; on any platform without it we fall back to
 * opening the release URL, which keeps iOS and the desktop client working.
 */
export interface UpdateProgress {
  received: number;
  total: number;
  /** 0-100, or -1 when the server sent no Content-Length. */
  percent: number;
}

interface UpdaterModule {
  download(url: string, fileName: string): Promise<string>;
  install(filePath: string): Promise<boolean>;
}

const native = (NativeModules as { OpenRungUpdater?: UpdaterModule }).OpenRungUpdater;

export const updaterAvailable = native !== undefined;

/** Subscribe to download progress. Returns an unsubscribe function. */
export function subscribeToUpdateProgress(
  handler: (progress: UpdateProgress) => void,
): () => void {
  if (native === undefined) {
    return () => {};
  }
  const emitter = new NativeEventEmitter(NativeModules.OpenRungUpdater);
  const subscription = emitter.addListener('OpenRungUpdaterProgress', handler);
  return () => subscription.remove();
}

/**
 * Bring the app to a state where an install is safe.
 *
 * Updating with the tunnel up is the one case that can leave a mess: the installer kills this
 * process, so an in-flight engine teardown never finishes and the server keeps a session open for
 * a device that no longer exists. The order is therefore:
 *
 *   1. end presence (stops the heartbeat, tells the server the tunnel is down, closes the session)
 *   2. stop the VpnService and wait for it to report DISCONNECTED
 *   3. only then download and hand off to the installer
 *
 * The new build then starts from nothing: password screen, then connect. Runs at most once per
 * process, so a fallback path that also calls it cannot tear down twice.
 */
let teardown: Promise<void> | null = null;

export function stopTunnelForUpdate(): Promise<void> {
  if (teardown !== null) {
    return teardown;
  }
  teardown = (async () => {
    await clearPresenceSession();
    try {
      await OpenRungVpn.disconnect();
    } catch {
      // Already down, or no tunnel was running: nothing to wait for.
    }
    await waitForDisconnected(6000);
  })();
  return teardown;
}

const SETTLED: readonly string[] = ['disconnected', 'failed'];

async function waitForDisconnected(timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const state = (await OpenRungVpn.getState()) as { status?: ConnectionStatus | string };
      if (state.status !== undefined && SETTLED.includes(String(state.status))) {
        return;
      }
    } catch {
      return;
    }
    await new Promise<void>(resolve => setTimeout(() => resolve(), 250));
  }
  // Timed out: the installer is still allowed to run. The session is already closed server-side,
  // so nothing is left holding a tunnel open.
}

/**
 * Download the APK and open the system installer. Resolves once the installer has been launched:
 * the screen stays in front of the app, and the installed build clears the version floor on the
 * next launch.
 */
export async function downloadAndInstall(url: string, fileName: string): Promise<void> {
  if (native === undefined) {
    await Linking.openURL(url);
    return;
  }
  const filePath = await native.download(url, fileName);
  await native.install(filePath);
}

/** "12.4 MB" style size, for the progress line. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '';
  }
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }
  return `${Math.max(0, Math.round(bytes / 1024))} KB`;
}
