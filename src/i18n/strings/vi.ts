import type { Strings } from './en';

/** Ported from `res/values-vi/strings.xml`; missing keys fall back to English. */
export const vi: Partial<Strings> = {
  appName: 'OpenNet',
  actionConnect: 'KẾT NỐI',
  actionDisconnect: 'NGẮT KẾT NỐI',
  readyLog: 'sẵn sàng. nhấn kết nối để định tuyến qua relay.',
  logLineFormat: (line: string) => `> ${line}`,
  errorLineFormat: (error: string) => `! ${error}`,
  settingsTitle: 'Cài đặt',
  backContentDescription: 'Quay lại',
  languageSettingTitle: 'Ngôn ngữ',
  languageSettingSubtitle:
    'Dùng ngôn ngữ hệ thống hoặc chọn ngôn ngữ cho OpenNet.',
  languageSystem: 'Mặc định hệ thống',
  languageEnglish: 'English',
  languageSimplifiedChinese: '简体中文',
  languageTraditionalChinese: '繁體中文',
  languagePersian: 'فارسی',
  languageRussian: 'Русский',
  languageArabic: 'العربية',
  languageTurkish: 'Türkçe',
  languageVietnamese: 'Tiếng Việt',
  languageBurmese: 'မြန်မာ',
  statusDisconnected: 'Đã ngắt kết nối',
  statusPreparing: 'Đang chuẩn bị VPN',
  statusConnecting: 'Đang kết nối',
  statusConnected: 'Đã kết nối',
  statusDisconnecting: 'Đang ngắt kết nối',
  statusFailed: 'Thất bại',

  // Redesigned shell (tabs / about / section headers).
  tabHome: 'Trang chủ',
  tabSettings: 'Cài đặt',
  tabAbout: 'Hỗ trợ',
  aboutTitle: 'Về chúng tôi',
  relayAuto: 'tự động chọn relay',
  widgetStatusDisconnected: 'Chưa\nkết nối',
  widgetName: 'Kết nối nhanh',
  widgetDescription:
    'Kết nối tới relay được chọn tự động ngay từ màn hình chính.',
  relayClassOfficial: 'chính thức',
  relayClassVolunteer: 'tình nguyện',
  settingsGeneralHeader: 'Chung',
  settingsDiagnosticsHeader: 'Chẩn đoán',

  // Content description (open action).
  openContentDescription: 'Mở',

  // Speed test link (settings).
  speedTestSettingTitle: 'Kiểm tra tốc độ',
  speedTestSettingSubtitle: 'Chạy trong ứng dụng, qua đường hầm',
  speedTestRequiresConnection: 'Hãy kết nối trước để đo đường hầm',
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

  // Map and list views (exit nodes).
  mapContentDescription:
    'Bản đồ các nút thoát khả dụng khắp khu vực Châu Á - Thái Bình Dương',
  mapLoading: 'đang định vị các nút thoát khả dụng…',
  mapFailed: 'không tải được các nút thoát — nhấn để thử lại',
  mapRelaysOnline: (count: number) => `${count} relay trực tuyến`,
  mapNoNodes: 'hiện không có nút thoát nào khả dụng',
  recentsLabel: 'Gần đây',
  viewToggleMap: 'Bản đồ',
  viewToggleList: 'Danh sách',
  listContentDescription: 'Danh sách các nút thoát khả dụng',
  listRelayCount: (count: number) =>
    count === 1 ? '1 relay' : `${count} relay`,

  // Debug console (diagnostics).
  debugSettingTitle: 'Gỡ lỗi',
  debugSettingSubtitle: 'Bảng điều khiển kết nối và chẩn đoán.',
  debugTitle: 'Bảng điều khiển gỡ lỗi',

  // Open-source licenses.
  licensesSettingTitle: 'Giấy phép nguồn mở',
  licensesSettingSubtitle: 'Giấy phép và ghi công cho phần mềm đi kèm.',
  licensesTitle: 'Giấy phép nguồn mở',
  licensesIntro:
    'OpenNet là phần mềm tự do được cấp phép theo GPL-3.0-or-later vì nó liên kết sing-box. Toàn bộ mã nguồn tương ứng của bản dựng này có sẵn tại liên kết bên dưới.',
  licensesSourceTitle: 'Mã nguồn',
  privacyPolicyTitle: 'Chính sách quyền riêng tư',
  privacyPolicySubtitle:
    'Cách OpenNet xử lý dữ liệu chẩn đoán và thông tin cá nhân.',
  licensesFullTextTitle: 'Toàn văn giấy phép',
  licensesFullTextSubtitle: 'GNU GPL-3.0 và thông báo của bên thứ ba.',
  licensesComponentsHeader: 'Thành phần',
  shareAppStoreTitle: 'Chia sẻ OpenNet',
  shareAppStoreSubtitle:
    'Gửi liên kết App Store để người khác cài OpenNet.',
  shareAppStoreMessage:
    'Tải OpenNet trên App Store:',
  shareAppStoreErrorTitle: 'Không thể chia sẻ OpenNet',
  shareAppStoreErrorBody:
    'Không thể chia sẻ liên kết App Store. Hãy thử lại.',

  // Home overlay and about screen.
  homeTagline: 'mạng lưới relay',
  homeSlogan: 'Truy cập internet là một quyền,\nkhông phải đặc ân',
  aboutMissionLead:
    'Chúng tôi tin rằng truy cập internet là một quyền, không phải đặc ân',
  aboutMissionBody:
    'và không phải quân bài mặc cả để những người nắm quyền đem ra trao đổi. Quyền tiếp cận thông tin nằm trong chính bản chất con người, và không tường lửa nào được phép xóa bỏ quyền đó. Thế nhưng ngày nay, hàng tỷ người sống sau những bức tường được dựng lên để ngăn thông tin đi vào và giữ sự im lặng ở lại; nơi một tìm kiếm Google trả về lỗi 404, một câu hỏi có thể trở nên nguy hiểm và sự tò mò kết thúc tại một trang bị chặn.\n\nOpenNet tồn tại để thay đổi điều đó.\n\nChúng tôi đang dựng một chiếc thang vượt qua những bức tường ấy. Những người bình thường trên khắp thế giới chia sẻ kết nối của họ để ai đó ở phía bên kia tường lửa có thể tiếp cận internet mở.\n\nThông tin là sức mạnh, và sức mạnh đó thuộc về chúng ta, không thuộc về những kẻ muốn lấy nó khỏi tay chúng ta.',
  aboutSupportHeader: 'Ủng hộ chúng tôi',
  donateTitle: 'Quyên góp',
  donateSubtitle:
    'Giúp chiếc thang luôn đứng vững. Các khoản quyên góp được chuyển đến OpenRung Foundation.',
  aboutLegalHeader: 'Pháp lý',
  aboutFollowHeader: 'Theo dõi chúng tôi',

  // --- Split tunneling (settings row + screen + Android app picker) ---
  splitTunnelSettingTitle: 'Chia đường hầm',
  splitTunnelSettingSubtitleOn: 'Bật — lưu lượng được chọn đi vòng qua relay.',
  splitTunnelSettingSubtitleOff: 'Tắt — toàn bộ lưu lượng đi qua relay.',
  splitTunnelHeader: 'Chia đường hầm',
  splitTunnelMasterTitle: 'Chia đường hầm',
  splitTunnelMasterSubtitle:
    'Gửi lưu lượng được chọn ra ngoài đường hầm relay.',
  splitTunnelBypassHeader: 'Đi vòng',
  splitTunnelLanTitle: 'Mạng cục bộ',
  splitTunnelLanSubtitle:
    'Truy cập trực tiếp máy in, TV và các thiết bị mạng cục bộ khác.',
  splitTunnelIranTitle: 'Trang web & ứng dụng Iran',
  splitTunnelIranSubtitle:
    'Định tuyến trực tiếp các dịch vụ Iran với tốc độ tối đa.',
  splitTunnelChinaTitle: 'Trang web & ứng dụng Trung Quốc',
  splitTunnelChinaSubtitle:
    'Định tuyến trực tiếp các dịch vụ Trung Quốc với tốc độ tối đa.',
  splitTunnelAppsHeader: 'Ứng dụng',
  splitTunnelAppsTitle: 'Ứng dụng đi vòng',
  splitTunnelAppsSubtitle: (count: number) =>
    `${count} ứng dụng không đi qua VPN.`,
  splitTunnelAppPickerTitle: 'Ứng dụng đi vòng',
  splitTunnelAppPickerLoading: 'đang tải các ứng dụng đã cài…',
  splitTunnelAppPickerEmpty: 'không tìm thấy ứng dụng khởi chạy được.',
  splitTunnelAppPickerClose: 'ĐÓNG',
  splitTunnelApplyHint:
    'thay đổi áp dụng ngay; đường hầm sẽ kết nối lại trong vài giây.',
  splitTunnelResetHint:
    'các thiết lập sẵn cho Iran và Trung Quốc sẽ đặt lại khi bạn mở lại ứng dụng.',
  splitTunnelResetHintWithApps:
    'các thiết lập sẵn cho Iran và Trung Quốc sẽ đặt lại khi bạn mở lại ứng dụng; các ứng dụng được bỏ qua vẫn được giữ.',

  // --- In-app update check (manifest banner / blocking screen / broadcast notice) ---
  updateRequiredTitle: 'Cần cập nhật',
  updateRequiredBody:
    'Phiên bản OpenNet này không còn kết nối được với mạng lưới relay. Hãy cài bản mới nhất để tiếp tục sử dụng.',
  updateVersionTransition: (current: string, latest: string) =>
    `v${current} -> v${latest}`,
  updateActionNow: 'CẬP NHẬT',
  updateActionLater: 'Để sau',
  updateContinueAnyway: 'Vẫn tiếp tục',
  updateBannerTitle: 'Có bản cập nhật',
  updateBannerBody: (latest: string) =>
    `Phiên bản ${latest} có các bản sửa lỗi quan trọng. Hãy cập nhật khi có thể.`,
  updateSettingTitle: 'Có bản cập nhật',
  updateSettingSubtitle: (current: string, latest: string) =>
    `Bạn đang dùng v${current}; v${latest} đã ra mắt. Nhấn để tải về.`,
  noticeDismiss: 'Bỏ qua',
  noticeLearnMore: 'Tìm hiểu thêm',
  errorAccessDenied:
    'Quyền truy cập của thiết bị này đã bị vô hiệu hóa nên không thể kết nối. Hãy liên hệ bộ phận hỗ trợ OpenNet.',
  errorEnrollmentRefused: 'Đăng ký thất bại. Hãy ngắt các VPN khác và thử lại.',
  clockWarningTitle: 'Hãy kiểm tra ngày giờ trên thiết bị',
  clockWarningBody:
    'Ngày giờ trên thiết bị này có vẻ không đúng, điều này có thể khiến OpenNet không kết nối được. Hãy bật tự động đặt ngày giờ trong phần cài đặt của thiết bị rồi thử lại.',
  clockWarningRetry: 'Thử lại',
  // Desktop client only: the local proxy rows in Settings (DesktopProxySection).
  desktopProxyHeader: 'Proxy cục bộ',
  desktopProxyEndpointTitle: 'Điểm cuối',
  desktopProxyEndpointConnected: (endpoint: string) => `${endpoint} · hiện có thể dùng`,
  desktopProxyEndpointIdle: (endpoint: string) => `${endpoint} · dùng được khi đã kết nối`,
  desktopProxyPreparing: 'Đang chuẩn bị điểm cuối proxy cục bộ…',
  desktopProxyPersistenceTitle: 'Tính ổn định của điểm cuối',
  desktopShellIntegrationTitle: 'Tích hợp shell',
  desktopShellEnableTitle: 'Bật trong shell này',
  desktopShellEnableSubtitle: 'Giữ nguyên các giá trị proxy hiện có và trạng thái chưa đặt.',
  desktopShellEnableRequiresConnection: 'Hãy kết nối OpenNet trước khi bật trong shell này.',
  desktopShellRestoreTitle: 'Khôi phục shell này',
  desktopShellRestoreSubtitle: 'Chạy sau khi ngắt kết nối, lỗi, thoát hoặc sự cố.',
  desktopTunModeTitle: 'Chế độ TUN',
  desktopTunModeSubtitleOff: 'Tắt. Chỉ các ứng dụng dùng proxy hệ thống mới đi qua OpenNet.',
  desktopTunModeSubtitleOn: 'Bật. Toàn bộ lưu lượng của thiết bị này đi qua OpenNet.',
  desktopTunModeRestartNote: 'Bật chế độ này sẽ khởi động lại OpenNet với quyền quản trị viên.',
  desktopTunModeRequiresDisconnect: 'Ngắt kết nối để đổi chế độ.',
  forkChecking: 'Đang kiểm tra…',
  forkPasswordTitle: 'Nhập mật khẩu',
  forkPasswordBody:
    'Bản dựng này chỉ dành cho người dùng được cấp phép. Nhập mật khẩu bạn được cấp.',
  forkPasswordPlaceholder: 'Mật khẩu',
  forkPasswordShow: 'Hiện',
  forkPasswordHide: 'Ẩn',
  forkPasswordAction: 'MỞ KHÓA',
  forkLoginInvalid: 'Sai mật khẩu. Hãy thử lại.',
  forkLoginBlocked: 'Quyền truy cập này đã bị tắt. Hãy liên hệ quản trị viên.',
  forkLoginOtherDevice:
    'Mật khẩu này đã gắn với thiết bị khác. Hãy nhờ quản trị viên đặt lại liên kết thiết bị.',
  forkLoginAlreadyOnline:
    'Mật khẩu này đang mở trên thiết bị khác. Hãy đóng ứng dụng ở đó trước.',
  forkLoginNetwork: 'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.',
  forkLoginNotConfigured:
    'Bản dựng này chưa được cấu hình: thiếu địa chỉ Supabase và khóa ẩn danh.',
  forkLoginPasswordChanged: 'Mật khẩu đã được đổi. Hãy đăng nhập bằng mật khẩu mới.',
  forkBlockedTitle: 'Đã dừng truy cập',
  forkBlockedBody: 'Thiết bị này đã bị quản trị viên dừng và VPN đã ngắt kết nối. Nếu bạn cho rằng đây là nhầm lẫn, hãy liên hệ bộ phận hỗ trợ.',
  forkBlockedRetry: 'Thử đăng nhập lại',
  forkUpdateStoppingTunnel: 'Đang ngắt VPN trước khi cập nhật…',
  desktopUpdateAvailable: (version: string) => `Đã có phiên bản ${version}`,
  desktopUpdateBody: 'OpenNet đã có bản mới. Cài ngay: ứng dụng sẽ đóng, tự thay thế và mở lại.',
  desktopUpdateAction: 'CẬP NHẬT',
  desktopUpdateInstall: 'CÀI NGAY',
  desktopUpdateDownload: 'MỞ TRANG TẢI',
  desktopUpdateLater: 'ĐỂ SAU',
  desktopUpdateInstalling: 'Đang tải và cài đặt…',
  desktopUpdateFailed: 'Cập nhật chưa xong. Hãy thử lại hoặc tải từ trang phát hành.',
  adminTitle: 'Quản trị',
  adminEntryTitle: 'Quản trị',
  adminEntrySubtitle: 'Người dùng, phiên và quyền truy cập',
  adminRefresh: 'Làm mới',
  adminOnlineHeader: 'Đang trực tuyến',
  adminUsersHeader: 'Người dùng',
  adminAddHeader: 'Thêm người dùng',
  adminNamePlaceholder: 'Tên',
  adminPasswordPlaceholder: 'Mật khẩu',
  adminAddAction: 'THÊM',
  adminBadgeAdmin: 'quản trị',
  adminBadgeOnline: 'hoạt động',
  adminBadgeBlocked: 'bị chặn',
  adminEmptyOnline: 'Hiện không có ai trực tuyến.',
  adminEmptyUsers: 'Chưa có người dùng nào.',
  adminActionBlock: 'Chặn',
  adminActionUnblock: 'Bỏ chặn',
  adminActionKick: 'Ngắt kết nối',
  adminActionPassword: 'Mật khẩu',
  adminActionRevoke: 'Thu hồi mật khẩu',
  adminActionDelete: 'Xoá',
  adminActionMakeAdmin: 'Cấp quyền quản trị',
  adminActionRemoveAdmin: 'Bỏ quyền quản trị',
  adminConfirmTitle: 'Bạn chắc chứ?',
  adminConfirmBlock: (name: string) =>
    `Chặn ${name}? VPN sẽ bị ngắt và họ không thể đăng nhập cho đến khi bạn bỏ chặn.`,
  adminConfirmKick: (name: string) =>
    `Ngắt kết nối ${name} ngay? Tài khoản vẫn giữ nguyên và họ có thể đăng nhập lại.`,
  adminConfirmDelete: (name: string) =>
    `Xoá ${name}? Tài khoản và lịch sử bị xoá và thiết bị đó không thể đăng nhập nữa.`,
  adminConfirmRevoke: (name: string) =>
    `Thu hồi mật khẩu của ${name}? Họ bị ngắt và không ai đăng nhập được cho đến khi bạn đặt mật khẩu mới.`,
  adminConfirmYes: 'XÁC NHẬN',
  adminConfirmNo: 'HUỶ',
  adminPasswordTitle: (name: string) => `Mật khẩu mới cho ${name}`,
  adminPasswordSave: 'LƯU',
  adminDone: 'Xong.',
  adminFailed: 'Không thực hiện được. Thử lại.',
  adminNotAllowed: 'Tài khoản này không phải quản trị viên.',
  adminAdded: 'Đã thêm người dùng.',
  adminExists: 'Tên này đã được dùng.',
  adminSelf: 'Không thể làm điều đó với tài khoản của bạn.',
  adminIdleNow: 'đang hoạt động',
  adminIdleMinutes: (minutes: number) => `tín hiệu cuối ${minutes} phút trước`,
  adminLastSeen: 'chưa từng đăng nhập',
  forkUpdateTitle: 'Hãy cập nhật trước',
  forkUpdateBody: 'Cần phiên bản mới hơn. Hãy cài đặt, sau đó mở lại ứng dụng và đăng nhập bằng mật khẩu của bạn.',
  forkUpdateVersionTransition: (installed: string, latest: string) =>
    `Đã cài ${installed} · mới nhất ${latest}`,
  forkUpdateAction: 'TẢI VÀ CÀI ĐẶT',
  forkUpdateActionShort: 'CẬP NHẬT',
  forkUpdateDownloading: (percent: number) => `Đang tải… ${percent}%`,
  forkUpdateInstalling: 'Đang mở trình cài đặt…',
  forkUpdateDownloadFailed: 'Tải chưa xong. Kiểm tra kết nối và thử lại.',
  forkUpdateRetry: 'THỬ LẠI',
  forkUpdateSize: (done: string, total: string) => `${done} / ${total}`,
  forkUpdateOptionalTitle: 'Đã có phiên bản mới',
  forkUpdateOptionalBody: (latest: string) =>
    `Phiên bản ${latest} đã ra mắt. Cập nhật mất khoảng một phút.`,
  forkUpdateAfterInstall: 'Sau khi cài, hãy mở lại ứng dụng — mật khẩu vẫn dùng được.',
  forkUpdateLater: 'Để sau',
  forkVersionLabel: (version: string) => `Phiên bản ${version}`,
  supportTitle: 'Hỗ trợ',
  supportIntro: 'Để được giúp đỡ và hỗ trợ kỹ thuật, hãy gọi hoặc nhắn WhatsApp cho chúng tôi.',
  supportCall: 'GỌI',
  supportWhatsApp: 'WhatsApp',
  actionCopy: 'Sao chép',
  actionCopied: 'Đã sao chép',
};
