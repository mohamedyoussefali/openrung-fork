import type { Strings } from './en';

/** Ported from `res/values-ar/strings.xml`; missing keys fall back to English. */
export const ar: Partial<Strings> = {
  appName: 'OpenNet',
  actionConnect: 'اتصال',
  actionDisconnect: 'قطع الاتصال',
  readyLog: 'جاهز. اضغط على «اتصال» للتوجيه عبر مُرحّل.',
  logLineFormat: (line: string) => `> ${line}`,
  errorLineFormat: (error: string) => `! ${error}`,
  settingsTitle: 'الإعدادات',
  backContentDescription: 'رجوع',
  languageSettingTitle: 'اللغة',
  languageSettingSubtitle: 'استخدم لغة النظام أو اختر لغة لـ OpenNet.',
  languageSystem: 'افتراضي النظام',
  languageEnglish: 'English',
  languageSimplifiedChinese: '简体中文',
  languageTraditionalChinese: '繁體中文',
  languagePersian: 'فارسی',
  languageRussian: 'Русский',
  languageArabic: 'العربية',
  languageTurkish: 'Türkçe',
  languageVietnamese: 'Tiếng Việt',
  languageBurmese: 'မြန်မာ',
  statusDisconnected: 'غير متصل',
  statusPreparing: 'جار تجهيز VPN',
  statusConnecting: 'جار الاتصال',
  statusConnected: 'متصل',
  statusDisconnecting: 'جار قطع الاتصال',
  statusFailed: 'فشل',

  // Redesigned shell (tabs / about / section headers).
  tabHome: 'الرئيسية',
  tabSettings: 'الإعدادات',
  tabAbout: 'الدعم الفني',
  aboutTitle: 'من نحن',
  relayAuto: 'اختيار المرحّل تلقائيًا',
  widgetStatusDisconnected: 'غير\nمتصل',
  widgetName: 'اتصال سريع',
  widgetDescription:
    'اتصل بمرحّل يتم اختياره تلقائيًا من الشاشة الرئيسية.',
  relayClassOfficial: 'رسمي',
  relayClassVolunteer: 'متطوع',
  settingsGeneralHeader: 'عام',
  settingsDiagnosticsHeader: 'التشخيص',

  // Content description (accessibility).
  openContentDescription: 'فتح',

  // Speed test link (settings).
  speedTestSettingTitle: 'اختبار السرعة',
  speedTestSettingSubtitle: 'بيشتغل جوه التطبيق، من خلال النفق',
  speedTestRequiresConnection: 'اتصل أولاً لقياس النفق',
  speedTestTitle: 'اختبار السرعة',
  speedTestIntro:
    'بيقيس المسار من خلال الـVPN: زمن الاستجابة، والتنزيل، والرفع، والقياس جوه التطبيق. دي السرعة اللي الـVPN بيديها لك، مش سرعة خطك الأصلية.',
  speedTestPing: 'زمن الاستجابة',
  speedTestDownload: 'تنزيل',
  speedTestUpload: 'رفع',
  speedTestUnitMs: 'مللي ثانية',
  speedTestUnitMbps: 'ميجابت/ث',
  speedTestRun: 'ابدأ الاختبار',
  speedTestRunning: 'جارٍ الاختبار…',
  speedTestFailed: 'الاختبار مكملش. اتأكد من الاتصال وجرّب تاني.',
  speedTestUnavailable: 'اختبار السرعة مش متاح في النسخة دي.',
  speedTestLatencyDetail: (min: string, max: string) => `تفاوت زمن الاستجابة: ${min}–${max} مللي ثانية`,

  // Map view (relay exit nodes).
  mapContentDescription:
    'خريطة عقد الخروج المتاحة في منطقة آسيا والمحيط الهادئ',
  mapLoading: 'جار تحديد مواقع عقد الخروج المتاحة…',
  mapFailed: 'تعذّر تحميل عقد الخروج — اضغط لإعادة المحاولة',
  mapRelaysOnline: (count: number) =>
    count === 1 ? 'مُرحّل واحد متاح' : `${count} مُرحّلات متاحة`,
  mapNoNodes: 'لا توجد عقد خروج متاحة الآن',

  // Recents, map/list toggle, and list view.
  recentsLabel: 'الأخيرة',
  viewToggleMap: 'خريطة',
  viewToggleList: 'قائمة',
  listContentDescription: 'قائمة عقد الخروج المتاحة',
  listRelayCount: (count: number) =>
    count === 1 ? 'مُرحّل واحد' : `${count} مُرحّلات`,

  // Debug console (diagnostics).
  debugSettingTitle: 'تصحيح الأخطاء',
  debugSettingSubtitle: 'وحدة تحكم الاتصال والتشخيص.',
  debugTitle: 'وحدة تحكم التصحيح',

  // Open-source licenses screen.
  licensesSettingTitle: 'تراخيص المصدر المفتوح',
  licensesSettingSubtitle: 'التراخيص والإسناد للبرامج المُضمّنة.',
  licensesTitle: 'تراخيص المصدر المفتوح',
  licensesIntro:
    'OpenNet برمجية حرة مُرخّصة بموجب GPL-3.0-or-later لأنها ترتبط بـ sing-box. الكود المصدري الكامل المقابل لهذا الإصدار متاح عبر الرابط أدناه.',
  licensesSourceTitle: 'الكود المصدري',
  privacyPolicyTitle: 'سياسة الخصوصية',
  privacyPolicySubtitle:
    'كيفية تعامل OpenNet مع بيانات التشخيص والمعلومات الشخصية.',
  licensesFullTextTitle: 'نصوص التراخيص الكاملة',
  licensesFullTextSubtitle: 'GNU GPL-3.0 وإشعارات الجهات الخارجية.',
  licensesComponentsHeader: 'المكوّنات',
  shareAppStoreTitle: 'مشاركة OpenNet',
  shareAppStoreSubtitle:
    'أرسل رابط App Store ليتمكّن الآخرون من تثبيت OpenNet.',
  shareAppStoreMessage:
    'احصل على OpenNet من App Store:',
  shareAppStoreErrorTitle: 'تعذّرت مشاركة OpenNet',
  shareAppStoreErrorBody:
    'تعذّرت مشاركة رابط App Store. حاول مرة أخرى.',

  // Home overlay and about screen.
  homeTagline: 'شبكة المُرحّلات',
  homeSlogan: 'الوصول إلى الإنترنت حق،\nوليس امتيازًا',
  aboutMissionLead: 'نؤمن بأن الوصول إلى الإنترنت حق، وليس امتيازًا',
  aboutMissionBody:
    'وليس ورقة مساومة يتداولها أصحاب السلطة. إن الحق في المعلومات متأصل في إنسانيتنا، ولا ينبغي السماح لأي جدار ناري بمَحوه. ومع ذلك، يعيش اليوم مليارات البشر خلف جدران بُنيت لإبقاء المعلومات خارجًا والصمت داخلًا؛ حيث يُرجع بحث Google خطأ 404، وقد يكون طرح سؤال أمرًا خطيرًا، وينتهي الفضول عند صفحة محجوبة.\n\nوُجد OpenNet ليغيّر ذلك.\n\nنحن نبني سُلّمًا يتجاوز تلك الجدران. يشارك أشخاص عاديون حول العالم اتصالاتهم كي يتمكن شخص على الجانب الآخر من جدار ناري من الوصول إلى الإنترنت المفتوح.\n\nالمعلومات قوة، وهذه القوة ملك لنا، لا لمن يريدون انتزاعها منا.',
  aboutSupportHeader: 'ادعمونا',
  donateTitle: 'تبرّع',
  donateSubtitle:
    'ساعدنا على إبقاء السلّم قائمًا. تذهب التبرعات إلى مؤسسة OpenNet.',
  aboutLegalHeader: 'الشؤون القانونية',
  aboutFollowHeader: 'تابعنا',

  // --- Split tunneling (settings row + screen + Android app picker) ---
  splitTunnelSettingTitle: 'تقسيم النفق',
  splitTunnelSettingSubtitleOn: 'مفعّل — المرور المحدد يتجاوز المُرحّل.',
  splitTunnelSettingSubtitleOff: 'متوقف — كل المرور يمر عبر المُرحّل.',
  splitTunnelHeader: 'تقسيم النفق',
  splitTunnelMasterTitle: 'تقسيم النفق',
  splitTunnelMasterSubtitle: 'أرسل المرور المحدد خارج نفق المُرحّل.',
  splitTunnelBypassHeader: 'تجاوز',
  splitTunnelLanTitle: 'الشبكة المحلية',
  splitTunnelLanSubtitle:
    'الوصول مباشرة إلى الطابعات وأجهزة التلفاز وسائر أجهزة الشبكة المحلية.',
  splitTunnelIranTitle: 'المواقع والتطبيقات الإيرانية',
  splitTunnelIranSubtitle: 'وجّه الخدمات الإيرانية مباشرة وبالسرعة الكاملة.',
  splitTunnelChinaTitle: 'المواقع والتطبيقات الصينية',
  splitTunnelChinaSubtitle: 'وجّه الخدمات الصينية مباشرة وبالسرعة الكاملة.',
  splitTunnelAppsHeader: 'التطبيقات',
  splitTunnelAppsTitle: 'التطبيقات المتجاوِزة',
  splitTunnelAppsSubtitle: (count: number) =>
    `التطبيقات التي تتجاوز VPN: ${count}.`,
  splitTunnelAppPickerTitle: 'التطبيقات المتجاوِزة',
  splitTunnelAppPickerLoading: 'جار تحميل التطبيقات المثبّتة…',
  splitTunnelAppPickerEmpty: 'لم يُعثر على تطبيقات قابلة للتشغيل.',
  splitTunnelAppPickerClose: 'إغلاق',
  splitTunnelApplyHint:
    'تُطبَّق التغييرات فورًا؛ يعيد النفق الاتصال لبضع ثوانٍ.',
  splitTunnelResetHint:
    'تُعاد إعدادات إيران والصين إلى الوضع الافتراضي عند إعادة تشغيل التطبيق.',
  splitTunnelResetHintWithApps:
    'تُعاد إعدادات إيران والصين إلى الوضع الافتراضي عند إعادة تشغيل التطبيق؛ أما التطبيقات المستثناة فتُحفظ.',

  // --- In-app update check (manifest banner / blocking screen / broadcast notice) ---
  updateRequiredTitle: 'التحديث مطلوب',
  updateRequiredBody:
    'لم يعد بإمكان هذا الإصدار من OpenNet الاتصال بشبكة المُرحّلات. ثبّت أحدث إصدار للمتابعة.',
  updateVersionTransition: (current: string, latest: string) =>
    `v${current} -> v${latest}`,
  updateActionNow: 'تحديث',
  updateActionLater: 'لاحقًا',
  updateContinueAnyway: 'المتابعة على أي حال',
  updateBannerTitle: 'يتوفر تحديث',
  updateBannerBody: (latest: string) =>
    `يتضمّن الإصدار ${latest} إصلاحات مهمة. حدّث عندما تستطيع.`,
  updateSettingTitle: 'يتوفر تحديث',
  updateSettingSubtitle: (current: string, latest: string) =>
    `لديك v${current}؛ وصدر v${latest}. اضغط للحصول عليه.`,
  noticeDismiss: 'تجاهل',
  noticeLearnMore: 'معرفة المزيد',
  errorAccessDenied:
    'تم تعطيل وصول هذا الجهاز، لذا لا يمكنه الاتصال. تواصل مع دعم OpenNet.',
  errorEnrollmentRefused: 'فشل التسجيل. افصل شبكات VPN الأخرى وأعد المحاولة.',
  clockWarningTitle: 'تحقّق من التاريخ والوقت على جهازك',
  clockWarningBody:
    'يبدو أن التاريخ والوقت على هذا الجهاز غير صحيحين، وقد يمنع ذلك OpenNet من الاتصال. فعّل الضبط التلقائي للتاريخ والوقت في إعدادات الجهاز ثم أعد المحاولة.',
  clockWarningRetry: 'إعادة المحاولة',
  // Desktop client only: the local proxy rows in Settings (DesktopProxySection).
  desktopProxyHeader: 'الوكيل المحلي',
  desktopProxyEndpointTitle: 'العنوان',
  desktopProxyEndpointConnected: (endpoint: string) => `${endpoint} · متاح الآن`,
  desktopProxyEndpointIdle: (endpoint: string) => `${endpoint} · متاح عند الاتصال`,
  desktopProxyPreparing: 'جارٍ تجهيز عنوان الوكيل المحلي…',
  desktopProxyPersistenceTitle: 'ثبات العنوان',
  desktopShellIntegrationTitle: 'تكامل الطرفية',
  desktopShellEnableTitle: 'التفعيل في هذه الطرفية',
  desktopShellEnableSubtitle: 'يحافظ على قيم الوكيل الحالية وحالة عدم التعيين.',
  desktopShellEnableRequiresConnection: 'اتصل بـ OpenNet قبل التفعيل في هذه الطرفية.',
  desktopShellRestoreTitle: 'استعادة هذه الطرفية',
  desktopShellRestoreSubtitle: 'شغّله بعد قطع الاتصال أو الفشل أو الإغلاق أو التعطل.',
  desktopTunModeTitle: 'وضع TUN',
  desktopTunModeSubtitleOff: 'متوقف. تمر عبر OpenNet التطبيقات التي تستخدم وكيل النظام فقط.',
  desktopTunModeSubtitleOn: 'مفعّل. تمر كل حركة البيانات من هذا الجهاز عبر OpenNet.',
  desktopTunModeRestartNote: 'تفعيله يعيد تشغيل OpenNet بصلاحيات المسؤول.',
  desktopTunModeRequiresDisconnect: 'اقطع الاتصال لتغيير الوضع.',
  // --- إضافات الفورك: شاشة كلمة المرور وشاشة التحديث الإجباري ---
  forkChecking: 'جارٍ التحقق…',
  forkPasswordTitle: 'أدخل كلمة المرور',
  forkPasswordBody: 'الإصدار ده للمستخدمين المصرّح لهم بس. اكتب كلمة المرور اللي اتبعتت لك.',
  forkPasswordPlaceholder: 'كلمة المرور',
  forkPasswordShow: 'إظهار',
  forkPasswordHide: 'إخفاء',
  forkPasswordAction: 'دخول',
  forkLoginInvalid: 'كلمة المرور غلط. جرّب تاني.',
  forkLoginBlocked: 'الحساب ده متوقف. تواصل مع المسؤول.',
  forkLoginOtherDevice:
    'كلمة المرور دي مربوطة بجهاز تاني. اطلب من المسؤول يفكّ ربط الجهاز.',
  forkLoginAlreadyOnline: 'كلمة المرور دي مفتوحة على جهاز تاني دلوقتي. اقفل التطبيق هناك الأول.',
  forkLoginNetwork: 'مش قادر أوصل للسيرفر. اتأكد من الإنترنت وجرّب تاني.',
  forkLoginNotConfigured: 'الإصدار ده لسه مش متظبط: رابط Supabase والمفتاح العام ناقصين.',
  forkUpdateTitle: 'حدّث الأول',
  forkLoginPasswordChanged: 'كلمة المرور اتغيّرت. سجّل الدخول بكلمة المرور الجديدة.',
  forkBlockedTitle: 'تم إيقاف الوصول',
  forkBlockedBody: 'تم إيقاف الجهاز ده من قِبل المسؤول، وتم فصل الـVPN. لو في خطأ تواصل مع الدعم الفني.',
  forkBlockedRetry: 'جرّب تسجيل الدخول تاني',
  forkUpdateStoppingTunnel: 'بنفصل الـVPN قبل التحديث…',
  adminTitle: 'التحكم',
  adminEntryTitle: 'التحكم',
  adminEntrySubtitle: 'المستخدمون والجلسات والصلاحيات',
  adminRefresh: 'تحديث',
  adminOnlineHeader: 'متصل الآن',
  adminUsersHeader: 'المستخدمون',
  adminAddHeader: 'إضافة مستخدم',
  adminNamePlaceholder: 'الاسم',
  adminPasswordPlaceholder: 'كلمة المرور',
  adminAddAction: 'إضافة',
  adminBadgeAdmin: 'مسؤول',
  adminBadgeOnline: 'نشط',
  adminBadgeBlocked: 'موقوف',
  adminEmptyOnline: 'مفيش حد متصل دلوقتي.',
  adminEmptyUsers: 'لسه مفيش مستخدمين.',
  adminActionBlock: 'إيقاف',
  adminActionUnblock: 'تشغيل',
  adminActionKick: 'فصل',
  adminActionPassword: 'كلمة المرور',
  adminActionRevoke: 'إلغاء كلمة المرور',
  adminActionDelete: 'حذف',
  adminActionMakeAdmin: 'خليه مسؤول',
  adminActionRemoveAdmin: 'شيل صلاحية المسؤول',
  adminConfirmTitle: 'متأكد؟',
  adminConfirmBlock: (name: string) =>
    `إيقاف ${name}؟ الـVPN بيتفصل حالًا ومش هيعرف يدخل تاني لحد ما تشغّله.`,
  adminConfirmKick: (name: string) =>
    `فصل ${name} دلوقتي؟ الحساب هيفضل زي ما هو وهيدخل تاني عادي.`,
  adminConfirmDelete: (name: string) =>
    `حذف ${name}؟ الحساب وكل تاريخه هيتشالوا والجهاز ده مش هيعرف يدخل تاني.`,
  adminConfirmRevoke: (name: string) =>
    `إلغاء كلمة مرور ${name}؟ هيتفصل ومحدش هيعرف يدخل لحد ما تحط كلمة مرور جديدة.`,
  adminConfirmYes: 'تأكيد',
  adminConfirmNo: 'إلغاء',
  adminPasswordTitle: (name: string) => `كلمة مرور جديدة لـ ${name}`,
  adminPasswordSave: 'حفظ',
  adminDone: 'تم.',
  adminFailed: 'مش عارف أنفّذ ده. جرّب تاني.',
  adminNotAllowed: 'الحساب ده مش مسؤول.',
  adminAdded: 'تمت الإضافة.',
  adminExists: 'الاسم ده مستخدم بالفعل.',
  adminSelf: 'مش مسموح تعمل ده على حسابك.',
  adminIdleNow: 'شغال دلوقتي',
  adminIdleMinutes: (minutes: number) => `آخر إشارة من ${minutes} دقيقة`,
  adminLastSeen: 'لسه ما دخلش',
  forkUpdateBody: 'لازم تحدّث التطبيق قبل ما تكمّل. نزّل الإصدار الجديد وثبّته، وبعدها افتح التطبيق تاني وسجّل دخولك بكلمة المرور.',
  forkUpdateVersionTransition: (installed: string, latest: string) =>
    `المثبّت ${installed} · الأحدث ${latest}`,
  forkUpdateAction: 'نزّل وثبّت التحديث',
  forkUpdateActionShort: 'تحديث',
  forkUpdateDownloading: (percent: number) => `جار التنزيل… ${percent}%`,
  forkUpdateInstalling: 'جار فتح المُثبّت…',
  forkUpdateDownloadFailed: 'التنزيل مكملش. اتأكد من الاتصال وجرّب تاني.',
  forkUpdateRetry: 'جرّب تاني',
  forkUpdateSize: (done: string, total: string) => `${done} من ${total}`,
  forkUpdateOptionalTitle: 'فيه إصدار جديد',
  forkUpdateOptionalBody: (latest: string) => `الإصدار ${latest} نزل. التحديث بياخد دقيقة.`,
  forkUpdateAfterInstall: 'بعد التثبيت افتح التطبيق تاني — كلمة المرور شغالة زي ما هي.',
  forkUpdateLater: 'بعدين',
  forkVersionLabel: (version: string) => `الإصدار ${version}`,
  supportTitle: 'الدعم الفني',
  supportIntro: 'للتواصل والدعم الفني، كلّمنا أو ابعتلنا رسالة على واتساب.',
  supportCall: 'اتصال',
  supportWhatsApp: 'واتساب',
  actionCopy: 'نسخ',
  actionCopied: 'تم النسخ',
};
