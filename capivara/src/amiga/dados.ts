/**
 * A amiga de verdade: as coisas que ela faz junto com a criança (beber água, esticar, abraçar alguém) e a conversa do dia
 * ("como foi na escola?", uma situação com os amigos para resolver e um desafio para amanhã).
 *
 * Tudo fica só neste aparelho. O adulto vê a carinha de cada dia (pais.ts), e a criança sabe disso. O que ela marca como
 * "me machucaram" só vira recado se ela quiser. Não é consulta nem dá nome a problema nenhum: ela escuta, acolhe e manda
 * procurar um adulto.
 *
 * Para pôr mais uma: uma linha aqui, a fala em falas.json e a figura (`node testes/amiga.cjs figuras <id>`).
 */
import { diaDe } from '../esperto';

export type Sente = 'feliz' | 'calma' | 'triste' | 'bravo' | 'medo';
export const SENTE: { id: Sente; nome: string; foto: string; bom: boolean }[] = [
  { id: 'feliz', nome: 'Feliz', foto: './rostos/alegre.webp', bom: true }, { id: 'calma', nome: 'Tranquilo', foto: './rostos/calma.webp', bom: true },
  { id: 'triste', nome: 'Triste', foto: './rostos/triste.webp', bom: false }, { id: 'bravo', nome: 'Com raiva', foto: './rostos/raiva.webp', bom: false }, { id: 'medo', nome: 'Com medo', foto: './rostos/medo.webp', bom: false },
];

/* ---------- faz comigo ---------- */
/** Como é: `tempo` conta os segundos, `vezes` conta quantas, `vai` a criança sai, faz e volta para dizer que fez. */
export interface Ideia { id: string; nome: string; jeito: 'tempo' | 'vezes' | 'vai'; n: number; /** Serve de noite, perto da hora de dormir. */ calma: boolean; /** Só de dia (olhar o céu). */ dia: boolean; grupo: 'corpo' | 'calma' | 'carinho' | 'casa' }
/* id | nome | jeito e quantos | grupo | quando (n: também de noite, d: só de dia) */
export const IDEIAS: Ideia[] = `
agua|Beber água|vai 16|corpo|n
estica|Esticar o corpo|tempo 9|corpo|n
pula|Dar 5 pulinhos|vezes 5|corpo|
umpe|Ficar num pé só|tempo 8|corpo|
pontas|Tocar os pés|vezes 5|corpo|
roda|Girar os braços|vezes 6|corpo|
danca|Dançar|tempo 12|corpo|
marcha|Marchar|tempo 10|corpo|
estatua|Virar estátua|tempo 8|corpo|
palmas|Bater palmas|vezes 6|corpo|
respira|Respirar fundo|vezes 4|calma|n
olhos|Descansar os olhos|tempo 14|calma|n
silencio|Ouvir os sons|tempo 10|calma|n
ora|Agradecer a Deus|tempo 8|calma|n
careta|Fazer caretas|vezes 4|calma|n
ceu|Olhar o céu|vai 14|calma|d
abraco|Abraçar alguém|vai 12|carinho|n
obrigado|Dizer obrigado|vai 12|carinho|n
elogio|Falar algo bom|vai 12|carinho|n
novidade|Contar uma novidade|vai 14|carinho|n
desenho|Fazer um desenho|vai 24|carinho|
maos|Lavar as mãos|vai 20|casa|n
brinquedo|Guardar um brinquedo|vai 16|casa|n
ajuda|Ajudar em casa|vai 18|casa|
fruta|Comer uma fruta|vai 18|casa|
planta|Molhar uma planta|vai 16|casa|d`.trim().split('\n').map((l) => { const [id, nome, j, grupo, q] = l.split('|'), [jeito, n] = j.split(' '); return { id, nome, jeito: jeito as Ideia['jeito'], n: +n, grupo: grupo as Ideia['grupo'], calma: q.includes('n'), dia: q.includes('d') }; });
export const achaIdeia = (id: string): Ideia | undefined => IDEIAS.find((x) => x.id === id);
/** Combina com a hora? De noite, nada de pular; o céu, só enquanto há sol. */
export const combina = (x: Ideia, h: number): boolean => (h >= 20 || h < 6 ? x.calma : true) && (!x.dia || (h >= 7 && h < 17.5));
/** O pote de cuidados: cheio, dá um baú pequeno. */
export const POTE = 5, POTE_VALE = 10;
/** Ela chama sozinha poucas vezes por dia; a lista fica aberta para quem quiser mais. */
export const CHAMA = 4;

