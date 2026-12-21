import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { SupportContacts } from '../components/SupportContacts';
import { useStrings } from '../i18n';
import { edgePadding, useTabSceneColumns } from '../layout';
import { monoFont, palette, tokens } from '../theme';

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

  return (
    <ScrollView style={styles.root} contentContainerStyle={edgePadding(insets, 24)}>
      <View style={[styles.content, { width: contentWidth }]}>
        <Text style={styles.title}>{s.supportTitle}</Text>
        <Text style={styles.intro}>{s.supportIntro}</Text>
        <SupportContacts />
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
});
