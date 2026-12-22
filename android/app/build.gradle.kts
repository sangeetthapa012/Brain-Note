import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val localProps = Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) {
        FileInputStream(file).use { load(it) }
    }
}

val keystoreProps = Properties().apply {
    val file = rootProject.file("keystore.properties")
    if (file.exists()) {
        FileInputStream(file).use { load(it) }
    }
}

fun configValue(key: String, defaultValue: String = ""): String {
    return (System.getenv(key)
        ?: localProps.getProperty(key)
        ?: defaultValue).trim()
}

fun quoteBuildConfig(value: String): String {
    val escaped = value.replace("\\", "\\\\").replace("\"", "\\\"")
    return "\"$escaped\""
}

val releaseStoreFile = System.getenv("KEYSTORE_FILE") ?: keystoreProps.getProperty("storeFile")
val releaseStorePassword = System.getenv("KEYSTORE_PASSWORD") ?: keystoreProps.getProperty("storePassword")
val releaseKeyAlias = System.getenv("KEY_ALIAS") ?: keystoreProps.getProperty("keyAlias")
val releaseKeyPassword = System.getenv("KEY_PASSWORD") ?: keystoreProps.getProperty("keyPassword")
val hasReleaseSigning = !releaseStoreFile.isNullOrBlank() &&
    !releaseStorePassword.isNullOrBlank() &&
    !releaseKeyAlias.isNullOrBlank() &&
    !releaseKeyPassword.isNullOrBlank() &&
    rootProject.file(releaseStoreFile).exists()

android {
    namespace = "com.nexgenstudio.brainnote"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.nexgenstudio.brainnote"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        // Native Unity Ads & Game URL configuration (overridable via local.properties or env vars)
        buildConfigField("String", "UNITY_GAME_ID", quoteBuildConfig(configValue("UNITY_GAME_ID", "800541140")))
        buildConfigField("boolean", "UNITY_TEST_MODE", configValue("UNITY_TEST_MODE", "true").toBooleanStrictOrNull()?.toString() ?: "true")
        buildConfigField("String", "UNITY_BANNER_PLACEMENT", quoteBuildConfig(configValue("UNITY_BANNER_PLACEMENT", "BP_Banner_Android")))
        buildConfigField("String", "UNITY_INTERSTITIAL_PLACEMENT", quoteBuildConfig(configValue("UNITY_INTERSTITIAL_PLACEMENT", "BP_Interstitial_Android")))
        buildConfigField("String", "UNITY_REWARDED_PLACEMENT", quoteBuildConfig(configValue("UNITY_REWARDED_PLACEMENT", "BP_Rewarded_Android")))
        buildConfigField("String", "GAME_URL", quoteBuildConfig(configValue("GAME_URL", "")))
    }

    signingConfigs {
        if (hasReleaseSigning) {
            create("release") {
                storeFile = rootProject.file(releaseStoreFile!!)
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
                enableV1Signing = true
                enableV2Signing = true
                enableV3Signing = true
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
            isMinifyEnabled = false
            isDebuggable = true
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            isDebuggable = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
        viewBinding = true
    }

    bundle {
        language {
            enableSplit = false
        }
        density {
            enableSplit = true
        }
        abi {
            enableSplit = true
        }
    }
}

// Automatically sync the compiled Vite production bundle (../dist) into APK assets/web/
val syncWebDist by tasks.registering(Sync::class) {
    val webDistDir = rootProject.file("../dist")
    val targetAssetsDir = file("src/main/assets/web")
    onlyIf { webDistDir.exists() && File(webDistDir, "index.html").exists() }
    from(webDistDir)
    into(targetAssetsDir)
}

tasks.named("preBuild").configure {
    dependsOn(syncWebDist)
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.core:core-splashscreen:1.0.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // Official Unity Ads Android SDK
    implementation("com.unity3d.ads:unity-ads:4.22.0")
}
