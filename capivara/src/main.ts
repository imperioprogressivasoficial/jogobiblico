import { nomeLimpo, seguro } from './texto';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/lilita-one/latin-400.css';
import './estilo.css';
import './bichos.css';
import * as THREE from 'three';
import { abreAmigos, temNovidade } from './povo/amigos';
import { NOME_TEMPO, agora as ceuDeAgora, pede as pedeTempo } from './estacao';
import { CaixaRedonda as RoundedBoxGeometry } from './leve/caixa';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Capivara, type Ato } from './capivara';
// os cenários vêm antes das roupas: as cores da casinha precisam estar prontas quando a vila monta
import { LUGARES, MENU, carregarModelos, comidaNaMao, maisComidas, pintaCozinha, modelo, montar, roupa, type Lugar } from './cenarios';
import { Armario } from './vestir';
import { PESO } from './estampas';
import { ROUPAS, achaRoupa, poeCriadas, chegaram, daParte } from './catalogo';
import { foto, fechaEstudio, traca, usaCorpo, tira as tiraRoupa } from './foto';
import { Loja } from './loja';
import { Atelie } from './atelie';
import { costura } from './atelie-lugar';
import { limpaLixeira, lixeira, perfilDeAgora, AMIGOS, CASAS, COMIDAS, CORES, VEICULOS, MEDIDAS, SEDE, proximoVerso, totalVersos, NIVEL_MAX, comeco, douradas, entrar, espiar, faltaNivel, gastar, gravar, ler, nivel, novoPerfil, perfis, renomeia, mexeNoSalvo, type Medida, type Parte, FASES, engorda, faixa, fase, passou, rende } from './dados';
import { ajudas } from './ajudas';
import { fe } from './fe/fe';
import { portas } from './avenida/portas';
import { LUGAR_ABERTO, abrem, marcos, trancado } from './estrada';
import { surpresas as esconde } from './surpresas/surpresas';
import { vivo as cenarioVivo } from './vivo/vivo';
import * as achadosLista from './descobertas/lista';
import * as achadosPlano from './descobertas/plano';
import { folha } from './descobertas/folhas';
import { descobertas } from './descobertas/esconde';
import { figura } from './descobertas/caderno';
import { FICHAS as ESPECIAIS } from './surpresas/lista';
import { PETS, mascote } from './mascote';
import { contrata, type Mesa } from './palco';
import { ligaMusica, lerAjustes, telaAjustes } from './ajustes';
import FALAS from './falas.json';
import { aoBaixar } from './baixa';
import { ligaDupla } from './dupla/ligar';
import { Estudio } from './estudio';
import { Casinha } from './casinha/casinha';
import { FOTOS_OFICINA, giroFoto, pecaFoto } from './oficina/enfeita';
import { logoDeHoje, Festas } from './festas/festas';
import { ROUPAS_FESTA, festaDoDia } from './festas/temas';
import { Povo } from './povo/povo';
import { tarefasDosMoradores } from './povo/tarefas';
import { Soltos } from './soltos/soltos';
import { chao } from './ocupa';
import { buscaPovo } from './povo/bicho';
import { ligaDia } from './dia';
import * as horario from './relogio';
import { professora } from './escola/professora';
import { Momentos } from './escola/momentos';
import * as aulas from './escola/aulas';
import { TAMANHO } from './escola/trilha';
import { Filme } from './filme';
import { Espuma } from './espuma';
import { Mexe, type Palco } from './mexe';
import { Rotina, escova } from './rotina';
import { EMOCOES, Emocoes, type Emocao } from './emocoes';
import { telaPainel } from './painel';
import * as dinheiro from './dinheiro';
import { bauPronto, cansou, LANCHE, MISSAO, paga, presenteEstrela, presenteNivel } from './dinheiro';
import { meta, porque, telaGanhar, type Rumo } from './ganhar';
import { retratosDia } from './objetos-dia';
import { justa, retratosMedico } from './medico/pecas';
import { Consulta } from './medico/consulta';
import { Horta } from './horta/horta';
import { retratosHorta } from './horta/pecas';
import { chamaHorta } from './horta/dados';
import { PlacaHorta } from './horta/placa';
import { minhaBarraca } from './barraca/barraca';
import { meuNegocio } from './negocio/negocio';
import { rua as ruaNova } from './casas/casas';
import { FOTOS_CASA, retratosCasa } from './casas/modelos';
import * as negocios from './negocio/dados';
import * as casasDados from './casas/dados';
import { papelDele } from './principe/papel';
import { casaCuidada } from './cuida/cuida';
import { FOTOS_CUIDA, retratosCuida } from './cuida/pecas';
import { FOTOS_MISSOES, coisa as coisaDaMissao, retratosMissoes } from './missoes/coisas';
import { FOTOS_MEDALHAS, retratosMedalhas } from './parede/arte';
import { cozinhaDeCasa } from './receitas/receitas';
import { casasDosAmigos } from './visitas/visitas';
import * as visitasRegras from './visitas/dados';
import { aniversario } from './niver/aniver';
import * as niverRegras from './niver/dados';
import { amiga } from './amiga/amiga';
import * as amigaRegras from './amiga/dados';
import { metades } from './brigas/coisas';
import { FOTOS_NIVER, retratosNiver } from './niver/pecas';
import { FOTOS_RECEITAS, retratosReceitas } from './receitas/pecas';
import { FOTOS_AMIGOS, retratosAmigos } from './visitas/coisas';
import * as receitasRegras from './receitas/dados';
import { alas } from './alas/alas';
import { paredeDoQuarto } from './parede/parede';
import { FOTOS_VISITAS, retratosVisitas } from './cuida/visitas';
import { TRILHAS } from './cuida/trilhas';
import * as cuidaDados from './cuida/dados';
import { sonhos as mundoDosSonhos } from './sonhos/sonhos';
import { radioDaCasa } from './radio/radio';
import { tvDoQuarto } from './tv/tv';
import { raposaDoSusto } from './raposa/raposa';
import { passeiosDaIlha } from './passeios/passeios';
import { maquinaDoTempo } from './tempo/tempo';
import { larDela } from './lar/lar';
import { mora } from './lar/dados';
import { MUNDO_DO_LAR } from './lar/quintal';
import { missoesGrandes } from './missoes/missoes';
import { buscaPrincipe, comoBicho } from './principe/ator';
import * as gente from './gente/ator';
import { principeDaCasa } from './principe/historia';
import * as grandesDados from './missoes/dados';
import { convite } from './missoes/dados';
import { GRANDES } from './missoes/lista';
import { retratosBarraca } from './barraca/pecas';
import { Saude } from './saude';
import { retratosPremios } from './premios-arte';
import * as premios from './premios';
import { telaAdulto, telaPasse } from './passe';
import { passe } from './compra';
import { Colheradas, Mamadeira, PAPINHAS, mamadeira, papinha } from './mamadeira';
import { atualiza } from './atual';
import { Camarim, botaoMaquia } from './maquiagem';
import { Aula } from './aula';
import { copo, ehBebida, Goles } from './bebida';
import { figurinhas, ligaFigurinhas, perguntaIdade, retratoDe, telaJogador } from './entrada';
import { pergunta, relogio as relogioDesenho } from './escola/perguntas';
import { brinquedos } from './brinquedos/brinquedos';
import { diaDe, DEGRAUS, FIGURAS, contaUso, saber } from './esperto';
import { painel as telaPais, porta } from './pais';
import { apertoLembrado, festanca, lembra, naMao as graficoNaMao, nivelDe, palpite, peloAparelho, perfil, PISO, type Forca } from './forca';
import { adianta, fotosProntas } from './leve/fotos';
import { aquece, Faxina } from './leve/aos-poucos';
import { Medidor } from './leve/medidor';
import { sombraDoQueAparece } from './leve/fatias';
import { economia } from './festas/obra';
import { GRAFICOS, contaTempo, libera, mudaOpcao, opcoes, treme, type Motivo } from './opcoes';
import { jaTenhoConta, telaContas } from './contas';
import * as nuvem from './conta/nuvem';
import './sentir.css';
import { ACABA, DENTADAS, Mordida, polpa } from './mordida';
import { I } from './icones';
import { mochila } from './mochila';
import { premiar } from './premiar';
import { novidades } from './novidades';
import { JOGOS } from './jogos/lista';
import { joguinhos, type Rodando } from './jogos/nucleo';
import { contaMoedas, voaMoedas } from './moeda';
import { passagem, type Tema } from './passagem';
import { retratosParque } from './parque/pecas';
import { BRINQUEDOS, Parque } from './parque/parque';
import { Academia } from './academia/academia';
import type { Praca } from './academia/lugar';
import { querMexer } from './academia/energia';
import { retratosAcademia } from './academia/pecas';
import { maquininha, xis } from './xis';
import { Pinca } from './mapa/pinca';
import './mapa/mapa.css';
import { jonasNoMar } from './praia/bichos';
import { MODELOS, pronto as castelao } from './praia/castelos';
import { faz as fazAreia, retratosPraia } from './praia/pecas';
import { retratosPiratas } from './praia/piratas/nau';
import { Praia } from './praia/praia';
import { NOME_PREDIO, passeio } from './passeio';
import { Som } from './som';
import { fica, nasce as surge, passaSurge, some } from './surge';
import { Brinquedoteca } from './shopping/brinca';
import { retratosShopping, retratosSorvete } from './shopping/pecas';
import { retratosBrinquedos } from './shopping/brinquedos';
import { Shopping } from './shopping/shopping';
import { sonoriza } from './toques';
import { DOCES, Educa, type Dica } from './educa';
import * as aprende from './aprende';
import { Conversa, PERGUNTAS } from './conversa';
import * as cofre from './cofre';
import { Vigilia } from './vigilia';
import { carinho, comeu, papo, saco, varia } from './variar';
import * as variar from './variar';
import { Anjinho, ANJOS, buscaAnjos } from './anjos';
import { gaveta, topoGuardado } from './gaveta';
import { Geladeira } from './geladeira';
import { Maos } from './maos';
import { Vidro } from './vidro';
import { faltaNoite, orouHoje, visto } from './arrumar';
import { TROFEUS, doDia, prontas, temPremio, aoVer, viu } from './jornada';
import { FOTOS_PREDIO, PREDIOS, retratosPredios, acendeCasas, casa, naBarraca, veiculo, type Predio } from './vila';

const NOMES: Record<Lugar, string> = { cozinha: 'Cozinha', banho: 'Banho', quintal: 'Quintal', horta: 'Horta', quarto: 'Quarto', vila: 'Passear', igreja: 'Igreja', medico: 'Médico', escola: 'Escola', mercado: 'Mercado', parque: 'Parquinho', academia: 'Academia', atelie: 'Ateliê', praia: 'Praia', shopping: 'Shopping' };
/** Onde ela estava no quadro passado. */
const ondeIa = new THREE.Vector3();
/** Quanto chão ela e os amigos ocupam agora: quem anda por perto desvia. */
function ocupa(dt: number): void {
  chao.quadro(lugar);
  const { position: p, scale: s, rotation: g } = capi.raiz, longe = lugar === 'vila' ? rua?.longe ?? 0 : 0, r = capi.assento.y > 0 && lugar === 'vila' ? 0.52 : (0.56 + (1 - capi.tamanho) * 0.45) * s.x * capi.tamanho * (1 + Math.max(0, e.peso) * (lugar === 'academia' ? 0.55 : 0.3)); // bebê é mais cabeçuda
  if (capi.raiz.visible) {
    chao.aqui(capi, p.x + longe, p.z, r);
    // andando, ela pede licença um pouco antes de chegar
    const passeia = !!rua?.andando, d = Math.max(dt, 0.004), vx = passeia ? Math.sin(g.y) : (p.x - ondeIa.x) / d, vz = passeia ? Math.cos(g.y) : (p.z - ondeIa.z) / d, v = Math.hypot(vx, vz);
    if (v > 0.25 && v < 8) { const q = passeia ? 0.55 : Math.min(0.55, 0.9 / v); chao.aqui(ondeIa, p.x + longe + vx * q, p.z + vz * q, r); }
    ondeIa.copy(p);
  }
  for (const a of turma.values()) if (a.raiz.visible && a.raiz.parent) chao.aqui(a, a.raiz.position.x, a.raiz.position.z, 0.56 * a.raiz.scale.x);
}
/** Onde os amigos aparecem. */
const comAmigos = (l: Lugar) => !dupla.ativa && (l === 'quintal' || l === 'igreja' || l === 'escola' || l === 'parque' || l === 'praia');
const naRua = (l: Lugar) => (MENU.indexOf(l) < 0 && l !== 'horta') || l === 'vila';
const MEDE: Partial<Record<Lugar, Medida>> = { cozinha: 'fome', banho: 'banho', quintal: 'alegria', quarto: 'sono' };
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;

const e = ler();
const som = new Som(lerAjustes());
const capi = new Capivara();
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- cena ---------- */
const tela = $<HTMLCanvasElement>('#tela');
// tela sem transparência: o pelo usa a transparência só para suavizar os fios
const gl = tela.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
if (!gl) {
  document.body.innerHTML = '<p style="padding:30vh 32px 0;text-align:center;font-size:22px">Este aparelho não conseguiu mostrar o jogo em 3D. Atualize o navegador e tente de novo.</p>';
  throw new Error('sem WebGL2');
}
const rend = new THREE.WebGLRenderer({ canvas: tela, context: gl });
rend.localClippingEnabled = true; // a casa em obra é cortada na altura da parede (casas/modelos.ts); sem cortes, não custa nada
let novas: ReturnType<typeof novidades> | undefined;
let premiados: ReturnType<typeof premiar> | undefined; // a roleta e o presente do lado da tela (nasce depois da mochila)
let forca: Forca = palpite(gl);
economia.leve = !forca;
let nitidez = Math.min(devicePixelRatio, perfil(forca).nitidez);
rend.setPixelRatio(nitidez);
rend.shadowMap.enabled = true;
rend.shadowMap.type = THREE.PCFShadowMap;
rend.toneMapping = THREE.NeutralToneMapping;
rend.toneMappingExposure = 0.8;
const cena = new THREE.Scene();
const pm = new THREE.PMREMGenerator(rend);
cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
cena.environmentIntensity = 0.3;
const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
const ceu = new THREE.HemisphereLight(0xffffff, 0xd9a06a, 0.75);
const sol = new THREE.DirectionalLight(0xfff1dc, 2.5);
sol.position.set(-2.6, 5.2, 4.6);
sol.target.position.set(0, 0.8, 0);
sol.castShadow = true;
sol.shadow.mapSize.setScalar(perfil(forca).sombra);
Object.assign(sol.shadow.camera, { left: -3.6, right: 3.6, top: 4, bottom: -2.4, near: 0.5, far: 16 });
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.03;
cena.add(ceu, sol, sol.target);

let cenarios: ReturnType<typeof montar>;
/** O fundo vivo: cada coisa do cômodo responde ao toque. */
let mexe: Mexe;
let rotina: Rotina;
let emocoes: Emocoes;
let camarim: Camarim;
/** Cômodos da casa, onde os sentimentos aparecem. */
const CASA: Lugar[] = ['cozinha', 'banho', 'quarto', 'quintal'];
const teste = new URLSearchParams(location.search).has('teste');
let festas: Festas | null = null;
let povo: Povo | null = null;
/** O joguinho que um morador pediu no meio da história. */
let ajudinha: ReturnType<typeof tarefasDosMoradores> | null = null;
let soltos: Soltos | null = null;
let casinha: Casinha | null = null;
let lugar: Lugar = 'cozinha';
let dormindo = false;
let escuro = 0;
let pronto = false;
/** Filme de abertura, enquanto estiver na tela. */
let filme: Filme | null = null;
let quadro = 1;

/* corpo simplificado, só para saber onde o dedo encosta */
const alvo = new THREE.Group();
const bola = (y: number, r: [number, number, number], z = 0) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial());
  m.scale.set(...r);
  m.position.set(0, y, z);
  alvo.add(m);
};
bola(0.62, [0.68, 0.64, 0.56]);
bola(1.4, [0.54, 0.52, 0.5]);
bola(1.28, [0.35, 0.28, 0.4], 0.38);
alvo.visible = false;
capi.raiz.add(alvo);
cena.add(capi.raiz);

/* ---------- partículas ---------- */
interface Gota { m: THREE.Mesh; v: THREE.Vector3; vida: number; total: number; peso: number; tam: number }
const gotas: Gota[] = [];
const esfera = new THREE.SphereGeometry(1, 12, 9);
const mats = {
  espuma: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, emissive: 0x9fb8c8, emissiveIntensity: 0.18 }),
  bolha: new THREE.MeshPhysicalMaterial({ color: 0xd7f4ff, transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1 }),
  agua: new THREE.MeshStandardMaterial({ color: 0x7ed3f4, transparent: true, opacity: 0.8, roughness: 0.1 }),
  coracao: new THREE.MeshStandardMaterial({ color: 0xff5e7a, roughness: 0.4, emissive: 0xff3b62, emissiveIntensity: 0.25 }),
  migalha: new THREE.MeshStandardMaterial({ color: 0xffa63d, roughness: 0.6 }),
  brilho: new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.4, emissive: 0xffb400, emissiveIntensity: 0.35 }),
  mosca: new THREE.MeshStandardMaterial({ color: 0x3b3a36, roughness: 0.7 }),
};
const formaC = new THREE.Shape();
formaC.moveTo(0, -0.9);
formaC.bezierCurveTo(-1.5, 0.1, -1, 1.2, 0, 0.45);
formaC.bezierCurveTo(1, 1.2, 1.5, 0.1, 0, -0.9);
const geoC = new THREE.ExtrudeGeometry(formaC, { depth: 0.25, bevelSize: 0.14, bevelThickness: 0.14, bevelSegments: 4, curveSegments: 14 });
geoC.center();

const formaE = new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.sin((i * Math.PI) / 5), Math.cos((i * Math.PI) / 5)).multiplyScalar(i % 2 ? 0.45 : 1)));
const geoE = new THREE.ExtrudeGeometry(formaE, { depth: 0.2, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 });
geoE.center();

const formaL = new THREE.Shape();
formaL.absarc(0, 0, 1, 0.75, 5.53, false);
formaL.absarc(0.55, 0, 0.73, 4.42, 1.86, true);
const geoL = new THREE.ExtrudeGeometry(formaL, { depth: 0.25, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 4, curveSegments: 28 });
geoL.center();

function solta(tipo: keyof typeof mats, p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso = 0): void {
  if (gotas.length > 130) return;
  const m = new THREE.Mesh(tipo === 'coracao' ? geoC : tipo === 'brilho' ? geoE : esfera, mats[tipo]);
  m.position.copy(p);
  m.scale.setScalar(tam * 0.12);
  cena.add(m);
  gotas.push({ m, v, vida, total: vida, peso, tam });
}
const sorte = (a: number) => (Math.random() - 0.5) * a;
function coracoes(n: number): void {
  som.faz('coracao');
  const s = capi.raiz.scale.y;
  for (let i = festanca(n); i-- > 0;) solta('coracao', capi.raiz.position.clone().add(new THREE.Vector3(sorte(1.3), 1.6 + sorte(0.5), 0.75).multiplyScalar(s)), 0.065 + Math.random() * 0.04, new THREE.Vector3(sorte(0.5), 0.8 + Math.random() * 0.5, 0), 1.2);
}

/** Estrelinhas saindo dela para todo lado. */
function brilhos(n: number): void {
  const s = capi.raiz.scale.y * capi.tamanho;
  for (let i = festanca(n); i-- > 0;) { const a = Math.random() * 6.28; solta('brilho', capi.raiz.position.clone().add(new THREE.Vector3(Math.cos(a) * 0.7, 0.5 + Math.random() * 1.3, 0.5 + Math.sin(a) * 0.3).multiplyScalar(s)), 0.05 + Math.random() * 0.05, new THREE.Vector3(Math.cos(a) * 1.1, 0.7 + Math.random(), 0.2), 1.1, 1.2); }
  som.brilho();
}
/** Mosquinhas em volta quando está muito suja. */
const moscas = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(esfera, mats.mosca); m.scale.setScalar(0.026); m.visible = false; cena.add(m); return m; });
function voaMoscas(t: number): void {
  const tem = e.banho < 22 && !inicio && !filme && !jogo && !dormindo && lugar !== 'vila' && !temEspuma();
  const s = capi.tamanho;
  if (tem) som.faz('mosca');
  moscas.forEach((m, i) => {
    m.visible = tem;
    const a = t * (2.1 + i * 0.5) + i * 2.1;
    m.position.set(capi.raiz.position.x + Math.cos(a) * 0.72 * s, (1.25 + i * 0.22 + Math.sin(t * 5 + i) * 0.1) * s, 0.35 + Math.sin(a) * 0.45);
  });
}

let espuma: Espuma | null = null;
const temEspuma = () => (espuma?.n ?? 0) > 0;
const semEspuma = () => espuma?.limpa();

/* ---------- interface ---------- */
/** Família de ícones do jogo (public/arte/i). */
const arte = (id: string) => `./arte/i/${id}.webp`;
$('#ui').innerHTML = `
  <header>
    <div class="linha">
      <button class="nivel" id="b-fase" aria-label="Como estou crescendo"><b><img src="${arte('nivel')}" alt=""><span id="nv"></span></b><span><strong id="nome"></strong><em id="fase"></em><i><u id="xp"></u></i></span></button>
      <button class="moedas" id="b-moedas" aria-label="Ganhar moedas">${I.moeda}<b id="moedas"></b></button>
      <button class="redondo" id="b-loja" aria-label="Roupinhas"><img src="${arte('loja')}" alt=""></button>
      <button class="redondo" id="b-ajustes" aria-label="Configurações"><img src="${arte('ajustes')}" alt=""></button>
    </div>
  </header>
  <div id="placas"></div>
  <div id="fala"></div>
  <div id="aviso"></div>
  <div id="dentes"><span><i></i></span><button class="acao verde" id="b-escovou"><span>Pronto</span></button></div>
  <div id="placar"><div id="meta"><img alt=""><i><u></u></i><b></b></div><b id="pontos">0</b><button class="redondo" id="b-sair" aria-label="Parar de jogar">${I.fechar}</button></div>
  <footer>
    <button class="seta" id="b-antes" aria-label="Comidas de antes"></button><button class="seta" id="b-depois" aria-label="Mais comidas"></button>
    <div id="bandeja"></div>
    <nav>${MENU.map((l) => `<button data-lugar="${l}"><i><img src="${arte(l)}" alt="">${MEDIDAS.filter((m) => MEDE[l] === m || (m === 'sede' && l === 'cozinha')).map((m) => `<s class="medida ${m}" id="m-${m}"><img src="${arte(m === 'sede' ? 'agua' : m)}" alt=""></s>`).join('')}</i><span>${NOMES[l]}</span></button>`).join('')}</nav>
  </footer>
  <div id="foco"></div>
  <div id="aula"></div>
  <div id="mao">${I.mao}</div>
  <div id="noite"></div>
  <div id="clarao"></div>
  <div id="janela"></div>`;

// as figuras dos itens já vêm prontas (testes/fotos.cjs tira de novo); só um item novo, sem figura, é fotografado na hora
const fotos: Record<string, string> = fotosProntas();
function fotografa(lista?: [string, THREE.Object3D, number][], so?: string[]): void {
  const eraLeve = economia.leve;
  economia.leve = false; // a figura é tirada uma vez só: sai sempre lisinha
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(224, 224, false);
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 0.8;
  const s = new THREE.Scene();
  const pg = new THREE.PMREMGenerator(r);
  s.environment = pg.fromScene(new RoomEnvironment(), 0.04).texture;
  s.environmentIntensity = 0.7;
  const luz = new THREE.DirectionalLight(0xffffff, 2.6);
  luz.position.set(-2, 3, 4);
  s.add(luz);
  const c = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
  const tira = (id: string, o: THREE.Object3D, rx = 0.3, ry = -0.5, caixa?: THREE.Box3) => {
    if (so && !so.includes(id)) return;
    const g = new THREE.Group();
    const cx = caixa ?? new THREE.Box3().setFromObject(o);
    const meio = cx.getCenter(v3());
    const raio = cx.getSize(v3()).length() / 2;
    o.position.sub(meio);
    g.add(o);
    g.rotation.set(rx, ry, 0);
    s.add(g);
    c.position.set(0, 0, raio / Math.sin(0.215));
    r.render(s, c);
    fotos[id] = r.domElement.toDataURL('image/png');
    s.remove(g);
  };
  const fim = () => { economia.leve = eraLeve; pg.dispose(); r.dispose(); r.forceContextLoss(); };
  if (lista) { for (const [id, o, ry] of lista) tira(id, o, 0.2, ry); fim(); return; }
  for (const f of COMIDAS) tira(f.id, ehBebida(f.id) ? copo(f.id) : modelo(`c_${f.id}`), ['prato', 'ovo'].includes(f.id) ? 0.75 : 0.2); // o que é baixinho se vê mais de cima
  tira('cacto', modelo('c_cacto'));
  for (const j of JOGOS) if (j.objeto) tira(`j_${j.id}`, j.objeto());
  for (const f of VEICULOS) tira(`v_${f.id}`, veiculo(f.id).obj, 0.3, -0.75);
  for (const id of FOTOS_OFICINA) if (!so || so.includes(id)) tira(id, pecaFoto(id), 0.2, giroFoto(id));
  for (const f of CASAS) tira(`casa_${f.id}`, casa({ ...e.casa, modelo: f.id }), 0.12, -0.4);
  tira('p_arbusto', modelo('n_bush_a'), 0.12, 0.2);
  tira('p_arbusto2', modelo('n_bush_b'), 0.12, -0.4);
  tira('p_flor', modelo('n_flower_a'), 0.35, 0.2);
  tira('p_flor2', modelo('n_flower_b'), 0.35, -0.3);
  tira('p_pinheiro', modelo('n_pine_a'), 0.08, 0);
  tira('p_cesta', modelo('shoppingbasket'), 0.35, -0.5);
  tira('p_carrinho', modelo('shoppingcart'), 0.2, -0.7);
  for (const [n, o] of costura()) tira(n, o, 0.3, -0.4);
  tira('p_estrela', new THREE.Mesh(geoE, mats.brilho), 0, -0.3);
  tira('q_camera', fazAreia(maquininha), 0.18, -0.35);
  for (const f of ROUPAS_FESTA) tira(`r_${f.id}`, roupa(f.id), 0.22, -0.35);
  tira('esponja', esponja());
  tira('escova', escova());
  for (const [id, o, ry] of retratosParque()) tira(`q_${id}`, o, 0.2, ry);
  for (const [id, o, ry] of retratosAcademia()) tira(`a_${id}`, o, 0.2, ry);
  for (const [id, o, ry] of retratosShopping()) tira(id, o, 0.2, ry);
  for (const [id, o, ry] of retratosPraia()) tira(`q_${id}`, o, 0.35, ry);
  tira('q_salva', jonasNoMar(), 0.12, -0.3);
  for (const [id, o, ry] of retratosPiratas()) tira(`q_pi_${id}`, o, id.startsWith('f_') ? 0.12 : 0.3, ry);
  for (const m of MODELOS) tira(`q_c_${m.id}`, fazAreia((o) => castelao(o, m)), 0.35, -0.25);
  for (const [id, o, ry, rx] of [...retratosMedico(), ...retratosHorta(), ...retratosBarraca()]) if (!so || so.includes(id)) tira(id, o, rx, ry, justa(o, rx, ry, id.startsWith('h_a_') ? 1.3 : undefined));
  if (!so || so.some((x) => FOTOS_NIVER.includes(x))) for (const [id, o, ry, rx] of retratosNiver(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => FOTOS_VISITAS.includes(x))) for (const [id, o, ry, rx] of retratosVisitas(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => FOTOS_CUIDA.includes(x))) for (const [id, o, ry, rx] of retratosCuida(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => FOTOS_AMIGOS.includes(x))) for (const [id, o, ry, rx] of retratosAmigos(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => FOTOS_RECEITAS.includes(x))) for (const [id, o, ry, rx] of retratosReceitas(receitasRegras.enfeitesDe, so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => FOTOS_MEDALHAS.includes(x))) for (const [id, o, ry, rx] of retratosMedalhas(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => FOTOS_MISSOES.includes(x))) for (const [id, o, ry, rx] of retratosMissoes(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => FOTOS_CASA.includes(x))) for (const [id, o, ry, rx] of retratosCasa(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  if (!so || so.some((x) => x.startsWith('pr_'))) for (const [id, o, ry, rx] of retratosPredios(so)) tira(id, o, rx, ry, justa(o, rx, ry));
  for (const [id, o, ry, rx] of retratosDia()) tira(id, o, rx ?? 0.26, ry);
  for (const [id, o, ry] of retratosPremios()) tira(id, o, id === 'd_presente' ? 0.26 : 0.1, ry);
  tira('i_quintal', modelo('n_tree_a'), 0.1, 0.3);
  tira('ducha', ducha(), 0.1, -0.6);
  fim();
}

function esponja(): THREE.Object3D {
  const g = new THREE.Group();
  const a = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.2, 0.28, 4, 0.06), new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 1 }));
  const b = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.09, 0.28, 3, 0.03), new THREE.MeshStandardMaterial({ color: 0x43b97f, roughness: 1 }));
  b.position.y = -0.11;
  g.add(a, b);
  return g;
}
function ducha(): THREE.Object3D {
  const g = new THREE.Group();
  const br = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const az = new THREE.MeshStandardMaterial({ color: 0x48b4e6, roughness: 0.4 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.23, 0.13, 28), br);
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 28), az);
  f.position.y = -0.07;
  const cabo = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.42, 6, 14), br);
  cabo.position.set(0.24, 0.16, 0);
  cabo.rotation.z = -1.05;
  g.add(c, f, cabo);
  return g;
}

function pinta(): void {
  $('#nome').textContent = e.nome || 'Capibara';
  $('#b-fase').classList.toggle('longo', e.nome.length > 6);
  $('#nv').textContent = String(nivel(e.xp));
  $('#fase').textContent = nomeFase();
  $('#xp').style.width = `${faltaNivel(e.xp) * 100}%`;
  contaMoedas(e.moedas);
  olhaMissoes();
  $('#b-moedas').classList.toggle('chama', e.aprendeu && chamaMoeda());
  premiados?.pinta(); novas?.pinta();
  document.body.classList.toggle('mexer', querMexer(e));
  for (const m of MEDIDAS) {
    const d = $(`#m-${m}`);
    d.style.setProperty('--anel-cheio', (Math.max(3, e[m]) / 100).toFixed(3));
    d.classList.toggle('baixa', e[m] < 30);
  }
  document.querySelectorAll<HTMLElement>('nav button').forEach((b) => {
    const l = b.dataset.lugar as Lugar;
    b.classList.toggle('ativo', l === lugar || (l === 'vila' && naRua(lugar)) || (l === 'quintal' && lugar === 'horta'));
    const m = MEDE[l];
    b.classList.toggle('chama', (l !== lugar && !!m && (e[m] < 30 || (m === 'fome' && e.sede < 30))) || (l === 'vila' && !naRua(lugar) && querMexer(e)));
  });
}

