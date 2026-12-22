package com.nexgenstudio.brainnote

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.os.Message
import android.view.View
import android.webkit.ConsoleMessage
import android.webkit.CookieManager
import android.webkit.MimeTypeMap
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebViewAssetLoader
import com.google.android.material.snackbar.Snackbar
import com.nexgenstudio.brainnote.databinding.ActivityMainBinding
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.io.IOException

class MainActivity : AppCompatActivity(), UnityAdCallbackEmitter {

    private lateinit var binding: ActivityMainBinding
    private lateinit var adsManager: UnityAdsManager
    private lateinit var networkMonitor: NetworkMonitor
    private lateinit var assetLoader: WebViewAssetLoader

    private var popupWebView: WebView? = null
    private var gameReady = false
    private var hasLoadError = false

    private val localHost = "appassets.androidplatform.net"
    private val bundledEntryUrl = "https://$localHost/index.html"

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        super.onCreate(savedInstanceState)

        WindowCompat.setDecorFitsSystemWindows(window, false)
        window.statusBarColor = Color.parseColor("#1B1E21")
        window.navigationBarColor = Color.parseColor("#FFFDF7")

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Apply safe system bar insets so gameplay & banner never overlap notches or gesture bar
        ViewCompat.setOnApplyWindowInsetsListener(binding.root) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        splashScreen.setKeepOnScreenCondition { !gameReady }

        networkMonitor = NetworkMonitor(this)
        networkMonitor.start()

        adsManager = UnityAdsManager(
            config = UnityAdsConfig(),
            callbackEmitter = this,
        )
        adsManager.attachBannerContainer(binding.bannerContainer)

        setupAssetLoader()
        configureWebView(binding.webView)
        setupBackNavigation()
        setupRetryButton()
        observeFlows()

        // Initialize Unity Ads SDK from native BuildConfig
        adsManager.initialize(applicationContext)

