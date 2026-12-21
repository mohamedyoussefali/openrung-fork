import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ScreenHeader } from '../components/ScreenHeader';
import {
  adminAddUser,
  adminBlock,
  adminDelete,
  adminKick,
  adminOverview,
  adminRevokePassword,
  adminSetAdmin,
  adminSetPassword,
  adminUnblock,
  type AdminFailure,
  type AdminOverview,
  type AdminUser,
} from '../fork/admin';
import { useForkSession } from '../fork/session';
import { useStrings } from '../i18n';
import { monoFont, palette, tokens } from '../theme';

/**
 * The administrator dashboard, inside the app.
 *
 * What it can do is exactly what the server lets a session whose user has is_admin do: list who is
 * online, add people, block, unblock, disconnect, change or revoke a password, delete an account,
 * and hand the administrator flag to someone else. Every button here is a request; the decision is
 * made in Postgres from this session id (app_admin_* functions in fork/openrung_supabase.sql), so
 * a normal user who somehow reaches this screen gets 'not_admin' on every call.
 *
 * Block, disconnect, revoke and delete ask first: they take a working tunnel away from a person.
 */

interface AdminScreenProps {
  onBack: () => void;
}

type Phase = 'loading' | 'ready' | 'error' | 'forbidden';

interface Confirmation {
  title: string;
  body: string;
  run: () => Promise<void>;
}

