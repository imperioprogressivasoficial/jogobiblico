import UIKit
import WebKit

/// Tela única: o jogo roda numa WKWebView e todos os arquivos saem de dentro do app.
final class Tela: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private static let maxQuedas = 3
    private static let intervaloQuedas: TimeInterval = 5 * 60
    /// Segunda tranca, além da regra da própria página: nenhum pedido sai para a internet.
    private static let semInternet = """
    [{"trigger":{"url-filter":"^http"},"action":{"type":"block"}},{"trigger":{"url-filter":"^ws"},"action":{"type":"block"}}]
    """

    private var web: WKWebView?
    private var pe: NSLayoutConstraint?
    private var quedas = 0
    private var ultimaQueda = Date.distantPast
    private var caiuNoFundo = false

    override var prefersStatusBarHidden: Bool { true }
    /// O dedo que escorrega na beirada não fecha o jogo de primeira.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Fundo")
        Copia.soNoAparelho()
        NotificationCenter.default.addObserver(self, selector: #selector(teclado), name: UIResponder.keyboardWillChangeFrameNotification, object: nil)
        WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "sem-internet", encodedContentRuleList: Self.semInternet) { [weak self] regra, erro in
            if let erro { NSLog("regra sem-internet: %@", erro.localizedDescription) }
            self?.abre(regra)
        }
    }

    private func abre(_ regra: WKContentRuleList?) {
        let ajuste = WKWebViewConfiguration()
        ajuste.setURLSchemeHandler(Arquivos(), forURLScheme: Arquivos.esquema)
        ajuste.mediaTypesRequiringUserActionForPlayback = []
        ajuste.allowsInlineMediaPlayback = true
        // no iPad a WebView fingiria ser um computador e ignoraria o tamanho pedido pela página
        ajuste.defaultWebpagePreferences.preferredContentMode = .mobile
        let ponte = ajuste.userContentController
        if let regra { ponte.add(regra) }
        ponte.add(self, name: "copia")
        ponte.add(self, name: "treme")
        ponte.add(self, name: "guarda")
        ponte.add(self, name: "foto")
        antesDoJogo("window.__copia = \(Copia.le());", ponte)
        if let u = Bundle.main.url(forResource: "ponte", withExtension: "js"), let js = try? String(contentsOf: u, encoding: .utf8) {
            antesDoJogo(js, ponte)
        }
        #if DEBUG
        if let roteiro = ProcessInfo.processInfo.environment["CAPIBARA_TESTE"] {
            ponte.add(self, name: "teste")
            antesDoJogo(roteiro, ponte)
        }
        #endif

        let web = WKWebView(frame: view.bounds, configuration: ajuste)
        web.navigationDelegate = self
        web.allowsLinkPreview = false
        web.isOpaque = false // sem piscar branco antes da primeira imagem
        web.backgroundColor = view.backgroundColor
        web.scrollView.backgroundColor = view.backgroundColor
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.scrollsToTop = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        web.isInspectable = true
        #endif
        // quem abre espaço para o teclado é a tela (como no Android); senão os dois empurram o jogo
        for aviso in [UIResponder.keyboardWillShowNotification, UIResponder.keyboardWillHideNotification,
                      UIResponder.keyboardWillChangeFrameNotification, UIResponder.keyboardDidChangeFrameNotification] {
            NotificationCenter.default.removeObserver(web, name: aviso, object: nil)
        }
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let pe = web.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.topAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            pe,
        ])
        view.layoutIfNeeded()
        self.web = web
        self.pe = pe
        web.load(URLRequest(url: Arquivos.inicio))
    }

    private func antesDoJogo(_ js: String, _ ponte: WKUserContentController) {
        ponte.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    func userContentController(_ ponte: WKUserContentController, didReceive recado: WKScriptMessage) {
        switch recado.name {
        case "copia":
            if let texto = recado.body as? String { Copia.guarda(texto) }
        case "treme":
            let forte = (recado.body as? Int ?? 0) > 20
            UIImpactFeedbackGenerator(style: forte ? .medium : .light).impactOccurred()
        case "guarda":
            if let r = recado.body as? [String: String], let nome = r["nome"], let texto = r["texto"] { compartilha(nome, Data(texto.utf8)) }
        case "foto":
            // só um JPEG passa: a foto que a criança tirou da capibara, um desenho do jogo
            if let r = recado.body as? [String: String], let nome = r["nome"], let dados = Data(base64Encoded: r["dados"] ?? ""),
               dados.starts(with: [0xFF, 0xD8]) { compartilha(nome, dados) }
        default:
            FileHandle.standardError.write(Data("TESTE \(recado.body)\n".utf8)) // só na versão de teste
        }
    }

    /// A cópia do jogo ou a foto sai num arquivo, para onde o adulto escolher (Arquivos, mensagem, outro aparelho).
    private func compartilha(_ nome: String, _ dados: Data) {
        let limpo = nome.filter { $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "." || $0 == "-") }
        let arquivo = FileManager.default.temporaryDirectory.appendingPathComponent(limpo.isEmpty ? "capibara.txt" : limpo)
        guard presentedViewController == nil, (try? dados.write(to: arquivo, options: .atomic)) != nil else { return }
        let folha = UIActivityViewController(activityItems: [arquivo], applicationActivities: nil)
        // "Salvar imagem" e "Atribuir a contato" pediriam a galeria e os contatos, e o app não pede permissão nenhuma. Para guardar, existe "Salvar em Arquivos".
        folha.excludedActivityTypes = [.saveToCameraRoll, .assignToContact]
        // no iPad a folha precisa saber de onde sai
        folha.popoverPresentationController?.sourceView = view
        folha.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        folha.popoverPresentationController?.permittedArrowDirections = []
        folha.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: arquivo) }
        present(folha, animated: true)
    }

    /// Nada abre fora do jogo.
    func webView(_ web: WKWebView, decidePolicyFor acao: WKNavigationAction) async -> WKNavigationActionPolicy {
        let url = acao.request.url
        return url?.scheme == Arquivos.esquema && url?.host == Arquivos.casa ? .allow : .cancel
    }

    /// Se o iOS fechar a WebView por falta de memória, o jogo reabre sozinho.
    /// Se ela cair várias vezes seguidas com o jogo na frente, o aparelho não aguenta o 3D: avisa e para.
    func webViewWebContentProcessDidTerminate(_ web: WKWebView) {
        guard UIApplication.shared.applicationState == .active else {
            caiuNoFundo = true // com o jogo guardado isso é normal: não conta, e reabre na volta
            return
        }
        if Date().timeIntervalSince(ultimaQueda) > Self.intervaloQuedas { quedas = 0 }
        ultimaQueda = Date()
        quedas += 1
        if quedas >= Self.maxQuedas { desiste() } else { web.load(URLRequest(url: Arquivos.inicio)) }
    }

    func voltou() {
        guard caiuNoFundo else { return }
        caiuNoFundo = false
        web?.load(URLRequest(url: Arquivos.inicio))
    }

    private func desiste() {
        web?.removeFromSuperview()
        web = nil
        let aviso = UILabel()
        aviso.text = "Este aparelho não conseguiu mostrar o jogo em 3D. Feche outros aplicativos e abra o Capibara de novo."
        aviso.font = .preferredFont(forTextStyle: .title2)
        aviso.textColor = .white
        aviso.textAlignment = .center
        aviso.numberOfLines = 0
        aviso.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(aviso)
        NSLayoutConstraint.activate([
            aviso.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            aviso.leadingAnchor.constraint(equalTo: view.layoutMarginsGuide.leadingAnchor),
            aviso.trailingAnchor.constraint(equalTo: view.layoutMarginsGuide.trailingAnchor),
        ])
    }

    /// O teclado encolhe o jogo, para o campo do nome não ficar escondido.
    @objc private func teclado(_ aviso: Notification) {
        guard let janela = view.window, let fim = aviso.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect else { return }
        let quadro = view.convert(fim, from: janela.screen.coordinateSpace)
        // o teclado flutuante do iPad não ocupa a largura toda e não empurra nada
        let presoEmbaixo = quadro.minX <= 1 && quadro.maxX >= view.bounds.width - 1
        pe?.constant = presoEmbaixo ? min(0, quadro.minY - view.bounds.height) : 0
        let tempo = aviso.userInfo?[UIResponder.keyboardAnimationDurationUserInfoKey] as? Double ?? 0.25
        UIView.animate(withDuration: tempo) {
            self.view.layoutIfNeeded()
            self.web?.scrollView.contentOffset = .zero
        }
    }
}
