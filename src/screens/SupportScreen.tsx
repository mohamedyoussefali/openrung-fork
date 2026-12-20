import React, { useCallback } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '../i18n';
import { edgePadding, useTabSceneColumns } from '../layout';
import { monoFont, palette, tokens } from '../theme';
import { SUPPORT_CONTACTS, telUrl, whatsappUrl, type SupportContact } from '../fork/support';

/**
 * «الدعم الفني» tab. Two numbers, each with a call action and a WhatsApp action — nothing else,
 * as the operator asked. The legal section that used to sit beside them (and the open-source
 * licences row it held) was removed at his request; the licence texts themselves stay in the
 * repository (src/licenses/notices.ts, THIRD_PARTY_NOTICES.md, LICENSE) and are simply not
 * surfaced in the app.
 */

export function SupportScreen(): React.JSX.Element {
  const s = useStrings();
  const { insets, contentWidth } = useTabSceneColumns();

  const open = useCallback((url: string) => {
    Linking.openURL(url).catch(() => {
      // Ignore: no dialer, browser or WhatsApp installed.
    });
  }, []);

  const renderContact = (contact: SupportContact): React.JSX.Element => (
    <View style={styles.card} key={contact.international}>
      <View style={styles.numberBlock}>
        <Text style={styles.numberLocal}>{contact.local}</Text>
        <Text style={styles.numberInternational}>{contact.international}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={() => open(telUrl(contact))}
          style={({ pressed }) => [styles.actionPrimary, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${s.supportCall} ${contact.international}`}
        >
          <Text style={styles.actionPrimaryLabel}>{s.supportCall}</Text>
        </Pressable>
        <Pressable
          onPress={() => open(whatsappUrl(contact))}
          style={({ pressed }) => [styles.actionSecondary, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${s.supportWhatsApp} ${contact.international}`}
        >
          <Text style={styles.actionSecondaryLabel}>{s.supportWhatsApp}</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={edgePadding(insets, 24)}>
      <View style={[styles.content, { width: contentWidth }]}>
        <Text style={styles.title}>{s.supportTitle}</Text>
        <Text style={styles.intro}>{s.supportIntro}</Text>
        {SUPPORT_CONTACTS.map(renderContact)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.screen,
  },
  content: {
    gap: 14,
  },
  title: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 22,
    letterSpacing: 0.5,
    textShadowColor: tokens.glowSoft,
    textShadowRadius: 12,
  },
  intro: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 14,
    lineHeight: 21,
  },
  card: {
    borderWidth: 1,
    borderColor: palette.borderDim,
    backgroundColor: palette.panel,
    borderRadius: tokens.radiusMd,
    padding: 16,
    gap: 14,
  },
  numberBlock: {
    gap: 2,
  },
  numberLocal: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 20,
    letterSpacing: 1,
  },
  numberInternational: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionPrimary: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.terminalGreen,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: tokens.glow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  actionPrimaryLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  actionSecondary: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.terminalGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionSecondaryLabel: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
});