/* ---------- o que você faria? ---------- */
/** O que dá para fazer: a figura mostra, e a fala diz as três. As que não ajudam têm uma resposta gentil (`am_n_<id>`). */
export type Faz = 'chama' | 'divide' | 'ajuda' | 'espera' | 'desculpa' | 'abraca' | 'conta' | 'conversa' | 'parabens' | 'nao' | 'respira' | 'ri' | 'sai' | 'grita' | 'empurra' | 'pega' | 'quieto' | 'mente' | 'sobe' | 'responde' | 'espalha' | 'apressa';
export const RUINS: Faz[] = ['ri', 'sai', 'grita', 'empurra', 'pega', 'quieto', 'mente', 'sobe', 'responde', 'espalha', 'apressa'];
export const FAZERES: Faz[] = ['chama', 'divide', 'ajuda', 'espera', 'desculpa', 'abraca', 'conta', 'conversa', 'parabens', 'nao', 'respira', ...RUINS];
export type Palquinho = 'so' | 'novo' | 'disputa' | 'caiu' | 'lanche' | 'quebrou' | 'fila' | 'raiva' | 'erro' | 'chora' | 'roda' | 'premio';
export interface Caso { id: string; idade: 0 | 1 | 2; palco: Palquinho; a: string; b: string; /** A primeira é a boa. */ op: [Faz, string][] }
/* id | a partir de que idade | cena | quem | a boa: texto; outra: texto; outra: texto */
export const CASOS: Caso[] = `
so|0|so|coelho ovelha|chama:Chamar;ri:Rir;sai:Ir embora
lanche|0|lanche|ovelha coelho|divide:Dividir;ri:Rir;sai:Ir embora
caiu|0|caiu|teo bia|ajuda:Ajudar;ri:Rir;sai:Ir embora
vez|0|disputa|coelho leao|espera:Esperar a vez;pega:Puxar;grita:Gritar
nova|0|novo|luli bia|chama:Chamar;quieto:Só olhar;sai:Ir embora
quebrei|0|quebrou|bia teo|desculpa:Pedir desculpa;mente:Esconder;sai:Correr
chora|0|chora|ovelha coelho|abraca:Abraçar;ri:Rir;sai:Ir embora
empurrou|0|fila|leao teo|conta:Contar;empurra:Empurrar;quieto:Ficar no canto
apelido|1|chora|jumento coelho|conversa:Defender;ri:Rir junto;quieto:Ficar no canto
perdi|1|premio|coelho ovelha|parabens:Dar parabéns;grita:Gritar;sai:Sair
copiar|1|erro|teo bia|ajuda:Estudar junto;mente:Deixar copiar;grita:Gritar
segredo|1|chora|ovelha coelho|conversa:Escutar;ri:Rir;espalha:Espalhar
fila|1|fila|jumento bia|espera:Esperar;pega:Passar na frente;empurra:Empurrar
errou|1|erro|coelho leao|ajuda:Ajudar;ri:Rir;espalha:Contar a todos
lapis|1|disputa|luli teo|conversa:Pedir;pega:Pegar;grita:Gritar
devagar|1|roda|tartaruga coelho|espera:Esperar;ri:Rir;apressa:Apressar
cheio|1|roda|leao ovelha|chama:Abrir espaço;sai:Ignorar;quieto:Ficar no canto
boato|2|chora|bia coelho|conversa:Falar com ela;espalha:Espalhar;mente:Aumentar
internet|2|erro|teo ovelha|conta:Contar a um adulto;responde:Responder;quieto:Esconder
muro|2|roda|leao coelho|nao:Dizer não;grita:Gritar;sobe:Subir
excluir|2|so|luli bia|chama:Chamar junto;quieto:Ficar no canto;sai:Deixar fora
culpa|2|quebrou|jumento coelho|conta:Contar a verdade;quieto:Ficar no canto;ri:Rir
inveja|2|premio|bia teo|parabens:Dar parabéns;mente:Falar mal;sai:Sair
raiva|2|raiva|leao ovelha|respira:Respirar;grita:Gritar;empurra:Empurrar`.trim().split('\n').map((l) => { const [id, i, palco, q, o] = l.split('|'), [a, b] = q.split(' '); return { id, idade: +i as Caso['idade'], palco: palco as Palquinho, a, b, op: o.split(';').map((x) => x.split(':') as [Faz, string]) }; });
/** Para cada idade: as da idade dela e as de antes. */
export const casosDe = (idade: number): Caso[] => CASOS.filter((c) => c.idade <= idade);

