import Foundation

/// Cópia de segurança do jogo salvo. O iOS pode apagar o que as páginas guardam quando falta espaço;
/// se isso acontecer, o jogo volta desta cópia. Fica só no aparelho: não vai nem para o iCloud.
enum Copia {
    private static let arquivo: URL = {
        let casa = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return casa.appendingPathComponent("jogo-salvo.json")
    }()

    /// O que está guardado, já conferido e pronto para entrar num programa.
    static func le() -> String {
        guard let dados = try? Data(contentsOf: arquivo),
              let salvo = try? JSONDecoder().decode([String: String].self, from: dados),
              let limpo = try? JSONEncoder().encode(salvo)
        else { return "null" }
        return String(decoding: limpo, as: UTF8.self)
    }

    static func guarda(_ texto: String) {
        try? Data(texto.utf8).write(to: arquivo, options: .atomic)
    }

    /// Tira do backup do aparelho a cópia e o jogo salvo da WebView, como no Android.
    static func soNoAparelho() {
        let biblioteca = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0]
        for var pasta in [arquivo.deletingLastPathComponent(), biblioteca.appendingPathComponent("WebKit", isDirectory: true)] {
            try? FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true)
            var regra = URLResourceValues()
            regra.isExcludedFromBackup = true
            try? pasta.setResourceValues(regra)
        }
    }
}