let falaFim = 0;
type Quem = keyof typeof FALAS;
const um = (...ids: string[]) => saco(ids.join(), [...new Set(ids)]);
/** Mostra o balão, fala com voz e mexe a boquinha. */
function fala(id: string, quem: Quem = 'capi', semBalao = false): Promise<number> {
  if (quem === 'capi') id = varia(id);
  const t = (quem === 'capi' && e.sexo === 'menino' && (FALAS.capim as Record<string, string>)[id]) || (FALAS[quem] as Record<string, string>)[id];
  const lido = 1.3 + t.length * 0.062;
  const boca = quem === 'capi' ? capi : amigos.find((a) => a.especie === quem) ?? turma.get(quem);
  pede = Math.max(pede, 9);
  // se alguém ainda está falando, o balão espera junto com a voz (a fila é do som.ts)
  const comeca = () => {
    const b = $('#fala');
    b.textContent = t;
    b.className = semBalao ? '' : `on ${quem}`;
    const dele = quem === 'povo' && /^(crisinhe|leleco|tom)_/.exec(id)?.[1]; if (dele) b.dataset.nome = dele[0].toUpperCase() + dele.slice(1);
    capi.falar(0);
    amigos.forEach((a) => a.falar(0));
    falaFim = performance.now() + lido * 1000;
    boca?.falar(lido - 0.8);
  };
  return som.fala(`${quem === 'capi' && e.sexo === 'menino' ? 'capim' : quem}_${id}`, quem === 'capi' && !filme && e.nome ? [1.05, 1.02, 1][fase(e.xp)] : 1, comeca).then((d) => {
    if (d) { falaFim = performance.now() + (d + 0.7) * 1000; boca?.falar(d); }
    return d || lido;
  });
}

/** O latido do Príncipe no balão de casa: só o som escrito, sem voz de gente. */
function baloDeLatido(t: string, seg: number): void { const b = $('#fala'); b.textContent = t; b.className = 'on povo'; b.dataset.nome = 'Príncipe'; falaFim = performance.now() + (seg + 0.5) * 1000; }

/* ---------- amigos ---------- */
const amigos: Capivara[] = [];
/** Amigos que já vieram no filme de abertura. */
const turma = new Map<string, Capivara>();
const chamando = new Set<string>();
const LUGAR_AMIGO: Record<string, [number, number, number]> = { ovelha: [-1.44, -0.04, 0.55], coelho: [1.44, -0.04, 0.52], leao: [-1.78, -1.0, 0.72], jumento: [1.76, -1.0, 0.74] };
/** Com ela gordinha eles ficam um pouco mais longe, por causa dos braços. */
const xAmigo = (id: string): number => LUGAR_AMIGO[id][0] * (1 + 0.09 * Math.max(0, e.peso)) * (lugar === 'igreja' ? 0.93 : lugar === 'escola' && id === 'jumento' ? 1.1 : 1); // longe do banco da igreja, e da professora
async function trazAmigo(id: (typeof AMIGOS)[number]['id']): Promise<Capivara> {
  const b = new Capivara(id);
  await b.carregar(`./modelos/${id}.bin`);
  return b;
}
async function chamaAmigos(): Promise<void> {
  for (const a of AMIGOS) {
    if (nivel(e.xp) < a.nivel || chamando.has(a.id)) continue;
    chamando.add(a.id);
    try {
      const b = turma.get(a.id) ?? await trazAmigo(a.id);
      const [, z, s] = LUGAR_AMIGO[a.id], x = xAmigo(a.id);
      b.raiz.position.set(x, 0, z);
      b.raiz.scale.setScalar(s);
      b.raiz.rotation.y = -x * 0.22;
      b.humor = 'feliz';
      b.raiz.visible = comAmigos(lugar) && !jogo;
      cena.add(b.raiz);
      amigos.push(b);
      if (b.raiz.visible) surge(b.raiz, 0.4);
      enquadra(pronto ? 0.8 : 0);
      b.pelagem(perfil(forca).amigos);
    } catch { chamando.delete(a.id); }
  }
}
function tocaAmigo(): boolean {
  if (ajuda?.toca(raio.ray) || pet?.toca(raio.ray)) return true;
  if (!comAmigos(lugar) || jogo) return false;
  const caixa = new THREE.Box3();
  const perto = amigos.filter((a) => raio.ray.intersectsBox(caixa.setFromCenterAndSize(a.raiz.position.clone().setY(a.raiz.scale.y), new THREE.Vector3(1.15, 2.1, 1).multiplyScalar(a.raiz.scale.y))))
    .sort((a, b) => b.raiz.position.z - a.raiz.position.z)[0];
  if (!perto || perto.especie === 'capi') return false;
  perto.pular();
  perto.acenar();
  som.amigo(perto.especie);
  ganha('alegria', 3);
  const vez = (visita[perto.especie] = (visita[perto.especie] ?? -1) + 1);
  void fala(['oi', 'a', 'b'][vez % 3], perto.especie);
  return true;
}
const visita: Record<string, number> = {};
/** Na rua ela aparece pequena: menos camadas de pelo, e a cidade fica leve. */
const daRua = (l: Lugar): number => Math.ceil((aperto > 1 ? 3 : perfil(forca).ela) * (l === 'vila' ? 0.6 : 1));
/** Troca a qualidade do desenho na hora. */
function ajustaForca(f: Forca): void {
  forca = f;
  economia.leve = !f;
  const p = perfil(f);
  nitidez = Math.min(devicePixelRatio, p.nitidez);
  rend.setPixelRatio(nitidez);
  if (sol.shadow.mapSize.x !== p.sombra) { sol.shadow.mapSize.setScalar(p.sombra); sol.shadow.map?.dispose(); sol.shadow.map = null; }
  rend.shadowMap.autoUpdate = p.cada === 1;
  rend.shadowMap.needsUpdate = true;
  capi.pelagem(daRua(lugar), lugar === 'vila');
  new Set([...amigos, ...turma.values()]).forEach((a) => a.pelagem(p.amigos));
  povo?.forca(f); soltos?.forca(f);
  enquadra();
}
/** Quem ainda engasga no desenho mais leve: menos pontos na tela e, em último caso, menos pelo e a sombra mais devagar. */
let aperto = 0;
function aperta(q: number): void {
  aperto = q;
  if (!q) return;
  nitidez = Math.min(nitidez, PISO);
  rend.setPixelRatio(nitidez);
  if (q > 1) { capi.pelagem(3); new Set([...amigos, ...turma.values()]).forEach((a) => a.pelagem(2)); }
  enquadra();
}
/** Quanto tempo este aparelho leva para desenhar a cena de agora, em milésimos (o melhor de quatro: um tropeço não rebaixa ninguém). */
function afere(): number {
  const g = rend.getContext();
  const px = new Uint8Array(4);
  const um1 = () => { rend.shadowMap.needsUpdate = true; rend.render(cena, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); };
  um1();
  let melhor = Infinity;
  for (let i = 0; i < 4; i++) { const t = performance.now(); um1(); melhor = Math.min(melhor, performance.now() - t); }
  return melhor;
}
let desceuEm = performance.now();
let subidas = 0;
/** Os quadros demoraram, mas foi o desenho? Com o aparelho quente ou a bateria fraca é o próprio navegador que segura: baixar a qualidade só deixaria a imagem feia. */
const desenhoPesa = (): boolean => afere() > (forca ? 13 : 22);
/** Atrás da passagem: se o aparelho ficou lento só por um tempo, volta um degrau. Se não aguentar, desfaz antes de alguém ver. */
function tentaSubir(): void {
  if (TESTE || graficoNaMao() || subidas > 2 || performance.now() - desceuEm < 100_000 || (!aperto && forca >= peloAparelho(rend.getContext() as WebGL2RenderingContext))) return;
  const [f, a] = [forca, aperto];
  subidas++;
  desceuEm = performance.now();
  aperto = 0;
  ajustaForca(a ? f : (f + 1) as Forca);
  if (afere() > 9) { ajustaForca(f); aperta(a); } else lembra(forca, aperto);
}
let avisoT = 0;
function aviso(t: string): void {
  if (vigilia.ativa) { quando(() => !vigilia.ativa, () => aviso(t), () => false); return; } // a oração com o anjinho não é hora de recado
  som.aviso();
  $('#aviso').textContent = t;
  $('#aviso').classList.add('on');
  clearTimeout(avisoT);
  avisoT = window.setTimeout(() => $('#aviso').classList.remove('on'), 1900);
}

/** O que saiu do presente sobe da caixa e fica um instante para a criança ver. */
function surpresa(p: THREE.Vector3, foto: string, texto: string): void {
  document.querySelector('.surpresa')?.remove();
  const v = p.clone().project(cam);
  const d = document.createElement('div');
  d.className = 'surpresa';
  const [x, y] = [(v.x + 1) / 2 * medida.l, (1 - v.y) / 2 * medida.a];
  d.style.top = `${Math.max(250, y)}px`;
  d.innerHTML = `${foto ? `<img src="${fotos[foto]}" alt="">` : `<i>${I.moeda}</i>`}<b>${texto}</b>`;
  document.body.append(d);
  // o aviso inteiro cabe na tela, por mais comprido que seja
  const meia = d.querySelector('b')!.offsetWidth * 0.56 + 10;
  d.style.left = `${Math.min(medida.l - meia, Math.max(meia, x))}px`;
  setTimeout(() => d.remove(), 2600);
}

function ganha(m: Medida, q: number): void { e[m] = Math.min(100, e[m] + q); }
let calmo = opcoes.calma;
/** Mexeram nos Gráficos: vale na hora. De volta ao automático, começa pelo que o aparelho já mostrou que aguenta. */
function trocaGrafico(): void {
  calmo = opcoes.calma;
  aperto = 0;
  ajustaForca(palpite(rend.getContext() as WebGL2RenderingContext));
  if (!graficoNaMao()) aperta(apertoLembrado());
  medidor.respira(3);
}
/** A escolha ficou pesada demais para este aparelho (menos de 11 quadros por segundo): volta para o automático antes que o jogo trave. */
function aliviaGrafico(): void {
  GRAFICOS.forEach((k) => mudaOpcao(k, -1));
  lembra(Math.max(0, forca - 1) as Forca);
  trocaGrafico();
  aviso('Este aparelho prefere os gráficos no Automático.');
}
/** Número subindo em cima do anel que encheu. */
function sobe(m: Medida, q: number): void {
  som.faz('enche');
  const d = $(`#m-${m}`);
  const n = document.createElement('b');
  n.className = 'sobe';
  n.textContent = `+${Math.round(q)}`;
  d.append(n);
  d.classList.remove('encheu');
  void d.offsetWidth;
  d.classList.add('encheu');
  setTimeout(() => { n.remove(); d.classList.remove('encheu'); }, 900);
}
/** Moedas voando até o contador. */
function chovemMoedas(q: number): void {
  if (!calmo) voaMoedas(q, medida.l / 2, medida.a * 0.54, (i, fim) => { if (fim) som.brilho(); else if (!i) som.moeda(); });
}
/** Idade e peso dela aparecem no corpo e mudam as falas. */
let faixaDita = 0;
function corpoDela(): void {
  capi.idade = fase(e.xp);
  capi.peso = e.peso;
  const f = faixa(e.peso);
  if (f === faixaDita || inicio || jogo || dormindo || capi.ocupada || academia?.agora) return;
  const melhorou = f === 0;
  faixaDita = f;
  setTimeout(() => {
    if (jogo || dormindo || $('#janela').classList.contains('on')) return;
    void fala(melhorou ? 'forte' : f > 0 ? um('mexer1', 'mexer2') : 'magra');
    som.faz(melhorou ? 'noponto' : f > 0 ? 'engorda' : 'emagrece');
    if (melhorou) { capi.agir('comemora'); brilhos(10); } else capi.balanca(1.2);
  }, 1500);
}
/** Prêmio de uma atividade: quem diz quantas moedas é a tabela de dinheiro.ts (0 continua 0). */
const por = (motivo: string) => (xp: number, moedas = 0): void => premio(xp, moedas ? paga(e, motivo) : 0, motivo);
function premio(xp: number, moedas = 0, motivo = ''): void {
  const antes = nivel(e.xp), estrelasAntes = douradas(e.xp);
  const eraFase = fase(e.xp);
  e.xp += rende(e, xp);
  e.moedas += moedas;
  if (moedas) { chovemMoedas(moedas); if (motivo) porque(motivo, moedas); juntou(); }
  if (nivel(e.xp) > antes) {
    e.moedas += presenteNivel(nivel(e.xp));
    som.nivel(fase(e.xp) > eraFase);
    capi.agir('comemora');
    coracoes(8);
    brilhos(16);
    novidade(nivel(e.xp), fase(e.xp) > eraFase);
  } else if (douradas(e.xp) > estrelasAntes) {
    // depois do nível 100 a jornada continua, com uma estrela dourada de cada vez
    e.moedas += 100;
    som.nivel(); capi.agir('comemora'); brilhos(16); aviso('Estrela dourada! Ganhou 100 moedas!');
  } else if (moedas) som.moeda();
  pinta();
}

/** Depois do prêmio: se já dá para comprar o que ela queria, conta; se está só repetindo, convida para outra coisa. */
let falaDepois = 0;
function juntou(): void {
  // só avisa quando sobra para a comidinha, senão ela chamaria para comprar e depois pediria para guardar
  const s = meta({ e, fotos }), deu = !!s && e.moedas >= s.preco + LANCHE && nivel(e.xp) >= s.nivel && !doDia(e).viu?.includes(`juntou_${s.chave}`);
  if (!deu && !cansou(e)) return;
  if (deu) viu(e, `juntou_${s.chave}`);
  clearTimeout(falaDepois);
  const diz = (resta = 40) => { if (aulaLivre() && !som.conversando()) void fala(deu ? 'g_junta' : 'g_varia'); else if (resta) falaDepois = window.setTimeout(diz, 500, resta - 1); };
  falaDepois = window.setTimeout(diz, 2600);
}
/** A moeda chama: tem baú para abrir, dá para comprar o que ela quer, ou a criança ainda não conhece a tela. */
function chamaMoeda(): boolean {
  const s = meta({ e, fotos });
  if (e.premios.dias && (premios.temPresente(e) || premios.podeGirar(e))) return true;
  return s ? e.moedas >= s.preco && nivel(e.xp) >= s.nivel : bauPronto(e) >= 0 || (!e.meta && !doDia(e).viu?.includes('g_abriu'));
}
/** A tela das atividades que dão moeda. */
function ganhos(): void {
  if (aula.dando && aulaLivre()) ensina('moedas'); // o último passo da aula: ela termina e a tela abre
  if (jogo || inicio || dormindo || fechando || mexe.ocupado || !e.aprendeu || rua?.andando || rua?.editando || casinha?.aberta || ajuda?.ativa || historia?.ativa || pet?.cuidando || papeando() || $('#janela').classList.contains('on')) return;
  som.toque();
  viu(e, 'g_abriu');
  $('#b-moedas').classList.remove('chama');
  telaGanhar({
    e, som, fotos, relogio: relogioDesenho(3, 0, 64), fala: (id) => void fala(id as never, 'capi', true), aviso, fecha: () => { fechaEstudio(); fechaJanela(); }, salva: () => gravar(e), leva, loja: (p) => abreLoja(p), escola: () => dia.escola(),
    ganha: (q) => { premio(2, q, 'bau'); gravar(e); },
    premio: (q) => (q === 'roda' ? abreRoda() : telaPasse(mesaPremios)),
  });
  void fala('g_ganhar', 'capi', true);
}
/** Leva até a atividade: vai ao lugar e mostra (ou já abre) o que é para tocar. */
function leva({ lugar: l, toca, ja, depois, filhotes, predio }: Rumo): void {
  const preso = predio ?? l ?? '';
  if (trancado(e, preso)) { rua!.fechado(preso as Predio); return; }
  const chega = () => {
    if (filhotes) { pet?.loja(); return; }
    const b = toca ? document.querySelector<HTMLElement>(toca) : null;
    if (!b) return;
    if (copa.guarda(b)) copa.abre();
    if (ja) b.click();
    if (ja && depois) quando(() => !!document.querySelector(depois), () => document.querySelector<HTMLElement>(depois)?.click(), () => !papeando() && !$('#janela').classList.contains('on')); // desistiu no caminho (foi dormir): não abre sozinho depois
    if (!ja) { b.classList.remove('quer'); void b.offsetWidth; b.classList.add('quer'); }
  };
  if (!l || l === lugar) { chega(); return; }
  cortina(() => vai(l), 0, l);
  quando(() => lugar === l && !fechando && !entrando && !mexe.ocupado && !document.querySelector('#cortina'), () => setTimeout(chega, 120), () => lugar !== l && !fechando);
}

/** Presente do dia, roda, baús de nível e troféus (premios.ts). */
const mesaPremios: premios.MesaPremios = {
  e, som, fotos, get calmo() { return calmo; }, fala: (id) => void fala(id as never, 'capi', true), fecha: () => { fechaEstudio(); fechaJanela(); pinta(); }, salva: () => gravar(e),
  festa: () => { som.festa(); capi.agir('comemora'); brilhos(14); },
  aula: () => leva({ lugar: 'escola', toca: '#b-aulas', ja: true }),
  entrega: (p, motivo) => {
    if (p.comida) { e.despensa[p.comida[0]] = (e.despensa[p.comida[0]] ?? 0) + p.comida[1]; if (lugar === 'cozinha') bandeja(); }
    for (const r of [p.roupa, ...(p.lendas ?? [])]) if (r && !e.tem.includes(r)) e.tem.push(r);
    if (p.moedas) { e.moedas += p.moedas; porque(motivo, p.moedas); }
    pinta();
  },
};
const abreRoda = (): void => { premios.telaRoda(mesaPremios); if (premios.podeGirar(e)) void fala('p_roda', 'capi', true); };
/** O presente do dia aparece quando ela chega; a roda, quando a aula acaba. Uma vez cada, sem insistir: depois ficam na tela das moedas. */
let esperaPremio = 2.5;
function chamaPremio(dt: number): void {
  if (!e.aprendeu) { esperaPremio = 60; return; } // no primeiro dia, primeiro ela aprende a brincar
  if (!aulaLivre() || papeando() || dormindo || som.conversando() || document.body.classList.contains('ajudando') || dia.arruma.ativa || mama.ativa || dupla.ativa) return;
  esperaPremio -= dt;
  if (esperaPremio > 0) return;
  esperaPremio = 1;
  const visto = (id: string) => { if (doDia(e).viu?.includes(id)) return false; viu(e, id); return true; };
  if (CASA.includes(lugar) && novas?.espera) { novas.abre(); return; }
  if (CASA.includes(lugar) && premios.temPresente(e) && visto('p_presente')) { telaPasse(mesaPremios); void fala('p_presente', 'capi', true); }
  else if ((lugar === 'escola' || CASA.includes(lugar)) && premios.podeGirar(e) && visto('p_roda')) abreRoda();
}

