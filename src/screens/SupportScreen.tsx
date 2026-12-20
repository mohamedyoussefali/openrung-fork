import React, { useCallback } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '../i18n';
import { edgePadding, layout, useTabSceneColumns } from '../layout';
import { monoFont, palette, tokens } from '../theme';
import { SUPPORT_CONTACTS, telUrl, whatsappUrl, type SupportContact } from '../fork/support';

/**
 * «الدعم الفني» tab. Two numbers, each with a call action and a WhatsApp action — nothing else,
 * as the operator asked. The only other row is the open-source licences, kept because the app
 * ships third-party code whose notices must stay reachable (GPL/Apache/MIT attribution).
 */

export interface SupportScreenProps {
  onOpenLicenses: () => void;
}

export function SupportScreen({ onOpenLicenses }: SupportScreenProps): React.JSX.Element {
  const s = useStrings();
  const { insets, twoColumns, contentWidth, columnWidth } = useTabSceneColumns();
  const columnStyle = { width: columnWidth };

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
      <View style={[styles.content, twoColumns && layout.twoColumns, { width: contentWidth }]}>
        <View style={[styles.column, columnStyle]}>
          <Text style={styles.title}>{s.supportTitle}</Text>
          <Text style={styles.intro}>{s.supportIntro}</Text>
          {SUPPORT_CONTACTS.map(renderContact)}
        </View>

        <View style={[styles.column, columnStyle]}>
          <Text style={styles.sectionHeader}>{s.supportLegalHeader}</Text>
          <Pressable
            onPress={onOpenLicenses}
            style={({ pressed }) => [styles.licensesRow, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <View style={styles.licensesText}>
              <Text style={styles.licensesTitle}>{s.supportLicensesRow}</Text>
              <Text style={styles.licensesSubtitle}>{s.supportLicensesSubtitle}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>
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
    gap: 24,
  },
  column: {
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
  sectionHeader: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  licensesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: palette.borderDim,
    backgroundColor: palette.panel,
    borderRadius: tokens.radiusSm,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  licensesText: {
    flex: 1,
    gap: 3,
  },
  licensesTitle: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
  },
  licensesSubtitle: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
    lineHeight: 17,
  },
  chevron: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontSize: 22,
    paddingLeft: 12,
  },
  pressed: {
    opacity: 0.85,
  },
});
