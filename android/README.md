# Photon Android Gradle Project (APK Build)

This folder is a complete Android Studio / Gradle project that packages the Photon OLED mobile gallery web app into a standalone Android APK (`com.photon.gallery`).

## Build the APK

1. Sync the latest web build into Android assets (from the project root):
   ```bash
   npm run android:sync
   ```
2. Open the `android/` folder in **Android Studio** (or build via Gradle CLI with JDK 17 and Android SDK 35 installed):
   - **Android Studio**: **Build > Build Bundle(s) / APK(s) > Build APK(s)**
   - **Gradle CLI**:
     ```bash
     gradle -p android assembleDebug
     # or release APK:
     gradle -p android assembleRelease
     ```
3. Output APK location:
   - Debug: `android/app/build/outputs/apk/debug/Photon-debug-v1.0.0.apk`
   - Release: `android/app/build/outputs/apk/release/Photon-release-v1.0.0.apk`
