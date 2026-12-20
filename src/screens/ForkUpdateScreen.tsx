import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStrings } from '../i18n';
import { edgePadding, layout } from '../layout';
import { monoFont, palette, tokens } from '../theme';

/**
 * The blocking screen. It sits ABOVE the password gate: a build below the minimum supported
 * version code never reaches the password field, so an outdated client cannot get in at all.
 *
 * Unlike upstream's UpdateRequiredScreen there is deliberately no "Continue anyway": the operator
 * of this fork controls every client, and the whole point of the floor is that an old build must
 * not keep talking to the server. The only action is the update.
 */

interface ForkUpdateScreenProps {
  installedLabel: string;
  latestLabel: string;
  notes: string | null;
  onUpdate: () => void;
}

export function ForkUpdateScreen({
  installedLabel,
  latestLabel,
  notes,
  onUpdate,
}: ForkUpdateScreenProps): React.JSX.Element {
  const s = useStrings();
  const insets = useSafeAreaInsets();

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
        <View style={styles.footer}>
          <Pressable
            onPress={onUpdate}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonLabel}>{s.forkUpdateAction}</Text>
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
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
  },
  after: {
    color: palette.relayLine,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 20,
  },
  notes: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    gap: 10,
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
    elevation: 6,
  },
  buttonLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});
