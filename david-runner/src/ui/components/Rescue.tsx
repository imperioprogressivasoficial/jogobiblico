import { Component, type ReactNode } from 'react';
import { UIManager } from '../UIManager';

/** Se uma tela quebrar, a criança vê um botão para voltar ao menu em vez de uma tela vazia. */
export class Rescue extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch(e: unknown) {
    console.error('tela quebrou', e);
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="screen">
        <div className="overlay" data-testid="rescue">
          <div className="panel center">
            <h2 className="sign-title">Opa!</h2>
            <p>Alguma coisa saiu do lugar. Vamos voltar para o começo?</p>
            <button
              type="button"
              className="btn btn-green btn-lg"
              onClick={() => {
                UIManager.showMenuScene();
                UIManager.home();
                this.setState({ broken: false });
              }}
            >
              Voltar ▶
            </button>
          </div>
        </div>
      </div>
    );
  }
}
