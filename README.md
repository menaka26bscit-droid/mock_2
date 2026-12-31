# EDUVIA

## Features

- Browse scholarships, financial assistance, and educational support.
- Search, filter, sort, and save benefits and updates.
- Check profile-based eligibility matches and review application steps.
- Track document readiness, quiz results, and application progress.
- Use local registration and sign-in, light/dark themes, and responsive mobile navigation.
- Run in a browser or install the Android WebView app.

## End Users

Students looking for education-related benefits and help organizing applications. Student-support advisors can demonstrate the student-facing workflow; the app has no separate advisor or admin role.

## Technical Users and Flow

Developers and maintainers can run and extend the HTML/CSS/JavaScript web app, Java Android WebView wrapper, and PowerShell APK build.

```mermaid
flowchart TD
    A[Student] --> B[Eduvia web interface]
    B --> C[Benefits and eligibility]
    B --> D[Documents, quiz, and progress]
    C --> E[Browser storage]
    D --> E
    E --> F[localStorage and sessionStorage]
    E --> G[IndexedDB when available]
    B --> H[Android WebView]
    H --> I[Bundled web assets]
    I --> J[Release APK]
```
