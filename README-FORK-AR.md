# فورك OpenRung — دليل التشغيل

نسخة معدّلة من تطبيق OpenRung (رياكت نيتف) بميزتين:

1. **كلمة مرور قبل الدخول** — شاشة واحدة قبل شاشة الاتصال، بتتحقق من Supabase. كلمة المرور بتتربط بأول جهاز يستخدمها، وممنوع جهاز تاني بنفس الكلمة، وممنوع نفس الكلمة تبقى مفتوحة على جهازين. الخروج من التطبيق (أو قفل الشاشة) بينهي الجلسة، فأول ما يرجع يسأل على كلمة المرور تاني.
2. **تحديث إجباري** — التطبيق بيقرأ ملف إصدار عند كل فتح. لو الإصدار المثبّت أقل من الحد الأدنى، بيقفل تمامًا قبل شاشة كلمة المرور ومفيش طريقة تتخطاه. لو فيه إصدار أحدث مش إجباري، بتظهر ملاحظة بتزرار تحديث.

الأصل من https://github.com/openrung/openrung-mobile-app (رخصة GPL-3.0). أي نسخة بتوزّعها لازم ترفق الكود المصدري — الفولدر ده هو الكود.

---

## 1) الملفات اللي اتغيرت واتضافت

| ملف | إيه اللي فيه |
| --- | --- |
| `src/fork/forkConfig.ts` | **الملف الوحيد** اللي تظبطه: رابط Supabase ومفتاح anon، ورابط ملف الإصدار، ورابط الـAPK، والمفتاح العام اللي بيوقّع ملف الإصدار. |
| `src/fork/ForkGate.tsx` | الترتيب: فحص الإصدار → شاشة كلمة المرور → التطبيق. مع heartbeat كل دقيقة وlogout عند الخروج. |
| `src/fork/supabase.ts` | نداءات `app_login` / `app_heartbeat` / `app_logout` وجلب الـIP. |
| `src/fork/updateManifest.ts` | قراءة ملف الإصدار، التحقق من التوقيع، وقرار: عادي / تحديث اختياري / تحديث إجباري. |
| `src/fork/deviceInfo.ts` | رقم الجهاز (ANDROID_ID) + الموديل + رقم الإصدار المثبّت. |
| `src/screens/ForkLoginScreen.tsx` | شاشة كلمة المرور. |
| `src/screens/ForkUpdateScreen.tsx` | شاشة التحديث الإجباري (مفيش «تخطّي»). |
| `android/.../ForkDeviceInfoModule.kt` | بريدج أندرويد بيقرأ ANDROID_ID و`Build.MODEL` و`BuildConfig.VERSION_CODE`. |
| `android/app/build.gradle` | التوقيع بقى بيقرأ من متغيّرات البيئة، و`versionCode` بيزيد مع كل نسخة (دلوقتي **27**). |
| `fork/make-update-manifest.mjs` | سكربت توقيع ملف الإصدار. |
| `fork/update-manifest.example.json` | مثال ملف الإصدار. |
| `fork/update-policy.json` | الحد الأدنى المسموح (`min_supported_version_code`) ونصوص الإصدار — اللي بتعدّله مع كل تحديث إجباري. |
| `.github/workflows/release.yml` | بيبني المحرّك + APK موقّع + ملف إصدار موقّع وينشرهم على Release. |
| `fork/openrung_supabase.sql` | سكيما قاعدة البيانات (اتعملت لمشروع Supabase). |
| `__tests__/core/forkUpdate.test.ts` | 13 اختبار لقرار التحديث والتوقيع. |
| `src/screens/SupportScreen.tsx` | تبويب «الدعم الفني»: رقمين، كل واحد فيه اتصال وواتساب. قسم «قانوني» اللي كان جنبهم اتشال بالكامل في 1.0.6 بطلب صاحب المشروع. |

اللي **مش** اتغير: محرّك الاتصال، الواجهة الأصلية، اللغات الأصلية.

**اسم التطبيق في الواجهة بقى «OpenNet»** من 1.0.7: الاسم في الشاشات (`appName` في ملفات اللغات)، واسم التطبيق تحت الأيقونة على أندرويد (`app_name` في `android/app/src/main/res/values/strings.xml` — ده اللي بيقراه `android:label` في المانيفست)، واسم الودجت (`widget_app_name`)، وقناة إشعار الـVPN ونصوصه، وعلى iOS `CFBundleDisplayName` في `ios/OpenRung/Info.plist`. **اللي متغيّرش:** رقم الحزمة `com.openrung.mobile`، واسم المستودع، وأسماء ملفات الإصدار، وأسماء كلاسات الكود.

