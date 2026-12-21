package com.greathunt.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class HuntActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String INDEX = "https://" + HOST + "/index.html";
    private WebView game;
    private FrameLayout root;
    private TextView curtain;
    private boolean ready;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.midnight));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.displayCutout());
                v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        curtain = new TextView(this);
        curtain.setTextSize(20);
        curtain.setGravity(Gravity.CENTER);
        curtain.setTextColor(Color.rgb(252, 218, 150));
        curtain.setBackgroundColor(getColor(R.color.midnight));
        curtain.setCompoundDrawablesWithIntrinsicBounds(0, R.drawable.compass, 0, 0);
        root.addView(curtain);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::goBack);
        }
        startGame();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void startGame() {
        ready = false;
        curtain.setText(R.string.loading);
        curtain.setVisibility(View.VISIBLE);
        curtain.setOnClickListener(null);
        game = new WebView(this);
        game.setBackgroundColor(getColor(R.color.midnight));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        game.setOnLongClickListener(view -> true);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return !INDEX.equals(request.getUrl().toString());
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
                Uri url = request.getUrl();
                String path = url.getPath();
                if ("https".equals(url.getScheme()) && HOST.equals(url.getAuthority())
                        && path != null && path.matches("/(?:art/(?:(?:myth|voyage|cast|kit|reels|fields)/)?|styles/)?[A-Za-z0-9_-]+\\.(?:html|css|js|ttf|jpg|png)")) {
                    String mime;
                    switch (path.substring(path.lastIndexOf('.') + 1)) {
                        case "css": mime = "text/css"; break;
                        case "js": mime = "application/javascript"; break;
                        case "ttf": mime = "font/ttf"; break;
                        case "jpg": mime = "image/jpeg"; break;
                        case "png": mime = "image/png"; break;
                        default: mime = "text/html";
                    }
                    try {
                        return new WebResourceResponse(mime, mime.startsWith("text") || mime.endsWith("javascript") ? "UTF-8" : null,
                                getAssets().open(path.substring(1)));
                    } catch (IOException ignored) { /* Return a local 404 below. */ }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }

            @Override public void onPageFinished(WebView v, String url) {
                if (game != v || !INDEX.equals(url)) return;
                v.evaluateJavascript("typeof huntBack === 'function' && !!document.querySelector('#app button')", result -> {
                    if (game != v) return;
                    if ("true".equals(result)) {
                        ready = true;
                        curtain.setVisibility(View.GONE);
                    } else failed();
                });
            }

            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail details) {
                if (v == game) failed();
                return true;
            }
        });
        root.addView(game, 0);
        game.loadUrl(INDEX);
    }

    private void failed() {
        releaseGame();
        curtain.setVisibility(View.VISIBLE);
        curtain.setText(getString(R.string.error) + "\n\n" + getString(R.string.retry));
        curtain.setOnClickListener(v -> startGame());
    }

    private void releaseGame() {
        ready = false;
        if (game != null) {
            root.removeView(game);
            game.destroy();
            game = null;
        }
    }

    private void goBack() {
        if (!ready) {
            finish();
            return;
        }
        game.evaluateJavascript("huntBack()", handled -> {
            if ("false".equals(handled)) moveTaskToBack(true);
        });
    }

    @Override public void onBackPressed() { goBack(); }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (!focused) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                    View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
        }
    }

    @Override protected void onPause() {
        if (game != null) {
            if (ready) game.evaluateJavascript("huntPause()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) {
            game.onResume();
            if (ready) game.evaluateJavascript("huntResume()", null);
        }
    }

    @Override protected void onDestroy() {
        releaseGame();
        super.onDestroy();
    }
}
