package com.anandvan.schooldemo;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

/**
 * Offline shell for the fictional school demo. This Activity intentionally has no
 * network permission, native JavaScript bridge, deep links or arbitrary file access.
 */
public final class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String INDEX_PATH = "/assets/index.html";
    private static final String FONT_PATH = "/assets/fonts/NotoSansGujarati.ttf";
    private static final String APP_URL = "https://" + ASSET_HOST + INDEX_PATH;
    private static final int PAPER = Color.rgb(251, 246, 236);

    private FrameLayout root;
    private WebView webView;
    private boolean pendingBack;
    private OnBackInvokedCallback backCallback;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(PAPER);
        configureWindow();
        setContentView(root);
        root.requestApplyInsets();

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(PAPER);
        // Always boot through the app's role validation, not a restored URL/history.
        webView.setSaveEnabled(false);
        configureWebView(webView);
        webView.setWebViewClient(new OfflineClient(assetLoader));
        webView.setDownloadListener((url, agent, disposition, mime, length) ->
                Toast.makeText(this, R.string.export_unavailable, Toast.LENGTH_SHORT).show());

        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        webView.loadUrl(APP_URL);

        if (Build.VERSION.SDK_INT >= 33) {
            backCallback = this::handleAppBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }
    }

    @SuppressWarnings("deprecation")
    private void configureWindow() {
        final Window window = getWindow();
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);

        // Hide the page in task-switcher thumbnails on supported systems. Demo data
        // is synthetic; users can still take deliberate screenshots for QA.
        if (Build.VERSION.SDK_INT >= 33) {
            setRecentsScreenshotEnabled(false);
        }

        if (Build.VERSION.SDK_INT >= 30) {
            // API 35+ enforces edge to edge. Let the root frame handle safe
            // padding so the WebView viewport follows the keyboard and bars.
            window.setDecorFitsSystemWindows(false);
            window.setStatusBarColor(Color.TRANSPARENT);
            window.setNavigationBarColor(Color.TRANSPARENT);
            if (Build.VERSION.SDK_INT >= 29) {
                window.setNavigationBarContrastEnforced(false);
            }
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                int appearance = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                controller.setSystemBarsAppearance(appearance, appearance);
            }
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                final int types = WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout()
                        | WindowInsets.Type.ime();
                android.graphics.Insets safe = insets.getInsets(types);
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                // The parent already applied these insets. Send zeros instead
                // of consuming them, so WebView receives future updates without
                // double padding its CSS safe area or retaining keyboard spacing.
                return new WindowInsets.Builder(insets)
                        .setInsets(types, android.graphics.Insets.NONE)
                        .build();
            });
        } else {
            // On older Android the framework already reserves system bars and
            // resizes the content for the IME, so no extra padding is necessary.
            window.setStatusBarColor(PAPER);
            window.setNavigationBarColor(PAPER);
            window.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
    }

    @SuppressWarnings("deprecation")
    private static void configureWebView(WebView view) {
        final WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true); // bundled app only
        settings.setDomStorageEnabled(true); // synthetic demo state only
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setBlockNetworkLoads(true);
        settings.setGeolocationEnabled(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSafeBrowsingEnabled(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(false);
        cookies.setAcceptThirdPartyCookies(view, false);
        WebView.setWebContentsDebuggingEnabled(false);
    }

    private static boolean isApprovedOrigin(Uri uri) {
        // Match the encoded authority exactly rather than using startsWith, which
        // would also accept a malicious hostname or userinfo.
        return uri != null
                && "https".equals(uri.getScheme())
                && ASSET_HOST.equals(uri.getEncodedAuthority())
                && uri.getEncodedQuery() == null;
    }

    private static boolean isApprovedPage(Uri uri) {
        return isApprovedOrigin(uri) && INDEX_PATH.equals(uri.getEncodedPath());
    }

    private static boolean isApprovedAsset(Uri uri) {
        return isApprovedOrigin(uri)
                && (INDEX_PATH.equals(uri.getEncodedPath()) || FONT_PATH.equals(uri.getEncodedPath()));
    }

    private static WebResourceResponse rejected(int status, String reason) {
        return new WebResourceResponse("text/plain", "UTF-8", status, reason,
                Collections.singletonMap("Cache-Control", "no-store"),
                new ByteArrayInputStream(reason.getBytes(StandardCharsets.UTF_8)));
    }

    private final class OfflineClient extends WebViewClient {
        private final WebViewAssetLoader assetLoader;

        OfflineClient(WebViewAssetLoader assetLoader) {
            this.assetLoader = assetLoader;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            final Uri uri = request.getUrl();
            if (!"GET".equals(request.getMethod()) || !isApprovedAsset(uri)
                    || (request.isForMainFrame() && !isApprovedPage(uri))) {
                return rejected(403, "Forbidden");
            }
            WebResourceResponse response = assetLoader.shouldInterceptRequest(uri);
            // Never return null: a missing resource must fail closed. The asset
            // handler also uses a response with a null stream for missing files.
            if (response == null || response.getData() == null) {
                return rejected(404, "Not Found");
            }
            // The AndroidX handler derives MIME types from file extensions, which
            // varies on older devices for fonts. State both approved types exactly.
            final boolean page = INDEX_PATH.equals(uri.getEncodedPath());
            response.setMimeType(page ? "text/html" : "font/ttf");
            response.setEncoding(page ? "UTF-8" : null);
            response.setStatusCodeAndReasonPhrase(200, "OK");
            response.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-store"));
            return response;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !request.isForMainFrame() || !isApprovedPage(request.getUrl());
        }

        // Hash navigation is handled by the app's Android-only JS role guard.
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            root.removeView(view);
            view.destroy();
            if (view == webView) webView = null;
            Toast.makeText(MainActivity.this, R.string.renderer_unavailable, Toast.LENGTH_LONG).show();
            finish();
            return true;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // Android API 26–32 dispatch back here; newer systems use OnBackInvokedCallback.
        handleAppBack();
    }

    private void handleAppBack() {
        if (pendingBack || isFinishing()) return;
        final WebView view = webView;
        if (view == null || view.getUrl() == null || !isApprovedPage(Uri.parse(view.getUrl()))) {
            finish();
            return;
        }
        pendingBack = true;
        // The bundled app owns navigation and role boundaries. Do not goBack()
        // through browser history (which can contain stale demo role routes).
        view.evaluateJavascript(
                "(function(){try{return typeof window.AnandvanAndroidBack==='function'&&"
                        + "window.AnandvanAndroidBack()===true;}catch(e){return false;}})()",
                result -> {
                    pendingBack = false;
                    if (!isFinishing() && !"true".equals(result)) finish();
                });
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
            backCallback = null;
        }
        if (webView != null) {
            root.removeView(webView);
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
