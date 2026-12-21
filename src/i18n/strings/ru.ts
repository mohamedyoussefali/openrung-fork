import type { Strings } from './en';

/** Ported from `res/values-ru/strings.xml`; missing keys fall back to English. */
export const ru: Partial<Strings> = {
  appName: 'OpenNet',
  actionConnect: 'ПОДКЛЮЧИТЬ',
  actionDisconnect: 'ОТКЛЮЧИТЬ',
  readyLog: 'готово. нажмите «подключить», чтобы пройти через ретранслятор.',
  logLineFormat: (line: string) => `> ${line}`,
  errorLineFormat: (error: string) => `! ${error}`,
  settingsTitle: 'Настройки',
  backContentDescription: 'Назад',
  languageSettingTitle: 'Язык',
  languageSettingSubtitle:
    'Используйте системный язык или выберите язык для OpenNet.',
  languageSystem: 'Как в системе',
  languageEnglish: 'English',
  languageSimplifiedChinese: '简体中文',
  languageTraditionalChinese: '繁體中文',
  languagePersian: 'فارسی',
  languageRussian: 'Русский',
  languageArabic: 'العربية',
  languageTurkish: 'Türkçe',
  languageVietnamese: 'Tiếng Việt',
  languageBurmese: 'မြန်မာ',
  statusDisconnected: 'Отключено',
  statusPreparing: 'Подготовка VPN',
  statusConnecting: 'Подключение',
  statusConnected: 'Подключено',
  statusDisconnecting: 'Отключение',
  statusFailed: 'Ошибка',

  // Redesigned shell (tabs / about / section headers).
  tabHome: 'Главная',
  tabSettings: 'Настройки',
  tabAbout: 'Поддержка',
  aboutTitle: 'О нас',
  relayAuto: 'автовыбор реле',
  widgetStatusDisconnected: 'Не\nподключено',
  widgetName: 'Быстрое подключение',
  widgetDescription:
    'Подключайтесь к автоматически выбранному реле с главного экрана.',
  relayClassOfficial: 'официальный',
  relayClassVolunteer: 'волонтёр',
  settingsGeneralHeader: 'Основные',
  settingsDiagnosticsHeader: 'Диагностика',

  // Content description (open action).
  openContentDescription: 'Открыть',

  // Speed test link (settings).
  speedTestSettingTitle: 'Тест скорости',
  speedTestSettingSubtitle: 'Работает в приложении, через туннель',
  speedTestRequiresConnection: 'Сначала подключитесь, чтобы измерить туннель',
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

  // Map view (exit-node overview).
  mapContentDescription:
    'Карта доступных выходных узлов в Азиатско-Тихоокеанском регионе',
  mapLoading: 'поиск доступных выходных узлов…',
  mapFailed: 'не удалось загрузить выходные узлы — нажмите, чтобы повторить',
  mapRelaysOnline: (count: number) => `${count} реле в сети`,
  mapNoNodes: 'сейчас нет доступных выходных узлов',

  // Recents, view toggle & list view.
  recentsLabel: 'Недавние',
  viewToggleMap: 'Карта',
  viewToggleList: 'Список',
  listContentDescription: 'Список доступных выходных узлов',
  listRelayCount: (count: number) => (count === 1 ? '1 реле' : `${count} реле`),

  // Debug console (diagnostics).
  debugSettingTitle: 'Отладка',
  debugSettingSubtitle: 'Консоль подключения и диагностика.',
  debugTitle: 'Консоль отладки',

  // Open-source licenses.
  licensesSettingTitle: 'Лицензии с открытым исходным кодом',
  licensesSettingSubtitle: 'Лицензии и атрибуция для включённого ПО.',
  licensesTitle: 'Лицензии с открытым исходным кодом',
  licensesIntro:
    'OpenNet — свободное программное обеспечение под лицензией GPL-3.0-or-later, поскольку использует sing-box. Полный соответствующий исходный код этой сборки доступен по ссылке ниже.',
  licensesSourceTitle: 'Исходный код',
  privacyPolicyTitle: 'Политика конфиденциальности',
  privacyPolicySubtitle:
    'Как OpenNet обрабатывает диагностические данные и персональную информацию.',
  licensesFullTextTitle: 'Полные тексты лицензий',
  licensesFullTextSubtitle: 'GNU GPL-3.0 и уведомления третьих сторон.',
  licensesComponentsHeader: 'Компоненты',
  shareAppStoreTitle: 'Поделиться OpenNet',
  shareAppStoreSubtitle:
    'Отправьте ссылку на App Store, чтобы другие могли установить OpenNet.',
  shareAppStoreMessage:
    'Скачайте OpenNet в App Store:',
  shareAppStoreErrorTitle: 'Не удалось поделиться OpenNet',
  shareAppStoreErrorBody:
    'Не удалось поделиться ссылкой на App Store. Попробуйте ещё раз.',

  // Home overlay / about screen.
  homeTagline: 'сеть ретрансляторов',
  homeSlogan: 'Доступ в интернет — это право,\nа не привилегия',
  aboutMissionLead:
    'Мы верим, что доступ в интернет — это право, а не привилегия',
  aboutMissionBody:
    'и не разменная монета в руках власть имущих. Право на информацию заложено в самой человеческой природе, и никакой файрвол не должен стирать его. Но сегодня миллиарды людей живут за стенами, возведёнными, чтобы не впускать информацию и не выпускать молчание; там поиск Google возвращает ошибку 404, вопрос может быть опасным, а любопытство заканчивается на заблокированной странице.\n\nOpenNet существует, чтобы изменить это.\n\nМы строим лестницу через эти стены. Обычные люди по всему миру делятся своим подключением, чтобы человек по другую сторону файрвола мог выйти в открытый интернет.\n\nИнформация — это сила, и эта сила принадлежит нам, а не тем, кто хочет её у нас отнять.',
  aboutSupportHeader: 'Поддержите нас',
  donateTitle: 'Пожертвовать',
  donateSubtitle:
    'Помогите лестнице устоять. Пожертвования идут в фонд OpenRung Foundation.',
  aboutLegalHeader: 'Правовая информация',
  aboutFollowHeader: 'Подписывайтесь',

  // --- Split tunneling (settings row + screen + Android app picker) ---
  splitTunnelSettingTitle: 'Раздельное туннелирование',
  splitTunnelSettingSubtitleOn:
    'Включено — выбранный трафик идёт мимо ретранслятора.',
  splitTunnelSettingSubtitleOff:
    'Выключено — весь трафик идёт через ретранслятор.',
  splitTunnelHeader: 'Раздельное туннелирование',
  splitTunnelMasterTitle: 'Раздельное туннелирование',
  splitTunnelMasterSubtitle:
    'Отправлять выбранный трафик мимо туннеля ретранслятора.',
  splitTunnelBypassHeader: 'Обход',
  splitTunnelLanTitle: 'Локальная сеть',
  splitTunnelLanSubtitle:
    'Прямой доступ к принтерам, телевизорам и другим устройствам локальной сети.',
  splitTunnelIranTitle: 'Иранские сайты и приложения',
  splitTunnelIranSubtitle:
    'Направлять иранские сервисы напрямую, на полной скорости.',
  splitTunnelChinaTitle: 'Китайские сайты и приложения',
  splitTunnelChinaSubtitle:
    'Направлять китайские сервисы напрямую, на полной скорости.',
  splitTunnelAppsHeader: 'Приложения',
  splitTunnelAppsTitle: 'Приложения в обход',
  splitTunnelAppsSubtitle: (count: number) =>
    `приложений в обход VPN: ${count}`,
  splitTunnelAppPickerTitle: 'Приложения в обход',
  splitTunnelAppPickerLoading: 'загрузка установленных приложений…',
  splitTunnelAppPickerEmpty: 'запускаемых приложений не найдено.',
  splitTunnelAppPickerClose: 'ЗАКРЫТЬ',
  splitTunnelApplyHint:
    'изменения применяются сразу; туннель переподключается на несколько секунд.',
  splitTunnelResetHint:
    'после перезапуска приложения наборы для Ирана и Китая сбрасываются.',
  splitTunnelResetHintWithApps:
    'после перезапуска приложения наборы для Ирана и Китая сбрасываются; исключённые приложения сохраняются.',

  // --- In-app update check (manifest banner / blocking screen / broadcast notice) ---
  updateRequiredTitle: 'Требуется обновление',
  updateRequiredBody:
    'Эта версия OpenNet больше не может подключаться к сети ретрансляторов. Установите последний выпуск, чтобы продолжить пользоваться приложением.',
  updateVersionTransition: (current: string, latest: string) =>
    `v${current} -> v${latest}`,
  updateActionNow: 'ОБНОВИТЬ',
  updateActionLater: 'Позже',
  updateContinueAnyway: 'Всё равно продолжить',
  updateBannerTitle: 'Доступно обновление',
  updateBannerBody: (latest: string) =>
    `Версия ${latest} содержит важные исправления. Обновитесь при возможности.`,
  updateSettingTitle: 'Доступно обновление',
  updateSettingSubtitle: (current: string, latest: string) =>
    `У вас v${current}; вышла v${latest}. Нажмите, чтобы установить.`,
  noticeDismiss: 'Закрыть',
  noticeLearnMore: 'Подробнее',
  errorAccessDenied:
    'Доступ для этого устройства отключён, подключение невозможно. Обратитесь в поддержку OpenNet.',
  errorEnrollmentRefused:
    'Ошибка регистрации. Отключите другие VPN и повторите.',
  clockWarningTitle: 'Проверьте дату и время на устройстве',
  clockWarningBody:
    'Дата и время на этом устройстве, похоже, установлены неверно, из-за этого OpenNet может не подключаться. Включите автоматическую установку даты и времени в настройках устройства и повторите попытку.',
  clockWarningRetry: 'Повторить',
  // Desktop client only: the local proxy rows in Settings (DesktopProxySection).
  desktopProxyHeader: 'Локальный прокси',
  desktopProxyEndpointTitle: 'Адрес',
  desktopProxyEndpointConnected: (endpoint: string) => `${endpoint} · доступен сейчас`,
  desktopProxyEndpointIdle: (endpoint: string) => `${endpoint} · доступен после подключения`,
  desktopProxyPreparing: 'Подготовка адреса локального прокси…',
  desktopProxyPersistenceTitle: 'Постоянство адреса',
  desktopShellIntegrationTitle: 'Интеграция с оболочкой',
  desktopShellEnableTitle: 'Включить в этой оболочке',
  desktopShellEnableSubtitle: 'Сохраняет существующие значения прокси и их отсутствие.',
  desktopShellEnableRequiresConnection: 'Сначала подключите OpenNet, затем включайте в этой оболочке.',
  desktopShellRestoreTitle: 'Восстановить эту оболочку',
  desktopShellRestoreSubtitle: 'Выполните после отключения, сбоя, выхода или аварийного завершения.',
  desktopTunModeTitle: 'Режим TUN',
  desktopTunModeSubtitleOff:
    'Выключен. Через OpenNet идут только приложения, использующие системный прокси.',
  desktopTunModeSubtitleOn: 'Включён. Весь трафик этого устройства идёт через OpenNet.',
  desktopTunModeRestartNote: 'При включении OpenNet перезапустится с правами администратора.',
  desktopTunModeRequiresDisconnect: 'Отключитесь, чтобы сменить режим.',
  forkChecking: 'Проверка…',
  forkPasswordTitle: 'Введите пароль',
  forkPasswordBody:
    'Эта сборка доступна только авторизованным пользователям. Введите выданный вам пароль.',
  forkPasswordPlaceholder: 'Пароль',
  forkPasswordShow: 'Показать',
  forkPasswordHide: 'Скрыть',
  forkPasswordAction: 'ВОЙТИ',
  forkLoginInvalid: 'Неверный пароль. Попробуйте ещё раз.',
  forkLoginBlocked: 'Доступ отключён. Обратитесь к администратору.',
  forkLoginOtherDevice:
    'Этот пароль уже привязан к другому устройству. Попросите администратора сбросить привязку.',
  forkLoginAlreadyOnline:
    'Этот пароль сейчас используется на другом устройстве. Сначала закройте приложение там.',
  forkLoginNetwork: 'Не удалось связаться с сервером. Проверьте подключение и повторите.',
  forkLoginNotConfigured:
    'Сборка ещё не настроена: отсутствуют адрес Supabase и анонимный ключ.',
  forkLoginPasswordChanged: 'Пароль изменён. Войдите с новым паролем.',
  forkBlockedTitle: 'Доступ остановлен',
  forkBlockedBody: 'Это устройство остановлено администратором, VPN отключён. Если это ошибка, обратитесь в поддержку.',
  forkBlockedRetry: 'Попробовать войти снова',
  forkUpdateStoppingTunnel: 'Отключаем VPN перед обновлением…',
  desktopUpdateAvailable: (version: string) => `Доступна версия ${version}`,
  desktopUpdateBody: 'Опубликована новая сборка OpenNet. Установите её сейчас: приложение закроется, заменит себя и откроется снова.',
  desktopUpdateAction: 'ОБНОВИТЬ',
  desktopUpdateInstall: 'УСТАНОВИТЬ',
  desktopUpdateDownload: 'ОТКРЫТЬ ЗАГРУЗКУ',
  desktopUpdateLater: 'ПОЗЖЕ',
  desktopUpdateInstalling: 'Загрузка и установка…',
  desktopUpdateFailed: 'Обновление не завершилось. Попробуйте снова или скачайте со страницы релиза.',
  adminTitle: 'Управление',
  adminEntryTitle: 'Управление',
  adminEntrySubtitle: 'Пользователи, сеансы и доступ',
  adminRefresh: 'Обновить',
  adminOnlineHeader: 'Сейчас онлайн',
  adminUsersHeader: 'Пользователи',
  adminAddHeader: 'Добавить пользователя',
  adminNamePlaceholder: 'Имя',
  adminPasswordPlaceholder: 'Пароль',
  adminAddAction: 'ДОБАВИТЬ',
  adminBadgeAdmin: 'админ',
  adminBadgeOnline: 'активен',
  adminBadgeBlocked: 'заблокирован',
  adminEmptyOnline: 'Сейчас никого нет в сети.',
  adminEmptyUsers: 'Пользователей пока нет.',
  adminActionBlock: 'Блокировать',
  adminActionUnblock: 'Разблокировать',
  adminActionKick: 'Отключить',
  adminActionPassword: 'Пароль',
  adminActionRevoke: 'Отозвать пароль',
  adminActionDelete: 'Удалить',
  adminActionMakeAdmin: 'Сделать админом',
  adminActionRemoveAdmin: 'Снять админа',
  adminConfirmTitle: 'Уверены?',
  adminConfirmBlock: (name: string) =>
    `Заблокировать ${name}? VPN отключается, и войти снова можно будет только после разблокировки.`,
  adminConfirmKick: (name: string) =>
    `Отключить ${name} сейчас? Аккаунт остаётся, и войти можно снова.`,
  adminConfirmDelete: (name: string) =>
    `Удалить ${name}? Аккаунт и история удаляются, это устройство больше не сможет войти.`,
  adminConfirmRevoke: (name: string) =>
    `Отозвать пароль ${name}? Сеанс прерывается, и никто не войдёт, пока вы не зададите новый пароль.`,
  adminConfirmYes: 'ПОДТВЕРДИТЬ',
  adminConfirmNo: 'ОТМЕНА',
  adminPasswordTitle: (name: string) => `Новый пароль для ${name}`,
  adminPasswordSave: 'СОХРАНИТЬ',
  adminDone: 'Готово.',
  adminFailed: 'Не получилось. Попробуйте ещё раз.',
  adminNotAllowed: 'Этот аккаунт не администратор.',
  adminAdded: 'Пользователь добавлен.',
  adminExists: 'Это имя уже занято.',
  adminSelf: 'Нельзя сделать это со своим аккаунтом.',
  adminIdleNow: 'активен сейчас',
  adminIdleMinutes: (minutes: number) => `последний сигнал ${minutes} мин назад`,
  adminLastSeen: 'ещё не входил',
  forkUpdateTitle: 'Сначала обновите',
  forkUpdateBody: 'Нужна более новая версия. Установите её, затем откройте приложение снова и войдите со своим паролем.',
  forkUpdateVersionTransition: (installed: string, latest: string) =>
    `Установлено ${installed} · последняя ${latest}`,
  forkUpdateAction: 'СКАЧАТЬ И УСТАНОВИТЬ',
  forkUpdateActionShort: 'ОБНОВИТЬ',
  forkUpdateDownloading: (percent: number) => `Загрузка… ${percent}%`,
  forkUpdateInstalling: 'Открываем установщик…',
  forkUpdateDownloadFailed: 'Загрузка не завершилась. Проверьте соединение и попробуйте снова.',
  forkUpdateRetry: 'ПОВТОРИТЬ',
  forkUpdateSize: (done: string, total: string) => `${done} из ${total}`,
  forkUpdateOptionalTitle: 'Доступна новая версия',
  forkUpdateOptionalBody: (latest: string) =>
    `Вышла версия ${latest}. Обновление займёт около минуты.`,
  forkUpdateAfterInstall: 'После установки откройте приложение снова — пароль продолжает работать.',
  forkUpdateLater: 'Позже',
  forkVersionLabel: (version: string) => `Версия ${version}`,
  supportTitle: 'Поддержка',
  supportIntro: 'За помощью и технической поддержкой позвоните нам или напишите в WhatsApp.',
  supportCall: 'ПОЗВОНИТЬ',
  supportWhatsApp: 'WhatsApp',
  actionCopy: 'Копировать',
  actionCopied: 'Скопировано',
};