/** Festa de subir de nível: mostra o que chegou de novo. */
function novidade(n: number, cresceu = false): void {
  const roupas = chegaram(n, e.sexo);
  const amigo = AMIGOS.find((a) => a.nivel === n);
  const brincar = JOGOS.filter((q) => q.abre === n && (!q.dele || e.principe.veio)), abriu = abrem(e, n), ajuda_ = marcos({ e, fotos }).filter((x) => x.nivel === n && x.foto.includes('/g_'));
  if (lugar === 'vila') rua?.travas();
  void chamaAmigos();
  const mostra = () => {
    // com outra tela aberta (loja, ateliê, brinquedo, fim de jogo) a festa espera a vez, senão fechava aquela tela pela metade
    if (jogo || dormindo || fechando || mexe.ocupado || papeando() || $('#janela').classList.contains('on') || lojinha.aberta || atelie.aberto || casinha?.aberta || ajuda?.ativa || pet?.cuidando) { setTimeout(mostra, 400); return; }
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao"><h2>${cresceu ? `Agora sou ${nomeFase().toLowerCase()}!` : `Nível ${n}!`}</h2>${cresceu ? `<div class="antes"><img src="${retratoFase(fase(e.xp) - 1)}" alt="antes"><img src="${retratoFase(fase(e.xp))}" alt="agora"></div><p class="menor">“E crescia Jesus em sabedoria, e em estatura, e em graça para com Deus e os homens.” Lucas 2:52</p>` : ''}<p>Você ganhou ${presenteNivel(n)} moedas${amigo ? ` e um amigo novo: <b>${amigo.nome}</b>` : ''}.</p>
      ${n in e.grandes ? '' : convite(e, GRANDES[n - 1])}
      ${amigo ? `<img class="amigo" src="./amigos/${amigo.id}.webp" alt="">` : ''}
      ${abriu.length ? `<p class="menor">Abriu na cidade:</p><div class="novolugar">${abriu.map((p) => `<div><img src="${fotos[p === 'praia' ? 'q_castelo' : `pr_${p}`] ?? ''}" alt=""><strong>${LUGAR_ABERTO[p]![0]}</strong></div>`).join('')}</div>` : ''}
      ${ajuda_.length ? `<p class="menor">Já pode trabalhar comigo:</p><div class="novolugar">${ajuda_.map((x) => `<div><img src="${x.foto}" alt=""><strong>${x.nome}</strong></div>`).join('')}</div>` : ''}
      ${brincar.length ? `<p class="menor">${brincar.length > 1 ? `${brincar.length} joguinhos novos` : 'Joguinho novo'} no quintal:</p><div class="chegou novo${brincar.length > 3 ? ' muitos' : ''}">${brincar.map((q) => `<div><img src="./jogos/${q.id}.webp" alt="${brincar.length > 3 ? q.nome : ''}">${brincar.length > 3 ? '' : `<span>${q.nome}</span>`}</div>`).join('')}</div>` : ''}
      ${roupas.length ? `<p class="menor">Chegou na lojinha:</p><div class="chegou">${roupas.map((r) => `<div><img data-peca="${r.id}" alt=""><span>${r.nome}</span></div>`).join('')}</div>` : ''}
      <div class="rodape"><button class="acao verde" id="b-oba"><span>Oba!</span></button></div></div>`;
    j.querySelectorAll<HTMLImageElement>('[data-peca]').forEach((i) => foto(i, achaRoupa(i.dataset.peca!)!));
    $('#b-oba').onclick = () => { fechaJanela(); if (premios.bauEspera(e)) { premios.telaBau(mesaPremios); return; } if (amigo) { vai('quintal'); setTimeout(() => void fala('oi', amigo.id), 700); } };
    if (amigo) som.amigo(amigo.id);
    void fala(cresceu ? `cresci${fase(e.xp)}` : amigo ? 'amigo' : abriu.length ? 'lugar_novo' : 'nivel');
  };
  setTimeout(mostra, $('#janela').classList.contains('on') ? 300 : cresceu ? 2300 : 900);
}

const nomeFase = (i = fase(e.xp)) => FASES[i][e.sexo];
/** Foto dela em cada idade, com a cor e a roupa que está usando. */
function retratoFase(i: number): string {
  const { idade, humor } = capi;
  capi.idade = i;
  capi.humor = 'feliz';
  capi.ajusta();
  capi.atualizar(0);
  const url = retrato('capi', 0xffd98f, 260, 0.98, 4.7);
  capi.idade = idade;
  capi.humor = humor;
  capi.ajusta();
  capi.atualizar(0);
  return url;
}
/** O rostinho dela em cada sentimento, já com a pose assentada. */
function retratoEmocao(q: Emocao): string {
  const { humor, sente, respiro } = capi;
  capi.humor = q === 'alegria' ? 'feliz' : q === 'calma' ? 'dormindo' : 'normal';
  capi.sente = q === 'medo' || q === 'raiva' || q === 'tristeza' ? q : '';
  capi.respiro = q === 'calma' ? 0.5 : 0;
  capi.assenta();
  const url = retrato('capi', EMOCOES.find((x) => x.id === q)!.cor, 260, 1.32, 3.3);
  Object.assign(capi, { humor, sente, respiro });
  capi.assenta();
  return url;
}
/** Pega o prêmio da missão: uma estrela, moedas e, de tempos em tempos, um presente. */
function pegaMissao(id: string): void {
  if (!umaVez(`missao_${id}`)) return;
  e.estrelas++;
  const t = TROFEUS.indexOf(e.estrelas), antes = nivel(e.xp);
  if (t >= 0) { som.festa(); aviso(`${e.estrelas} estrelas! Presente de ${presenteEstrela(t)} moedas!`); } else som.brilho();
  capi.agir('comemora');
  coracoes(6);
  premio(10, MISSAO + (t >= 0 ? presenteEstrela(t) : 0), 'missao');
  gravar(e);
  if (nivel(e.xp) === antes) crescimento(); else { fechaEstudio(); fechaJanela(); }
}
let prontasAntes = 0, prontasDe: typeof e | null = null;
/** Missão que acabou de ficar pronta: a medalha chama. */
function olhaMissoes(): void {
  if (document.body.classList.contains('em-dupla')) return; // a medalha chama quando as duas se despedirem
  if (!e.nome || !e.aprendeu) { $('#b-fase').classList.remove('novo'); return; }
  const n = prontas(e).length;
  if (prontasDe === e && n > prontasAntes) { aviso('Missão cumprida! Toque na medalha.'); som.brilho(); }
  prontasAntes = n;
  prontasDe = e;
  $('#b-fase').classList.toggle('novo', temPremio(e));
}
/** Quadro da medalha: missões, mapa da jornada, o que precisa, o que sente e como cresce. */
function crescimento(): void {
  if (jogo || inicio || dormindo) return;
  som.toque();
  telaPainel({
    e, retratoFase, retratoEmocao, nomeFase, vai, fecha: () => { fechaEstudio(); fechaJanela(); }, nivel: () => nivel(e.xp), toque: () => som.toque(),
    foto: (m) => fotoConversa(m === 'sede' ? 'agua' : m),
    pergunta: responde,
    pega: pegaMissao,
    estante: (volta) => premios.telaEstante(mesaPremios, volta, () => parede!.album(() => premios.telaEstante(mesaPremios, volta, () => parede!.album(volta)))),
    jornada: { e, foto: arte, fotos, retratoFase, moeda: I.moeda, jogos: (n) => JOGOS.filter((q) => q.abre === n && !q.natal && (!q.dele || e.principe.veio)).map((q) => ({ nome: q.nome, foto: `./jogos/${q.id}.webp` })), roupas: (n) => ROUPAS.filter((r) => r.nivel === n && !r.festa).sort((a, b) => b.preco - a.preco).map((r) => ({ nome: r.nome, foto: `peca:${r.id}` })), veste: (j) => j.querySelectorAll<HTMLImageElement>('[data-peca]').forEach((i) => foto(i, achaRoupa(i.dataset.peca!)!)) },
    sente: (q) => { if (!CASA.includes(lugar)) vai('cozinha'); giro.alvo = 0; setTimeout(() => void emocoes.sente(q), 350); },
  });
}

let ferramenta: 'esponja' | 'ducha' | null = null;
/** As setinhas mostram que tem mais comida para o lado. */
function setas(): void {
  const b = $('#bandeja');
  $('#b-antes').classList.toggle('fim', b.scrollLeft < 8);
  $('#b-depois').classList.toggle('fim', b.scrollLeft > b.scrollWidth - b.clientWidth - 8);
}
for (const [id, l] of [['#b-antes', -1], ['#b-depois', 1]] as const) $(id).onclick = () => { som.toque(); const b = $('#bandeja'); b.scrollBy({ left: l * b.clientWidth, behavior: calmo ? 'auto' : 'smooth' }); };
$('#bandeja').addEventListener('scroll', setas, { passive: true });
/** Com fome, sem moeda e sem nada na despensa: os amigos trazem uma cesta. Ninguém fica sem comer neste jogo. */
const semNada = (): boolean => !bebe() && e.aprendeu && e.fome < 45 && e.moedas < 2 && !COMIDAS.some((c) => !(c.id in SEDE) && e.despensa[c.id]);
const CESTA = ['sopa', 'pao', 'banana'];
function abreCesta(): void {
  if (mexe.ocupado || !semNada()) return;
  larga();
  for (const id of CESTA) e.despensa[id] = (e.despensa[id] ?? 0) + 1;
  gravar(e);
  som.brilho();
  capi.agir('comemora');
  coracoes(5);
  void fala('cesta');
  bandeja();
  pisca(CESTA);
}
/** Refaz os botões de baixo e guarda na gaveta os que ficam guardados. */
function bandeja(): void { enche(); copa.arruma(); if (copa.aberta) setas(); }
function enche(): void {
  const b = $('#bandeja');
  b.className = lugar;
  if ((!dormindo && dia.arruma.botoes(lugar)) || rua?.botoes(lugar) || parque?.botoes(lugar) || academia?.botoes(lugar) || praia?.botoes(lugar) || compras?.botoes(lugar) || consulta?.botoes(lugar) || horta?.botoes(lugar) || (!dormindo && caixote?.botoes(lugar))) return;
  if (lugar === 'cozinha') {
    // bebê: a mamadeira primeiro, e a frutinha amassada; o resto chega quando ela cresce
    // o que ela já tem na despensa vem logo depois da água
    const l = bebe() ? COMIDAS.filter((f) => f.id === 'agua' || (e.aprendeu && PAPINHAS.includes(f.id))) : [...COMIDAS].sort((x, y) => +(y.id === 'agua') - +(x.id === 'agua') || +!!e.despensa[y.id] - +!!e.despensa[x.id]);
    b.innerHTML = (semNada() ? `<button class="item quer" id="b-cesta" aria-label="Cesta dos amigos"><img src="./fotos/p_cesta.webp" alt="" draggable="false"><span class="tem">Cesta</span></button>` : '') + (bebe() ? '<button class="item" id="b-mama" aria-label="Mamadeira"><img src="./fotos/d_mama.webp" alt="" draggable="false"><span>Mamar</span></button>' : '') + (caderno?.botao() ?? '') + l.map((f) => `<button class="item" data-comida="${f.id}" aria-label="${f.nome}"><img src="${bebe() && PAPINHAS.includes(f.id) ? `./fotos/d_papa_${f.id}.webp` : fotos[f.id]}" alt="" draggable="false"><span class="${e.despensa[f.id] ? 'tem' : ''}">${e.despensa[f.id] ? `Tem ${e.despensa[f.id]}` : f.preco ? `${I.moeda}${f.preco}` : 'Grátis'}</span></button>`).join('') + (bebe() && e.aprendeu ? `<button class="item depois" id="b-cresce" aria-label="Quando crescer"><img src="${fotos.cenoura}" alt="" draggable="false"><span>Depois</span></button>` : '');
    if (bebe()) {
      $('#b-mama').onclick = () => { if (mexe.ocupado) return; som.toque(); if (e.fome > 92) { capi.negar(); void fala('cheia'); return; } larga(); giro.alvo = 0; mama.abre(); };
      const c = document.querySelector<HTMLElement>('#b-cresce');
      if (c) c.onclick = () => { som.toque(); void fala('mm_cresce'); };
    }
    const cesta = document.querySelector<HTMLElement>('#b-cesta');
    if (cesta) { cesta.onclick = abreCesta; b.scrollLeft = 0; } // a cesta fica no começo: a bandeja volta até ela
    const receitas = document.querySelector<HTMLElement>('#b-receitas');
    if (receitas) receitas.onclick = () => { if (mexe.ocupado || segurando) return; larga(); copa.fecha(); som.toque(); caderno!.abre(); };
    marcaEnjoo();
    setas();
  } else if (lugar === 'banho') {
    b.innerHTML = `<button class="item grande" data-ferramenta="esponja"><img src="${arte('m_limpa')}" alt="" draggable="false"><span>Esfregar</span></button><button class="item grande" data-ferramenta="ducha"><img src="${arte('ducha')}" alt="" draggable="false"><span>Enxaguar</span></button><button class="item grande" id="b-escovar"><img src="${arte('escova')}" alt="" draggable="false"><span>Escovar</span></button>`;
    $('#b-escovar').onclick = () => palcoEscova();
  } else if (lugar === 'quarto' && vigilia.botoes()) {
    return;
  } else if (lugar === 'quarto') {
    b.innerHTML = `${dormindo ? `<div class="energia descanso" role="img" aria-label="Energia"><img src="${fotos.a_energia}" alt=""><span>Energia</span><i><u style="width:${e.sono}%"></u></i></div>` : `<button class="item grande" id="b-orar"><img src="${arte('orar')}" alt=""><span>Orar</span></button>`}<button class="item grande" id="b-dormir"><img src="${arte('sono')}" alt=""><span>${dormindo ? 'Acordar' : 'Dormir'}</span></button>${dormindo ? '' : `<button class="item grande" id="b-brinquedos"><img src="./brinquedos/caixa.webp" alt=""><span>Brincar</span></button>${botaoMaquia(arte('m_batom'))}<button class="item grande" id="b-tv"><img src="./tv/tv.webp" alt=""><span>TV e rádio</span></button>`}`; b.classList.toggle('cinco', !dormindo);
    if (!dormindo) { $('#b-brinquedos').onclick = () => { if (mexe.ocupado) return; som.toque(); if (!caixote?.abre('quarto')) descansada(() => caixa!.abre()); }; $('#b-orar').onclick = ora; $('#b-tv').onclick = () => { if (mexe.ocupado) return; som.toque(); televisao!.sala(); }; $('#b-maquia').onclick = () => { if (!mexe.ocupado) { giro.alvo = 0; mexe.ocupado = true; camarim.abre(); } }; }
    $('#b-dormir').onclick = () => (dormindo ? acorda() : dorme());
  } else {
    b.innerHTML = `<button class="item grande" id="b-jogar"><img class="capinha" src="./jogos/jogar.webp" alt=""><span>Jogar</span></button><button class="item grande" id="b-beber"><img src="${arte('agua')}" alt=""><span>Beber</span></button>${caixote?.botao('quintal') ?? ''}`;
    caixote?.liga();
    $('#b-beber').onclick = () => { som.toque(); void mexe.bebe(); };
    $('#b-jogar').onclick = () => { if (mexe.ocupado) return; som.toque(); descansada(() => brinca!.abre()); };
    dupla.botao(b);
  }
}

let rua: ReturnType<typeof passeio> | null = null;
/** Onde se resolve cada vontade dela: é a barrinha deste lugar que pisca. */
const MATA: Partial<Record<Medida, Lugar[]>> = { fome: ['cozinha'], sede: ['cozinha', 'quintal', 'academia'], banho: ['banho'], sono: ['quarto'] };
const copa = gaveta({
  onde: () => lugar, som, ocupada: () => mexe.ocupado,
  livre: () => !dormindo && !vigilia.ativa && !(dia.arruma.ativa && (lugar === 'banho' || lugar === 'quarto')),
  presa: () => (lugar !== 'banho' ? 0 : temEspuma() ? 2 : segurando ? 1 : 0),
  quer: () => MEDIDAS.some((q) => e[q] < 45 && MATA[q]?.includes(lugar)), calma: () => e.aprendeu && aulaLivre() && !papeando() && !dia.arruma.ativa,
  mudou: (aberta) => { if (aberta) setas(); if (lugar === 'quarto') parede?.mede(); if (aula.dando) setTimeout(() => aula.aponta(), 330); },
});
/** Lavando as mãos: a luva espera do lado. */
let deMaoLimpa = false;
let pinca: Pinca | null = null;
let ajuda: ReturnType<typeof ajudas> | null = null;
let barraca: ReturnType<typeof minhaBarraca> | null = null;
let negocio: ReturnType<typeof meuNegocio> | null = null;
let casas: ReturnType<typeof ruaNova> | null = null;
let cuida: ReturnType<typeof casaCuidada> | null = null;
let sonhos: ReturnType<typeof mundoDosSonhos> | null = null;
let radio: ReturnType<typeof radioDaCasa> | null = null;
let televisao: ReturnType<typeof tvDoQuarto> | null = null;
let raposa: ReturnType<typeof raposaDoSusto> | null = null;
let principe: ReturnType<typeof principeDaCasa> | null = null;
/** O papel do Príncipe no banheiro (principe/papel.ts). */
let papelzinho: ReturnType<typeof papelDele> | null = null;
let passeios: ReturnType<typeof passeiosDaIlha> | null = null;
let maquina: ReturnType<typeof maquinaDoTempo> | null = null;
let lar: ReturnType<typeof larDela> | null = null;
let parede: ReturnType<typeof paredeDoQuarto> | null = null;
/** Os lados novos de cada cômodo (src/alas). */
let asAlas: ReturnType<typeof alas> | null = null;
let caderno: ReturnType<typeof cozinhaDeCasa> | null = null;
let visitas: ReturnType<typeof casasDosAmigos> | null = null;
let niver: ReturnType<typeof aniversario> | null = null;
let companheira: ReturnType<typeof amiga> | null = null;
let grandes: ReturnType<typeof missoesGrandes> | null = null;
/** Segundos até olhar de novo o serviço da equipe. */
let espiaNegocio = 6;
let camera3x4: ReturnType<typeof xis> | null = null;
let historia: ReturnType<typeof fe> | null = null;
/** Os cartões da calçada da Avenida: cinema e hospital. */
let calcada: ReturnType<typeof portas> | null = null;
let vivo: ReturnType<typeof cenarioVivo> | null = null, surpresas: ReturnType<typeof esconde> | null = null, achados: ReturnType<typeof descobertas> | null = null;
let pet: ReturnType<typeof mascote> | null = null;
let parque: Parque | null = null;
let academia: Academia | null = null;
let compras: Shopping | null = null;
let caixote: Brinquedoteca | null = null;
let praia: Praia | null = null;
let consulta: Consulta | null = null;
let horta: Horta | null = null;
let placa: PlacaHorta | null = null;
let saude: Saude | null = null;
let entrando = 0;
/** Entrando, ela passa pela frente dos móveis [quanto vem para a frente, de que distância do lugar dela até qual]: da banca de frutas e dos bancos. */
const POR_ONDE: Partial<Record<Lugar, [number, number, number]>> = { mercado: [0.78, 0, 1], igreja: [1, 0.2, 1.35], escola: [0.3, 0.3, 1.6] };
let lado = 1;
/** Quanto as perninhas mexem na entrada: param junto com o corpo, não antes. */
const vemAndando = (): number => { const q = Math.max(0, (entrando - 0.16) / 0.84); return Math.min(1, 5 * q * (3.2 - 1.8 * q)); };
/** Entrando, o amigo daquele lado vem logo atrás dela até o lugar dele, em vez de ela passar por dentro dele. */
let atras: Capivara | null = null, passada = 0;
/** Ela e o amigo que vinha atrás já estão no lugar: antes de um jogo ou uma cena pegar a turma, ninguém fica a meio caminho nem é puxado de volta. */
function todosNoLugar(): void {
  if (entrando) { entrando = 0; capi.raiz.position.set(0, piso(lugar), 0); capi.raiz.rotation.y = 0; }
  if (!atras) return;
  const r = atras.raiz; r.position.x = xAmigo(atras.especie); r.position.z = LUGAR_AMIGO[atras.especie][1]; r.rotation.y = -r.position.x * 0.22; atras = null; passada = 0;
}
function atrasDela(dt: number): void {
  if (!entrando && !atras) return;
  const comeca = !atras || entrando > 0.98, a = (atras ??= amigos.find((q) => { const l = LUGAR_AMIGO[q.especie]; return !!l && l[0] * lado > 0 && Math.abs(l[1]) < 0.6; }) ?? null);
  if (!a) return;
  const casa = Math.abs(xAmigo(a.especie)), r = a.raiz, para = entrando ? Math.max(casa, capi.raiz.position.x * lado + 0.62 * capi.tamanho * (1 + Math.max(0, e.peso) * 0.3) + 0.62 * r.scale.x) : casa;
  // perninha curta: vai no passo dele, sem correr para acompanhar
  const x = comeca ? para : Math.abs(r.position.x), falta = Math.max(0, x - para), torto = (q: number) => (lugar === 'igreja' ? THREE.MathUtils.clamp((q - casa - 0.02) / 0.52, 0, 1) : 0), t0 = torto(x);
  const v = Math.min((2.8 * r.scale.x) / Math.hypot(1, 8.65 * t0 * (1 - t0)), Math.sqrt(9 * falta * falta + 1.2 * falta)), novo = Math.max(para, x - v * dt), t = torto(novo);
  const giro = novo - casa > 0.03 ? -lado * (1.54 + Math.atan(8.65 * t * (1 - t))) : -casa * lado * 0.22;
  r.position.x = novo * lado; r.position.z = LUGAR_AMIGO[a.especie][1] + 0.75 * t * t * (3 - 2 * t); // na igreja, pela frente dos bancos
  passada = THREE.MathUtils.clamp((x - novo) / Math.max(dt, 1e-3) / 0.2, 0, 1);
  r.rotation.y += (giro - r.rotation.y) * (comeca ? 1 : 1 - Math.exp(-dt * 7));
  if (!entrando && novo - casa < 1e-3 && Math.abs(giro - r.rotation.y) < 0.01) atras = null;
}
/** Na tina o bebê fica num banquinho, para o rosto aparecer. */
const piso = (l: Lugar) => (l === 'banho' ? 0.1 + (1 - capi.tamanho) * 0.95 : 0);
/** O que cada lugar só cria na primeira visita. */
const nasce: Partial<Record<Lugar, () => void>> = {};
const apronta = (l: Lugar) => {
  cenarios[l].enche?.();
  const f = nasce[l];
  delete nasce[l];
  try { f?.(); } catch (err) { nasce[l] = f; throw err; } // na próxima visita tenta de novo
};
let faxina: Faxina | null = null;
/** Quantos lugares ficam na placa de vídeo, pela força do aparelho. O iPhone também tem limite: juntando todos, o Safari apagava o desenho. */
const FICAM = { 0: 2, 1: 3, 2: 5 } as const;
function vai(l: Lugar): void {
  if (jogo) return;
  mama.fecha();
  apronta(l);
  dupla.sai(l);
  lojinha.fecha();
  // a cama, a mesa de costura e o caixa ficam à direita: ali ela entra sempre pela esquerda
  lado = l !== 'quarto' && l !== 'mercado' && l !== 'atelie' && LUGARES.indexOf(l) >= LUGARES.indexOf(lugar) ? 1 : -1;
  if (dormindo) acorda();
  larga();
  // saiu mastigando: a comida não vai junto (na rua ficava maior que ela)
  for (const q of mordidas.splice(0)) q.m.solta();
  for (const q of bebendo.splice(0)) q.o.removeFromParent();
  lugar = l;
  giro.alvo = giro.k = 0;
  todosNoLugar();
  for (const a of amigos) if (a.especie in LUGAR_AMIGO) { a.raiz.position.x = xAmigo(a.especie); a.raiz.position.z = LUGAR_AMIGO[a.especie][1]; }
  mexe.chega(l); asAlas?.chega(l);
  rotina.larga();
  vigilia.larga(); maos.larga(); vidro.larga(); geladeira.larga();
  if (l === 'quintal' || l === 'horta' || naRua(l)) maos.sujas = !TESTE || new URLSearchParams(location.search).has('maos');
  emocoes.larga();
  if (camarim.aberto) camarim.fecha();
  casinha?.fecha(); rua?.oficina.fecha(); momentos.limpa();
  document.body.dataset.lugar = l;
  copa.chega();
  semEspuma();
  for (const x of LUGARES) cenarios[x].grupo.visible = x === l;
  if (pronto) faxina?.chega(cenarios[l].grupo, FICAM[forca]);
  voltas = 0;
  medidor.respira();
  for (const a of amigos) a.raiz.visible = comAmigos(l);
  cena.background = new THREE.Color(cenarios[l].ceu);
  cena.fog = l === 'quintal' || l === 'horta' || l === 'parque' || l === 'academia' ? new THREE.Fog(cenarios[l].ceu, 17, 46) : l === 'vila' ? new THREE.Fog(cenarios[l].ceu, 24, 60) : l === 'praia' ? new THREE.Fog(cenarios[l].ceu, 26, 86) : null;
  capi.raiz.position.set(0, piso(l), 0);
  capi.raiz.rotation.set(0, 0, 0);
  capi.raiz.scale.setScalar(l === 'vila' ? 0.44 : l === 'horta' ? 0.86 : 1);
  capi.assento.set(0, 0, 0);
  entrando = pronto && !inicio && l !== 'vila' && l !== 'parque' && l !== 'academia' && l !== 'praia' && l !== 'shopping' && l !== 'medico' && l !== 'horta' ? 1 : 0;
  // na rua a sombra precisa cobrir a cidade toda
  solDe(l === 'vila' ? 2.1 : l === 'horta' ? 1.45 : 1);
  rua?.chega();
  pinca?.zera();
  povo?.chega(); marcaAmigos();
  capi.pelagem(daRua(l), l === 'vila');
  atelie.chega(l === 'atelie');
  ajuda?.mudou();
  pet?.mudou();
  for (const p of l === 'praia' ? [parque, praia] : [praia, parque]) p?.chega(l); // quem sai devolve os amigos antes de o outro arrumar
  academia?.chega(l);
  consulta?.chega(l);
  horta?.chega(l);
  placa?.chega();
  saude?.chega();
  compras?.chega(l);
  festas?.chega(l);
  caixote?.chega(l);
  vivo?.chega(l); surpresas?.chega(l); achados?.chega(l); cuida?.chega(l); radio?.chega(l); televisao?.chega(l); raposa?.chega(l); parede?.chega(l); papelzinho?.chega(l);
  if (l === 'banho' && entrando) capi.raiz.position.y = 2.6;
  capi.molhado = 0;
  const recebida = dia.chega(l);
  veste();
  ensina(`foi_${l}`);
  som.lugar(l);
  bandeja();
  enquadra();
  pinta();
  if (!pronto || inicio || !e.aprendeu || recebida || dia.arruma.ativa) return;
  if (l === 'cozinha') void fala(e.fome < 60 ? um('fome1', 'fome2', 'fome3') : 'cozinha');
  if (l === 'banho') void fala(e.banho < 60 ? um('banho1', 'banho2') : 'agua');
  if (l === 'quintal' && !['chuva', 'neve'].includes(ceuDeAgora(e)?.tempo ?? '')) void fala('quintal'); // na chuva e na neve, quem fala é o tempo
  if (naRua(l) && l !== 'medico') void fala(l);
  if (l === 'quarto') void fala(e.sono < 60 ? um('sono1', 'sono2') : 'quarto');
}

/** Só vale prêmio se ela descansou de verdade: deitar e levantar na hora não rende. */
let sonoAntes = 0;
function dorme(): void {
  if (e.sono > 97 && !dia.noite) { void fala('semsono'); capi.negar(); som.nao(); return; }
  if (mexe.ocupado) { if (rotina.erguendo) rotina.depois = dorme; return; }
  const { arruma } = dia;
  // de noite: banho, dentes e oração, um de cada vez; quem já está no caminho e quer deitar, deita
  if (dia.noite) { if (!arruma.ativa && faltaNoite(e, bebe()).length && educa.aconselha('noite', () => arruma.comeca('noite'), deitaJa)) return; }
  else if (!doDia(e).feitos.includes('escovou') && educa.aconselha('dentes', escovaEDeita, deitaJa)) return;
  deitaJa();
}
/** Escolheu escovar primeiro: vai à pia, escova e volta para a cama. */
function escovaEDeita(): void {
  const parado = () => !mexe.ocupado && !entrando && !fechando && !capi.ocupada;
  cortina(() => vai('banho'), 0, 'banho');
  quando(() => lugar === 'banho' && parado(), () => {
    palcoEscova();
    quando(() => parado() && doDia(e).feitos.includes('escovou'), () => {
      cortina(() => vai('quarto'), 0, 'quarto');
      quando(() => lugar === 'quarto' && parado(), () => { void fala('ed_cama'); setTimeout(() => { if (lugar === 'quarto' && !dormindo && aulaLivre()) dorme(); }, 2600); }, () => lugar !== 'quarto' && !fechando);
    }, () => lugar !== 'banho');
  }, () => lugar !== 'banho' && !fechando);
}
/** Espera acontecer (a criança pode mudar de ideia no caminho: aí esquece). */
function quando(ok: () => boolean, faz: () => void, desiste: () => boolean, resta = 600): void {
  setTimeout(() => { if (ok()) faz(); else if (resta > 0 && !desiste()) quando(ok, faz, desiste, resta - 1); }, 150);
}
function deitaJa(): void {
  if (mexe.ocupado || dormindo) return;
  dia.arruma.sai();
  void fala('boanoite');
  if (dia.noite) e.sono = Math.min(e.sono, 78); // à noite sempre dá um soninho, para o dia virar
  sonoAntes = e.sono;
  $('#bandeja').innerHTML = '';
  void rotina.deita(() => { adormece(); ensina('dormiu'); });
}
function adormece(): void {
  dormindo = true;
  cheiaT = 0;
  document.body.classList.add('dormindo');
  bandeja();
  if (e.aprendeu && (!TESTE || new URLSearchParams(location.search).has('anjo'))) vigilia.deitou();
}
/** Dormiu sem orar: um anjinho chama (vigilia.ts). */
const vigilia = new Vigilia({
  e, som, capi, cam, cena, mexe: () => mexe, rotina: () => rotina, olha: (p, a, seg) => olhaDe(p, a, seg), largo: () => medida.l / medida.a, figura: arte('orar'),
  fala: (id) => fala(id), falaAnjo: (id) => { $('#fala').dataset.nome = 'Anjinho'; return fala(id, 'povo' as Quem); }, orou: () => orouHoje(e), deitada: () => dormindo && lugar === 'quarto' && !jogo && !$('#janela').classList.contains('on'),
  desperta: () => { dormindo = false; document.body.classList.remove('dormindo'); }, adormece, ora, bandeja, salva: () => gravar(e),
  brilha: (p, n) => { for (let i = 0; i < n; i++) solta('brilho', n > 1 ? p.clone().add(v3(sorte(0.9), sorte(0.7), sorte(0.3))) : p, 0.022 + Math.random() * 0.028, v3(sorte(0.3), n > 1 ? 0.4 : -0.12, 0), 1.5, 0.12); },
});
/** Ela brinca com quem está do outro lado da tela (vidro.ts). */
const vidro = new Vidro({
  capi, som, cam, mexe: () => mexe, fala: (id) => fala(id), olha: (p, a, seg) => olhaDe(p, a, seg), enquadra: (seg) => { if (!jogo) enquadra(seg); }, largo: () => medida.l / medida.a, calmo: () => calmo,
  livre: () => (!TESTE || new URLSearchParams(location.search).has('vidro')) && folgada() && ['cozinha', 'quarto', 'quintal'].includes(lugar) && e.aprendeu && !segurando && !mexe.ocupado && !entrando && !vigilia.ativa && !maos.ativa && !dia.arruma.ativa && !rotina.naCama && !som.conversando(),
  coracoes: (n) => coracoes(n), brilhos: (n) => brilhos(n), alegra: (n) => ganha('alegria', n), copo: () => capi.agir('bebe'),
});
/** Lavar as mãos antes de comer (maos.ts). Nos testes, só quando pedem. */
const maos = new Maos({
  capi, som, cena, cam, sala: () => cenarios.cozinha.grupo, pequena: () => fase(e.xp) === 0, sol: (atras) => { sol.position.z = Math.abs(sol.position.z) * (atras ? -1 : 1); }, mexe: () => mexe, fala: (id) => fala(id), olha: (p, a, seg) => olhaDe(p, a, seg), enquadra: (seg) => enquadra(seg), largo: () => medida.l / medida.a,
  semLuva: (sim) => { deMaoLimpa = sim; veste(); },
  lavou: (mao) => { if (mao) { viu(e, 'lavou_maos'); if (umaVez('maos')) por('maos')(2, 1); } coracoes(3); gravar(e); },
});
if (/[?&]teste/.test(location.search) && !/[?&]maos/.test(location.search)) maos.sujas = false;
/** A geladeira aberta (geladeira.ts): primeiro o que já é dela, depois o que cabe nas moedas. */
const naMaoDela = (id: string): THREE.Object3D => (ehBebida(id) ? copo(id) : bebe() && PAPINHAS.includes(id) ? papinha(id) : comidaNaMao(id, fotos[id], 0.42));
const geladeira = new Geladeira({
  capi, som, cam, mexe: () => mexe, sala: () => cenarios.cozinha.grupo, moeda: I.moeda, fechar: I.fechar, fala: (id) => void fala(id as never), olha: (p, a, seg) => olhaDe(p, a, seg), enquadra: (seg) => enquadra(seg), largo: () => medida.l / medida.a,
  brilho: (p, n) => { for (let i = 0; i < n; i++) solta('brilho', p.clone().add(v3(sorte(0.2), sorte(0.15), 0.05)), 0.03 + Math.random() * 0.03, v3(sorte(0.6), 0.4 + Math.random() * 0.4, 0.2), 0.8); },
  pratos: async () => {
    await maisComidas().catch(() => 0);
    const guarda = (id: string) => e.despensa[id] ?? 0, pode = (c: (typeof COMIDAS)[number]) => +(e.moedas >= c.preco);
    // nem a mesma que já enjoou na frente, nem só doce: o que alimenta vem antes
    const l = COMIDAS.filter((c) => (bebe() ? c.id === 'agua' || PAPINHAS.includes(c.id) : !NA_GELADEIRA_NAO.includes(c.id)));
    const ordem = l.map((c, i) => ({ c, v: (guarda(c.id) ? 100 : 0) + pode(c) * 20 - (e.repete.id === c.id && e.repete.n > 2 ? 40 : 0) - (DOCES.includes(c.id) ? 6 : 0) - ((i * 7 + new Date().getDate() * 5) % 11) })).sort((a, b) => b.v - a.v).slice(0, 9).map((x) => x.c);
    const pratos = ordem.map((c) => ({ id: c.id as string, nome: c.nome as string, tem: guarda(c.id), preco: c.preco as number, caro: !guarda(c.id) && e.moedas < c.preco, obj: naMaoDela(c.id) }));
    if (bebe()) { const obj = mamadeira(); obj.scale.setScalar(0.85); pratos.unshift({ id: 'mama', nome: 'Mamadeira', tem: 0, preco: 0, caro: false, obj }); }
    return pratos;
  },
  semMoeda: (p) => { aviso(`Faltam ${p.preco - e.moedas} moedas`); void fala('moedas'); },
  pegou: (id, obj) => {
    larga();
    if (id === 'mama') { obj.removeFromParent(); if (e.fome > 92) { capi.negar(); void fala('cheia'); } else mama.abre(); return; }
    comida = COMIDAS.find((c) => c.id === id)!; segurando = obj; saiu.copy(obj.position); cena.add(obj); $('#mao').classList.add('some'); voando = 0.01;
  },
});
/** O que não mora na geladeira: vai na bandeja mesmo. */
const NA_GELADEIRA_NAO = ['pao', 'capim', 'pipoca', 'prato', 'tapioca', 'sopa', 'rosquinha'];
/** Conta o instante em que a barra fica cheia, antes de ela abrir os olhos. */
let cheiaT = 0;
function acorda(cheia = false): void {
  if (!dormindo) return;
  dormindo = false;
  cheiaT = 0;
  e.repete = { id: '', n: 0 }; // dormiu, passou o enjoo
  enjoada = 0;
  document.body.classList.remove('dormindo');
  if (lugar === 'quarto') bandeja();
  if (rotina.naCama) void rotina.levanta(); else capi.agir('espreguica');
  som.cuic();
  void fala('bomdia');
  // dormiu até encher: sempre ganha experiência. Levantou antes, mas já descansada: ganha um pouquinho
  if (cheia) { por('dormiu')(15, 1); brilhos(14); coracoes(4); aviso('Energia cheia! Ganhou experiência!'); }
  else if (e.sono > 80 && e.sono - sonoAntes > 10) por('dormiu')(5, 1);
  ensina('acordou');
  dia.acordou();
  // uma noite bem dormida também cura
  if (saude?.mal && (cheia || (e.sono > 80 && e.sono - sonoAntes > 10)) && saude.sara()) setTimeout(() => { if (!inicio) void fala('do_bom'); }, 3200);
}

/** Oração curtinha e um versículo. A primeira do dia vale moedas. */
async function ora(): Promise<void> {
  if (capi.ocupada && document.body.classList.contains('orando')) return;
  if (jogo || dormindo || mexe.ocupado) return;
  document.body.classList.add('orando');
  const quarto = lugar === 'quarto';
  if (quarto) { giro.alvo = 0; await rotina.ajoelha(); vigilia.juntos(); }
  capi.orar(9);
  const d = await fala('oracao');
  if (!document.body.classList.contains('orando')) return; // saiu do quarto enquanto a voz carregava
  capi.orar(d + 0.3);
  setTimeout(async () => {
    const depe = quarto && lugar === 'quarto' ? rotina.ergue() : null;
    document.body.classList.remove('orando');
    if ((lugar !== 'quarto' && lugar !== 'igreja') || jogo || dormindo) return;
    const comAnjo = vigilia.ativa;
    if (comAnjo) { await depe; await vigilia.abencoa(); }
    const hoje = new Date().toLocaleDateString('pt-BR');
    const primeira = e.orou !== hoje;
    e.orou = hoje;
    const moedas = primeira ? paga(e, 'orou') : 0;
    viu(e, 'orou');
    ganha('alegria', 10);
    coracoes(6);
    const [t, ref] = proximoVerso(e);
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao versiculo"><h2>Versículo novo</h2><blockquote>${t}</blockquote><cite>${ref}</cite>${moedas ? `<p class="menor">Você ganhou ${moedas} moedas.</p>` : ''}<button class="acao verde" id="b-amem"><span>Amém</span></button></div>`;
    if (moedas) { premio(0, moedas, 'orou'); gravar(e); } // já é dela, mesmo que feche o jogo sem dizer amém
    quando(() => !$('#janela').classList.contains('on'), () => {
      dia.arruma.viu('orou');
      if (!comAnjo) return;
      vigilia.acabou();
      bandeja();
      quando(() => lugar === 'quarto' && aulaLivre(), deitaJa, () => lugar !== 'quarto');
    }, () => false);
    $('#b-amem').onclick = () => { som.faz('amem'); fechaJanela(); if (primeira) premio(8); gravar(e); };
  }, (d + 0.4) * 1000);
}

