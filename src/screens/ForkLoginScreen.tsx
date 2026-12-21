import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SupportContacts } from '../components/SupportContacts';
import type { LoginFailureReason } from '../fork/supabase';
import type { ForkUpdateState } from '../fork/updateManifest';
import { pickReleaseNotes } from '../fork/updateManifest';
import { resolveLanguage, useLanguage, useStrings } from '../i18n';
import { edgePadding } from '../layout';
import { monoFont, palette, tokens } from '../theme';

/**
 * The password gate in front of the connect screen. One field, one button — the whole contract is
 * "type the password you were given". The server decides: wrong password, disabled account,
 * password already tied to another phone, or already live on another device each get their own
 * message, because "it did not work" would leave the user with nothing to act on.
 */

interface ForkLoginScreenProps {
  onUnlock: (password: string) => void;
  submitting: boolean;
  error: LoginFailureReason | null;
  /** A server-side notice carried over from the tunnel (e.g. the password was changed). */
  gateNotice?: string | null;
  notice: ForkUpdateState | null;
  onUpdateNow: () => void;
  onDismissNotice: () => void;
  /** "1.0.3 (24)" — shown small at the bottom so support can ask for it. */
  installedLabel: string;
}

export function ForkLoginScreen({
  onUnlock,
  submitting,
  error,
  gateNotice,
  notice,
  onUpdateNow,
  onDismissNotice,
  installedLabel,
}: ForkLoginScreenProps): React.JSX.Element {
  const s = useStrings();
  const { languageTag } = useLanguage();
  const tag = resolveLanguage(languageTag);
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const errorText = ((): string | null => {
    switch (error) {
      case 'invalid':
        return s.forkLoginInvalid;
      case 'blocked':
        return s.forkLoginBlocked;
      case 'other_device':
        return s.forkLoginOtherDevice;
      case 'already_online':
        return s.forkLoginAlreadyOnline;
      case 'network':
        return s.forkLoginNetwork;
      case 'not_configured':
        return s.forkLoginNotConfigured;
      default:
        return null;
    }
  })();

  const submit = () => {
    if (submitting || password.length === 0) {
      return;
    }
    onUnlock(password);
  };

  const noticeNotes = notice === null ? null : pickReleaseNotes(notice.releaseNotes, tag);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, edgePadding(insets, 24)]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.brand}>{s.appName}</Text>
        <Text style={styles.title}>{s.forkPasswordTitle}</Text>
        <Text style={styles.body}>{s.forkPasswordBody}</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputRow}>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={s.forkPasswordPlaceholder}
            placeholderTextColor={palette.dimText}
            secureTextEntry={!visible}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            spellCheck={false}
            editable={!submitting}
            onSubmitEditing={submit}
            returnKeyType="go"
            style={styles.input}
            accessibilityLabel={s.forkPasswordPlaceholder}
          />
          <Pressable
            onPress={() => setVisible(current => !current)}
            style={({ pressed }) => [styles.reveal, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.revealLabel}>
              {visible ? s.forkPasswordHide : s.forkPasswordShow}
            </Text>
          </Pressable>
        </View>

        {gateNotice !== null && gateNotice !== undefined && gateNotice.length > 0 ? (
          <Text style={styles.error}>{gateNotice}</Text>
        ) : null}

        {errorText !== null ? <Text style={styles.error}>{errorText}</Text> : null}

        <Pressable
          onPress={submit}
          disabled={submitting || password.length === 0}
          style={({ pressed }) => [
            styles.button,
            (submitting || password.length === 0) && styles.buttonDisabled,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          {submitting ? (
            <ActivityIndicator color={palette.onGreenText} />
          ) : (
            <Text style={styles.buttonLabel}>{s.forkPasswordAction}</Text>
          )}
        </Pressable>
      </View>

      {notice !== null ? (
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>{s.forkUpdateOptionalTitle}</Text>
          <Text style={styles.noticeBody}>
            {notice.latestVersionName.length > 0
              ? s.forkUpdateOptionalBody(notice.latestVersionName)
              : s.forkUpdateOptionalBody(String(notice.latestVersionCode ?? ''))}
          </Text>
          {noticeNotes !== null ? <Text style={styles.noticeNotes}>{noticeNotes}</Text> : null}
          <View style={styles.noticeActions}>
            <Pressable
              onPress={onUpdateNow}
              style={({ pressed }) => [styles.noticeButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.noticeButtonLabel}>{s.forkUpdateActionShort}</Text>
            </Pressable>
            <Pressable
              onPress={onDismissNotice}
              style={({ pressed }) => [styles.noticeLater, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.noticeLaterLabel}>{s.forkUpdateLater}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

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
  header: {
    gap: 8,
  },
  brand: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
    letterSpacing: 3,
    textTransform: 'uppercase',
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
  body: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 14,
    lineHeight: 21,
  },
  form: {
    gap: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.borderDim,
    borderRadius: tokens.radiusSm,
    backgroundColor: palette.panel,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 16,
    paddingVertical: 14,
  },
  reveal: {
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  revealLabel: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
  },
  error: {
    color: palette.consoleError,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 19,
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
  buttonDisabled: {
    backgroundColor: palette.borderDim,
  },
  buttonLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 1,
  },
  notice: {
    borderWidth: 1,
    borderColor: tokens.glassBorder,
    backgroundColor: tokens.glass,
    borderRadius: tokens.radiusMd,
    padding: 14,
    gap: 6,
  },
  noticeTitle: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
  },
  noticeBody: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 19,
  },
  noticeNotes: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
    lineHeight: 18,
  },
  noticeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 4,
  },
  noticeButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: palette.terminalGreen,
  },
  noticeButtonLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  noticeLater: {
    paddingVertical: 8,
  },
  noticeLaterLabel: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
  },
  version: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 11,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
