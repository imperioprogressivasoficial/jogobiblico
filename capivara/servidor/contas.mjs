/**
 * Servidor das contas das famílias do Capibara. Node 22 puro, sem pacotes: `node servidor/contas.mjs`.
 * O adulto cria a conta com e-mail e senha; o jogo das crianças fica guardado e abre em outro celular.
 *
 * O que fica gravado: o e-mail e os jogos, cifrados; a senha, só embaralhada (scrypt); e a data do aceite.
 * Nenhum e-mail, endereço, código ou nome aparece em registro.
 */
import http from 'node:http';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { gunzip, gzipSync, gunzipSync } from 'node:zlib';
import { CARTAS, carteiro } from './correio.mjs';

const MIN = 60_000, DIA = 864e5;
const PADRAO = {
  porta: 8791, host: '127.0.0.1', /** Arquivo do banco (':memory:' nos testes). */ banco: ':memory:', /** 32 bytes em base64: sem ela não dá para ler nada do banco. */ chave: '',
  /** Só estes sites podem usar. */ origens: ['https://srv1969277.hstgr.cloud', 'https://capibara.n8nimperio.tech'],
  /** Atrás de um proxy: usa o endereço que ele anotou por último em X-Forwarded-For. */ proxy: false,
  /** Manda a carta: (para, {assunto, texto, html}) => Promise. */ correio: null,
  /** O código do e-mail vale isto e aceita poucas tentativas. */ codigo: 15 * MIN, tentativas: 5, /** Espera entre um código e outro. */ reenvio: MIN,
  /** A cada 10 minutos: erros por endereço (muitas famílias saem pelo mesmo na internet do celular) e por e-mail. */ errosLugar: 60, errosEmail: 8, /** Contas novas por endereço e cartas por e-mail, por hora. */ novas: 40, cartas: 5, /** Cartas por dia, no total. */ cartasDia: 400,
  /** Sem uso por isto, o celular precisa entrar de novo. */ sessao: 180 * DIA, sessoes: 10, /** Jogos por família e tamanho de cada um. */ jogos: 12, tamanho: 3e6,
  /** Conta parada: avisa e, 30 dias depois, apaga. */ parada: 700 * DIA, aviso: 30 * DIA, /** Quanto tempo lembra que um jogo foi excluído, para os outros celulares saberem. */ lapide: 180 * DIA,
  /** Cópias de segurança do banco, uma por dia. */ copias: 7, agora: () => Date.now(),
};
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const ID = /^[\w-]{1,24}$/;
/** Senhas que qualquer um tenta primeiro. */
const FRACAS = new Set(['12345678', '123456789', '1234567890', '87654321', '11111111', '00000000', 'senha123', 'senha1234', 'password', 'password1', 'qwertyui', 'abc12345', 'abcd1234', 'capibara', 'capivara', 'capibara1', 'capivara1', 'jesus123', 'deusefiel']);
const embaralha = promisify(scrypt), desaperta = promisify(gunzip);
const CUSTO = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 2 ** 20 };
class Nao extends Error { constructor(codigo, erro, mais = {}) { super(erro); this.codigo = codigo; this.corpo = { erro, ...mais }; } }

