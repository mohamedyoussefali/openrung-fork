import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, StyleSheet, Text, View } from 'react-native';

import { APP_VERSION } from '../config';
import { resolveLanguage, useLanguage, useStrings } from '../i18n';
import { ForkLoginScreen } from '../screens/ForkLoginScreen';
import { ForkUpdateScreen } from '../screens/ForkUpdateScreen';
import { monoFont, palette } from '../theme';
import { getDeviceInfo, type ForkDeviceInfo } from './deviceInfo';
import { ForkConfig } from './forkConfig';
import { heartbeat, login, logout, type LoginFailureReason } from './supabase';
import {
  loadForkUpdate,
  pickReleaseNotes,
  type ForkUpdateState,
} from './updateManifest';

/**
 * Everything the fork adds in front of the app, in one place:
 *
 *   1. boot   — read the device identity and the version file
 *   2. update — below the minimum version code: a blocking screen, before the password field
 *   3. login  — password → app_login → session, or a reason-specific refusal
 *   4. live   — heartbeat every minute while open; app_logout the moment it leaves the foreground,
 *               so reopening always asks for the password again
 *
 * The order matters: the update gate comes first, so nobody gets as far as typing a password on
 * a build the operator has retired. The whole gate fails safe — if the version file cannot be
 * reached, the app opens; if Supabase is unreachable, the login screen says so.
 */

interface ForkSession {
  id: string;
  name: string;
}

interface ForkGateProps {
  children: React.ReactNode;
}

export function ForkGate({ children }: ForkGateProps): React.JSX.Element {
  const s = useStrings();
  const { languageTag } = useLanguage();
  const tag = resolveLanguage(languageTag);
  const [device, setDevice] = useState<ForkDeviceInfo | null>(null);
  const [update, setUpdate] = useState<ForkUpdateState | null>(null);
  const [session, setSession] = useState<ForkSession | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<LoginFailureReason | null>(null);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  // The AppState listener and the heartbeat timer both need the live session without
  // re-subscribing on every render.
  const sessionRef = useRef<ForkSession | null>(null);
  sessionRef.current = session;

  const lock = useCallback(() => {
    const current = sessionRef.current;
    if (current !== null) {
      // Fire and forget: the server's 2-minute liveness window covers a failed logout.
      logout(current.id).catch(() => {});
    }
    setSession(null);
    setLoginError(null);
    setSubmitting(false);
  }, []);

  // Boot: device identity, then the version file.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const info = await getDeviceInfo();
      if (cancelled) {
        return;
      }
      setDevice(info);
      const state = await loadForkUpdate(info.versionCode);
      if (!cancelled) {
        setUpdate(state);
      }
    })().catch(() => {
      if (!cancelled) {
        setUpdate(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Leaving the foreground ends the session: the next open asks for the password again.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'background') {
        lock();
        return;
      }
      if (status === 'active' && sessionRef.current === null && device !== null) {
        // A retired build may have been published while we were away; re-check before unlocking.
        loadForkUpdate(device.versionCode)
          .then(state => setUpdate(state))
          .catch(() => {});
      }
    });
    return () => subscription.remove();
  }, [device, lock]);

  // Heartbeat while open and unlocked.
  useEffect(() => {
    if (session === null) {
      return;
    }
    heartbeat(session.id).catch(() => {});
    const timer = setInterval(() => {
      heartbeat(session.id).catch(() => {});
    }, ForkConfig.HEARTBEAT_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [session]);

  const handleUnlock = useCallback(
    (password: string) => {
      if (device === null) {
        return;
      }
      setSubmitting(true);
      setLoginError(null);
      login(password, device)
        .then(outcome => {
          if (outcome.ok) {
            setSession({ id: outcome.session, name: outcome.name });
            setSubmitting(false);
            return;
          }
          setLoginError(outcome.reason);
          setSubmitting(false);
        })
        .catch(() => {
          setLoginError('network');
          setSubmitting(false);
        });
    },
    [device],
  );

  const updateUrl = update?.apkUrl ?? ForkConfig.UPDATE_APK_URL;

  const openUpdate = useCallback(() => {
    Linking.openURL(updateUrl).catch(() => {});
  }, [updateUrl]);

  const installedLabel =
    device === null
      ? APP_VERSION
      : `${device.versionName.length > 0 ? device.versionName : APP_VERSION} (${
          device.versionCode > 0 ? device.versionCode : '?'
        })`;

  if (device === null || update === null) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashBrand}>{s.appName}</Text>
        <Text style={styles.splashText}>{s.forkChecking}</Text>
        <ActivityIndicator color={palette.terminalGreen} />
      </View>
    );
  }

  if (update.tier === 'mandatory') {
    return (
      <ForkUpdateScreen
        installedLabel={installedLabel}
        latestLabel={
          update.latestVersionName.length > 0
            ? update.latestVersionName
            : String(update.latestVersionCode ?? '')
        }
        notes={pickReleaseNotes(update.releaseNotes, tag)}
        onUpdate={openUpdate}
        downloadUrl={updateUrl}
      />
    );
  }

  if (session === null) {
    return (
      <ForkLoginScreen
        onUnlock={handleUnlock}
        submitting={submitting}
        error={loginError}
        notice={update.tier === 'optional' && !noticeDismissed ? update : null}
        onUpdateNow={openUpdate}
        onDismissNotice={() => setNoticeDismissed(true)}
        installedLabel={installedLabel}
      />
    );
  }

  return (
    <View style={styles.root}>
      {children}
      {update.tier === 'optional' && !noticeDismissed ? (
        <View style={styles.banner} pointerEvents="box-none">
          <Text style={styles.bannerText}>
            {s.forkUpdateOptionalBody(
              update.latestVersionName.length > 0
                ? update.latestVersionName
                : String(update.latestVersionCode ?? ''),
            )}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  splash: {
    flex: 1,
    backgroundColor: palette.screen,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  splashBrand: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 26,
    letterSpacing: 2,
  },
  splashText: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 13,
  },
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bannerText: {
    color: palette.bodyText,
    fontFamily: monoFont,
    fontSize: 12,
    textAlign: 'center',
  },
});