export function AdminScreen({ onBack }: AdminScreenProps): React.JSX.Element {
  const s = useStrings();
  const session = useForkSession();
  const sessionId = session?.id ?? '';

  const [phase, setPhase] = useState<Phase>('loading');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const [passwordFor, setPasswordFor] = useState<AdminUser | null>(null);
  const [passwordValue, setPasswordValue] = useState('');
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const failureText = useCallback(
    (reason: AdminFailure): string => {
      switch (reason) {
        case 'not_admin':
          return s.adminNotAllowed;
        case 'self':
          return s.adminSelf;
        case 'exists':
          return s.adminExists;
        case 'network':
          return s.adminFailed;
        default:
          return s.adminFailed;
      }
    },
    [s],
  );

  const load = useCallback(async () => {
    if (sessionId.length === 0) {
      setPhase('forbidden');
      return;
    }
    const result = await adminOverview(sessionId);
    if (result.ok) {
      setData(result.value);
      setPhase('ready');
      return;
    }
    setPhase(result.reason === 'not_admin' ? 'forbidden' : 'error');
  }, [sessionId]);

  useEffect(() => {
    load().catch(() => setPhase('error'));
  }, [load]);

  /** Runs one admin action, then refreshes the list so the screen never shows stale state. */
  const perform = useCallback(
    async (action: () => Promise<{ ok: true } | { ok: false; reason: AdminFailure }>, done?: string) => {
      setBusy(true);
      setNotice(null);
      const result = await action();
      setBusy(false);
      setNotice(result.ok ? (done ?? s.adminDone) : failureText(result.reason));
      await load().catch(() => {});
    },
    [failureText, load, s.adminDone],
  );

  const idleLabel = useCallback(
    (seconds: number | null): string => {
      if (seconds === null) {
        return s.adminLastSeen;
      }
      if (seconds < 90) {
        return s.adminIdleNow;
      }
      return s.adminIdleMinutes(Math.round(seconds / 60));
    },
    [s],
  );

  const me = data?.me ?? '';
  const users = useMemo(() => data?.users ?? [], [data]);
  const online = useMemo(() => data?.online ?? [], [data]);

  const askBlock = (user: AdminUser) =>
    setConfirm({
      title: s.adminConfirmTitle,
      body: s.adminConfirmBlock(user.name),
      run: () => perform(() => adminBlock(sessionId, user.id, '')),
    });

  const askKick = (user: AdminUser) =>
    setConfirm({
      title: s.adminConfirmTitle,
      body: s.adminConfirmKick(user.name),
      run: () => perform(() => adminKick(sessionId, user.id)),
    });

  const askDelete = (user: AdminUser) =>
    setConfirm({
      title: s.adminConfirmTitle,
      body: s.adminConfirmDelete(user.name),
      run: () => perform(() => adminDelete(sessionId, user.id)),
    });

  const askRevoke = (user: AdminUser) =>
    setConfirm({
      title: s.adminConfirmTitle,
      body: s.adminConfirmRevoke(user.name),
      run: () => perform(() => adminRevokePassword(sessionId, user.id)),
    });

  return (
    <View style={styles.root}>
      <ScreenHeader title={s.adminTitle} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        {phase === 'loading' ? (
          <View style={styles.center}>
            <ActivityIndicator color={palette.terminalGreen} />
          </View>
        ) : phase === 'forbidden' ? (
          <Text style={styles.message}>{s.adminNotAllowed}</Text>
        ) : phase === 'error' ? (
          <View style={styles.center}>
            <Text style={styles.message}>{s.adminFailed}</Text>
            <Pressable
              onPress={() => {
                setPhase('loading');
                load().catch(() => setPhase('error'));
              }}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryLabel}>{s.adminRefresh}</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {notice !== null ? <Text style={styles.notice}>{notice}</Text> : null}

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>{s.adminOnlineHeader.toUpperCase()}</Text>
              <Pressable
                onPress={() => {
                  load().catch(() => {});
                }}
                disabled={busy}
                style={({ pressed }) => [styles.refresh, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={styles.refreshLabel}>{s.adminRefresh}</Text>
              </Pressable>
            </View>

            {online.length === 0 ? (
              <Text style={styles.empty}>{s.adminEmptyOnline}</Text>
            ) : (
              online.map(entry => (
                <View key={`online-${entry.id}`} style={styles.card}>
                  <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>{entry.name}</Text>
                    <Text style={styles.cardMeta}>
                      {[entry.deviceModel ?? '', idleLabel(entry.idleSeconds)]
                        .filter(part => part.length > 0)
                        .join(' · ')}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      askKick({
                        id: entry.id,
                        name: entry.name,
                        status: 'active',
                        isAdmin: false,
                        deviceModel: entry.deviceModel,
                        lastSeenAt: entry.lastSeenAt,
                        boundAt: null,
                        online: true,
                        idleSeconds: entry.idleSeconds,
                      })
                    }
                    disabled={busy}
                    style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                  >
                    <Text style={styles.smallButtonLabel}>{s.adminActionKick}</Text>
                  </Pressable>
                </View>
              ))
            )}

            <Text style={[styles.sectionHeader, styles.sectionSpacing]}>
              {s.adminUsersHeader.toUpperCase()}
            </Text>

            {users.length === 0 ? (
              <Text style={styles.empty}>{s.adminEmptyUsers}</Text>
            ) : (
              users.map(user => {
                const isSelf = user.id === me;
                return (
                  <View key={`user-${user.id}`} style={styles.card}>
                    <View style={styles.cardText}>
                      <View style={styles.titleRow}>
                        <Text style={styles.cardTitle}>{user.name}</Text>
                        {user.isAdmin ? (
                          <Text style={[styles.badge, styles.badgeAdmin]}>
                            {s.adminBadgeAdmin}
                          </Text>
                        ) : null}
                        <Text
                          style={[
                            styles.badge,
                            user.status === 'active' ? styles.badgeOnline : styles.badgeBlocked,
                          ]}
                        >
                          {user.status === 'active' ? s.adminBadgeOnline : s.adminBadgeBlocked}
                        </Text>
                      </View>
                      <Text style={styles.cardMeta}>
                        {[user.deviceModel ?? '', idleLabel(user.idleSeconds)]
                          .filter(part => part.length > 0)
                          .join(' · ')}
                      </Text>
                    </View>

                    <View style={styles.actions}>
                      {user.status === 'active' ? (
                        <Pressable
                          onPress={() => askBlock(user)}
                          disabled={busy || isSelf}
                          style={({ pressed }) => [
                            styles.smallButton,
                            (busy || isSelf) && styles.disabled,
                            pressed && styles.pressed,
                          ]}
                          accessibilityRole="button"
                        >
                          <Text style={styles.smallButtonLabel}>{s.adminActionBlock}</Text>
                        </Pressable>
                      ) : (
                        <Pressable
                          onPress={() => perform(() => adminUnblock(sessionId, user.id))}
                          disabled={busy}
                          style={({ pressed }) => [
                            styles.smallButton,
                            busy && styles.disabled,
                            pressed && styles.pressed,
                          ]}
                          accessibilityRole="button"
                        >
                          <Text style={styles.smallButtonLabel}>{s.adminActionUnblock}</Text>
                        </Pressable>
                      )}

                      <Pressable
                        onPress={() => {
                          setPasswordValue('');
                          setPasswordFor(user);
                        }}
                        disabled={busy}
                        style={({ pressed }) => [
                          styles.smallButton,
                          busy && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                      >
                        <Text style={styles.smallButtonLabel}>{s.adminActionPassword}</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => askRevoke(user)}
                        disabled={busy}
                        style={({ pressed }) => [
                          styles.smallButton,
                          busy && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                      >
                        <Text style={styles.smallButtonLabel}>{s.adminActionRevoke}</Text>
                      </Pressable>

                      <Pressable
                        onPress={() =>
                          perform(() => adminSetAdmin(sessionId, user.id, !user.isAdmin))
                        }
                        disabled={busy || (isSelf && user.isAdmin)}
                        style={({ pressed }) => [
                          styles.smallButton,
                          (busy || (isSelf && user.isAdmin)) && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                      >
                        <Text style={styles.smallButtonLabel}>
                          {user.isAdmin ? s.adminActionRemoveAdmin : s.adminActionMakeAdmin}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => askDelete(user)}
                        disabled={busy || isSelf}
                        style={({ pressed }) => [
                          styles.smallButton,
                          styles.dangerButton,
                          (busy || isSelf) && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                      >
                        <Text style={[styles.smallButtonLabel, styles.dangerLabel]}>
                          {s.adminActionDelete}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}

            <Text style={[styles.sectionHeader, styles.sectionSpacing]}>
              {s.adminAddHeader.toUpperCase()}
            </Text>
            <View style={styles.card}>
              <View style={styles.form}>
                <TextInput
                  value={newName}
                  onChangeText={setNewName}
                  placeholder={s.adminNamePlaceholder}
                  placeholderTextColor={palette.dimText}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder={s.adminPasswordPlaceholder}
                  placeholderTextColor={palette.dimText}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                  style={styles.input}
                />
                <Pressable
                  onPress={async () => {
                    const name = newName.trim();
                    const password = newPassword;
                    if (name.length === 0 || password.length === 0) {
                      return;
                    }
                    await perform(
                      () => adminAddUser(sessionId, name, password),
                      s.adminAdded,
                    );
                    setNewName('');
                    setNewPassword('');
                  }}
                  disabled={busy || newName.trim().length === 0 || newPassword.length === 0}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    (busy || newName.trim().length === 0 || newPassword.length === 0) &&
                      styles.disabled,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryLabel}>{s.adminAddAction}</Text>
                </Pressable>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <Modal visible={confirm !== null} transparent animationType="fade" onRequestClose={() => setConfirm(null)}>
        <Pressable style={styles.backdrop} onPress={() => setConfirm(null)}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>{confirm?.title ?? ''}</Text>
            <Text style={styles.dialogBody}>{confirm?.body ?? ''}</Text>
            <View style={styles.dialogActions}>
              <Pressable
                onPress={() => setConfirm(null)}
                style={({ pressed }) => [styles.dialogButton, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={styles.dialogButtonLabel}>{s.adminConfirmNo}</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const action = confirm;
                  setConfirm(null);
                  if (action !== null) {
                    action.run().catch(() => {});
                  }
                }}
                style={({ pressed }) => [
                  styles.dialogButton,
                  styles.dialogDanger,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
              >
                <Text style={[styles.dialogButtonLabel, styles.dangerLabel]}>
                  {s.adminConfirmYes}
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={passwordFor !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPasswordFor(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setPasswordFor(null)}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>
              {s.adminPasswordTitle(passwordFor?.name ?? '')}
            </Text>
            <TextInput
              value={passwordValue}
              onChangeText={setPasswordValue}
              placeholder={s.adminPasswordPlaceholder}
              placeholderTextColor={palette.dimText}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              style={styles.input}
            />
            <View style={styles.dialogActions}>
              <Pressable
                onPress={() => setPasswordFor(null)}
                style={({ pressed }) => [styles.dialogButton, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={styles.dialogButtonLabel}>{s.adminConfirmNo}</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const target = passwordFor;
                  const value = passwordValue;
                  setPasswordFor(null);
                  setPasswordValue('');
                  if (target !== null && value.length > 0) {
                    perform(() => adminSetPassword(sessionId, target.id, value)).catch(() => {});
                  }
                }}
                disabled={passwordValue.length === 0}
                style={({ pressed }) => [
                  styles.dialogButton,
                  passwordValue.length === 0 && styles.disabled,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
              >
                <Text style={styles.dialogButtonLabel}>{s.adminPasswordSave}</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.screen,
  },
  content: {
    padding: 20,
    gap: 12,
  },
  center: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 40,
  },
  message: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
  notice: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontSize: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 11,
    letterSpacing: 2,
  },
  sectionSpacing: {
    marginTop: 18,
  },
  refresh: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: tokens.radiusSm,
    borderWidth: 1,
    borderColor: palette.borderDim,
  },
  refreshLabel: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 11,
  },
  empty: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
    lineHeight: 18,
  },
  card: {
    backgroundColor: palette.panel,
    borderRadius: tokens.radiusMd,
    borderWidth: 1,
    borderColor: palette.borderDim,
    padding: 12,
    gap: 10,
  },
  cardText: {
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardTitle: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
  },
  cardMeta: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 11,
  },
  badge: {
    fontFamily: monoFont,
    fontSize: 10,
    letterSpacing: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  badgeAdmin: {
    color: palette.terminalGreen,
    backgroundColor: 'rgba(0,255,140,0.12)',
  },
  badgeOnline: {
    color: palette.terminalGreen,
    backgroundColor: 'rgba(0,255,140,0.08)',
  },
  badgeBlocked: {
    color: palette.consoleError,
    backgroundColor: 'rgba(255,90,90,0.12)',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  smallButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: tokens.radiusSm,
    borderWidth: 1,
    borderColor: palette.borderDim,
  },
  smallButtonLabel: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 11,
  },
  dangerButton: {
    borderColor: palette.consoleError,
  },
  dangerLabel: {
    color: palette.consoleError,
  },
  primaryButton: {
    backgroundColor: palette.terminalGreen,
    borderRadius: tokens.radiusSm,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  primaryLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 1,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
  form: {
    gap: 10,
  },
  input: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 14,
    borderWidth: 1,
    borderColor: palette.borderDim,
    borderRadius: tokens.radiusSm,
    paddingHorizontal: 12,
    paddingVertical: 10,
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
    maxWidth: 420,
    backgroundColor: palette.panel,
    borderRadius: tokens.radiusMd,
    borderWidth: 1,
    borderColor: palette.borderDim,
    padding: 18,
    gap: 12,
  },
  dialogTitle: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 15,
  },
  dialogBody: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
    lineHeight: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  dialogButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: tokens.radiusSm,
    borderWidth: 1,
    borderColor: palette.borderDim,
  },
  dialogDanger: {
    borderColor: palette.consoleError,
  },
  dialogButtonLabel: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 12,
    letterSpacing: 1,
  },
});
