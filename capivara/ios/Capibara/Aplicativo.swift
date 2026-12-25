import AVFAudio
import UIKit

@main
final class Aplicativo: UIResponder, UIApplicationDelegate {
    func application(_ app: UIApplication, didFinishLaunchingWithOptions opcoes: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // "ambient": o botão de silencioso cala o jogo, e a música que a família já ouvia não para
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        // depois de escrever o nome, balançar o aparelho abriria a janela "Desfazer digitação"
        app.applicationSupportsShakeToEdit = false
        return true
    }
}

final class Cena: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let tela = Tela()

    func scene(_ cena: UIScene, willConnectTo sessao: UISceneSession, options opcoes: UIScene.ConnectionOptions) {
        guard let cena = cena as? UIWindowScene else { return }
        cena.sizeRestrictions?.minimumSize = CGSize(width: 375, height: 600)
        let janela = UIWindow(windowScene: cena)
        janela.rootViewController = tela
        janela.makeKeyAndVisible()
        window = janela
    }

    func sceneDidBecomeActive(_ cena: UIScene) {
        tela.voltou()
    }
}
