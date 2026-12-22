package com.nexgenstudio.brainnote

import android.app.Activity
import android.content.Context
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import com.unity3d.ads.IUnityAdsInitializationListener
import com.unity3d.ads.IUnityAdsLoadListener
import com.unity3d.ads.IUnityAdsShowListener
import com.unity3d.ads.UnityAds
import com.unity3d.ads.UnityAdsShowOptions
import com.unity3d.services.banners.BannerErrorInfo
import com.unity3d.services.banners.BannerView
import com.unity3d.services.banners.UnityBannerSize
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicBoolean

sealed interface SdkStatus {
    data object Uninitialized : SdkStatus
    data object Initializing : SdkStatus
    data object Initialized : SdkStatus
    data class Failed(val errorCode: String, val errorMessage: String) : SdkStatus
}

sealed interface AdPlacementState {
    data object Idle : AdPlacementState
    data object Loading : AdPlacementState
    data object Ready : AdPlacementState
    data object Showing : AdPlacementState
    data class Failed(val errorCode: String, val errorMessage: String) : AdPlacementState
}

data class AdEventCounters(
    val loadSuccess: Int = 0,
    val loadFailed: Int = 0,
    val impressions: Int = 0,
    val clicks: Int = 0,
    val skips: Int = 0,
)

interface UnityAdCallbackEmitter {
    fun onRewardedComplete(placementId: String, state: String)
    fun onRewardedFailure(placementId: String, message: String)
    fun onInterstitialClosed(placementId: String)
    fun onInterstitialFailure(placementId: String, message: String)
}

/**
 * Strict Unity Ads SDK manager:
 * - Initializes with UnityAds.initialize(context.applicationContext, gameId, testMode, listener)
 * - Loads ONLY with UnityAds.load(placementId, listener)
 * - Shows ONLY with UnityAds.show(activity, placementId, UnityAdsShowOptions(), listener)
 * - Auto-loads Rewarded & Interstitial after init success
 * - Reloads next ad after every show (success or failure)
 * - Retries failed loads every 5 seconds repeatedly
 * - Stores RAW Unity SDK error code & message with no rewriting
 * - Prevents duplicate reward claims via single-shot AtomicBoolean per show session
 */