/* ---------- o que foi bom e o que foi difícil ---------- */
export const LEGAL: { id: string; nome: string; foto: string }[] = [
  { id: 'brincar', nome: 'Brincar', foto: './fotos/gr_bola.webp' }, { id: 'aprender', nome: 'Aprender', foto: './fotos/gr_livro.webp' }, { id: 'amigos', nome: 'Os amigos', foto: './fotos/am_abraca.webp' }, { id: 'lanche', nome: 'O lanche', foto: './fotos/b_sanduiche.webp' },
];
export const DIFICIL: { id: string; nome: string; foto: string }[] = [
  { id: 'briga', nome: 'Briguei', foto: './rostos/raiva.webp' }, { id: 'so', nome: 'Fiquei só', foto: './fotos/am_so.webp' }, { id: 'errei', nome: 'Errei algo', foto: './fotos/gr_quadro.webp' },
  { id: 'saudade', nome: 'Saudade', foto: './fotos/gr_coracao.webp' }, { id: 'machucou', nome: 'Me machucaram', foto: './fotos/gr_remedio.webp' }, { id: 'nada', nome: 'Não quero contar', foto: './fotos/am_quieto.webp' },
];
/** Três coisas boas do dia (quando ela já é adulta): contar o que deu certo deixa a gente mais contente. */
export const BOAS: { id: string; nome: string; foto: string }[] = [
  { id: 'familia', nome: 'Família', foto: './fotos/gr_filhotes.webp' }, { id: 'amigo', nome: 'Amigos', foto: './fotos/am_abraca.webp' }, { id: 'comida', nome: 'Comida', foto: './fotos/gr_pao.webp' },
  { id: 'brinca', nome: 'Brincar', foto: './fotos/gr_bola.webp' }, { id: 'escola', nome: 'Escola', foto: './fotos/gr_livro.webp' }, { id: 'casa', nome: 'Casa', foto: './fotos/casa_casinha.webp' },
  { id: 'ceu', nome: 'Natureza', foto: './fotos/gr_arvore.webp' }, { id: 'bicho', nome: 'Bichinhos', foto: './fotos/gr_gatinho.webp' }, { id: 'deus', nome: 'Deus', foto: './arte/i/orar.webp' },
];

/* ---------- desafio para amanhã ---------- */
export const DESAFIOS: { id: string; nome: string; foto: string; idade: number }[] = [
  ['chamar', 'Chamar alguém para brincar', 'am_chama', 0], ['bomdia', 'Dar bom dia a três pessoas', 'am_conversa', 0], ['dividir', 'Dividir alguma coisa', 'am_divide', 0], ['elogio', 'Falar algo bom para um amigo', 'am_parabens', 0],
  ['ajudar', 'Ajudar alguém', 'am_ajuda', 0], ['obrigado', 'Agradecer a quem me ensina', 'gr_flores', 0], ['ouvir', 'Escutar um amigo até o fim', 'am_conversa', 1], ['novo', 'Falar com um colega que fala pouco', 'am_chama', 1],
  ['desculpa', 'Pedir desculpa a alguém', 'am_desculpa', 1], ['sorrir', 'Animar quem está triste', 'am_abraca', 0], ['vez', 'Deixar alguém ir primeiro', 'am_espera', 0], ['arrumar', 'Arrumar algo sem ninguém pedir', 'gr_cesta', 1],
  ['orar', 'Orar por um amigo', 'jt_ora', 0], ['desenho', 'Dar um desenho de presente', 'jt_desenho', 0],
].map(([id, nome, f, idade]) => ({ id: id as string, nome: nome as string, foto: `./fotos/${f}.webp`, idade: idade as number }));

