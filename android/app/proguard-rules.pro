# Keep WebView and WebKit asset loader classes for release APK builds
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class androidx.webkit.** { *; }
