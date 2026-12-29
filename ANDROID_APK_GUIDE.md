# How to Download & Install Trilokit Android APK (Phone Only — No Laptop Needed)

This project already includes:
- A complete native Android WebView + Gradle project inside `android/`
- Custom Trilokit launcher icons inside `android/app/src/main/res/mipmap-*`
- An automatic **GitHub Actions** builder at `.github/workflows/build-android-apk.yml` that builds a **real, installable Android APK** (`APK_DOWNLOAD/trilokit-debug.apk`) for free on GitHub's servers.

> Because Google AI Studio's workspace does not have Java or the Android SDK installed, no fake APK file was created. GitHub Actions builds the real APK automatically in about 2–4 minutes.

## Step-by-Step (Using Only Your Android Phone)

1. **Create a free GitHub account** (if you don't have one) at https://github.com in Chrome.
2. **Send this project to GitHub:**
   - In Google AI Studio, open the menu / **Export → GitHub** (or **Download ZIP**, then upload the files to a new GitHub repository from Chrome or the GitHub mobile app).
3. **Wait for the automatic APK build:**
   - Open your repository on GitHub in Chrome.
   - Tap the **Actions** tab.
   - Tap **Build Trilokit Android APK**.
   - If no run has started yet, tap **Run workflow → Run workflow** (green button).
   - Wait 2–4 minutes until you see a **green checkmark (✓)**.
4. **Download your real APK:**
   - Tap the completed workflow run.
   - Scroll down to **Artifacts**.
   - Tap **Trilokit-Android-APK** — your phone downloads a small `.zip` containing **`trilokit-debug.apk`**.
5. **Install Trilokit on your phone:**
   - Open your phone's **Files** app → **Downloads**.
   - Tap the downloaded `.zip` and tap **Extract**.
   - Tap **`trilokit-debug.apk`**.
   - If Android asks, tap **Settings → Allow from this source**, then tap **Install**.
   - Open **Trilokit** from your home screen!

## Optional: Connecting Your Full Backend & Google Maps
- **Google Maps Key (optional):** In GitHub → your repository → **Settings → Secrets and variables → Actions → New repository secret**, add `VITE_GOOGLE_MAPS_API_KEY` with your Google Maps key before running the workflow.
- **Full Backend Server URL (optional):** When tapping **Run workflow**, you can paste your live `https://...` server URL into the `server_url` box so the APK connects directly to your SQLite database, AI valuations, and Partner Desk APIs. Leave it blank for the standalone bundled app (which keeps the full UI and Firebase sync).
- **Firebase Google Sign-In:** If you use Google Sign-In in standalone APK mode, add `appassets.androidplatform.net` under **Firebase Console → Authentication → Settings → Authorized domains**.
