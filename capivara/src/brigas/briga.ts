/** Uma briga do começo ao fim: chegam, reclamam, ela ajuda a acalmar, resolvem, pedem desculpa e se abraçam. */
import { deCasa, sorte, v3, type Palco } from '../palco';
import { CALMAS } from './calma';
import { Cena } from './cena';
import { bandeirinhas } from './coisas';
import { JEITOS } from './jeitos';
import { BRIGAS, type Briga } from './lista';

/** O pessoal da praia briga na areia; o resto, no campo ou na praça enfeitada. */
const PRAIA = new Set(['conchas', 'castelo', 'barco', 'lixo', 'chapeu']), PRACA = new Set(['cantiga', 'banda', 'brinquedos', 'domino', 'chefe', 'escorrega', 'bambole', 'balao', 'brincadeira', 'xilofone']);
const zango = (c: Cena, v: string): void => { if (v.startsWith('ovelha')) c.som.fx(v === 'ovelha' ? '../../bichos/me1' : '../../bichos/me2', 0.5); else c.som.fx('mole2', 0.3, 0.8); };

export async function brigar(p: Palco, b: Briga): Promise<void> {
  const i = BRIGAS.indexOf(b), { som } = p.m;
  p.cenario.veste(PRAIA.has(b.id) ? 'praia' : 'campo');
  await p.entra('capi', 0, -1.0);
  await p.entra(b.a, -2.9, 0.1, 1.2, deCasa(b.a) ? undefined : 0.61);
  await p.entra(b.b, 2.9, 0.1, -1.2, deCasa(b.b) ? undefined : 0.61);
  const c = new Cena(p, b), { A, B } = c;
  c.longe(0);
  try {
    if (PRACA.has(b.id)) c.poe(bandeirinhas(), 0, 0, 0);
    const joga = JEITOS[b.jeito](c);
    /* ---------- chegam ---------- */
    const x = c.largo ? 1.0 : 0.84;
    if (b.jeito === 'achar') { // procura por todo lado antes de culpar o outro
      A.c.careta = 'aflito';
      await p.anda(b.a, -0.5, 0.45, 0.4);
      for (const g of [-0.9, 0.9]) { p.vira(b.a, g); som.fx('mato1', 0.2); await p.espera(0.6); }
      await Promise.all([p.anda(b.a, -x, 0.35, 1.25), p.anda(b.b, x, 0.35, -1.25)]);
    } else if (i % 3 === 1) { // um corre atrás do outro
      A.c.careta = B.c.careta = 'bravo';
      B.c.raiz.position.set(-2.3, 0, -0.1); A.c.raiz.position.set(-3.2, 0, 0.1);
      void p.anda(b.a, 0.1, 0.35, 1.25, 2.4).catch(() => 0);
      await p.anda(b.b, x, 0.35, -1.25, 2.4);
      som.fx('vupt2', 0.3);
      await p.anda(b.a, -x, 0.35, 1.25, 1.8);
    } else if (i % 3 === 2) { // já chegam sem se olhar
      await Promise.all([p.anda(b.a, -x, 0.35, -1.0), p.anda(b.b, x, 0.35, 1.0)]);
      await p.espera(0.35);
      p.vira(b.a, 1.25); p.vira(b.b, -1.25);
    } else await Promise.all([p.anda(b.a, -x, 0.35, 1.25), p.anda(b.b, x, 0.35, -1.25)]);
    p.vira('capi', 0);
    p.a('capi').c.careta = 'aflito';
    /* ---------- reclamam ---------- */
    const magoa = b.jeito === 'sentir', triste = magoa ? (b.com[1] === 'a' ? A : B) : null;
    for (const a of c.dois) a.c.careta = a === triste && b.com[0] !== 'raiva' ? 'aflito' : 'bravo';
    if (b.id === 'risada' || b.id === 'apelido') { A.c.careta = ''; A.c.humor = 'feliz'; }
    if (triste && b.com[0] !== 'raiva') triste.c.humor = 'triste';
    const puxa = ['dividir', 'partir', 'vez'].includes(b.jeito) ? c.coisas.filter((o) => o.position.z > 0.3 && o.position.z < 1) : [];
    const onde = puxa.map((o) => o.position.clone());
    let t = 0;
    c.quadro = (dt) => { // cada um puxa para o seu lado
      t += dt; if (!puxa.length) return;
      const d = Math.sin(t * 2.6) * 0.13;
      puxa.forEach((o, k) => { o.position.x = onde[k].x + d; o.position.y = Math.abs(Math.sin(t * 5.2 + k)) * 0.025; o.rotation.z = -d * 0.9; });
      for (const a of c.dois) if (!a.c.agindo) a.c.agir('forca');
      if (Math.random() < dt * 2) p.poeira(v3(sorte(0.6), 0, 0.6), 1);
    };
    zango(c, b.a); await p.diz(b.a, `bg_${b.id}`);
    zango(c, b.b); await p.diz(b.b, `bg_${b.id}`);
    c.quadro = null;
    puxa.forEach((o, k) => { o.position.copy(onde[k]); o.rotation.z = 0; });
    if (!magoa) { p.vira(b.a, -0.5); p.vira(b.b, 0.5); }
    /* ---------- ela chega e a raiva passa ---------- */
    p.a('capi').c.careta = '';
    p.a('capi').c.acenar();
    await p.diz('capi', `bg_oi${1 + (i % 4)}`);
    p.vira(b.a, 0.18); p.vira(b.b, -0.18);
    if (A.c.careta === '' && magoa) { A.c.humor = 'normal'; A.c.careta = 'aflito'; }
    await p.diz('capi', `bg_${b.calma}`, false);
    await CALMAS[b.calma](c);
    c.largou();
    await p.espera(0.5);
    await p.diz('capi', `bg_calmo${1 + (i % 3)}`);
    /* ---------- resolvem ---------- */
    await joga();
    c.largou();
    c.dois.forEach((a) => { a.c.careta = ''; a.c.humor = 'feliz'; a.olha = null; });
    /* ---------- pedem desculpa e se abraçam ---------- */
    c.longe(0.9, b.jeito === 'dividir' || b.jeito === 'troca' ? 3.55 : undefined); // as cestas e as toalhas ficam na foto
    await Promise.all([p.anda(b.a, -0.62, 0.3, 1.1, 1.8), p.anda(b.b, 0.62, 0.3, -1.1, 1.8), p.anda('capi', 0, -1.0, 0, 2)]);
    await p.diz(b.a, 'bg_desculpa');
    await p.diz(b.b, 'bg_perdoa');
    await Promise.all([p.anda(b.a, -0.4, 0.3, 1.15), p.anda(b.b, 0.4, 0.3, -1.15)]);
    p.faz('abraca', b.a, b.b);
    som.fx('esponja', 0.3, 0.9);
    for (let k = 0; k < 3; k++) { await p.espera(0.6); p.coracoes(A, 3); p.coracoes(B, 3); }
    await p.espera(0.6);
    p.vira(b.a, 0.2); p.vira(b.b, -0.2);
    void p.diz('capi', 'bg_viva', false);
    p.faz('danca', b.a, b.b, 'capi');
    p.confete(); som.festa();
    await p.espera(2.4);
  } finally { c.fecha(); p.cenario.veste('campo'); }
}
