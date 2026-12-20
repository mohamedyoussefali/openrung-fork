# رفع المشروع على GitHub وتشغيل أول بناء

المشروع جاهز كامل في ملف واحد: `openrung-fork-history.bundle` — فيه كل تاريخ المشروع الأصلي (224 commit) + التعديلات بتاعتنا كـcommit واحد على `main`. مش محتاج تعمل أي حل Conflicts ولا تدمج حاجة.

## 1) نزّل المشروع على جهازك

1. نزّل `openrung-fork-history.bundle` من الدريف.
2. اعمل فولدر فاضي جديد، وافتحه في cmd (أو Terminal).
3. اكتب: `git clone openrung-fork-history.bundle openrung-fork`
4. اكتب: `cd openrung-fork`
5. اتأكد: `git log --oneline -2` — لازم تشوف commit اسمه «Fork: password gate, forced-update gate, and a release pipeline».

## 2) اعمل الريبو على GitHub

6. من github.com: New repository.
7. الاسم: `openrung-fork` — النوع: **Private**.
8. من غير README ولا .gitignore ولا license (المشروع فيه كل ده بالفعل).
9. Create repository.
10. ارجع للـcmd واكتب: `git remote set-url origin https://github.com/<اسمك>/openrung-fork.git`
    (الـclone من الـbundle بيعمل remote اسمه origin بالفعل، فبنغيّر رابطه مش بنضيف واحد جديد)
11. اكتب: `git push -u origin main --tags`

> لو طلب منك تسجيل دخول: استخدم Personal Access Token مكان الباسورد (GitHub مابقاش يقبل الباسورد العادي).

## 3) الأسرار الخمسة (مرة واحدة)

12. في الريبو: Settings → Secrets and variables → Actions → New repository secret.
13. `OPENRUNG_FORK_STORE_BASE64` — القيمة: ناتج الأمر `base64 -w0 openrung-release.keystore` (على ويندوز: `certutil -encode openrung-release.keystore k.txt` وشيل أول وآخر سطرين).
14. `OPENRUNG_FORK_STORE_PASSWORD` — الباسورد من الـvault (اسمه «OpenRung fork Android release keystore»).
15. `OPENRUNG_FORK_KEY_ALIAS` — القيمة: `openrung`
16. `OPENRUNG_FORK_KEY_PASSWORD` — نفس باسورد الـkeystore.
17. `OPENRUNG_FORK_MANIFEST_SEED_B64` — من الـvault (اسمه «OpenRung fork update-manifest signing seed (base64)»).
18. امسح أي ملف فيه الباسورد أو الـbase64 من جهازك بعد كده.

## 4) أول بناء

19. في الريبو: Actions → «Release signed APK and update manifest» → Run workflow → Branch: main → Run.
20. استنى 20-40 دقيقة (أول مرة بيبني المحرّك من الصفر).
21. لو نجح: Releases → هتلاقي `openrung-fork-1.0.3-24.apk` و`openrung-fork.apk` و`openrung-fork-update.json` و`openrung-fork-source-1.0.3.zip`.
22. نزّل `openrung-fork.apk` وابعته للناس.

الرابط اللي التطبيق بيقرأ منه التحديثات، وبيتكتب تلقائيًا وقت البناء:

```
https://github.com/<اسمك>/openrung-fork/releases/latest/download/openrung-fork-update.json
```

## 5) بعد كده (كل تحديث)

- غيّر `version` في `package.json` و`versionCode` في `android/app/build.gradle`.
- لو عايز تحديث **إجباري**: زوّد `min_supported_version_code` في `fork/update-policy.json`.
- اعمل commit وpush — البناء بينزل لوحده مع ملف إصدار موقّع.

## ملاحظة أمان

الريبو Private، والـGPL-3.0 بتقول إن اللي يستلم الـAPK لازم يقدر يحصل على الكود. عشان كده كل Release فيه ملف `openrung-fork-source-<version>.zip` — ده الكود اللي اتبنى منه الـAPK بالظبط. متشيلهوش.