export async function liga(opcoes = {}) {
  const o = { ...PADRAO, ...opcoes }, mestra = Buffer.from(o.chave, 'base64');
  if (mestra.length !== 32) throw new Error('CHAVE precisa ter 32 bytes em base64 (openssl rand -base64 32)');
  if (typeof o.correio !== 'function') throw new Error('Falta o correio: sem ele ninguém recebe o código');
  const sub = (p) => Buffer.from(hkdfSync('sha256', mestra, 'capibara', p, 32)), K = { indice: sub('indice'), cofre: sub('cofre'), codigo: sub('codigo') };
  const marca = (k, v) => createHmac('sha256', k).update(v).digest();
  const resumo = (v) => createHash('sha256').update(v).digest();

  /* ---------- cofre: nada legível no banco ---------- */
  const fecha = (claro, dono) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', K.cofre, iv).setAAD(Buffer.from(dono)), b = Buffer.concat([c.update(claro), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]); };
  const abre = (b, dono) => { b = Buffer.from(b); const d = createDecipheriv('aes-256-gcm', K.cofre, b.subarray(0, 12)).setAAD(Buffer.from(dono)).setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]); };

  const bd = new DatabaseSync(o.banco);
  bd.exec(`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON; PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS contas (id TEXT PRIMARY KEY, email_i BLOB NOT NULL UNIQUE, email BLOB NOT NULL, senha TEXT NOT NULL, aceite TEXT NOT NULL, aceitou INTEGER NOT NULL, criada INTEGER NOT NULL, visto INTEGER NOT NULL, avisado INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE TABLE IF NOT EXISTS codigos (email_i BLOB NOT NULL, para TEXT NOT NULL, codigo BLOB NOT NULL, erros INTEGER NOT NULL DEFAULT 0, quando INTEGER NOT NULL, PRIMARY KEY (email_i, para)) STRICT;
    CREATE TABLE IF NOT EXISTS sessoes (chave BLOB PRIMARY KEY, conta TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE, visto INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS jogos (conta TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE, id TEXT NOT NULL, rev INTEGER NOT NULL, quando INTEGER NOT NULL, xp INTEGER NOT NULL, nome BLOB, corpo BLOB, apagado INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (conta, id)) STRICT;
    CREATE INDEX IF NOT EXISTS sessoes_conta ON sessoes(conta);`);
  const q = Object.fromEntries(Object.entries({
    contaDe: 'SELECT * FROM contas WHERE email_i = ?', contaId: 'SELECT * FROM contas WHERE id = ?', novaConta: 'INSERT INTO contas (id, email_i, email, senha, aceite, aceitou, criada, visto) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', outraSenha: 'UPDATE contas SET senha = ? WHERE id = ?', viuConta: 'UPDATE contas SET visto = ?, avisado = 0 WHERE id = ?', tiraConta: 'DELETE FROM contas WHERE id = ?',
    codigo: 'SELECT * FROM codigos WHERE email_i = ? AND para = ?', poeCodigo: 'INSERT OR REPLACE INTO codigos (email_i, para, codigo, erros, quando) VALUES (?, ?, ?, 0, ?)', errouCodigo: 'UPDATE codigos SET erros = erros + 1 WHERE email_i = ? AND para = ?', tiraCodigo: 'DELETE FROM codigos WHERE email_i = ? AND para = ?', tiraCodigos: 'DELETE FROM codigos WHERE email_i = ?',
    sessao: 'SELECT * FROM sessoes WHERE chave = ?', novaSessao: 'INSERT INTO sessoes (chave, conta, visto) VALUES (?, ?, ?)', viuSessao: 'UPDATE sessoes SET visto = ? WHERE chave = ?', tiraSessao: 'DELETE FROM sessoes WHERE chave = ?', tiraSessoes: 'DELETE FROM sessoes WHERE conta = ?', podaSessoes: 'DELETE FROM sessoes WHERE conta = ? AND chave NOT IN (SELECT chave FROM sessoes WHERE conta = ? ORDER BY visto DESC, rowid DESC LIMIT ?)',
    jogos: 'SELECT id, rev, quando, xp, nome, apagado FROM jogos WHERE conta = ? ORDER BY id', jogo: 'SELECT * FROM jogos WHERE conta = ? AND id = ?', quantos: 'SELECT COUNT(*) AS n FROM jogos WHERE conta = ? AND apagado = 0 AND id <> ?', poeJogo: 'INSERT OR REPLACE INTO jogos (conta, id, rev, quando, xp, nome, corpo, apagado) VALUES (?, ?, ?, ?, ?, ?, ?, 0)', enterra: 'UPDATE jogos SET rev = rev + 1, corpo = NULL, nome = NULL, apagado = ? WHERE conta = ? AND id = ?',
    velhosCodigos: 'DELETE FROM codigos WHERE quando < ?', velhasSessoes: 'DELETE FROM sessoes WHERE visto < ?', velhasLapides: 'DELETE FROM jogos WHERE apagado > 0 AND apagado < ?', paradas: 'SELECT * FROM contas WHERE visto < ? AND avisado = 0 LIMIT 20', avisa: 'UPDATE contas SET avisado = ? WHERE id = ?', vencidas: 'DELETE FROM contas WHERE avisado > 0 AND avisado < ?',
  }).map(([k, s]) => [k, bd.prepare(s)]));

  /* ---------- limites, só na memória; o endereço vira um resumo com sal sorteado a cada vez que liga ---------- */
  const sal = randomBytes(16), baldes = new Map();
  /** Conta mais um e diz se passou do teto. Com `so`, só olha. */
  const passou = (nome, teto, janela, so = false) => { const t = o.agora(); let b = baldes.get(nome); if (!b || t - b.desde > janela) { b = { n: 0, desde: t, janela }; if (so) return false; baldes.set(nome, b); } if (!so) b.n++; return so ? b.n >= teto : b.n > teto; };
  const deQuem = (req) => { let ip = req.socket.remoteAddress ?? ''; if (o.proxy) ip = String(req.headers['x-forwarded-for'] ?? '').split(',').pop().trim() || ip; ip = ip.replace(/^::ffff:/, ''); if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':'); return createHash('sha256').update(sal).update(ip).digest('base64').slice(0, 16); };
  /** A conta da senha pesa de propósito: poucas ao mesmo tempo, e fila curta. */
  let contando = 0; const fila = [];
  const vez = async (f) => { if (contando >= 3) { if (fila.length >= 40) throw new Nao(503, 'cheio'); await new Promise((r) => fila.push(r)); } else contando++; try { return await f(); } finally { const p = fila.shift(); if (p) p(); else contando--; } };
  const cozinha = (senha) => vez(async () => { const s = randomBytes(16); return `${s.toString('base64')}.${(await embaralha(senha.normalize('NFKC'), s, 32, CUSTO)).toString('base64')}`; });
  const isca = `${randomBytes(16).toString('base64')}.${randomBytes(32).toString('base64')}`;
  /** Sem conta, faz a mesma conta com uma isca: o tempo de resposta não entrega quem tem cadastro. */
  const bate = (senha, guardada) => vez(async () => { const [s, h] = (guardada ?? isca).split('.').map((x) => Buffer.from(x, 'base64')); return timingSafeEqual(await embaralha(senha.normalize('NFKC'), s, 32, CUSTO), h) && !!guardada; });

  const pedeEmail = (v) => { const m = typeof v === 'string' ? v.trim().toLowerCase() : ''; if (m.length > 120 || !EMAIL.test(m)) throw new Nao(400, 'email'); return m; };
  const pedeSenha = (v, email) => { if (typeof v !== 'string' || v.length < 8 || v.length > 200) throw new Nao(400, 'senhacurta'); if (FRACAS.has(v.toLowerCase()) || /^(.)\1+$/.test(v) || v.toLowerCase() === email || v.toLowerCase() === email.split('@')[0]) throw new Nao(400, 'senhafacil'); return v; };
  /** Só um adulto responsável, com o aceite da política que ele leu (guarda a versão e a data). */
  const pedeAceite = (d) => { if (d.adulto !== true || typeof d.aceite !== 'string' || !/^[\w.-]{1,20}$/.test(d.aceite)) throw new Nao(400, 'aceite'); };
  const segura = (email_i, lugar) => { if (passou(`l${lugar}`, o.errosLugar, 10 * MIN, true) || passou(`e${email_i.toString('base64')}`, o.errosEmail, 10 * MIN, true)) throw new Nao(429, 'espere'); };
  const errou = (email_i, lugar) => { passou(`l${lugar}`, o.errosLugar, 10 * MIN); passou(`e${email_i.toString('base64')}`, o.errosEmail, 10 * MIN); };

  async function manda(email, email_i, carta) {
    if (passou(`c${email_i.toString('base64')}`, o.cartas, 60 * MIN) || passou('dia', o.cartasDia, DIA)) throw new Nao(429, 'muitascartas');
    try { await o.correio(email, carta); } catch (e) { console.error('correio:', e?.code ?? e?.message ?? 'falhou'); throw new Nao(503, 'correio'); }
  }
  const sorteia = () => String(randomInt(0, 1e6)).padStart(6, '0');
  const doCodigo = (email_i, para, c) => marca(K.codigo, Buffer.concat([email_i, Buffer.from(`${para}:${c}`)]));
  /** Confere o código do e-mail. Ele serve uma vez, por pouco tempo e com poucas tentativas. */
  function confere(email_i, para, c, lugar) {
    segura(email_i, lugar); const l = q.codigo.get(email_i, para), certo = doCodigo(email_i, para, typeof c === 'string' ? c.replace(/\D/g, '') : '');
    if (!l || o.agora() - l.quando > o.codigo || l.erros >= o.tentativas) { errou(email_i, lugar); throw new Nao(400, l ? 'venceu' : 'codigo'); }
    if (!timingSafeEqual(Buffer.from(l.codigo), certo)) { q.errouCodigo.run(email_i, para); errou(email_i, lugar); throw new Nao(400, 'codigo'); }
    q.tiraCodigo.run(email_i, para);
  }
  const entra = (conta) => { const chave = randomBytes(32).toString('base64url'), t = o.agora(); q.novaSessao.run(resumo(chave), conta, t); q.podaSessoes.run(conta, conta, o.sessoes); q.viuConta.run(t, conta); return chave; };
  /** De quem é a chave que veio no pedido. */
  function dono(req) {
    const m = /^Bearer ([\w-]{43})$/.exec(req.headers.authorization ?? ''); if (!m) throw new Nao(401, 'entre'); const h = resumo(m[1]), s = q.sessao.get(h), t = o.agora();
    if (!s || t - s.visto > o.sessao) { if (s) q.tiraSessao.run(h); throw new Nao(401, 'entre'); } if (t - s.visto > 60 * MIN) { q.viuSessao.run(t, h); q.viuConta.run(t, s.conta); } return { conta: s.conta, chave: h };
  }

  const ROTAS = {
    /** Pede a conta: chega um código no e-mail. A resposta é igual para quem já tem conta (o e-mail avisa). A senha só vem junto com o código: assim ninguém deixa uma senha sua no cadastro de outra pessoa. */
    async 'POST criar'({ d, lugar }) {
      const email = pedeEmail(d.email), i = marca(K.indice, email); pedeAceite(d);
      if (passou(`n${lugar}`, o.novas, 60 * MIN)) throw new Nao(429, 'espere'); const ja = q.codigo.get(i, 'criar'), t = o.agora(); if (ja && t - ja.quando < o.reenvio) throw new Nao(429, 'acabou', { espera: Math.ceil((o.reenvio - (t - ja.quando)) / 1000) });
      const c = sorteia(), tem = q.contaDe.get(i); await manda(email, i, tem ? CARTAS.jaTem() : CARTAS.criar(c));
      q.poeCodigo.run(i, 'criar', tem ? randomBytes(32) : doCodigo(i, 'criar', c), t); return { ok: true };
    },
    async 'POST confirmar'({ d, lugar }) {
      const email = pedeEmail(d.email), senha = pedeSenha(d.senha, email), i = marca(K.indice, email); pedeAceite(d); confere(i, 'criar', d.codigo, lugar); const guardada = await cozinha(senha); if (q.contaDe.get(i)) throw new Nao(400, 'codigo');
      const id = randomBytes(12).toString('base64url'), t = o.agora(); q.novaConta.run(id, i, fecha(email, id), guardada, d.aceite, t, t, t); return { chave: entra(id), email };
    },
    async 'POST entrar'({ d, lugar }) {
      const email = pedeEmail(d.email), i = marca(K.indice, email); segura(i, lugar); if (typeof d.senha !== 'string' || d.senha.length > 200) throw new Nao(401, 'errada');
      const c = q.contaDe.get(i); if (!await bate(d.senha, c?.senha)) { errou(i, lugar); throw new Nao(401, 'errada'); } return { chave: entra(c.id), email };
    },
    async 'POST esqueci'({ d, lugar }) {
      const email = pedeEmail(d.email), i = marca(K.indice, email); if (passou(`n${lugar}`, o.novas, 60 * MIN)) throw new Nao(429, 'espere'); const ja = q.codigo.get(i, 'trocar'), t = o.agora(); if (ja && t - ja.quando < o.reenvio) throw new Nao(429, 'acabou', { espera: Math.ceil((o.reenvio - (t - ja.quando)) / 1000) });
      const c = sorteia(), tem = q.contaDe.get(i); await manda(email, i, tem ? CARTAS.trocar(c) : CARTAS.naoTem()); q.poeCodigo.run(i, 'trocar', tem ? doCodigo(i, 'trocar', c) : randomBytes(32), t); return { ok: true };
    },
    /** Senha nova: todos os outros celulares saem da conta. */
    async 'POST trocar'({ d, lugar }) {
      const email = pedeEmail(d.email), senha = pedeSenha(d.senha, email), i = marca(K.indice, email); confere(i, 'trocar', d.codigo, lugar); const c = q.contaDe.get(i); if (!c) throw new Nao(400, 'codigo');
      q.outraSenha.run(await cozinha(senha), c.id); q.tiraSessoes.run(c.id); return { chave: entra(c.id), email };
    },
    async 'POST sair'({ req }) { q.tiraSessao.run(dono(req).chave); return { ok: true }; },
    /** Apaga a conta e todos os jogos na hora. Pede a senha de novo. */
    async 'POST excluir'({ req, d, lugar }) {
      const { conta } = dono(req), c = q.contaId.get(conta); segura(Buffer.from(c.email_i), lugar); if (typeof d.senha !== 'string' || d.senha.length > 200 || !await bate(d.senha, c.senha)) { errou(Buffer.from(c.email_i), lugar); throw new Nao(401, 'errada'); }
      q.tiraCodigos.run(c.email_i); q.tiraConta.run(conta); return { ok: true };
    },
    async 'GET jogos'({ req }) { const { conta } = dono(req); return { jogos: q.jogos.all(conta).map((g) => (g.apagado ? { id: g.id, rev: g.rev, apagado: g.apagado } : { id: g.id, rev: g.rev, quando: g.quando, xp: g.xp, jogador: abre(g.nome, `${conta}|${g.id}|n`).toString() })) }; },
    async 'GET jogo'({ req, url }) { const { conta } = dono(req), g = q.jogo.get(conta, url.searchParams.get('id') ?? ''); if (!g || g.apagado) throw new Nao(404, 'naotem'); return { id: g.id, rev: g.rev, quando: g.quando, xp: g.xp, jogador: abre(g.nome, `${conta}|${g.id}|n`).toString(), estado: gunzipSync(abre(g.corpo, `${conta}|${g.id}`)).toString() }; },
    /** Guarda um jogo. `base` é a versão que o celular conhecia: se outro celular guardou no meio, responde 409 e quem decide é o jogo. */
    async 'PUT jogo'({ req, d }) {
      const { conta } = dono(req), num = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max; if (!ID.test(d.id ?? '') || typeof d.jogador !== 'string' || !d.jogador || d.jogador.length > 14 || typeof d.estado !== 'string' || d.estado.length > o.tamanho || !num(d.base, 1e9) || !num(d.quando, 1e14) || !num(d.xp, 1e7)) throw new Nao(400, 'jogo');
      try { const e = JSON.parse(d.estado); if (!e || typeof e !== 'object' || Array.isArray(e)) throw 0; } catch { throw new Nao(400, 'jogo'); }
      if (passou(`j${conta}`, 240, 60 * MIN)) throw new Nao(429, 'espere'); const g = q.jogo.get(conta, d.id); if ((g?.rev ?? 0) !== d.base) throw new Nao(409, 'outro', { rev: g?.rev ?? 0, quando: g?.quando ?? 0, xp: g?.xp ?? 0, apagado: g?.apagado ?? 0 });
      if (q.quantos.get(conta, d.id).n >= o.jogos) throw new Nao(400, 'muitos'); const rev = d.base + 1, dono_ = `${conta}|${d.id}`; q.poeJogo.run(conta, d.id, rev, Math.min(d.quando, o.agora()) /* relógio adiantado não ganha dos outros */, d.xp, fecha(d.jogador, `${dono_}|n`), fecha(gzipSync(d.estado), dono_)); return { rev };
    },
    async 'DELETE jogo'({ req, url }) { const { conta } = dono(req), id = url.searchParams.get('id') ?? '', g = q.jogo.get(conta, id); if (g && !g.apagado) q.enterra.run(o.agora(), conta, id); return { rev: q.jogo.get(conta, id)?.rev ?? 0 }; },
  };

  const le = async (req, teto) => {
    const l = []; let n = 0; for await (const p of req) { n += p.length; if (n > teto) throw new Nao(413, 'grande'); l.push(p); } let b = Buffer.concat(l);
    if (req.headers['content-encoding'] === 'gzip') try { b = await desaperta(b, { maxOutputLength: o.tamanho * 2 }); } catch { throw new Nao(400, 'corpo'); }
    if (!b.length) return {}; try { const d = JSON.parse(b.toString()); if (!d || typeof d !== 'object' || Array.isArray(d)) throw 0; return d; } catch { throw new Nao(400, 'corpo'); }
  };
  const servidor = http.createServer({ maxHeaderSize: 8192, headersTimeout: 8000, requestTimeout: 30000, keepAliveTimeout: 5000 }, async (req, res) => {
    const origem = req.headers.origin, cabe = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', vary: 'Origin' }, diz = (codigo, corpo) => { if (res.destroyed) return; res.writeHead(codigo, cabe).end(corpo === undefined ? undefined : JSON.stringify(corpo)); };
    try {
      const url = new URL(req.url, 'http://x'), rota = url.pathname.split('/').filter(Boolean).pop() ?? '';
      if (!origem) { req.resume(); if (req.method === 'GET' && !ROTAS[`GET ${rota}`]) return diz(200, { ok: true }); throw new Nao(403, 'site'); }
      if (!o.origens.includes(origem)) throw new Nao(403, 'site'); cabe['access-control-allow-origin'] = origem;
      if (req.method === 'OPTIONS') { Object.assign(cabe, { 'access-control-allow-methods': 'GET, POST, PUT, DELETE', 'access-control-allow-headers': 'authorization, content-type, content-encoding', 'access-control-max-age': '86400' }); return diz(204); }
      const f = Object.hasOwn(ROTAS, `${req.method} ${rota}`) && ROTAS[`${req.method} ${rota}`]; if (!f) throw new Nao(404, 'caminho');
      const lugar = deQuem(req); if (passou(`p${lugar}`, 3000, 10 * MIN)) throw new Nao(429, 'espere'); if (rota === 'jogo' && req.method === 'PUT') dono(req); // quem não entrou nem manda o jogo
      const d = req.method === 'GET' || req.method === 'DELETE' ? {} : await le(req, rota === 'jogo' ? o.tamanho : 4096); diz(200, await f({ req, url, d, lugar }));
    } catch (e) { if (!req.complete) cabe.connection = 'close'; if (e instanceof Nao) diz(e.codigo, e.corpo); else { console.error('erro:', e?.code ?? e?.name ?? 'sem nome'); diz(500, { erro: 'servidor' }); } }
  });
  servidor.maxConnections = 500; servidor.on('clientError', (_, s) => s.destroy());

  /** Uma vez por hora: o que venceu some; uma vez por dia, uma cópia de segurança do banco. */
  async function limpa() {
    const t = o.agora(); for (const [k, b] of baldes) if (t - b.desde > b.janela) baldes.delete(k);
    q.velhosCodigos.run(t - DIA); q.velhasSessoes.run(t - o.sessao); q.velhasLapides.run(t - o.lapide); q.vencidas.run(t - o.aviso);
    for (const c of q.paradas.all(t - o.parada)) try { await o.correio(abre(c.email, c.id).toString(), CARTAS.parada()); q.avisa.run(t, c.id); } catch { break; /* o correio caiu: tenta na próxima */ }
    if (o.banco !== ':memory:' && o.copias) { const pasta = `${o.banco}.copias`, nome = `${new Date(t).toISOString().slice(0, 10)}.db`; mkdirSync(pasta, { recursive: true, mode: 0o700 }); const l = readdirSync(pasta).filter((x) => x.endsWith('.db')).sort(); if (!l.includes(nome)) { bd.exec(`VACUUM INTO '${join(pasta, nome).replaceAll("'", "''")}'`); l.push(nome); } for (const x of l.slice(0, -o.copias)) rmSync(join(pasta, x)); }
  }
  const relogio = setInterval(() => void limpa().catch((e) => console.error('limpeza:', e?.code ?? 'falhou')), 60 * MIN); relogio.unref();
  await new Promise((ok, nao) => { servidor.once('error', nao); servidor.listen(o.porta, o.host, ok); });
  return { porta: servidor.address().port, limpa, /** Só números. */ conta: () => ({ contas: bd.prepare('SELECT COUNT(*) n FROM contas').get().n, jogos: bd.prepare('SELECT COUNT(*) n FROM jogos WHERE apagado = 0').get().n, sessoes: bd.prepare('SELECT COUNT(*) n FROM sessoes').get().n }), bd, fecha: () => new Promise((ok) => { clearInterval(relogio); servidor.close(() => { bd.close(); ok(); }); servidor.closeAllConnections(); }) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const v = process.env, n = (x) => (x ? Number(x) : undefined), limpo = (x) => Object.fromEntries(Object.entries(x).filter(([, y]) => y !== undefined));
  const s = await liga(limpo({ porta: n(v.PORTA), host: v.HOST, banco: v.BANCO ?? './contas.db', chave: v.CHAVE ?? '', proxy: v.PROXY === '1' || undefined, origens: v.ORIGENS?.split(',').map((x) => x.trim()).filter(Boolean), correio: carteiro({ host: v.SMTP_HOST, porta: n(v.SMTP_PORTA) ?? 465, usuario: v.SMTP_USUARIO, senha: v.SMTP_SENHA, de: v.SMTP_DE ?? v.SMTP_USUARIO }) }));
  console.log(`contas: ouvindo na porta ${s.porta}`); void s.limpa(); for (const sinal of ['SIGTERM', 'SIGINT']) process.on(sinal, () => void s.fecha().then(() => process.exit(0)));
}
