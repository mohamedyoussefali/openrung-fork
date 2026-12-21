import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '../i18n';
import { monoFont, palette, tokens } from '../theme';
import {
  checkForDesktopUpdate,
  desktopUpdateAvailable,
  installDesktopUpdate,
  type DesktopUpdateInfo,
} from '../fork/desktopUpdate';

/**
 * Desktop update notice.
 *
 * The desktop client has no installer, so its host replaces the binary itself (see
 * src/fork/desktopUpdate.ts). This is only the notice: on launch, and once every few hours, ask
 * the host whether a newer build is published; when one is, say so in a bar above the tabs and
 * offer the one button that matters.
 *
 * Nothing here renders on a phone, and a failed check renders nothing at all: an update nobody
 * asked for must never get in the way of connecting.
 */

const RECHECK_MS = 6 * 60 * 60 * 1000;

type Phase = 'idle' | 'installing' | 'failed';

export function DesktopUpdateBanner(): React.JSX.Element | null {
  const s = useStrings();
  const [update, setUpdate] = useState<DesktopUpdateInfo | null>(null);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');

  const check = useCallback(() => {
    checkForDesktopUpdate()
      .then(info => {
        if (info !== null && info.available) {
          setUpdate(info);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!desktopUpdateAvailable) {
      return undefined;
    }
    check();
    const timer = setInterval(check, RECHECK_MS);
    return () => clearInterval(timer);
  }, [check]);

  const install = useCallback(async () => {
    if (update === null) {
      return;
    }
    if (!update.supported) {
      // An installed package or a bundle this build cannot replace: hand the download over.
      Linking.openURL(update.url).catch(() => {});
      setOpen(false);
      return;
    }
    setPhase('installing');
    try {
      await installDesktopUpdate(update);
      // The host restarts the app; if it returns, the swap did not happen.
    } catch {
      setPhase('failed');
    }
  }, [update]);

  if (!desktopUpdateAvailable || update === null) {
    return null;
  }

  return (
    <>
      <View style={styles.bar} pointerEvents="box-none">
        <View style={styles.card}>
          <Text style={styles.text} numberOfLines={2}>
            {s.desktopUpdateAvailable(update.version)}
          </Text>
          <Pressable
            onPress={() => setOpen(true)}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.actionLabel}>{s.desktopUpdateAction}</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.title}>{s.desktopUpdateAvailable(update.version)}</Text>
            <Text style={styles.body}>
              {update.notes.trim().length > 0 ? update.notes : s.desktopUpdateBody}
            </Text>
            {!update.supported ? <Text style={styles.body}>{update.reason}</Text> : null}
            {phase === 'installing' ? (
              <Text style={styles.body}>{s.desktopUpdateInstalling}</Text>
            ) : null}
            {phase === 'failed' ? <Text style={styles.error}>{s.desktopUpdateFailed}</Text> : null}
            <View style={styles.actions}>
              <Pressable
                onPress={() => {
                  setOpen(false);
                  setPhase('idle');
                }}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={styles.buttonLabel}>{s.desktopUpdateLater}</Text>
              </Pressable>
              <Pressable
                onPress={install}
                disabled={phase === 'installing'}
                style={({ pressed }) => [
                  styles.button,
                  styles.primary,
                  phase === 'installing' && styles.disabled,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
              >
                <Text style={[styles.buttonLabel, styles.primaryLabel]}>
                  {update.supported ? s.desktopUpdateInstall : s.desktopUpdateDownload}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: 10,
    paddingHorizontal: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: palette.panel,
    borderColor: palette.borderDim,
    borderWidth: 1,
    borderRadius: tokens.radiusMd,
    paddingVertical: 10,
    paddingHorizontal: 14,
    maxWidth: 720,
  },
  text: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 12,
    flexShrink: 1,
  },
  action: {
    backgroundColor: palette.terminalGreen,
    borderRadius: tokens.radiusSm,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 12,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: palette.panel,
    borderColor: palette.borderDim,
    borderWidth: 1,
    borderRadius: tokens.radiusMd,
    padding: 20,
    gap: 12,
  },
  title: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 16,
  },
  body: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 20,
  },
  error: {
    color: palette.consoleError,
    fontFamily: monoFont,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    borderRadius: tokens.radiusSm,
    borderWidth: 1,
    borderColor: palette.borderDim,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  primary: {
    backgroundColor: palette.terminalGreen,
    borderColor: palette.terminalGreen,
  },
  buttonLabel: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 12,
    letterSpacing: 1,
  },
  primaryLabel: {
    color: palette.onGreenText,
    fontWeight: 'bold',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.75,
  },
});