class UnityAdsManager(
    private val config: UnityAdsConfig = UnityAdsConfig(),
    private val callbackEmitter: UnityAdCallbackEmitter? = null,
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)

    private val _sdkStatus = MutableStateFlow<SdkStatus>(SdkStatus.Uninitialized)
    val sdkStatus: StateFlow<SdkStatus> = _sdkStatus.asStateFlow()

    private val _rewardedState = MutableStateFlow<AdPlacementState>(AdPlacementState.Idle)
    val rewardedState: StateFlow<AdPlacementState> = _rewardedState.asStateFlow()

    private val _interstitialState = MutableStateFlow<AdPlacementState>(AdPlacementState.Idle)
    val interstitialState: StateFlow<AdPlacementState> = _interstitialState.asStateFlow()

    private val _bannerState = MutableStateFlow<AdPlacementState>(AdPlacementState.Idle)
    val bannerState: StateFlow<AdPlacementState> = _bannerState.asStateFlow()

    private val _counters = MutableStateFlow(AdEventCounters())
    val counters: StateFlow<AdEventCounters> = _counters.asStateFlow()

    private val _userMessages = MutableSharedFlow<String>(extraBufferCapacity = 16)
    val userMessages: SharedFlow<String> = _userMessages.asSharedFlow()

    private var rewardedRetryJob: Job? = null
    private var interstitialRetryJob: Job? = null
    private var bannerView: BannerView? = null
    private var bannerContainer: FrameLayout? = null
    private var bannerVisibleRequested = false
    private var activeAppContext: Context? = null

    fun isInitialized(): Boolean = UnityAds.isInitialized

    fun initialize(context: Context, overrideGameId: String? = null, overrideTestMode: Boolean? = null) {
        activeAppContext = context.applicationContext
        val gameId = overrideGameId?.takeIf { it.isNotBlank() } ?: config.gameId
        val testMode = overrideTestMode ?: config.testMode

        if (gameId.isBlank() || gameId == "YOUR_ANDROID_UNITY_GAME_ID") {
            _sdkStatus.value = SdkStatus.Failed(
                errorCode = "MISSING_GAME_ID",
                errorMessage = "UNITY_GAME_ID is not configured in android/local.properties"
            )
            return
        }

        if (UnityAds.isInitialized) {
            _sdkStatus.value = SdkStatus.Initialized
            loadRewarded()
            loadInterstitial()
            return
        }
        if (_sdkStatus.value is SdkStatus.Initializing) return

        _sdkStatus.value = SdkStatus.Initializing
        UnityAds.initialize(
            context.applicationContext,
            gameId,
            testMode,
            object : IUnityAdsInitializationListener {
                override fun onInitializationComplete() {
                    _sdkStatus.value = SdkStatus.Initialized
                    loadRewarded()
                    loadInterstitial()
                    if (bannerVisibleRequested) {
                        bannerContainer?.let { container ->
                            (container.context as? Activity)?.let { activity ->
                                showBanner(activity, container, config.bannerPlacementId)
                            }
                        }
                    }
                }

                override fun onInitializationFailed(
                    error: UnityAds.UnityAdsInitializationError,
                    message: String,
                ) {
                    _sdkStatus.value = SdkStatus.Failed(
                        errorCode = error.name,
                        errorMessage = message,
                    )
                }
            },
        )
    }

    fun loadRewarded(placementId: String = config.rewardedPlacementId) {
        loadPlacement(placementId, isRewarded = true)
    }

    fun loadInterstitial(placementId: String = config.interstitialPlacementId) {
        loadPlacement(placementId, isRewarded = false)
    }

    private fun loadPlacement(placementId: String, isRewarded: Boolean) {
        if (!UnityAds.isInitialized || placementId.isBlank()) return

        val stateFlow = if (isRewarded) _rewardedState else _interstitialState
        if (stateFlow.value is AdPlacementState.Loading || stateFlow.value is AdPlacementState.Showing) {
            return
        }

        if (isRewarded) rewardedRetryJob?.cancel() else interstitialRetryJob?.cancel()
        stateFlow.value = AdPlacementState.Loading

        UnityAds.load(
            placementId,
            object : IUnityAdsLoadListener {
                override fun onUnityAdsAdLoaded(loadedPlacementId: String) {
                    _counters.update { it.copy(loadSuccess = it.loadSuccess + 1) }
                    stateFlow.value = AdPlacementState.Ready
                }

                override fun onUnityAdsFailedToLoad(
                    failedPlacementId: String,
                    error: UnityAds.UnityAdsLoadError,
                    message: String,
                ) {
                    _counters.update { it.copy(loadFailed = it.loadFailed + 1) }
                    stateFlow.value = AdPlacementState.Failed(
                        errorCode = error.name,
                        errorMessage = message,
                    )
                    scheduleLoadRetry(failedPlacementId, isRewarded)
                }
            },
        )
    }

    private fun scheduleLoadRetry(placementId: String, isRewarded: Boolean) {
        val retryJob = scope.launch {
            delay(5_000L)
            loadPlacement(placementId, isRewarded)
        }
        if (isRewarded) {
            rewardedRetryJob?.cancel()
            rewardedRetryJob = retryJob
        } else {
            interstitialRetryJob?.cancel()
            interstitialRetryJob = retryJob
        }
    }

    fun showRewarded(activity: Activity, placementId: String = config.rewardedPlacementId) {
        val targetPlacement = placementId.ifBlank { config.rewardedPlacementId }
        if (!UnityAds.isInitialized || _rewardedState.value !is AdPlacementState.Ready) {
            callbackEmitter?.onRewardedFailure(targetPlacement, "Rewarded ad not ready")
            if (UnityAds.isInitialized) loadRewarded(targetPlacement)
            return
        }
        showPlacement(activity, targetPlacement, isRewarded = true)
    }

    fun showInterstitial(activity: Activity, placementId: String = config.interstitialPlacementId) {
        val targetPlacement = placementId.ifBlank { config.interstitialPlacementId }
        if (!UnityAds.isInitialized || _interstitialState.value !is AdPlacementState.Ready) {
            callbackEmitter?.onInterstitialClosed(targetPlacement)
            if (UnityAds.isInitialized) loadInterstitial(targetPlacement)
            return
        }
        showPlacement(activity, targetPlacement, isRewarded = false)
    }

    private fun showPlacement(activity: Activity, placementId: String, isRewarded: Boolean) {
        val stateFlow = if (isRewarded) _rewardedState else _interstitialState
        val completionDispatched = AtomicBoolean(false)
        stateFlow.value = AdPlacementState.Showing

        UnityAds.show(
            activity,
            placementId,
            UnityAdsShowOptions(),
            object : IUnityAdsShowListener {
                override fun onUnityAdsShowFailure(
                    failedPlacementId: String,
                    error: UnityAds.UnityAdsShowError,
                    message: String,
                ) {
                    stateFlow.value = AdPlacementState.Failed(
                        errorCode = error.name,
                        errorMessage = message,
                    )
                    if (completionDispatched.compareAndSet(false, true)) {
                        if (isRewarded) {
                            callbackEmitter?.onRewardedFailure(failedPlacementId, message)
                        } else {
                            callbackEmitter?.onInterstitialFailure(failedPlacementId, message)
                        }
                    }
                    silentlyReloadNext(failedPlacementId, isRewarded)
                }

                override fun onUnityAdsShowStart(startedPlacementId: String) {
                    _counters.update { it.copy(impressions = it.impressions + 1) }
                }

                override fun onUnityAdsShowClick(clickedPlacementId: String) {
                    _counters.update { it.copy(clicks = it.clicks + 1) }
                }

                override fun onUnityAdsShowComplete(
                    completedPlacementId: String,
                    state: UnityAds.UnityAdsShowCompletionState,
                ) {
                    if (state == UnityAds.UnityAdsShowCompletionState.SKIPPED) {
                        _counters.update { it.copy(skips = it.skips + 1) }
                    }

                    // Single-shot completion guarantee prevents duplicate reward claims
                    if (completionDispatched.compareAndSet(false, true)) {
                        if (isRewarded) {
                            if (state == UnityAds.UnityAdsShowCompletionState.COMPLETED) {
                                _userMessages.tryEmit("Reward unlocked!")
                            }
                            callbackEmitter?.onRewardedComplete(completedPlacementId, state.name)
                        } else {
                            callbackEmitter?.onInterstitialClosed(completedPlacementId)
                        }
                    }

                    stateFlow.value = AdPlacementState.Idle
                    silentlyReloadNext(completedPlacementId, isRewarded)
                }
            },
        )
    }

    private fun silentlyReloadNext(placementId: String, isRewarded: Boolean) {
        if (isRewarded) {
            loadRewarded(placementId)
        } else {
            loadInterstitial(placementId)
        }
    }

    fun attachBannerContainer(container: FrameLayout) {
        bannerContainer = container
    }

    fun showBanner(
        activity: Activity,
        container: FrameLayout? = bannerContainer,
        placementId: String = config.bannerPlacementId,
    ) {
        bannerVisibleRequested = true
        val targetContainer = container ?: return
        bannerContainer = targetContainer

        if (!UnityAds.isInitialized) {
            targetContainer.visibility = View.GONE
            return
        }

        val targetPlacement = placementId.ifBlank { config.bannerPlacementId }
        if (bannerView != null) {
            targetContainer.visibility = View.VISIBLE
            return
        }

        _bannerState.value = AdPlacementState.Loading
        val banner = BannerView(activity, targetPlacement, UnityBannerSize(320, 50)).apply {
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.CENTER,
            )
            listener = object : BannerView.IListener {
                override fun onBannerLoaded(bannerAdView: BannerView) {
                    _counters.update { it.copy(loadSuccess = it.loadSuccess + 1, impressions = it.impressions + 1) }
                    _bannerState.value = AdPlacementState.Ready
                    if (bannerVisibleRequested) {
                        targetContainer.visibility = View.VISIBLE
                    }
                }

                override fun onBannerShown(bannerAdView: BannerView) {
                    _bannerState.value = AdPlacementState.Showing
                }

                override fun onBannerClick(bannerAdView: BannerView) {
                    _counters.update { it.copy(clicks = it.clicks + 1) }
                }

                override fun onBannerFailedToLoad(bannerAdView: BannerView, errorInfo: BannerErrorInfo) {
                    _counters.update { it.copy(loadFailed = it.loadFailed + 1) }
                    _bannerState.value = AdPlacementState.Failed(
                        errorCode = errorInfo.errorCode.name,
                        errorMessage = errorInfo.errorMessage ?: "Banner load failed",
                    )
                    targetContainer.visibility = View.GONE
                }

                override fun onBannerLeftApplication(bannerAdView: BannerView) = Unit
            }
        }

        bannerView = banner
        targetContainer.removeAllViews()
        targetContainer.addView(banner)
        banner.load()
    }

    fun hideBanner() {
        bannerVisibleRequested = false
        bannerContainer?.visibility = View.GONE
    }

    fun onNetworkRestored() {
        val ctx = activeAppContext ?: return
        if (!UnityAds.isInitialized) {
            initialize(ctx)
            return
        }
        if (_rewardedState.value is AdPlacementState.Failed || _rewardedState.value is AdPlacementState.Idle) {
            loadRewarded()
        }
        if (_interstitialState.value is AdPlacementState.Failed || _interstitialState.value is AdPlacementState.Idle) {
            loadInterstitial()
        }
    }

    fun getStatusJson(): String {
        val obj = JSONObject()
        obj.put("sdkStatus", describeSdk(_sdkStatus.value))
        obj.put("rewardedState", describePlacement(_rewardedState.value))
        obj.put("interstitialState", describePlacement(_interstitialState.value))
        obj.put("bannerState", describePlacement(_bannerState.value))
        val c = _counters.value
        obj.put(
            "counters",
            JSONObject()
                .put("loadSuccess", c.loadSuccess)
                .put("loadFailed", c.loadFailed)
                .put("impressions", c.impressions)
                .put("clicks", c.clicks)
                .put("skips", c.skips),
        )
        return obj.toString()
    }

    private fun describeSdk(status: SdkStatus): JSONObject = when (status) {
        SdkStatus.Uninitialized -> JSONObject().put("state", "UNINITIALIZED")
        SdkStatus.Initializing -> JSONObject().put("state", "INITIALIZING")
        SdkStatus.Initialized -> JSONObject().put("state", "INITIALIZED")
        is SdkStatus.Failed -> JSONObject()
            .put("state", "FAILED")
            .put("errorCode", status.errorCode)
            .put("errorMessage", status.errorMessage)
    }

    private fun describePlacement(state: AdPlacementState): JSONObject = when (state) {
        AdPlacementState.Idle -> JSONObject().put("state", "IDLE")
        AdPlacementState.Loading -> JSONObject().put("state", "LOADING")
        AdPlacementState.Ready -> JSONObject().put("state", "READY")
        AdPlacementState.Showing -> JSONObject().put("state", "SHOWING")
        is AdPlacementState.Failed -> JSONObject()
            .put("state", "FAILED")
            .put("errorCode", state.errorCode)
            .put("errorMessage", state.errorMessage)
    }

    fun destroy() {
        rewardedRetryJob?.cancel()
        interstitialRetryJob?.cancel()
        bannerView?.destroy()
        bannerView = null
        bannerContainer?.removeAllViews()
        bannerContainer = null
        scope.cancel()
    }
}
