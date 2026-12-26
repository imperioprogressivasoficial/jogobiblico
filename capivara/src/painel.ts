/** "Como eu estou": o que ela precisa agora, o que está sentindo e como está crescendo. */
import { energia } from './academia/energia';
import { I } from './icones';
import { EMOCOES, type Emocao } from './emocoes';
import type { Lugar } from './cenarios';
import { telaConversa } from './conversa';
import { telaMapa, telaMissoes, type MesaJornada } from './jornada';
import { FASES, MEDIDAS, faixa, fase, type Estado, type Medida } from './dados';

interface Mundo {
  e: Estado;
  foto(id: string): string;
  retratoFase(i: number): string;
  retratoEmocao(q: Emocao): string;
  nivel(): number;
  nomeFase(i: number): string;
  toque(): void;
  vai(l: Lugar): void;
  sente(q: Emocao): void;
  /** A criança escolheu uma pergunta. */
  pergunta(id: string): void;
  fecha(): void;
  jornada: MesaJornada;
  pega(missao: string): void;
  /** A estante dos troféus; ao voltar, reabre o mapa. */
  estante(volta: () => void): void;
}
const PRECISA: Record<Medida, { nome: string; lugar: Lugar; bom: string; meio: string; ruim: string }> = {
  fome: { nome: 'Barriguinha', lugar: 'cozinha', bom: 'Cheinha', meio: 'Quero um lanche', ruim: 'Com fome' },
  sede: { nome: 'Sede', lugar: 'cozinha', bom: 'Sem sede', meio: 'Um golinho vai bem', ruim: 'Com sede' },
  banho: { nome: 'Banho', lugar: 'banho', bom: 'Cheirosa', meio: 'Quase na hora', ruim: 'Preciso de banho' },
  alegria: { nome: 'Alegria', lugar: 'quintal', bom: 'Muito feliz', meio: 'Quero brincar', ruim: 'Sem graça' },
  sono: { nome: 'Descanso', lugar: 'quarto', bom: 'Descansada', meio: 'Um soninho vai bem', ruim: 'Com sono' },
};
type Aba = 'missoes' | 'mapa' | 'agora' | 'sentir' | 'conversar' | 'crescer';
/** As abas são desenhos, para quem ainda não lê; o nome fica no título. */
const ABAS: [Aba, string, string][] = [['missoes', 'Missões de hoje', 'm_estrela'], ['mapa', 'Minha jornada', 'nivel'], ['agora', 'Como eu estou', 'fome'], ['sentir', 'Sentimentos', 'alegria'], ['conversar', 'Conversar', 'conversar'], ['crescer', 'Estou crescendo', '']];

export function telaPainel(m: Mundo, aba: Aba = 'missoes'): void {
  const { e } = m;
  const o = e.sexo === 'menino' ? 'o' : 'a';
  const j = document.querySelector<HTMLElement>('#janela')!;
  const genero = (t: string) => (o === 'o' ? t.replace('Cheirosa', 'Cheiroso').replace('Descansada', 'Descansado') : t);
  const corpo: Record<Aba, () => string> = {
    missoes: () => telaMissoes(m.jornada),
    mapa: () => telaMapa(m.jornada),
    agora: () => `<div class="precisa">${MEDIDAS.map((k) => {
      const [v, p] = [Math.round(e[k]), PRECISA[k]];
      return `<button data-ir="${p.lugar}" class="${v < 30 ? 'ruim' : v < 65 ? 'meio' : 'bom'}"><img src="${m.foto(k)}" alt=""><span><strong>${p.nome}</strong><em>${genero(v < 30 ? p.ruim : v < 65 ? p.meio : p.bom)}</em><i><u style="width:${Math.max(6, v)}%"></u></i></span></button>`;
    }).join('')}</div><p>Toque para cuidar de mim.</p>`,
    conversar: () => telaConversa(m.foto),
    sentir: () => `<div class="rostos">${EMOCOES.map((x) => `<button data-sente="${x.id}"><img src="${m.retratoEmocao(x.id)}" alt=""><strong>${x.nome}</strong><span>${'★'.repeat(Math.min(3, e.sentiu[x.id] ?? 0)).padEnd(3, '☆')}</span></button>`).join('')}</div><p>Todo mundo sente tudo isso. Toque em um rostinho e me ajude!</p>`,
    crescer: () => {
      const [f, q] = [fase(e.xp), faixa(e.peso)];
      const prox = FASES[f + 1];
      return `<div class="idades">${FASES.map((_, i) => `<div class="${i === f ? 'agora' : i > f ? 'falta' : ''}"><img src="${m.retratoFase(i)}" alt=""><strong>${m.nomeFase(i)}</strong><span>${i > f ? `Nível ${FASES[i].nivel}` : i === f ? 'Agora' : 'Já fui'}</span></div>`).join('')}</div>
        <p>${prox ? `Estou no nível ${m.nivel()}. Falta chegar no nível ${prox.nivel} para eu crescer de novo.` : `Já cresci tudo! Obrigad${o} por cuidar de mim.`}</p>
        <div class="balanca"><i style="left:${3 + energia(e) * 0.94}%"></i></div><div class="pesos"><span>Pouquinha</span><span>Minha energia</span><span>Muita</span></div>
        <p>${q > 0 ? 'Vamos nos mexer? Na academia da praça eu ganho energia!' : q < 0 ? 'Uma comidinha gostosa na cozinha me dá energia!' : 'Estou com muita energia! Me dá comida só quando eu tiver fome!'}</p>`;
    },
  };
  j.className = 'on';
  j.innerHTML = `<div class="cartao cresce"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${ABAS.find(([a]) => a === aba)![1]}</h2><div class="abas desenho" role="tablist">${ABAS.map(([a, n, i]) => `<button role="tab" data-aba="${a}" aria-label="${n}" aria-selected="${a === aba}"><img src="${i ? m.jornada.foto(i) : m.retratoFase(0)}" alt=""></button>`).join('')}</div>${corpo[aba]()}</div>`;
  j.querySelector<HTMLElement>('.fechar')!.onclick = m.fecha;
  j.querySelectorAll<HTMLElement>('[data-aba]').forEach((b) => { b.onclick = () => { m.toque(); telaPainel(m, b.dataset.aba as Aba); }; });
  j.querySelectorAll<HTMLElement>('[data-pega]').forEach((b) => { b.onclick = () => m.pega(b.dataset.pega!); });
  m.jornada.veste(j);
  const estante = j.querySelector<HTMLElement>('#b-estante');
  if (estante) estante.onclick = () => { m.toque(); m.estante(() => telaPainel(m, 'mapa')); };
  const mapa = j.querySelector<HTMLElement>('.mapa'), aqui = j.querySelector<HTMLElement>('.passo.aqui');
  if (mapa && aqui) mapa.scrollTop = aqui.offsetTop - mapa.clientHeight / 2 + 40;
  j.querySelectorAll<HTMLElement>('[data-ir]').forEach((b) => { b.onclick = () => { m.fecha(); m.vai(b.dataset.ir as Lugar); }; });
  j.querySelectorAll<HTMLElement>('[data-pergunta]').forEach((b) => { b.onclick = () => { m.fecha(); m.pergunta(b.dataset.pergunta!); }; });
  j.querySelectorAll<HTMLElement>('[data-sente]').forEach((b) => { b.onclick = () => { m.fecha(); m.sente(b.dataset.sente as Emocao); }; });
}