---

## 2) التوقيع (أهم حاجة)

- الملف: `signing/openrung-release.keystore` (في فولدر المشروع على الدريف).
- Alias: `openrung` — النوع PKCS12، RSA 4096، صالح لحد 2054.
- **بصمة SHA-256:** `8B:C7:9F:85:02:31:AA:D2:69:04:AE:F0:42:5A:8C:EA:5D:B4:3B:AE:2C:12:F2:D4:D8:C3:F7:FA:0E:39:5E:7A`
- **بصمة SHA-1:** `5B:CD:A0:3F:AE:86:B6:A2:ED:97:6D:B9:32:FE:F8:C6:E2:54:06:6D`
- الباسورد في الـvault باسم **«OpenRung fork Android release keystore»**، ومش موجود في أي ملف ولا في أي رسالة.

**قاعدة حديدية:** كل نسخة بتوزّعها من دلوقتي لازم تتوقّع بنفس المفتاح ده. أندرويد بيرفض يثبّت تحديث متوقّع بمفتاح مختلف — لو ضاع الملف ده، كل العملاء لازم يمسحوا التطبيق ويثبّتوه من جديد.

الباسورد بيتقرأ من متغيّرات البيئة قبل أي ملف، فمش محتاج تخزنه في أي مكان على الجهاز:

```
OPENRUNG_FORK_STORE_FILE=C:\path\to\openrung-release.keystore
OPENRUNG_FORK_STORE_PASSWORD=<الباسورد من الـvault>
OPENRUNG_FORK_KEY_ALIAS=openrung
```

(بـPowerShell: `$env:OPENRUNG_FORK_STORE_FILE = "..."` قبل أمر البناء.)

---

> **سطر واحد مهم:** رقم الحزمة حاليًا `com.openrung.mobile` — نفس رقم تطبيق OpenRung الرسمي، يعني أي حد عنده النسخة الرسمية لازم يمسحها الأول. لو عايز نسختك تتثبّت جنب الرسمية، **لازم** تغيّر `applicationId` في `android/app/build.gradle` **قبل أول نسخة توزّعها** — وبعد كده ماينفعش تتغيّر أبدًا (كل العملاء هيتعملهم مسح وإعادة تثبيت).

## 3) Supabase

1. اعمل مشروع جديد على supabase.com.
2. SQL Editor → الصق `openrung_supabase.sql` مرة واحدة → Run.
3. ضيف الناس: `select add_user('اسم الشخص', 'الباسورد');`
4. القيم دي **متحطّة بالفعل** في `src/fork/forkConfig.ts` من مشروعك:

```ts
SUPABASE_URL: 'https://qqxpaiehzafgfzksuoqr.supabase.co',
SUPABASE_ANON_KEY: 'sb_publishable_...',
```

لو غيّرت المشروع، بدّلهم هنا وبس.

مفتاح `service_role` **مايتحطش في التطبيق أبدًا**.

إدارة الناس من Table Editor:

| عايز تعمل إيه | الأمر |
| --- | --- |
| تضيف شخص | `select add_user('محمد أحمد', 'Pass-1234');` |
| تغيّر باسورد | `select set_user_password('محمد أحمد', 'NewPass-99');` |
| توقف شخص | `update app_users set status='blocked' where full_name='...';` |
| ترجّعه | `update app_users set status='active' where full_name='...';` |
| يفكّ ربط الجهاز (غيّر موبايل) | `update app_users set device_id=null, device_model=null, bound_at=null where full_name='...';` |
| مين أونلاين دلوقتي | `select * from online_now;` |
| تاريخ الدخول | `select * from app_users; select * from app_sessions order by started_at desc;` |

---

## 4) ملف الإصدار (التحديث الإجباري)

التطبيق بيقرأ `ForkConfig.UPDATE_MANIFEST_URL` عند كل فتح. لازم يكون **https** ومحتواه ثابت (GitHub Release asset، Cloudflare Worker، أي استضافة ملفات).

1. عدّل `fork/update-manifest.example.json`:

```json
{
  "schema": 1,
  "latest_version_code": 25,
  "latest_version_name": "1.0.4",
  "min_supported_version_code": 24,
  "apk_url": "https://.../openrung-fork.apk",
  "release_notes": { "en": "...", "ar": "..." },
  "generated_at": "2026-12-21T09:00:00.000Z"
}
```

- `min_supported_version_code` = أقل إصدار مسموح يدخل. أي جهاز تحته هيتقفل قبل شاشة الباسورد.
- `latest_version_code` = آخر إصدار. اللي تحته (وفوق الحد الأدنى) بيشوف ملاحظة تحديث بس.
- ارفع الرقمين مع كل نسخة جديدة، وبعد ما ترفع الـAPK بس.

2. وقّع الملف (المفتاح السري في الـvault باسم «OpenRung fork update-manifest signing seed (base64)»):

```
set OPENRUNG_FORK_MANIFEST_SEED_B64=<السيد من الـvault>
node fork/make-update-manifest.mjs --in fork/update-manifest.example.json --out openrung-fork-update.json
node fork/make-update-manifest.mjs --verify openrung-fork-update.json
```

3. ارفع `openrung-fork-update.json` على نفس الرابط.

**مهم:** ملف **مش موقّع** مايقدرش يقفل التطبيق — بيعرض ملاحظة تحديث بس. القفل بيحتاج توقيع صح بالمفتاح اللي في `forkConfig.ts`. ده مقصود: لو حد قدر يغيّر الملف على الاستضافة، أخطر حاجة يعملها إنه يعرض ملاحظة، مش يقفل الناس كلها.

**لو السيرفر وقع:** التطبيق بيفتح عادي ويكمّل بآخر ملف إصدار محفوظ. مفيش تعطيل بسبب إن النت وقع.

---

## 5) البناء

### أ) GitHub Actions — الطريقة الموصى بها (مش محتاج أندرويد ستوديو)

الـworkflow الجاهز في `.github/workflows/release.yml` بيعمل كل حاجة لوحده: يبني المحرّك (`libbox.aar`) بالـNDK والـGo، يبني APK موقّع بمفتاحك، يوقّع ملف الإصدار، وينشر الثلاثة على Release في ريبو **حضرتك**. الرابط اللي التطبيق بيقرأ منه:

```
https://github.com/<اسمك>/<اسم-الريبو>/releases/latest/download/openrung-fork-update.json
```

والـworkflow بيملا الرابط ده في `forkConfig.ts` وقت البناء، فمش هتعدّل حاجة يدويًا.

> **ليه Public وليس Private؟** ملفات الـRelease في ريبو Private مش بتتحمّل من غير تسجيل دخول (بترجع 404). التطبيق بيحمّل ملف الإصدار والـAPK بدون أي توثيق، فلو الريبو Private هيتوقف التحديث التلقائي والناس مش هتقدر تنزّل الـAPK من الـRelease. والريبو ده أصلاً فورك لـGPL من مشروع مفتوح، والمفتاح الوحيد اللي جواه هو مفتاح Supabase العام اللي بيتبعت جوه كل نسخة من التطبيق.

**الخطوات اللي عليك (مرة واحدة):**

1. اعمل ريبو جديد عندك على GitHub.
2. الريبو لازم يكون **Public** (مهم — شوف الملاحظة تحت).
3. اعمل الـkeystore بصيغة base64: `base64 -w0 openrung-release.keystore > keystore.b64`.
4. افتح Settings → Secrets and variables → Actions → New repository secret.
5. ضيف secret اسمه `OPENRUNG_FORK_STORE_BASE64` والصق محتوى `keystore.b64`.
6. ضيف secret اسمه `OPENRUNG_FORK_STORE_PASSWORD` بالباسورد من الـvault.
7. ضيف secret اسمه `OPENRUNG_FORK_KEY_ALIAS` بالقيمة `openrung`.
8. ضيف secret اسمه `OPENRUNG_FORK_KEY_PASSWORD` بنفس الباسورد.
9. ضيف secret اسمه `OPENRUNG_FORK_MANIFEST_SEED_B64` بالسيد من الـvault (اسمه «OpenRung fork update-manifest signing seed (base64)»).
10. امسح `keystore.b64` من جهازك بعد كده.
11. زوّد `version` في `package.json` و`versionCode` في `android/app/build.gradle`.
12. اعمل commit وpush على `main` — البناء بيبدأ لوحده وياخد حوالي 20-40 دقيقة أول مرة.
13. لما يخلص: Releases → هتلاقي APK و`openrung-fork-update.json`.
14. نزّل الـAPK وابعته للناس.