/* ---------- roupinhas ---------- */
let armario: Armario | null = null;
/** Lugares sem telhado: é onde o tempo pega. */
const aoArLivre = (l: Lugar) => l === 'quintal' || l === 'horta' || l === 'vila' || l === 'parque' || l === 'academia' || l === 'praia';
const QUENTINHO: Partial<Record<Parte, string>> = { cabeca: 'gorro_c0', pescoco: 'cachecol_p0' };
function veste(usa: Partial<Record<Parte, string>> = dia.traje(e.usa)): void {
  armario ??= new Armario(capi);
  const nua = lugar === 'banho' && !lojinha.aberta;
  // casaquinho emprestado para a neve: gorro e cachecol por cima do que ela usa
  if (saude?.comCasaco && !lojinha.aberta && aoArLivre(lugar) && ceuDeAgora(e).tempo === 'neve') usa = { ...usa, ...QUENTINHO };
  if (deMaoLimpa) usa = { ...usa, maos: undefined };
  armario.veste(nua ? {} : lugar === 'vila' && !lojinha.aberta && DUAS_RODAS.test(e.veiculo) && protegida() ? { ...usa, cabeca: 'capacete' } : usa);
  if (nua) capi.enfeita(false, false); // banho é sem roupa
}
function fechaJanela(): void {
  $('#janela').className = ''; $('#janela').innerHTML = '';
  if (document.body.classList.contains('estudando')) { altoAula = 0; vigiaAula.disconnect(); document.body.classList.remove('estudando'); if (lugar === 'escola') enquadra(0.6); }
}
/** Altura do cartão da aula que a câmera está usando (0: não tem aula na tela). */
let altoAula = 0;
/** O cartão da aula mudou de tamanho (outra pergunta, a ajudinha, a figura que chegou): a câmera acompanha, sem ficar indo e vindo por pouca coisa. */
const vigiaAula = new ResizeObserver(() => {
  const c = document.querySelector<HTMLElement>('#janela.aula .cartao'), a = c?.offsetHeight ?? 0;
  if (!a || lugar !== 'escola' || (a <= altoAula && a > altoAula - 60)) return;
  const abriu = !altoAula;
  altoAula = a;
  enquadra(abriu ? 0.8 : 0.45);
});
/** Hora da festinha: a câmera chega perto da turma, até a próxima pergunta. */
function respira(): void { vigiaAula.disconnect(); altoAula = 40; enquadra(0.6); }
function estuda(): void {
  document.body.classList.add('estudando');
  vigiaAula.disconnect();
  vigiaAula.observe(document.querySelector('#janela.aula .cartao')!);
}
/** Do pé dos amigos da frente até a orelha da professora, tudo entre o balão e o cartão da aula. */
function enquadraAula(seg: number): void {
  const a = medida.l / medida.a, t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), prova = cam.clone();
  const topo = $('#fala').offsetTop + 12, base = medida.a - altoAula - (parseFloat(getComputedStyle($('#janela')).paddingBottom) || 0) - 8, vao = Math.max(90, base - topo);
  let alto = Math.max((amigos.length > 2 ? 4.3 : 3.4) / a, (2.6 * medida.a) / vao), olho = 1.1;
  const px = (x: number, y: number, z: number) => ((1 - v3(x, y, z).project(prova).y) / 2) * medida.a;
  for (let i = 0; i < 5; i++) {
    const d = alto / 2 / t;
    prova.position.set(0, olho + 0.63, d + 0.4);
    prova.lookAt(0, olho, 0);
    prova.updateMatrixWorld();
    const pe = px(0, 0, 0.95), orelha = px(1, 2.42, -1.08);
    if (pe - orelha > vao) alto *= (pe - orelha) / vao;
    olho -= (((pe + orelha) / 2 - (base + topo) / 2) * alto) / medida.a;
  }
  const d = alto / 2 / t;
  olhaDe(v3(0, olho + 0.63, d + 0.4), v3(0, olho, 0), seg);
  cam.updateProjectionMatrix();
}
const lojinha = new Loja({
  e, som, capi, cena, cam, olha: olhaDe, tela: () => medida, veste, aviso, pinta, salva: () => gravar(e), fechou: () => { fechaJanela(); enquadra(0.7); pinta(); },
  aconselha: (segue) => educa.aconselha('gasta', () => {}, segue),
  comprou: () => { som.faz('compra'); capi.agir('gira'); brilhos(12); sobe('alegria', 10); ganha('alegria', 10); void fala(um('roupa1', 'roupa2')); },
});
const atelie = new Atelie({
  e, som, capi, cena, cam, solta, aviso, pinta, coracoes, brilhos, sala: () => cenarios.atelie.grupo, olha: olhaDe, tela: () => medida, veste: () => veste(), fala: (id) => void fala(id, 'capi', id !== 'at_desfile'), salva: () => gravar(e),
  premio: () => rua!.ganhou('atelie', 10, 10), fechou: () => { bandeja(); enquadra(0.5); pinta(); },
});
poeCriadas(() => e.criadas);
function abreLoja(parte?: Parte, naCortina = false): void {
  if (jogo || inicio || (fechando && !naCortina) || mexe.ocupado || rua?.andando || casinha?.aberta || ajuda?.ativa || historia?.ativa || pet?.cuidando) return; // andando na rua, ela chegava ao prédio com a loja aberta
  if (dormindo) acorda();
  if (entrando) { entrando = 0; capi.raiz.position.x = capi.raiz.rotation.y = 0; }
  lojinha.abre(parte);
}
/* ---------- começo: abertura, quem joga, escolher a capivara ---------- */
let inicio = false;
let jogador = '';
const foco = (sim: boolean) => document.body.classList.toggle('comecando', sim);
function cartaoBaixo(html: string): HTMLElement {
  const j = $('#janela');
  j.className = 'on inicio';
  j.innerHTML = `<div class="cartao">${html}</div>`;
  return j;
}
/** O filme de 15 segundos. No navegador, o som só sai depois de um toque; no app, começa sozinho. */
async function comecaFilme(): Promise<void> {
  // o som do filme vai baixando enquanto a criança olha a capa
  som.adianta('./som/casa.mp3', './voz/capi_bomdia.mp3', './voz/capi_carro.mp3', './voz/capi_titulo.mp3');
  foco(true);
  const j = $('#janela');
  const rodar = async () => {
    j.innerHTML = '<button class="pular" id="b-pular">Pular</button>';
    $('#b-pular').onclick = () => { som.toque(); filme?.pula(); };
    await Promise.race([som.prepara('capi_bomdia', 'capi_carro', 'capi_titulo'), new Promise((r) => setTimeout(r, 1500))]);
    som.destaque(1.5);
    await som.abre('casa');
    if (filme) filme.rodando = true;
  };
  j.className = 'on inicio titulo';
  j.innerHTML = '';
  if (await som.livre()) { void rodar(); return; }
  j.innerHTML = `<img class="logo-capa" src="${logoDeHoje()}" alt="Capibara"><button class="acao verde" id="b-comecar"><span>Começar</span></button>`;
  $('#b-comecar').onclick = () => { som.destravar(); void rodar(); };
}
let fechando = false;
/** Para onde ela está indo: se o desenho cair no meio do caminho, volta direto para lá. */
let indo: Lugar | null = null;
/** Passagem em tudo que troca de lugar, cada um com a sua: comidas, água, noite, folhas, estrada… */
function cortina(troca: () => unknown, espera = 0, tema: Tema = 'cozinha'): void {
  const faz = () => { todosNoLugar(); return troca(); };
  if (fechando || calmo) { void faz(); return; }
  fechando = true;
  // desenha a cena nova por baixo antes de abrir, senão aparecia um pedaço preto
  // na primeira visita, os programas de desenho ficam prontos com a cortina fechada
  const pronta = async () => { try { await faz(); } catch (err) { console.error('troca de lugar:', err); } voltas = 0; if (!semDesenho && !filme) { coberta = true; await aquece(rend, cena, cam).then(tentaSubir).finally(() => { coberta = false; }); } rend.shadowMap.needsUpdate = true; rend.render(cena, filme?.cam ?? cam); };
  indo = (LUGARES as string[]).includes(tema) ? tema as Lugar : null;
  void passagem(tema, som, fotos, e.veiculo, pronta, espera).finally(() => { fechando = false; indo = null; });
}
/** O desenho caiu e a página recarregou: entra de novo com o mesmo jogador, no lugar em que ele estava. */
function retoma(): boolean {
  let v: { p: string; l: Lugar } | null = null;
  try { v = JSON.parse(sessionStorage.getItem('capivara.volta') ?? 'null'); sessionStorage.removeItem('capivara.volta'); } catch { return false; }
  if (!v || !perfis().some((x) => x.id === v.p) || !espiar(v.p).nome || !LUGARES.includes(v.l)) return false;
  const { p, l } = v;
  cortina(async () => { filme?.desmonta(); filme = null; vai('cozinha'); await entra(p); if (!inicio && l !== 'cozinha') vai(l); }, 0, l);
  return true;
}
function abertura(): void {
  if (retoma()) return;
  if (filme) { filme.rodando = true; try { sessionStorage.setItem('capivara.filme', '1'); } catch { /* sem memória da sessão */ } }
  foco(true);
  const j = $('#janela');
  j.className = 'on inicio titulo';
  j.innerHTML = '<h1 class="oculto">Capibara</h1><button class="acao verde" id="b-jogar-ja"><span>Jogar</span></button>';
  $('#b-jogar-ja').onclick = () => {
    som.destravar();
    som.toque();
    som.destaque(1);
    j.innerHTML = '';
    cortina(async () => {
      filme?.desmonta();
      filme = null;
      vai('cozinha');
      capi.acenar();
      await nuvem.espera(2500);
      if (perfis().length) quem(); else cadastro();
    });
  };
}
function quem(): void {
  const l = perfis();
  const j = cartaoBaixo(`<h2>Quem vai jogar?</h2><div class="perfis">${l.map((p) => {
    const s = espiar(p.id);
    return `<button data-p="${p.id}"><i style="background:${CORES.find((c) => c.id === s.cor)?.tom ?? '#c08350'}">${s.foto ? `<img src="${retratoDe(s.foto)}" alt="">` : seguro(p.jogador.slice(0, 1).toUpperCase())}</i><strong>${seguro(p.jogador)}</strong><span>${s.nome ? `${seguro(s.nome)}, nível ${nivel(s.xp)}` : 'Começar'}</span></button>`;
  }).join('')}${l.length < 6 ? '<button id="b-novo"><i class="mais">+</i><strong>Novo jogador</strong></button>' : ''}</div><button class="texto" id="b-contas">${nuvem.SERVIDOR ? 'Conta da família' : 'Guardar ou excluir conta'}</button>`);
  j.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => { b.onclick = () => { som.toque(); cortina(() => entra(b.dataset.p!), 250); }; });
  const n = j.querySelector<HTMLElement>('#b-novo');
  if (n) n.onclick = () => { som.toque(); cadastro(); };
  // guardar, trazer, mudar o nome ou excluir: só com um adulto
  const volta = () => { if (perfis().length) quem(); else cadastro(); };
  $('#b-contas').onclick = () => { som.toque(); porta({ som, titulo: 'Para adultos', segue: () => telaContas({ som, salva: () => { /* ninguém está jogando ainda */ }, volta }), volta: quem }); };
}
const estudio = new Estudio();
cena.add(estudio.grupo);
/** Fundo que combina com o que a criança escolheu. */
const FUNDO: Record<string, string> = { menina: '#ff9fc3', menino: '#74bdf5', '': '#7ccfb4', chocolate: '#ffc65f', mel: '#7db9f7', branca: '#f58fa8', cinza: '#ffb765', rosa: '#a6d86e' };
function vitrine(sim: boolean): void {
  estudio.grupo.visible = sim;
  cenarios.cozinha.grupo.visible = !sim && lugar === 'cozinha';
}
function cadastro(): void {
  let foto = '';
  const outros = perfis().length;
  const j = cartaoBaixo(`<form><h2>Como você se chama?</h2>${figurinhas('')}<input maxlength="14" autocomplete="off" aria-label="Seu nome" placeholder="Seu nome">${outros ? '<div class="passos"><button class="texto" type="button" id="b-volta">Voltar</button>' : ''}<button class="acao verde" type="submit"><span>Entrar</span></button>${outros ? '</div>' : ''}${!outros && nuvem.SERVIDOR ? '<button class="texto" type="button" id="b-tenho">Já tenho conta</button>' : ''}</form>`);
  ligaFigurinhas(j, som, (f) => { foto = f; });
  if (outros) $('#b-volta').onclick = () => { som.toque(); vitrine(false); quem(); };
  // trocou de celular: o adulto entra na conta da família e os jogos chegam
  const tenho = j.querySelector<HTMLElement>('#b-tenho'), chegou = () => { if (!perfis().length) { cadastro(); return; } vitrine(false); quem(); };
  if (tenho) tenho.onclick = () => { som.toque(); porta({ som, titulo: 'Para adultos', segue: () => jaTenhoConta(som, chegou), volta: cadastro }); };
  capi.idade = 0;
  capi.ajusta();
  capi.atualizar(0.001);
  vitrine(true);
  enquadra(0.5);
  void fala('qualnome');
  j.querySelector('form')!.onsubmit = (ev) => {
    ev.preventDefault();
    const campo = j.querySelector('input')!;
    // quem ainda não escreve pode entrar só com a figurinha
    const nome = nomeLimpo(campo.value, 14) || (foto ? `Jogador ${outros + 1}` : '');
    if (!nome) { campo.focus(); aviso('Escreva o nome ou escolha a figurinha'); som.nao(); return; }
    som.toque();
    void entra(novoPerfil(nome).id, foto || FIGURAS[outros % FIGURAS.length]);
  };
}
/** Na festa ela fala da festa; ficou muito tempo fora, sente saudade; de manhã dá bom dia. */
function comoChega(horas: number): string {
  const f = festas?.saudacao(), h = new Date().getHours();
  return f && f !== 'saudade' ? f : horas > 16 ? 'saudade' : h >= 5 && h < 11 ? 'bomdia' : 'oi';
}
async function entra(id: string, foto = ''): Promise<void> {
  Object.assign(e, entrar(id));
  const fora = (Date.now() - e.quando) / 36e5;
  if (foto) { e.foto = foto; gravar(e); }
  jogador = id;
  dia.abriu(fora);
  capi.menina = e.sexo === 'menina';
  await capi.pintar(e.cor);
  camarim.carrega(e.maquiagem);
  capi.idade = fase(e.xp);
  capi.peso = e.peso;
  capi.ajusta();
  faixaDita = faixa(e.peso);
  cenarios.vila.trocaCasa(e.casa);
  pintaCozinha(cenarios.cozinha, e.casa.parede);
  casinha?.aplica(); lar?.arruma();
  cena.background = new THREE.Color(cenarios.cozinha.ceu);
  bandeja();
  pinta();
  if (!e.nome) { if (e.idade < 0) { vitrine(true); enquadra(0.5); void fala('idade'); perguntaIdade(som, e, () => { gravar(e); escolheSexo(); }); } else escolheSexo(); return; }
  comecaJogo();
  if (!e.aprendeu) { setTimeout(() => ensina('inicio'), 900); return; } // fechou o jogo no meio da aula: ela recomeça
  const esperava = aprende.chegou(e);
  const oi = comoChega(fora);
  void fala(oi as never);
  // veio na hora de sempre: ela já sabia
  if (esperava && oi !== 'saudade') setTimeout(() => { if (aulaLivre() && !papeando()) void fala('ro_voltou'); }, 5200);
}
function escolheSexo(): void {
  const j = cartaoBaixo(`<h2>Menina ou menino?</h2><div class="dois"><button data-s="menina" class="menina">Menina</button><button data-s="menino" class="menino">Menino</button></div><button class="acao verde" id="b-seguir"><span>Continuar</span></button>`);
  const marca = () => j.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => b.classList.toggle('ativo', b.dataset.s === e.sexo));
  marca();
  vitrine(true);
  estudio.cor(FUNDO[e.sexo]);
  enquadra(0.5);
  void fala('escolhe');
  j.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => {
    b.onclick = () => {
      e.sexo = b.dataset.s as 'menina' | 'menino';
      e.usa.cabeca = '';
      capi.menina = e.sexo === 'menina';
      estudio.cor(FUNDO[e.sexo]);
      capi.agir('gira');
      som.cuic();
      brilhos(8);
      marca();
    };
  });
  $('#b-seguir').onclick = () => { som.toque(); escolheCor(); };
}
function escolheCor(): void {
  const j = cartaoBaixo(`<h2>Minha cor: <b></b></h2><div class="cores fila">${CORES.map((c) => `<button data-cor="${c.id}" aria-label="${c.nome}"><i style="background:${c.tom}"></i></button>`).join('')}</div><div class="passos"><button class="texto" id="b-volta">Voltar</button><button class="acao verde" id="b-seguir"><span>Continuar</span></button></div>`);
  const marca = () => j.querySelectorAll<HTMLElement>('[data-cor]').forEach((b) => { const sim = b.dataset.cor === e.cor; b.classList.toggle('ativo', sim); if (sim) j.querySelector('h2 b')!.textContent = b.ariaLabel; });
  marca();
  estudio.cor(FUNDO[e.cor]);
  enquadra(0.5);
  void fala('cor');
  j.querySelectorAll<HTMLElement>('[data-cor]').forEach((b) => {
    b.onclick = () => {
      e.cor = b.dataset.cor!;
      marca();
      som.toque();
      estudio.cor(FUNDO[e.cor]);
      capi.agir('gira');
      const cor = e.cor;
      setTimeout(() => { if (cor === e.cor) void capi.pintar(cor); }, 330);
    };
  });
  $('#b-volta').onclick = escolheSexo;
  $('#b-seguir').onclick = () => { som.toque(); batiza(); };
}
function batiza(): void {
  const j = cartaoBaixo(`<form><h2>Qual vai ser o meu nome?</h2><input maxlength="12" autocomplete="off" aria-label="Nome da capivara" placeholder="${e.sexo === 'menino' ? 'Pipoco' : 'Pipoca'}"><div class="passos"><button class="texto" type="button" id="b-volta">Voltar</button><button class="acao verde" type="submit"><span>Vamos lá</span></button></div></form>`);
  enquadra(0.5);
  void fala('batiza');
  $('#b-volta').onclick = escolheCor;
  j.querySelector('form')!.onsubmit = (ev) => {
    ev.preventDefault();
    const campo = j.querySelector('input')!;
    e.nome = nomeLimpo(campo.value, 12) || campo.placeholder;
    gravar(e);
    aceitaNome();
  };
}
/** Ela adora o nome: as letras saltam em cima dela, cai papel picado e ela comemora. Só depois entra em casa. */
function aceitaNome(): void {
  const j = $('#janela');
  (document.activeElement as HTMLElement | null)?.blur();
  j.className = 'on inicio batismo';
  j.innerHTML = `<div class="papel">${Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ffd23f', '#ff7fa6', '#59b7f0', '#6cc65a', '#ff9130', '#b48cf2'][i % 6]};animation-delay:${(Math.random() * 1.5).toFixed(2)}s;animation-duration:${(1.7 + Math.random() * 1.3).toFixed(2)}s"></i>`).join('')}</div><h1 aria-label="${seguro(e.nome)}">${[...e.nome].map((c, i) => `<b style="animation-delay:${0.25 + i * 0.09}s,${1.2 + i * 0.09}s">${c === ' ' ? '&nbsp;' : seguro(c)}</b>`).join('')}</h1>`;
  estudio.cor('#ffcf4d');
  olhaDe(v3(0, 1.5 * capi.tamanho, vista.p.z * 0.74), v3(0, 1.28 * capi.tamanho, 0), 0.9);
  capi.humor = 'feliz';
  capi.pular();
  som.cuic();
  setTimeout(() => { capi.agir('comemora'); som.festa(); brilhos(18); coracoes(7); }, 450);
  setTimeout(() => { capi.agir('gira'); coracoes(6); }, 2300);
  void fala('nome').then((d) => setTimeout(() => cortina(() => {
    vitrine(false);
    capi.humor = 'normal';
    comecaJogo();
    setTimeout(() => { if (!e.aprendeu) ensina('inicio'); }, 900);
  }), Math.max(3400, (d + 0.4) * 1000)));
}
/** Mimo pedido pela família: 5.000 moedas para o Pipoco que já está jogando, uma vez só e por poucos dias. */
function presentePipoco(): void {
  const CHAVE = 'capivara.mimo', id = perfilDeAgora();
  try {
    const ja = (localStorage.getItem(CHAVE) ?? '').split(',');
    if (Date.now() > Date.UTC(2027, 0, 3) || e.nome.trim().toLowerCase() !== 'pipoco' || nivel(e.xp) < 4 || nivel(e.xp) > 9 || ja.includes(id)) return;
    localStorage.setItem(CHAVE, [...ja, id].join(','));
  } catch { return; }
  e.moedas += 5000;
  gravar(e);
  chovemMoedas(40);
  aviso('Presente! Você ganhou 5.000 moedas!');
  pinta();
}
function comecaJogo(): void {
  inicio = false;
  cofre.pedeLugar();
  enquadra();
  foco(false);
  fechaJanela();
  veste();
  festas?.chega(lugar);
  pinta();
  void chamaAmigos();
  setTimeout(presentePipoco, 1600);
  // o amigo mandou um link, ou a página recarregou no meio da dupla (quem é novo aprende a jogar primeiro)
  quando(() => folgada(), () => void dupla.chegou(), () => false, Infinity);
  if (e.aprendeu) return;
  if (nivel(e.xp) > 1) { e.aprendeu = true; return; }
  e.fome = Math.min(e.fome, 40);
  e.banho = Math.min(e.banho, 40);
  e.sede = Math.min(e.sede, 45);
  e.sono = Math.min(e.sono, 60);
}

/* ---------- educação positiva ---------- */
const TESTE = new URLSearchParams(location.search).has('teste');
/** Nos testes ela só puxa conversa sozinha quando pedem. */
const CHAMA_AMIGA = new URLSearchParams(location.search).has('amiga');
/** Nos testes o presente do dia e a roda só aparecem sozinhos com `&premios`. */
const PREMIOS = new URLSearchParams(location.search).has('premios');
const aulaLivre = () => !jogo && !document.querySelector('#cortina, #janela.on') && !segurando && (!mexe.ocupado || dormindo) && !entrando && !mordidas.length && !bebendo.length;
const educa = new Educa({
  e, som, texto: (id) => (e.sexo === 'menino' && (FALAS.capim as Record<string, string>)[id]) || (FALAS.capi as Record<string, string>)[id],
  fala: (id) => void fala(id as never), foto: (id) => (/^[vz]_/.test(id) ? fotos[id] : arte(id)),
  elogia: () => { coracoes(5); som.brilho(); por('conselho')(3, 1); }, salva: () => gravar(e),
});
/** Nada na frente: ela pode chamar a criança ou seguir para o próximo passo de se arrumar. */
/** Num brinquedo do parquinho, da academia ou da praia. */
const brincandoFora = () => !!(lugar === 'parque' ? parque?.brincando : lugar === 'praia' ? praia?.brincando : lugar === 'academia' ? academia?.agora : lugar === 'horta' ? horta?.brincando : null);
const folgada = () => aulaLivre() && !inicio && !filme && !dormindo && !fechando && !capi.ocupada && !papeando() && !aula.dando && !dupla.ativa && !lojinha.aberta && !atelie.aberto && !camarim.aberto && !casinha?.aberta && !ajuda?.ativa && !historia?.ativa && !pet?.cuidando && !rua?.andando && !rua?.editando && document.body.dataset.lugar === lugar;
let lili: ReturnType<typeof professora> | null = null;
const momentos = new Momentos({ e, som, capi, amigos, cena, leve: () => !forca, brilhos, coracoes, lili: (seg) => lili?.recebe(seg), fala: (id) => fala(id as never) });
/** O dia da capibara: o relógio, a hora da escola e a volta para casa (dia.ts). */
const dia = ligaDia({
  e, som, bebe, onde: () => lugar, livre: folgada, calma: aulaLivre, valendo: () => !inicio && e.aprendeu, sozinho: !TESTE || new URLSearchParams(location.search).has('relogio'),
  fala: (id) => fala(id as never), professora: () => fala('lili_aula', 'povo' as Quem).then((d) => { lili?.recebe(d); return new Promise((r) => setTimeout(r, Math.min(4, d) * 1000)); }),
  convite: (c, sim) => educa.convite(c, sim), ganhos, leva, cortina: (f, l) => cortina(f, 0, l), vai, dorme,
  deita: (tudo) => {
    if (tudo) { premio(3, paga(e, 'noite'), 'noite'); viu(e, 'noite'); gravar(e); }
    if (lugar === 'quarto') { deitaJa(); return; }
    cortina(() => vai('quarto'), 0, 'quarto');
    quando(() => lugar === 'quarto' && aulaLivre(), deitaJa, () => lugar !== 'quarto' && !fechando);
  },
  premio: (xp, motivo) => { const q = paga(e, motivo); premio(xp, q, motivo); return q; }, veste: () => veste(),
  ceu: () => { const a = saude && !inicio && !filme && !dupla.ativa ? ceuDeAgora(e) : null; return a && [fotos[`w_${a.tempo === 'limpo' || a.tempo === 'sol' ? (a.noite ? 'lua' : 'sol') : a.tempo}`] ?? '', a.noite && a.tempo === 'limpo' ? 'Noite bonita' : NOME_TEMPO[a.tempo]]; },
  vestiu: () => { capi.agir('gira'); som.faz('veste'); brilhos(10); }, bandeja, salva: () => { gravar(e); pinta(); },
  aula: (curta) => rua?.aulaDoDia(e.rel.d, curta ? 3 : undefined),
  cartao: (titulo, moedas, figura, casa) => {
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao fim"><h2>${titulo}</h2>${figura}<p>Você ganhou ${moedas} moedas.</p><button class="acao verde" id="b-casa"><span>Voltar para casa</span></button><button class="texto" id="b-chega">Fazer mais aulas</button></div>`;
    $('#b-casa').onclick = () => { som.toque(); fechaJanela(); casa(); };
    $('#b-chega').onclick = () => { som.toque(); rua!.materias(); };
  },
});
/* ---------- ela aprende a rotina e conversa ---------- */
const conversa = new Conversa({
  e, som, texto: (id) => (e.sexo === 'menino' && (FALAS.capim as Record<string, string>)[id]) || (FALAS.capi as Record<string, string>)[id],
  fala: (id) => fala(id as never), foto: fotoConversa, temJogo: (id) => !!brinca?.tem(id), fotoJogo: (id) => `./jogos/${id}.webp`, salva: () => gravar(e),
  oba: () => { capi.agir('comemora'); coracoes(5); som.brilho(); },
  bebe: () => companheira?.faz('agua', true), amiga: () => companheira?.chama() ?? false,
  joga: (id) => { if (lugar === 'quintal') { brinca!.mostra(id); return; } cortina(() => vai('quintal'), 0, 'quintal'); quando(() => lugar === 'quintal' && aulaLivre(), () => brinca!.mostra(id), () => false); },
});
/** Ela está com uma pergunta na tela: o resto do jogo espera. */
function papeando(): boolean { return educa.aberto || conversa.aberto; }
function fotoConversa(id: string): string { return id === 'moeda' ? './arte/moeda.webp' : arte(id); }
/** A criança escolheu uma pergunta na aba Conversar. */
function responde(id: string): void {
  const p = PERGUNTAS.find((x) => x.id === id);
  if (!p) return;
  if (!CASA.includes(lugar)) vai('cozinha');
  giro.alvo = 0;
  setTimeout(() => {
    capi.acenar();
    void fala(p.fala as never);
    // terminou de contar como ganha moedas: mostra a lista
    if (id === 'moedas') quando(() => folgada() && !som.conversando(), ganhos, () => !!jogo || inicio || $('#janela').classList.contains('on'));
  }, 350);
}
const DUAS_RODAS = /^(bicicleta|moto)$/;
const protegida = () => !e.veiculo || !!doDia(e).viu?.includes(`seguro_${e.veiculo}`);
/** Uma vez por dia em cada veículo: capacete nas duas rodas, cinto nos outros. */
function protege(depois?: () => void): boolean {
  veste();
  if (protegida() || !e.aprendeu) return false;
  return educa.aconselha(DUAS_RODAS.test(e.veiculo) ? 'capacete' : 'cinto', () => { viu(e, `seguro_${e.veiculo}`); veste(); som.faz('afivela'); gravar(e); depois?.(); void fala('ed_seguro'); });
}
/** Com muito sono ela pede para descansar antes de jogar. */
/** Do cartão do Príncipe direto para os joguinhos dele, no quintal. */
function jogosDele(): void {
  const abre = () => { void descansada(() => brinca!.abre('principe')); };
  if (lugar === 'quintal') { abre(); return; }
  cortina(() => vai('quintal'), 0, 'quintal'); quando(() => lugar === 'quintal' && aulaLivre(), abre, () => false);
}
function descansada(joga: () => void): void {
  if (e.saude.mal && educa.aconselha('doente', () => cortina(() => vai('medico'), 0, 'medico'), joga)) return;
  if (e.sono < 20 && educa.aconselha('sono', () => { if (lugar === 'quarto') dorme(); else cortina(() => vai('quarto'), 0, 'quarto'); }, joga)) return;
  joga();
}
/** Ela propõe parar um pouco; o jogo fica guardado e espera. */
function pausa(): void {
  gravar(e);
  void fala('ed_pausa2');
  capi.agir('espreguica');
  const j = $('#janela');
  j.className = 'on';
  j.innerHTML = `<div class="cartao"><h2>Hora da pausa</h2><img class="amigo" src="${arte('agua')}" alt=""><p>Beba água, estique os braços e olhe bem longe pela janela.</p><button class="acao verde" id="b-descansei"><span>Já descansei</span></button></div>`;
  $('#b-descansei').onclick = () => { som.toque(); fechaJanela(); };
}

/* ---------- aprender a jogar ---------- */
/** Pediu para aprender de novo nas configurações: a aula volta, sem prêmio. */
let revendo = false;
const aula = new Aula({
  lugar: () => lugar, bebe,
  fala: (id) => fala(id as never),
  livre: () => aulaLivre(),
  guarda: (b) => copa.guarda(b),
  ponto: (n) => {
    const s = capi.tamanho;
    const p = (n === 'lago' ? v3(0, 0, 2.05) : capi.raiz.position.clone().add(v3(0, 1.05 * s, 0.4 * s))).project(cam);
    return { x: ((p.x + 1) / 2) * medida.l, y: ((1 - p.y) / 2) * medida.a, r: n === 'lago' ? 74 : Math.min(150, medida.a * 0.19) };
  },
  fim: (pulou) => {
    const revia = revendo;
    revendo = false;
    e.aprendeu = true;
    gravar(e);
    if (lugar === 'cozinha') bandeja(); // agora aparecem as frutinhas amassadas
    if (pulou) { som.toque(); return; }
    // a festa espera a criança fechar a tela das moedas (e o que ela for fazer a partir de lá)
    const festa = () => {
      if (!aulaLivre() || capi.ocupada || papeando() || rua?.andando) { setTimeout(festa, 900); return; }
      capi.agir('danca'); som.festa(); brilhos(18); coracoes(8); if (!revia) premio(6, 10); void fala('tut_fim');
    };
    setTimeout(festa, 1200);
  },
});
function ensina(aconteceu: string): void {
  if (!inicio && e.aprendeu) { viu(e, aconteceu); dia.arruma.viu(aconteceu); }
  if ((e.aprendeu && !revendo) || inicio) return;
  if (aconteceu === 'inicio') aula.comeca(); else aula.viu(aconteceu);
}

/* ---------- dedo: comida, esponja, chuveiro, carinho ---------- */
const dedo = new THREE.Vector2();
const raio = new THREE.Raycaster();
const plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.15);
const naMao = v3();
let segurando: THREE.Object3D | null = null;
let comida: (typeof COMIDAS)[number] | null = null;
let voando = 0;
const saiu = v3();
/** A comida vai sozinha até a boquinha, num arco, de onde estiver. */
function voa(): void { voando = 0.001; saiu.copy(segurando!.position); }
let inicioToque = { x: 0, y: 0, t: 0 };
let apertado = false;
let mimo = 0;
let ultimo = { x: 0, y: 0 };

