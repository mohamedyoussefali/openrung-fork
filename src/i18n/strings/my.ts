import type { Strings } from './en';

/** Ported from `res/values-my/strings.xml`; missing keys fall back to English. */
export const my: Partial<Strings> = {
  appName: 'OpenNet',
  actionConnect: 'ချိတ်ဆက်မည်',
  actionDisconnect: 'ချိတ်ဆက်မှု ဖြုတ်မည်',
  readyLog:
    'အသင့်ဖြစ်ပါပြီ။ ရီလေးမှတစ်ဆင့် ချိတ်ဆက်ရန် ချိတ်ဆက်မည် ကိုနှိပ်ပါ။',
  logLineFormat: (line: string) => `> ${line}`,
  errorLineFormat: (error: string) => `! ${error}`,
  settingsTitle: 'ဆက်တင်များ',
  backContentDescription: 'နောက်သို့',
  languageSettingTitle: 'ဘာသာစကား',
  languageSettingSubtitle:
    'စနစ်ဘာသာစကားကို သုံးပါ၊ သို့မဟုတ် OpenNet အတွက် ဘာသာစကားရွေးပါ။',
  languageSystem: 'စနစ် မူလတန်ဖိုး',
  languageEnglish: 'English',
  languageSimplifiedChinese: '简体中文',
  languageTraditionalChinese: '繁體中文',
  languagePersian: 'فارسی',
  languageRussian: 'Русский',
  languageArabic: 'العربية',
  languageTurkish: 'Türkçe',
  languageVietnamese: 'Tiếng Việt',
  languageBurmese: 'မြန်မာ',
  statusDisconnected: 'ချိတ်ဆက်မှု ပြတ်နေသည်',
  statusPreparing: 'VPN ကို ပြင်ဆင်နေသည်',
  statusConnecting: 'ချိတ်ဆက်နေသည်',
  statusConnected: 'ချိတ်ဆက်ပြီး',
  statusDisconnecting: 'ချိတ်ဆက်မှု ဖြုတ်နေသည်',
  statusFailed: 'မအောင်မြင်ပါ',

  // Redesigned shell (tabs / about / section headers).
  tabHome: 'ပင်မ',
  tabSettings: 'ဆက်တင်များ',
  tabAbout: 'Support',
  aboutTitle: 'ကျွန်ုပ်တို့အကြောင်း',
  relayAuto: 'relay အလိုအလျောက် ရွေးချယ်',
  widgetStatusDisconnected: 'ချိတ်ဆက်မှု\nပြတ်နေသည်',
  widgetName: 'အမြန်ချိတ်ဆက်ရန်',
  widgetDescription:
    'ပင်မစာမျက်နှာမှ အလိုအလျောက် ရွေးချယ်ထားသော relay သို့ ချိတ်ဆက်ပါ။',
  relayClassOfficial: 'တရားဝင်',
  relayClassVolunteer: 'စေတနာ့ဝန်ထမ်း',
  settingsGeneralHeader: 'အထွေထွေ',
  settingsDiagnosticsHeader: 'စစ်ဆေးခြင်း',

  // Open action (accessibility).
  openContentDescription: 'ဖွင့်ရန်',

  // Speed test link (settings).
  speedTestSettingTitle: 'အမြန်နှုန်း စမ်းသပ်ခြင်း',
  speedTestSettingSubtitle: 'Runs inside the app, through the tunnel',
  speedTestRequiresConnection: 'ဥမင်ကို တိုင်းတာရန် ဦးစွာ ချိတ်ဆက်ပါ',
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

  // Map view (exit nodes).
  mapContentDescription:
    'အာရှ-ပစိဖိတ် ဒေသတစ်ဝှမ်းရှိ ရနိုင်သော ထွက်ပေါက်ဆုံမှတ်များ၏ မြေပုံ',
  mapLoading: 'ရနိုင်သော ထွက်ပေါက်ဆုံမှတ်များကို ရှာဖွေနေသည်…',
  mapFailed: 'ထွက်ပေါက်ဆုံမှတ်များ ရယူ၍မရပါ — ပြန်စမ်းရန် တို့ပါ',
  mapRelaysOnline: (count: number) => `ရီလေး ${count} ခု အွန်လိုင်း`,
  mapNoNodes: 'ယခုအချိန်တွင် ထွက်ပေါက်ဆုံမှတ် မရနိုင်ပါ',

  // Recent locations.
  recentsLabel: 'မကြာသေးမီက',

  // Map / list view toggle.
  viewToggleMap: 'မြေပုံ',
  viewToggleList: 'စာရင်း',

  // List view (exit nodes).
  listContentDescription: 'ရနိုင်သော ထွက်ပေါက်ဆုံမှတ်များ၏ စာရင်း',
  listRelayCount: (count: number) =>
    count === 1 ? 'ရီလေး 1 ခု' : `ရီလေး ${count} ခု`,

  // Debug console.
  debugSettingTitle: 'အမှားရှာဖွေခြင်း',
  debugSettingSubtitle: 'ချိတ်ဆက်မှု ကွန်ဆိုးလ်နှင့် စစ်ဆေးမှုများ။',
  debugTitle: 'အမှားရှာဖွေရေး ကွန်ဆိုးလ်',

  // Open-source licenses.
  licensesSettingTitle: 'ပွင့်လင်းအရင်းအမြစ် လိုင်စင်များ',
  licensesSettingSubtitle:
    'ပါဝင်သော ဆော့ဖ်ဝဲအတွက် လိုင်စင်များနှင့် ကျေးဇူးတင်လွှာ။',
  licensesTitle: 'ပွင့်လင်းအရင်းအမြစ် လိုင်စင်များ',
  licensesIntro:
    'OpenNet သည် sing-box ကို ချိတ်ဆက်အသုံးပြုသောကြောင့် GPL-3.0-or-later အောက်တွင် လိုင်စင်ရရှိထားသော အခမဲ့ဆော့ဖ်ဝဲ ဖြစ်သည်။ ဤ build အတွက် ပြည့်စုံသော သက်ဆိုင်ရာ အရင်းအမြစ်ကုဒ်ကို အောက်ပါ လင့်ခ်တွင် ရယူနိုင်သည်။',
  licensesSourceTitle: 'အရင်းအမြစ်ကုဒ်',
  privacyPolicyTitle: 'ကိုယ်ရေးအချက်အလက် မူဝါဒ',
  privacyPolicySubtitle:
    'OpenNet သည် အမှားရှာဖွေဒေတာနှင့် ကိုယ်ရေးအချက်အလက်များကို ကိုင်တွယ်ပုံ။',
  licensesFullTextTitle: 'လိုင်စင် စာသားအပြည့်အစုံ',
  licensesFullTextSubtitle: 'GNU GPL-3.0 နှင့် ပြင်ပ အသိပေးချက်များ။',
  licensesComponentsHeader: 'အစိတ်အပိုင်းများ',
  shareAppStoreTitle: 'OpenNet ကို မျှဝေပါ',
  shareAppStoreSubtitle:
    'OpenNet ကို ထည့်သွင်းနိုင်ရန် App Store လင့်ခ်ကို ပေးပို့ပါ။',
  shareAppStoreMessage:
    'App Store တွင် OpenNet ကို ရယူပါ –',
  shareAppStoreErrorTitle: 'OpenNet ကို မျှဝေ၍မရပါ',
  shareAppStoreErrorBody:
    'App Store လင့်ခ်ကို မျှဝေ၍မရပါ။ ထပ်မံကြိုးစားပါ။',

  // Home overlay and about screen.
  homeTagline: 'ရီလေး ကွန်ရက်',
  homeSlogan: 'အင်တာနက် အသုံးပြုခွင့်သည် အခွင့်ထူးမဟုတ်ဘဲ အခွင့်အရေးဖြစ်သည်',
  aboutMissionLead:
    'အင်တာနက် အသုံးပြုခွင့်သည် အခွင့်ထူးမဟုတ်ဘဲ အခွင့်အရေးဖြစ်သည်ဟု ကျွန်ုပ်တို့ ယုံကြည်သည်',
  aboutMissionBody:
    'အာဏာရှိသူများ အလဲအလှယ်လုပ်နိုင်သည့် အရာတစ်ခုလည်း မဟုတ်ပါ။ သတင်းအချက်အလက် သိရှိပိုင်ခွင့်သည် လူသားဖြစ်ခြင်း၏ အခြေခံအစိတ်အပိုင်းတစ်ခုဖြစ်ပြီး မည်သည့် firewall ကမျှ ထိုအခွင့်အရေးကို ဖျောက်ဖျက်ခွင့်မရှိပါ။ သို့သော် ယနေ့တွင် လူဘီလီယံပေါင်းများစွာသည် သတင်းအချက်အလက်ကို အပြင်တွင်ထားပြီး တိတ်ဆိတ်မှုကို အတွင်းတွင်ပိတ်ထားသော နံရံများနောက်၌ နေထိုင်နေကြရသည်။ ထိုနေရာများတွင် Google ရှာဖွေမှုက 404 ကိုသာ ပြသသည်၊ မေးခွန်းတစ်ခုမေးခြင်းသည် အန္တရာယ်ရှိနိုင်ပြီး စူးစမ်းလိုစိတ်သည် ပိတ်ဆို့ထားသော စာမျက်နှာတစ်ခုတွင် အဆုံးသတ်သွားသည်။\n\nOpenNet သည် ထိုအခြေအနေကို ပြောင်းလဲရန် တည်ရှိသည်။\n\nကျွန်ုပ်တို့သည် ထိုနံရံများကို ကျော်နိုင်မည့် လှေကားတစ်စင်း တည်ဆောက်နေသည်။ ကမ္ဘာတစ်ဝှမ်းရှိ သာမန်လူများက မိမိတို့၏ အင်တာနက်ချိတ်ဆက်မှုကို မျှဝေကြပြီး firewall ၏ အခြားတစ်ဖက်ရှိ တစ်စုံတစ်ယောက်ကို ပွင့်လင်းသော အင်တာနက်သို့ ရောက်ရှိနိုင်စေသည်။\n\nသတင်းအချက်အလက်သည် စွမ်းအားဖြစ်သည်။ ထိုစွမ်းအားသည် ကျွန်ုပ်တို့ပိုင်ဖြစ်ပြီး ကျွန်ုပ်တို့ထံမှ လုယူလိုသူများပိုင် မဟုတ်ပါ။',
  aboutSupportHeader: 'ကျွန်ုပ်တို့ကို ထောက်ပံ့ပါ',
  donateTitle: 'လှူဒါန်းရန်',
  donateSubtitle:
    'လှေကား ဆက်လက်ရပ်တည်နိုင်အောင် ကူညီပါ။ လှူဒါန်းငွေများသည် OpenRung Foundation သို့ ရောက်ရှိပါသည်။',
  aboutLegalHeader: 'ဥပဒေဆိုင်ရာ',
  aboutFollowHeader: 'ကျွန်ုပ်တို့ကို လိုက်နာပါ',

  // --- Split tunneling (settings row + screen + Android app picker) ---
  splitTunnelSettingTitle: 'ဥမင် ခွဲထုတ်ခြင်း',
  splitTunnelSettingSubtitleOn:
    'ဖွင့်ထားသည် — ရွေးချယ်ထားသော ဒေတာအသွားအလာသည် ရီလေးကို ကျော်သွားသည်။',
  splitTunnelSettingSubtitleOff:
    'ပိတ်ထားသည် — ဒေတာအသွားအလာ အားလုံး ရီလေးမှတစ်ဆင့် သွားသည်။',
  splitTunnelHeader: 'ဥမင် ခွဲထုတ်ခြင်း',
  splitTunnelMasterTitle: 'ဥမင် ခွဲထုတ်ခြင်း',
  splitTunnelMasterSubtitle:
    'ရွေးချယ်ထားသော ဒေတာအသွားအလာကို ရီလေး ဥမင်အပြင်ဘက်မှ ပို့ပါ။',
  splitTunnelBypassHeader: 'ကျော်လွှားခြင်း',
  splitTunnelLanTitle: 'ဒေသတွင်း ကွန်ရက်',
  splitTunnelLanSubtitle:
    'ပရင်တာ၊ တီဗီနှင့် အခြား ဒေသတွင်းကွန်ရက် စက်များကို တိုက်ရိုက် ချိတ်ဆက်ပါ။',
  splitTunnelIranTitle: 'အီရန် ဝဘ်ဆိုက်နှင့် အက်ပ်များ',
  splitTunnelIranSubtitle:
    'အီရန် ဝန်ဆောင်မှုများကို အမြန်နှုန်းအပြည့်ဖြင့် တိုက်ရိုက် လမ်းကြောင်းချပါ။',
  splitTunnelChinaTitle: 'တရုတ် ဝဘ်ဆိုက်နှင့် အက်ပ်များ',
  splitTunnelChinaSubtitle:
    'တရုတ် ဝန်ဆောင်မှုများကို အမြန်နှုန်းအပြည့်ဖြင့် တိုက်ရိုက် လမ်းကြောင်းချပါ။',
  splitTunnelAppsHeader: 'အက်ပ်များ',
  splitTunnelAppsTitle: 'ကျော်လွှားသော အက်ပ်များ',
  splitTunnelAppsSubtitle: (count: number) =>
    `အက်ပ် ${count} ခုသည် VPN ကို ကျော်သွားသည်။`,
  splitTunnelAppPickerTitle: 'ကျော်လွှားသော အက်ပ်များ',
  splitTunnelAppPickerLoading: 'ထည့်သွင်းထားသော အက်ပ်များကို ရယူနေသည်…',
  splitTunnelAppPickerEmpty: 'ဖွင့်နိုင်သော အက်ပ် မတွေ့ပါ။',
  splitTunnelAppPickerClose: 'ပိတ်မည်',
  splitTunnelApplyHint:
    'ပြောင်းလဲမှုများ ချက်ချင်း သက်ရောက်သည်။ ဥမင်သည် စက္ကန့်အနည်းငယ် ပြန်လည်ချိတ်ဆက်မည်။',
  splitTunnelResetHint:
    'အက်ပ်ကို ပြန်စတင်သည့်အခါ အီရန်နှင့် တရုတ် သတ်မှတ်ချက်များ ပြန်လည်သတ်မှတ်မည်။',
  splitTunnelResetHintWithApps:
    'အက်ပ်ကို ပြန်စတင်သည့်အခါ အီရန်နှင့် တရုတ် သတ်မှတ်ချက်များ ပြန်လည်သတ်မှတ်မည်။ ချွင်းချက်ပြုထားသော အက်ပ်များကို ထိန်းသိမ်းထားမည်။',

  // --- In-app update check (manifest banner / blocking screen / broadcast notice) ---
  updateRequiredTitle: 'အပ်ဒိတ် လုပ်ရန် လိုအပ်သည်',
  updateRequiredBody:
    'ဤ OpenNet ဗားရှင်းသည် ရီလေး ကွန်ရက်သို့ ချိတ်ဆက်၍ မရတော့ပါ။ ဆက်လက်အသုံးပြုနိုင်ရန် နောက်ဆုံးထွက် ဗားရှင်းကို ထည့်သွင်းပါ။',
  updateVersionTransition: (current: string, latest: string) =>
    `v${current} -> v${latest}`,
  updateActionNow: 'အပ်ဒိတ်လုပ်မည်',
  updateActionLater: 'နောက်မှ',
  updateContinueAnyway: 'မည်သို့ပင်ဖြစ်စေ ဆက်လုပ်မည်',
  updateBannerTitle: 'အပ်ဒိတ် ရနိုင်ပါပြီ',
  updateBannerBody: (latest: string) =>
    `ဗားရှင်း ${latest} တွင် အရေးကြီးသော ပြင်ဆင်ချက်များ ပါဝင်သည်။ အဆင်ပြေချိန်တွင် အပ်ဒိတ်လုပ်ပါ။`,
  updateSettingTitle: 'အပ်ဒိတ် ရနိုင်ပါပြီ',
  updateSettingSubtitle: (current: string, latest: string) =>
    `သင် v${current} ကို သုံးနေပြီး v${latest} ထွက်ရှိပြီးဖြစ်သည်။ ရယူရန် တို့ပါ။`,
  noticeDismiss: 'ပိတ်မည်',
  noticeLearnMore: 'ပိုမိုလေ့လာရန်',
  errorAccessDenied:
    'ဤစက်၏ ဝင်ရောက်ခွင့်ကို ပိတ်ထားသဖြင့် ချိတ်ဆက်၍ မရပါ။ OpenNet အကူအညီဌာနကို ဆက်သွယ်ပါ။',
  errorEnrollmentRefused:
    'မှတ်ပုံတင်၍ မရပါ။ အခြား VPN များကို ဖြုတ်ပြီး ထပ်စမ်းပါ။',
  clockWarningTitle: 'စက်၏ ရက်စွဲနှင့် အချိန်ကို စစ်ဆေးပါ',
  clockWarningBody:
    'ဤစက်၏ ရက်စွဲနှင့် အချိန် မှားနေပုံရပြီး ၎င်းကြောင့် OpenNet ချိတ်ဆက်၍ မရနိုင်ပါ။ စက်ဆက်တင်တွင် ရက်စွဲနှင့် အချိန်ကို အလိုအလျောက် သတ်မှတ်ရန် ဖွင့်ပြီး ထပ်စမ်းပါ။',
  clockWarningRetry: 'ထပ်စမ်းပါ',
  // Desktop client only: the local proxy rows in Settings (DesktopProxySection).
  desktopProxyHeader: 'ဒေသတွင်း ပရောက်စီ',
  desktopProxyEndpointTitle: 'လိပ်စာ',
  desktopProxyEndpointConnected: (endpoint: string) => `${endpoint} · ယခု အသုံးပြုနိုင်သည်`,
  desktopProxyEndpointIdle: (endpoint: string) => `${endpoint} · ချိတ်ဆက်ထားစဉ် အသုံးပြုနိုင်သည်`,
  desktopProxyPreparing: 'ဒေသတွင်း ပရောက်စီ လိပ်စာကို ပြင်ဆင်နေသည်…',
  desktopProxyPersistenceTitle: 'လိပ်စာ တည်မြဲမှု',
  desktopShellIntegrationTitle: 'Shell ပေါင်းစည်းမှု',
  desktopShellEnableTitle: 'ဤ shell တွင် ဖွင့်ရန်',
  desktopShellEnableSubtitle: 'ရှိပြီးသား ပရောက်စီတန်ဖိုးများနှင့် မသတ်မှတ်ထားသော အခြေအနေကို ထိန်းသိမ်းထားသည်။',
  desktopShellEnableRequiresConnection: 'ဤ shell တွင် မဖွင့်မီ OpenNet ကို ချိတ်ဆက်ပါ။',
  desktopShellRestoreTitle: 'ဤ shell ကို ပြန်လည်ရယူရန်',
  desktopShellRestoreSubtitle: 'ချိတ်ဆက်မှုဖြတ်ပြီးနောက်၊ မအောင်မြင်ပါက၊ ထွက်ပြီးနောက် သို့မဟုတ် ပျက်ကျပြီးနောက် လုပ်ဆောင်ပါ။',
  desktopTunModeTitle: 'TUN မုဒ်',
  desktopTunModeSubtitleOff:
    'ပိတ်ထားသည်။ စနစ်ပရောက်စီကို သုံးသော အက်ပ်များသာ OpenNet မှတစ်ဆင့် သွားသည်။',
  desktopTunModeSubtitleOn: 'ဖွင့်ထားသည်။ ဤစက်မှ ဒေတာအားလုံး OpenNet မှတစ်ဆင့် သွားသည်။',
  desktopTunModeRestartNote:
    'ဖွင့်လိုက်ပါက OpenNet ကို စီမံခန့်ခွဲသူအခွင့်အရေးဖြင့် ပြန်လည်စတင်မည်။',
  desktopTunModeRequiresDisconnect: 'မုဒ်ပြောင်းရန် ချိတ်ဆက်မှုကို ဖြတ်ပါ။',
  // TODO(my): fork strings are intentionally left in English — see README-FORK-AR.md.
  forkChecking: 'Checking…',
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
  forkLoginPasswordChanged: 'စကားဝှက် ပြောင်းထားပါသည်။ စကားဝှက်အသစ်ဖြင့် ဝင်ရောက်ပါ။',
  forkBlockedTitle: 'အသုံးပြုခွင့် ရပ်ဆိုင်းထားသည်',
  forkBlockedBody: 'ဤစက်ပစ္စည်းကို စီမံခန့်ခွဲသူက ရပ်ဆိုင်းထားပြီး VPN ကို ချိတ်ဆက်မှု ဖြတ်ထားသည်။ မှားယွင်းသည်ဟု ထင်ပါက အကူအညီဌာနကို ဆက်သွယ်ပါ။',
  forkBlockedRetry: 'ထပ်မံ ဝင်ရောက်ကြည့်ပါ',
  forkUpdateStoppingTunnel: 'မွမ်းမံမီ VPN ကို ဖြတ်နေသည်…',
  desktopUpdateAvailable: (version: string) => `ဗားရှင်း ${version} ရရှိနိုင်ပါပြီ`,
  desktopUpdateBody: 'OpenNet ၏ ဗားရှင်းအသစ် ထွက်ရှိပါပြီ။ ယခု ထည့်သွင်းပါ: အက်ပ်ပိတ်ပြီး မိမိကိုယ်ကို အစားထိုးကာ ပြန်ဖွင့်ပါမည်။',
  desktopUpdateAction: 'မွမ်းမံ',
  desktopUpdateInstall: 'ယခု ထည့်သွင်း',
  desktopUpdateDownload: 'ဒေါင်းလုဒ် ဖွင့်',
  desktopUpdateLater: 'နောက်မှ',
  desktopUpdateInstalling: 'ဒေါင်းလုဒ်ဆွဲပြီး ထည့်သွင်းနေသည်…',
  desktopUpdateFailed: 'မွမ်းမံမှု မပြီးပါ။ ထပ်စမ်းပါ သို့မဟုတ် ထုတ်ဝေမှု စာမျက်နှာမှ ဒေါင်းလုဒ်ဆွဲပါ။',
  adminTitle: 'ထိန်းချုပ်မှု',
  adminEntryTitle: 'ထိန်းချုပ်မှု',
  adminEntrySubtitle: 'အသုံးပြုသူများ၊ စက်ရှင်များနှင့် ခွင့်ပြုချက်',
  adminRefresh: 'ပြန်လည်ဖတ်ရှု',
  adminOnlineHeader: 'ယခု အွန်လိုင်း',
  adminUsersHeader: 'အသုံးပြုသူများ',
  adminAddHeader: 'အသုံးပြုသူ ထည့်ရန်',
  adminNamePlaceholder: 'အမည်',
  adminPasswordPlaceholder: 'စကားဝှက်',
  adminAddAction: 'ထည့်ရန်',
  adminBadgeAdmin: 'စီမံသူ',
  adminBadgeOnline: 'အသုံးပြုနေ',
  adminBadgeBlocked: 'ပိတ်ထား',
  adminEmptyOnline: 'ယခု အွန်လိုင်းတွင် မည်သူမျှ မရှိပါ။',
  adminEmptyUsers: 'အသုံးပြုသူ မရှိသေးပါ။',
  adminActionBlock: 'ပိတ်ရန်',
  adminActionUnblock: 'ပြန်ဖွင့်ရန်',
  adminActionKick: 'ချိတ်ဆက်မှု ဖြတ်ရန်',
  adminActionPassword: 'စကားဝှက်',
  adminActionRevoke: 'စကားဝှက် ပယ်ဖျက်ရန်',
  adminActionDelete: 'ဖျက်ရန်',
  adminActionMakeAdmin: 'စီမံသူ ဖြစ်စေရန်',
  adminActionRemoveAdmin: 'စီမံသူ ဖယ်ရှားရန်',
  adminConfirmTitle: 'သေချာပါသလား',
  adminConfirmBlock: (name: string) =>
    `${name} ကို ပိတ်မလား။ VPN ချိတ်ဆက်မှု ဖြတ်သွားပြီး ပြန်ဖွင့်သည်အထိ ဝင်ရောက်နိုင်မည် မဟုတ်ပါ။`,
  adminConfirmKick: (name: string) =>
    `${name} ၏ ချိတ်ဆက်မှုကို ယခု ဖြတ်မလား။ အကောင့် ကျန်ရှိပြီး ပြန်ဝင်နိုင်ပါသည်။`,
  adminConfirmDelete: (name: string) =>
    `${name} ကို ဖျက်မလား။ အကောင့်နှင့် မှတ်တမ်းများ ဖျက်သွားပြီး ထိုစက်မှ ဝင်ရောက်နိုင်မည် မဟုတ်ပါ။`,
  adminConfirmRevoke: (name: string) =>
    `${name} ၏ စကားဝှက်ကို ပယ်ဖျက်မလား။ ချိတ်ဆက်မှု ဖြတ်သွားပြီး စကားဝှက်အသစ် မသတ်မှတ်မချင်း မည်သူမျှ ဝင်ရောက်နိုင်မည် မဟုတ်ပါ။`,
  adminConfirmYes: 'အတည်ပြု',
  adminConfirmNo: 'မလုပ်တော့',
  adminPasswordTitle: (name: string) => `${name} အတွက် စကားဝှက်အသစ်`,
  adminPasswordSave: 'သိမ်း',
  adminDone: 'ပြီးပါပြီ။',
  adminFailed: 'မအောင်မြင်ပါ။ ထပ်စမ်းပါ။',
  adminNotAllowed: 'ဤအကောင့်သည် စီမံသူ မဟုတ်ပါ။',
  adminAdded: 'အသုံးပြုသူ ထည့်ပြီးပါပြီ။',
  adminExists: 'ဤအမည် အသုံးပြုပြီးဖြစ်သည်။',
  adminSelf: 'သင့်အကောင့်တွင် ဤအရာကို မလုပ်နိုင်ပါ။',
  adminIdleNow: 'ယခု အသုံးပြုနေ',
  adminIdleMinutes: (minutes: number) => `နောက်ဆုံး အချက်ပြ ${minutes} မိနစ်က`,
  adminLastSeen: 'မဝင်ရောက်ရသေးပါ',
  forkUpdateTitle: 'Update first',
  forkUpdateBody: 'A newer version is required. Install it, then open the app again and log in with your password.',
  forkUpdateVersionTransition: (installed: string, latest: string) =>
    `Installed ${installed} · latest ${latest}`,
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
  supportTitle: 'Support',
  supportIntro: 'For help and technical support, call us or message us on WhatsApp.',
  supportCall: 'CALL',
  supportWhatsApp: 'WhatsApp',
  actionCopy: 'ကူးယူရန်',
  actionCopied: 'ကူးယူပြီး',
};
