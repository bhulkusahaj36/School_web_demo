package in.bhulku.app;

import android.Manifest;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.Button;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

/** Device/emulator smoke tests. No real network calls or real school data. */
@RunWith(AndroidJUnit4.class)
public class PortalSmokeTest {
    private static final String APP_URL =
            "https://appassets.androidplatform.net/assets/index.html";
    private static final String PROFILE_CSS_URL =
            "https://appassets.androidplatform.net/assets/profile.css";
    private static final String ART_DIRECTORY =
            "https://appassets.androidplatform.net/assets/art/";
    private static final String[] ART_FILENAMES = {
            "school-welcome.webp", "campus-roles.webp", "campus-scenes.webp"
    };
    private static final String CHOOSER =
            "!!document.querySelector('#android-welcome')"
                    + " && location.hash === '#/app-welcome'"
                    + " && document.body.dataset.role === 'chooser'";
    private static final String NO_VISITOR =
            "!document.querySelector('[data-act=setRole][data-role=visitor],"
                    + "a[href=\"#/visitor\"],a[href=\"#/enquiry\"],a[href=\"#/teachers\"]')";

    @Test
    public void chooseRoleRejectVisitorAndReturnWithBack() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            awaitTrue(scenario, CHOOSER);
            // Verify the required local sheet is present, parsed and applied,
            // not merely a successful request or an unstyled chooser.
            awaitTrue(scenario, "Array.from(document.styleSheets).some(s=>"
                    + "s.href==='" + PROFILE_CSS_URL + "' && s.cssRules.length>0)"
                    + " && getComputedStyle(document.documentElement)"
                    + ".getPropertyValue('--font-ui').includes('Anandvan Gujarati')");
            // Ensures WebViewAssetLoader worked in the actual WebView, including
            // the bundled HTTPS font request with network loads blocked.
            awaitTrue(scenario, "Array.from(document.fonts).some(x=>"
                    + "x.family.includes('Anandvan Gujarati') && x.status === 'loaded')");
            // Decode both new bundled atlases through the real WebView; no
            // external requests or reliance on a particular CSS tile layout.
            evaluate(scenario, "window.__smokeAtlasImages = "
                    + "['art/campus-roles.webp','art/campus-scenes.webp'].map(src=>{"
                    + "const image = new Image();image.src=src;return image;})");
            awaitTrue(scenario, "window.__smokeAtlasImages.every(image=>"
                    + "image.complete && image.naturalWidth>0 && image.naturalHeight>0)");
            evaluate(scenario, "delete window.__smokeAtlasImages");
            assertEquals("\"clerk,parent,principal,student,teacher,trustee\"", evaluate(scenario,
                    "Array.from(document.querySelectorAll('#android-welcome [data-act=setRole]'))"
                            + ".map(x=>x.dataset.role).sort().join(',')"));
            assertEquals("true", evaluate(scenario, NO_VISITOR));

            selectParent(scenario);
            assertEquals("true", evaluate(scenario, NO_VISITOR));

            // Same-document hash navigation bypasses Android's URL interceptor;
            // the app profile must reject public/member-mismatched routes itself.
            evaluate(scenario, "location.hash = '#/visitor'");
            awaitTrue(scenario, CHOOSER);
            assertEquals("true", evaluate(scenario, NO_VISITOR));

            selectParent(scenario);
            evaluate(scenario, "location.hash = '#/teacher'");
            awaitTrue(scenario, CHOOSER);

            selectParent(scenario);
            // Dispatch through AndroidX as real system Back events do, without
            // depending on emulator navigation gesture settings.
            scenario.onActivity(activity -> activity.getOnBackPressedDispatcher().onBackPressed());
            awaitTrue(scenario, CHOOSER);
            assertEquals("false", evaluate(scenario, "window.AnandvanAndroidBack()"));

            // Recreation (for example after a system restart of the app) must not restore a previous role URL.
            selectParent(scenario);
            scenario.recreate();
            awaitTrue(scenario, CHOOSER);

