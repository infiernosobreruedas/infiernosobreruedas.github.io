package cl.canalretro.tv;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

/** Canal Retro a pantalla completa, manejado con el control remoto. */
public class MainActivity extends Activity {
    static final String SITIO = "infiernosobreruedas.github.io";
    private FrameLayout caja;
    private View flecha;
    private WebView web;
    private TextView aviso;
    private boolean listo, falla;
    private boolean largo;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        caja = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFF2A1626);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setUseWideViewPort(true);
        web.getSettings().setAllowFileAccess(false);
        web.addJavascriptInterface(new Puente(), "CANAL");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !("https".equals(r.getUrl().getScheme()) && SITIO.equals(r.getUrl().getHost()));
            }
            @Override public void onPageFinished(WebView v, String u) { if (!falla) { listo = true; aviso.setVisibility(View.GONE); v.requestFocus(); } }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                falla = true;
                aviso.setText("No hay conexión a internet.\n\nRevisa el wifi de la TV y pulsa OK para reintentar.");
                aviso.setVisibility(View.VISIBLE);
            }
        });
        aviso = new TextView(this);
        aviso.setTextColor(Color.WHITE);
        aviso.setBackgroundColor(0xFF2A1626);
        aviso.setTextSize(24);
        aviso.setGravity(Gravity.CENTER);
        caja.addView(web, new FrameLayout.LayoutParams(-1, -1));
        caja.addView(aviso, new FrameLayout.LayoutParams(-1, -1));
        flecha = new View(this);
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(0xCCF2C14E);
        int d = (int) (getResources().getDisplayMetrics().density * 18);
        g.setStroke(d / 7, 0xFF2A1626);
        flecha.setBackground(g);
        flecha.setVisibility(View.GONE);
        caja.addView(flecha, new FrameLayout.LayoutParams(d, d));
        setContentView(caja);
        carga();
    }

    private void carga() {
        falla = false;
        listo = false;
        aviso.setText("Cargando Canal Retro…");
        aviso.setVisibility(View.VISIBLE);
        web.loadUrl("https://" + SITIO + "/canal-retro/?app=1");
    }

    private final class Puente {
        @JavascriptInterface public int version() { return 2; }
    }

    private void js(String c) { web.evaluateJavascript(c, null); }

    // ---- puntero: se activa manteniendo OK, para pulsar botones de YouTube como "Omitir"
    private final Runnable escondePuntero = new Runnable() { @Override public void run() { puntero(false); } };
    private void puntero(boolean si) {
        if (si && flecha.getVisibility() != View.VISIBLE) { flecha.setX(caja.getWidth() / 2f); flecha.setY(caja.getHeight() / 2f); }
        flecha.setVisibility(si ? View.VISIBLE : View.GONE);
        flecha.removeCallbacks(escondePuntero);
        if (si) flecha.postDelayed(escondePuntero, 12000);
    }

    private void muevePuntero(int k, int rep) {
        float p = caja.getWidth() / 1920f * Math.min(70, 24 + rep * 5), x = flecha.getX(), y = flecha.getY();
        if (k == KeyEvent.KEYCODE_DPAD_LEFT) x -= p;
        if (k == KeyEvent.KEYCODE_DPAD_RIGHT) x += p;
        if (k == KeyEvent.KEYCODE_DPAD_UP) y -= p;
        if (k == KeyEvent.KEYCODE_DPAD_DOWN) y += p;
        flecha.setX(Math.max(0, Math.min(caja.getWidth() - flecha.getWidth(), x)));
        flecha.setY(Math.max(0, Math.min(caja.getHeight() - flecha.getHeight(), y)));
        puntero(true);
    }

    private void toca() {
        final float x = flecha.getX() + flecha.getWidth() / 2f, y = flecha.getY() + flecha.getHeight() / 2f;
        final long t = SystemClock.uptimeMillis();
        evento(t, t, MotionEvent.ACTION_DOWN, x, y);
        web.postDelayed(new Runnable() { @Override public void run() { evento(t, SystemClock.uptimeMillis(), MotionEvent.ACTION_UP, x, y); } }, 60);
        puntero(true);
    }

    private void evento(long t0, long t, int a, float x, float y) {
        MotionEvent m = MotionEvent.obtain(t0, t, a, x, y, 0);
        m.setSource(InputDevice.SOURCE_TOUCHSCREEN);
        web.dispatchTouchEvent(m);
        m.recycle();
    }

    private static String tecla(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_DPAD_UP: return "ArrowUp";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "ArrowDown";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "ArrowLeft";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "ArrowRight";
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: return "Enter";
            case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PAUSE: case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "MediaPlayPause";
            case KeyEvent.KEYCODE_MEDIA_NEXT: return "MediaTrackNext";
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS: return "MediaTrackPrevious";
            case KeyEvent.KEYCODE_CHANNEL_UP: return "ChannelUp";
            case KeyEvent.KEYCODE_CHANNEL_DOWN: return "ChannelDown";
            default: return null;
        }
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode(), rep = e.getRepeatCount();
        boolean baja = e.getAction() == KeyEvent.ACTION_DOWN, hay = flecha.getVisibility() == View.VISIBLE;
        if (k == KeyEvent.KEYCODE_BACK) {
            if (baja) return true;
            if (hay) puntero(false);
            else if (!listo) finish();
            else web.evaluateJavascript("!!(window.canalAtras&&canalAtras())", new ValueCallback<String>() {
                @Override public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
            });
            return true;
        }
        String t = tecla(k);
        if (t == null) return super.dispatchKeyEvent(e);
        if (falla) { if (!baja && t.equals("Enter")) carga(); return true; }
        if (!listo) return true;
        if (t.equals("Enter")) {
            if (baja && rep == 0) largo = false;
            else if (baja && !largo && (e.isLongPress() || e.getEventTime() - e.getDownTime() > 450)) { largo = true; puntero(!hay); }
            else if (!baja && !largo) { if (hay) toca(); else js("window.canalTecla&&canalTecla('Enter')"); }
        } else if (baja) {
            if (hay && t.startsWith("Arrow")) muevePuntero(k, rep);
            else if (rep == 0) js("window.canalTecla&&canalTecla('" + t + "')");
        }
        return true;
    }

    @Override protected void onPause() { js("window.canalPausa&&canalPausa()"); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { flecha.removeCallbacks(escondePuntero); caja.removeAllViews(); web.destroy(); super.onDestroy(); }
}
