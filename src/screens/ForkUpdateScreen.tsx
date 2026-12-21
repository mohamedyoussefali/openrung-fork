import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStrings } from '../i18n';
import { edgePadding, layout } from '../layout';
import { monoFont, palette, tokens } from '../theme';
import {
  downloadAndInstall,
  formatBytes,
  stopTunnelForUpdate,
  subscribeToUpdateProgress,
  updaterAvailable,
  type UpdateProgress,
} from '../fork/updater';

/**
 * The blocking screen. It sits ABOVE the password gate: a build below the minimum supported
 * version code never reaches the password field, so an outdated client cannot get in at all.
 *
 * The update runs inside the app: one tap starts the download, the bar shows real byte progress,
 * and the finished APK is handed straight to Android's installer. There is no browser step and
 * deliberately no "Continue anyway" - the operator of this fork controls every client, and the
 * whole point of the floor is that an old build must not keep talking to the server.
 */

type Phase = 'idle' | 'stopping' | 'downloading' | 'installing' | 'failed';

interface ForkUpdateScreenProps {
  installedLabel: string;
  latestLabel: string;
  notes: string | null;
  /** Where the signed manifest points at the APK; the fallback opener uses it too. */
  downloadUrl: string;
  /** Browser fallback for platforms without the in-app updater. */
  onUpdate: () => void;
}

export function ForkUpdateScreen({
  installedLabel,
  latestLabel,
  notes,
  downloadUrl,
  onUpdate,
}: ForkUpdateScreenProps): React.JSX.Element {
  const s = useStrings();
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState<UpdateProgress | null>(null);

  useEffect(() => {
    if (phase !== 'downloading') {
      return undefined;
    }
    return subscribeToUpdateProgress(setProgress);
  }, [phase]);

  const start = useCallback(async () => {
    // An install kills this process, so the tunnel has to be down before the download starts:
    // stop the VpnService, close the session server-side, and only then fetch the APK. The new
    // build comes up with no tunnel and no session, and asks for the password again.
    setProgress(null);
    setPhase('stopping');
    await stopTunnelForUpdate();
    if (!updaterAvailable) {
      onUpdate();
      return;
    }
    setPhase('downloading');
    try {
      const fileName = `openrung-${latestLabel.replace(/[^0-9A-Za-z._-]+/g, '_')}.apk`;
      await downloadAndInstall(downloadUrl, fileName);
      setPhase('installing');
    } catch {
      setPhase('failed');
    }
  }, [downloadUrl, latestLabel, onUpdate]);

  const percent =
    progress !== null && progress.percent >= 0 ? Math.min(100, Math.round(progress.percent)) : null;
  const busy = phase === 'stopping' || phase === 'downloading' || phase === 'installing';

  return (
    <View style={[styles.root, edgePadding(insets, 24)]}>
      <View style={[styles.content, layout.column]}>
        <View style={styles.body}>
          <Text style={styles.title}>{s.forkUpdateTitle}</Text>
          <Text style={styles.message}>{s.forkUpdateBody}</Text>
          <Text style={styles.versions}>
            {s.forkUpdateVersionTransition(installedLabel, latestLabel)}
          </Text>
          <Text style={styles.after}>{s.forkUpdateAfterInstall}</Text>
          {notes !== null ? <Text style={styles.notes}>{notes}</Text> : null}
        </View>

        {phase !== 'idle' ? (
          <View style={styles.progressBlock}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${percent === null ? 4 : Math.max(4, percent)}%` },
                ]}
              />
            </View>
            <Text style={styles.progressLabel}>
              {phase === 'stopping'
                ? s.forkUpdateStoppingTunnel
                : phase === 'downloading'
                  ? s.forkUpdateDownloading(percent === null ? 0 : percent)
                  : phase === 'installing'
                    ? s.forkUpdateInstalling
                    : s.forkUpdateDownloadFailed}
            </Text>
            {phase === 'downloading' && progress !== null && progress.total > 0 ? (
              <Text style={styles.progressSize}>
                {s.forkUpdateSize(formatBytes(progress.received), formatBytes(progress.total))}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.footer}>
          <Pressable
            onPress={start}
            disabled={busy}
            style={({ pressed }) => [styles.button, busy && styles.buttonBusy, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonLabel}>
              {phase === 'failed' ? s.forkUpdateRetry : s.forkUpdateAction}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.screen,
  },
  content: {
    flex: 1,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: 14,
  },
  title: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 24,
    letterSpacing: 0.5,
    textShadowColor: tokens.glowSoft,
    textShadowRadius: 12,
  },
  message: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 14,
    lineHeight: 21,
  },
  versions: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
  },
  after: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 19,
  },
  notes: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 19,
  },
  progressBlock: {
    gap: 8,
    paddingBottom: 16,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.panel,
    borderWidth: 1,
    borderColor: palette.borderDim,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: palette.terminalGreen,
  },
  progressLabel: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 13,
  },
  progressSize: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
  },
  footer: {
    paddingBottom: 8,
  },
  button: {
    height: 52,
    borderRadius: 26,
    backgroundColor: palette.terminalGreen,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: tokens.glow,
    shadowOpacity: 1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  buttonBusy: {
    opacity: 0.6,
  },
  buttonLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
});
