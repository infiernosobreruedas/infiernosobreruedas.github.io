package cl.bronces.tv;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.UiModeManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.hardware.input.InputManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.util.Locale;

/** Abre el juego a pantalla completa, en el celular o en la TV, y le pasa los botones del control remoto y del joystick. */
public class MainActivity extends Activity implements InputManager.InputDeviceListener {
    static final String SITIO = "infiernosobreruedas.github.io", URL = "https://" + SITIO + "/los-bronces/";
    private FrameLayout caja;
    private WebView web;
    private TextView aviso;
    private boolean listo, falla, tele;
    private final float[] ejes = new float[4], botones = new float[17], hat = new float[4];
    private int joy = -1;
    private String ultimo = "";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        UiModeManager um = (UiModeManager) getSystemService(UI_MODE_SERVICE);
        tele = um != null && um.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION || getPackageManager().hasSystemFeature("android.software.leanback");
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        caja = new FrameLayout(this);
        caja.setBackgroundColor(Color.BLACK);
        aviso = new TextView(this);
        aviso.setTextColor(Color.WHITE);
        aviso.setTextSize(24);
        aviso.setGravity(Gravity.CENTER);
        aviso.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { if (falla) carga(); } });
        setContentView(caja);
        crea();
        ((InputManager) getSystemService(INPUT_SERVICE)).registerInputDeviceListener(this, null);
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void crea() {
        caja.removeAllViews();
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Puente(), "TV");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                return !("https".equals(u.getScheme()) && SITIO.equals(u.getHost()));
            }
            @Override public void onPageFinished(WebView v, String u) {
                if (falla) return;
                listo = true;
                ultimo = "";
                aviso.setVisibility(View.GONE);
                v.requestFocus();
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) error();
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                caja.removeView(v);
                v.destroy();
                crea();
                return true;
            }
        });
        caja.addView(web, new FrameLayout.LayoutParams(-1, -1));
        caja.addView(aviso, new FrameLayout.LayoutParams(-1, -1));
        carga();
    }

    private void carga() {
        falla = false;
        listo = false;
        aviso.setText("Cargando Misión: Los Bronces…");
        aviso.setVisibility(View.VISIBLE);
        aviso.setBackgroundColor(Color.BLACK);
        web.loadUrl(URL + (tele ? "?tv=1" : "?app=1"));
    }

    private void error() {
        falla = true;
        listo = false;
        aviso.setText(tele ? "No hay conexión a internet.\n\nRevisa el wifi de la TV y aprieta OK para intentar de nuevo." : "No hay conexión a internet.\n\nRevisa el wifi o los datos y toca la pantalla para intentar de nuevo.");
        aviso.setVisibility(View.VISIBLE);
    }

    private final class Puente {
        @JavascriptInterface public boolean tele() { return tele; }
        @JavascriptInterface public void salir() { runOnUiThread(new Runnable() { @Override public void run() { finish(); } }); }
    }

    private void js(String c) { if (web != null) web.evaluateJavascript(c, null); }

    // ---- control remoto
    private static String tecla(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_DPAD_UP: return "ArrowUp";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "ArrowDown";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "ArrowLeft";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "ArrowRight";
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: return "Enter";
            case KeyEvent.KEYCODE_BACK: case KeyEvent.KEYCODE_ESCAPE: return "Escape";
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PAUSE: return "MediaPlayPause";
            case KeyEvent.KEYCODE_MENU: case KeyEvent.KEYCODE_INFO: return "KeyC";
            default: return k >= KeyEvent.KEYCODE_1 && k <= KeyEvent.KEYCODE_5 ? "Digit" + (k - KeyEvent.KEYCODE_0) : null;
        }
    }

    private static int boton(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_BUTTON_A: return 0;
            case KeyEvent.KEYCODE_BUTTON_B: return 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 5;
            case KeyEvent.KEYCODE_BUTTON_L2: return 6;
            case KeyEvent.KEYCODE_BUTTON_R2: return 7;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 8;
            case KeyEvent.KEYCODE_BUTTON_START: return 9;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10;
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
            default: return -1;
        }
    }

    private static boolean esJoystick(InputDevice d) {
        return d != null && d.getMotionRange(MotionEvent.AXIS_X, InputDevice.SOURCE_JOYSTICK) != null;
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        boolean baja = e.getAction() == KeyEvent.ACTION_DOWN;
        if (!listo) {
            if (k == KeyEvent.KEYCODE_BACK) { if (!baja) finish(); return true; }
            String t = tecla(k);
            if (falla && !baja && ("Enter".equals(t) || boton(k) == 0)) { carga(); return true; }
            return t != null || boton(k) >= 0 || super.dispatchKeyEvent(e);
        }
        int n = boton(k);
        if (n < 0 && esJoystick(e.getDevice())) {
            if (k == KeyEvent.KEYCODE_DPAD_UP) n = 12;
            else if (k == KeyEvent.KEYCODE_DPAD_DOWN) n = 13;
            else if (k == KeyEvent.KEYCODE_DPAD_LEFT) n = 14;
            else if (k == KeyEvent.KEYCODE_DPAD_RIGHT) n = 15;
        }
        if (n >= 0) { joy = e.getDeviceId(); botones[n] = baja ? 1 : 0; manda(); return true; }
        String t = tecla(k);
        if (t == null) return super.dispatchKeyEvent(e);
        js("window.tvTecla&&tvTecla('" + t + "'," + baja + "," + (e.getRepeatCount() > 0) + ")");
        return true;
    }

    // ---- joystick
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if ((e.getSource() & InputDevice.SOURCE_JOYSTICK) != InputDevice.SOURCE_JOYSTICK || e.getAction() != MotionEvent.ACTION_MOVE) return super.dispatchGenericMotionEvent(e);
        joy = e.getDeviceId();
        ejes[0] = e.getAxisValue(MotionEvent.AXIS_X);
        ejes[1] = e.getAxisValue(MotionEvent.AXIS_Y);
        ejes[2] = e.getAxisValue(MotionEvent.AXIS_Z);
        ejes[3] = e.getAxisValue(MotionEvent.AXIS_RZ);
        gatillo(6, Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE)));
        gatillo(7, Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS)));
        float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
        cruz(0, 12, hy < -.5f);
        cruz(1, 13, hy > .5f);
        cruz(2, 14, hx < -.5f);
        cruz(3, 15, hx > .5f);
        manda();
        return true;
    }

    private final float[] gat = new float[17];
    private void gatillo(int n, float v) { if (v > .05f || gat[n] > 0) { botones[n] = v; gat[n] = v > .05f ? v : 0; } }
    private void cruz(int i, int n, boolean v) { float f = v ? 1 : 0; if (f != hat[i]) { hat[i] = f; botones[n] = f; } }

    private void manda() {
        if (!listo) return;
        StringBuilder s = new StringBuilder("window.tvJoy&&tvJoy([");
        for (int i = 0; i < ejes.length; i++) s.append(i > 0 ? "," : "").append(String.format(Locale.US, "%.2f", ejes[i]));
        s.append("],[");
        for (int i = 0; i < botones.length; i++) s.append(i > 0 ? "," : "").append(String.format(Locale.US, "%.2f", botones[i]));
        String c = s.append("])").toString();
        if (!c.equals(ultimo)) { ultimo = c; js(c); }
    }

    @Override public void onInputDeviceAdded(int id) { }
    @Override public void onInputDeviceChanged(int id) { }
    @Override public void onInputDeviceRemoved(int id) {
        if (id != joy) return;
        joy = -1;
        ultimo = "";
        java.util.Arrays.fill(ejes, 0);
        java.util.Arrays.fill(botones, 0);
        js("window.tvJoy&&tvJoy(null)");
    }

    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onResume() {
        super.onResume();
        if (web != null) { web.onResume(); web.requestFocus(); }
        completa();
    }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) completa(); }
    private void completa() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override protected void onDestroy() {
        ((InputManager) getSystemService(INPUT_SERVICE)).unregisterInputDeviceListener(this);
        if (web != null) { caja.removeAllViews(); web.destroy(); web = null; }
        super.onDestroy();
    }
}