function mira(ev: PointerEvent): void {
  dedo.set((ev.clientX / medida.l) * 2 - 1, 1 - (ev.clientY / medida.a) * 2);
  raio.setFromCamera(dedo, cam);
  raio.ray.intersectPlane(plano, naMao);
}
const encosta = () => {
  alvo.updateWorldMatrix(true, true);
  return raio.intersectObjects(alvo.children, false)[0]?.point ?? null;
};
/** Até onde trazer para a frente uma coisa de meia largura `l`, meia altura `a` e meio fundo `f`, para encostar no corpo dela sem entrar. */
function porCima(p: THREE.Vector3, l: number, a: number, f: number): number {
  const o = capi.raiz.position, t = capi.raiz.scale.x;
  let z = p.z + f;
  for (const { position: c, scale: r } of alvo.children) {
    const q = 1 - ((p.x - o.x - c.x * t) / (r.x * t + l)) ** 2 - ((p.y - o.y - c.y * t) / (r.y * t + a)) ** 2;
    if (q > 0) z = Math.max(z, o.z + c.z * t + (r.z * t + f) * Math.sqrt(q));
  }
  return z;
}
/** Está mesmo levando alguma coisa na mão? Dois dedos que caem juntos em cima da bandeja são a pinça, não um pedido. */
const pegouMesmo = (): boolean => !!segurando && (voando > 0 || performance.now() - inicioToque.t > 260);
function larga(): void {
  if (segurando) some(segurando);
  segurando = null;
  comida = null;
  ferramenta = null;
  som.continuo('chuveiro', false);
  voando = 0;
  $('#mao').classList.remove('some');
  capi.abrirBoca(0);
  document.querySelectorAll('.item.pego').forEach((x) => x.classList.remove('pego'));
}
function pega(b: HTMLElement): void {
  larga();
  b.classList.add('pego');
  if (b.dataset.comida) {
    comida = COMIDAS.find((c) => c.id === b.dataset.comida)!;
    segurando = naMaoDela(comida.id);
    segurando.rotation.set(0.25, -0.4, 0);
  } else {
    ferramenta = b.dataset.ferramenta as 'esponja' | 'ducha';
    segurando = ferramenta === 'esponja' ? esponja() : ducha();
  }
  $('#mao').classList.add('some');
  segurando.position.copy(naMao);
  cena.add(surge(segurando));
  som.faz('pega');
}
const mordidas: { m: Mordida; tipo: string; mastigou: number }[] = [];
const bebendo: { o: THREE.Object3D; passo(dt: number, boca: THREE.Vector3): boolean }[] = [];
/** Ainda é bebê: mama, e só come frutinha amassada. */
function bebe(): boolean { return fase(e.xp) === 0; }
let mamava = bebe();
const mama = new Mamadeira({
  capi, cena, som, cam, ocupa: (sim) => { mexe.ocupado = sim; }, fala: (id) => fala(id as never), raio: (ev) => { mira(ev); return raio.ray; }, brilhos, solta,
  naTela: (p) => { p.project(cam); return [((p.x + 1) / 2) * medida.l, ((1 - p.y) / 2) * medida.a]; }, olha: (p, a, seg) => olhaDe(p, a, seg), enquadra: (seg) => enquadra(seg),
  mamou: () => {
    sobe('fome', 34); ganha('fome', 34); ganha('sede', 14); ganha('alegria', 6);
    e.mama = 1;
    viu(e, 'come_mamadeira');
    void fala('mm_fim'); coracoes(5);
    if (e.aprendeu) por('mamou')(3, 3); else premio(3);
    gravar(e);
    ensina('mamou');
  },
});
/** Cresceu: uma despedida pequena da mamadeira, que fica guardada com um laço. */
function tchauMama(): void {
  e.mama = 2;
  gravar(e);
  const j = $('#janela');
  j.className = 'on';
  j.innerHTML = '<div class="cartao"><h2>Tchau, mamadeira!</h2><img class="mama-laco" src="./fotos/d_mama_laco.webp" alt=""><p>Agora já dá para comer de tudo.</p><div class="rodape"><button class="acao verde" id="b-tchau"><span>Tchau, tchau!</span></button></div></div>';
  $('#b-tchau').onclick = () => { fechaJanela(); som.brilho(); capi.acenar(); coracoes(6); if (lugar === 'cozinha') bandeja(); };
  void fala('mm_tchau');
}
function farelos(id: string, n: number): void {
  const p = capi.pontoBoca(v3());
  mats.migalha.color.set(polpa(id));
  for (let i = 0; i < n; i++) solta('migalha', p.clone().add(new THREE.Vector3(sorte(0.24), 0.02, 0.2)), 0.012 + Math.random() * 0.016, new THREE.Vector3(sorte(1.5), 0.7 + Math.random(), 0.5), 0.8, 5);
}
/** Segundos que ainda fica com a carinha verde. */
let enjoada = 0;
/** A comida repetida fica apagada na bandeja até ela comer outra coisa. */
function marcaEnjoo(): void {
  document.querySelectorAll<HTMLElement>('.item[data-comida]').forEach((b) => { b.classList.toggle('enjoou', e.repete.n > 2 && b.dataset.comida === e.repete.id); });
}
function come(): void {
  const c = comida!;
  const prato = segurando!;
  segurando = null;
  larga();
  const guardada = (e.despensa[c.id] ?? 0) > 0; // veio do mercado
  if (!guardada && e.moedas < c.preco) { some(prato); som.nao(); capi.negar(); aviso(`Faltam ${c.preco - e.moedas} moedas`); void fala('moedas'); return; }
  const dica = dicaDe(c.id);
  const suja = precisaLavar(c.id);
  if ((maos.sujas || suja) && lavaAntes(c.id)) {
    some(prato);
    copa.fecha();
    if (suja) viu(e, `lavei_${c.id}`);
    void maos.lava(() => { if (lugar === 'cozinha') engole(c, prato); }, suja ? comidaNaMao(c.id, fotos[c.id], 0.4) : naMaoDela(c.id), suja, VERDURAS.includes(c.id));
    return;
  }
  if (dica && educa.aconselha(dica, () => {
    if (dica === 'doce') pisca(FRUTAS); else cortina(() => vai(dica === 'cheia' ? 'quintal' : 'banho'), 0, dica === 'cheia' ? 'quintal' : 'banho');
  }, () => { if (lugar === 'cozinha') engole(c, prato); })) { some(prato); if (dica !== 'doce') copa.fecha(); return; }
  engole(c, prato);
}
/** Fruta e verdura também passam pela água: uma vez por dia cada uma, e no máximo três por dia, para não cansar. */
const VERDURAS = ['alface', 'cenoura', 'milho', 'capim'], LAVA_FRUTAS = ['laranja', 'maca', 'pera', 'uva', 'kiwi', 'morango', 'melancia', 'abacate', ...VERDURAS];
const precisaLavar = (id: string): boolean => (!TESTE || new URLSearchParams(location.search).has('maos')) && !bebe() && LAVA_FRUTAS.includes(id) && !visto(e, `lavei_${id}`) && (doDia(e).viu ?? []).filter((x) => x.startsWith('lavei_')).length < 3;
/** Mão suja e comida de verdade: lava primeiro. Quem já ia recusar não precisa. */
const lavaAntes = (id: string) => e.aprendeu && !(id in SEDE) && e.fome <= 90 && !(e.repete.id === id && e.repete.n >= 3) && !mexe.ocupado;
/** O prato já está na pata; depois de um conselho, volta crescendo. */
function serve(prato: THREE.Object3D): void {
  if (prato.parent) { fica(prato); return; }
  fica(prato);
  cena.add(surge(prato));
}
const FRUTAS = ['laranja', 'maca', 'banana', 'melancia'];
/** Mostra na fila as comidas que ela está pedindo. */
function pisca(ids: string[]): void {
  copa.abre();
  const l = [...document.querySelectorAll<HTMLElement>('.item[data-comida]')].filter((b) => ids.includes(b.dataset.comida!));
  for (const b of l) { b.classList.remove('quer'); void b.offsetWidth; b.classList.add('quer'); }
  l[0]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}
/** O conselho que cabe antes desta comida (quando ela já ia recusar, não precisa de nenhum). */
function dicaDe(id: string): Dica | '' {
  if (id in SEDE || (e.fome > 90 && e.peso >= 0.98) || (e.repete.id === id && e.repete.n >= 3)) return '';
  return e.fome > 90 ? 'cheia' : e.banho < 20 ? 'suja' : DOCES.includes(id) && educa.doces >= 2 ? 'doce' : '';
}
function engole(c: (typeof COMIDAS)[number], prato: THREE.Object3D): void {
  copa.fecha(); // escolheu: a gaveta se guarda e o chão fica à vista
  const guardada = (e.despensa[c.id] ?? 0) > 0;
  if (c.id in SEDE) {
    if (e.sede > 94) { some(prato); som.nao(); capi.negar(); void fala('semsede'); return; }
    if (guardada) { e.despensa[c.id]--; bandeja(); } else e.moedas -= c.preco;
    sobe('sede', SEDE[c.id]);
    ganha('sede', SEDE[c.id]);
    ganha('fome', c.fome);
    ganha('alegria', c.alegria);
    capi.comer();
    serve(prato);
    bebendo.push(new Goles(prato, (ultimo) => {
      som.fx('engole', 0.55, 1.12 + Math.random() * 0.18);
      if (!ultimo) return;
      setTimeout(() => { void fala(um('agua1', 'agua2')); coracoes(3); }, 420);
    }));
    premio(2);
    ensina('bebeu');
    return;
  }
  const cheia = e.fome > 90;
  if (cheia && e.peso >= 0.98) { some(prato); som.nao(); capi.negar(); void fala('cheia'); return; }
  // a mesma comida toda hora enjoa: na terceira ela reclama, na quarta pede outra (se tiver outra para dar)
  const vezes = e.repete.id === c.id ? e.repete.n + 1 : 1;
  const temOutra = COMIDAS.some((o) => o.id !== c.id && !(o.id in SEDE) && ((e.despensa[o.id] ?? 0) > 0 || e.moedas >= o.preco));
  if (vezes > 3 && temOutra) {
    enjoada = 5;
    some(prato);
    som.nao();
    capi.negar();
    capi.balanca(0.8);
    void fala('enjoei');
    copa.abre();
    document.querySelectorAll<HTMLElement>('.item[data-comida]').forEach((b) => { if (b.dataset.comida !== c.id && !(b.dataset.comida! in SEDE)) { b.classList.remove('quer'); void b.offsetWidth; b.classList.add('quer'); } });
    return;
  }
  e.repete = { id: c.id, n: vezes };
  if (DOCES.includes(c.id)) educa.doce();
  viu(e, `come_${c.id}`);
  if (vezes > 2 && temOutra) setTimeout(() => { enjoada = Math.max(enjoada, 3); }, 1900);
  setTimeout(marcaEnjoo, 1900);
  if (guardada) { e.despensa[c.id]--; bandeja(); }
  else e.moedas -= c.preco;
  engorda(e, c);
  sobe('fome', c.fome);
  ganha('fome', c.fome);
  ganha('alegria', vezes > 2 ? c.alegria / 2 : c.alegria);
  e.banho = Math.max(0, e.banho - 2);
  if (!guardada && c.preco) som.faz('paga');
  capi.comer();
  serve(prato);
  if (prato.userData.colher) { bebendo.push(new Colheradas(prato)); for (const t of [500, 1100, 1700]) setTimeout(() => som.mastiga('mole', 0.2), t); setTimeout(() => som.engole(), 2150); }
  else prato.position.copy(capi.pontoBoca(v3())).add(new THREE.Vector3(0, -0.13, 0.17));
  if (!prato.userData.colher) mordidas.push({ m: new Mordida(prato, c.id), tipo: c.som, mastigou: 0 });
  setTimeout(() => {
    if (cheia) { som.arroto(); capi.balanca(1.1); void fala('comidemais'); } else if (vezes > 2 && temOutra) void fala('denovo');
    else { void fala(comeu()); coracoes(3); }
  }, 1950);
  if (cheia) pinta(); else premio(3);
  ensina('comeu');
}

let noFundo = false, desde = 0;
/** O dedo puxou ela para o lado: rápido e numa direção só, ela roda; devagar ou indo e voltando, é carinho. */
let puxa: { dx: number; /** A hora do próprio toque: num celular lento, a do relógio chega atrasada. */ t: number; /** Começou no fundo e passou por cima dela. */ fundo?: boolean } | null = null;
const podeRodar = () => !jogo && !dormindo && !segurando && !entrando && !fechando && naCasa(lugar) && !lojinha.aberta && !atelie.aberto && !inicio && !filme && !casinha?.aberta && !aula.dando && !mordidas.length && !bebendo.length && (!mexe.ocupado || mexe.girando);
const soltaPuxao = () => { puxa = null; mexe.leva(null); };
addEventListener('pointerdown', (ev) => {
  if (!pronto) return;
  som.destravar();
  mira(ev);
  apertado = true;
  inicioToque = { x: ev.clientX, y: ev.clientY, t: performance.now() };
  ultimo = { x: ev.clientX, y: ev.clientY };
  if (camarim.aberto) { if ((ev.target as HTMLElement).id === 'tela') camarim.dedo(raio.ray, true); return; }
  if (papeando()) { apertado = false; return; }
  if (jogo || $('#janela').classList.contains('on') || (mexe.ocupado && !mexe.girando)) return;
  puxa = podeRodar() && (ev.target as HTMLElement).id === 'tela' && (mexe.girando || encosta()) ? { dx: 0, t: ev.timeStamp } : null;
  desde = ev.timeStamp;
  if (mexe.girando) return;
  const b = (ev.target as HTMLElement).closest<HTMLElement>('.item[data-comida], .item[data-ferramenta]');
  if (b) { giro.alvo = 0; pega(b); }
  noFundo = !b && podeGirar() && (ev.target as HTMLElement).id === 'tela' && !encosta();
  giro.de = giro.alvo;
});
addEventListener('pointermove', (ev) => {
  if (!pronto) return;
  mira(ev);
  const andou = Math.hypot(ev.clientX - ultimo.x, ev.clientY - ultimo.y);
  ultimo = { x: ev.clientX, y: ev.clientY };
  if (camarim.aberto) { if (apertado && (ev.target as HTMLElement).id === 'tela') camarim.dedo(raio.ray, false); return; }
  // na fila de comidas, arrastar para o lado só passa a fila
  if (comida && !voando && lugar === 'cozinha') {
    const dx = Math.abs(ev.clientX - inicioToque.x);
    const dy = inicioToque.y - ev.clientY;
    if (dx > 12 && dy < 10 && performance.now() - inicioToque.t < 260) larga();
  }
  if (noFundo && apertado) {
    const dx = ev.clientX - inicioToque.x;
    if (ev.timeStamp - desde < 420 && Math.abs(dx) > 12 && Math.abs(dx) > 1.5 * Math.abs(ev.clientY - inicioToque.y) && podeRodar() && encosta()) { noFundo = false; giro.alvo = giro.de; puxa = { dx, t: desde, fundo: true }; return; }
    if (Math.abs(dx) > 10) { const lim = asAlas?.limite() ?? 1; giro.alvo = THREE.MathUtils.clamp(giro.de - (dx / medida.l) * 1.9, -lim, lim); }
    return;
  }
  if (puxa && apertado) {
    const dx = ev.clientX - inicioToque.x, dy = Math.abs(ev.clientY - inicioToque.y);
    if (!podeRodar() || Math.abs(dx) < Math.abs(puxa.dx) - 12 || dy > 34 + Math.abs(dx) || (!mexe.girando && ev.timeStamp - puxa.t > 420)) { if (puxa.fundo) { noFundo = true; soltaPuxao(); return; } if (!mexe.girando) mimo = Math.abs(puxa.dx); soltaPuxao(); }
    else { if (Math.abs(dx) > Math.abs(puxa.dx)) puxa.dx = dx; if (Math.abs(dx) > 12) mexe.leva((dx / medida.l) * 2.6); return; }
  }
  if (mexe.girando) return;
  if (jogo || lugar === 'vila' || segurando || !apertado || dormindo || maos.ativa || geladeira.ativa || vigilia.ativa || vidro.ativa || (ev.target as HTMLElement).id !== 'tela') return;
  if (encosta()) {
    mimo += andou;
    if (mimo > 60) {
      if (!capi.noCarinho) { som.cuic(); if (!capi.ocupada) void fala(carinho()); }
      capi.acariciar();
      som.faz('carinho');
      ensina('carinho');
      ganha('alegria', 0.6);
      if (mimo > 200) { mimo = 61; coracoes(1); }
    }
  }
});
/** O botão dos amigos, na rua: a bolinha avisa que alguém quer contar uma história. */
function marcaAmigos(): void { $('#b-amigos').classList.toggle('novo', temNovidade(e)); }
$('#ui').insertAdjacentHTML('beforeend', '<button class="redondo" id="b-amigos" aria-label="Meus amigos"><img src="./arte/i/m_coracao.webp" alt=""></button>');
$('#b-amigos').onclick = () => { som.toque(); abreAmigos({ e, visitas, toque: () => som.toque(), fecha: fechaJanela, fechar: I.fechar, leva: (k) => { if (rua && rua.bairro !== k) rua.vai(k); } }); };
function tocaPredio(): void {
  const perto = (Object.keys(PREDIOS) as Predio[]).filter((k) => {
    const z = PREDIOS[k][1], y = PREDIOS[k][2], x = PREDIOS[k][0] - (rua?.longe ?? 0);
    return raio.ray.intersectsBox(new THREE.Box3(new THREE.Vector3(x - 1.2, 0, z - 1), new THREE.Vector3(x + 1.2, y, z + 1)));
  }).sort((a, b) => PREDIOS[b][1] - PREDIOS[a][1])[0];
  if (povo?.tocaQuemChama(raio.ray) || festas?.tocaPresente(raio) || rua?.buzina(raio) || surpresas?.toca(raio.ray) || (!povo?.ajudando && soltos?.toca(raio.ray)) || povo?.toca(raio.ray) || soltos?.toca(raio.ray)) return;
  if (perto) rua?.segue(perto); else if (naBarraca(raio.ray, rua?.longe ?? 0)) rua?.segue('praia'); else if (!festas?.toca(raio)) vivo?.toca(raio.ray);
}
const palcoEscova = () => { if (lugar === 'banho' && !entrando && !mexe.ocupado) { larga(); semEspuma(); void rotina.escovar(piso('banho')); } };
let toques: number[] = [];
const naCasa = (l: Lugar) => MENU.includes(l) && l !== 'vila' && l !== 'banho';
/** Coisas que rendem uma vez por dia. */
function umaVez(motivo: string): boolean {
  const dia = new Date().toLocaleDateString('pt-BR');
  if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
  if (e.hoje.feitos.includes(motivo)) return false;
  e.hoje.feitos.push(motivo);
  return true;
}
function solto(ev: PointerEvent): void {
  if (!apertado) return;
  apertado = false;
  mimo = 0;
  if (camarim.aberto) { camarim.solta(); return; }
  if (puxa) {
    const l = (ev.clientX - inicioToque.x) / medida.l, fundo = puxa.fundo, v = Math.abs(l) / Math.max(0.05, (ev.timeStamp - puxa.t) / 1000);
    soltaPuxao();
    if (podeRodar() && Math.abs(l) > 0.15 && v > 0.6) { giro.alvo = 0; mexe.rodopia(v > 2.6 ? 3 : v > 1.3 ? 2 : 1, Math.sign(l)); ensina('carinho'); return; }
    if (fundo) { const lim = asAlas?.limite() ?? 1; giro.alvo = THREE.MathUtils.clamp(giro.de - l * 1.9, -lim, lim); asAlas?.encaixa(giro.de); return; }
  }
  const toque = Math.hypot(ev.clientX - inicioToque.x, ev.clientY - inicioToque.y) < 12;
  if (comida && segurando) {
    if (toque) { voa(); som.faz('voa'); return; }
    if (capi.pontoBoca(v3()).distanceTo(segurando.position) < 0.95) voa();
    else { larga(); som.faz('devolve'); }
    return;
  }
  if (ferramenta) {
    if (toque) aviso(ferramenta === 'esponja' ? 'Arraste a esponja na capivara' : 'Arraste o chuveirinho na capivara');
    larga();
    som.faz('devolve');
    return;
  }
  if (toque && casinha?.aberta && (ev.target as HTMLElement).id === 'tela') { casinha.toca(raio.ray); return; }
  const dx = ev.clientX - inicioToque.x;
  if (parede?.vendo) { if ((ev.target as HTMLElement).id !== 'tela' || $('#janela').className) return; if (toque) parede.toca(raio.ray); else if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(ev.clientY - inicioToque.y)) parede.desliza(dx); return; }
  if (!toque && noFundo) asAlas?.encaixa(giro.de);
  // já virada para o canto, mais um arrastão chega de frente para a parede
  if (lugar === 'quarto' && !toque && noFundo && Math.abs(giro.de) > 0.95 && Math.abs(giro.de) < 1.5 && Math.abs(dx) > 40 && Math.sign(dx) === -Math.sign(giro.de) && mexe.ocupado === false) { parede?.abre(giro.de < 0 ? -1 : 1); return; }
  if (lugar === 'vila' && !toque && !povo?.proseando && !casinha?.aberta && (ev.target as HTMLElement).id === 'tela' && Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(ev.clientY - inicioToque.y)) { rua?.vira(dx < 0 ? 1 : -1); return; }
  if (lugar === 'shopping' && !toque && (ev.target as HTMLElement).id === 'tela' && Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(ev.clientY - inicioToque.y)) { compras?.vira(dx < 0 ? 1 : -1); return; }
  if (!toque || jogo || dormindo || (ev.target as HTMLElement).id !== 'tela') return;
  if (povo?.proseando) { povo.conto.toca(); return; }
  // lá no lado novo, a coisa que está embaixo do dedo responde primeiro
  if (Math.abs(giro.k) > 1.3 && !cuida?.ativa && mexe.pega(raio.ray) && mexe.toca(raio.ray)) return;
  if (achados?.toca(raio.ray) || vivo?.toca(raio.ray, true)) return;
  if (lugar === 'vila') { tocaPredio(); return; }
  if (lugar === 'horta' && (horta?.brincando || !encosta()) && horta?.toca(raio.ray)) return;
  if (cuida?.ativa) { cuida.toca(raio.ray, false, !!pinca?.lenteAberta); return; }
  if (mexe.ocupado || consulta?.toca()) return;
  const nela = encosta();
  // os presentes ficam na frente de todo mundo
  if (festas?.tocaPresente(raio) || cuida?.toca(raio.ray, !!nela, !!pinca?.lenteAberta) || (!nela && (radio?.toca(raio.ray) || televisao?.toca(raio.ray) || raposa?.toca(raio.ray) || papelzinho?.toca(raio.ray) || (Math.abs(giro.k) < 1.3 && parede?.toca(raio.ray))))) return; // do canto da música, a parede das medalhas fica no caminho
  if (!nela) {
    if (soltos?.toca(raio.ray) || (lugar !== 'praia' && vivo?.quer(raio.ray))) return;
    // no quintal a borboleta vem na frente; no quarto, os brinquedos à mostra vêm antes da parede de estrelas
    const s = () => !!surpresas?.toca(raio.ray), c = () => !!caixote?.toca(raio);
    if (lugar === 'shopping') { if (!compras?.toca(raio)) vivo?.toca(raio.ray); } else if (lugar === 'praia' && (praia?.bichos.toca(raio.ray) || praia?.piratas.toca(raio.ray) || (!e.surpresas.includes('peixao') && s()) || vivo?.quer(raio.ray, 'mar'))) return; else if (!(lugar === 'quintal' ? s() || c() || tocaAmigo() : c() || tocaAmigo() || s()) && !festas?.toca(raio) && !(lugar === 'quintal' && lar?.toca(raio.ray)) && (mexe.pega(raio.ray) || !vivo?.toca(raio.ray)) && !mexe.toca(raio.ray)) vivo?.toca(raio.ray);
  }
  else {
    giro.alvo = 0;
    // muitos toques seguidos: ela fica tontinha, com estrelinhas, e dá risada
    const agora = performance.now();
    toques = [...toques.filter((x) => agora - x < 2400), agora];
    if (toques.length >= 6 && naCasa(lugar)) { toques = []; void mexe.tonteia().then(() => setTimeout(() => { if (!mexe.ocupado && !papeando()) void fala('ed_bate2'); }, 2200)); return; }
    // antes de ficar tonta ela pede com jeitinho
    if (toques.length === 4 && naCasa(lugar) && !aula.dando) { capi.negar(); void fala('ed_bate'); return; }
    if (toques.length === 5) { capi.negar(); return; }
    if (!capi.ocupada || aula.dando) void fala(naCasa(lugar) && !aula.dando && Math.random() < 0.08 ? 'me_gira' : papo(aula.dando ? 'escola' : lugar));
    capi.pular();
    som.faz('cocega');
    ganha('alegria', 2);
    coracoes(2);
    ensina('carinho');
    pinta();
  }
}
addEventListener('pointerup', solto);
addEventListener('pointercancel', () => { apertado = false; soltaPuxao(); if (!voando) larga(); });
addEventListener('contextmenu', (ev) => ev.preventDefault());

let somBanho = 0;
let limpou = false;
let cobriu = false;
function banho(dt: number): void {
  if (!ferramenta || !segurando) return;
  const p = encosta();
  somBanho -= dt;
  if (ferramenta === 'esponja') {
    if (!p) return;
    segurando.position.set(p.x, p.y, porCima(p, 0.32, 0.24, 0.2));
    segurando.rotation.z = Math.sin(performance.now() / 70) * 0.25;
    if (!temEspuma() && e.aprendeu) void fala('sabao');
    if (espuma!.n > 26 && e.banho > 62) ensina('ensaboou');
    const antes = espuma!.cheia;
    espuma!.esfrega(p, dt);
    // coberta de espuma: ela faz festa e o chuveirinho chama, sem pressa
    if (!antes && espuma!.cheia && !cobriu) { cobriu = true; brilhos(10); if (e.aprendeu) void fala('tut_ducha'); document.querySelector('[data-ferramenta=ducha]')?.classList.add('chama'); }
    if (Math.random() < dt * 9) solta('bolha', p.clone().add(new THREE.Vector3(sorte(0.4), 0.1, 0.25)), 0.03 + Math.random() * 0.06, new THREE.Vector3(sorte(0.5), 0.55, 0.1), 1.6);
    ganha('banho', dt * 9);
    capi.sujeira = Math.max(0, capi.sujeira - dt * 0.35);
    limpou = false;
    if (somBanho <= 0) { som.bolha(); if (Math.random() < 0.12) som.esfrega(); somBanho = 0.13; }
  } else {
    segurando.position.z = 1.0;
    const o = segurando.position;
    for (let i = 0; i < 2; i++) solta('agua', o.clone().add(new THREE.Vector3(sorte(0.32), -0.12, sorte(0.2) - 0.25)), 0.016 + Math.random() * 0.012, new THREE.Vector3(sorte(0.3), -2.4, -0.5), 0.62, 5);
    som.continuo('chuveiro', true);
    const perto = Math.abs(o.x - capi.raiz.position.x) < 0.95;
    if (!perto) return;
    capi.molhado = 1;
    espuma!.enxagua(o, dt);
    if (!temEspuma() && !limpou && e.banho > 60) {
      limpou = true;
      cobriu = false;
      document.querySelector('.item.chama')?.classList.remove('chama');
      // o banho também tira a maquiagem
      if (e.maquiagem.folha || e.maquiagem.batom) { e.maquiagem = { folha: '', batom: '' }; camarim.carrega(null); }
      e.banho = 100;
      void fala('limpa');
      capi.agir('gira');
      ensina('limpou');
      brilhos(14);
      sobe('banho', 100);
      som.faz('limpo');
      por('limpou')(8, 1);
      setTimeout(() => { capi.molhado = 0; }, 2600);
    }
  }
}

/* ---------- joguinhos (src/jogos) ---------- */
let jogo: Rodando | null = null;
let brinca: ReturnType<typeof joguinhos> | null = null;
let caixa: ReturnType<typeof brinquedos> | null = null;

