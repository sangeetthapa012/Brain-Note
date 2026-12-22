# Keep Unity Ads JS Bridge methods callable from WebView JavaScript
-keepattributes *Annotation*
-keepclassmembers class com.nexgenstudio.brainnote.UnityAdsBridge {
    @android.webkit.JavascriptInterface <methods>;
}

# Unity Ads SDK official ProGuard rules
-keepattributes SourceFile,LineNumberTable
-keepattributes JavascriptInterface
-keep class android.webkit.JavascriptInterface { *; }
-keep class com.unity3d.ads.** { *; }
-keep class com.unity3d.services.** { *; }
-dontwarn com.google.ads.**
-dontwarn com.unity3d.services.**
