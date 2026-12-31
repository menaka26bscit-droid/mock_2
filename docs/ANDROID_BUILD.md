# Eduvia Android Build & Installation Guide

This guide explains how the **Eduvia** Android release APK is configured, built, verified, and installed.

## Pre-Built Release APK

- **Repository Path:** `apk/eduvia-release.apk`
- **Direct Download Link (GitHub):** https://github.com/menaka26bscit-droid/mock_2/raw/main/apk/eduvia-release.apk
- **Package Name:** `com.eduvia.app`
- **Version:** `1.0.0` (`versionCode: 1`)
- **Min SDK:** API 24 (Android 7.0 Nougat)
- **Target SDK:** API 35 (Android 15)
- **Signature Schemes:** APK Signature Scheme v2 & v3 (verified with `apksigner`)
- **Offline Ready:** All web app assets (`index.html`, `styles.css`, `data.js`, `db.js`, `app.js`, `manifest.json`, `icon.svg`) are bundled inside `assets/www/` using POSIX forward-slash paths.

## Installing on an Android Device

1. Download `eduvia-release.apk` to your Android phone.
2. Open the APK file from your Downloads or Files app.
3. If prompted, allow **Install unknown apps** for your browser/file manager.
4. Tap **Install** and then **Open** to launch Eduvia.

### Installing via ADB (USB Debugging)

```powershell
adb install -r apk\eduvia-release.apk
adb shell am start -n com.eduvia.app/.MainActivity
```

## Rebuilding the Release APK

Requires JDK 21 and Android SDK build-tools (`aapt2`, `d8`, `zipalign`, `apksigner`).

```powershell
powershell -ExecutionPolicy Bypass -File android\build-apk.ps1
```

You can also open the `android/` directory directly in Android Studio using the included `settings.gradle`, `build.gradle`, and `app/build.gradle` files.

## Automated Verification

Run the included Node.js verification script to validate HTML views, navigation targets, DOM IDs, CSS balance, asset sync, and APK contents:

```powershell
node tests\verify-eduvia.js
```
