package com.anandvan.schooldemo;

import android.Manifest;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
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
            // Ensures WebViewAssetLoader worked in the actual WebView, including
            // the bundled HTTPS font request with network loads blocked.
            awaitTrue(scenario, "Array.from(document.fonts).some(x=>"
                    + "x.family.includes('Anandvan Gujarati') && x.status === 'loaded')");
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
            // Both framework back callbacks invoke the same handler. Calling the
            // legacy method directly checks that native-to-JS bridge contract
            // without depending on emulator navigation gesture settings.
            scenario.onActivity(MainActivity::onBackPressed);
            awaitTrue(scenario, CHOOSER);
            assertEquals("false", evaluate(scenario, "window.AnandvanAndroidBack()"));

            // Rotation/process recreation must not restore a previous role URL.
            selectParent(scenario);
            scenario.recreate();
            awaitTrue(scenario, CHOOSER);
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
                        new Request(APP_URL, "GET", true)));
                assertApproved(client.shouldInterceptRequest(webView, new Request(
                        "https://appassets.androidplatform.net/assets/fonts/NotoSansGujarati.ttf",
                        "GET", false)));
            });
            assertEquals("true", evaluate(scenario, CHOOSER));
        }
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
        assertTrue("WebView script timed out", completed.await(8, TimeUnit.SECONDS));
        return result.get();
    }

    private static void assertDenied(WebViewClient client, WebView view, WebResourceRequest request) {
        WebResourceResponse response = client.shouldInterceptRequest(view, request);
        assertNotNull("Request must not fall through: " + request.getUrl(), response);
        assertEquals(request.getUrl().toString(), 403, response.getStatusCode());
        closeResponse(response);
    }

    private static void assertApproved(WebResourceResponse response) {
        assertNotNull(response);
        assertEquals(200, response.getStatusCode());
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
