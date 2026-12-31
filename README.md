# Eduvia — Student Benefits Assistance Platform

Eduvia is a modern, responsive, mobile-friendly student benefits assistance platform available as both a **web application** and a signed **Android release APK**.

## Release APK Download

- **File in Repo:** [`apk/eduvia-release.apk`](apk/eduvia-release.apk) (`81.3 KB`, signed with APK Signature Scheme v2 & v3)
- **Direct Download:** https://github.com/menaka26bscit-droid/mock_2/raw/main/apk/eduvia-release.apk
- **Package ID:** `com.eduvia.app` · **Version:** `1.0.0` · **Android:** 7.0+ (API 24–35)

See [`docs/ANDROID_BUILD.md`](docs/ANDROID_BUILD.md) for installation and rebuild instructions.

## Key Features

- Animated **Splash Screen** with logo, tagline, and welcome message
- **Home Screen** with quick keyword search, suggested chips, and 5-card navigation
- **Student Dashboard** with KPI stats, category pills, top matched benefits, important updates, saved bookmarks, and application status bars
- **Student Benefits Catalog** covering *Scholarships*, *Financial Assistance*, and *Educational Support* with search (`/`), icon category filters, sorting, and quick filters
- **Detailed Benefit Drawer** with Purpose, live Eligibility Criteria, Required Documents Checklist, and interactive Step-by-Step Application Guidance
- **Smart Eligibility Checker** (4-step wizard with major, income, first-gen status, match reasons, and Save Top Matches)
- **Required Documents & Guides** with Core/Situational badges, accepted formats, progress bar, filters, and walkthrough picker
- **Interactive Awareness Quiz** (8 MCQs with instructions, A–D badges, instant feedback, and full Answer Review with score & explanations)
- **Progress Tracking** showing weighted learning progress, completed milestones, and the Benefit Application Pipeline
- **Saved Items & Bookmarks** for both benefits and important updates
- **Notifications Center** for updates, deadline reminders, and new benefits
- **Student Registration, Login & Logout** with salted PBKDF2-SHA256 hashing (Web Crypto API) and session lockout protection
- **IndexedDB Database** (`eduvia_database`) storing accounts, activities, quiz results, and saved progress with automatic `localStorage` fallback
- **Mobile & Tablet Responsive UI** with safe-area insets, bottom tab bar, slide-down menu, and light/dark theme toggle

## Project Structure

```text
.
├── eduvia/                 # Web application source (HTML, CSS, JS, PWA manifest, icon)
├── android/                # Native Android WebView project & build-apk.ps1 script
├── apk/
│   └── eduvia-release.apk  # Signed offline-ready Android release APK
├── tests/
│   └── verify-eduvia.js    # Automated DOM, navigation, CSS, asset & APK verification
└── docs/
    └── ANDROID_BUILD.md    # Android build, install & verification guide
```

## Quick Verification

```powershell
node --check eduvia/data.js
node --check eduvia/db.js
node --check eduvia/app.js
node tests/verify-eduvia.js
```
