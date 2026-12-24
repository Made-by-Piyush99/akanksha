# Birthday Surprise — Flutter Android App

Connected directly to your live **Render** backend (`https://your-service.onrender.com`), with offline caching, synced Birthday Notes, and background Admin notifications!

## Features
- **Celebrate Tab:** Personalized birthday greeting, profile photo, live countdown, interactive 5-candle cake, letter viewer, sweet notes jar, and surprise reveal.
- **Memories & Wishes Tab:** Photo gallery with full-screen viewer + Wishes Wall where you can post new wishes.
- **Birthday Notes Tab (Note App):** Create, edit, search, pin/unpin, color-tag, and delete notes — synced online with your Render backend + cached offline in Hive.
- **Alerts & Render Link Tab:** Inbox for notifications sent from `/admin` on your website, background sync every 15 minutes (`workmanager` + `flutter_local_notifications`), and runtime Render URL settings.

---

## How to Build the Android APK

### Option A: Automatic APK Build via GitHub Actions (No Flutter Install Needed on PC!)
1. Push this repository to GitHub.
2. In your GitHub repository go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `RENDER_BACKEND_URL` = `https://your-service.onrender.com` *(your live Render URL without trailing slash)*
3. Open the **Actions** tab → **Flutter Android CI & APK Build** → **Run workflow** (or push a change).
4. Download **`birthday-surprise-android-apk`** (`app-release.apk`) from the completed workflow run and install it on your Android phone!

### Option B: Build Locally on Windows
1. Install [Flutter SDK](https://docs.flutter.dev/get-started/install/windows) and ensure `flutter doctor` passes.
2. Run:
   ```cmd
   cd mobile_app
   flutter pub get
   flutter test
   flutter build apk --release --dart-define=API_BASE_URL=https://your-service.onrender.com
   ```
3. Your APK will be at `mobile_app/build/app/outputs/flutter-apk/app-release.apk`.

*(Tip: You can also update or switch the Render URL anytime inside the app under **Alerts → Render Backend Connection**!)*
