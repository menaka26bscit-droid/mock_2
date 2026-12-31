# EDUVIA

## 1. Project Title – EDUVIA

**Eduvia** is a student benefits discovery and application guidance app for web and Android.

## 2. App Name and APK File Name

| Item | Value |
| --- | --- |
| App name | Eduvia |
| Android application ID | `com.eduvia.app` |
| Release APK | [`apk/eduvia-release.apk`](apk/eduvia-release.apk) |
| Version | 1.0.0 (version code 1) |
| Android support | API 24 and later; target API 35 |

[Download the release APK](https://github.com/menaka26bscit-droid/mock_2/raw/refs/heads/main/apk/eduvia-release.apk).

## 3. Tagline

> Find support. Plan your next step.

## 4. Project Overview

Eduvia brings student benefit information and practical application guidance into one responsive interface. Students can browse scholarships, financial assistance, and educational support, check profile-based eligibility matches, prepare documents, and track their progress.

The same web app is bundled into an Android WebView app. Its web assets are packaged locally, so the Android app can open the core experience without fetching the interface from a website.

## 5. Problem Statement

Students may have trouble finding support that fits their circumstances and understanding what to do after they find a program. Eligibility details, document requirements, deadlines, and application steps can be spread across many sources, making it harder to compare opportunities and keep track of progress.

## 6. Proposed Solution

Eduvia provides a single student-facing workspace to:

- Explore benefit listings and filter them by category and profile fit.
- Review eligibility details, required documents, and application steps.
- Save opportunities and updates for later.
- Record document, quiz, and application progress locally.
- Use the app in a browser or install the Android APK.

## 7. Objectives

- Make student support opportunities easier to discover.
- Help students understand profile-based eligibility matches.
- Organize document preparation and application guidance.
- Keep saved items and learning progress available between visits.
- Provide a responsive interface for desktop, tablet, and mobile screens.
- Offer an Android package that bundles the web app assets.

## 8. Key Features

The following features are implemented in the current project:

- **Home and dashboard:** quick search, suggested search terms, overview cards, matched benefits, updates, saved-item summaries, and application status.
- **Benefits catalog:** scholarships, financial assistance, and educational support with search, category filters, quick filters, and sorting.
- **Benefit details:** purpose, eligibility checks, document checklists, and step-by-step application guidance.
- **Eligibility wizard:** collects academic and profile details, displays matching benefits with reasons, and can save top matches.
- **Document guides:** core and situational document entries, accepted formats, readiness tracking, filters, bulk actions, tips, FAQs, and benefit-specific walkthroughs.
- **Awareness quiz:** eight questions, immediate feedback, answer review, explanations, saved best score, and achievement tiers.
- **Progress tracker:** weighted progress, milestones, learning and document progress, guidance steps, and application pipeline.
- **Saved items:** bookmarked benefits and updates with filters and quick actions.
- **Notifications:** update and deadline reminders, new-benefit notices, filters, and mark-all-read.
- **Eduvia Assistant:** an in-app helper that gives recommendations based on the local student profile.
- **Accounts:** registration, sign-in, sign-out, form validation, salted PBKDF2-SHA256 password hashing, session handling, and a failed-login lockout.
- **Local persistence:** app state and account data in localStorage; session data in sessionStorage or localStorage when remember-me is selected. IndexedDB also stores account, activity, result, and progress records when available.
- **Responsive interface:** mobile bottom navigation, compact navigation menu, safe-area spacing, light/dark themes, keyboard shortcuts, and hash-based view navigation.

## 9. Target End Users

Eduvia is intended for students who want to find scholarships or other education-related support, understand application requirements, and organize their next steps. It can also be used by a student-support advisor to demonstrate the app’s guidance workflow; the current project does not provide a separate advisor account or admin console.

## 10. User Roles and Use Cases

| User role | Available use cases |
| --- | --- |
| Visitor | Open the home page, browse the catalog, use the eligibility wizard, read document guides, and take the awareness quiz. |
| Student with a local account | Register or sign in, save benefits and updates, personalize the profile, and keep progress and quiz results on the device. |

Accounts and records are stored client-side in the browser/app environment. The project does not include a server-side identity service or shared account sync.

## 11. UI Layouts and Screenshots

The interface is organized into ten main views:

| View | Purpose |
| --- | --- |
| Home | Search and entry points to core areas |
| Dashboard | Personal overview, matched benefits, updates, and saved items |
| Student Benefits | Catalog, search, categories, and benefit details |
| Eligibility | Profile wizard and matching results |
| Progress | Learning and application progress |
| Documents | Document readiness and walkthroughs |
| Sign In | Local account access |
| Register | Create a local student account |
| Saved Items | Bookmarked benefits and updates |
| Activities | Awareness quiz and results |

The header provides desktop navigation, while smaller screens use a compact menu and bottom navigation. Benefit details, the assistant, notifications, and profile editing open in overlays or drawers.

**Screenshots:** No application screen captures are currently included in the repository. The existing brand icon is available at [`eduvia/icon.svg`](eduvia/icon.svg), and Android launcher icon assets are under `android/app/src/main/res/`.

![Eduvia app icon](eduvia/icon.svg)

## 12. Technical Architecture

The project has a static web frontend and a thin native Android host. The web frontend owns the views, matching logic, local account flow, and UI state. The Android `MainActivity` hosts the bundled web files in a WebView.

The app stores its state and account data in localStorage. Session data uses sessionStorage unless the student selects the remember-me option, which uses localStorage. IndexedDB also stores account, activity, quiz result, and progress records when available. No backend API or remote account service is included.

## 13. Technical Flow

### Student app flow

```mermaid
flowchart TD
    A[Student opens Eduvia] --> B[Home and navigation]
    B --> C[Browse benefits]
    B --> D[Eligibility wizard]
    B --> E[Document guides]
    B --> F[Awareness quiz]
    C --> G[Review benefit details]
    D --> H[Review matching benefits]
    G --> I[Save benefit or track steps]
    H --> I
    E --> J[Update document readiness]
    F --> K[Review score and explanations]
    I --> L[App state and account data]
    J --> L
    K --> L
    L --> M[localStorage]
    L --> N[IndexedDB records when available]
    M --> O[Restore app state]
    N --> O
```

### Android release flow

```mermaid
flowchart LR
    A[Eduvia web source] --> B[Copy into Android WebView assets]
    C[Android manifest and Java host] --> D[Compile resources and Java]
    B --> E[Package APK]
    D --> E
    E --> F[Align and sign release APK]
    F --> G[apk/eduvia-release.apk]
    G --> H[Install on Android device]
```

The project includes the web files under both `eduvia/` and `android/app/src/main/assets/www/`; the verification script checks that the bundled copies match.

## 14. Technologies Used

| Technology | Use |
| --- | --- |
| HTML5 | Semantic interface and views |
| CSS3 | Responsive layouts, themes, and motion |
| JavaScript (browser APIs) | Navigation, matching, quiz, local account flow, and UI behavior |
| IndexedDB and localStorage | On-device persistence and fallback |
| Web Crypto API | Salted PBKDF2-SHA256 password hashing |
| Java and Android WebView | Android app host |
| Android SDK Build Tools | Resource compilation, DEX conversion, alignment, and APK signing |
| Gradle / Android Gradle Plugin | Android Studio project configuration |
| Node.js | Syntax checks and project verification script |
| PowerShell | Release APK build script |

The app does not depend on a JavaScript package manager or a frontend framework.

## 15. Actual Project Folder Structure

```text
.
├── README.md
├── eduvia/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── data.js
│   ├── db.js
│   ├── manifest.json
│   ├── icon.svg
│   └── README.md
├── android/
│   ├── settings.gradle
│   ├── build.gradle
│   ├── gradle.properties
│   ├── build-apk.ps1
│   └── app/
│       ├── build.gradle
│       └── src/main/
│           ├── AndroidManifest.xml
│           ├── java/com/eduvia/app/MainActivity.java
│           ├── res/                 # App theme and launcher icons
│           └── assets/www/          # Bundled web app files
├── apk/
│   └── eduvia-release.apk
├── docs/
│   └── ANDROID_BUILD.md
└── tests/
    └── verify-eduvia.js
```

## 16. Installation and Setup

### Web app

The web app has no npm install step or frontend build requirement. Use a modern browser. From the repository root, you can serve the files locally with Python:

```powershell
py -m http.server 8000 --directory eduvia
```

Then open [http://localhost:8000](http://localhost:8000).

### Android build tools

To rebuild the APK on Windows, install:

- JDK 21.
- Android SDK platform/build tools that provide `aapt2`, `d8`, `zipalign`, and `apksigner`.
- PowerShell.

The build script’s default JDK and SDK paths are specific to its original build environment. If your tools are installed elsewhere, pass `-JdkHome` and `-SdkRoot` when running the script.

## 17. How to Run

For a quick web preview, open `eduvia/index.html` in a modern browser. For more reliable browser storage behavior, use the local server command above.

To open the Android project in Android Studio, select the repository’s `android/` directory. The Android app loads the bundled `assets/www/index.html` entry point.

## 18. APK Build and Installation

### Build the release APK

From the repository root in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\android\build-apk.ps1
```

If JDK and SDK are installed in custom locations:

```powershell
powershell -ExecutionPolicy Bypass -File .\android\build-apk.ps1 -JdkHome "C:\path\to\jdk" -SdkRoot "C:\path\to\Android\Sdk"
```

The output is `apk/eduvia-release.apk`. The script compiles the Android resources and Java host, creates DEX bytecode, bundles the web assets, aligns the package, and signs the APK.

### Install on a connected Android device

Enable USB debugging, connect the device, and run:

```powershell
adb install -r .\apk\eduvia-release.apk
adb shell am start -n com.eduvia.app/.MainActivity
```

Or download the APK on the device and open it with the Android package installer. Android may ask you to allow installs from that source.

## 19. Testing and Validation

Run JavaScript syntax checks and the project’s built-in verification script from the repository root:

```powershell
node --check eduvia/data.js
node --check eduvia/db.js
node --check eduvia/app.js
node tests/verify-eduvia.js
```

The verification script checks required views and navigation targets, referenced and duplicate DOM IDs, CSS brace balance, manifest JSON, data/database API presence, parity between web and Android assets, and required files in the release APK.

To verify APK signatures when Android SDK Build Tools are installed:

```powershell
apksigner verify --verbose apk/eduvia-release.apk
```

The automated checks are structural checks; they do not replace interactive testing on a physical Android device or emulator.

## 20. Future Enhancements

- Add reviewed screenshots for the main responsive views.
- Add a secure backend for account management and cross-device synchronization.
- Connect benefit listings to a maintained data source and provide clear update dates.
- Add optional reminders and exportable application checklists.
- Add automated browser and Android device tests.

## 21. Project Benefits

- Brings benefit discovery and application guidance together.
- Helps students turn eligibility information into practical next steps.
- Makes document and application progress easier to review.
- Provides a mobile-friendly web experience and installable Android package.
- Keeps the current demo usable without a hosted backend.

## 22. Conclusion

Eduvia is a responsive student benefits guidance app with a web frontend, local persistence, and an Android WebView release. It helps students explore support, assess matches, prepare documents, and track progress in one place.

---

**Repository:** [menaka26bscit-droid/mock_2](https://github.com/menaka26bscit-droid/mock_2)

**APK:** [Download Eduvia for Android](https://github.com/menaka26bscit-droid/mock_2/raw/refs/heads/main/apk/eduvia-release.apk)
