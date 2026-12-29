package com.pinehold.rangers;
import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.widget.FrameLayout;
@SuppressWarnings("deprecation")
public final class MainActivity extends Activity {
    private WebView game;
    private float[] cut = new float[4];
    private void safeArea() {
        if (game == null) return;
        String[] sides = {"left", "top", "right", "bottom"};
        StringBuilder js = new StringBuilder("(function(s){");
        for (int i = 0; i < 4; i++) js.append("s.setProperty('--cut-").append(sides[i]).append("','").append(Math.round(cut[i])).append("px');");
        game.evaluateJavascript(js + "})(document.documentElement.style)", null);
    }
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        immersive();
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff172534);
        // Draw the forest behind the camera cutout. The page keeps its controls clear of it.
        if (Build.VERSION.SDK_INT >= 28) {
            try {
                WindowManager.LayoutParams window = getWindow().getAttributes();
                WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(window, 1);
                getWindow().setAttributes(window);
            } catch (ReflectiveOperationException ignored) { }
            root.setOnApplyWindowInsetsListener((v, w) -> {
                DisplayCutout cutout = w.getDisplayCutout();
                float d = getResources().getDisplayMetrics().density;
                cut = cutout == null ? new float[4] : new float[]{cutout.getSafeInsetLeft() / d,
                        cutout.getSafeInsetTop() / d, cutout.getSafeInsetRight() / d, cutout.getSafeInsetBottom() / d};
                safeArea();
                return w;
            });
        }
        game = new WebView(this);
        game.setBackgroundColor(0xff172534);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        WebSettings web = game.getSettings();
        web.setJavaScriptEnabled(true);
        web.setDomStorageEnabled(true);
        web.setAllowFileAccess(false);
        web.setAllowContentAccess(false);
        web.setBlockNetworkLoads(true);
        web.setSupportZoom(false);
        web.setTextZoom(100);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) { safeArea(); }
        });
        root.addView(game, new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        // WebView exposes the APK asset directory even with device file access disabled.
        // Loading it directly avoids copying the self-contained build into a Java String.
        game.loadUrl("file:///android_asset/Pinehold.html");
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if(focus) immersive();
    }
    @Override public void onPause() {
        if (game != null) {
            game.evaluateJavascript("window.PineholdPause && window.PineholdPause()", null);
            game.onPause();
        }
        super.onPause();
    }
    @Override public void onResume() {
        super.onResume();
        if(game!=null)game.onResume();
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("!window.PineholdBack || window.PineholdBack()", exit -> {
            if ("true".equals(exit)) moveTaskToBack(true);
        });
    }
    @Override public void onDestroy() {
        if(game!=null){game.destroy();game=null;}
        super.onDestroy();
    }
}
