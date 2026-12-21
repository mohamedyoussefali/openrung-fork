import { NativeEventEmitter, NativeModules } from 'react-native';

/**
 * In-app speed test, measured by the app itself through the running tunnel.
 *
 * Cloudflare's public speed endpoints need no account or key, are reachable through the tunnel,
 * and are what most third-party speed tests use underneath. What this measures is the path this
 * VPN gives you, not the phone's raw line speed - the screen says so in as many words.
 */
export interface SpeedProgress {
  phase: 'download' | 'upload';
  bytes: number;
  bytesPerSecond: number;
  mbps: number;
}

export interface SpeedResult {
  mbps: number;
  bytes: number;
  seconds: number;
}

export interface PingResult {
  averageMs: number;
  minMs: number;
  maxMs: number;
}

interface SpeedTestModule {
  ping(url: string, samples: number): Promise<PingResult>;
  download(url: string): Promise<SpeedResult>;
  upload(url: string, bytes: number): Promise<SpeedResult>;
}

/** A ping-sized request, a 25 MB download and a 10 MB upload: quick, and enough to be honest. */
export const SPEED_TEST = {
  pingUrl: 'https://speed.cloudflare.com/__down?bytes=0',
  downloadUrl: 'https://speed.cloudflare.com/__down?bytes=25000000',
  uploadUrl: 'https://speed.cloudflare.com/__up',
  uploadBytes: 10_000_000,
  pingSamples: 5,
} as const;

const native = (NativeModules as { OpenRungSpeedTest?: SpeedTestModule }).OpenRungSpeedTest;

export const speedTestAvailable = native !== undefined;

export function subscribeToSpeedProgress(
  handler: (progress: SpeedProgress) => void,
): () => void {
  if (native === undefined) {
    return () => {};
  }
  const emitter = new NativeEventEmitter(NativeModules.OpenRungSpeedTest);
  const subscription = emitter.addListener('OpenRungSpeedTestProgress', handler);
  return () => subscription.remove();
}

/** One full run: latency, then download, then upload. Throws on the first failed stage. */
export async function runSpeedTest(): Promise<{
  ping: PingResult;
  download: SpeedResult;
  upload: SpeedResult;
}> {
  if (native === undefined) {
    throw new Error('speed test unavailable');
  }
  const ping = await native.ping(SPEED_TEST.pingUrl, SPEED_TEST.pingSamples);
  const download = await native.download(SPEED_TEST.downloadUrl);
  const upload = await native.upload(SPEED_TEST.uploadUrl, SPEED_TEST.uploadBytes);
  return { ping, download, upload };
}

/** "12.4 Mbps" style reading, one decimal below 100 and whole numbers above it. */
export function formatMbps(mbps: number | null): string {
  if (mbps === null || !Number.isFinite(mbps) || mbps <= 0) {
    return '—';
  }
  return mbps >= 100 ? mbps.toFixed(0) : mbps.toFixed(1);
}

/** Milliseconds, whole numbers. */
export function formatMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms) || ms < 0) {
    return '—';
  }
  return String(Math.round(ms));
}
