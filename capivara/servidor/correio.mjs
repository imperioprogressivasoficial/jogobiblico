/** O correio das contas: as cartas e quem entrega (SMTP com TLS, sem pacotes). */
import tls from 'node:tls';
import { randomBytes } from 'node:crypto';

const pagina = (titulo, frases, codigo = '') => `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f4efff;font-family:Arial,Helvetica,sans-serif;color:#3a2260"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 14px"><table role="presentation" width="440" cellpadding="0" cellspacing="0" style="max-width:440px;width:100%;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="background:#4b2875;color:#fff;font-size:24px;font-weight:bold;padding:18px 24px">Capibara</td></tr><tr><td style="padding:24px;font-size:16px;line-height:1.5"><p style="margin:0 0 12px;font-size:20px;font-weight:bold">${titulo}</p>${codigo ? `<p style="margin:0 0 16px;padding:14px;background:#fff3d6;border-radius:12px;text-align:center;font-size:34px;font-weight:bold;letter-spacing:8px">${codigo}</p>` : ''}${frases.map((f) => `<p style="margin:0 0 12px">${f}</p>`).join('')}</td></tr></table></td></tr></table></body></html>`;
const carta = (assunto, titulo, frases, codigo) => ({ assunto, texto: [titulo, ...(codigo ? [codigo] : []), ...frases, 'Capibara'].join('\n\n'), html: pagina(titulo, frases, codigo) });
const NAOFOI = 'Se não foi você, pode ignorar este e-mail.';
export const CARTAS = {
  criar: (c) => carta(`${c} é o seu código do Capibara`, 'Confirme a conta da família', ['Digite este código no jogo. Ele vale por 15 minutos.', NAOFOI], c),
  trocar: (c) => carta(`${c} é o código para trocar a senha`, 'Troque a senha do Capibara', ['Digite este código no jogo e escolha a senha nova. Ele vale por 15 minutos.', NAOFOI], c),
  jaTem: () => carta('Você já tem conta no Capibara', 'Esta família já tem conta', ['Alguém tentou criar uma conta com este e-mail, mas ela já existe. No jogo, toque em Já tenho conta.', 'Esqueceu a senha? Na mesma tela, toque em Esqueci a senha.', NAOFOI]),
  naoTem: () => carta('Não achamos conta com este e-mail', 'Não achamos a sua conta', ['Alguém pediu para trocar a senha do Capibara, mas não existe conta com este e-mail. Talvez ela esteja em outro e-mail.', NAOFOI]),
  parada: () => carta('A conta do Capibara vai ser apagada', 'Faz quase dois anos que ninguém joga', ['Por segurança, apagamos contas paradas. Esta vai ser apagada em 30 dias, com os jogos guardados nela.', 'Para continuar com a conta, é só abrir o jogo e entrar.']),
};

const em64 = (t) => Buffer.from(t).toString('base64').replace(/.{76}/g, '$&\r\n');
/** Monta o e-mail inteiro. Tudo em base64: acento e linha comprida não estragam no caminho. */
export function envelope({ de, para, nome = 'Capibara', carta: c, quando = new Date() }) {
  const b = `=_${randomBytes(12).toString('hex')}`, parte = (tipo, t) => `--${b}\r\nContent-Type: ${tipo}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${em64(t)}\r\n`;
  return [`From: ${nome} <${de}>`, `To: <${para}>`, `Subject: =?utf-8?B?${Buffer.from(c.assunto).toString('base64')}?=`, `Date: ${quando.toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${randomBytes(16).toString('hex')}@${de.split('@')[1]}>`, 'Auto-Submitted: auto-generated', 'MIME-Version: 1.0', `Content-Type: multipart/alternative; boundary="${b}"`, '', `${parte('text/plain', c.texto)}${parte('text/html', c.html)}--${b}--`, ''].join('\r\n');
}
/** Entrega pela caixa de e-mail do jogo. O endereço já chega conferido; ainda assim, nada com quebra de linha passa. */
export function carteiro({ host, porta = 465, usuario, senha, de, ca, espera = 15000 }) {
  if (!host || !usuario || !senha || !de) throw new Error('Falta o correio: SMTP_HOST, SMTP_USUARIO e SMTP_SENHA');
  return (para, c) => new Promise((ok, nao) => {
    if (/[\r\n<>\s]/.test(para)) { nao(new Error('endereco')); return; }
    const s = tls.connect({ host, port: porta, servername: host, ca, minVersion: 'TLSv1.2' }); let resto = '', k = 0, pronto = false;
    const passos = [[220, 'EHLO capibara'], [250, `AUTH PLAIN ${Buffer.from(`\0${usuario}\0${senha}`).toString('base64')}`], [235, `MAIL FROM:<${de}>`], [250, `RCPT TO:<${para}>`], [250, 'DATA'], [354, `${envelope({ de, para, carta: c }).replace(/^\./gm, '..')}\r\n.`], [250, 'QUIT']];
    const acaba = (e) => { if (pronto) return; pronto = true; clearTimeout(t); s.destroy(); if (e) nao(e); else ok(); }, t = setTimeout(() => acaba(new Error('demorou')), espera);
    s.setEncoding('utf8'); s.on('error', acaba); s.on('close', () => acaba(new Error('caiu')));
    s.on('data', (p) => {
      resto += p; let i; while (!pronto && (i = resto.indexOf('\r\n')) >= 0) {
        const linha = resto.slice(0, i); resto = resto.slice(i + 2); if (linha[3] === '-') continue; const [certo, manda] = passos[k];
        if (Number(linha.slice(0, 3)) !== certo) { acaba(new Error(`passo ${k}: ${linha.slice(0, 3)}`)); return; } s.write(`${manda}\r\n`); k++; if (k === passos.length) acaba();
      }
    });
  });
}