        loadGame()
    }

    private fun setupAssetLoader() {
        assetLoader = WebViewAssetLoader.Builder()
            .setDomain(localHost)
            .addPathHandler("/", WebDistPathHandler())
            .build()
    }

    private inner class WebDistPathHandler : WebViewAssetLoader.PathHandler {
        override fun handle(path: String): WebResourceResponse? {
            val cleanPath = path.trimStart('/').ifEmpty { "index.html" }
            if (cleanPath.contains("..")) return null

            val assetPath = "web/$cleanPath"
            return try {
                val inputStream = assets.open(assetPath)
                WebResourceResponse(guessMimeType(cleanPath), "UTF-8", inputStream)
            } catch (_: IOException) {
                // SPA fallback for extensionless routes only
                if (!cleanPath.contains('.')) {
                    try {
                        WebResourceResponse("text/html", "UTF-8", assets.open("web/index.html"))
                    } catch (_: IOException) {
                        null
                    }
                } else {
                    null
                }
            }
        }

        private fun guessMimeType(path: String): String {
            val ext = path.substringAfterLast('.', "").lowercase()
            return when (ext) {
                "html", "htm" -> "text/html"
                "js", "mjs" -> "application/javascript"
                "css" -> "text/css"
                "json", "webmanifest" -> "application/json"
                "svg" -> "image/svg+xml"
                "png" -> "image/png"
                "jpg", "jpeg" -> "image/jpeg"
                "webp" -> "image/webp"
                "mp3" -> "audio/mpeg"
                "woff2" -> "font/woff2"
                "woff" -> "font/woff"
                "ico" -> "image/x-icon"
                else -> MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext) ?: "application/octet-stream"
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView(webView: WebView) {
        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true)
        }

        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(webView, true)
        }

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            setSupportMultipleWindows(true)
            javaScriptCanOpenWindowsAutomatically = true
        }

        webView.setBackgroundColor(Color.parseColor("#1B1E21"))
        webView.overScrollMode = View.OVER_SCROLL_NEVER

        webView.addJavascriptInterface(
            UnityAdsBridge(this, adsManager, binding.bannerContainer),
            "UnityAdsBridge",
        )

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest,
            ): WebResourceResponse? {
                if (request.url.host == localHost) {
                    return assetLoader.shouldInterceptRequest(request.url)
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest,
            ): Boolean {
                val url = request.url
                if (isAllowedInAppUrl(url)) {
                    return false
                }
                openExternalUrl(url)
                return true
            }

            override fun onPageFinished(view: WebView, url: String) {
                super.onPageFinished(view, url)
                gameReady = true
                if (!hasLoadError) {
                    binding.errorOverlay.visibility = View.GONE
                    binding.webView.visibility = View.VISIBLE
                }
            }

            override fun onReceivedError(
                view: WebView,
                request: WebResourceRequest,
                error: WebResourceError,
            ) {
                super.onReceivedError(view, request, error)
                if (request.isForMainFrame) {
                    gameReady = true
                    hasLoadError = true
                    showErrorOverlay(
                        title = getString(R.string.error_title),
                        message = error.description?.toString() ?: getString(R.string.error_message),
                    )
                }
            }

            override fun onRenderProcessGone(
                view: WebView,
                detail: RenderProcessGoneDetail,
            ): Boolean {
                // Recover gracefully if the Android WebView renderer crashes or is killed
                binding.webView.destroy()
                recreate()
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onCreateWindow(
                view: WebView,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message,
            ): Boolean {
                val transport = resultMsg.obj as? WebView.WebViewTransport ?: return false
                val child = createPopupWebView()
                popupWebView = child
                binding.popupContainer.removeAllViews()
                binding.popupContainer.addView(
                    child,
                    FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT,
                    ),
                )
                binding.popupContainer.visibility = View.VISIBLE
                transport.webView = child
                resultMsg.sendToTarget()
                return true
            }

            override fun onCloseWindow(window: WebView) {
                closePopupWebView()
            }

            override fun onConsoleMessage(consoleMessage: ConsoleMessage): Boolean {
                return super.onConsoleMessage(consoleMessage)
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun createPopupWebView(): WebView {
        return WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest,
                ): Boolean {
                    val url = request.url
                    if (isAllowedInAppUrl(url)) return false
                    openExternalUrl(url)
                    return true
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onCloseWindow(window: WebView) {
                    closePopupWebView()
                }
            }
        }
    }

    private fun closePopupWebView() {
        popupWebView?.apply {
            stopLoading()
            destroy()
        }
        popupWebView = null
        binding.popupContainer.removeAllViews()
        binding.popupContainer.visibility = View.GONE
    }

    private fun isAllowedInAppUrl(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase() ?: return false
        if (scheme == "about" || scheme == "data" || scheme == "blob") return true
        if (scheme != "https") return false

        val host = uri.host?.lowercase() ?: return false
        val configuredHost = BuildConfig.GAME_URL.takeIf { it.isNotBlank() }
            ?.let { Uri.parse(it).host?.lowercase() }

        return host == localHost ||
            (configuredHost != null && host == configuredHost) ||
            host == "accounts.google.com" ||
            host.endsWith(".firebaseapp.com") ||
            host.endsWith(".web.app") ||
            host.endsWith(".googleapis.com") ||
            host.endsWith(".gstatic.com")
    }

    private fun openExternalUrl(uri: Uri) {
        val scheme = uri.scheme?.lowercase() ?: return
        if (scheme != "https" && scheme != "http" && scheme != "mailto") return
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: Exception) {
            Snackbar.make(binding.root, R.string.external_link_error, Snackbar.LENGTH_SHORT).show()
        }
    }

    private fun loadGame() {
        hasLoadError = false
        val targetUrl = BuildConfig.GAME_URL.takeIf { it.startsWith("https://") } ?: bundledEntryUrl
        val isBundled = targetUrl == bundledEntryUrl

        if (!isBundled && !networkMonitor.checkCurrentConnectivity()) {
            gameReady = true
            showErrorOverlay(
                title = getString(R.string.offline_title),
                message = getString(R.string.offline_message),
            )
            return
        }

        binding.errorOverlay.visibility = View.GONE
        binding.webView.visibility = View.VISIBLE
        binding.webView.loadUrl(targetUrl)
    }

    private fun showErrorOverlay(title: String, message: String) {
        binding.errorTitle.text = title
        binding.errorMessage.text = message
        binding.errorOverlay.visibility = View.VISIBLE
    }

    private fun setupRetryButton() {
        binding.retryButton.setOnClickListener {
            adsManager.onNetworkRestored()
            loadGame()
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (popupWebView != null) {
                        closePopupWebView()
                        return
                    }
                    binding.webView.evaluateJavascript(
                        "(function(){return window.handleAndroidBack ? Boolean(window.handleAndroidBack()) : false;})();"
                    ) { result ->
                        val handled = result == "true"
                        if (!handled) {
                            if (binding.webView.canGoBack()) {
                                binding.webView.goBack()
                            } else {
                                isEnabled = false
                                onBackPressedDispatcher.onBackPressed()
                                isEnabled = true
                            }
                        }
                    }
                }
            },
        )
    }

    private fun observeFlows() {
        lifecycleScope.launch {
            adsManager.userMessages.collectLatest { message ->
                Snackbar.make(binding.root, message, Snackbar.LENGTH_SHORT).show()
            }
        }

        lifecycleScope.launch {
            networkMonitor.isOnline.collectLatest { online ->
                if (online) {
                    adsManager.onNetworkRestored()
                    if (hasLoadError) {
                        loadGame()
                    }
                }
            }
        }
    }

    private fun evaluateJs(script: String) {
        runOnUiThread {
            if (!isFinishing && !isDestroyed) {
                binding.webView.evaluateJavascript(script, null)
            }
        }
    }

    override fun onRewardedComplete(placementId: String, state: String) {
        val safePlacement = JSONObject.quote(placementId)
        val safeState = JSONObject.quote(state)
        evaluateJs("window.onUnityAdsShowComplete && window.onUnityAdsShowComplete($safePlacement, $safeState);")
    }

    override fun onRewardedFailure(placementId: String, message: String) {
        val safePlacement = JSONObject.quote(placementId)
        val safeMessage = JSONObject.quote(message)
        evaluateJs("window.onUnityAdsShowFailure && window.onUnityAdsShowFailure($safePlacement, $safeMessage);")
    }

    override fun onInterstitialClosed(placementId: String) {
        val safePlacement = JSONObject.quote(placementId)
        evaluateJs("window.onUnityAdsInterstitialClosed && window.onUnityAdsInterstitialClosed($safePlacement);")
    }

    override fun onInterstitialFailure(placementId: String, message: String) {
        val safePlacement = JSONObject.quote(placementId)
        val safeMessage = JSONObject.quote(message)
        evaluateJs("window.onUnityAdsFailed && window.onUnityAdsFailed($safeMessage); window.onUnityAdsInterstitialClosed && window.onUnityAdsInterstitialClosed($safePlacement);")
    }

    override fun onResume() {
        super.onResume()
        binding.webView.onResume()
        binding.webView.resumeTimers()
    }

    override fun onPause() {
        binding.webView.onPause()
        binding.webView.pauseTimers()
        super.onPause()
    }

    override fun onDestroy() {
        closePopupWebView()
        networkMonitor.stop()
        adsManager.destroy()
        binding.webView.destroy()
        super.onDestroy()
    }
}
