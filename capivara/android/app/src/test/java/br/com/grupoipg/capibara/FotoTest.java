package br.com.grupoipg.capibara;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Parcelable;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.WebView;

import androidx.core.content.FileProvider;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.Shadows;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowActivity;
import org.robolectric.shadows.ShadowLooper;
import org.robolectric.util.ReflectionHelpers;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Arrays;

/** O que o app faz quando o adulto manda a foto da capibara. Rodar: gradle :app:testReleaseUnitTest */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = {24, 34})
public class FotoTest {
    private static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 1, 2, 3, 4, 5, (byte) 0xFF, (byte) 0xD9};
    private Jogo jogo;
    private ShadowActivity sombra;
    private Object aparelho;

    @Before
    public void abre() {
        // cada teste ganha uma pasta nova, e o FileProvider guardaria a do teste anterior
        ((java.util.Map<?, ?>) ReflectionHelpers.getStaticField(FileProvider.class, "sCache")).clear();
        ActivityController<Jogo> c = Robolectric.buildActivity(Jogo.class).setup();
        jogo = c.get();
        sombra = Shadows.shadowOf(jogo);
        WebView web = (WebView) ((ViewGroup) ((ViewGroup) jogo.findViewById(android.R.id.content)).getChildAt(0)).getChildAt(0);
        aparelho = Shadows.shadowOf(web).getJavascriptInterface("aparelho");
    }

    private ShadowActivity.IntentForResult foto(String nome, String dados) throws Exception {
        java.lang.reflect.Method m = aparelho.getClass().getMethod("foto", String.class, String.class);
        m.setAccessible(true);
        m.invoke(aparelho, nome, dados);
        ShadowLooper.idleMainLooper();
        return sombra.getNextStartedActivityForResult();
    }

    private byte[] le(Uri u) throws Exception {
        try (InputStream i = jogo.getContentResolver().openInputStream(u)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            for (int b; (b = i.read()) >= 0; ) o.write(b);
            return o.toByteArray();
        }
    }

    @Test
    public void abreAFolhaComMandarEGuardar() throws Exception {
        ShadowActivity.IntentForResult pedido = foto("capibara-2026-12-31.jpg", Base64.encodeToString(JPEG, Base64.NO_WRAP));
        assertEquals(Intent.ACTION_CHOOSER, pedido.intent.getAction());
        Intent envia = pedido.intent.getParcelableExtra(Intent.EXTRA_INTENT);
        assertEquals(Intent.ACTION_SEND, envia.getAction());
        assertEquals("image/jpeg", envia.getType());
        assertTrue((envia.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0);
        Uri u = envia.getParcelableExtra(Intent.EXTRA_STREAM);
        assertEquals("content", u.getScheme());
        assertArrayEquals(JPEG, le(u));
        Parcelable[] extras = pedido.intent.getParcelableArrayExtra(Intent.EXTRA_INITIAL_INTENTS);
        Intent guarda = (Intent) extras[0];
        assertEquals(Intent.ACTION_CREATE_DOCUMENT, guarda.getAction());
        assertEquals("image/jpeg", guarda.getType());
        assertEquals("capibara-2026-12-31.jpg", guarda.getStringExtra(Intent.EXTRA_TITLE));
    }

    @Test
    public void guardaNoLugarEscolhido() throws Exception {
        ShadowActivity.IntentForResult pedido = foto("a.jpg", Base64.encodeToString(JPEG, Base64.DEFAULT));
        Uri lugar = Uri.parse("content://lugar/a.jpg");
        ByteArrayOutputStream fora = new ByteArrayOutputStream();
        Shadows.shadowOf(jogo.getContentResolver()).registerOutputStream(lugar, fora);
        sombra.receiveResult(pedido.intent, Activity.RESULT_OK, new Intent().setData(lugar));
        assertArrayEquals(JPEG, fora.toByteArray());
    }

    @Test
    public void soPassaFotoDeVerdade() throws Exception {
        assertNull(foto("a.jpg", Base64.encodeToString("<html>".getBytes(), Base64.NO_WRAP)));
        assertNull(foto("a.jpg", "isto não é base64 %%%"));
        assertNull(foto(null, null));
    }

    @Test
    public void oNomeNaoFogeDaPasta() throws Exception {
        ShadowActivity.IntentForResult pedido = foto("../../x y/z.jpg", Base64.encodeToString(JPEG, Base64.NO_WRAP));
        Intent guarda = (Intent) pedido.intent.getParcelableArrayExtra(Intent.EXTRA_INITIAL_INTENTS)[0];
        assertFalse(guarda.getStringExtra(Intent.EXTRA_TITLE).contains("/"));
    }

    @Test
    public void nenhumaPermissaoDeInternetCameraOuGaleria() throws Exception {
        PackageInfo p = jogo.getPackageManager().getPackageInfo(jogo.getPackageName(), PackageManager.GET_PERMISSIONS);
        assertNotNull(p.requestedPermissions);
        for (String q : p.requestedPermissions) assertTrue(q, Arrays.asList("com.android.vending.BILLING", jogo.getPackageName() + ".DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION").contains(q));
    }
}