/* ---------- o que fica guardado ---------- */
export interface EstadoAmiga {
  /** O dia das anotações de hoje. */ dia: string; /** Ideias feitas hoje. */ fez: string[]; /** O pote de hoje já foi aberto. */ pote: boolean; /** Quantas vezes ela já chamou hoje. */ chamou: number; /** Hoje ela já convidou para conversar. */ viu: boolean;
  /** Cada dia: a carinha, o que a criança contou e quantos cuidados fizeram juntas. */ dias: Record<string, { s: Sente | ''; o: string; n: number }>;
  /** O dia em que a criança pediu para deixar um recado ao adulto. */ recado: string;
  /** Desafio aceito e em que dia; quantos já cumpriu. */ des: string; desDia: string; foi: number;
  /** Quantas coisas já fizeram juntas e quantas situações ela resolveu de primeira. */ junto: number; bem: number;
}
export const amigaNova = (): EstadoAmiga => ({ dia: '', fez: [], pote: false, chamou: 0, viu: false, dias: {}, recado: '', des: '', desDia: '', foi: 0, junto: 0, bem: 0 });
const eDia = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));
const int = (v: unknown, max: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);
const SABIDO = new Set([...LEGAL, ...DIFICIL].map((x) => x.id));
export function lerAmiga(v: unknown): EstadoAmiga {
  const s = amigaNova(); if (!v || typeof v !== 'object' || Array.isArray(v)) return s; const q = v as Record<string, unknown>;
  if (eDia(q.dia)) s.dia = q.dia; if (Array.isArray(q.fez)) s.fez = IDEIAS.map((x) => x.id).filter((x) => (q.fez as unknown[]).includes(x)); s.pote = q.pote === true; s.chamou = int(q.chamou, 99); s.viu = q.viu === true;
  if (q.dias && typeof q.dias === 'object' && !Array.isArray(q.dias)) for (const [d, x] of Object.entries(q.dias as Record<string, { s?: unknown; o?: unknown; n?: unknown }>).filter(([d, x]) => eDia(d) && x && typeof x === 'object').sort(([a], [b]) => (a < b ? -1 : 1)).slice(-GUARDA)) s.dias[d] = { s: SENTE.some((y) => y.id === x.s) ? (x.s as Sente) : '', o: SABIDO.has(x.o as string) ? (x.o as string) : '', n: int(x.n, 99) };
  if (eDia(q.recado)) s.recado = q.recado; if (DESAFIOS.some((x) => x.id === q.des) && eDia(q.desDia)) { s.des = q.des as string; s.desDia = q.desDia; } s.foi = int(q.foi, 9999); s.junto = int(q.junto, 99999); s.bem = int(q.bem, 9999);
  return s;
}
/** Quinze dias bastam para o adulto comparar uma semana com a outra. */
const GUARDA = 15;
type E = { amiga: EstadoAmiga };
/** As anotações de hoje, já com a folha virada. */
export function hojeDela(e: E, d = diaDe()): EstadoAmiga {
  const a = e.amiga; if (a.dia !== d) Object.assign(a, { dia: d, fez: [], pote: false, chamou: 0, viu: false });
  return a;
}
const folha = (a: EstadoAmiga, d: string) => { if (!a.dias[d]) { a.dias[d] = { s: '', o: '', n: 0 }; for (const x of Object.keys(a.dias).sort().slice(0, -GUARDA)) delete a.dias[x]; } return a.dias[d]; };
/** Fizeram juntas. Devolve se encheu o pote agora. */
export function fezJunto(e: E, id: string, d = diaDe()): boolean {
  const a = hojeDela(e, d); if (!a.fez.includes(id)) a.fez.push(id); a.junto++; folha(a, d).n++;
  if (a.pote || a.fez.length < POTE) return false;
  a.pote = true; return true;
}
/** A criança contou como foi o dia. */
export function contou(e: E, s: Sente, o = '', d = diaDe()): void { const f = folha(hojeDela(e, d), d); f.s = s; f.o = o; }
export const conversou = (e: E, d = diaDe()): boolean => !!e.amiga.dias[d]?.s;
/** Dia de aula: de segunda a sexta, fora das férias de verão e de julho. Fora disso ela pergunta do dia, não da escola. */
export function diaDeAula(d = new Date()): boolean { const m = d.getMonth(), s = d.getDay(); return s > 0 && s < 6 && !(m === 0 || m === 6 || (m === 11 && d.getDate() > 15)); }
/** Já dá para perguntar? Em dia de aula, depois do meio-dia; nos outros, no fim da manhã. */
export const jaDa = (d = new Date()): boolean => { const h = d.getHours() + d.getMinutes() / 60; return h >= (diaDeAula(d) ? 12 : 10.5) && h < 21; };
/** O desafio de ontem (ou de antes) está esperando a resposta. */
export const cobra = (e: E, d = diaDe()): string => (e.amiga.des && e.amiga.desDia < d ? e.amiga.des : '');
