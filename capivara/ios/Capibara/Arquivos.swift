import WebKit

/// Entrega ao jogo os arquivos que estão dentro do app. Nada vem da internet.
final class Arquivos: NSObject, WKURLSchemeHandler {
    static let esquema = "capibara"
    /// O jogo sabe que está no app pelo começo "appassets.", o mesmo do Android.
    static let casa = "appassets.capibara"
    static let inicio = URL(string: "\(esquema)://\(casa)/index.html")!

    private static let tipos = [
        "html": "text/html; charset=utf-8",
        "js": "text/javascript; charset=utf-8",
        "css": "text/css; charset=utf-8",
        "json": "application/json; charset=utf-8",
        "mp3": "audio/mpeg",
        "webp": "image/webp",
        "png": "image/png",
        "svg": "image/svg+xml",
        "woff2": "font/woff2",
        "woff": "font/woff",
        "glb": "model/gltf-binary",
    ]
    private let pasta = Bundle.main.bundleURL.appendingPathComponent("jogo", isDirectory: true).standardizedFileURL

    /// Tudo é lido do aparelho e entregue na mesma hora, por isso não sobra nada para cancelar em `stop`.
    func webView(_ web: WKWebView, start tarefa: WKURLSchemeTask) {
        guard let url = tarefa.request.url, url.host == Self.casa,
              let arquivo = arquivo(url.path),
              let dados = try? Data(contentsOf: arquivo, options: .mappedIfSafe)
        else { return responde(tarefa, 404, "text/plain", Data()) }
        let tipo = Self.tipos[arquivo.pathExtension] ?? "application/octet-stream"
        if let p = pedaco(tarefa.request, de: dados.count) {
            responde(tarefa, 206, tipo, dados.subdata(in: p), faixa: "bytes \(p.lowerBound)-\(p.upperBound - 1)/\(dados.count)")
        } else {
            responde(tarefa, 200, tipo, dados)
        }
    }

    func webView(_ web: WKWebView, stop tarefa: WKURLSchemeTask) {}

    private func responde(_ tarefa: WKURLSchemeTask, _ codigo: Int, _ tipo: String, _ dados: Data, faixa: String? = nil) {
        var cabeca = ["Content-Type": tipo, "Content-Length": String(dados.count), "Accept-Ranges": "bytes"]
        cabeca["Content-Range"] = faixa
        guard let url = tarefa.request.url,
              let resposta = HTTPURLResponse(url: url, statusCode: codigo, httpVersion: "HTTP/1.1", headerFields: cabeca)
        else { return tarefa.didFailWithError(URLError(.badURL)) }
        tarefa.didReceive(resposta)
        tarefa.didReceive(dados)
        tarefa.didFinish()
    }

    private func arquivo(_ caminho: String) -> URL? {
        let a = pasta.appendingPathComponent(caminho).standardizedFileURL
        return a.path.hasPrefix(pasta.path + "/") ? a : nil
    }

    /// Um tocador de som ou vídeo pede por pedaços ("bytes=0-1"). Sem pedido assim, vai o arquivo inteiro.
    private func pedaco(_ pedido: URLRequest, de total: Int) -> Range<Int>? {
        guard let faixa = pedido.value(forHTTPHeaderField: "Range"), faixa.hasPrefix("bytes=") else { return nil }
        let p = faixa.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false).map { Int($0) }
        guard p.count == 2, let de = p[0], de < total else { return nil }
        let ate = min(p[1] ?? total - 1, total - 1)
        return de <= ate ? de..<(ate + 1) : nil
    }
}
