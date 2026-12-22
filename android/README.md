# BrainNote: Sketchbook Quiz — Android Studio Wrapper

This folder contains the native **Kotlin + Android WebView + Unity Ads SDK (`4.22.0`)** wrapper project for **BrainNote: Sketchbook Quiz**. It preserves the entire original React/TypeScript/Vite web game untouched and hosts its compiled production bundle securely over HTTPS via `WebViewAssetLoader`.

> **Important Note on APK/AAB Generation:** Java, Gradle, and the Android SDK are not installed inside the web preview environment, so `.apk` and `.aab` binaries must be built locally on a machine with **Android Studio** (or in CI with JDK 17 + Android SDK 35).

## 1. Prerequisites
- **Android Studio** (Ladybug or newer) with **Android SDK Platform 35** and **JDK 17**
- **Node.js 20+** (to compile the web bundle before syncing)

## 2. Configure Unity Ads (Native Only)
1. Copy `android/local.properties.example` to `android/local.properties` (defaults are already set in Gradle).
2. Confirm your Unity Cloud Dashboard values:
   ```properties
   UNITY_GAME_ID=800541140
   UNITY_TEST_MODE=true
   UNITY_BANNER_PLACEMENT=BP_Banner_Android
   UNITY_INTERSTITIAL_PLACEMENT=BP_Interstitial_Android
   UNITY_REWARDED_PLACEMENT=BP_Rewarded_Android
   ```
   - Leave `GAME_URL=` empty to load the bundled `dist/` build offline-first from `app/src/main/assets/web/`.
   - Set `UNITY_TEST_MODE=false` before publishing to Google Play.

## 3. Configure Release Signing (No Hardcoded Secrets)
1. Generate a release upload keystore outside the repository:
   ```bash
   keytool -genkey -v -keystore keystore/brainnote-release.jks \
     -keyalg RSA -keysize 2048 -validity 10000 -alias brainnote
   ```
2. Copy `android/keystore.properties.example` to `android/keystore.properties` and enter your passwords.
   - `keystore.properties`, `*.jks`, and `*.keystore` are excluded in `android/.gitignore`.
   - In CI, you can alternatively pass `KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` as environment variables.

## 4. Build the Web Bundle & Android Artifacts
1. From the **project root**, build the React/Vite game:
   ```bash
   npm install
   npm run build
   ```
2. Open the `android/` directory in **Android Studio** (let Gradle sync; `syncWebDist` automatically copies `../dist` into `app/src/main/assets/web/` before every build), **or** run from the terminal inside `android/`:
   - **Debug APK:** `./gradlew assembleDebug`
     → `app/build/outputs/apk/debug/app-debug.apk`
   - **Release APK:** `./gradlew assembleRelease`
     → `app/build/outputs/apk/release/app-release.apk`
   - **Release AAB (Google Play):** `./gradlew bundleRelease`
     → `app/build/outputs/bundle/release/app-release.aab`

*(If `gradlew` is not yet generated in this checkout, open `android/` in Android Studio once or run `gradle wrapper --gradle-version 8.9`.)*

## 5. Unity Ads Integration Details
- Initializes strictly with `UnityAds.initialize(context.applicationContext, gameId, testMode, listener)`.
- Loads strictly with `UnityAds.load(placementId, listener)` (no bidding options, no `objectId`, no `adMarkup`).
- Shows strictly with `UnityAds.show(activity, placementId, UnityAdsShowOptions(), listener)`.
- Auto-loads both Rewarded and Interstitial on init success, reloads silently after every show, retries failed loads every 5 seconds, and keeps raw Unity error codes/messages in `StateFlow`.
- Duplicate reward claims are prevented via a single-shot `AtomicBoolean` per ad show session.
- The **BannerView** renders inside a dedicated `FrameLayout` below the `WebView`, so it never overlaps gameplay controls.

## 6. Firebase Authentication Compatibility
- In **Firebase Console → Authentication → Settings → Authorized domains**, add `appassets.androidplatform.net` (or the custom host set in `GAME_URL`).
- Note that Google blocks standard OAuth web login (`disallowed_useragent`) inside some Android WebViews; for full Play Store Google Sign-In reliability, pair WebView auth with Android Credential Manager / Google Sign-In native SDK if needed in production.
- Existing Firestore security rules and web auth sessions remain untouched.
