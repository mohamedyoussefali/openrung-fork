/**
 * OpenRung mobile app root. Three bottom tabs (Home / Settings / About us)
 * over a plain state machine — no nav library, screens swap instantly.
 *
 * iOS renders the tabs through the system TabView (NativeTabs), so the bar is
 * the real native one — Liquid Glass on iOS 26+ — and the native tab
 * controller keeps the home map mounted across switches. Android keeps the
 * custom JS TabBar: the home screen (full-screen map) stays mounted
 * underneath the other tabs so the MapLibre view keeps its camera/tiles, and
 * Settings/About render as opaque overlays above it.
 *
 * On every platform, deep screens (debug console, split tunneling) push over
 * everything including the tab bar, with hardware back (Escape in the desktop
 * client) mapped exactly like their in-header back arrows:
 * DEBUG -> SETTINGS, SPLIT_TUNNELING -> SETTINGS, any tab -> HOME,
 * HOME -> system default (exit).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DesktopUpdateBanner } from './src/components/DesktopUpdateBanner';
import { NativeTabs } from './src/components/NativeTabs';
import { TabBar, type AppTab } from './src/components/TabBar';
import { LanguageProvider } from './src/i18n';
import { subscribeBackPress } from './src/native/backPress';
import { AdminScreen } from './src/screens/AdminScreen';
import { SupportScreen } from './src/screens/SupportScreen';
import { DebugScreen } from './src/screens/DebugScreen';
import { MainScreen } from './src/screens/MainScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SplitTunnelingScreen } from './src/screens/SplitTunnelingScreen';
import { SpeedTestScreen } from './src/screens/SpeedTestScreen';
import { UpdateRequiredScreen } from './src/screens/UpdateRequiredScreen';
import {
  initializeSplitTunnel,
  refreshSplitTunnelRegion,
  useAppSelector,
} from './src/state/store';
import { ForkGate } from './src/fork/ForkGate';
import { palette } from './src/theme';

/** Screens pushed over the tabs (each has its own back arrow). */
type SubRoute = 'DEBUG' | 'SPLIT_TUNNELING' | 'SPEED_TEST' | 'ADMIN' | null;

function App(): React.JSX.Element {
  // Upstream's update check is NOT started in this fork: its manifest, its pinned URLs and its
  // "Update" destination all point at the upstream project, so it would advertise a build that is
  // not this app. The fork's own gate (src/fork/ForkGate.tsx) reads its own version file and
  // blocks before the password screen; `update` therefore stays at its initial 'none' tier and
  // the upstream blocking screen below never shows.

  // Publish this session's split-tunnel default at launch (not only when the sub-screen mounts):
  // selections are session-scoped, so native may still be routing the PREVIOUS session's choice
  // until this push lands, and the Settings row must describe what native actually applies —
  // misreporting the leak surface is not acceptable in a censorship-circumvention app.
  useEffect(() => {
    // initializeSplitTunnel is best-effort and never rejects.
    initializeSplitTunnel();
    // The launch default already reflects the device region, but this JS process routinely
    // outlives a flight: suspended in Shanghai, resumed in Berlin with the same module state.
    // Re-check on every foreground so an automatically chosen preset cannot stay behind and keep
    // a whole country's domains on the direct path. Synchronous, and a no-op unless the device
    // actually moved.
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'active') {
        refreshSplitTunnelRegion();
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <ForkGate>
          <AppRoutes />
        </ForkGate>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

function AppRoutes(): React.JSX.Element {
  const [tab, setTab] = useState<AppTab>('home');
  const [subRoute, setSubRoute] = useState<SubRoute>(null);
  // Selector, not the whole store: AppRoutes sits above every screen, so re-rendering it on
  // each native event (log lines during connect) would cascade through the entire tree.
  const update = useAppSelector(current => current.update);

  const goBack = useCallback((): boolean => {
    if (subRoute != null) {
      setSubRoute(null);
      return true;
    }
    if (tab !== 'home') {
      setTab('home');
      return true;
    }
    return false; // system default on home: exit
  }, [subRoute, tab]);

  useEffect(() => subscribeBackPress(goBack), [goBack]);

  const onSelectTab = useCallback((next: AppTab) => {
    setSubRoute(null);
    setTab(next);
  }, []);

  let subScreen: React.JSX.Element | null = null;
  switch (subRoute) {
    case 'DEBUG':
      subScreen = <DebugScreen onBack={() => setSubRoute(null)} />;
      break;
    case 'SPLIT_TUNNELING':
      subScreen = <SplitTunnelingScreen onBack={() => setSubRoute(null)} />;
      break;
    case 'SPEED_TEST':
      subScreen = <SpeedTestScreen onBack={() => setSubRoute(null)} />;
      break;
    case 'ADMIN':
      subScreen = <AdminScreen onBack={() => setSubRoute(null)} />;
      break;
    default:
      break;
  }

  const renderScene = useCallback(
    (scene: AppTab): React.JSX.Element => (
      <View style={styles.scene}>
        {scene === 'home' ? (
          <MainScreen />
        ) : scene === 'settings' ? (
          <SettingsScreen
            onOpenDebug={() => setSubRoute('DEBUG')}
            onOpenSplitTunneling={() => setSubRoute('SPLIT_TUNNELING')}
            onOpenSpeedTest={() => setSubRoute('SPEED_TEST')}
            onOpenAdmin={() => setSubRoute('ADMIN')}
          />
        ) : (
          <SupportScreen />
        )}
      </View>
    ),
    [],
  );

  return (
    <View style={styles.root}>
      {Platform.OS === 'ios' ? (
        <NativeTabs active={tab} onSelect={onSelectTab} renderScene={renderScene} />
      ) : (
        <>
          {/* Home stays mounted so the map keeps its camera and loaded tiles. */}
          <MainScreen />
          {tab === 'settings' ? (
            <View style={styles.tabOverlay}>
              <SettingsScreen
                onOpenDebug={() => setSubRoute('DEBUG')}
                onOpenSplitTunneling={() => setSubRoute('SPLIT_TUNNELING')}
                onOpenSpeedTest={() => setSubRoute('SPEED_TEST')}
                onOpenAdmin={() => setSubRoute('ADMIN')}
              />
            </View>
          ) : null}
          {tab === 'about' ? (
            <View style={styles.tabOverlay}>
              <SupportScreen />
            </View>
          ) : null}
          <TabBar active={tab} onSelect={onSelectTab} />
        </>
      )}
      {subScreen != null ? <View style={styles.subOverlay}>{subScreen}</View> : null}
      {/* Desktop only: the host replaces its own binary, so the notice lives above the tabs. */}
      <DesktopUpdateBanner />
      {update.tier === 'blocked' ? (
        // Verified-manifest kill switch: covers everything including the tab bar. Hardware back
        // keeps its normal behaviour underneath (worst case it exits the app — that's not a
        // bypass); "Continue anyway" on the screen is the sanctioned way past it.
        <View style={styles.subOverlay}>
          <UpdateRequiredScreen />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.screen,
  },
  scene: {
    flex: 1,
    backgroundColor: palette.screen,
  },
  tabOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: palette.screen,
  },
  subOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: palette.screen,
  },
});

export default App;
