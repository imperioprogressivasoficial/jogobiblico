/** As estações do rádio da casa. As músicas são todas de domínio público (créditos em public/creditos.html). */
export interface Estacao { id: string; nome: string; /** Nível em que ela abre. */ abre: number; cor: string; foto: string; toca: string[] }
export const ESTACOES: Estacao[] = [
  { id: 'alegria', nome: 'Alegria', abre: 1, cor: '#ffd45c', foto: 'j_banda', toca: ['casa', 'r_cidade', 'mercado', 'r_festa', 'quintal', 'r_foco', 'vila'] },
  { id: 'soninho', nome: 'Soninho', abre: 1, cor: '#b9b0f0', foto: 'gr_urso', toca: ['quarto2', 'r_estrelas', 'quarto', 'r_sol', 'quarto3'] },
  { id: 'louvor', nome: 'Louvor', abre: 2, cor: '#a8dcf5', foto: 'gr_livro', toca: ['igreja', 'r_esperanca', 'igreja2', 'r_sol'] },
  { id: 'mar', nome: 'Sol e mar', abre: 4, cor: '#8fe0d0', foto: 'gr_concha', toca: ['praia2', 'r_fogueira', 'vila2', 'banho2'] },
  { id: 'aventura', nome: 'Aventura', abre: 7, cor: '#ffb08a', foto: 'gr_escudo', toca: ['jogo3', 'r_danca', 'r_aventura', 'jogo', 'r_feliz', 'academia'] },
  { id: 'mundo', nome: 'Mundo', abre: 10, cor: '#b9e08a', foto: 'gr_globo', toca: ['jogo2', 'r_india', 'praia', 'r_eua', 'r_noruega', 'r_marujo', 'r_egito'] },
];
export const estacao = (id: string): Estacao | undefined => ESTACOES.find((x) => x.id === id);
/** O nome de cada música no visor. */
export const TITULOS: Record<string, string> = {
  casa: 'Assobio feliz', vila: 'Violãozinho', mercado: 'Dia de sol', quintal: 'Pula, pula', quarto: 'Piano mágico', quarto2: 'Jardim de noite', quarto3: 'Arco-íris', igreja: 'Graça', igreja2: 'Rio de paz',
  praia: 'Cúmbia da praia', praia2: 'Brisa boa', vila2: 'Passeio', banho2: 'Lagoa', jogo: 'Passeio alegre', jogo2: 'Tarantela', jogo3: 'Voa, aviador', academia: 'Vamos nessa',
  r_cidade: 'Cidade ao sol', r_festa: 'Celebração', r_foco: 'Ideia nova', r_estrelas: 'Estrelinhas', r_sol: 'Sol da manhã', r_esperanca: 'Esperança', r_fogueira: 'Fogueira', r_aventura: 'Grande aventura', r_danca: 'Festa na vila', r_feliz: 'Caminho feliz',
  r_india: 'Dança da Índia', r_eua: 'Banjo', r_noruega: 'Vento do norte', r_marujo: 'Canto do marujo', r_egito: 'Deserto',
};
/** De onde cada música da rádio Mundo lembra. A fala do locutor é `zeca_rp_<país>`. */
export const PAIS: Record<string, string> = { jogo2: 'italia', praia: 'colombia', r_india: 'india', r_eua: 'eua', r_noruega: 'noruega', r_marujo: 'inglaterra', r_egito: 'egito' };
export const PAISES: Record<string, string> = { italia: 'Itália', colombia: 'Colômbia', india: 'Índia', eua: 'Estados Unidos', noruega: 'Noruega', inglaterra: 'Inglaterra', egito: 'Egito' };

const r = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const BANDEIRAS: Record<string, string> = {
  italia: r(0, 0, 10, 20, '#2f9a58') + r(10, 0, 10, 20, '#fff') + r(20, 0, 10, 20, '#d8413c'),
  colombia: r(0, 0, 30, 10, '#f8cf3a') + r(0, 10, 30, 5, '#2f55a8') + r(0, 15, 30, 5, '#d2383f'),
  india: r(0, 0, 30, 6.7, '#f39a3d') + r(0, 6.7, 30, 6.6, '#fff') + r(0, 13.3, 30, 6.7, '#379150') + '<circle cx="15" cy="10" r="2.5" fill="none" stroke="#2b3f94" stroke-width=".9"/><path d="M15 7.6v4.8M12.600 10h4.800M13.300 8.300l3.400 3.400M16.700 8.300l-3.400 3.400" stroke="#2b3f94" stroke-width=".45"/>',
  eua: r(0, 0, 30, 20, '#fff') + [0, 2, 4, 6].map((k) => r(0, k * 2.86, 30, 2.86, '#cf3b45')).join('') + r(0, 0, 13, 11.4, '#35508f') + [0, 1, 2].flatMap((y) => [0, 1, 2, 3].map((x) => `<circle cx="${2 + x * 3}" cy="${2.2 + y * 3.5}" r=".8" fill="#fff"/>`)).join(''),
  noruega: r(0, 0, 30, 20, '#d2404a') + r(8, 0, 6, 20, '#fff') + r(0, 7, 30, 6, '#fff') + r(9.600, 0, 2.800, 20, '#2c4a86') + r(0, 8.600, 30, 2.800, '#2c4a86'),
  inglaterra: r(0, 0, 30, 20, '#fff') + r(12.900, 0, 4.200, 20, '#d63a40') + r(0, 7.900, 30, 4.200, '#d63a40'),
  egito: r(0, 0, 30, 6.700, '#d23c40') + r(0, 6.700, 30, 6.600, '#fff') + r(0, 13.300, 30, 6.700, '#3a2f2c') + '<path d="M15 7.400c-2.200.1-2.800 1.300-2.500 2.600l1 .3-.4 2.200h3.800l-.4-2.200 1-.3c.3-1.300-.3-2.500-2.500-2.600z" fill="#d9a637"/>',
};
export const bandeira = (p: string): string => `<svg class="bandeira" viewBox="0 0 30 20" aria-hidden="true">${BANDEIRAS[p] ?? ''}</svg>`;

export interface EstadoRadio { /** Estação ligada; vazio, cada lugar toca a sua música. */ toca: string; /** Estações que ela já ouviu. */ ouviu: string[]; /** Países que a criança já acertou. */ sabe: string[] }
export const radioNovo = (): EstadoRadio => ({ toca: '', ouviu: [], sabe: [] });
export function lerRadio(q: unknown): EstadoRadio {
  const s = (q && typeof q === 'object' ? q : {}) as Partial<EstadoRadio>, so = (v: unknown, vale: (x: string) => boolean): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && vale(x)))] : []);
  return { toca: typeof s.toca === 'string' && estacao(s.toca) ? s.toca : '', ouviu: so(s.ouviu, (x) => !!estacao(x)), sabe: so(s.sabe, (x) => Object.hasOwn(PAISES, x)) };
}
