import { Linking, NativeEventEmitter, NativeModules } from 'react-native';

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
