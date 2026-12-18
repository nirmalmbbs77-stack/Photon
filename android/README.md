# Photon Android Gradle Project (APK Build)

This folder is a complete Android Studio / Gradle Kotlin DSL project that packages the Photon OLED mobile gallery web app into a standalone Android APK (`com.photon.gallery`).

## Build the APK

1. Sync the latest web build into Android assets (from the project root):
   ```bash
   npm run android:sync
   ```
2. Open the `android/` folder in **Android Studio** or run Gradle from `android/` (requires JDK 17 and Android SDK 35):
   ```bash
   cd android
   ./gradlew assembleDebug
   # or if using system Gradle:
   gradle assembleDebug
   ```
3. Output APK locations:
   - Gradle output: `android/app/build/outputs/apk/debug/app-debug.apk`
   - Post-build copy (automatically created by `copyDebugApk` after `assembleDebug`): `apk_download/app-debug.apk`
