/**
 * Servidor do jogo em dupla do Capibara. Node puro, sem pacotes: `node servidor/dupla.mjs`.
 * Ele só junta 2 celulares numa sala e passa recados curtos de um para o outro. Tudo na memória: nada é gravado,
 * e nenhum nome, endereço ou recado aparece em registro.
 */
import http from 'node:http';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { CODIGO, DESENHOS, ENTRE, NAO, PEDE, TAMANHO, limpa } from './regras.mjs';

const MIN = 60_000;
const PADRAO = {
  porta: 8790, host: '127.0.0.1',
  /** Só estes sites podem abrir conexão. */
  origens: ['https://srv1969277.hstgr.cloud', 'https://appassets.androidplatform.net'],
  /** Atrás de um proxy: usa o endereço que o proxy anotou por último em X-Forwarded-For. */
  proxy: false,
  /** Sem o segundo celular, a sala vence. Dá tempo de mandar o convite por outro aplicativo. */ espera: 10 * MIN,
  /** Sem sinal de um celular, a sala acaba. Uma ligação, a tela que apagou ou a página que recarregou cabem aqui. */ sumido: 5 * MIN,
  salas: 300, conexoes: 800, porEndereco: 24,
  /** Códigos errados e salas novas por endereço, a cada 10 minutos. */ erros: 12, chamadas: 30,
  /** Recados por segundo e folga. */ ritmo: 25, folga: 70,
};