            // The new school chooser must reset roles and load a distinct local
            // demo store. Use a disposable synthetic metadata marker rather than
            // altering a child, attendance or payment record.
            assertEquals("\"anandvan,riverbend,sunrise\"", evaluate(scenario,
                    "Array.from(document.querySelectorAll('#android-welcome .app-campus-choice'))"
                            + ".map(x=>x.dataset.school).sort().join(',')"));
            selectSchool(scenario, "anandvan");
            String probe = UUID.randomUUID().toString();
            evaluate(scenario, "S.meta.__nativeIsolationProbe='" + probe + "';save()");
            selectParent(scenario);
            // Reject a forged school action while a member view is active.
            evaluate(scenario, "ACT.appSchoolSelect({dataset:{school:'riverbend'}})");
            awaitTrue(scenario, "document.body.dataset.role==='parent' && location.hash==='#/parent'"
                    + " && !!document.querySelector('#hdr .app-campus-context[data-school=anandvan]')");
            scenario.onActivity(activity -> activity.getOnBackPressedDispatcher().onBackPressed());
            awaitTrue(scenario, CHOOSER);
            selectSchool(scenario, "riverbend");
            assertEquals("true", evaluate(scenario,
                    "S.meta.__nativeIsolationProbe !== '" + probe + "'"));
            assertEquals("true", evaluate(scenario, NO_VISITOR));
            selectParent(scenario);
            scenario.onActivity(activity -> activity.getOnBackPressedDispatcher().onBackPressed());
            awaitTrue(scenario, CHOOSER);
            selectSchool(scenario, "anandvan");
            assertEquals("true", evaluate(scenario,
                    "S.meta.__nativeIsolationProbe === '" + probe + "'"));
            evaluate(scenario, "delete S.meta.__nativeIsolationProbe;save()");
        }
    }

    @Test
    @SuppressWarnings("deprecation")
    public void nativeChromeUsesWhiteSurfaceAndSafeInsets() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            awaitTrue(scenario, CHOOSER);
            scenario.onActivity(activity -> {
                View root = (View) requireWebView(activity).getParent();
                assertTrue(root.getBackground() instanceof ColorDrawable);
                assertEquals(Color.WHITE, ((ColorDrawable) root.getBackground()).getColor());
                assertEquals(Color.rgb(34, 93, 96), activity.getColor(R.color.bhulku_primary));

                Window window = activity.getWindow();
                if (Build.VERSION.SDK_INT >= 30) {
                    WindowInsetsController controller = window.getInsetsController();
                    assertNotNull(controller);
                    int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    assertEquals(light, controller.getSystemBarsAppearance() & light);
                    WindowInsets applied = root.getRootWindowInsets();
                    assertNotNull(applied);
                    android.graphics.Insets safe = applied.getInsets(WindowInsets.Type.systemBars()
                            | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    assertEquals(safe.left, root.getPaddingLeft());
                    assertEquals(safe.top, root.getPaddingTop());
                    assertEquals(safe.right, root.getPaddingRight());
                    assertEquals(safe.bottom, root.getPaddingBottom());
                } else {
                    assertEquals(Color.WHITE, window.getStatusBarColor());
                    assertEquals(Color.WHITE, window.getNavigationBarColor());
                    int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                            | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    assertEquals(light, window.getDecorView().getSystemUiVisibility() & light);
                    assertEquals(0, root.getPaddingTop());
                    assertEquals(0, root.getPaddingBottom());
                }
            });
            selectParent(scenario);
            scenario.onActivity(activity -> activity.getOnBackPressedDispatcher().onBackPressed());
            awaitTrue(scenario, CHOOSER);
        }
    }

    @Test
    public void turningThePhoneKeepsThePageAndUnsavedTyping() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            awaitTrue(scenario, CHOOSER);
            evaluate(scenario, "document.querySelector('#android-welcome [data-role=teacher]').click()");
            awaitTrue(scenario, "document.body.dataset.role === 'teacher'");
            evaluate(scenario, "location.hash = '#/teacher/homework'");
            awaitTrue(scenario, "!!document.querySelector('#main form [name=title]')");
            evaluate(scenario, "document.querySelector('#main form [name=title]').value = 'Half typed'");
            String typed = " && location.hash === '#/teacher/homework'"
                    + " && document.querySelector('#main form [name=title]').value === 'Half typed'";
            scenario.onActivity(activity ->
                    activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
            awaitTrue(scenario, "innerWidth > innerHeight" + typed);
            scenario.onActivity(activity ->
                    activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            awaitTrue(scenario, "innerHeight > innerWidth" + typed);
        }
    }

    @Test
    public void permissionlessShellRejectsExternalAndNonApprovedRequests() throws Exception {
        @SuppressWarnings("deprecation")
        PackageInfo info = InstrumentationRegistry.getInstrumentation().getTargetContext()
                .getPackageManager().getPackageInfo(
                        InstrumentationRegistry.getInstrumentation().getTargetContext().getPackageName(),
                        PackageManager.GET_PERMISSIONS);
        assertFalse("App unexpectedly requests Internet permission",
                info.requestedPermissions != null
                        && Arrays.asList(info.requestedPermissions).contains(Manifest.permission.INTERNET));

        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            awaitTrue(scenario, CHOOSER);
            scenario.onActivity(activity -> {
                WebView webView = requireWebView(activity);
                assertFalse(webView.getSettings().getAllowFileAccess());
                assertFalse(webView.getSettings().getAllowContentAccess());
                assertTrue(webView.getSettings().getBlockNetworkLoads());

                WebViewClient client = webView.getWebViewClient();
                for (String url : new String[]{
                        "https://example.invalid/assets/index.html",
                        "https://appassets.androidplatform.net.example.invalid/assets/index.html",
                        "https://appassets.androidplatform.net@example.invalid/assets/index.html",
                        "https://appassets.androidplatform.net:443/assets/index.html",
                        "http://appassets.androidplatform.net/assets/index.html",
                        APP_URL + "?unexpected=1",
                        "https://appassets.androidplatform.net/assets/unknown.html",
                        "https://appassets.androidplatform.net/assets/../index.html",
                        "file:///android_asset/index.html",
                        "content://example.invalid/index.html"
                }) {
                    // These requests are deliberately passed directly into the
                    // client's policy methods, never loaded into the browser.
                    WebResourceRequest request = new Request(url, "GET", true);
                    assertTrue(url, client.shouldOverrideUrlLoading(webView, request));
                    assertDenied(client, webView, request);
                }

                assertDenied(client, webView, new Request(APP_URL, "POST", true));
                assertFalse(client.shouldOverrideUrlLoading(webView,
                        new Request(APP_URL + "#/app-welcome", "GET", true)));
                assertApproved(client.shouldInterceptRequest(webView,
                        new Request(APP_URL, "GET", true)), "text/html");
                assertApproved(client.shouldInterceptRequest(webView, new Request(
                        "https://appassets.androidplatform.net/assets/fonts/NotoSansGujarati.woff2",
                        "GET", false)), "font/woff2");
                WebResourceResponse stylesheet = client.shouldInterceptRequest(webView,
                        new Request(PROFILE_CSS_URL, "GET", false));
                assertNotNull(stylesheet);
                assertEquals("UTF-8", stylesheet.getEncoding());
                assertApproved(stylesheet, "text/css");
                WebResourceRequest cssNavigation = new Request(PROFILE_CSS_URL, "GET", true);
                assertTrue(client.shouldOverrideUrlLoading(webView, cssNavigation));
                assertDenied(client, webView, cssNavigation);
                assertDenied(client, webView, new Request(PROFILE_CSS_URL, "POST", false));
                for (String url : new String[]{
                        PROFILE_CSS_URL + "?unexpected=1",
                        "https://appassets.androidplatform.net/assets/unknown.css",
                        "https://appassets.androidplatform.net/assets/profile%2ecss",
                        "https://appassets.androidplatform.net/assets/../assets/profile.css",
                        "https://appassets.androidplatform.net/assets/%2e%2e/assets/profile.css",
                        "https://example.invalid/assets/profile.css",
                        PROFILE_CSS_URL.replace("androidplatform.net", "androidplatform.net:443"),
                        PROFILE_CSS_URL.replace("androidplatform.net", "androidplatform.net.example.invalid"),
                        PROFILE_CSS_URL.replace("https:", "http:")
                }) {
                    assertDenied(client, webView, new Request(url, "GET", false));
                }
                for (String filename : ART_FILENAMES) {
                    String artUrl = ART_DIRECTORY + filename;
                    assertApproved(client.shouldInterceptRequest(webView,
                            new Request(artUrl, "GET", false)), "image/webp");
                    // Bundled artwork remains a subresource, not a navigable page.
                    WebResourceRequest artNavigation = new Request(artUrl, "GET", true);
                    assertTrue(client.shouldOverrideUrlLoading(webView, artNavigation));
                    assertDenied(client, webView, artNavigation);
                    assertDenied(client, webView, new Request(artUrl, "POST", false));

                    for (String url : new String[]{
                            "https://example.invalid/assets/art/" + filename,
                            artUrl.replace("androidplatform.net", "androidplatform.net.example.invalid"),
                            artUrl.replace("androidplatform.net", "androidplatform.net:443"),
                            ART_DIRECTORY + "../art/" + filename,
                            ART_DIRECTORY + "%2e%2e/art/" + filename,
                            artUrl + "?unexpected=1"
                    }) {
                        // Direct policy invocation, never a browser load.
                        assertDenied(client, webView, new Request(url, "GET", false));
                    }
                }
                assertDenied(client, webView, new Request(
                        ART_DIRECTORY + "unknown.webp", "GET", false));

                // The original TTF remains a source asset only; it is no longer
                // packaged or accessible to the app.
                assertDenied(client, webView, new Request(
                        "https://appassets.androidplatform.net/assets/fonts/NotoSansGujarati.ttf",
                        "GET", false));
            });
            assertEquals("true", evaluate(scenario, CHOOSER));
        }
    }

    @Test
    public void nativeLocalAssetFailureCanRetryWithoutRestoringRole() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            awaitTrue(scenario, CHOOSER);
            for (String requiredUrl : new String[]{ APP_URL, PROFILE_CSS_URL }) {
                selectParent(scenario);
                scenario.onActivity(activity -> {
                    WebView view = requireWebView(activity);
                    WebResourceResponse missing = new WebResourceResponse(
                            "text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(),
                            new java.io.ByteArrayInputStream(new byte[0]));
                    // Only the exact required page and stylesheet cause portal
                    // recovery. An unapproved query must not trigger that UI.
                    view.getWebViewClient().onReceivedHttpError(
                            view, new Request(PROFILE_CSS_URL + "?unexpected=1", "GET", false), missing);
                    assertEquals(View.VISIBLE, view.getVisibility());
                    view.getWebViewClient().onReceivedHttpError(
                            view, new Request(requiredUrl, "GET", APP_URL.equals(requiredUrl)), missing);
                    View retry = activity.findViewById(R.id.portal_retry);
                    assertNotNull("Expected native retry button for " + requiredUrl, retry);
                    assertEquals(View.GONE, view.getVisibility());
                    assertTrue("Retry must be visible", retry.isShown());
                    Button retryButton = (Button) retry;
                    assertEquals(Color.WHITE, retryButton.getCurrentTextColor());
                    assertNotNull(retryButton.getBackgroundTintList());
                    assertEquals(Color.rgb(34, 93, 96), retryButton.getBackgroundTintList().getDefaultColor());
                    assertTrue("Retry must be actionable", retry.performClick());
                    closeResponse(missing);
                    assertTrue("Retry must use a new WebView", requireWebView(activity) != view);
                });
                awaitTrue(scenario, CHOOSER);
            }
        }
    }

    private static void selectSchool(ActivityScenario<MainActivity> scenario, String school)
            throws Exception {
        String choice = "#android-welcome .app-campus-choice[data-school=" + school + "]";
        // A campus switch may navigate/reload before a script-result callback.
        // Dispatch the click without requiring that obsolete document's result.
        scenario.onActivity(activity -> requireWebView(activity).evaluateJavascript(
                "document.querySelector('" + choice + "').click()", null));
        awaitTrue(scenario, CHOOSER
                + " && !!document.querySelector('" + choice + "[aria-pressed=true]')"
                + " && !!document.querySelector('#hdr .app-campus-context[data-school=" + school + "]')"
                + " && SES.role==='visitor'"
                + " && location.origin==='https://appassets.androidplatform.net'");
    }

    private static void selectParent(ActivityScenario<MainActivity> scenario) throws Exception {
        evaluate(scenario, "document.querySelector('#android-welcome [data-role=parent]').click()");
        awaitTrue(scenario, "document.body.dataset.role === 'parent' && location.hash === '#/parent'");
    }

    private static void awaitTrue(ActivityScenario<MainActivity> scenario, String expression)
            throws Exception {
        long deadline = SystemClock.elapsedRealtime() + 20000;
        String result;
        do {
            result = evaluate(scenario, "(" + expression + ")");
            if ("true".equals(result)) return;
            SystemClock.sleep(100);
        } while (SystemClock.elapsedRealtime() < deadline);
        assertEquals("Timed out waiting for " + expression, "true", result);
    }

    private static String evaluate(ActivityScenario<MainActivity> scenario, String expression)
            throws InterruptedException {
        CountDownLatch completed = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        scenario.onActivity(activity -> requireWebView(activity).evaluateJavascript(expression,
                value -> {
                    result.set(value);
                    completed.countDown();
                }));
        assertTrue("WebView script timed out", completed.await(20, TimeUnit.SECONDS));
        return result.get();
    }

    private static void assertDenied(WebViewClient client, WebView view, WebResourceRequest request) {
        WebResourceResponse response = client.shouldInterceptRequest(view, request);
        assertNotNull("Request must not fall through: " + request.getUrl(), response);
        assertEquals(request.getUrl().toString(), 403, response.getStatusCode());
        closeResponse(response);
    }

    private static void assertApproved(WebResourceResponse response, String mimeType) {
        assertNotNull(response);
        assertEquals(200, response.getStatusCode());
        assertEquals(mimeType, response.getMimeType());
        assertNotNull("Bundled asset missing", response.getData());
        closeResponse(response);
    }

    private static void closeResponse(WebResourceResponse response) {
        if (response.getData() != null) {
            try {
                response.getData().close();
            } catch (IOException ex) {
                throw new AssertionError("Failed to close test response", ex);
            }
        }
    }

    private static WebView requireWebView(MainActivity activity) {
        WebView found = findWebView(activity.findViewById(android.R.id.content));
        assertNotNull("Expected the offline WebView", found);
        return found;
    }

    private static WebView findWebView(View view) {
        if (view instanceof WebView) return (WebView) view;
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) {
                WebView found = findWebView(group.getChildAt(i));
                if (found != null) return found;
            }
        }
        return null;
    }

    private static final class Request implements WebResourceRequest {
        private final Uri uri;
        private final String method;
        private final boolean mainFrame;

        Request(String url, String method, boolean mainFrame) {
            uri = Uri.parse(url);
            this.method = method;
            this.mainFrame = mainFrame;
        }

        @Override public Uri getUrl() { return uri; }
        @Override public boolean isForMainFrame() { return mainFrame; }
        @Override public boolean isRedirect() { return false; }
        @Override public boolean hasGesture() { return false; }
        @Override public String getMethod() { return method; }
        @Override public Map<String, String> getRequestHeaders() { return Collections.emptyMap(); }
    }
}
