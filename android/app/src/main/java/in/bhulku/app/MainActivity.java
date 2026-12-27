package in.bhulku.app;

import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

/**
 * Offline shell for the fictional school demo. This Activity intentionally has no
 * network permission, native JavaScript bridge, deep links or arbitrary file access.
 */
public final class MainActivity extends ComponentActivity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String INDEX_PATH = "/assets/index.html";
    private static final String PROFILE_CSS_PATH = "/assets/profile.css";
    private static final String FONT_PATH = "/assets/fonts/NotoSansGujarati.woff2";
    private static final String WELCOME_ART_PATH = "/assets/art/school-welcome.webp";
    private static final String ROLES_ART_PATH = "/assets/art/campus-roles.webp";
    private static final String SCENES_ART_PATH = "/assets/art/campus-scenes.webp";
    private static final String APP_URL = "https://" + ASSET_HOST + INDEX_PATH;

    private FrameLayout root;
    private WebView webView;
    private View failurePanel;
    private boolean pendingBack;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bhulku_surface));
        // Installing the content creates PhoneWindow's DecorView. On Android 15
        // getInsetsController() dereferences it, so configuring bars first can
        // crash the Activity before its first screen appears.
        setContentView(root);
        configureWindow();
        root.requestApplyInsets();

        openPortal();

        // AndroidX dispatches both legacy and predictive system Back events.
        // Binding the callback to this Activity also removes it on destruction.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                handleAppBack();
            }
        });
    }

    private void openPortal() {
        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(getColor(R.color.bhulku_surface));
        // Always boot through the app's role validation, not a restored URL/history.
        webView.setSaveEnabled(false);
        configureWebView(webView);
        webView.setWebViewClient(new OfflineClient(assetLoader));
        webView.setDownloadListener((url, agent, disposition, mime, length) ->
                Toast.makeText(this, R.string.export_unavailable, Toast.LENGTH_SHORT).show());

        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        webView.loadUrl(APP_URL);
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
            window.setStatusBarColor(getColor(R.color.bhulku_surface));
            window.setNavigationBarColor(getColor(R.color.bhulku_surface));
            window.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
    }

    @SuppressWarnings("deprecation")
    private static void configureWebView(WebView view) {
        final WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true); // bundled app only
        settings.setDomStorageEnabled(true); // synthetic demo state only
        // Leave the WebView's system font-scale preference intact; the portal
        // also has a user-controlled larger-text mode.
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
                && (INDEX_PATH.equals(uri.getEncodedPath())
                        || PROFILE_CSS_PATH.equals(uri.getEncodedPath())
                        || FONT_PATH.equals(uri.getEncodedPath())
                        || WELCOME_ART_PATH.equals(uri.getEncodedPath())
                        || ROLES_ART_PATH.equals(uri.getEncodedPath())
                        || SCENES_ART_PATH.equals(uri.getEncodedPath()));
    }

    private static boolean isRequiredPortalResource(WebResourceRequest request) {
        final Uri uri = request.getUrl();
        return request.isForMainFrame() ? isApprovedPage(uri)
                : "GET".equals(request.getMethod()) && isApprovedOrigin(uri)
                        && PROFILE_CSS_PATH.equals(uri.getEncodedPath());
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
            // can vary on older devices. State every approved type exactly.
            final boolean page = INDEX_PATH.equals(uri.getEncodedPath());
            final boolean stylesheet = PROFILE_CSS_PATH.equals(uri.getEncodedPath());
            response.setMimeType(page ? "text/html" : stylesheet ? "text/css"
                    : FONT_PATH.equals(uri.getEncodedPath()) ? "font/woff2" : "image/webp");
            response.setEncoding(page || stylesheet ? "UTF-8" : null);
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
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (isRequiredPortalResource(request)) {
                showPortalFailure(view);
            }
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest request,
                                        WebResourceResponse errorResponse) {
            if (isRequiredPortalResource(request)) {
                showPortalFailure(view);
            }
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            // A terminated renderer cannot be reused. Dispose of its WebView,
            // then show a native recovery option instead of closing the app.
            boolean current = view == webView;
            if (current) webView = null;
            root.removeView(view);
            view.destroy();
            if (current) showPortalFailure(null);
            return true;
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private void showPortalFailure(WebView failedView) {
        if (isFinishing() || isDestroyed() || failurePanel != null || failedView != webView) return;
        pendingBack = false;
        if (failedView != null) {
            // Never present a browser-generated error page or local URL to the user.
            failedView.setVisibility(View.GONE);
            failedView.stopLoading();
        }

        // Native controls remain usable even when the bundle/renderer has failed.
        // A scrolling container also accommodates large system fonts and landscape.
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setGravity(Gravity.CENTER);
        content.setPadding(dp(24), dp(24), dp(24), dp(24));

        TextView title = new TextView(this);
        title.setText(R.string.portal_unavailable_title);
        title.setTextSize(22);
        title.setTextColor(getColor(R.color.bhulku_ink));
        title.setGravity(Gravity.CENTER);
        if (Build.VERSION.SDK_INT >= 28) title.setAccessibilityHeading(true);
        content.addView(title, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView message = new TextView(this);
        message.setText(R.string.portal_unavailable_message);
        message.setTextSize(16);
        message.setTextColor(getColor(R.color.bhulku_ink));
        message.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams messageLayout = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        messageLayout.topMargin = dp(12);
        content.addView(message, messageLayout);

        Button retry = new Button(this);
        retry.setId(R.id.portal_retry);
        retry.setText(R.string.portal_retry);
        retry.setAllCaps(false);
        retry.setBackgroundTintList(ColorStateList.valueOf(getColor(R.color.bhulku_primary)));
        retry.setTextColor(getColor(R.color.bhulku_surface));
        retry.setMinHeight(dp(48));
        LinearLayout.LayoutParams retryLayout = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        retryLayout.topMargin = dp(20);
        content.addView(retry, retryLayout);
        retry.setOnClickListener(button -> {
            if (isFinishing() || isDestroyed() || failurePanel != scroll) return;
            root.removeView(scroll);
            failurePanel = null;
            disposeWebView();
            openPortal(); // Recreate the fixed asset URL; no previous route or network.
        });
        scroll.addView(content);
        failurePanel = scroll;
        root.addView(scroll, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void disposeWebView() {
        final WebView view = webView;
        webView = null;
        pendingBack = false;
        if (view != null) {
            root.removeView(view);
            view.stopLoading();
            view.destroy();
        }
    }

    private void handleAppBack() {
        if (pendingBack || isFinishing() || isDestroyed()) return;
        if (failurePanel != null) {
            finish();
            return;
        }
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
                    // Ignore a result from a renderer that has been replaced.
                    if (view != webView || failurePanel != null) return;
                    pendingBack = false;
                    if (!isFinishing() && !isDestroyed() && !"true".equals(result)) finish();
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
        disposeWebView();
        super.onDestroy();
    }
}
