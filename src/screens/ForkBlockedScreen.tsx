import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SupportContacts } from '../components/SupportContacts';
import { useStrings } from '../i18n';
import { edgePadding } from '../layout';
import { monoFont, palette } from '../theme';

/**
 * The screen a device lands on when the server refuses it: the account was blocked, or removed.
 *
 * It sits above the password field, because there is nothing to type that would help — the block
 * is server state, not a wrong password. The server's own reason is shown when the operator wrote
 * one. "Try again" is deliberately here: unblocking is also server state, and the user should not
 * have to reinstall to find out it happened.
 */

interface ForkBlockedScreenProps {
  /** The operator's reason, when one was recorded. */
  message: string;
  onRetry: () => void;
  installedLabel: string;
}

export function ForkBlockedScreen({
  message,
  onRetry,
  installedLabel,
}: ForkBlockedScreenProps): React.JSX.Element {
  const s = useStrings();
  const insets = useSafeAreaInsets();
  const reason = message.trim();

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, edgePadding(insets, 24)]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.brand}>{s.appName}</Text>
        <Text style={styles.title}>{s.forkBlockedTitle}</Text>
        <Text style={styles.body}>{s.forkBlockedBody}</Text>
        {reason.length > 0 ? <Text style={styles.reason}>{reason}</Text> : null}
      </View>

      <Pressable
        onPress={onRetry}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.buttonLabel}>{s.forkBlockedRetry}</Text>
      </Pressable>

      <View style={styles.support}>
        <Text style={styles.supportHeader}>{s.supportTitle}</Text>
        <SupportContacts compact />
      </View>

      <Text style={styles.version}>{s.forkVersionLabel(installedLabel)}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.screen,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 22,
  },
  header: {
    gap: 10,
  },
  brand: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 26,
    letterSpacing: 2,
  },
  title: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 18,
  },
  body: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 20,
  },
  reason: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 20,
  },
  button: {
    backgroundColor: palette.terminalGreen,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 1,
  },
  pressed: {
    opacity: 0.75,
  },
  support: {
    gap: 10,
  },
  supportHeader: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  version: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 11,
    textAlign: 'center',
  },
});
