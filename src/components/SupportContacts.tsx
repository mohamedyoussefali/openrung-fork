import React, { useCallback } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '../i18n';
import { monoFont, palette, tokens } from '../theme';
import { SUPPORT_CONTACTS, telUrl, whatsappUrl, type SupportContact } from '../fork/support';

/**
 * The operator's two support numbers, each with a call action and a WhatsApp action.
 *
 * One component for both places that show them — the «الدعم الفني» tab and the password gate —
 * so the numbers and the links can never drift apart. The gate carries it because someone who
 * cannot log in is exactly the person who needs support and has no other screen to reach.
 */
export interface SupportContactsProps {
  /** Tighter type and padding for the password gate, where vertical space is scarce. */
  compact?: boolean;
}

export function SupportContacts({ compact = false }: SupportContactsProps): React.JSX.Element {
  const s = useStrings();

  const open = useCallback((url: string) => {
    Linking.openURL(url).catch(() => {
      // Ignore: no dialer, browser or WhatsApp installed.
    });
  }, []);

  const renderContact = (contact: SupportContact): React.JSX.Element => (
    <View style={[styles.card, compact && styles.cardCompact]} key={contact.international}>
      <View style={styles.numberBlock}>
        <Text style={[styles.numberLocal, compact && styles.numberLocalCompact]}>
          {contact.local}
        </Text>
        <Text style={styles.numberInternational}>{contact.international}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={() => open(telUrl(contact))}
          style={({ pressed }) => [
            styles.actionPrimary,
            compact && styles.actionCompact,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${s.supportCall} ${contact.international}`}
        >
          <Text style={[styles.actionPrimaryLabel, compact && styles.actionLabelCompact]}>
            {s.supportCall}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => open(whatsappUrl(contact))}
          style={({ pressed }) => [
            styles.actionSecondary,
            compact && styles.actionCompact,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${s.supportWhatsApp} ${contact.international}`}
        >
          <Text style={[styles.actionSecondaryLabel, compact && styles.actionLabelCompact]}>
            {s.supportWhatsApp}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return <View style={styles.list}>{SUPPORT_CONTACTS.map(renderContact)}</View>;
}

const styles = StyleSheet.create({
  list: {
    gap: 14,
  },
  card: {
    borderWidth: 1,
    borderColor: palette.borderDim,
    backgroundColor: palette.panel,
    borderRadius: tokens.radiusMd,
    padding: 16,
    gap: 14,
  },
  cardCompact: {
    padding: 12,
    gap: 10,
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
  numberLocalCompact: {
    fontSize: 16,
    letterSpacing: 0.5,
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
  actionSecondary: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.terminalGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCompact: {
    height: 36,
    borderRadius: 18,
  },
  actionPrimaryLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  actionSecondaryLabel: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  actionLabelCompact: {
    fontSize: 13,
  },
  pressed: {
    opacity: 0.85,
  },
});
