package cl.canalretro.tv;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.net.HttpURLConnection;
import java.net.URL;

/** Muestra la guía de Canal Retro y abre el canal elegido en SmartTube. */
public class MainActivity extends Activity {
    static final String SITIO = "infiernosobreruedas.github.io";
    static final String[] SMARTTUBE = {"org.smarttube.stable", "org.smarttube.beta", "com.teamsmart.videomanager.tv", "com.liskovsoft.smarttubetv.beta"};
    private WebView web;
    private TextView aviso;
    private boolean listo, falla;
    private volatile boolean abriendo;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout caja = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFF2A1626);
        web.getSettings().setJavaScriptEnabled(true);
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
        @JavascriptInterface public void abrir(final String ids) {
            if (abriendo || ids == null || !ids.matches("[A-Za-z0-9_,-]{11,700}")) return;
            abriendo = true;
            new Thread(new Runnable() { @Override public void run() {
                final String lista = lista(ids);
                runOnUiThread(new Runnable() { @Override public void run() { abriendo = false; lanza(ids.split(",")[0], lista); } });
            } }).start();
        }
    }

    /** YouTube convierte varios videos en una lista temporal; devuelve su id, o null si no se pudo. */
    private static String lista(String ids) {
        String u = "https://www.youtube.com/watch_videos?video_ids=" + ids;
        try {
            for (int i = 0; i < 5; i++) {
                HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(5000);
                c.setReadTimeout(5000);
                c.setRequestProperty("User-Agent", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36");
                int r = c.getResponseCode();
                String l = c.getHeaderField("Location");
                c.disconnect();
                Log.i("CANAL", "respuesta " + r + " " + l);
                if (l == null) return null;
                u = new URL(new URL(u), l).toString();
                String id = Uri.parse(u).getQueryParameter("list");
                if (id != null) return id;
            }
        } catch (Exception e) { Log.w("CANAL", "sin lista: " + e); }
        return null;
    }

    private void lanza(String id, String lista) {
        String u = "https://www.youtube.com/watch?v=" + id + (lista == null ? "" : "&list=" + lista);
        Log.i("CANAL", "abre " + u);
        for (String p : SMARTTUBE) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)).setPackage(p));
                if (lista == null) Toast.makeText(this, "Se abrió solo este video: no se pudo armar la lista", Toast.LENGTH_LONG).show();
                return;
            } catch (Exception e) { Log.i("CANAL", "no está " + p); }
        }
        Toast.makeText(this, "No encontré SmartTube en esta TV", Toast.LENGTH_LONG).show();
    }

    private static String tecla(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_DPAD_UP: return "ArrowUp";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "ArrowDown";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "ArrowLeft";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "ArrowRight";
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "Enter";
            case KeyEvent.KEYCODE_CHANNEL_UP: return "ChannelUp";
            case KeyEvent.KEYCODE_CHANNEL_DOWN: return "ChannelDown";
            default: return null;
        }
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        String t = tecla(e.getKeyCode());
        if (t == null) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_DOWN && !(t.equals("Enter") && e.getRepeatCount() > 0)) {
            if (falla) { if (t.equals("Enter")) carga(); }
            else if (listo) web.evaluateJavascript("window.canalTecla&&canalTecla('" + t + "')", null);
        }
        return true;
    }

    @Override public void onBackPressed() { finish(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
