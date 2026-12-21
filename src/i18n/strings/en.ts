/**
 * English strings — the source of truth, ported from the production
 * `android/app/src/main/res/values/strings.xml` (declared en-US). Other locales override a subset
 * and fall back to these values for any missing key.
 *
 * Pure-native notification/service-log resources (vpn_notification_*, log_*, error_*) are not
 * ported: the native layer emits those already-localized inside `logLines` / `lastError`.
 */
export const en = {
  appName: 'OpenNet',
  actionConnect: 'CONNECT',
  actionDisconnect: 'DISCONNECT',
  readyLog: 'ready. tap connect to route through a relay.',
  logLineFormat: (line: string) => `> ${line}`,
  errorLineFormat: (error: string) => `! ${error}`,
  settingsTitle: 'Settings',
  backContentDescription: 'Back',
  openContentDescription: 'Open',
  languageSettingTitle: 'Language',
  languageSettingSubtitle: 'Use system language or choose one for OpenNet.',
  speedTestSettingTitle: 'Speed test',
  speedTestSettingSubtitle: 'Runs inside the app, through the tunnel',
  speedTestRequiresConnection: 'Connect first to measure the tunnel',
  speedTestTitle: 'Speed test',
  speedTestIntro:
    'Measures the path through this VPN: latency, download and upload, measured here in the app. It is the speed this VPN gives you, not your line raw speed.',
  speedTestPing: 'Ping',
  speedTestDownload: 'Download',
  speedTestUpload: 'Upload',
  speedTestUnitMs: 'ms',
  speedTestUnitMbps: 'Mbps',
  speedTestRun: 'START TEST',
  speedTestRunning: 'TESTING...',
  speedTestFailed: 'The test did not finish. Check the connection and try again.',
  speedTestUnavailable: 'The speed test is not available in this build.',
  speedTestLatencyDetail: (min: string, max: string) => `Latency spread: ${min}-${max} ms`,
  languageSystem: 'System default',
  languageEnglish: 'English',
  languageSimplifiedChinese: 'Simplified Chinese',
  languageTraditionalChinese: 'Traditional Chinese',
  languagePersian: 'Persian',
  languageRussian: 'Russian',
  languageArabic: 'Arabic',
  languageTurkish: 'Turkish',
  languageVietnamese: 'Vietnamese',
  languageBurmese: 'Burmese',
  statusDisconnected: 'Disconnected',
  statusPreparing: 'Preparing VPN',
  statusConnecting: 'Connecting',
  statusConnected: 'Connected',
  statusDisconnecting: 'Disconnecting',
  statusFailed: 'Failed',
  mapContentDescription:
    'Map of available exit nodes across the Asia-Pacific region',
  mapLoading: 'locating available exit nodes…',
  mapFailed: "couldn't load exit nodes — tap to retry",
  mapRelaysOnline: (count: number) =>
    count === 1 ? '1 relay online' : `${count} relays online`,
  mapNoNodes: 'no exit nodes available right now',
  recentsLabel: 'Recents',
  viewToggleMap: 'Map',
  viewToggleList: 'List',
  listContentDescription: 'List of available exit nodes',
  listRelayCount: (count: number) =>
    count === 1 ? '1 relay' : `${count} relays`,
  debugSettingTitle: 'Debug',
  debugSettingSubtitle: 'Connection console and diagnostics.',
  debugTitle: 'Debug console',
  licensesSettingTitle: 'Open-source licenses',
  licensesSettingSubtitle: 'Licenses and attribution for bundled software.',
  licensesTitle: 'Open-source licenses',
  licensesIntro:
    'OpenNet is free software licensed under GPL-3.0-or-later because it links sing-box. The complete corresponding source for this build is available at the link below.',
  licensesSourceTitle: 'Source code',
  privacyPolicyTitle: 'Privacy policy',
  privacyPolicySubtitle:
    'How OpenNet handles diagnostics and personal information.',
  licensesFullTextTitle: 'Full license texts',
  licensesFullTextSubtitle: 'GNU GPL-3.0 and third-party notices.',
  licensesComponentsHeader: 'Components',
  shareAppStoreTitle: 'Share OpenNet',
  shareAppStoreSubtitle:
    'Send the App Store link so others can install OpenNet.',
  shareAppStoreMessage:
    'Get OpenNet on the App Store:',
  shareAppStoreErrorTitle: 'Unable to share OpenNet',
  shareAppStoreErrorBody:
    'The App Store link could not be shared. Try again.',

  // --- Redesigned shell (tabs, home overlay, about) ---
  tabHome: 'Home',
  tabSettings: 'Settings',
  tabAbout: 'Support',
  homeTagline: 'relay network',
  // Home header slogan. Each line of this value is drawn on its own line.
  homeSlogan: 'Internet access is a right,\nnot a privilege',
  relayAuto: 'auto select relay',
  // iOS home-screen widget: gallery name and description. Rendered into Swift by
  // `npm run widget:strings` together with the status/connect/disconnect labels above.
  // The widget's disconnected face. It is narrow, so the label is broken where it should wrap:
  // each line of this value is drawn on its own line.
  widgetStatusDisconnected: 'Not\nconnected',
  widgetName: 'Quick connect',
  widgetDescription:
    'Connect to an automatically chosen relay from your home screen.',
  // Relay-class badge (stored natural case; upcased at render like other chrome labels).
  relayClassOfficial: 'official',
  relayClassVolunteer: 'volunteer',
  settingsGeneralHeader: 'General',
  settingsDiagnosticsHeader: 'Diagnostics',
  aboutTitle: 'About us',
  aboutMissionLead: 'We believe internet access is a right, not a privilege',
  aboutMissionBody:
    'and not a bargaining chip to be traded away by those in power. The right to information is written into who we are as human beings - and no firewall should be allowed to erase it. Yet today billions of people live behind walls built to keep information out and keep silence in, where a Google search returns 404, a question can be dangerous and curiosity ends at a blocked page.\n\nOpenNet exists to change that.\n\nWe are building a ladder over those walls. Ordinary people around the world share their connections so that someone on the other side of a firewall can reach the open internet.\n\nInformation is power - and that power belongs to us, and not to those who would take it from us.',
  aboutSupportHeader: 'Support us',
  donateTitle: 'Donate',
  donateSubtitle:
    'Help keep the ladder standing. Donations go to the OpenRung Foundation.',
  aboutLegalHeader: 'Legal',
  aboutFollowHeader: 'Follow us',

  // --- Split tunneling (settings row + screen + Android app picker) ---
  splitTunnelSettingTitle: 'Split tunneling',
  splitTunnelSettingSubtitleOn: 'On — selected traffic bypasses the relay.',
  splitTunnelSettingSubtitleOff: 'Off — all traffic goes through the relay.',
  splitTunnelHeader: 'Split tunneling',
  splitTunnelMasterTitle: 'Split tunneling',
  splitTunnelMasterSubtitle: 'Send selected traffic outside the relay tunnel.',
  splitTunnelBypassHeader: 'Bypass',
  splitTunnelLanTitle: 'Local network',
  splitTunnelLanSubtitle: 'Reach printers, TVs and other LAN devices directly.',
  splitTunnelIranTitle: 'Iranian sites & apps',
  splitTunnelIranSubtitle: 'Route Iranian services directly, at full speed.',
  splitTunnelChinaTitle: 'Chinese sites & apps',
  splitTunnelChinaSubtitle: 'Route Chinese services directly, at full speed.',
  splitTunnelAppsHeader: 'Apps',
  splitTunnelAppsTitle: 'Bypassed apps',
  splitTunnelAppsSubtitle: (count: number) =>
    count === 1 ? '1 app skips the VPN.' : `${count} apps skip the VPN.`,
  splitTunnelAppPickerTitle: 'Bypassed apps',
  splitTunnelAppPickerLoading: 'loading installed apps…',
  splitTunnelAppPickerEmpty: 'no launchable apps found.',
  splitTunnelAppPickerClose: 'CLOSE',
  splitTunnelApplyHint:
    'changes apply immediately; the tunnel reconnects for a few seconds.',
  // Two variants because the APPS section is Android-only: on iOS the footer must not mention a
  // bypassed-apps list the user cannot see.
  splitTunnelResetHint:
    'the Iran and China presets reset when you restart the app.',
  splitTunnelResetHintWithApps:
    'the Iran and China presets reset when you restart the app; bypassed apps are kept.',

  // --- In-app update check (manifest banner / blocking screen / broadcast notice) ---
  updateRequiredTitle: 'Update required',
  updateRequiredBody:
    'This version of OpenNet can no longer connect to the relay network. Install the latest release to keep going.',
  updateVersionTransition: (current: string, latest: string) =>
    `v${current} -> v${latest}`,
  updateActionNow: 'UPDATE',
  updateActionLater: 'Later',
  updateContinueAnyway: 'Continue anyway',
  updateBannerTitle: 'Update available',
  updateBannerBody: (latest: string) =>
    `Version ${latest} includes important fixes. Update when you can.`,
  updateSettingTitle: 'Update available',
  updateSettingSubtitle: (current: string, latest: string) =>
    `You have v${current}; v${latest} is out. Tap to get it.`,
  noticeDismiss: 'Dismiss',
  noticeLearnMore: 'Learn more',
  // Replaces the native lastError when lastErrorCode is 'access_denied' (see nativeErrorText).
  errorAccessDenied:
    'Access for this device has been disabled, so it cannot connect. Contact OpenNet support.',
  // Replaces the native lastError when lastErrorCode is 'enrollment_refused' (see nativeErrorText).
  errorEnrollmentRefused:
    'Registration failed. Disconnect other VPNs and retry.',
  // Home-screen warning when the device clock looks wrong (see AppState.directoryClockSkew);
  // the body also replaces the native lastError when lastErrorCode is 'clock_skew'.
  clockWarningTitle: "Check your device's date and time",
  clockWarningBody:
    "This device's date and time look incorrect, which can stop OpenNet from connecting. Turn on automatic date and time in your device settings, then try again.",
  clockWarningRetry: 'Try again',
  // Desktop client only: the local proxy rows in Settings (DesktopProxySection).
  desktopProxyHeader: 'Local proxy',
  desktopProxyEndpointTitle: 'Endpoint',
  desktopProxyEndpointConnected: (endpoint: string) => `${endpoint} · available now`,
  desktopProxyEndpointIdle: (endpoint: string) => `${endpoint} · available while connected`,
  desktopProxyPreparing: 'Preparing the local proxy endpoint…',
  desktopProxyPersistenceTitle: 'Endpoint persistence',
  desktopShellIntegrationTitle: 'Shell integration',
  desktopShellEnableTitle: 'Enable in this shell',
  desktopShellEnableSubtitle: 'Preserves existing proxy values and unset state.',
  desktopShellEnableRequiresConnection: 'Connect OpenNet before enabling this shell.',
  desktopShellRestoreTitle: 'Restore this shell',
  desktopShellRestoreSubtitle: 'Run after disconnect, failure, quit, or crash.',
  // Desktop client only: the capture-mode switch in Settings (DesktopTunnelModeSection).
  desktopTunModeTitle: 'TUN mode',
  desktopTunModeSubtitleOff: 'Off. Only apps that use the system proxy go through OpenNet.',
  desktopTunModeSubtitleOn: 'On. All traffic from this device goes through OpenNet.',
  desktopTunModeRestartNote: 'Turning it on restarts OpenNet with administrator rights.',
  desktopTunModeRequiresDisconnect: 'Disconnect to change the mode.',
  supportTitle: 'Support',
  supportIntro: 'For help and technical support, call us or message us on WhatsApp.',
  supportCall: 'CALL',
  supportWhatsApp: 'WhatsApp',
  // --- Fork additions: the password gate and the forced-update gate (src/fork, src/screens/Fork*) ---
  forkChecking: 'Checking\u2026',
  forkPasswordTitle: 'Enter your password',
  forkPasswordBody:
    'This build is limited to authorised users. Enter the password you were given.',
  forkPasswordPlaceholder: 'Password',
  forkPasswordShow: 'Show',
  forkPasswordHide: 'Hide',
  forkPasswordAction: 'UNLOCK',
  forkLoginInvalid: 'Wrong password. Try again.',
  forkLoginBlocked: 'This access has been disabled. Contact the administrator.',
  forkLoginOtherDevice:
    'This password is already tied to another device. Ask the administrator to reset the device binding.',
  forkLoginAlreadyOnline:
    'This password is open on another device right now. Close the app there first.',
  forkLoginNetwork: 'Could not reach the server. Check your connection and try again.',
  forkLoginNotConfigured:
    'This build is not configured yet: the Supabase URL and anon key are missing.',
  forkLoginPasswordChanged: 'The password was changed. Sign in with the new one.',
  forkBlockedTitle: 'Access stopped',
  forkBlockedBody: 'This device was stopped by the administrator. The VPN was disconnected. If you think this is a mistake, contact support.',
  forkBlockedRetry: 'Try signing in again',
  forkUpdateStoppingTunnel: 'Disconnecting the VPN before updating…',
  desktopUpdateAvailable: (version: string) => `Version ${version} is available`,
  desktopUpdateBody: 'A newer build of OpenNet is published. Install it now: the app closes, replaces itself and opens again.',
  desktopUpdateAction: 'UPDATE',
  desktopUpdateInstall: 'INSTALL NOW',
  desktopUpdateDownload: 'OPEN DOWNLOAD',
  desktopUpdateLater: 'LATER',
  desktopUpdateInstalling: 'Downloading and installing…',
  desktopUpdateFailed: 'The update did not complete. Try again, or download it from the release page.',
  adminTitle: 'Control',
  adminEntryTitle: 'Control',
  adminEntrySubtitle: 'Users, sessions and access',
  adminRefresh: 'Refresh',
  adminOnlineHeader: 'Online now',
  adminUsersHeader: 'Users',
  adminAddHeader: 'Add a user',
  adminNamePlaceholder: 'Name',
  adminPasswordPlaceholder: 'Password',
  adminAddAction: 'ADD',
  adminBadgeAdmin: 'admin',
  adminBadgeOnline: 'active',
  adminBadgeBlocked: 'blocked',
  adminEmptyOnline: 'Nobody is online right now.',
  adminEmptyUsers: 'No users yet.',
  adminActionBlock: 'Block',
  adminActionUnblock: 'Unblock',
  adminActionKick: 'Disconnect',
  adminActionPassword: 'Password',
  adminActionRevoke: 'Revoke password',
  adminActionDelete: 'Delete',
  adminActionMakeAdmin: 'Make admin',
  adminActionRemoveAdmin: 'Remove admin',
  adminConfirmTitle: 'Are you sure?',
  adminConfirmBlock: (name: string) =>
    `Block ${name}? The VPN is disconnected now and they cannot sign in until you unblock them.`,
  adminConfirmKick: (name: string) =>
    `Disconnect ${name} now? The account stays as it is and they can sign in again.`,
  adminConfirmDelete: (name: string) =>
    `Delete ${name}? The account and its history are removed and that device cannot sign in again.`,
  adminConfirmRevoke: (name: string) =>
    `Revoke the password of ${name}? They are disconnected and nobody can sign in until you set a new password.`,
  adminConfirmYes: 'CONFIRM',
  adminConfirmNo: 'CANCEL',
  adminPasswordTitle: (name: string) => `New password for ${name}`,
  adminPasswordSave: 'SAVE',
  adminDone: 'Done.',
  adminFailed: 'That did not work. Try again.',
  adminNotAllowed: 'This account is not an administrator.',
  adminAdded: 'User added.',
  adminExists: 'That name is already used.',
  adminSelf: 'You cannot do that to your own account.',
  adminIdleNow: 'active now',
  adminIdleMinutes: (minutes: number) => `last sign ${minutes} min ago`,
  adminLastSeen: 'never signed in',
  forkUpdateTitle: 'Update first',
  forkUpdateBody: 'A newer version is required. Install it, then open the app again and log in with your password.',
  forkUpdateVersionTransition: (installed: string, latest: string) =>
    `Installed ${installed} \u00b7 latest ${latest}`,
  forkUpdateAction: 'DOWNLOAD AND INSTALL',
  forkUpdateActionShort: 'UPDATE',
  forkUpdateDownloading: (percent: number) => `Downloading… ${percent}%`,
  forkUpdateInstalling: 'Opening the installer…',
  forkUpdateDownloadFailed: 'The download did not finish. Check your connection and try again.',
  forkUpdateRetry: 'TRY AGAIN',
  forkUpdateSize: (done: string, total: string) => `${done} of ${total}`,
  forkUpdateOptionalTitle: 'A new version is available',
  forkUpdateOptionalBody: (latest: string) => `Version ${latest} is out. Updating takes a minute.`,
  forkUpdateAfterInstall: 'After installing, open the app again — your password still works.',
  forkUpdateLater: 'Later',
  forkVersionLabel: (version: string) => `Version ${version}`,
  actionCopy: 'Copy',
  actionCopied: 'Copied',
};

export type Strings = typeof en;
