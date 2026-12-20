import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules } from 'react-native';

/**
 * Device identity for the login gate.
 *
 * The server binds one password to one device and refuses a second one, so the app has to send a
 * stable per-install id plus a human-readable model. Android supplies both from the native
 * `ForkDeviceInfo` module (Settings.Secure.ANDROID_ID and Build.MODEL). Every other platform —
 * iOS, the desktop shell, Jest — falls back to a random id persisted in AsyncStorage, which is
 * enough to exercise the flow but is NOT a hardware identity: an app reinstall gets a new one.
 *
 * Android 10+ hides the hardware serial from apps, so ANDROID_ID is the strongest identifier
 * available without privileged access. It survives app updates and is reset by a factory reset.
 */

export interface ForkDeviceInfo {
  /** Stable per-install identifier sent to app_login as p_device_id. */
  deviceId: string;
  /** "Manufacturer Model", for the operator's device list. */
  model: string;
  /** Installed versionCode (BuildConfig.VERSION_CODE); 0 when the platform cannot report it. */
  versionCode: number;
  /** Installed versionName (BuildConfig.VERSION_NAME); '' when unavailable. */
  versionName: string;
}

interface NativeDeviceInfoResult {
  deviceId?: string;
  model?: string;
  versionCode?: number;
  versionName?: string;
}

interface ForkDeviceInfoNativeModule {
  getDeviceInfo(): Promise<NativeDeviceInfoResult>;
}

const FALLBACK_ID_STORAGE_KEY = 'openrung.fork.deviceId';

function nativeModule(): ForkDeviceInfoNativeModule | null {
  const modules = NativeModules as Record<string, ForkDeviceInfoNativeModule | undefined>;
  const candidate = modules.ForkDeviceInfo;
  return candidate != null && typeof candidate.getDeviceInfo === 'function' ? candidate : null;
}

/** Random 128-bit hex id for platforms without the native module. */
function randomDeviceId(): string {
  let id = '';
  for (let i = 0; i < 16; i += 1) {
    id += Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, '0');
  }
  return `fallback-${id}`;
}

async function fallbackDeviceId(): Promise<string> {
  try {
    const stored = await AsyncStorage.getItem(FALLBACK_ID_STORAGE_KEY);
    if (stored !== null && stored.length > 0) {
      return stored;
    }
    const created = randomDeviceId();
    await AsyncStorage.setItem(FALLBACK_ID_STORAGE_KEY, created);
    return created;
  } catch {
    // Storage unavailable: a per-session id still lets the flow run (the server will treat each
    // launch as a new device, which is the honest outcome).
    return randomDeviceId();
  }
}

/**
 * Reads the device identity. Never throws: a native failure degrades to the persisted fallback id
 * so the user sees a login screen instead of a crash.
 */
export async function getDeviceInfo(): Promise<ForkDeviceInfo> {
  const module = nativeModule();
  if (module !== null) {
    try {
      const result = await module.getDeviceInfo();
      const deviceId = typeof result.deviceId === 'string' ? result.deviceId.trim() : '';
      if (deviceId.length > 0) {
        return {
          deviceId,
          model: typeof result.model === 'string' ? result.model : '',
          versionCode: typeof result.versionCode === 'number' ? result.versionCode : 0,
          versionName: typeof result.versionName === 'string' ? result.versionName : '',
        };
      }
    } catch {
      // Fall through to the persisted id.
    }
  }
  return {
    deviceId: await fallbackDeviceId(),
    model: '',
    versionCode: 0,
    versionName: '',
  };
}