/* ---------- câmera e laço ---------- */
/** Tamanho real do desenho na tela. innerWidth e innerHeight não servem: no iPhone eles encolhem com o teclado aberto e o desenho ficava esticado. */
const medida = { l: 1, a: 1 };
function mede(): boolean {
  const [l, a] = [tela.clientWidth, tela.clientHeight];
  if (!l || !a || (l === medida.l && a === medida.a)) return false;
  [medida.l, medida.a] = [l, a];
  return true;
}
/** A vista da câmera. Com `seg` ela desliza até lá em vez de pular. */
const vista = { p: v3(), a: v3(0, 1.1, 0), dp: v3(), da: v3(), vp: v3(), va: v3(), k: 1, seg: 0 };
function olhaDe(p: THREE.Vector3, a: THREE.Vector3, seg = 0): void {
  if (vista.k < 1 && seg) {
    // mudou de ideia no meio do caminho: sai de onde estava com o embalo que tinha, sem dar uma paradinha
    if (vista.p.distanceToSquared(p) + vista.a.distanceToSquared(a) < 1e-6) return;
    const e = 0.004, k = Math.min(vista.k, 1 - e), vai = seg / (vista.seg || 1) / e;
    const [p0, a0, p1, a1] = [v3(), v3(), v3(), v3()];
    noCaminho(k, p0, a0); noCaminho(k + e, p1, a1);
    vista.dp.copy(p0); vista.da.copy(a0);
    vista.vp.copy(p1).sub(p0).multiplyScalar(vai); vista.va.copy(a1).sub(a0).multiplyScalar(vai);
  } else { vista.dp.copy(vista.p); vista.da.copy(vista.a); vista.vp.set(0, 0, 0); vista.va.set(0, 0, 0); }
  vista.p.copy(p);
  vista.a.copy(a);
  vista.seg = seg;
  vista.k = seg ? 0 : 1;
  if (!seg) { giro.k = 0; cam.position.copy(p); cam.lookAt(a); }
}
const suave = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
/** Onde a câmera está nesta parte da ida (0 a 1), contando o embalo que ela já trazia. */
function noCaminho(k: number, p: THREE.Vector3, a: THREE.Vector3): void {
  const s = suave(k), h = k * (1 - k) ** 3 * (1 + 3 * k);
  p.lerpVectors(vista.dp, vista.p, s).addScaledVector(vista.vp, h);
  a.lerpVectors(vista.da, vista.a, s).addScaledVector(vista.va, h);
}
/** Arrastar o fundo vira a câmera para os lados do cômodo: -1 é a parede da esquerda, 1 a da direita. */
const giro = { alvo: 0, k: 0, de: 0 };
const podeGirar = () => !jogo && !lojinha.aberta && !atelie.aberto && !inicio && !filme && !dormindo && !mexe.ocupado && lugar !== 'vila' && lugar !== 'parque' && lugar !== 'academia' && lugar !== 'praia' && lugar !== 'shopping' && lugar !== 'medico' && lugar !== 'horta';
function desliza(dt: number): void {
  const alvo = podeGirar() ? giro.alvo : 0;
  const parado = Math.abs(alvo - giro.k) < 0.0005;
  if (vista.k >= 1 && parado) return;
  vista.k = Math.min(1, vista.k + dt / (vista.seg || 1));
  giro.k = parado ? alvo : giro.k + (alvo - giro.k) * (1 - Math.exp(-dt * 7));
  const [p, a] = [v3(), v3()];
  noCaminho(vista.k, p, a);
  const g = THREE.MathUtils.clamp(giro.k, -1, 1), q = Math.abs(g);
  p.set(p.x - g * 0.75, p.y + q * 0.1, p.z - q * 1.7); a.set(a.x + g * 2.0, a.y + q * 0.25, a.z - q * 1.2);
  if (Math.abs(giro.k) > 1.0005 && asAlas?.tem()) { asAlas.camera(lugar, giro.k, p, a); return; } // daqui em diante ela anda até o lado novo do cômodo
  cam.position.copy(p); cam.lookAt(a);
}
/** Desenha a cena de agora num retrato: ela no meio, com quem estiver em volta, sem os botões. */
function fotografaCena(l: number, a: number, tudo = false): HTMLCanvasElement {
  const c = cam.clone(), s = capi.raiz.scale.y * capi.tamanho, p = capi.raiz.getWorldPosition(v3());
  const px = (y: number) => { const q = p.clone().setY(p.y + y).project(cam); return { x: ((q.x + 1) / 2) * medida.l, y: ((1 - q.y) / 2) * medida.a }; };
  const pe = px(0), topo = px(2.05 * s), alto = Math.abs(pe.y - topo.y);
  // largura: a tela toda quando ela está grande; mais perto quando ela está pequenininha na rua
  const mar = tudo || document.body.classList.contains('no-mar'); // o castelo fica na frente dela: a foto pega tudo
  const w = Math.min(medida.l, medida.a * 0.9 * (l / a), mar ? 1e9 : Math.max(medida.l * 0.5, alto * 1.9 * (l / a))), h = w / (l / a);
  c.aspect = medida.l / medida.a;
  c.setViewOffset(medida.l, medida.a, THREE.MathUtils.clamp((pe.x + topo.x) / 2 - w / 2, 0, medida.l - w), THREE.MathUtils.clamp((pe.y + topo.y) / 2 - h * (tudo ? 0.64 : mar ? 0.4 : 0.52), 0, Math.max(0, medida.a - h)), w, h);
  c.updateProjectionMatrix();
  rend.setPixelRatio(1); rend.setSize(l, a, false); rend.render(cena, c);
  const t = document.createElement('canvas'); t.width = l; t.height = a;
  t.getContext('2d')!.drawImage(tela, 0, 0);
  rend.setPixelRatio(nitidez); enquadra();
  return t;
}
/** Retrato de costas com o fundo recortado: quem está assistindo TV com a criança. Tira duas fotos, no preto e no branco, e a diferença é o fundo. */
function deCostas(c: Capivara, lado = 320): string {
  const r = c.raiz, pai = r.parent, antes = { p: r.position.clone(), g: r.rotation.clone(), e: r.scale.clone(), v: r.visible }, [fundo, nevoa] = [cena.background, cena.fog], cor = rend.getClearColor(new THREE.Color()), via = cena.children.map((x) => [x, x.visible] as const);
  const olho = new THREE.PerspectiveCamera(26, 1, 0.1, 40), t = document.createElement('canvas'), x = t.getContext('2d', { willReadFrequently: true })!; t.width = t.height = lado;
  try {
    for (const [o] of via) if (!(o as THREE.Light).isLight && o !== sol.target) o.visible = false;
    cena.add(r); r.visible = true; r.position.set(0, 0, 0); r.rotation.set(0, Math.PI, 0); r.scale.setScalar(1 / c.tamanho); r.updateMatrixWorld(true);
    olho.position.set(0, 1.5, 5.1); olho.lookAt(0, 1.32, 0); cena.background = cena.fog = null;
    rend.setPixelRatio(1); rend.setSize(lado, lado, false);
    const foto = (q: number) => { rend.setClearColor(q, 1); rend.shadowMap.needsUpdate = true; rend.render(cena, olho); x.drawImage(tela, 0, 0); return x.getImageData(0, 0, lado, lado); };
    const p = foto(0x000000), b = foto(0xffffff), d = p.data;
    for (let i = 0; i < d.length; i += 4) { const a = Math.min(1, Math.max(0, 1 - (b.data[i] + b.data[i + 1] + b.data[i + 2] - d[i] - d[i + 1] - d[i + 2]) / 765)); if (a > 0.02) { d[i] /= a; d[i + 1] /= a; d[i + 2] /= a; } d[i + 3] = a * 255; }
    x.putImageData(p, 0, 0); return t.toDataURL('image/webp', 0.9);
  } finally {
    rend.setClearColor(cor); cena.background = fundo; cena.fog = nevoa; for (const [o, v] of via) o.visible = v;
    if (pai) pai.add(r); else r.removeFromParent(); r.position.copy(antes.p); r.rotation.copy(antes.g); r.scale.copy(antes.e); r.visible = antes.v;
    rend.setPixelRatio(nitidez); rend.setSize(medida.l, medida.a, false);
  }
}
/** O sol e o tamanho do pedaço que recebe sombra; `x` é para onde a câmera foi. */
function solDe(k: number, x = 0): void {
  sol.position.set(-2.6 * k + x, 5.2 * k, 4.6 * k); sol.target.position.x = x;
  Object.assign(sol.shadow.camera, { left: -3.6 * k, right: 3.6 * k, top: 4 * k, bottom: -2.8 * k, far: 16 * k });
  sol.shadow.camera.updateProjectionMatrix();
}
function enquadra(seg = 0): void {
  mede();
  const a = medida.l / medida.a;
  cam.aspect = a;
  rend.setSize(medida.l, medida.a, false);
  if (filme) { filme.mede(a); return; }
  if (jogo) { jogo.enquadra(); return; }
  if (mama.ativa) { cam.updateProjectionMatrix(); mama.foca(seg); return; }
  if (lojinha.aberta || atelie.aberto) { (lojinha.aberta ? lojinha : atelie).foca(seg); cam.updateProjectionMatrix(); return; }
  if (dupla.enquadra(seg)) { cam.updateProjectionMatrix(); return; }
  if (casinha?.aberta) { casinha.enquadra(); return; }
  if (rua?.oficina.aberta) { rua.oficina.enquadra(); return; }
  if (ajuda?.ativa) { ajuda.enquadra(); return; }
  if (historia?.ativa) { historia.enquadra(); return; }
  if (pet?.cuidando) { pet.enquadra(seg); return; }
  if (cuida?.ativa && !pinca?.lenteAberta) { cuida.enquadra(seg); return; } // com a câmera já aberta pelos dedos, ela fica onde está
  if (parede?.vendo) { cam.updateProjectionMatrix(); parede.enquadra(seg); return; }
  if (lugar === 'vila' && povo?.proseando) { cam.updateProjectionMatrix(); povo.conto.enquadra(seg); return; }
  if (lugar === 'vila') {
    // vista de cima: a cidade toda, ou só a casa na hora de arrumar
    const perto = rua?.editando;
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const d = perto ? Math.max(7, 3.8 / a) / 2 / t : Math.max(9.2, 7.2 / a) / 2 / t;
    const alvo = perto ? new THREE.Vector3(-1.78, -0.92, 0.2) : new THREE.Vector3(0, 1.05, 0.2);
    const inclina = perto ? 0.2 : 0.52;
    if (!perto && pinca?.u) { pinca.poe(); return; }
    olhaDe(v3(alvo.x, alvo.y + Math.sin(inclina) * d, alvo.z + Math.cos(inclina) * d), alvo);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    rua?.placas();
    return;
  }
  if (lugar === 'parque' && !inicio && parque) { parque.enquadra(seg); return; }
  if (lugar === 'academia' && !inicio && academia) { academia.enquadra(seg); return; }
  if (lugar === 'shopping' && !inicio && compras) { compras.enquadra(seg); return; }
  if (lugar === 'medico' && !inicio && consulta?.ativa) { cam.updateProjectionMatrix(); consulta.enquadra(seg); return; }
  if (lugar === 'horta' && !inicio && horta) { cam.updateProjectionMatrix(); horta.enquadra(seg); return; }
  if (lugar === 'praia' && !inicio && praia) { praia.enquadra(seg); return; }
  if (inicio) {
    // ela ocupa o espaço que sobra entre o balão e o cartão, com folga em cima para pular e girar sem sair da tela
    const cartao = document.querySelector<HTMLElement>('#janela .cartao')?.offsetHeight ?? 260;
    const topo = 128; // balão da fala
    const livre = Math.max(150, medida.a - cartao - 36 - topo);
    const bicho = capi.topo.getWorldPosition(v3()).y - capi.raiz.position.y + 0.3;
    const alto = Math.max((bicho * 1.16 * medida.a) / livre, (bicho * 1.05) / a);
    const d = alto / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    // o pé dela fica logo acima do cartão
    const meio = alto * (0.5 - (cartao + 36) / medida.a) - 0.08;
    olhaDe(v3(0, meio + 0.3, d + 0.2), v3(0, meio, 0), seg);
    cam.updateProjectionMatrix();
    return;
  }
  if (altoAula && lugar === 'escola') { enquadraAula(seg); return; }
  const fora = comAmigos(lugar);
  const loja = lugar === 'mercado' || lugar === 'atelie';
  const alto = loja ? 4.8 : fora ? 4.5 : 3.95;
  const largo = loja ? 3.7 : fora ? (amigos.length > 2 ? 4.25 : lugar === 'quintal' ? 3.8 : 3.4) : 2.5;
  let d = Math.max(alto, largo / a) / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  let olho = 1.12;
  const chao = a < 1 && !dormindo ? cuida?.chao ?? [] : [];
  if (chao.length) {
    // tem coisa no chão: o chão sobe até passar da barrinha, para nada ficar na frente da sujeira, e ela cabe embaixo do balão
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), y = 1.75, baixo = topoGuardado() - 10, cima = $('#fala').offsetTop + 14, prova = cam.clone();
    const cabeca = capi.topo.getWorldPosition(v3()).y - capi.raiz.position.y + 0.12;
    for (let i = 0; i < 9; i++) {
      const c = d + 0.4, desce = Math.max(...chao.map(([py, pz]) => Math.atan2(y - py, c - pz))) - Math.atan(((2 * baixo) / medida.a - 1) * t);
      olho = Math.min(1.12, y - Math.tan(desce) * c);
      prova.position.set(0, y, c); prova.lookAt(0, olho, 0); prova.updateMatrixWorld();
      if (((1 - v3(0, cabeca, 0).project(prova).y) / 2) * medida.a >= cima) break;
      d *= 1.04;
    }
  }
  if (lugar === 'quintal') {
    // a beirinha do laguinho fica sempre acima dos botões, em qualquer celular e com ela de qualquer tamanho
    const livre = 1 - (2 * (topoGuardado() - 4)) / medida.a;
    const desce = Math.atan2(1.75, d + 0.4 - 2.42) - Math.atan(-livre * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    olho = Math.max(0.2, Math.min(olho, 1.75 - Math.tan(desce) * (d + 0.4)));
  }
  olhaDe(v3(0, 1.75, d + 0.4), v3(0, olho, 0), seg);
  cam.updateProjectionMatrix();
}
new ResizeObserver(() => { if (!mede()) return; enquadra(); aula.aponta(); }).observe(tela);
// ao fechar o teclado, o iPhone às vezes deixa a página fora do lugar
addEventListener('focusout', () => { setTimeout(() => scrollTo(0, 0), 60); });

/* ---------- jogar em dupla (src/dupla) ---------- */
const gramado = new THREE.Plane(v3(0, 1, 0));
/** O armário de cada capibara de fora; o dela é `armario`. */
const armarios = new WeakMap<Capivara, Armario>();
const dupla = ligaDupla({
  capi, e, som, cena, tela, medida, fotos, arte, fechar: I.fechar, volta: I.volta, v3, modelo, solta, aviso, fala: (id) => void fala(id),
  olha: (p, a, seg) => olhaDe(p, a, seg), chao: (ev) => { mira(ev); return raio.ray.intersectPlane(gramado, v3()); },
  naTela: (p) => { p.project(cam); return [((p.x + 1) / 2) * medida.l, ((1 - p.y) / 2) * medida.a]; },
  retrato: (tom, alto, longe) => retrato('capi', tom, 224, alto, longe), cortina: (f, onde) => cortina(f, 0, onde), enquadra: (seg) => enquadra(seg),
  vai: (l) => vai(l), parque: () => { apronta('parque'); return parque; }, brinquedos: BRINQUEDOS, faz: (d) => mexe.faz(d),
  alegra: (q) => { ganha('alegria', q); pinta(); }, // por dia, no máximo 6 de experiência e 5 moedas, e uma fruta guardada
  premia: () => { if (umaVez('dupla')) por('dupla')(6, 1); },
  guarda: (id) => { if (umaVez('dupla_fruta')) { e.despensa[id] = (e.despensa[id] ?? 0) + 1; gravar(e); } },
  anda: (q) => { mexe.andando = q; }, idade: () => fase(e.xp), descansada: (f) => descansada(f), pelos: () => perfil(forca).amigos, roupas: () => ROUPAS, cores: () => CORES.map((c) => c.id),
  ocupa: (sim) => { larga(); if (sim) { ajuda?.mudou(); todosNoLugar(); } entrando = 0; giro.alvo = 0; mexe.ocupado = sim; mexe.andando = 0; if (!sim) { capi.raiz.position.set(0, 0, 0); capi.raiz.rotation.y = 0; enquadra(); } for (const a of amigos) a.raiz.visible = comAmigos(lugar); },
  nova: async () => { const c = new Capivara(); await c.carregar('./modelos/capivara.bin'); return c; },
  veste: (c, usa) => { const u = PESO.u, a = armarios.get(c) ?? new Armario(c); armarios.set(c, a); PESO.u = c.base.uni.uPeso; a.veste(usa); PESO.u = u; }, acha: achaRoupa,
  coracao: () => coracoes(3), rosto: (c, tom) => retrato(c, tom, 160, 1.32, 3.5),
  casa: () => new Promise<void>((pronto) => {
    const chegou = () => { if (lugar === 'quintal' && !fechando) pronto(); else setTimeout(chegou, 120); };
    if (lugar !== 'quintal') cortina(() => vai('quintal'), 0, 'quintal');
    chegou();
  }),
  jogos: { /* os do Príncipe são de uma criança só: a outra pode não ter ele */ todos: () => brinca!.todos().filter((x) => !x.id.startsWith('pr_')), entra: (id, n, f, par) => brinca!.juntas(id, n as 0 | 1 | 2, f, par), sai: () => brinca!.desmonta(), pontos: () => brinca!.palco()?.pontos ?? 0 },
});

