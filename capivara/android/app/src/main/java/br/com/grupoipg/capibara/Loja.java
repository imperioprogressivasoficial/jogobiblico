package br.com.grupoipg.capibara;

import android.app.Activity;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import java.util.Collections;
import java.util.List;

/**
 * O passe lendário, cobrado pela Google Play. É um produto só, comprado uma vez (não é assinatura e não se gasta).
 * A página recebe avisos curtos: preco, dono, livre, pendente, desistiu e erro (ver src/compra.ts).
 * Tudo aqui roda na linha principal; as respostas da Google chegam por outra e passam por {@link #volta}.
 */
final class Loja {
    /** O mesmo código do produto criado no Play Console. Ver ../LOJA.md. */
    private static final String PASSE = "passe_capivara";

    interface Pagina {
        void diz(String aviso, String valor);
    }

    private final Activity tela;
    private final Pagina pagina;
    private final BillingClient google;
    private ProductDetails produto;
    private boolean ligando;

    Loja(Activity tela, Pagina pagina) {
        this.tela = tela;
        this.pagina = pagina;
        google = BillingClient.newBuilder(tela)
                .setListener((r, compras) -> volta(() -> comprou(r, compras)))
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection()
                .build();
    }

    private void volta(Runnable r) {
        tela.runOnUiThread(() -> {
            if (!tela.isDestroyed()) r.run();
        });
    }

    /** Pergunta o preço e se o passe já é desta conta. Roda ao abrir o jogo e a cada volta para ele. */
    void confere() {
        if (google.isReady()) {
            procura();
            return;
        }
        if (ligando) return;
        ligando = true;
        google.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult r) {
                volta(() -> {
                    ligando = false;
                    if (r.getResponseCode() == BillingResponseCode.OK) procura();
                    else pagina.diz("erro", "");
                });
            }

            @Override
            public void onBillingServiceDisconnected() {
                volta(() -> ligando = false);
            }
        });
    }

    private void procura() {
        google.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(
                QueryProductDetailsParams.Product.newBuilder().setProductId(PASSE).setProductType(BillingClient.ProductType.INAPP).build())).build(),
                (r, achados) -> volta(() -> {
                    if (r.getResponseCode() != BillingResponseCode.OK) return;
                    for (ProductDetails p : achados.getProductDetailsList()) {
                        ProductDetails.OneTimePurchaseOfferDetails oferta = p.getOneTimePurchaseOfferDetails();
                        if (!PASSE.equals(p.getProductId()) || oferta == null) continue;
                        produto = p;
                        pagina.diz("preco", oferta.getFormattedPrice());
                    }
                }));
        google.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
                (r, compras) -> volta(() -> {
                    if (r.getResponseCode() != BillingResponseCode.OK) pagina.diz("erro", "");
                    else if (!entrega(compras)) pagina.diz("livre", "");
                }));
    }

    /** Só chega aqui depois da porta dos pais. */
    void compra() {
        ProductDetails.OneTimePurchaseOfferDetails oferta = produto == null ? null : produto.getOneTimePurchaseOfferDetails();
        if (oferta == null) {
            pagina.diz("erro", "");
            confere();
            return;
        }
        BillingFlowParams.ProductDetailsParams.Builder item = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(produto);
        String qual = oferta.getOfferToken();
        if (qual != null && !qual.isEmpty()) item.setOfferToken(qual);
        BillingResult r = google.launchBillingFlow(tela, BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(item.build())).build());
        if (r.getResponseCode() != BillingResponseCode.OK) comprou(r, null);
    }

    private void comprou(BillingResult r, List<Purchase> compras) {
        switch (r.getResponseCode()) {
            case BillingResponseCode.OK:
                if (compras == null || !entrega(compras)) pagina.diz("erro", "");
                break;
            case BillingResponseCode.USER_CANCELED:
                pagina.diz("desistiu", "");
                break;
            case BillingResponseCode.ITEM_ALREADY_OWNED:
                confere();
                break;
            default:
                pagina.diz("erro", "");
        }
    }

    /** Pago: é da família, e a Google precisa saber que recebemos (sem isso ela devolve o dinheiro em três dias). */
    private boolean entrega(List<Purchase> compras) {
        for (Purchase c : compras) {
            if (!c.getProducts().contains(PASSE)) continue;
            if (c.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                pagina.diz("pendente", "");
                return true;
            }
            if (c.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            pagina.diz("dono", "");
            if (!c.isAcknowledged()) {
                google.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(c.getPurchaseToken()).build(), r -> { });
            }
            return true;
        }
        return false;
    }

    void fecha() {
        google.endConnection();
    }
}
