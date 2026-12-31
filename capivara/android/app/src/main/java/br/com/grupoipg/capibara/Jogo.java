package br.com.grupoipg.capibara;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.LabeledIntent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Tela única: o jogo roda numa WebView e todos os arquivos saem de dentro do app. */
public class Jogo extends Activity {
    /** Endereço reservado pelo Android para arquivos do próprio app; nunca vai para a internet. */
    private static final String CASA = "https://appassets.androidplatform.net/";
    /** O jogo usa recursos do navegador a partir desta versão. */
    private static final int WEBVIEW_MINIMA = 111;
    private static final Map<String, String> TIPOS = new HashMap<>();
    static {
        TIPOS.put("html", "text/html");
        TIPOS.put("js", "text/javascript");
        TIPOS.put("css", "text/css");
        TIPOS.put("json", "application/json");
        TIPOS.put("mp3", "audio/mpeg");
        TIPOS.put("webp", "image/webp");
        TIPOS.put("png", "image/png");
        TIPOS.put("svg", "image/svg+xml");
        TIPOS.put("woff2", "font/woff2");
        TIPOS.put("woff", "font/woff");
        TIPOS.put("glb", "model/gltf-binary");
    }
    private static final int MAX_QUEDAS = 3;
    private static final long INTERVALO_QUEDAS = 5 * 60_000;
    /** Os pedidos que o adulto faz ao aparelho, sempre depois da pergunta dos pais. */
    private static final int GUARDAR = 1;
    private static final int TRAZER = 2;
    private static final int FOTO = 3;
    private static final String TEXTO = "text/plain";
    private static final String JPEG = "image/jpeg";
    private static final int MAIOR_COPIA = 30_000_000;
    private ValueCallback<Uri[]> trazendo;
    private int quedas;
    private long ultimaQueda;
    private FrameLayout raiz;
    private Loja loja;
    /** A página já perguntou do passe: a partir daí, cada volta ao jogo pergunta de novo (um Pix pode ter caído). */
    private boolean perguntou;
    private WebView web;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(getColor(R.color.fundo));
        setContentView(raiz);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            // o teclado empurra o jogo para cima, para o campo do nome não ficar escondido
            raiz.setOnApplyWindowInsetsListener((v, i) -> {
                Insets teclado = i.getInsets(WindowInsets.Type.ime());
                v.setPadding(0, 0, 0, teclado.bottom);
                return i;
            });
        }
        telaCheia();
        if (navegadorAntigo()) {
            aviso(R.string.atualize);
            return;
        }
        abre();
    }

    private void aviso(int texto) {
        TextView t = new TextView(this);
        t.setText(texto);
        t.setTextSize(22);
        t.setTextColor(getColor(R.color.tinta));
        t.setGravity(Gravity.CENTER);
        t.setPadding(64, 64, 64, 64);
        raiz.addView(t);
    }

    private void abre() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.fundo));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setGeolocationEnabled(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return arquivo(r.getUrl().toString());
            }

            /** Nada abre fora do jogo. */
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(CASA);
            }

            /**
             * Se o Android fechar a WebView por falta de memória, o jogo reabre em vez de cair.
             * Se ela cair várias vezes seguidas, o aparelho não aguenta o 3D: avisa e para.
             */
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                raiz.removeAllViews();
                v.destroy();
                web = null;
                if (isFinishing()) return true;
                long agora = SystemClock.elapsedRealtime();
                if (agora - ultimaQueda > INTERVALO_QUEDAS) quedas = 0;
                ultimaQueda = agora;
                if (++quedas >= MAX_QUEDAS) aviso(R.string.sem3d);
                else abre();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            /** "Trazer cópia": o adulto escolhe o arquivo; o app só enxerga o escolhido. */
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> resposta, FileChooserParams p) {
                if (trazendo != null) trazendo.onReceiveValue(null);
                trazendo = resposta;
                if (pede(documento(Intent.ACTION_OPEN_DOCUMENT, TEXTO), TRAZER)) return true;
                trazendo = null;
                return false;
            }
        });
        web.addJavascriptInterface(new Aparelho(), "aparelho");
        web.addJavascriptInterface(new Caixa(), "loja");
        raiz.addView(web);
        web.loadUrl(CASA + "index.html");
    }

    /** A página pede para guardar a cópia do jogo onde o adulto escolher. */
    private final class Aparelho {
        @JavascriptInterface
        public void guarda(String nome, String texto) {
            if (nome == null || texto == null || texto.length() > MAIOR_COPIA) return;
            if (!escreve(copia(), texto.getBytes(StandardCharsets.UTF_8))) return;
            runOnUiThread(() -> pede(documento(Intent.ACTION_CREATE_DOCUMENT, TEXTO).putExtra(Intent.EXTRA_TITLE, limpo(nome)), GUARDAR));
        }

        /**
         * A foto que a criança tirou da capibara (um desenho do jogo, em JPEG). O adulto escolhe: mandar para alguém ou guardar no aparelho.
         * Não precisa de permissão nenhuma: quem recebe só enxerga este arquivo.
         */
        @JavascriptInterface
        public void foto(String nome, String base64) {
            if (nome == null || base64 == null || base64.length() > MAIOR_COPIA) return;
            byte[] dados;
            try {
                dados = Base64.decode(base64, Base64.DEFAULT);
            } catch (IllegalArgumentException e) {
                return;
            }
            boolean jpeg = dados.length > 3 && dados[0] == (byte) 0xFF && dados[1] == (byte) 0xD8;
            if (jpeg && escreve(retrato(), dados)) runOnUiThread(() -> manda(limpo(nome)));
        }
    }

    /** A página pergunta do passe e pede a compra; quem mostra o preço, cobra e responde é a Google Play. */
    private final class Caixa {
        @JavascriptInterface
        public void confere() {
            runOnUiThread(() -> {
                perguntou = true;
                loja().confere();
            });
        }

        @JavascriptInterface
        public void compra() {
            runOnUiThread(() -> loja().compra());
        }
    }

    private Loja loja() {
        if (loja == null) {
            loja = new Loja(this, (aviso, valor) -> {
                if (web != null) web.evaluateJavascript("window.__passe && __passe(" + JSONObject.quote(aviso) + "," + JSONObject.quote(valor) + ")", null);
            });
        }
        return loja;
    }

    private File copia() {
        return new File(getCacheDir(), "copia.txt");
    }

    /** Numa pasta só dela: é a única que o app empresta para outro aplicativo (res/xml/empresta.xml). */
    private File retrato() {
        return new File(new File(getCacheDir(), "foto"), "capibara.jpg");
    }

    /** Fica no app até o adulto escolher o lugar: o Android pode fechar a tela no meio. */
    private static boolean escreve(File f, byte[] dados) {
        File pasta = f.getParentFile();
        if (pasta != null && !pasta.isDirectory() && !pasta.mkdirs()) return false;
        try (OutputStream o = new FileOutputStream(f)) {
            o.write(dados);
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    private static String limpo(String nome) {
        return nome.replaceAll("[^A-Za-z0-9.-]", "");
    }

    /** A folha de compartilhar do Android, com "Guardar no aparelho" junto. */
    private void manda(String nome) {
        Uri foto = FileProvider.getUriForFile(this, getPackageName() + ".empresta", retrato(), nome);
        Intent envia = new Intent(Intent.ACTION_SEND).setType(JPEG).putExtra(Intent.EXTRA_STREAM, foto)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        envia.setClipData(ClipData.newRawUri(null, foto));
        Intent guarda = documento(Intent.ACTION_CREATE_DOCUMENT, JPEG).putExtra(Intent.EXTRA_TITLE, nome);
        Intent folha = Intent.createChooser(envia, getString(R.string.mandarfoto))
                .putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{
                        new LabeledIntent(guarda, getPackageName(), R.string.guardarfoto, R.mipmap.icone)});
        pede(folha, FOTO);
    }

    private static Intent documento(String acao, String tipo) {
        return new Intent(acao).addCategory(Intent.CATEGORY_OPENABLE).setType(tipo);
    }

    private boolean pede(Intent i, int qual) {
        try {
            startActivityForResult(i, qual);
            return true;
        } catch (ActivityNotFoundException e) {
            return false; // aparelho sem o gerenciador de arquivos
        }
    }

    @Override
    protected void onActivityResult(int qual, int deu, Intent i) {
        super.onActivityResult(qual, deu, i);
        Uri lugar = deu == RESULT_OK && i != null ? i.getData() : null;
        if (qual == TRAZER && trazendo != null) {
            trazendo.onReceiveValue(lugar == null ? null : new Uri[]{lugar});
            trazendo = null;
        }
        // a foto mandada para alguém volta sem lugar: o arquivo fica até a próxima, porque quem recebeu ainda pode estar lendo
        if (qual == GUARDAR || qual == FOTO) {
            File guardado = qual == FOTO ? retrato() : copia();
            if (lugar != null) {
                try (InputStream de = new FileInputStream(guardado); OutputStream para = getContentResolver().openOutputStream(lugar)) {
                    byte[] parte = new byte[16384];
                    for (int n; para != null && (n = de.read(parte)) > 0; ) para.write(parte, 0, n);
                } catch (IOException | SecurityException e) {
                    Toast.makeText(this, R.string.naoguardou, Toast.LENGTH_LONG).show();
                }
            }
            if (qual == GUARDAR) copia().delete();
        }
    }

    private WebResourceResponse arquivo(String url) {
        if (url.startsWith("data:") || url.startsWith("blob:")) return null;
        if (url.startsWith(CASA)) {
            String nome = url.substring(CASA.length()).split("[?#]")[0];
            String fim = nome.substring(nome.lastIndexOf('.') + 1);
            String tipo = TIPOS.containsKey(fim) ? TIPOS.get(fim) : "application/octet-stream";
            boolean texto = tipo.startsWith("text/") || tipo.endsWith("json");
            try {
                return new WebResourceResponse(tipo, texto ? "utf-8" : null, getAssets().open(nome));
            } catch (IOException e) {
                // cai no "não encontrado" abaixo
            }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private boolean navegadorAntigo() {
        Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(WebSettings.getDefaultUserAgent(this));
        return m.find() && Integer.parseInt(m.group(1)) < WEBVIEW_MINIMA;
    }

    private void telaCheia() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean temFoco) {
        super.onWindowFocusChanged(temFoco);
        if (temFoco) telaCheia();
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        if (perguntou) loja().confere();
    }

    /** Volta uma tela dentro do jogo; na primeira tela, sai. */
    @Override
    public void onBackPressed() {
        if (web == null) {
            finish();
            return;
        }
        web.evaluateJavascript("!!(window.__voltar && window.__voltar())", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        if (loja != null) loja.fecha();
        if (web != null) {
            raiz.removeAllViews();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