**لإصدار تحديث إجباري بعد كده:** غيّر `min_supported_version_code` في `fork/update-policy.json` للناس اللي عايز تقفلها، وزوّد الأرقام، واعمل push. الـworkflow بينشر ملف إصدار جديد موقّع مع كل نسخة.

**بديل آلي:** لو الـtoken موجود في الـvault باسم `github_token`، السكربت `fork/bootstrap-github.mjs` بيعمل كل الخطوات دي لوحده (إنشاء الريبو العام، الدفع بالتاريخ الكامل، الخمس أسرار، وتشغيل البناء) — بدون ما يطبع أي سر.

> اتشال `.github/workflows/update-manifest.yml` الأصلي (بتاع المشروع الأصلي) — الفورك بيستخدم `fork/update-policy.json` و`fork/make-update-manifest.mjs` بدله.

### ب) على جهازك (ويندوز)

المحرّك `libbox.aar` **مش موجود في الريبو** (مستبعد من Git). لازم يتولّد مرة واحدة:

- JDK 17، Android SDK، **NDK 29.0.14206865** و **NDK 27.1.12297006**، Go 1.25، وpython3.
- `go install github.com/sagernet/gomobile/cmd/gomobile@v0.1.12` و`gobind@v0.1.12`
- `sdkmanager "ndk;29.0.14206865" "ndk;27.1.12297006"`
- `bash android/build-libbox-release.sh` (بياخد حوالي نص ساعة أول مرة)
- بعدها: `npm ci` ثم `cd android && ./gradlew assembleRelease` (أو `assembleDebug` للتجربة).

### ج) ملاحظات بناء

- **رقم الحزمة** `com.openrung.mobile` زي الأصل. يعني: لو حد عنده نسخة OpenRung الرسمية، لازم يمسحها الأول قبل ما يثبّت نسختك (التوقيع مختلف). لو عايز تطبيق منفصل تمامًا، غيّر `applicationId` في `android/app/build.gradle` **قبل** أول نسخة توزّعها — بعد كده ماينفعش.
- `versionCode` لازم يزيد مع كل نسخة. دلوقتي 27.
- iOS مبني على نفس الكود بس **متجرّبش** (محتاج ماك + Xcode + حساب آبل).

---

## 6) اختبارات سريعة

```
npx tsc --noEmit          # 0 أخطاء
npx eslint .              # 0 أخطاء
npx jest --ci             # 382 اختبار ناجح
npx react-native bundle --platform android --dev false --entry-file index.js \
  --bundle-output /tmp/index.android.bundle   # الـJS بيتبني فعلاً
```

## 7) حاجات لازم تعرفها بصراحة

- **البوابة على العميل مش على السيرفر.** حد يقدر يفكّ الـAPK ويعدّل شرط الباسورد. اللي بيمنع الاستخدام الفعلي هو إن الشبكة نفسها (السيرفر/المُرحّلات) بتتحكم فيها — لكن البوابة دي بتوقف المشاركة العادية، مش محاولة متعمّدة.
- **ANDROID_ID** مش رقم تسلسلي للجهاز (أندرويد 10+ بيمنعه). بيعيش مع التحديثات وبيتغيّر بعمل Factory Reset.
- **الـIP** بيتسجل للمتابعة بس — بيتغيّر مع الشبكة، فمش ربط.
- **ملف الإصدار لو مش موقّع** مايقفلش التطبيق (بس بيعرض ملاحظة).
- **لغة البورمية (my)** في النصوص الجديدة لسه إنجليزي — التطبيق ده بيتشغّل بالعربي والإنجليزي.
- **نصوص التراخيص** مش ظاهرة جوه التطبيق (قسم «قانوني» اتشال في 1.0.6). النصوص نفسها محفوظة في الريبو: `LICENSE` و`THIRD_PARTY_NOTICES.md` و`src/licenses/notices.ts`، ونسخة كاملة من الكود بتتنزّل مع كل Release في `openrung-fork-source-<الإصدار>.zip`.
