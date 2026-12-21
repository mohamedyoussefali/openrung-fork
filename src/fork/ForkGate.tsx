import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, StyleSheet, Text, View } from 'react-native';

import { APP_VERSION } from '../config';
import { resolveLanguage, useLanguage, useStrings } from '../i18n';
import { ForkBlockedScreen } from '../screens/ForkBlockedScreen';
import { ForkLoginScreen } from '../screens/ForkLoginScreen';
import { ForkUpdateScreen } from '../screens/ForkUpdateScreen';
import { monoFont, palette } from '../theme';
import { getDeviceInfo, type ForkDeviceInfo } from './deviceInfo';
import { ForkConfig } from './forkConfig';
import {
  clearPresenceBlock,
  readPresenceState,
  setPresenceSession,
  subscribeToPresence,
  type PresenceState,
} from './presence';
import { ForkSessionProvider } from './session';
import { login, type LoginFailureReason } from './supabase';
import { stopTunnelForUpdate } from './updater';
import {
  loadForkUpdate,
  pickReleaseNotes,
  type ForkUpdateState,
} from './updateManifest';

/**
 * Everything the fork adds in front of the app, in one place:
 *
 *   1. boot     — read the device identity and the version file
 *   2. update   — below the minimum version code: a blocking screen, before the password field
 *   3. login    — password → app_login → session, or a reason-specific refusal
 *   4. presence — the tunnel service owns it: signed in AND connected is "online", even in the
 *                 background. This screen only reads the server's verdict from it, so a block
 *                 lands here as a blocking screen instead of a silent disconnect.
 *
 * The order matters: the update gate comes first, so nobody gets as far as typing a password on
 * a build the operator has retired. The whole gate fails safe — if the version file cannot be
 * reached, the app opens; if Supabase is unreachable, the login screen says so.
 *
 * Leaving the foreground still locks this screen (the password is asked again on return), but it
 * no longer ends the session: the tunnel keeps running and keeps reporting in, which is exactly
 * what "online" means for this fork.
 */

interface ForkSession {
  id: string;
  name: string;
  isAdmin: boolean;
}

interface ForkGateProps {
  children: React.ReactNode;
}

const NO_PRESENCE: PresenceState = {
  blocked: '',
  message: '',
  needsLogin: false,
  hasSession: false,
};

export function ForkGate({ children }: ForkGateProps): React.JSX.Element {
  const s = useStrings();
  const { languageTag } = useLanguage();
  const tag = resolveLanguage(languageTag);
  const [device, setDevice] = useState<ForkDeviceInfo | null>(null);
  const [update, setUpdate] = useState<ForkUpdateState | null>(null);
  const [session, setSession] = useState<ForkSession | null>(null);
  const [presence, setPresence] = useState<PresenceState>(NO_PRESENCE);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<LoginFailureReason | null>(null);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  // The AppState listener needs the live session without re-subscribing on every render.
  const sessionRef = useRef<ForkSession | null>(null);
  sessionRef.current = session;

  /** Lock the UI only. The session and the tunnel keep running: presence is the tunnel's job. */
  const lock = useCallback(() => {
    setSession(null);
    setLoginError(null);
    setSubmitting(false);
  }, []);

  const refreshPresence = useCallback(() => {
    readPresenceState()
      .then(setPresence)
      .catch(() => {});
  }, []);

  // Boot: device identity, then the version file, then whatever the tunnel service already knows.
  useEffect(() => {
    let cancelled = false;
    refreshPresence();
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
  }, [refreshPresence]);

  // The tunnel service reports blocks while the app is open; the same state is re-read on resume.
  useEffect(() => subscribeToPresence(setPresence), []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'background') {
        lock();
        return;
      }
      if (status === 'active') {
        refreshPresence();
        if (sessionRef.current === null && device !== null) {
          // A retired build may have been published while we were away; re-check before unlocking.
          loadForkUpdate(device.versionCode)
            .then(state => setUpdate(state))
            .catch(() => {});
        }
      }
    });
    return () => subscription.remove();
  }, [device, lock, refreshPresence]);

  const handleUnlock = useCallback(
    (password: string) => {
      if (device === null) {
        return;
      }
      setSubmitting(true);
      setLoginError(null);
      login(password, device)
        .then(async outcome => {
          if (outcome.ok) {
            // Hand the session to the tunnel service: from here the heartbeat is native, so it
            // keeps landing while the app is in the background with the VPN up.
            await setPresenceSession(
              outcome.session,
              device.deviceId,
              ForkConfig.SUPABASE_URL,
              ForkConfig.SUPABASE_ANON_KEY,
            );
            setPresence(await readPresenceState());
            setSession({ id: outcome.session, name: outcome.name, isAdmin: outcome.isAdmin });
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
    // Never leave a tunnel running into an install: stop it and close the session first.
    stopTunnelForUpdate()
      .catch(() => {})
      .then(() => Linking.openURL(updateUrl).catch(() => {}));
  }, [updateUrl]);

  const retryAfterBlock = useCallback(() => {
    clearPresenceBlock()
      .catch(() => {})
      .then(refreshPresence);
  }, [refreshPresence]);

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

  if (presence.blocked !== '') {
    return (
      <ForkBlockedScreen
        message={presence.message}
        onRetry={retryAfterBlock}
        installedLabel={installedLabel}
      />
    );
  }

  if (session === null) {
    return (
      <ForkLoginScreen
        onUnlock={handleUnlock}
        submitting={submitting}
        error={loginError}
        gateNotice={presence.needsLogin ? s.forkLoginPasswordChanged : null}
        notice={update.tier === 'optional' && !noticeDismissed ? update : null}
        onUpdateNow={openUpdate}
        onDismissNotice={() => setNoticeDismissed(true)}
        installedLabel={installedLabel}
      />
    );
  }

  return (
    <ForkSessionProvider value={{ id: session.id, name: session.name, isAdmin: session.isAdmin }}>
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
    </ForkSessionProvider>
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
