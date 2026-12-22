package com.nexgenstudio.brainnote

import android.app.Activity
import android.webkit.JavascriptInterface
import android.widget.FrameLayout

/**
 * JavaScript bridge exposed as `window.UnityAdsBridge` inside the WebView.
 * All calls marshal cleanly onto the Android UI thread.
 */
class UnityAdsBridge(
    private val activity: Activity,
    private val adsManager: UnityAdsManager,
    private val bannerContainer: FrameLayout,
) {
    @JavascriptInterface
    fun initialize(gameId: String?, testMode: Boolean) {
        activity.runOnUiThread {
            // Prefer native BuildConfig gameId so secrets stay outside web code
            adsManager.initialize(
                context = activity.applicationContext,
                overrideGameId = if (BuildConfig.UNITY_GAME_ID.isNotBlank()) null else gameId,
                overrideTestMode = if (BuildConfig.UNITY_GAME_ID.isNotBlank()) null else testMode,
            )
        }
    }

    @JavascriptInterface
    fun init(gameId: String?, testMode: Boolean) = initialize(gameId, testMode)

    @JavascriptInterface
    fun isInitialized(): Boolean = adsManager.isInitialized()

    @JavascriptInterface
    fun isNativeBannerManaged(): Boolean = true

    @JavascriptInterface
    fun showRewardedAd(placementId: String?) {
        activity.runOnUiThread {
            adsManager.showRewarded(activity, placementId.orEmpty())
        }
    }

    @JavascriptInterface
    fun showRewarded(placementId: String?) = showRewardedAd(placementId)

    @JavascriptInterface
    fun showInterstitialAd(placementId: String?) {
        activity.runOnUiThread {
            adsManager.showInterstitial(activity, placementId.orEmpty())
        }
    }

    @JavascriptInterface
    fun showInterstitial(placementId: String?) = showInterstitialAd(placementId)

    @JavascriptInterface
    fun showBanner(placementId: String?) {
        activity.runOnUiThread {
            adsManager.showBanner(activity, bannerContainer, placementId.orEmpty())
        }
    }

    @JavascriptInterface
    fun hideBanner() {
        activity.runOnUiThread {
            adsManager.hideBanner()
        }
    }

    @JavascriptInterface
    fun getAdsStatusJson(): String = adsManager.getStatusJson()
}
