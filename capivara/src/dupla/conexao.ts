import { DIZ, ENTRE, NAO, le, limpa, type Diz, type Entre, type Pede } from '../../servidor/regras.mjs';

export interface Ouvinte {
  sala(codigo: number[]): void;
  junto(lado: number): void;
  nao(motivo: number): void;
  recado(m: Entre): void;
  /** O outro celular ficou sem sinal, ou voltou. */ amigo(aqui: boolean): void;
  /** Este celular ficou sem sinal, ou voltou. */ rede(ok: boolean): void;
  /** Acabou de vez. */ fim(motivo: 'saiu' | 'rede'): void;
}
/** O servidor guarda o lugar por 60 s; depois disso não adianta insistir. */
const DESISTE = 55_000;

/** Fala com o servidor da dupla: abre, bate o ponto, e se a rede piscar volta sozinha para a mesma sala. */
export class Conexao {
  /** 0 = quem chamou (manda no estado dos brinquedos), 1 = quem entrou. */
  lado = 0;
  /** Ida e volta de um recado, em milésimos. */
  rtt = 120;
  junto = false;
  private ws: WebSocket | null = null;
  private viva = false;
  private k = '';
  private primeiro: Pede = { t: 'chama' };
  private ouviu = 0;
  private sumiu = 0;
  private vezes = 0;
  private relogio = 0;
  private ponto = 0;
  private chegou: number[] = [];

  constructor(private readonly url: string, private readonly o: Ouvinte) {
    addEventListener('online', () => { if (this.viva && !this.ws) this.abre(); });
    addEventListener('offline', () => { if (this.ws) this.caiu(this.ws); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.confere(); });
  }

  /** Chama um amigo ou entra na sala dele. */
  comeca(p: Pede): void {
    this.solta();
    Object.assign(this, { viva: true, primeiro: p, k: '', junto: false, sumiu: 0, vezes: 0 });
    this.ponto = window.setInterval(() => this.bate(), 2500);
    this.abre();
  }
  manda(m: Entre): void {
    const certo = this.junto && limpa(ENTRE, m);
    if (certo) this.envia(certo);
  }
  tchau(): void { this.envia({ t: 'tchau' }); this.solta(); }

  private envia(m: Pede | Entre): void { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  private solta(): void {
    this.viva = this.junto = false;
    clearTimeout(this.relogio);
    clearInterval(this.ponto);
    const w = this.ws;
    this.ws = null;
    w?.close();
  }
  private abre(): void {
    clearTimeout(this.relogio);
    let ws: WebSocket;
    try { ws = new WebSocket(this.url); } catch { this.acaba('rede'); return; }
    this.ws = ws;
    this.ouviu = Date.now();
    ws.onopen = () => { if (ws === this.ws) { this.ouviu = Date.now(); this.envia(this.k ? { t: 'volta', k: this.k } : this.primeiro); } };
    ws.onmessage = (ev) => { if (ws === this.ws) this.recebe(ev.data); };
    ws.onclose = ws.onerror = () => this.caiu(ws);
  }
  private caiu(ws: WebSocket): void {
    if (ws !== this.ws || !this.viva) return;
    this.ws = null;
    ws.close();
    if (!this.k) { this.acaba('rede'); return; }
    if (!this.sumiu) { this.sumiu = Date.now(); this.o.rede(false); }
    if (Date.now() - this.sumiu > DESISTE) { this.acaba('rede'); return; }
    this.relogio = window.setTimeout(() => this.abre(), [250, 700, 1500, 2500][this.vezes++] ?? 3000);
  }
  /** Bate o ponto. Oito segundos sem ouvir nada é rede caída, mesmo que o aparelho não avise. */
  private bate(): void {
    if (!this.ws) return;
    if (Date.now() - this.ouviu > 8000) { this.caiu(this.ws); return; }
    this.envia({ t: 'sinal', n: Math.round(performance.now()) });
  }
  /** A tela acendeu de novo: vê na hora se a conexão ainda vale. */
  private confere(): void {
    if (!this.viva) return;
    if (!this.ws) { this.abre(); return; }
    const [ws, antes] = [this.ws, Date.now()];
    this.ouviu = antes;
    this.bate();
    setTimeout(() => { if (ws === this.ws && this.ouviu <= antes) this.caiu(ws); }, 1800);
  }
  private acaba(motivo: 'saiu' | 'rede'): void { if (!this.viva) return; this.solta(); this.o.fim(motivo); }

  private recebe(texto: unknown): void {
    this.ouviu = Date.now();
    const d = le(DIZ, texto);
    if (d) { this.servidor(d); return; }
    const r = this.junto ? le(ENTRE, texto) : null;
    if (!r) return;
    // o outro celular também não pode encher este de recados
    const agora = this.ouviu;
    this.chegou = this.chegou.filter((x) => agora - x < 1000);
    if (this.chegou.push(agora) <= 30) this.o.recado(r);
  }
  private servidor(d: Diz): void {
    if (d.t === 'sinal') this.rtt += (Math.min(1500, Math.max(0, performance.now() - d.n)) - this.rtt) * 0.4;
    else if (d.t === 'sala') { this.k = d.k; this.lado = 0; this.o.sala(d.c); }
    else if (d.t === 'junto') { Object.assign(this, { k: d.k, lado: d.lado, junto: true }); this.o.junto(d.lado); }
    else if (d.t === 'voltou') {
      this.sumiu = this.vezes = 0;
      // o amigo entrou enquanto a rede estava fora
      if (d.junto && !this.junto) { this.junto = true; this.o.rede(true); this.o.junto(this.lado); } else this.o.rede(true);
    } else if (d.t === 'nao') {
      if (d.q === NAO.acabou && this.junto) this.acaba('saiu');
      else { this.solta(); this.o.nao(d.q === NAO.acabou ? NAO.venceu : d.q); }
    } else if (d.t === 'fim') this.acaba('saiu');
    else this.o.amigo(d.t === 'apareceu');
  }
}
