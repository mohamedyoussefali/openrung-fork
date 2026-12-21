import type { Strings } from './en';

/** Ported from `res/values-zh-rCN/strings.xml`; missing keys fall back to English. */
export const zhCN: Partial<Strings> = {
  appName: 'OpenNet',
  actionConnect: '连接',
  actionDisconnect: '断开连接',
  readyLog: '就绪。点按"连接"即可通过中继路由。',
  logLineFormat: (line: string) => `> ${line}`,
  errorLineFormat: (error: string) => `! ${error}`,
  settingsTitle: '设置',
  backContentDescription: '返回',
  languageSettingTitle: '语言',
  languageSettingSubtitle: '使用系统语言，或为 OpenNet 选择语言。',
  languageSystem: '跟随系统',
  languageEnglish: 'English',
  languageSimplifiedChinese: '简体中文',
  languageTraditionalChinese: '繁體中文',
  languagePersian: 'فارسی',
  languageRussian: 'Русский',
  languageArabic: 'العربية',
  languageTurkish: 'Türkçe',
  languageVietnamese: 'Tiếng Việt',
  languageBurmese: 'မြန်မာ',
  statusDisconnected: '已断开',
  statusPreparing: '正在准备 VPN',
  statusConnecting: '正在连接',
  statusConnected: '已连接',
  statusDisconnecting: '正在断开',
  statusFailed: '失败',

  // Redesigned shell (tabs / about / section headers).
  tabHome: '首页',
  tabSettings: '设置',
  tabAbout: '支持',
  aboutTitle: '关于我们',
  relayAuto: '自动选择中继',
  widgetStatusDisconnected: '未连接',
  widgetName: '快速连接',
  widgetDescription:
    '从主屏幕连接到自动选择的中继。',
  relayClassOfficial: '官方',
  relayClassVolunteer: '志愿',
  settingsGeneralHeader: '常规',
  settingsDiagnosticsHeader: '诊断',

  // Generic open affordance (accessibility).
  openContentDescription: '打开',

  // Speed test link (settings).
  speedTestSettingTitle: '测速',
  speedTestSettingSubtitle: '在应用内通过隧道运行',
  speedTestRequiresConnection: '请先连接，再测量隧道速度',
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

  // Map view (relay exit nodes).
  mapContentDescription: '亚太地区可用出口节点的地图',
  mapLoading: '正在定位可用的出口节点…',
  mapFailed: '无法加载出口节点 — 点按重试',
  mapRelaysOnline: (count: number) => `${count} 个可用中继`,
  mapNoNodes: '当前没有可用的出口节点',

  // Recent locations.
  recentsLabel: '最近使用',

  // Map / list view toggle.
  viewToggleMap: '地图',
  viewToggleList: '列表',

  // List view (relay exit nodes).
  listContentDescription: '可用出口节点列表',
  listRelayCount: (count: number) =>
    count === 1 ? '1 个中继' : `${count} 个中继`,

  // Debug console (diagnostics).
  debugSettingTitle: '调试',
  debugSettingSubtitle: '连接控制台与诊断信息。',
  debugTitle: '调试控制台',

  // Open-source licenses.
  licensesSettingTitle: '开源许可',
  licensesSettingSubtitle: '捆绑软件的许可与署名。',
  licensesTitle: '开源许可',
  licensesIntro:
    'OpenNet 是自由软件，依据 GPL-3.0-or-later 授权，因为它链接了 sing-box。本次构建的完整对应源代码可通过下方链接获取。',
  licensesSourceTitle: '源代码',
  privacyPolicyTitle: '隐私政策',
  privacyPolicySubtitle: 'OpenNet 如何处理诊断数据和个人信息。',
  licensesFullTextTitle: '完整许可文本',
  licensesFullTextSubtitle: 'GNU GPL-3.0 及第三方声明。',
  licensesComponentsHeader: '组件',
  shareAppStoreTitle: '分享 OpenNet',
  shareAppStoreSubtitle:
    '发送 App Store 链接，供他人安装 OpenNet。',
  shareAppStoreMessage:
    '在 App Store 获取 OpenNet：',
  shareAppStoreErrorTitle: '无法分享 OpenNet',
  shareAppStoreErrorBody:
    '无法分享 App Store 链接。请重试。',

  // Home tagline and about screen.
  homeTagline: '中继网络',
  homeSlogan: '互联网本非特权',
  aboutMissionLead: '我们相信，互联网接入是一项权利，而不是特权',
  aboutMissionBody:
    '更不应成为掌权者用来交易的筹码。获取信息的权利根植于我们作为人的本质之中，任何防火墙都不应抹去它。然而今天，数十亿人生活在高墙之后；这些墙把信息挡在外面，把沉默困在里面。在那里，Google 搜索只返回 404，提出问题可能带来危险，好奇心止步于被屏蔽的页面。\n\nOpenNet 的存在就是为了改变这一切。\n\n我们正在搭建一架越过高墙的梯子。世界各地的普通人分享自己的网络连接，让防火墙另一边的人能够访问开放的互联网。\n\n信息就是力量，这份力量属于我们，而不属于那些企图从我们手中夺走它的人。',
  aboutSupportHeader: '支持我们',
  donateTitle: '捐助',
  donateSubtitle: '帮助这架梯子继续矗立。捐款将用于 OpenNet 基金会。',
  aboutLegalHeader: '法律信息',
  aboutFollowHeader: '关注我们',

  // --- Split tunneling (settings row + screen + Android app picker) ---
  splitTunnelSettingTitle: '分流',
  splitTunnelSettingSubtitleOn: '已开启 — 选定的流量不经过中继。',
  splitTunnelSettingSubtitleOff: '已关闭 — 所有流量都经过中继。',
  splitTunnelHeader: '分流',
  splitTunnelMasterTitle: '分流',
  splitTunnelMasterSubtitle: '让选定的流量绕过中继隧道。',
  splitTunnelBypassHeader: '绕行',
  splitTunnelLanTitle: '本地网络',
  splitTunnelLanSubtitle: '直接访问打印机、电视等局域网设备。',
  splitTunnelIranTitle: '伊朗网站与应用',
  splitTunnelIranSubtitle: '将伊朗服务直连，获得全速体验。',
  splitTunnelChinaTitle: '中国网站与应用',
  splitTunnelChinaSubtitle: '将中国服务直连，获得全速体验。',
  splitTunnelAppsHeader: '应用',
  splitTunnelAppsTitle: '绕行的应用',
  splitTunnelAppsSubtitle: (count: number) => `${count} 个应用不走 VPN。`,
  splitTunnelAppPickerTitle: '绕行的应用',
  splitTunnelAppPickerLoading: '正在加载已安装的应用…',
  splitTunnelAppPickerEmpty: '未找到可启动的应用。',
  splitTunnelAppPickerClose: '关闭',
  splitTunnelApplyHint: '更改会立即生效；隧道将重连几秒钟。',
  splitTunnelResetHint: '重启应用后，伊朗和中国预设会重置。',
  splitTunnelResetHintWithApps:
    '重启应用后，伊朗和中国预设会重置；已绕过的应用会保留。',

  // --- In-app update check (manifest banner / blocking screen / broadcast notice) ---
  updateRequiredTitle: '需要更新',
  updateRequiredBody:
    '当前版本的 OpenNet 已无法连接中继网络。请安装最新版本以继续使用。',
  updateVersionTransition: (current: string, latest: string) =>
    `v${current} -> v${latest}`,
  updateActionNow: '立即更新',
  updateActionLater: '稍后',
  updateContinueAnyway: '仍然继续',
  updateBannerTitle: '有可用更新',
  updateBannerBody: (latest: string) =>
    `版本 ${latest} 包含重要修复。方便时更新即可。`,
  updateSettingTitle: '有可用更新',
  updateSettingSubtitle: (current: string, latest: string) =>
    `当前为 v${current}，最新版 v${latest} 已发布。点按获取。`,
  noticeDismiss: '关闭',
  noticeLearnMore: '了解更多',
  errorAccessDenied:
    '此设备的访问权限已被停用，无法连接。请联系 OpenNet 支持。',
  errorEnrollmentRefused: '注册失败。请断开其他 VPN 后重试。',
  clockWarningTitle: '请检查设备的日期和时间',
  clockWarningBody:
    '此设备的日期和时间似乎不正确，这可能导致 OpenNet 无法连接。请在设备设置中开启自动设置日期和时间，然后重试。',
  clockWarningRetry: '重试',
  // Desktop client only: the local proxy rows in Settings (DesktopProxySection).
  desktopProxyHeader: '本地代理',
  desktopProxyEndpointTitle: '端点',
  desktopProxyEndpointConnected: (endpoint: string) => `${endpoint} · 现在可用`,
  desktopProxyEndpointIdle: (endpoint: string) => `${endpoint} · 连接后可用`,
  desktopProxyPreparing: '正在准备本地代理端点…',
  desktopProxyPersistenceTitle: '端点持久性',
  desktopShellIntegrationTitle: 'Shell 集成',
  desktopShellEnableTitle: '在此 Shell 中启用',
  desktopShellEnableSubtitle: '保留现有的代理设置和未设置状态。',
  desktopShellEnableRequiresConnection: '请先连接 OpenNet，再在此 Shell 中启用。',
  desktopShellRestoreTitle: '恢复此 Shell',
  desktopShellRestoreSubtitle: '在断开连接、失败、退出或崩溃后运行。',
  desktopTunModeTitle: 'TUN 模式',
  desktopTunModeSubtitleOff: '已关闭。只有使用系统代理的应用会经过 OpenNet。',
  desktopTunModeSubtitleOn: '已开启。此设备的所有流量都会经过 OpenNet。',
  desktopTunModeRestartNote: '开启后，OpenNet 将以管理员权限重新启动。',
  desktopTunModeRequiresDisconnect: '请先断开连接再更改模式。',
  forkChecking: '正在检查…',
  forkPasswordTitle: '输入密码',
  forkPasswordBody: '此版本仅供授权用户使用。请输入提供给您的密码。',
  forkPasswordPlaceholder: '密码',
  forkPasswordShow: '显示',
  forkPasswordHide: '隐藏',
  forkPasswordAction: '解锁',
  forkLoginInvalid: '密码错误，请重试。',
  forkLoginBlocked: '此访问已被停用。请联系管理员。',
  forkLoginOtherDevice: '此密码已绑定到另一台设备。请让管理员重置设备绑定。',
  forkLoginAlreadyOnline: '此密码正在另一台设备上使用。请先在那里关闭应用。',
  forkLoginNetwork: '无法连接服务器。请检查网络后重试。',
  forkLoginNotConfigured: '此版本尚未配置：缺少 Supabase 地址和匿名密钥。',
  forkUpdateTitle: '请先更新',
  forkLoginPasswordChanged: '密码已更改，请用新密码登录。',
  forkBlockedTitle: '已停止访问',
  forkBlockedBody: '管理员已停止此设备的访问，VPN 已断开。如果这是误操作，请联系技术支持。',
  forkBlockedRetry: '重新尝试登录',
  forkUpdateStoppingTunnel: '更新前正在断开 VPN…',
  forkUpdateBody: '需要更新版本。安装后重新打开应用，用您的密码登录。',
  forkUpdateVersionTransition: (installed: string, latest: string) =>
    `已安装 ${installed} · 最新 ${latest}`,
  forkUpdateAction: '下载并安装',
  forkUpdateActionShort: '更新',
  forkUpdateDownloading: (percent: number) => `正在下载… ${percent}%`,
  forkUpdateInstalling: '正在打开安装程序…',
  forkUpdateDownloadFailed: '下载未完成，请检查网络后重试。',
  forkUpdateRetry: '重试',
  forkUpdateSize: (done: string, total: string) => `${done} / ${total}`,
  forkUpdateOptionalTitle: '有新版本可用',
  forkUpdateOptionalBody: (latest: string) => `版本 ${latest} 已发布。更新大约需要一分钟。`,
  forkUpdateAfterInstall: '安装后重新打开应用，密码仍然有效。',
  forkUpdateLater: '以后',
  forkVersionLabel: (version: string) => `版本 ${version}`,
  supportTitle: '支持',
  supportIntro: '如需帮助和技术支持，请致电我们或通过 WhatsApp 联系我们。',
  supportCall: '拨打',
  supportWhatsApp: 'WhatsApp',
  actionCopy: '复制',
  actionCopied: '已复制',
};