export function liga(opcoes = {}) {
  const o = { ...PADRAO, ...opcoes };
  /** Salas esperando o segundo, pelo código. O código some assim que alguém entra. */
  const esperando = new Map();
  /** Lugar de cada celular, pela chave sorteada: é com ela que ele volta. */
  const lugares = new Map();
  const salas = new Set();
  const conexoes = new Set();
  /** Contas por endereço. O endereço vira um resumo com sal sorteado a cada vez que o servidor liga. */
  const contas = new Map();
  const sal = randomBytes(16);

  const contaDe = (quem) => {
    let c = contas.get(quem);
    if (!c) contas.set(quem, (c = { erros: 0, chamadas: 0, abertas: 0, desde: Date.now() }));
    if (Date.now() - c.desde > 10 * MIN) { c.erros = c.chamadas = 0; c.desde = Date.now(); }
    return c;
  };
  const deQuem = (req) => {
    let ip = req.socket.remoteAddress ?? '';
    if (o.proxy) ip = String(req.headers['x-forwarded-for'] ?? '').split(',').pop().trim() || ip;
    ip = ip.replace(/^::ffff:/, '');
    if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':'); // no IPv6 a casa toda muda só o final
    return createHash('sha256').update(sal).update(ip).digest('base64').slice(0, 16);
  };

  /* ---------- WebSocket: só o necessário ---------- */
  const escreve = (con, op, corpo = Buffer.alloc(0)) => {
    if (con.morta || con.soc.destroyed) return;
    if (con.soc.writableLength > 65536) { derruba(con); return; } // o outro lado parou de ler
    const n = corpo.length;
    const topo = n < 126 ? Buffer.from([0x80 | op, n]) : Buffer.from([0x80 | op, 126, n >> 8, n & 255]);
    con.soc.write(Buffer.concat([topo, corpo]));
  };
  const manda = (con, m) => { if (con) escreve(con, 1, Buffer.from(JSON.stringify(m))); };
  /** Solta a conexão. O lugar dela na sala continua guardado por um tempo. */
  const derruba = (con) => {
    if (con.morta) return;
    con.morta = true;
    conexoes.delete(con);
    contaDe(con.quem).abertas--;
    con.soc.destroy();
    const l = con.lugar;
    if (l && l.con === con) { l.con = null; some(l); }
  };
  const fecha = (con, motivo) => { escreve(con, 8, Buffer.from([motivo >> 8, motivo & 255])); con.soc.end(); derruba(con); };

  const recebe = (con, pedaco) => {
    con.buf = con.buf.length ? Buffer.concat([con.buf, pedaco]) : pedaco;
    while (!con.morta) {
      const b = con.buf;
      if (b.length < 2) return;
      const op = b[0] & 15;
      let n = b[1] & 127, i = 2;
      if (b[0] & 0x70 || !(b[1] & 0x80)) return fecha(con, 1002);
      if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); i = 4; }
      if (n > TAMANHO) return fecha(con, 1009); // 127 também cai aqui
      if (op > 7 && (n > 125 || !(b[0] & 0x80))) return fecha(con, 1002);
      if (b.length < i + 4 + n) return;
      const corpo = Buffer.from(b.subarray(i + 4, i + 4 + n));
      for (let k = 0; k < n; k++) corpo[k] ^= b[i + (k & 3)];
      con.buf = b.subarray(i + 4 + n);
      con.vivo = Date.now();
      if (op === 8) return fecha(con, 1000);
      if (op === 9) { if (gasta(con)) escreve(con, 10, corpo); continue; }
      if (op === 10) continue;
      if (op !== 1 || !(b[0] & 0x80)) return fecha(con, 1003);
      if (gasta(con)) trata(con, corpo.toString('utf8'));
    }
  };
  /** Limite de recados por segundo: o que passa da conta é jogado fora; quem insiste cai. */
  const gasta = (con) => {
    const agora = Date.now();
    con.balde = Math.min(o.folga, con.balde + ((agora - con.encheu) / 1000) * o.ritmo);
    con.encheu = agora;
    if (con.balde >= 1) { con.balde--; return true; }
    if (++con.abuso > 200) expulsa(con);
    return false;
  };
  const expulsa = (con) => { const l = con.lugar; fecha(con, 1008); if (l) acaba(l.sala, l); };

  /* ---------- salas ---------- */
  const outro = (l) => l.sala.l[1 - l.i];
  const some = (l) => { if (!l.fora) { l.fora = true; const p = outro(l); if (p) manda(p.con, { t: 'sumiu' }); } };
  const aparece = (l) => { if (l.fora) { l.fora = false; const p = outro(l); if (p) manda(p.con, { t: 'apareceu' }); } };
  const senta = (sala, i, con) => {
    const l = { sala, i, con, k: randomBytes(16).toString('hex'), visto: Date.now(), fora: false };
    sala.l[i] = con.lugar = l;
    lugares.set(l.k, l);
    return l;
  };
  const acaba = (sala, menos, aviso = { t: 'fim' }) => {
    if (!salas.delete(sala)) return;
    if (sala.c) esperando.delete(sala.c);
    for (const l of sala.l) {
      if (!l) continue;
      lugares.delete(l.k);
      if (l.con) { l.con.lugar = null; if (l !== menos) manda(l.con, aviso); }
    }
  };
  const sorteia = () => {
    for (let vez = 0; vez < 60; vez++) {
      const c = [];
      while (c.length < CODIGO) { const d = randomInt(DESENHOS); if (d !== c.at(-1)) c.push(d); } // nunca dois iguais seguidos
      if (!esperando.has(c.join())) return c;
    }
    return null;
  };

  const trata = (con, texto) => {
    let m;
    try { m = JSON.parse(texto); } catch { m = null; }
    const l = con.lugar;
    if (l) { l.visto = Date.now(); aparece(l); }
    const p = limpa(PEDE, m);
    if (p) return pedidos[p.t](con, p, l);
    const r = limpa(ENTRE, m);
    if (!r) { if (++con.ruins > 8) expulsa(con); return; }
    const a = l && outro(l);
    if (a?.con) manda(a.con, r);
  };
  const pedidos = {
    sinal: (con, p) => manda(con, p),
    chama: (con, _p, l) => {
      if (l) return;
      const conta = contaDe(con.quem);
      if (++conta.chamadas > o.chamadas) return manda(con, { t: 'nao', q: NAO.espera });
      const c = salas.size < o.salas && sorteia();
      if (!c) return manda(con, { t: 'nao', q: NAO.cheio });
      const sala = { c: c.join(), l: [null, null], desde: Date.now() };
      salas.add(sala);
      esperando.set(sala.c, sala);
      manda(con, { t: 'sala', c, k: senta(sala, 0, con).k });
    },
    entra: (con, p, l) => {
      if (l) return;
      const conta = contaDe(con.quem);
      if (conta.erros >= o.erros) return manda(con, { t: 'nao', q: NAO.espera });
      const sala = esperando.get(p.c.join());
      if (!sala) { conta.erros++; return manda(con, { t: 'nao', q: NAO.codigo }); }
      esperando.delete(sala.c); // o código serve uma vez só
      sala.c = '';
      const [a, b] = [sala.l[0], senta(sala, 1, con)];
      manda(con, { t: 'junto', k: b.k, lado: 1 });
      manda(a.con, { t: 'junto', k: a.k, lado: 0 });
      if (!a.con || a.fora) manda(con, { t: 'sumiu' });
    },
    volta: (con, p, l) => {
      if (l) return;
      const conta = contaDe(con.quem);
      const meu = conta.erros < o.erros * 4 && lugares.get(p.k);
      if (!meu) { conta.erros++; return manda(con, { t: 'nao', q: NAO.acabou }); }
      const velha = meu.con;
      meu.con = con;
      con.lugar = meu;
      if (velha) { velha.lugar = null; derruba(velha); }
      meu.visto = Date.now();
      const a = outro(meu);
      manda(con, { t: 'voltou', junto: a ? 1 : 0 });
      if (a && (!a.con || a.fora)) manda(con, { t: 'sumiu' });
      meu.fora = true;
      aparece(meu);
    },
    tchau: (con, _p, l) => { if (l) acaba(l.sala, l); },
  };

  /* ---------- porta de entrada ---------- */
  const servidor = http.createServer({ maxHeaderSize: 8192, headersTimeout: 8000, requestTimeout: 8000, keepAliveTimeout: 2000 }, (req, res) => {
    req.resume();
    res.writeHead(req.method === 'GET' ? 200 : 405, { 'content-type': 'text/plain', 'cache-control': 'no-store', connection: 'close' });
    res.end('ok');
  });
  servidor.maxConnections = o.conexoes + 50;
  servidor.on('clientError', (_e, soc) => soc.destroy());
  servidor.on('upgrade', (req, soc, sobra) => {
    soc.on('error', () => soc.destroy());
    const nega = (n) => soc.end(`HTTP/1.1 ${n} -\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
    const k = req.headers['sec-websocket-key'];
    if (req.method !== 'GET' || String(req.headers.upgrade).toLowerCase() !== 'websocket' || req.headers['sec-websocket-version'] !== '13' || !/^[A-Za-z0-9+/]{22}==$/.test(k ?? '')) return nega(400);
    if (!o.origens.includes(req.headers.origin)) return nega(403);
    const quem = deQuem(req);
    const conta = contaDe(quem);
    if (conexoes.size >= o.conexoes) return nega(503);
    if (conta.abertas >= o.porEndereco) return nega(429);
    conta.abertas++;
    const agora = Date.now();
    const con = { soc, quem, buf: Buffer.alloc(0), lugar: null, vivo: agora, desde: agora, balde: o.folga, encheu: agora, abuso: 0, ruins: 0, morta: false };
    conexoes.add(con);
    soc.setNoDelay(true);
    soc.setTimeout(0);
    soc.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(`${k}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64')}\r\n\r\n`);
    soc.on('data', (d) => recebe(con, d));
    for (const fim of ['end', 'close']) soc.on(fim, () => derruba(con)); // o http deixa a conexão meio aberta: sem o 'end' ninguém saberia
    if (sobra.length) recebe(con, sobra);
  });

  let volta = 0;
  const relogio = setInterval(() => {
    const agora = Date.now();
    volta++;
    for (const con of conexoes) {
      if (agora - con.vivo > 25_000 || (!con.lugar && agora - con.desde > 2 * MIN)) derruba(con);
      else if (volta % 10 === 0) escreve(con, 9);
    }
    for (const sala of salas) {
      if (sala.c && agora - sala.desde > o.espera) { acaba(sala, null, { t: 'nao', q: NAO.venceu }); continue; }
      for (const l of sala.l) {
        if (!l) continue;
        if (agora - l.visto > 9000) some(l); // tela apagada: a conexão existe, mas ninguém responde
        if (agora - l.visto > o.sumido) { acaba(sala, l); break; }
      }
    }
    if (volta % 60 === 0) for (const [q, c] of contas) if (c.abertas <= 0 && agora - c.desde > 10 * MIN) contas.delete(q);
  }, 1000);

  return new Promise((ok, erro) => {
    servidor.once('error', erro);
    servidor.listen(o.porta, o.host, () => ok({
      porta: servidor.address().port,
      conta: () => ({ salas: salas.size, esperando: esperando.size, conexoes: conexoes.size, lugares: lugares.size }),
      /** Só para testes: solta todas as conexões, como um Wi-Fi que pisca. */
      pisca: () => { for (const c of conexoes) derruba(c); },
      fecha: () => { clearInterval(relogio); for (const c of conexoes) derruba(c); servidor.close(); },
    }));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.env;
  const n = (v, p) => (Number(v) > 0 ? Number(v) : p);
  const s = await liga({
    porta: n(a.PORTA, PADRAO.porta), host: a.HOST || PADRAO.host, proxy: a.PROXY === '1',
    origens: a.ORIGENS ? a.ORIGENS.split(',').map((x) => x.trim()).filter(Boolean) : PADRAO.origens,
    espera: n(a.ESPERA, PADRAO.espera / 1000) * 1000, sumido: n(a.SUMIDO, PADRAO.sumido / 1000) * 1000, salas: n(a.SALAS, PADRAO.salas), porEndereco: n(a.POR_ENDERECO, PADRAO.porEndereco),
  });
  console.log(`dupla: ligada na porta ${s.porta}`);
  for (const q of ['SIGTERM', 'SIGINT']) process.on(q, () => { s.fecha(); process.exit(0); });
}
