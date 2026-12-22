package com.nexgenstudio.brainnote

/**
 * Native Unity Ads configuration sourced strictly from Gradle BuildConfig
 * (populated via android/local.properties or CI environment variables).
 * No Unity Game IDs or secrets are placed in the web bundle.
 */
data class UnityAdsConfig(
    val gameId: String = BuildConfig.UNITY_GAME_ID,
    val testMode: Boolean = BuildConfig.UNITY_TEST_MODE,
    val bannerPlacementId: String = BuildConfig.UNITY_BANNER_PLACEMENT,
    val interstitialPlacementId: String = BuildConfig.UNITY_INTERSTITIAL_PLACEMENT,
    val rewardedPlacementId: String = BuildConfig.UNITY_REWARDED_PLACEMENT,
) {
    val isConfigured: Boolean
        get() = gameId.isNotBlank() && gameId != "YOUR_ANDROID_UNITY_GAME_ID"
}