let antes = performance.now();
const delta = () => { const a = performance.now(); const d = (a - antes) / 1000; antes = a; return d; };
let semDesenho = false; // só para testes
let coberta = false; // a cortina está fechada e o lugar ainda está ficando pronto
let salva = 0;
let pede = 7;
let pediu = { m: '', n: 0 };
let atoEm = 5;
const medidor = new Medidor();
/** Segundos que esta criança já jogou hoje. */
const usoHoje = (): number => e.uso[diaDe()] ?? 0;
/** Os pais marcaram um tempo de brincar: ela se despede e só um adulto continua. */
function descansa(m: Motivo): void {
  dupla.sai();
  if (parque?.sair() || academia?.sair() || praia?.sair() || compras?.sair()) return; // desce do brinquedo antes de se despedir
  if (jogo || mexe.ocupado || papeando() || $('#janela').className) return;
  void fala('boanoite');
  capi.agir('boceja');
  gravar(e);
  // o tempo só recomeça quando um adulto libera (ou depois de meia hora de descanso)
  const [titulo, texto] = m === 'cama' ? ['Hora de dormir!', 'O jogo também foi dormir. Até amanhã!'] : m === 'limite' ? ['Até amanhã!', 'Por hoje já brincamos bastante.'] : ['Hora de descansar!', 'Já brincamos bastante. Volte mais tarde!'];
  porta({ som, titulo, texto, segue: () => { libera(m, usoHoje()); fechaJanela(); } });
}
let zz = 0;
function voaGotas(dt: number): void {
  for (let i = gotas.length - 1; i >= 0; i--) {
    const g = gotas[i];
    g.vida -= dt;
    g.v.y -= g.peso * dt;
    g.m.position.addScaledVector(g.v, dt);
    // nasce crescendo e some encolhendo, nunca de uma vez
    const cresce = Math.min(1, (g.total - g.vida) / 0.12), some = Math.min(1, g.vida / (g.m.geometry === esfera ? 0.12 : 0.45));
    g.m.scale.setScalar((g.m.geometry === geoC ? 0.085 : g.tam) * Math.max(0.01, cresce * cresce * (3 - 2 * cresce) * some));
    if (g.m.geometry === geoE) g.m.rotation.y += dt * 6;
    if (g.m.geometry === geoC) g.m.position.x += Math.sin((g.total - g.vida) * 5.5 + i) * dt * 0.25;
    if (g.vida <= 0) { cena.remove(g.m); gotas.splice(i, 1); }
  }
}
let voltas = 0;
function passo(dt: number): void {
  if (!filme && !(voltas++ % 8)) sombraDoQueAparece(cena, cam, sol);
  passaSurge(dt);
  if (filme) { filme.passo(dt); return; }
  desliza(dt);
  aula.passo(dt);
  // o tempo no joguinho também conta; ela só se despede quando a partida acaba
  const acabou = inicio ? '' : contaTempo(dt, usoHoje);
  if (!inicio) contaUso(e, dt);
  if (!inicio && e.aprendeu && (espiaNegocio -= dt) < 0) { espiaNegocio = 4; negocio?.tique(); }
  if (!inicio && !TESTE) educa.relogio(dt, () => aulaLivre() && !document.body.classList.contains('ajudando'), pausa, () => { if (lugar !== 'quarto') cortina(() => vai('quarto'), 0, 'quarto'); });
  dia.passo(dt, dormindo);
  if (!inicio && (!TESTE || PREMIOS)) chamaPremio(dt);
  if (lugar === 'escola') { lili?.passo(dt, capi.raiz.position); momentos.passo(dt); }
  if (!inicio && (!TESTE || CHAMA_AMIGA) && CASA.includes(lugar)) conversa.passo(dt, () => aulaLivre() && !papeando() && !dormindo && !som.conversando() && !document.body.classList.contains('ajudando') && !dia.arruma.ativa && !mama.ativa);
  ocupa(dt);
  if (ajuda?.ativa) { ajuda.passo(dt); voaGotas(dt); return; }
  if (historia?.ativa) { historia.passo(dt); voaGotas(dt); return; }
  if (!inicio && !jogo) { if (acabou) descansa(acabou); mexe.passo(dt); asAlas?.passo(dt); emocoes.passo(dt); rotina.esfrega(raio.ray, dt, apertado); maos.passo(dt, raio.ray, apertado); vigilia.passo(dt); vidro.passo(dt); rotina.respira(performance.now() / 1000); }
  if (estudio.grupo.visible) estudio.passo(dt);
  const agora = performance.now();
  if (!jogo && !inicio && e.aprendeu) gastar(e, dt, dormindo);
  const andando = jogo ? jogo.passo(dt) : atelie.aberto ? atelie.mexe : entrando && lugar !== 'banho' ? vemAndando() : casinha?.aberta ? 0 : Math.max(mexe.andando, rua?.anda(dt) ?? 0, parque?.anda ?? 0, academia?.anda ?? 0, praia?.anda ?? 0, compras?.anda ?? 0);

  if (segurando && !voando) segurando.position.lerp(naMao, 1 - Math.exp(-dt * 28));
  if (comida && segurando) {
    const boca = capi.pontoBoca(v3());
    if (voando) {
      const longe = saiu.distanceTo(boca);
      voando = Math.min(1, voando + dt / (0.16 + 0.3 * Math.min(1, longe)));
      segurando.position.lerpVectors(saiu, ehBebida(comida.id) ? boca : boca.clone().add(v3(0, -0.14, 0.19)), voando * voando * (3 - 2 * voando));
      segurando.position.y += Math.sin(voando * Math.PI) * 0.22 * Math.min(1, longe);
    }
    capi.abrirBoca(voando || boca.distanceTo(segurando.position) < 1.25 ? 1 : 0);
    if (voando >= 1) come();
  }
  if (lugar === 'banho') banho(dt);
  mama.passo(dt);
  if (mamava !== bebe()) { mamava = bebe(); if (lugar === 'cozinha') bandeja(); } // cresceu: a cozinha já mostra a comida de gente grande
  if (e.mama === 1 && !bebe() && folgada()) tchauMama();
  for (let i = bebendo.length - 1; i >= 0; i--) if (bebendo[i].passo(dt, capi.pontoBoca(v3()))) bebendo.splice(i, 1);
  for (let i = mordidas.length - 1; i >= 0; i--) {
    const { m, tipo } = mordidas[i];
    m.t += dt;
    const vem = DENTADAS[m.dadas] ?? ACABA;
    const falta = vem - m.t;
    capi.abrirBoca(falta < 0.24 && falta > 0 ? 1 : 0);
    // a comida vai até a boca em cada dentada e volta um pouquinho
    const ida = THREE.MathUtils.smoothstep(1 - Math.min(...[...DENTADAS, ACABA].map((d) => Math.abs(d - m.t))) / 0.22, 0, 1);
    m.o.position.copy(capi.pontoBoca(v3())).add(new THREE.Vector3(Math.sin(m.t * 5) * 0.012, -0.15 + ida * 0.05, 0.2 - ida * 0.07));
    m.o.rotation.z = Math.sin(m.t * 6.5) * 0.09;
    m.segue();
    if (m.t >= vem) {
      if (m.dadas < DENTADAS.length) {
        m.arranca();
        som.morde(tipo, m.dadas - 1);
        som.mastiga(tipo, 0.26);
        farelos(m.id, 8);
      } else {
        som.morde(tipo, m.dadas);
        farelos(m.id, 5);
        som.mastiga(tipo, 0.2);
        setTimeout(() => som.engole(), 420);
        m.solta();
        capi.abrirBoca(0);
        mordidas.splice(i, 1);
      }
    }
  }
  if (entrando > 0) {
    entrando = Math.max(0, entrando - dt * (lugar === 'banho' ? 2.2 : 0.85));
    if (lugar === 'banho') {
      // pulo na tina, com água para todo lado
      capi.raiz.position.y = piso(lugar) + 2.5 * entrando * entrando;
      if (!entrando) { som.mergulho(); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28; solta('agua', new THREE.Vector3(Math.cos(a) * 0.8, 0.95, Math.sin(a) * 0.6 + 0.2), 0.03 + Math.random() * 0.03, new THREE.Vector3(Math.cos(a) * 1.4, 2 + Math.random() * 1.6, Math.sin(a) * 1.1), 0.9, 7); } }
    } else {
      // vem andando de lado, freia e vira de frente
      const q = Math.max(0, (entrando - 0.16) / 0.84);
      const u = q * q * (1.6 - 0.6 * q);
      const x = 2.6 * u, [z, de, ate] = POR_ONDE[lugar] ?? [0, 0, 1], t = THREE.MathUtils.clamp((x - de) / (ate - de), 0, 1);
      capi.raiz.position.x = lado * x;
      capi.raiz.position.z = z * t * t * (3 - 2 * t);
      capi.raiz.rotation.y = -lado * (1.46 + Math.atan((z * 6 * t * (1 - t)) / (ate - de))) * THREE.MathUtils.smoothstep(entrando, 0.02, 0.32); // o focinho aponta para onde ela vai
      if (!entrando) capi.freia();
    }
  }

  const media = MEDIDAS.reduce((s, m) => s + e[m], 0) / MEDIDAS.length;
  const pior = Math.min(...MEDIDAS.map((m) => e[m]));
  capi.humor = dormindo || mexe.cochila || consulta?.cochila ? 'dormindo' : pior < 14 ? 'triste' : media > 72 ? 'feliz' : 'normal';
  if (lugar !== 'banho' || !ferramenta) capi.sujeira = THREE.MathUtils.clamp((62 - e.banho) / 55, 0, 1);
  if (apertado || segurando) {
    const c = capi.raiz.position.clone().setY(1.4).project(cam);
    capi.olhar.set(THREE.MathUtils.clamp((dedo.x - c.x) * 1.3, -1, 1), THREE.MathUtils.clamp((dedo.y - c.y) * 1.3, -1, 1));
  } else if (mexe.zonza) capi.olhar.set(Math.cos(agora / 150) * 1.2, Math.sin(agora / 150));
  else capi.olhar.set(Math.sin(agora / 2300) * 0.35, Math.sin(agora / 3100) * 0.15);
  if (jogo) { capi.olhar.copy(jogo.olhar); capi.humor = 'feliz'; }
  lojinha.passo(dt);
  atelie.passo(dt);
  dupla.passo(dt);
  corpoDela();
  alvo.scale.set(capi.tamanho * (1 + Math.max(0, e.peso) * 0.2), capi.tamanho * (1.24 - capi.tamanho * 0.24), capi.tamanho * (1 + Math.max(0, e.peso) * 0.2));
  voaMoscas(agora / 1000);
  if (capi.humor === 'triste' && !dormindo && Math.random() < dt * 0.9) { som.faz('triste'); const s = capi.raiz.scale.y * capi.tamanho; solta('agua', capi.raiz.position.clone().add(new THREE.Vector3(Math.random() < 0.5 ? -0.27 : 0.27, 1.38, 0.58).multiplyScalar(s)), 0.03 * s, new THREE.Vector3(0, -0.2, 0.1), 0.9, 1.6); }
  enjoada = Math.max(0, enjoada - dt);
  capi.enjoo += ((enjoada > 0 ? 1 : 0) - capi.enjoo) * Math.min(1, dt * 4);
  if (enjoada > 0 && !capi.ocupada) capi.balanca(0.25);
  capi.atualizar(dt, andando, (jogo ? jogo.partida.perninhas : rua?.ritmo || compras?.ritmo) || 0);
  maos.depois(dt);
  espuma?.passo(dt);
  parque?.passo(dt);
  academia?.passo(dt);
  compras?.passo(dt);
  caixote?.passo(dt);
  dupla.depois(dt);
  praia?.passo(dt);
  consulta?.passo(dt);
  horta?.passo(dt);
  saude?.passo(dt);
  if (comAmigos(lugar)) atrasDela(dt);
  if (comAmigos(lugar) && !jogo && !parque?.brincando && !praia?.brincando) amigos.forEach((a, i) => { a.olhar.set(Math.sin(agora / 1900 + i * 2) * 0.5, 0.1); a.atualizar(dt, a === atras ? passada : 0); if (!a.ocupada && Math.random() < dt * 0.07) a.pular(); });

  voaGotas(dt);
  ajuda?.visitando(dt);
  historia?.vigia(dt); vivo?.passo(dt); surpresas?.passo(dt); achados?.passo(dt); cuida?.passo(dt); niver?.passo(dt); copa.passo(dt);
  pet?.passo(dt);

  sonhos?.passo(dt); grandes?.passo(dt); radio?.dormiu(dormindo); radio?.passo(dt); televisao?.dormiu(dormindo); televisao?.passo(dt); raposa?.passo(dt); principe?.passo(dt); parede?.passo(dt);
  mexe.noite = (dormindo && !jogo) || vigilia.ativa;
  escuro += ((dormindo && !jogo ? 1 : vigilia.ativa ? 0.45 : 0) - escuro) * (1 - Math.exp(-dt * 3));
  sol.intensity = 2.5 - escuro * 2.2;
  ceu.intensity = 0.75 - escuro * 0.45;
  cena.environmentIntensity = 0.3 - escuro * 0.2;
  ceu.color.setRGB(1 - escuro * 0.45, 1 - escuro * 0.35, 1);
  $('#noite').style.opacity = String(Math.max(escuro, emocoes.sombra));
  if (lugar === 'quarto') ((cenarios.quarto.grupo.getObjectByName('vidro') as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setRGB(1 - escuro * 0.85, 1 - escuro * 0.8, 1 - escuro * 0.55);
  festas?.passo(dt);
  povo?.passo(dt); soltos?.passo(dt); pinca?.passo(dt); if (lugar === 'quintal') lar?.passo(dt);
  casinha?.passo(dt);
  if ((dormindo && !jogo) || mexe.cochila) {
    zz -= dt;
    if (zz <= 0) {
      zz = dormindo ? 1.1 : 0.6;
      const z = document.createElement('b');
      z.textContent = 'z';
      z.style.left = `${54 + Math.random() * 8}%`;
      if (!dormindo) { z.className = 'soneca'; document.body.append(z); } else $('#noite').append(z);
      setTimeout(() => z.remove(), 2600);
    }
    // a energia enche na frente da criança; cheia, brilha um instante e ela desperta
    if (dormindo) {
      const barra = document.querySelector<HTMLElement>('.descanso');
      if (barra) barra.querySelector('u')!.style.width = `${e.sono}%`;
      if (e.sono >= 100 && !(cheiaT > 0) && !sonhos?.segura()) { cheiaT = 0.9; barra?.classList.add('cheia'); som.faz('brilho'); }
      if (cheiaT > 0 && (cheiaT -= dt) <= 0) { cheiaT = 0; acorda(true); }
    }
  }

  cenarios[lugar].anima?.(agora / 1000);
  if (falaFim && agora > falaFim) { $('#fala').classList.remove('on'); falaFim = 0; }
  if (vivo?.ocupado()) { pede = Math.max(pede, 4); atoEm = Math.max(atoEm, 1.5); } // tem cena no cenário: ela presta atenção
  if (pinca?.aberto) pede = Math.max(pede, 5); // no mapa ela só fala do mapa
  pede = som.conversando() ? Math.max(pede - dt, 3) : pede - dt; // a conversa à toa não entra em cima de uma fala
  if (pede <= 0 && e.aprendeu && !vigilia.ativa && !dia.arruma.ativa && !mexe.ocupado && !dormindo && !jogo && !segurando && !$('#janela').classList.contains('on')) {
    const m = MEDIDAS.reduce((a, b) => (e[a] < e[b] ? a : b));
    // pediu a mesma coisa três vezes e ninguém veio: espera mais, para não virar ladainha
    pediu = pediu.m === m ? { m, n: pediu.n + 1 } : { m, n: 1 };
    pede = pediu.n > 3 ? 26 : 11;
    if (MATA[m]?.includes(lugar)) copa.chama();
    if (m === 'fome' && e.fome < 45) { som.ronco(); capi.balanca(); } else if (e[m] < 45) som.falta(m);
    if (!e.meta && !doDia(e).viu?.some((x) => /^g_(abriu|convite)$/.test(x))) { viu(e, 'g_convite'); void fala('g_convite'); }
    else if (e[m] >= 45 && vidro.quer()) pede = 14;
    else if (faixa(e.peso) && Math.random() < 0.35) void fala(e.peso > 0 ? um('mexer1', 'mexer2', 'mexer3', 'mexer4') : 'magra');
    else if (e[m] < 45) { void fala({ fome: um('fome1', 'fome1', 'fome2'), sede: um('sede1', 'sede2'), banho: um('banho1', 'banho2'), alegria: um('brincar1', 'brincar2', 'brincar3', 'brincar4'), sono: um('sono1', 'sono2') }[m]); }
    else if (lugar === 'vila') { if (!rua?.andando) void fala(papo(lugar)); }
    else if (Math.random() < 0.3) { capi.agir('danca'); if (comAmigos(lugar)) amigos.forEach((a) => a.agir('danca')); void fala('danca'); }
    else { capi.acenar(); const a = comAmigos(lugar) ? amigos[Math.floor(Math.random() * amigos.length)] : null; if (a && a.especie !== 'capi' && Math.random() < 0.6) { a.pular(); void fala(um('a', 'b'), a.especie); } else void fala(papo(lugar)); }
  }
  atoEm -= dt;
  if (atoEm <= 0 && !mexe.ocupado && lugar !== 'vila' && !dormindo && !jogo && !segurando && !entrando && !capi.agindo && !capi.ocupada) {
    atoEm = 5 + Math.random() * 6;
    const lista: Ato[] = e.sono < 40 ? ['boceja', 'espreguica'] : media > 65 ? ['danca', 'olha', 'palmas', 'coca', 'espreguica'] : ['olha', 'coca', 'espreguica'];
    const faz = um(...lista) as Ato;
    if (!ajuda?.visita || (faz !== 'espreguica' && faz !== 'danca')) capi.agir(faz); // com visita do lado, nada de abrir os braços
    if (comAmigos(lugar) && Math.random() < 0.6) amigos[Math.floor(Math.random() * amigos.length)]?.agir(um('danca', 'palmas', 'olha') as Ato);
  }
  salva += dt;
  if (salva > 3) { salva = 0; gravar(e); pinta(); }
}
/** Passa o tempo do quadro em fatias curtas. No celular que engasga ela anda o mesmo tanto, em vez de virar câmera lenta; depois de um buraco grande, só o pedaço do fim conta. */
function avanca(bruto: number): void {
  if (coberta) return; // atrás da cortina nada anda: quem entra no lugar só começa quando ela vai abrir
  const dt = Math.min(bruto, 0.15);
  const n = Math.max(1, Math.ceil(dt / 0.05 - 0.01));
  for (let i = 0; i < n; i++) passo(dt / n);
}
let ultimoQuadro = 0;
function laco(agora = 0): void {
  requestAnimationFrame(laco);
  // celular simples: 30 quadros firmes ficam mais macios do que 45 aos trancos
  if (nivelDe('anima', forca) === 0 && agora - ultimoQuadro < 30) return;
  ultimoQuadro = agora;
  const bruto = delta();
  avanca(bruto);
  if (perfil(forca).cada > 1 && quadro % (aperto > 1 ? 6 : perfil(forca).cada) === 0) rend.shadowMap.needsUpdate = true;
  if (!semDesenho && !coberta) rend.render(cena, filme?.cam ?? cam);
  // se mesmo assim engasgar, baixa um degrau (30 quadros por segundo é normal com a bateria no modo de economia)
  quadro++;
  const desce = coberta || teste ? 0 : medidor.quadro(bruto, graficoNaMao() ? 0.09 : forca ? 0.037 : 0.05);
  if (desce && graficoNaMao()) aliviaGrafico();
  else if (desce && !desenhoPesa()) medidor.respira(25);
  else if (desce) {
    desceuEm = performance.now();
    if (forca) ajustaForca(Math.max(0, forca - desce) as Forca); else if (aperto < 2) aperta(aperto + 1);
    lembra(forca, aperto);
  }
}

/** O celular às vezes toma de volta a memória do desenho e a tela congela: guarda tudo e volta sozinho, mais leve. */
tela.addEventListener('webglcontextlost', () => {
  if (pronto && !inicio) gravar(e);
  try {
    const n = Number(sessionStorage.getItem('capivara.voltou')) || 0;
    if (pronto && !inicio && jogador) sessionStorage.setItem('capivara.volta', JSON.stringify({ p: jogador, l: indo ?? lugar }));
    // caiu várias vezes seguidas: quem decide tentar de novo é a criança, com um botão (antes a tela ficava parada para sempre)
    if (n > 2) {
      sessionStorage.removeItem('capivara.voltou');
      document.querySelector('#cortina')?.remove();
      cartaoBaixo('<h2>Vamos tentar de novo?</h2><button class="acao verde" id="b-tenta"><span>Tentar</span></button>');
      $('#b-tenta').onclick = () => location.reload();
      return;
    }
    sessionStorage.setItem('capivara.voltou', String(n + 1));
    lembra(Math.max(0, forca - 1) as Forca, forca ? 0 : Math.min(2, aperto + 1));
    sessionStorage.setItem('capivara.filme', '1');
  } catch { return; }
  location.reload();
});

document.addEventListener('visibilitychange', () => {
  if (!pronto) return;
  if (document.hidden) { gravar(e); som.pausa(true); }
  else { if (!inicio) { passou(e); e.quando = Date.now(); e.mascote = { ...e.mascote }; } delta(); medidor.respira(); som.pausa(false); pinta(); } // só desconta o tempo fora: reler o salvo apagaria tudo na navegação privada
});
// fechar a aba ou voltar a página também cala; na volta pela seta do navegador, o jogo ainda está aqui
addEventListener('pagehide', () => { if (pronto) som.pausa(true); });
addEventListener('pageshow', (ev) => { if (ev.persisted && pronto && !document.hidden) som.pausa(false); });
document.addEventListener('click', (ev) => { if ((ev.target as HTMLElement).closest('button')) treme(); });
$('#b-loja').onclick = () => { som.toque(); abreLoja(); };
mochila({ som, icones: I, fecha: () => fechaJanela(), livre: () => !$('#janela').classList.contains('on') });
const nadaAberto = (): boolean => !(jogo || inicio || dormindo || fechando || mexe.ocupado || rua?.andando || rua?.editando || casinha?.aberta || ajuda?.ativa || historia?.ativa || pet?.cuidando || papeando() || $('#janela').classList.contains('on'));
premiados = premiar({ e, som, get calmo() { return calmo; }, livre: nadaAberto, roda: () => abreRoda(), presente: () => telaPasse(mesaPremios), bau: () => premios.telaBau(mesaPremios) });
novas = novidades({ e, som, icones: I, nivel: () => nivel(e.xp), fala: (id) => void fala(id as never, 'capi', true), salva: () => gravar(e), fecha: () => fechaJanela(), livre: nadaAberto, vai: (id) => { if (id === 'mochila') quando(nadaAberto, () => $('#b-bolsa').click(), () => false); else if (id === 'roleta') quando(nadaAberto, () => $('#b-pr-roda').click(), () => false); else if (id === 'casa') quando(nadaAberto, () => { if (!CASA.includes(lugar)) vai('cozinha'); quando(podeGirar, () => asAlas?.vai(1), () => false); }, () => false); else if (id === 'principejogos2') quando(nadaAberto, jogosDele, () => false); else if (id === 'principepapel') papelzinho?.agoraMesmo('coco'); else if (id === 'principehist' || id === 'principeveneza' || id === 'principeegito' || id === 'principetoquio' || id === 'principeislandia' || id === 'principenovayork' || id === 'principeaustralia' || id === 'principechina' || id === 'principeoficina' || id === 'principecastelo' || id === 'principepedidos') quando(nadaAberto, () => principe!.painel(), () => false); } });
$('#b-fase').onclick = crescimento;
$('#b-moedas').onclick = ganhos;
sonoriza(som);
$('#b-ajustes').onclick = () => {
  som.toque();
  let recomeca = false;
  telaAjustes({
    som, fecha: () => { if (recomeca) location.reload(); else fechaJanela(); },
    prova: (c) => { if (c === 'voz') void fala('oi'); else if (c === 'efeitos') som.cuic(); },
    troca: () => { if (!recomeca) gravar(e); location.reload(); },
    passe: (volta) => telaAdulto(mesaPremios, volta),
    apagou: (id) => { if (id === jogador) recomeca = true; },
    mudouNome: () => { /* o nome mora na lista de contas */ },
    quem: () => (recomeca ? undefined : perfis().find((p) => p.id === jogador)),
    mudou: (k) => { if (k === 'baixinho') som.regula(); else if ((GRAFICOS as readonly string[]).includes(k)) trocaGrafico(); }, forca: () => forca,
    filme: () => { if (!recomeca) gravar(e); try { sessionStorage.removeItem('capivara.filme'); } catch { /* sem memória da sessão */ } location.reload(); },
    ensina: () => { if (recomeca) { location.reload(); return; } fechaJanela(); cortina(() => { Object.assign(e, { fome: Math.min(e.fome, 60), sede: Math.min(e.sede, 60), banho: Math.min(e.banho, 60), sono: Math.min(e.sono, 70) }); revendo = true; vai('cozinha'); setTimeout(() => aula.comeca(), 900); }, 0, 'cozinha'); },
    temas: () => { if (recomeca) location.reload(); else festas?.painel(); }, radio: () => { if (recomeca) location.reload(); else radio?.abre(); },
    salva: () => { if (!recomeca) gravar(e); },
    nomeDoJogo: (id) => JOGOS.find((q) => q.id === id)?.nome ?? '',
    habitos: (id, f) => { if (id === jogador) { f(e); gravar(e); } else mexeNoSalvo(id, f); },
    jogador: (volta) => { if (recomeca) { location.reload(); return; } telaJogador(som, e, perfis().find((p) => p.id === jogador)?.jogador ?? '', (nome) => { renomeia(jogador, nome); gravar(e); bandeja(); pinta(); volta(); }, volta); },
  });
};
/** Botão "voltar" do Android. Devolve falso quando já é hora de sair do jogo. */
(window as unknown as { __voltar: () => boolean }).__voltar = () => {
  if (educa.aberto) return true; // ela está conversando e espera a resposta
  if (conversa.aberto) { conversa.fecha(); return true; }
  const j = $('#janela');
  if (j.classList.contains('on')) {
    const b = j.querySelector<HTMLElement>('.fechar, #b-cima, #b-pronta, #b-guarda, #b-chega, #b-oba, #b-tchau, #b-amem, #b-descansei');
    if (b) { b.click(); return true; }
    return pronto && !inicio && !j.querySelector('form, .senha, #falta'); // na hora do descanso, voltar sai do jogo
  }
  if (inicio || !pronto) return false;
  if (fechando) return true; // no meio da passagem ainda não dá para saber de onde ela sai
  if (jogo) { jogo.sai(); return true; }
  if (dupla.ativa) { dupla.volta(); return true; }
  if (ajuda?.ativa) { ajuda.volta(); return true; }
  if (historia?.ativa) { historia.volta(); return true; }
  if (pet?.cuidando) { pet.fecha(); return true; }
  if (cuida?.ativa) { cuida.sai(); return true; }
  if (parede?.vendo) { parede.sai(); return true; }
  if (povo?.proseando) { povo.conto.sai(); return true; }
  if (mama.ativa) { mama.fecha(); return true; }
  if (geladeira.volta()) return true;
  if (pinca?.aberto || (pinca && Math.abs(pinca.u) > 0.05)) { pinca.fecha(); return true; }
  if (camarim.aberto) { camarim.fecha(); return true; }
  if (parque?.sair() || academia?.sair() || praia?.sair() || compras?.sair() || caixote?.sair()) return true;
  if (horta?.sair()) return true;
  if (lugar !== 'cozinha') { vai(naRua(lugar) && lugar !== 'vila' ? 'vila' : lugar === 'horta' ? 'quintal' : 'cozinha'); return true; }
  return false;
};
$('#b-sair').onclick = () => jogo?.sai();
$('#b-escovou').onclick = () => { som.toque(); rotina.pronto(); };
document.querySelectorAll<HTMLElement>('nav button').forEach((b) => { b.onclick = () => { const l = b.dataset.lugar as Lugar; educa.sai(); conversa.fecha(); if (l === lugar && pinca?.mexida) { som.toque(); pinca.fecha(); return; } if ((l === lugar && !dormindo) || papeando()) return; som.toque(); cortina(() => vai(l), 0, l); }; });

/**
 * Atrás da tela de carregar, passa uma vez por tudo o que vai aparecer: assim as formas, as cores e as luzes
 * já estão prontas no aparelho e nada trava no filme nem na primeira visita a cada lugar.
 */
async function prepara(anda: (q: number) => void, f: Filme, soFim: boolean): Promise<void> {
  const respira = () => new Promise((r) => setTimeout(r));
  const depressa = !!rend.getContext().getExtension('KHR_parallel_shader_compile');
  // a cidade e o que fica nela são montados só na primeira visita, atrás da cortina (sem cortina, já vão prontos): aqui atrasariam todas as entradas
  const passa = [...LUGARES.filter((x) => (CASA.includes(x) || (calmo && x !== 'shopping')) && x !== 'cozinha'), 'cozinha' as Lugar];
  const total = passa.length + (soFim ? 1 : Filme.CENAS.length);
  let feito = 0;
  const desenha = async (c: THREE.Camera) => {
    // só o que está à vista agora, com as luzes de agora
    const fora = cena.children.filter((o) => !o.visible);
    cena.remove(...fora);
    // com o recurso do aparelho, prepara sem prender a tela de carregar
    const pronto3d = depressa ? rend.compileAsync(cena, c).catch(() => 0) : Promise.resolve(rend.compile(cena, c));
    if (fora.length) cena.add(...fora);
    await Promise.race([pronto3d, new Promise((r) => setTimeout(r, 5000))]);
    const cortados: THREE.Object3D[] = [];
    cena.traverseVisible((o) => { if (o.frustumCulled) { o.frustumCulled = false; cortados.push(o); } });
    rend.render(cena, c);
    cortados.forEach((o) => { o.frustumCulled = true; });
    anda(++feito / total);
    await respira();
  };
  await f.aquece(() => desenha(f.cam), soFim);
  f.guarda(true);
  const amiga = [...turma.values()];
  const mede1 = !graficoNaMao() && !/[?&](teste|forca)/.test(location.search);
  for (const l of passa) {
    vai(l);
    capi.raiz.visible = true;
    amiga.forEach((a) => { a.raiz.visible = comAmigos(l); });
    estudio.grupo.visible = l === 'cozinha';
    if (espuma) espuma.obj.visible = l === 'banho';
    await desenha(cam);
    // o quintal é o lugar mais pesado: se este aparelho demora nele, já começa com um desenho mais leve
    if (l === 'quintal' && mede1) {
      while (forca && afere() > 15) ajustaForca((forca - 1) as Forca);
      if (!forca) { aperta(apertoLembrado()); if (!aperto && afere() > 30) { nitidez = Math.min(nitidez, 0.85); rend.setPixelRatio(nitidez); enquadra(); } }
      lembra(forca, aperto);
    }
  }
  estudio.grupo.visible = false;
  f.guarda(false);
  for (const l of LUGARES) cenarios[l].grupo.visible = false;
}

async function inicia(): Promise<void> {
  // o jogo guardado sumiu do lugar de sempre? volta a segunda cópia e abre de novo, já com tudo
  limpaLixeira();
  // a conta da família traz o que mudou em outro celular enquanto o jogo carrega
  nuvem.liga(() => { if (!perfilDeAgora() && document.querySelector('#janela .perfis')) quem(); });
  if (await cofre.resgata()) { location.reload(); await new Promise(() => {}); }
  const barra = document.querySelector<HTMLElement>('#abrindo');
  const conta = document.querySelector<HTMLElement>('#abrindo small');
  let cheia = Number(barra?.style.getPropertyValue('--q')) || 0; // a página já andou enquanto baixava o programa
  const andou = (q: number) => { cheia = Math.max(cheia, q); barra?.style.setProperty('--q', String(cheia)); if (conta) conta.textContent = `${Math.round(cheia * 100)}%`; };
  aoBaixar((q) => andou(0.3 + q * 0.45));
  await Promise.all([carregarModelos(), capi.carregar('./modelos/capivara.bin'), document.fonts.load('40px "Lilita One"'), ...AMIGOS.map(async (a) => turma.set(a.id, await trazAmigo(a.id)))]);
  // aparelho simples já começa com o pelo leve, nela e nos amigos
  capi.pelagem(perfil(forca).ela);
  turma.forEach((a) => a.pelagem(perfil(forca).amigos));
  cenarios = montar();
  espuma = new Espuma(capi);
  cena.add(espuma.obj);
  const palco: Palco = {
    capi, som, cena, solta, aviso, menino: () => e.sexo === 'menino',
    fala: (id) => fala(id),
    alegra: (q) => { ganha('alegria', q); pinta(); },
    ganhaComida: (id, motivo) => { if (!umaVez(motivo)) return false; e.despensa[id] = (e.despensa[id] ?? 0) + 1; if (lugar === 'cozinha') bandeja(); return true; },
    geladeira: (porta, cheia) => { larga(); giro.alvo = 0; void geladeira.abre(porta, cheia); },
    premia: (motivo) => { if (umaVez(motivo)) por(motivo)(4, 1); dia.arruma.viu(motivo); },
    olha: olhaDe, enquadra, dorme: () => dorme(), temSede: () => { ensina('lago'); return e.sede <= 94; },
    bebeu: () => { sobe('sede', 60); ganha('sede', 60); coracoes(4); premio(2); void fala(um('agua1', 'agua2')); pinta(); gravar(e); },
    escova: () => palcoEscova(), cozinhar: () => !!caderno?.fogaoDaCasa(),
  };
  mexe = new Mexe(cenarios, palco);
  asAlas = alas({ cenarios, mexe, palco, cam, giro, medida, pode: podeGirar, onde: () => lugar, luz: (x) => { solDe(1, x); rend.shadowMap.needsUpdate = true; }, ensinou: () => e.aprendeu });
  rotina = new Rotina(mexe, palco, cenarios.quarto.grupo);
  camarim = new Camarim({
    capi, som, cam, fala: (id) => void fala(id),
    brilha: (p, n) => { for (let i = 0; i < n; i++) solta('brilho', p.clone().add(new THREE.Vector3(sorte(0.2), sorte(0.2), 0.1)), 0.02 + Math.random() * 0.025, new THREE.Vector3(sorte(0.5), 0.4 + Math.random() * 0.4, 0.2), 0.8); },
    aproxima: () => { const s = capi.tamanho; const largo = Math.min(1, medida.l / medida.a / 0.55); olhaDe(new THREE.Vector3(0, 1.55 * s, (4.7 * s) / largo), new THREE.Vector3(0, 1.0 * s, 0), 0.9); },
    sai: () => { mexe.ocupado = false; enquadra(0.8); compras?.maquiou(); },
    pronto: (q) => { e.maquiagem = q; if (umaVez('maquiou')) por('maquiou')(4, 1); gravar(e); },
  });
  emocoes = new Emocoes(mexe, palco, {
    foto: arte,
    livre: () => !teste && e.aprendeu && !jogo && !inicio && !dormindo && !entrando && !mexe.ocupado && !apertado && !capi.ocupada && CASA.includes(lugar) && !$('#janela').className && capi.humor !== 'triste',
    quintal: () => vai('quintal'),
    sentiu: (q) => { e.sentiu[q] = (e.sentiu[q] ?? 0) + 1; ganha('alegria', 0); gravar(e); },
  });
  for (const l of LUGARES) cena.add(cenarios[l].grupo);
  usaCorpo(capi.base.geo);
  const semFigura = [...COMIDAS.map((f) => f.id), ...JOGOS.map((j) => (j.objeto ? `j_${j.id}` : '')), ...VEICULOS.map((f) => `v_${f.id}`), ...CASAS.map((f) => `casa_${f.id}`), ...ROUPAS_FESTA.map((f) => `r_${f.id}`), ...FOTOS_OFICINA, ...FOTOS_PREDIO].filter((id) => id && !fotos[id]);
  if (semFigura.length) fotografa(undefined, semFigura);
  festas = new Festas({
    cena, tela, cenarios, capi, e, som, sol, ceu, fotos, fala: (id, quem) => fala(id, quem), camera: () => cam, brilhos, veste, bandeja, salva: () => gravar(e), fecha: fechaJanela, leve: () => forca === 0,
    acende: acendeCasas, lar: () => MUNDO_DO_LAR[mora(e.casa)] ?? '', colina: (sim) => lar?.quintal.mostra(sim), tempo: () => (inicio || !!filme || dupla.ativa ? null : ceuDeAgora(e)),
    faisca: (p) => solta('brilho', p.clone(), 0.04 + Math.random() * 0.04, v3(sorte(1.6), 0.8 + Math.random(), 0.5), 1, 1.4), ocupado: () => !!jogo || inicio || dormindo || dupla.ativa,
    feito: (id) => e.hoje.dia === new Date().toLocaleDateString('pt-BR') && e.hoje.feitos.includes(id), umaVez,
    ganhaMoedas: (n) => { premio(2, n); pinta(); gravar(e); },
    ganhaComida: (id) => { e.despensa[id] = (e.despensa[id] ?? 0) + 1; premio(2); if (lugar === 'cozinha') bandeja(); pinta(); gravar(e); },
    surpresa,
  });
  rua = passeio({
    poupa: (segue) => educa.aconselha('gasta', () => {}, segue),
    e, som, capi, cena, cam, amigos, fotos, premio, coracoes, aviso, vai, passa: (f: () => unknown, l: Lugar) => cortina(f, 0, l), bandeja, pinta, fechaJanela, enquadra, estuda, respira, momentos, ora, abreLoja, criaRoupa: () => atelie.abre(), minhasRoupas: () => atelie.minhas(),
    fala: (id, quem, semBalao) => fala(id, quem as Quem, semBalao), alegra: (q) => ganha('alegria', q), protege, onde: () => lugar, salva: () => gravar(e),
    soCasa: (sim) => cenarios.vila.soCasa(sim), cidade: cenarios.vila.grupo,
    sol, tela, olha: olhaDe, retrata: fotografa, faisca: (p) => solta('brilho', p.clone(), 0.02 + Math.random() * 0.025, v3(sorte(0.5), 0.4 + Math.random() * 0.4, 0.2), 0.8, 1),
    entra: (p) => { if (p === 'tempo') maquina!.painel(); else calcada![p](); }, missoes: () => crescimento(), tranca: (p, sim) => cenarios.vila.tranca(p, sim),
    arruma: (fim) => casinha!.abre(fim), vende: () => negocio!.abre(), formou: (q, foto) => dia.formou(q, foto), historias: () => historia!.prateleira(), contou: (quem) => historia!.depois(quem),
  });
  saude = new Saude({
    e, som, capi, cena, fotos, onde: () => lugar, fora: () => aoArLivre(lugar), tempo: () => (inicio || !!filme || dupla.ativa ? null : ceuDeAgora(e)),
    valendo: () => !inicio && !filme && e.aprendeu && !dormindo && !dupla.ativa && !dia.arruma.ativa, livre: () => folgada() && !brincandoFora() && !saude?.cartao, brincando: () => !!jogo || brincandoFora() || !!historia?.ativa || !!ajuda?.ativa,
    abrigada: () => lugar === 'vila' && !!e.veiculo && !DUAS_RODAS.test(e.veiculo), veste_: (r) => [e.usa.cabeca, e.usa.pescoco, e.usa.corpo].some((x) => r.test(x ?? '')),
    fala: (id) => void fala(id as never), veste: () => veste(), salva: () => gravar(e), pinta, brilhos, coracoes, leva: (l) => cortina(() => vai(l), 0, l),
    solta: (c, p) => solta(c, p, 0.02 + Math.random() * 0.025, v3(sorte(0.4), c === 'agua' ? -0.6 : 0.5, 0.1), 0.8, c === 'agua' ? 2.2 : 0.3),
  });
  nasce.medico = () => { consulta = new Consulta({
    e, som, capi, cam, sala: cenarios.medico.grupo, fotos, olha: olhaDe, tela: () => medida, fala: (id, quem) => { if (quem) $('#fala').dataset.nome = 'Doutor Zelo'; return fala(id as never, quem); }, coracoes, brilhos, bandeja,
    solta: (c, p) => solta(c, p, 0.03 + Math.random() * 0.025, v3(sorte(0.6), 0.6, 0.2), 0.9), sara: () => !!saude?.sara(true), premio: () => { premio(10); ganha('alegria', 20); pinta(); gravar(e); },
    volta: () => cortina(() => vai('quintal'), 0, 'quintal'),
  }); };
  placa = new PlacaHorta({ onde: () => lugar, chama: () => chamaHorta(e, nivel(e.xp)), mostra: () => e.aprendeu && !inicio, leva: (l) => { if (papeando() || mexe.ocupado || fechando) return; som.toque(); educa.sai(); conversa.fecha(); cortina(() => vai(l), 0, l); } });
  nasce.horta = () => { horta = new Horta({
    e, som, capi, cam, sala: cenarios.horta.grupo, fotos, olha: olhaDe, tela: () => medida, nivel: () => nivel(e.xp), tempo: () => (inicio || !!filme ? null : ceuDeAgora(e)), fala: (id) => void fala(id as never), coracoes, brilhos,
    solta: (c, p, v, vida, tam = 0.045) => solta(c, p, tam, v, vida, c === 'agua' ? 2.4 : 0.3), premio: por('horta'), pulou: () => por('pula')(8, 5), umaVez, alegra: (q) => { ganha('alegria', q); pinta(); }, bandeja, setas, pinta, salva: () => gravar(e), aviso,
    ocupa: (s) => { mexe.ocupado = s; }, ocupada: () => mexe.ocupado, livre: () => !jogo && !papeando() && !inicio && !filme && !dormindo && !$('#janela').className && !document.querySelector('#cortina'), calmo: () => calmo,
  }); };
  nasce.escola = () => { lili = professora(cenarios.escola.grupo); };
  soltos = new Soltos({
    som, capi, grupo: (l) => cenarios[l].grupo, onde: () => lugar, rua: () => rua, ceu: () => ceuDeAgora(e), fala: (id) => fala(id as never), alegra: (q) => { ganha('alegria', q); }, umaVez, premio: (xp) => { premio(xp); }, carinhos: () => e.carinhos, salva: () => { gravar(e); pinta(); },
    prosa: () => povo?.conto.deQueLado ?? 0, ligado: () => !inicio && !filme && !jogo && !historia?.ativa && !ajuda?.ativa && !dupla.ativa && !dormindo && !atelie.aberto && !casinha?.aberta && !horta?.brincando, livre: () => folgada() && !brincandoFora(),
    solta: (tipo, p) => solta(tipo, p, 0.045 + Math.random() * 0.03, v3(sorte(0.5), 0.6 + Math.random() * 0.4, 0.1), 1.1),
  });
  soltos.forca(forca);
  nasce.vila = () => {  povo = new Povo({
    som, capi, cam, cidade: cenarios.vila.grupo, ligado: () => lugar === 'vila' && !inicio, rua: () => rua, fala: (id) => fala(id, 'povo'), alegra: (q) => ganha('alegria', q), umaVez,
    premio: (xp, moedas) => { por('povo')(xp, moedas); pinta(); gravar(e); }, jaFez: (id) => e.hoje.dia === new Date().toLocaleDateString('pt-BR') && e.hoje.feitos.includes(id),
    solta: (tipo, p) => solta(tipo, p, 0.045 + Math.random() * 0.03, v3(sorte(0.5), 0.6 + Math.random() * 0.4, 0.1), 1.1),
    e, falaCapi: (id) => fala(id as never), olha: olhaDe, enquadra, salva: () => gravar(e), mudou: marcaAmigos, conto: (xp, moedas, motivo) => { premio(xp, paga(e, motivo, moedas), motivo); pinta(); },
    agora: () => { const c = ceuDeAgora(e); return { chuva: c?.tempo === 'chuva', noite: !!c?.noite, roupa: [e.usa.cabeca, e.usa.corpo, e.usa.pescoco, e.usa.costas].join().replace(/[^\w,-]/g, '').slice(0, 120) }; },
    ocupa: (sim) => { mexe.ocupado = sim; if (sim) { $('#placas').className = ''; } else if (lugar === 'vila' && !rua?.andando) $('#placas').className = 'on'; }, apeia: (sim) => rua?.apeia(sim), tarefa: (id) => ajudinha?.comeca(id),
  });
  povo.forca(forca); };
  pinca = new Pinca({
    e, cam, cena, cidade: cenarios.vila.grupo, capi, som, tela, nomes: NOME_PREDIO, medida: () => medida, onde: () => lugar, rua: () => rua, olha: (p, a) => olhaDe(p, a), sol: solDe, sombra: () => { rend.shadowMap.needsUpdate = true; }, pelo: (longe) => capi.pelagem(longe ? 2 : daRua(lugar)),
    livre: () => pronto && !inicio && !filme && !jogo && !papeando() && !dormindo && !pegouMesmo() && !fechando && !entrando && !vigilia.ativa && !maos.ativa && !geladeira.ativa && !vidro.ativa && !mama.ativa && !lojinha.aberta && !atelie.aberto && !camarim.aberto && !casinha?.aberta && !rua?.oficina.aberta && !rua?.editando && !ajuda?.ativa && !historia?.ativa && !pet?.cuidando && !dupla.ativa && !aula.dando && (!mexe.ocupado || (lugar !== 'vila' && !document.body.matches('.escovando, .lavando, .arrumando, .na-geladeira, .sentindo, .orando, .cuidando, .mamando, .brincando, .com-anjo'))) && !parque?.brincando && !praia?.brincando && !$('#janela').classList.contains('on') && !document.querySelector('#cortina') && !document.body.classList.contains('no-xis'),
    larga: () => { apertado = false; noFundo = false; mimo = 0; if (puxa) soltaPuxao(); if (segurando) larga(); }, abriu: () => { if (cuida?.ativa) enquadra(0.5); }, volta: () => { solDe(2.1); rend.shadowMap.autoUpdate = perfil(forca).cada === 1; rend.shadowMap.needsUpdate = true; },
    fala: (id) => { void fala(id as never); }, vista: (id) => (localStorage.getItem('capivara.mapa') ?? '').includes(`${id};`), viu: (id) => { if (!(localStorage.getItem('capivara.mapa') ?? '').includes(`${id};`)) localStorage.setItem('capivara.mapa', `${localStorage.getItem('capivara.mapa') ?? ''}${id};`); }, aviso, neve: () => !!festas?.nevando, chuva: () => !!festas?.chovendo, leve: () => !forca, passeio: (id) => passeios?.ficha(id), suja: (r) => !!cuida?.pega(r, true),
  });
  casinha = new Casinha({
    cena, cam, rend, sol, tela, cenarios, capi, e, som, fotos, fala: (id) => fala(id as never), aviso, olha: olhaDe, enquadra, pinta, salva: () => gravar(e), soCasa: (sim) => cenarios.vila.soCasa(sim), some: (sim) => rua!.some(sim),
    faisca: (p) => solta('brilho', p.clone(), 0.04 + Math.random() * 0.04, v3(sorte(1.2), 0.7 + Math.random(), 0.4), 0.9, 1.4),
    trocaCasa: () => { cenarios.vila.trocaCasa(e.casa); pintaCozinha(cenarios.cozinha, e.casa.parede); lar?.quintal.monta(e.casa); },
  });
  brinca = joguinhos({
    e, som, capi, turma, cena, cam, sol, fotos, arte, medida, premio, aviso, coracoes, brilhos, solta, olhaDe, enquadra, fechaJanela,
    fala: (id, quem) => fala(id, quem as Quem), alegra: (q) => ganha('alegria', q), salva: () => { gravar(e); pinta(); }, cortina: (f) => cortina(f, 0, 'jogo'), usa: (j) => { jogo = j; giro.alvo = 0; },
    jogou: (id, n) => aprende.jogou(e, id, (n - 1) / 2), pelo: () => perfil(forca).amigos,
    reune: todosNoLugar,
    quintal: (sim) => { cenarios[lugar].grupo.visible = sim; if (sim) { cena.background = new THREE.Color(cenarios[lugar].ceu); cena.fog = lugar === 'quintal' ? new THREE.Fog(cenarios[lugar].ceu, 17, 46) : null; festas?.chega(lugar); } else festas?.descansa(); },
  }, JOGOS);
  ajudinha = tarefasDosMoradores({
    e, som, arte, jogos: brinca, fechaJanela, fala: (id, quem) => fala(id, quem as Quem), alegra: (q) => ganha('alegria', q), salva: () => { gravar(e); pinta(); }, mudou: marcaAmigos, conto: (xp, moedas, motivo) => { premio(xp, paga(e, motivo, moedas), motivo); pinta(); }, jogou: (id, n) => aprende.jogou(e, id, (n - 1) / 2),
    cortina: (f) => { const tenta = (n: number): void => { if (!fechando) cortina(f, 0, 'jogo'); else if (n) setTimeout(() => tenta(n - 1), 120); }; tenta(100); },
    entra: () => vai('quintal'), volta: (bairro) => { vai('vila'); rua?.fica(bairro); som.cala(); }, continua: (id) => povo?.continua(id),
  });
  sonhos = mundoDosSonhos({
    e, som, arte, premio, fechaJanela, jogos: brinca, fala: (id) => fala(id as never), salva: () => gravar(e), solto: !TESTE || new URLSearchParams(location.search).has('sonhos'),
    dormindo: () => dormindo && lugar === 'quarto' && !jogo && !fechando && !vigilia.ativa && !$('#janela').classList.contains('on'), cortina: (f) => cortina(f, 0, 'quarto'),
    entrou: () => { document.body.classList.remove('dormindo'); escuro = 0; cheiaT = 0; $('#noite').style.opacity = '0'; },
    voltou: () => { if (!dormindo) return; document.body.classList.add('dormindo'); escuro = 1; olhaDe(v3(0.3, 5.0, 4.7), v3(1.46, 0.95, -1.25)); cam.updateProjectionMatrix(); },
    espaco: (sim) => olhaDe(v3(0.3, 5.0, 4.7), sim ? v3(1.46, 2.25, -1.45) : v3(1.46, 0.95, -1.25), 0.9),
  });
  caixa = brinquedos({
    e, som, fotos, comidas: COMIDAS, arte, premio, aviso, fechaJanela, fala: (id) => fala(id as never), alegra: (q) => ganha('alegria', q), salva: () => { gravar(e); pinta(); },
  });
  const guardados: THREE.Object3D[] = [];
  const mesa: Mesa = {
    e, som, capi, cena, cam, sol, amigos, turma, fotos, medida, solta, premio, coracoes, aviso, olhaDe, pinta, fechaJanela, visitas: () => visitas,
    fala: (id, quem, semBalao) => fala(id, quem as Quem, semBalao), alegra: (q) => ganha('alegria', q), onde: () => lugar, salva: () => gravar(e), leve: () => forca === 0, pelo: () => perfil(forca).amigos,
    cortina: (f, espera) => cortina(f, espera, 'quintal'), vai: () => { for (const o of guardados.splice(0)) o.visible = true; vai(lugar); }, volta: (seg) => enquadra(seg), arte,
    ocupa: (sim) => { mexe.ocupado = sim; giro.alvo = 0; },
    quadrado: (lado) => {
      const c = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
      c.position.set(0, 1.45, 6.7); c.lookAt(0, 0.68, 0.1);
      rend.setPixelRatio(1); rend.setSize(lado, lado, false); rend.render(cena, c);
      const url = tela.toDataURL('image/png');
      rend.setPixelRatio(nitidez); enquadra();
      return url;
    },
    livre: () => pronto && !inicio && e.aprendeu && !jogo && !dormindo && !segurando && !fechando && !entrando && !mexe.ocupado && !document.body.classList.contains('orando') && !$('#janela').classList.contains('on'),
    // guarda tudo o que está à vista e deixa só ela, com a luz do dia
    esconde: (cor) => {
      larga(); mexe.chega(lugar); rotina.larga(); emocoes.larga(); giro.alvo = giro.k = 0;
      for (const o of cena.children) if (o.visible && !(o as THREE.Light).isLight && o !== capi.raiz) { o.visible = false; guardados.push(o); }
      cena.background = new THREE.Color(cor); cena.fog = new THREE.Fog(cor, 15, 74);
      sol.color.set(0xfff1dc); sol.intensity = 2.5; ceu.color.set(0xffffff); ceu.intensity = 0.75; cena.environmentIntensity = 0.3; sol.position.set(-2.6, 5.2, 4.6);
      Object.assign(sol.shadow.camera, { left: -3.6, right: 3.6, top: 4, bottom: -2.4, far: 16 }); sol.shadow.camera.updateProjectionMatrix(); veste();
    },
  };
  ajuda = ajudas(mesa);
  const banca = { ...mesa, arte, palquinho: (b: Parameters<NonNullable<typeof ajuda>['cena']>[0], c: Parameters<NonNullable<typeof ajuda>['cena']>[1], f: () => void) => ajuda!.cena(b, c, f), sai: () => ajuda!.sai(), umaVez, tabuleta: () => `Barraca ${e.sexo === 'menino' ? 'do' : 'da'} ${e.nome}` };
  negocio = meuNegocio({
    ...banca, vende: () => barraca!.abre(), mexeu: () => horta?.refaz(), calma: () => mesa.livre() && (CASA.includes(lugar) || lugar === 'vila') && aulaLivre(),
    leva: (l) => cortina(() => vai(l), 0, 'quintal'), casas: () => casas,
  });
  casas = ruaNova({ ...banca, calma: () => mesa.livre() && (CASA.includes(lugar) || lugar === 'vila') && aulaLivre(), marca: () => rua?.travas() });
  cuida = casaCuidada({ ...banca, grupo: (l) => cenarios[l].grupo, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada });
  aoVer.push((id) => cuida!.fez(id));
  radio = radioDaCasa({ ...banca, grupo: (l) => cenarios[l].grupo, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada && naCasa(lugar), comMusica: () => ligaMusica(som), solto: !TESTE });
  televisao = tvDoQuarto({
    ...banca, deCostas, grupo: (l) => cenarios[l].grupo, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada && !segurando, solto: !TESTE || new URLSearchParams(location.search).has('tv'), radio: () => radio!.abre(), pergunta: (...x) => conversa.pede(...x),
    amigo: () => { const l = ['ovelha', 'coelho', 'leao', 'jumento'].filter((_, i) => nivel(e.xp) >= [1, 3, 5, 8][i]); return l[Math.floor(Math.random() * l.length)] ?? ''; },
    recorta: (r) => { if (r) { const a = rend.getSize(new THREE.Vector2()).y; rend.setScissor(r.x - 2, a - r.y - r.a - 2, r.l + 4, r.a + 4); } rend.setScissorTest(!!r); },
  });
  caderno = cozinhaDeCasa({ ...banca, alimenta: (q) => { sobe('fome', q); ganha('fome', q); }, calma: () => mesa.livre() && aulaLivre() && !papeando() && lugar === 'cozinha', mexeu: () => { if (lugar === 'cozinha') bandeja(); } });
  visitas = casasDosAmigos(banca);
  parede = paredeDoQuarto({
    ...banca, sujo: (de, ate) => !!cuida?.pecas.some((q) => { const c = q.caixa.getCenter(v3()).project(cam), x = ((c.x + 1) / 2) * medida.l, y = ((1 - c.y) / 2) * medida.a; return x > medida.l - 92 && x < medida.l + 20 && y > de - 20 && y < ate + 20; }), grupo: (l) => cenarios[l].grupo, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada && naCasa(lugar) && !segurando, giro: () => giro.k, luz: (x) => { solDe(1, x); rend.shadowMap.needsUpdate = true; }, premios: mesaPremios,
    trofeus: (volta) => premios.telaEstante(mesaPremios, volta), solto: !TESTE || new URLSearchParams(location.search).has('medalhas'),
  });
  grandes = missoesGrandes({
    ...banca, jogos: brinca, fala: (id) => fala(id as never, 'capi'), fechaJanela: () => { fechaEstudio(); fechaJanela(); }, cortina: (f) => cortina(f, 0, 'jogo'), solto: !TESTE || new URLSearchParams(location.search).has('grandes'),
    livre: () => mesa.livre() && aulaLivre() && !papeando() && (CASA.includes(lugar) || lugar === 'quintal'),
    emCasa: (f) => {
      if (CASA.includes(lugar) || lugar === 'quintal') { f(); return; }
      fechaJanela(); cortina(() => vai('quintal'), 0, 'quintal');
      const tenta = (n: number): void => { if (!fechando) f(); else if (n) setTimeout(() => tenta(n - 1), 120); }; setTimeout(() => tenta(120), 150);
    },
  });
  niver = aniversario({
    ...banca, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada && naCasa(lugar), solto: !TESTE || new URLSearchParams(location.search).has('niver'), convite: (c, sim) => educa.convite(c, sim), veste: () => veste(), foto: (l) => camera3x4?.festa(l) ?? '',
    emCasa: (f) => { if (naCasa(lugar)) { f(); return; } cortina(() => vai('quintal'), 0, 'quintal'); const tenta = (n: number): void => { if (!fechando) f(); else if (n) setTimeout(() => tenta(n - 1), 120); }; setTimeout(() => tenta(120), 150); },
  });
  passeios = passeiosDaIlha({ ...banca, traje: (usa) => { if (usa) armario!.veste({ ...dia.traje(e.usa), ...usa }); else veste(); } });
  maquina = maquinaDoTempo({ ...banca });
  lar = larDela({
    ...banca, quintal: cenarios.quintal.grupo, comodo: (c) => cenarios[c].grupo, troca: () => { cenarios.vila.trocaCasa(e.casa); pintaCozinha(cenarios.cozinha, e.casa.parede); casinha!.aplica(); }, porBaixo: (f) => { if (festas) festas.porBaixo(f); else f(); }, festa: () => !!festas?.enfeitada,
    poupa: (segue) => educa.aconselha('gasta', () => {}, segue), larga: () => casinha!.deixa(), pro: () => vai('quintal'),
  });
  raposa = raposaDoSusto({
    ...banca, grupo: (l) => cenarios[l].grupo, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada && naCasa(lugar) && !dormindo, solto: !TESTE || new URLSearchParams(location.search).has('raposa'), convite: (c, sim) => educa.convite(c, sim),
    emCasa: (f) => { if (naCasa(lugar)) { f(); return; } cortina(() => vai('quintal'), 0, 'quintal'); const tenta = (n: number): void => { if (!fechando) f(); else if (n) setTimeout(() => tenta(n - 1), 120); }; setTimeout(() => tenta(120), 150); },
  });
  principe = principeDaCasa({
    ...banca, jogos: brinca, mesaJogo: () => brinca!.mesa, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada && naCasa(lugar) && !dormindo && !pet?.cuidando, solto: !TESTE || new URLSearchParams(location.search).has('principe'), refaz: () => pet?.mudou(), late: baloDeLatido,
    emCasa: (f) => { if (naCasa(lugar)) { f(); return; } cortina(() => vai('quintal'), 0, 'quintal'); const tenta = (n: number): void => { if (!fechando) f(); else if (n) setTimeout(() => tenta(n - 1), 120); }; setTimeout(() => tenta(120), 150); },
  });
  papelzinho = papelDele({
    ...banca, grupo: (l) => cenarios[l].grupo, calma: () => mesa.livre() && aulaLivre() && !papeando() && !capi.ocupada && naCasa(lugar) && !dormindo && !pet?.cuidando, solto: !TESTE || new URLSearchParams(location.search).has('papel'), late: baloDeLatido,
    lavaMaos: () => { maos.sujas = true; if (lugar !== 'cozinha') vai('cozinha'); quando(() => mesa.livre() && !mexe.ocupado, () => void maos.lava(() => { pinta(); gravar(e); }, null, false, false, 'pa_maos'), () => lugar !== 'cozinha' && !fechando); },
  });
  companheira = amiga({
    ...banca, solto: !TESTE || CHAMA_AMIGA, pergunta: (...x) => conversa.pede(...x), bebeu: () => { sobe('sede', SEDE.agua); ganha('sede', SEDE.agua); pinta(); },
    emCasa: (f) => { if (naCasa(lugar)) { f(); return; } cortina(() => vai('quintal'), 0, 'quintal'); const tenta = (n: number): void => { if (!fechando) f(); else if (n) setTimeout(() => tenta(n - 1), 120); }; setTimeout(() => tenta(120), 150); },
  });
  barraca = minhaBarraca({ ...banca, negocio: () => negocio!.abre(), falta: (o) => negocio!.falta(o), acabou: () => { const tenta = (n: number) => { if (mesa.livre()) negocio!.abre(); else if (n) setTimeout(() => tenta(n - 1), 250); }; tenta(8); } });
  camera3x4 = xis({
    e, som, capi, amigos, perfil: perfilDeAgora, perfis: () => [...perfis(), ...lixeira()].map((p) => p.id), onde: () => lugar, livre: () => mesa.livre(), tira: fotografaCena,
    fala: (id) => void fala(id as never), aviso, fechaJanela, umaVez, premio,
  });
  calcada = portas({
    e, som, fotos, arte, aviso, pinta, coracoes, fecha: fechaJanela, salva: () => gravar(e), fala: (id) => void fala(id as never, 'capi', true), alegra: (q) => { ganha('alegria', q); pinta(); },
    ganhou: (motivo, xp) => rua!.ganhou(motivo, xp, 0), filme: (id, fim) => historia!.cinema(id, fim), visita: (casos, fim) => historia!.hospital(casos, fim), voa: (id, fim) => historia!.viagem(id, fim), lua: (fim) => historia!.lua(fim), doutor: () => cortina(() => vai('medico'), 0, 'medico'),
  });
  historia = fe({ ...mesa, ganhou: (o, xp, q) => rua!.ganhou(o, xp, q), conta: (i) => rua!.conta(i) });
  surpresas = esconde({ ...mesa, grupo: (l) => cenarios[l].grupo, surpresa, conta: () => achados?.pinta() });
  vivo = cenarioVivo({ ...mesa, grupo: (l) => cenarios[l].grupo, surpresa, calma: () => mesa.livre() && aulaLivre() && !papeando() && !segurando && e.aprendeu });
  achados = descobertas({ ...mesa, grupo: (l) => cenarios[l].grupo, aberto: (l) => !trancado(e, l), vivos: () => (soltos?.vivos ?? []).filter((x) => x.visivel).map((x) => x.raiz), album: () => surpresas!.album(), especiais: () => [e.surpresas.length, ESPECIAIS.length] });
  pet = mascote({ ...mesa, principe: { missoes: () => principe!.painel(), jogos: jogosDele, late: (l, triste) => principe!.late(l, triste), papel: papelzinho! }, poupa: (segue) => educa.aconselha('gasta', () => {}, segue), forca: () => forca, rumo: () => ({
    onde: lugar, longe: lugar === 'vila' ? rua!.longe : lugar === 'shopping' ? -cenarios.shopping.salao.position.x : 0, veiculo: e.veiculo, andou: (academia?.agora as { andou?: number } | null | undefined)?.andou ?? 0,
    brinca: lugar === 'parque' ? parque?.brincando?.id ?? '' : lugar === 'academia' ? academia?.agora?.id ?? '' : lugar === 'praia' ? praia?.brincando?.id ?? '' : lugar === 'shopping' ? compras?.dentro ?? '' : '',
    peca: lugar === 'parque' ? parque?.brincando?.grupo ?? null : lugar === 'academia' ? academia?.agora?.grupo ?? null : null,
  }) });
  nasce.parque = () => {  parque = new Parque({
    cena, cam, sol, cenario: cenarios.parque, som, capi, amigos, turma, fotos, bandeja, premio: por('parque'), umaVez, coracoes, brilhos, enquadra,
    faz: (d, f) => mexe.faz(d, f), ocupa: (s) => { mexe.ocupado = s; }, onde: () => lugar, olha: olhaDe, passa: (f) => cortina(f, 0, 'parque'),
    fala: (id, quem) => fala(id, quem as Quem), alegra: (q) => { ganha('alegria', q); pinta(); }, salva: () => gravar(e),
  }); };
  nasce.academia = () => {  academia = new Academia({
    e, cena, cam, sol, cenario: cenarios.academia as Praca, som, capi, fotos, bandeja, pinta, premio: por('academia'), umaVez, coracoes, brilhos, enquadra,
    faz: (d, f) => mexe.faz(d, f), ocupa: (s) => { mexe.ocupado = s; }, onde: () => lugar, olha: olhaDe, passa: (f) => cortina(f, 0, 'academia'),
    fala: (id) => fala(id), alegra: (q) => ganha('alegria', q), bebeu: () => { sobe('sede', SEDE.agua); ganha('sede', SEDE.agua); pinta(); }, salva: () => gravar(e),
  }); };
  nasce.shopping = () => {  compras = new Shopping({
    e, cena, cam, cenario: cenarios.shopping, som, capi, fotos, bandeja, coracoes, brilhos, enquadra, solta,
    faz: (d, f) => mexe.faz(d, f), ocupa: (s) => { mexe.ocupado = s; }, onde: () => lugar, olha: olhaDe, passa: (f) => cortina(f, 0, 'shopping'),
    fala: (id) => fala(id), roupas: () => abreLoja(undefined, true), camarim: () => camarim, corMigalha: (c) => { mats.migalha.color.set(c); },
    aviso, pinta, salva: () => gravar(e), sobe, ganha, premio: por('sorvete'), umaVez, retrata: fotografa, poupa: (segue) => educa.aconselha('gasta', () => {}, segue), doce: () => { educa.doce(); },
    aconselha: (segue) => { const d = dicaDe('sorvete'), l = d === 'doce' ? 'cozinha' : d === 'cheia' ? 'quintal' : 'banho'; return !!d && educa.aconselha(d, () => cortina(() => vai(l), 0, l), segue); },
    leva: (id) => cortina(() => caixote!.leva(id), 0, 'shopping'),
  }); };
  caixote = new Brinquedoteca({
    e, som, capi, cam, fotos, cena, grupo: (l) => cenarios[l].grupo, faz: (d, f) => mexe.faz(d, f), ocupa: (s) => { mexe.ocupado = s; giro.alvo = 0; }, onde: () => lugar, vai, olha: olhaDe, enquadra, bandeja, joguinhos: () => { if (!mexe.ocupado) descansada(() => caixa!.abre()); }, retrata: fotografa, descansada,
    livre: () => !jogo && !papeando() && !historia?.ativa && !dupla.ativa && !lojinha.aberta && !atelie.aberto && !inicio && !filme && !dormindo && !entrando && !mexe.ocupado && !capi.ocupada && !aula.dando && !$('#janela').className && !document.querySelector('#cortina'), festa: () => !!festas?.enfeitada,
    fala: (id) => fala(id), pinta, salva: () => gravar(e), ganha, premio: por('brinquedo'), umaVez, coracoes, solta,
  });
  nasce.praia = () => {  praia = new Praia({
    cena, cam, sol, cenario: cenarios.praia, som, capi, amigos, turma, fotos, bandeja, premio: por('praia'), umaVez: (q) => { if (q === 'praia_protetor') saude?.passou(); return umaVez(q); }, coracoes, brilhos, enquadra, solta,
    tiraFoto: () => void camera3x4?.tira(true), historias: () => historia?.prateleira(true), fezHoje: (q) => e.hoje.dia === new Date().toLocaleDateString('pt-BR') && e.hoje.feitos.includes(q), conhece: (s) => e.surpresas.includes(s), achou: (s, p) => surpresas?.achou(s, p), tesouro: (q, x = 6) => premio(x, q, 'praia'), piratas: () => e.piratas, nivel: () => nivel(e.xp), faz: (d, f) => mexe.faz(d, f), ocupa: (s) => { mexe.ocupado = s; }, onde: () => lugar, olha: olhaDe, passa: (f) => cortina(f, 0, 'praia'),
    fala: (id, quem, mudo) => fala(id, quem as Quem, mudo), alegra: (q) => { ganha('alegria', q); pinta(); }, sede: (q) => { ganha('sede', q); sobe('sede', q); pinta(); }, salva: () => gravar(e),
    traje: (r) => { if (r) armario!.poe({ ...Object.fromEntries((['cabeca', 'rosto', 'maos', 'pes'] as Parte[]).map((p) => [p, achaRoupa(e.usa[p] ?? '')])), corpo: r }); else veste(); }, dia: () => cena.background instanceof THREE.Color && cena.background.getHex() === cenarios.praia.ceu,
  }); };
  faxina = new Faxina(cena, [cenarios.cozinha.grupo]);
  veste();
  inicio = true;
  vai('cozinha');
  capi.menina = true;
  for (const l of LUGARES) cenarios[l].grupo.visible = false;
  filme = new Filme({ cena, capi, amigos: new Map(AMIGOS.map((a) => [a.id, turma.get(a.id)!])), quarto: cenarios.quarto.grupo, som, sol, ambiente: ceu, clarao: $('#clarao'), junto: (b, d, c) => festas?.noFilme(b, d, c) }, abertura);
  enquadra();
  const url = new URLSearchParams(location.search);
  let visto = matchMedia('(prefers-reduced-motion: reduce)').matches || (url.has('teste') && !url.has('filme'));
  try { visto ||= sessionStorage.getItem('capivara.filme') === '1'; } catch { /* sem memória da sessão */ }
  await prepara((q) => andou(0.7 + q * 0.3), filme, visto).catch((err) => console.warn('preparo', err));
  pronto = true;
  document.body.classList.add('pronto');
  setTimeout(() => { adianta(); void maisComidas(); void buscaPovo().catch(() => 0); }, 4000); // depois que a abertura já está rodando
  document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = '#f7c98b';
  setTimeout(() => barra?.remove(), 450);
  setTimeout(() => { try { sessionStorage.removeItem('capivara.voltou'); } catch { /* sem memória da sessão */ } }, 3 * 60e3); // três minutos sem cair: está tudo bem
  if (visto) filme.pula(); else void comecaFilme();
  delta();
  laco();
}
/* Se o começo falhar (3D ocupado, arquivo que não chegou), o jogo tenta de novo sozinho; a tela de erro só aparece quando a segunda tentativa também falha. */
inicia().then(() => { atualiza(() => pronto && (inicio ? !$('#janela').classList.contains('on') && !filme : folgada()), () => { if (!inicio) gravar(e); }); try { sessionStorage.removeItem('capivara.denovo'); } catch { /* sem memória da sessão */ } }, (err) => {
  console.error('não abriu:', err);
  try {
    const vez = Number(sessionStorage.getItem('capivara.denovo') ?? 0);
    if (vez < 2) { sessionStorage.setItem('capivara.denovo', String(vez + 1)); setTimeout(() => location.reload(), 1200 * (vez + 1)); return; }
    sessionStorage.removeItem('capivara.denovo');
  } catch { /* sem memória da sessão: mostra o erro */ }
  document.body.classList.add('erro');
});
/** Foto de um personagem (usada só ao gerar public/amigos e a arte da loja). */
function retrato(id: string | Capivara, tom = 0xffefcf, lado = 420, alto = 1.3, longe = 6.6): string {
  const a = typeof id !== 'string' ? id : id === 'capi' ? capi : amigos.find((x) => x.especie === id)!;
  const c = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  const s = a.raiz.scale.x;
  const p = a.raiz.position;
  const vis = cena.children.filter((o) => o !== a.raiz && !(o as THREE.Light).isLight && o.visible);
  vis.forEach((o) => { o.visible = false; });
  a.raiz.visible = true;
  const [fundo, nevoa] = [cena.background, cena.fog];
  cena.background = new THREE.Color(tom);
  cena.fog = null;
  a.raiz.rotation.y = 0;
  c.position.set(p.x, alto * s, p.z + longe * s);
  c.lookAt(p.x, (alto - 0.05) * s, p.z);
  rend.setPixelRatio(1);
  rend.setSize(lado, lado, false);
  rend.render(cena, c);
  const url = tela.toDataURL(lado > 420 ? 'image/png' : 'image/webp', 0.88);
  vis.forEach((o) => { o.visible = true; });
  [cena.background, cena.fog] = [fundo, nevoa];
  rend.setPixelRatio(nitidez);
  enquadra();
  return url;
}
if (import.meta.env.DEV || new URLSearchParams(location.search).has('teste')) Object.assign(window, { __capi: { get alas() { return asAlas; }, raio: () => raio, pedeTempo, ajudinha: () => ajudinha, diz: (id: string) => void fala(id), versos: () => { const x = { ...e }, l = Array.from({ length: totalVersos }, () => proximoVerso(x)); return { total: totalVersos, diferentes: new Set(l.map((v) => v[1])).size, ruins: l.filter((v) => !/^\S.{3,}[.!?”]$/.test(v[0]) || !/^[1-3]? ?[A-ZÊ][a-zà-ü]+ \d+:\d+$/.test(v[1])).map((v) => v.join('|')) }; }, vidro, rosto: retratoEmocao, xis: () => camera3x4, Anjinho, ANJOS, buscaAnjos, vigilia, maos, dia, orar: ora, mama, ajuda: () => ajuda, pet: () => pet, fotos, cortina, aula: (n: number) => aula.comeca(n), preso: () => [!!segurando, entrando, mordidas.length, bebendo.length, mexe.ocupado, dormindo, inicio, e.aprendeu], get mexe() { return mexe; }, festas: () => festas, casinha: () => casinha, get cenarios() { return cenarios; }, festaDoDia, get emocoes() { return emocoes; }, get camarim() { return camarim; }, raioEm: (x: number, y: number) => { mira({ clientX: x, clientY: y } as PointerEvent); return raio.ray; }, giro, anda: avanca, comeJa: (id: string) => { comida = COMIDAS.find((c) => c.id === id)!; segurando = modelo(`c_${id}`, 0.42); segurando.rotation.set(0.25, -0.4, 0); cena.add(segurando); come(); }, som, e, capi, cam, passo, vai, amigos, agir: (a: Ato) => capi.agir(a), fala, veste, lojinha, atelie, armario: () => armario, ROUPAS, achaRoupa, daParte, tiraRoupa, chamaAmigos, premio, rua: () => rua, desenha: (v: boolean) => { semDesenho = !v; }, retrato, jogo: () => jogo?.partida, brinca: () => brinca, solta, filme: () => filme, rend, cena } });
if ('__capi' in window) Object.assign(window.__capi as object, { papel: () => papelzinho, maos, gente, lulu: { busca: buscaPrincipe, comoBicho }, contrata, vivo: () => vivo, achados: () => achados, achadosRegras: { ...achadosLista, folha, figura, plano: achadosPlano }, grandes: () => grandes, televisao: () => televisao, raposa: () => raposa, principe: () => principe, tempo: () => maquina, passeios: () => passeios, lar: () => lar, parede: () => parede, receitas: () => caderno, receitasRegras, visitas: () => visitas, visitasRegras, niver: () => niver, amiga: () => companheira, amigaRegras, telaPais, coisaDaMissao, metades, niverRegras, radio: () => radio, porta: () => calcada, trancado: (p: string) => trancado(e, p), saude: () => saude, consulta: () => consulta, horta: () => horta, barraca: () => barraca, negocio: () => negocio, casas: () => casas, cuida: () => cuida, sonhos: () => sonhos, variar, cuidaDados: { ...cuidaDados, TRILHAS }, casasDados, negocios, ceuAgora: () => ceuDeAgora(e), momentos, respira, maisComidas, aulas: { ...aulas, TAMANHO }, licao: (id: string) => rua!.abreAula(id), dinheiro: { ...dinheiro, grandes: { ...grandesDados, GRANDES }, JOGOS: JOGOS.map(({ id, abre, natal }) => ({ id, abre, natal })), PETS, VEICULOS, COMIDAS, ROUPAS, nivel, fase, rende, TROFEUS, relogio: horario }, premios: { ...premios, mesa: mesaPremios, abreRoda, telaPasse, telaAdulto, passe, comeco, NIVEL_MAX }, dia, lili: () => lili, mama, ganhos, leva, historia: () => historia, surpresas: () => surpresas, educa, conversa, aprende, cofre, pausa, veste, dupla, pergunta, saber, DEGRAUS, parque: () => parque, academia: () => academia, praia: () => praia, compras: () => compras, caixote: () => caixote, povo: () => povo, soltos: () => soltos, pinca: () => pinca, espuma: () => espuma?.n ?? 0, onde: () => lugar, predios: PREDIOS, retrata: fotografa, vivas: () => { for (const k in fotos) if (fotos[k].startsWith('./fotos/')) delete fotos[k]; fotografa(); fotografa([...retratosSorvete(), ...retratosBrinquedos()]); return { ...fotos, ...Object.fromEntries(ROUPAS.filter((r) => r.lenda).map((r) => [r.id, traca(tiraRoupa(r)).toDataURL()])) }; } });
