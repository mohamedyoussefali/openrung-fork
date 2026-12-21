import type { Strings } from './en';

/** Ported from `res/values-tr/strings.xml`; missing keys fall back to English. */
export const tr: Partial<Strings> = {
  appName: 'OpenNet',
  actionConnect: 'BAĞLAN',
  actionDisconnect: 'BAĞLANTIYI KES',
  readyLog: "hazır. röle üzerinden yönlendirmek için bağlan'a dokunun.",
  logLineFormat: (line: string) => `> ${line}`,
  errorLineFormat: (error: string) => `! ${error}`,
  settingsTitle: 'Ayarlar',
  backContentDescription: 'Geri',
  languageSettingTitle: 'Dil',
  languageSettingSubtitle:
    'Sistem dilini kullanın veya OpenNet için bir dil seçin.',
  languageSystem: 'Sistem varsayılanı',
  languageEnglish: 'English',
  languageSimplifiedChinese: '简体中文',
  languageTraditionalChinese: '繁體中文',
  languagePersian: 'فارسی',
  languageRussian: 'Русский',
  languageArabic: 'العربية',
  languageTurkish: 'Türkçe',
  languageVietnamese: 'Tiếng Việt',
  languageBurmese: 'မြန်မာ',
  statusDisconnected: 'Bağlı değil',
  statusPreparing: 'VPN hazırlanıyor',
  statusConnecting: 'Bağlanıyor',
  statusConnected: 'Bağlandı',
  statusDisconnecting: 'Bağlantı kesiliyor',
  statusFailed: 'Başarısız',

  // Redesigned shell (tabs / about / section headers).
  tabHome: 'Ana sayfa',
  tabSettings: 'Ayarlar',
  tabAbout: 'Destek',
  aboutTitle: 'Hakkımızda',
  relayAuto: 'otomatik röle seçimi',
  widgetStatusDisconnected: 'Bağlı\ndeğil',
  widgetName: 'Hızlı bağlantı',
  widgetDescription:
    'Ana ekrandan otomatik seçilen bir röleye bağlanın.',
  relayClassOfficial: 'resmi',
  relayClassVolunteer: 'gönüllü',
  settingsGeneralHeader: 'Genel',
  settingsDiagnosticsHeader: 'Tanılama',

  // Content description for the open action.
  openContentDescription: 'Aç',

  // Speed test link (settings).
  speedTestSettingTitle: 'Hız testi',
  speedTestSettingSubtitle: 'Uygulama içinde, tünel üzerinden çalışır',
  speedTestRequiresConnection: 'Tüneli ölçmek için önce bağlanın',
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

  // Exit node map view.
  mapContentDescription:
    'Asya-Pasifik bölgesindeki mevcut çıkış düğümlerinin haritası',
  mapLoading: 'mevcut çıkış düğümleri bulunuyor…',
  mapFailed: 'çıkış düğümleri yüklenemedi — yeniden denemek için dokunun',
  mapRelaysOnline: (count: number) => `${count} röle çevrimiçi`,
  mapNoNodes: 'şu anda mevcut çıkış düğümü yok',

  // Recent locations.
  recentsLabel: 'Son kullanılanlar',

  // Map / list view toggle.
  viewToggleMap: 'Harita',
  viewToggleList: 'Liste',

  // Exit node list view.
  listContentDescription: 'Mevcut çıkış düğümlerinin listesi',
  listRelayCount: (count: number) => (count === 1 ? '1 röle' : `${count} röle`),

  // Debug console (diagnostics).
  debugSettingTitle: 'Hata ayıklama',
  debugSettingSubtitle: 'Bağlantı konsolu ve tanılama.',
  debugTitle: 'Hata ayıklama konsolu',

  // Open-source licenses screen.
  licensesSettingTitle: 'Açık kaynak lisansları',
  licensesSettingSubtitle: 'Paketlenmiş yazılımlar için lisanslar ve atıflar.',
  licensesTitle: 'Açık kaynak lisansları',
  licensesIntro:
    "OpenNet, sing-box'a bağlandığı için GPL-3.0-or-later ile lisanslanan özgür bir yazılımdır. Bu derlemeye karşılık gelen eksiksiz kaynak kodu aşağıdaki bağlantıda mevcuttur.",
  licensesSourceTitle: 'Kaynak kodu',
  privacyPolicyTitle: 'Gizlilik politikası',
  privacyPolicySubtitle:
    "OpenNet'un tanılama verilerini ve kişisel bilgileri nasıl işlediği.",
  licensesFullTextTitle: 'Tam lisans metinleri',
  licensesFullTextSubtitle: 'GNU GPL-3.0 ve üçüncü taraf bildirimleri.',
  licensesComponentsHeader: 'Bileşenler',
  shareAppStoreTitle: "OpenNet'u paylaş",
  shareAppStoreSubtitle:
    "Başkalarının OpenNet'u kurabilmesi için App Store bağlantısını gönderin.",
  shareAppStoreMessage:
    "OpenNet'u App Store'dan indirin:",
  shareAppStoreErrorTitle: 'OpenNet paylaşılamıyor',
  shareAppStoreErrorBody:
    'App Store bağlantısı paylaşılamadı. Tekrar deneyin.',

  // Home overlay and about screen.
  homeTagline: 'röle ağı',
  homeSlogan: 'İnternete erişim bir ayrıcalık değil, haktır',
  aboutMissionLead:
    'İnternete erişimin bir ayrıcalık değil, hak olduğuna inanıyoruz',
  aboutMissionBody:
    'Bu hak, iktidardakilerin pazarlık konusu yapabileceği bir koz değildir. Bilgi edinme hakkı insan oluşumuzun özünde vardır ve hiçbir güvenlik duvarının bunu silmesine izin verilmemelidir. Yine de bugün milyarlarca insan, bilgiyi dışarıda ve sessizliği içeride tutmak için örülmüş duvarların arkasında yaşıyor; Google aramasının 404 döndürdüğü, soru sormanın tehlikeli olabildiği ve merakın engellenmiş bir sayfada sona erdiği yerlerde.\n\nOpenNet bunu değiştirmek için var.\n\nBu duvarların üzerinden bir merdiven inşa ediyoruz. Dünyanın dört bir yanındaki sıradan insanlar bağlantılarını paylaşıyor; böylece bir güvenlik duvarının diğer tarafındaki biri açık internete ulaşabiliyor.\n\nBilgi güçtür ve bu güç, onu bizden almak isteyenlere değil, bize aittir.',
  aboutSupportHeader: 'Bize destek olun',
  donateTitle: 'Bağış yap',
  donateSubtitle:
    'Merdivenin ayakta kalmasına yardım edin. Bağışlar OpenNet Vakfı’na gider.',
  aboutLegalHeader: 'Yasal',
  aboutFollowHeader: 'Bizi takip edin',

  // --- Split tunneling (settings row + screen + Android app picker) ---
  splitTunnelSettingTitle: 'Bölünmüş tünel',
  splitTunnelSettingSubtitleOn: 'Açık — seçilen trafik röleyi atlar.',
  splitTunnelSettingSubtitleOff: 'Kapalı — tüm trafik röle üzerinden geçer.',
  splitTunnelHeader: 'Bölünmüş tünel',
  splitTunnelMasterTitle: 'Bölünmüş tünel',
  splitTunnelMasterSubtitle: 'Seçilen trafiği röle tünelinin dışına gönderin.',
  splitTunnelBypassHeader: 'Baypas',
  splitTunnelLanTitle: 'Yerel ağ',
  splitTunnelLanSubtitle:
    "Yazıcılara, TV'lere ve diğer yerel ağ cihazlarına doğrudan erişin.",
  splitTunnelIranTitle: 'İran siteleri ve uygulamaları',
  splitTunnelIranSubtitle: 'İran servislerini doğrudan, tam hızda yönlendirin.',
  splitTunnelChinaTitle: 'Çin siteleri ve uygulamaları',
  splitTunnelChinaSubtitle: 'Çin servislerini doğrudan, tam hızda yönlendirin.',
  splitTunnelAppsHeader: 'Uygulamalar',
  splitTunnelAppsTitle: 'Baypas edilen uygulamalar',
  splitTunnelAppsSubtitle: (count: number) =>
    `${count} uygulama VPN'i atlıyor.`,
  splitTunnelAppPickerTitle: 'Baypas edilen uygulamalar',
  splitTunnelAppPickerLoading: 'yüklü uygulamalar getiriliyor…',
  splitTunnelAppPickerEmpty: 'başlatılabilir uygulama bulunamadı.',
  splitTunnelAppPickerClose: 'KAPAT',
  splitTunnelApplyHint:
    'değişiklikler hemen uygulanır; tünel birkaç saniyeliğine yeniden bağlanır.',
  splitTunnelResetHint:
    'uygulamayı yeniden başlattığınızda İran ve Çin ön ayarları sıfırlanır.',
  splitTunnelResetHintWithApps:
    'uygulamayı yeniden başlattığınızda İran ve Çin ön ayarları sıfırlanır; hariç tutulan uygulamalar korunur.',

  // --- In-app update check (manifest banner / blocking screen / broadcast notice) ---
  updateRequiredTitle: 'Güncelleme gerekli',
  updateRequiredBody:
    "OpenNet'un bu sürümü artık röle ağına bağlanamıyor. Devam edebilmek için en son sürümü yükleyin.",
  updateVersionTransition: (current: string, latest: string) =>
    `v${current} -> v${latest}`,
  updateActionNow: 'GÜNCELLE',
  updateActionLater: 'Daha sonra',
  updateContinueAnyway: 'Yine de devam et',
  updateBannerTitle: 'Güncelleme mevcut',
  updateBannerBody: (latest: string) =>
    `${latest} sürümü önemli düzeltmeler içeriyor. Fırsat bulduğunuzda güncelleyin.`,
  updateSettingTitle: 'Güncelleme mevcut',
  updateSettingSubtitle: (current: string, latest: string) =>
    `v${current} kullanıyorsunuz; v${latest} yayında. İndirmek için dokunun.`,
  noticeDismiss: 'Kapat',
  noticeLearnMore: 'Daha fazla bilgi',
  errorAccessDenied:
    'Bu cihazın erişimi devre dışı bırakıldı, bu yüzden bağlanamıyor. OpenNet destek ekibiyle iletişime geçin.',
  errorEnrollmentRefused:
    "Kayıt başarısız. Diğer VPN'leri kapatıp tekrar deneyin.",
  clockWarningTitle: 'Cihazınızın tarih ve saatini kontrol edin',
  clockWarningBody:
    'Bu cihazın tarih ve saati yanlış görünüyor; bu, OpenNet bağlantısını engelleyebilir. Cihaz ayarlarından otomatik tarih ve saati açın, sonra tekrar deneyin.',
  clockWarningRetry: 'Tekrar dene',
  // Desktop client only: the local proxy rows in Settings (DesktopProxySection).
  desktopProxyHeader: 'Yerel proxy',
  desktopProxyEndpointTitle: 'Uç nokta',
  desktopProxyEndpointConnected: (endpoint: string) => `${endpoint} · şu anda kullanılabilir`,
  desktopProxyEndpointIdle: (endpoint: string) => `${endpoint} · bağlıyken kullanılabilir`,
  desktopProxyPreparing: 'Yerel proxy uç noktası hazırlanıyor…',
  desktopProxyPersistenceTitle: 'Uç nokta kalıcılığı',
  desktopShellIntegrationTitle: 'Kabuk entegrasyonu',
  desktopShellEnableTitle: 'Bu kabukta etkinleştir',
  desktopShellEnableSubtitle: 'Mevcut proxy değerlerini ve ayarlanmamış durumu korur.',
  desktopShellEnableRequiresConnection: "Bu kabukta etkinleştirmeden önce OpenNet'a bağlanın.",
  desktopShellRestoreTitle: 'Bu kabuğu geri yükle',
  desktopShellRestoreSubtitle: 'Bağlantı kesildikten, hata, çıkış veya çökmeden sonra çalıştırın.',
  desktopTunModeTitle: 'TUN modu',
  desktopTunModeSubtitleOff:
    'Kapalı. Yalnızca sistem proxy’sini kullanan uygulamalar OpenNet üzerinden geçer.',
  desktopTunModeSubtitleOn: 'Açık. Bu cihazın tüm trafiği OpenNet üzerinden geçer.',
  desktopTunModeRestartNote: 'Açmak, OpenNet’u yönetici haklarıyla yeniden başlatır.',
  desktopTunModeRequiresDisconnect: 'Modu değiştirmek için bağlantıyı kesin.',
  forkChecking: 'Kontrol ediliyor…',
  forkPasswordTitle: 'Parolanızı girin',
  forkPasswordBody: 'Bu sürüm yalnızca yetkili kullanıcılar içindir. Size verilen parolayı girin.',
  forkPasswordPlaceholder: 'Parola',
  forkPasswordShow: 'Göster',
  forkPasswordHide: 'Gizle',
  forkPasswordAction: 'GİRİŞ',
  forkLoginInvalid: 'Parola yanlış. Tekrar deneyin.',
  forkLoginBlocked: 'Bu erişim kapatıldı. Yöneticiyle iletişime geçin.',
  forkLoginOtherDevice:
    'Bu parola başka bir cihaza bağlı. Yöneticiden cihaz bağlantısını sıfırlamasını isteyin.',
  forkLoginAlreadyOnline:
    'Bu parola şu anda başka bir cihazda açık. Önce orada uygulamayı kapatın.',
  forkLoginNetwork: 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.',
  forkLoginNotConfigured:
    'Bu sürüm henüz yapılandırılmadı: Supabase adresi ve anonim anahtar eksik.',
  forkLoginPasswordChanged: 'Parola değiştirildi. Yeni parolayla giriş yapın.',
  forkBlockedTitle: 'Erişim durduruldu',
  forkBlockedBody: 'Bu cihaz yönetici tarafından durduruldu ve VPN kapatıldı. Bunun bir hata olduğunu düşünüyorsanız destekle iletişime geçin.',
  forkBlockedRetry: 'Tekrar giriş yapmayı dene',
  forkUpdateStoppingTunnel: 'Güncellemeden önce VPN kapatılıyor…',
  desktopUpdateAvailable: (version: string) => `${version} sürümü hazır`,
  desktopUpdateBody: 'OpenNet\'in yeni bir sürümü yayınlandı. Şimdi kurun: uygulama kapanır, kendini değiştirir ve yeniden açılır.',
  desktopUpdateAction: 'GÜNCELLE',
  desktopUpdateInstall: 'ŞİMDİ KUR',
  desktopUpdateDownload: 'İNDİRMEYİ AÇ',
  desktopUpdateLater: 'SONRA',
  desktopUpdateInstalling: 'İndiriliyor ve kuruluyor…',
  desktopUpdateFailed: 'Güncelleme tamamlanmadı. Tekrar deneyin veya sürüm sayfasından indirin.',
  adminTitle: 'Kontrol',
  adminEntryTitle: 'Kontrol',
  adminEntrySubtitle: 'Kullanıcılar, oturumlar ve erişim',
  adminRefresh: 'Yenile',
  adminOnlineHeader: 'Şu an çevrimiçi',
  adminUsersHeader: 'Kullanıcılar',
  adminAddHeader: 'Kullanıcı ekle',
  adminNamePlaceholder: 'Ad',
  adminPasswordPlaceholder: 'Parola',
  adminAddAction: 'EKLE',
  adminBadgeAdmin: 'yönetici',
  adminBadgeOnline: 'etkin',
  adminBadgeBlocked: 'engelli',
  adminEmptyOnline: 'Şu an kimse çevrimiçi değil.',
  adminEmptyUsers: 'Henüz kullanıcı yok.',
  adminActionBlock: 'Engelle',
  adminActionUnblock: 'Engeli kaldır',
  adminActionKick: 'Bağlantıyı kes',
  adminActionPassword: 'Parola',
  adminActionRevoke: 'Parolayı iptal et',
  adminActionDelete: 'Sil',
  adminActionMakeAdmin: 'Yönetici yap',
  adminActionRemoveAdmin: 'Yöneticiliği kaldır',
  adminConfirmTitle: 'Emin misiniz?',
  adminConfirmBlock: (name: string) =>
    `${name} engellensin mi? VPN bağlantısı kesilir ve engel kaldırılana kadar giriş yapamaz.`,
  adminConfirmKick: (name: string) =>
    `${name} şimdi bağlantısı kesilsin mi? Hesap kalır ve tekrar giriş yapabilir.`,
  adminConfirmDelete: (name: string) =>
    `${name} silinsin mi? Hesap ve geçmişi kaldırılır, o cihaz bir daha giriş yapamaz.`,
  adminConfirmRevoke: (name: string) =>
    `${name} için parola iptal edilsin mi? Bağlantı kesilir ve yeni parola belirlenene kadar kimse giriş yapamaz.`,
  adminConfirmYes: 'ONAYLA',
  adminConfirmNo: 'VAZGEÇ',
  adminPasswordTitle: (name: string) => `${name} için yeni parola`,
  adminPasswordSave: 'KAYDET',
  adminDone: 'Tamam.',
  adminFailed: 'Olmadı. Tekrar deneyin.',
  adminNotAllowed: 'Bu hesap yönetici değil.',
  adminAdded: 'Kullanıcı eklendi.',
  adminExists: 'Bu ad zaten kullanılıyor.',
  adminSelf: 'Bunu kendi hesabınızda yapamazsınız.',
  adminIdleNow: 'şu an etkin',
  adminIdleMinutes: (minutes: number) => `son sinyal ${minutes} dk önce`,
  adminLastSeen: 'hiç giriş yapmadı',
  forkUpdateTitle: 'Önce güncelleyin',
  forkUpdateBody: 'Daha yeni bir sürüm gerekli. Yükleyin, sonra uygulamayı yeniden açıp parolanızla giriş yapın.',
  forkUpdateVersionTransition: (installed: string, latest: string) =>
    `Yüklü ${installed} · en yeni ${latest}`,
  forkUpdateAction: 'İNDİR VE YÜKLE',
  forkUpdateActionShort: 'GÜNCELLE',
  forkUpdateDownloading: (percent: number) => `İndiriliyor… ${percent}%`,
  forkUpdateInstalling: 'Yükleyici açılıyor…',
  forkUpdateDownloadFailed: 'İndirme tamamlanmadı. Bağlantınızı kontrol edip tekrar deneyin.',
  forkUpdateRetry: 'TEKRAR DENE',
  forkUpdateSize: (done: string, total: string) => `${done} / ${total}`,
  forkUpdateOptionalTitle: 'Yeni bir sürüm var',
  forkUpdateOptionalBody: (latest: string) => `Sürüm ${latest} çıktı. Güncelleme bir dakika sürer.`,
  forkUpdateAfterInstall: 'Yükledikten sonra uygulamayı yeniden açın — parolanız çalışmaya devam eder.',
  forkUpdateLater: 'Sonra',
  forkVersionLabel: (version: string) => `Sürüm ${version}`,
  supportTitle: 'Destek',
  supportIntro: 'Yardım ve teknik destek için bizi arayın veya WhatsApp’tan yazın.',
  supportCall: 'ARA',
  supportWhatsApp: 'WhatsApp',
  actionCopy: 'Kopyala',
  actionCopied: 'Kopyalandı',
};
