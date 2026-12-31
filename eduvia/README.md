# Eduvia — Student Benefits Assistance Platform

Eduvia is a modern, responsive, mobile-friendly web application that helps students discover, qualify for, prepare documents for, and track scholarships, financial assistance, tech discounts, transit passes, housing relief, and educational support.

## Features

- **Splash Screen** — Animated Eduvia logo, tagline, welcome message, progress loader, and instant **Get Started** entry.
- **Home Screen** — Personalized welcome, quick keyword search bar with suggested chips, readiness progress meter, and clean navigation cards.
- **Student Dashboard** — KPI overview, category quick pills, top-matched available benefits, important updates with bookmark/dismiss actions, saved bookmarks snapshot, and application status bars.
- **Student Benefits Catalog** — Core benefit area pillars (*Scholarships*, *Financial Assistance*, *Educational Support*), live search (`/` shortcut), icon-enhanced category filters, active category banner, quick filters, and sorting.
- **Detailed Benefit Drawer** — Displays **Purpose**, dynamically evaluated **Eligibility Criteria** (`Met` / `Check`), **Required Documents Checklist**, and interactive **Step-by-Step Application Guidance** with progress tracking.
- **Smart Eligibility Checker** — 4-step wizard collecting academic level, enrollment, residency, GPA, major, household income, first-gen status, and priority categories, showing suitable matches with reasons and one-click **Save Top Matches**.
- **Required Documents & Guides** — 8 detailed document entries with Core/Situational badges, accepted formats, live readiness progress bar, `All / Ready / Needed` filters, bulk actions, benefit-specific walkthrough picker, tips, and FAQ.
- **Interactive Learning Activity** — 8-question **Student Benefits Awareness Quiz** with instructions, A–D answer badges, instant feedback, detailed results review (score, correct answers, and explanations), persistent best score, and achievement tiers.
- **Progress Tracking** — Overall weighted learning progress bar, 4 progress breakdowns (Quiz, Documents, Guidance Steps, Submitted/Approved), completed milestones checklist, and full Benefit Application Pipeline.
- **Saved Items & Bookmarks** — Unified page for bookmarked benefits and important updates with filter tabs, stat tiles, and quick actions.
- **Notifications Center** — Header bell with unread badge, filterable drawer (`All`, `Unread`, `Reminders`, `New`) aggregating updates, urgent deadline reminders, and new benefits, plus **Mark all read**.
- **Eduvia Assistant** — Built-in slide-over chat helper offering instant recommendations based on your profile.
- **Student Registration, Login & Logout** — Full form validation, password strength meter, Show/Hide toggle, salted **PBKDF2-SHA256** hashing via Web Crypto API, expiring session tokens, and 5-attempt lockout protection.
- **Database Persistence** — Connected to browser-native **IndexedDB** (`eduvia_database`) with object stores for `accounts`, `activities`, `results`, and `progress`, plus automatic `localStorage` fallback.
- **Responsive & Accessible** — Light/dark themes, keyboard navigation (`/` search, `Esc` close overlays), URL hash routing, mobile bottom bar, and tablet/mobile slide-down menu.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic markup for all 10 views, drawers, modals, and splash screen |
| `styles.css` | Design system, responsive grids, dark/light themes, and animations |
| `data.js` | Curated benefits, core pillars, documents, updates, and quiz dataset |
| `db.js` | IndexedDB database layer (`window.EduviaDB`) with `localStorage` fallback |
| `app.js` | Application state, matching engine, auth/crypto, UI rendering, and events |

## How to Run

Open `index.html` directly in any modern browser. No build step or package installation is required.

> **Security Note:** As a static client-side demo, salted password hashes and session data are stored locally in your browser. For production deployments, connect authentication and storage to a server-side backend over HTTPS.
