/**
 * O robô que mede o dinheiro: brinca 30 dias de mentirinha seguindo as regras de verdade (sem desenhar nada).
 * `robo(R, minutos, semente, jeito)`: R são as regras (ver `regrasDeAgora` em rotina.cjs); jeito 'crianca' faz de tudo um
 * pouco, passeia e compra roupinha; 'esperto' só faz o que paga mais por minuto e guarda tudo (é o pior caso para o carro).
 */
function robo(R, minutos, semente = 1, jeito = 'crianca', dias = 30) {
  let s = semente * 7919 + 17;
  const sorte = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const e = R.comeca(), log = { chegou: {}, roupas: [], filhotes: [], porDia: [], fomeSemMoeda: 0, menorGanho: 1e9, gastoComida: 0, nivelDia: [], minFome: 100 };
  const esperto = jeito === 'esperto';
  const visitas = minutos <= 20 ? 1 : minutos <= 45 ? 2 : 3;
  const m = { fome: 45, sede: 55, banho: 40, alegria: 60, sono: 70 };
  const QUEDA = { fome: 66, sede: 60, banho: 39, alegria: 54, sono: 36 }; // por hora com o jogo aberto
  let ultimaRoupa = 0, proximoFilhote = 2;
  for (let d = 1; d <= dias; d++) {
    R.novoDia(e, d);
    let ganhoDia = 0, comida = 0;
    const soma = (q) => { e.moedas += q; ganhoDia += q; };
    for (let v = 0; v < visitas; v++) {
      if (d > 1 || v) for (const k in m) m[k] = Math.max(Math.min(m[k], 12), m[k] - (QUEDA[k] / 3) * (24 / visitas - 1) * 0.9);
      let t = (minutos * 60) / visitas - (d === 1 && !v ? 240 : 0); // no primeiro dia, escolher a capibara e a aulinha
      R.chegou(e);
      soma(R.premia(e, sorte));
      const passa = (seg) => { t -= seg; for (const k in m) m[k] = Math.max(0, m[k] - (QUEDA[k] / 3600) * seg); R.passa(e, seg); };
      const sobe = (xp) => { const a = R.nivel(e.xp); e.xp += R.rende(e, xp); for (let n = a + 1; n <= R.nivel(e.xp); n++) soma(R.presenteNivel(n)); };
      const faz = (a) => { passa(R.tempo(e, a)); const { moedas, xp } = R.ganha(e, a); soma(moedas); sobe(xp); if (a.cura) m[a.cura] = 100; m.alegria = Math.min(100, m.alegria + 12); };
      let seguidas = 0;
      while (t > 0) {
        if (m.sede < 45) { passa(8); m.sede = Math.min(100, m.sede + 45); sobe(2); R.viu(e, 'bebeu'); continue; }
        if (m.fome < 40 || (seguidas && m.fome < 72)) {
          // come a frutinha que o dinheiro paga; sem dinheiro, a alface é de graça
          seguidas = 1; passa(8);
          if (R.bebe(e)) { passa(42); m.fome = Math.min(100, m.fome + 34); m.sede = Math.min(100, m.sede + 14); soma(R.mama(e)); sobe(3); continue; }
          const f = R.comida(e, sorte);
          if (e.moedas >= f.preco) { e.moedas -= f.preco; comida += f.preco; m.fome = Math.min(100, m.fome + f.fome); } else { log.fomeSemMoeda++; m.fome = Math.min(100, m.fome + 10); }
          sobe(3); R.viu(e, f.id); continue;
        }
        seguidas = 0;
        const certo = R.hora(e); // o relógio chamou para a escola
        if (certo && (esperto || certo.sempre || sorte() < 0.85)) { for (const a of certo) faz(a); certo.depois(); continue; }
        if (m.banho < 40) { faz(R.atos.limpou); continue; }
        if (m.sono < 25) { faz(R.atos.dormiu); continue; }
        // criança passeia, troca de roupa, olha a loja: parte do tempo não paga nada
        if (!esperto && sorte() < 0.3) { passa(35 + sorte() * 50); continue; }
        const pode = Object.values(R.atos).filter((a) => a.peso && R.nivel(e.xp) >= (a.nivel ?? 1) && R.pode(e, a));
        if (!pode.length) { passa(60); continue; }
        let a;
        if (esperto) a = pode.map((x) => [R.quanto(e, x) / R.tempo(e, x), x]).sort((p, q) => q[0] - p[0])[0][1];
        else { let k = sorte() * pode.reduce((q, x) => q + x.peso, 0); a = pode.find((x) => (k -= x.peso) <= 0) ?? pode[0]; }
        faz(a);
        soma(R.extras(e, esperto ? 1 : sorte() < 0.8 ? 1 : 0));
      }
      soma(R.extras(e, 1));
      soma(R.premia(e, sorte));
      // compras: um filhotinho por semana (o primeiro assim que der), o próximo veículo quando der; roupinha simples a cada dia ou dois
      if (!esperto && d >= proximoFilhote) {
        const l = R.pets.filter((x) => !e.filhotes.includes(x.tipo)), p = l[Math.floor(sorte() * l.length)];
        if (p && e.moedas >= p.preco + R.guarda) { e.moedas -= p.preco; e.filhotes.push(p.tipo); log.filhotes.push(d); proximoFilhote = d + 7; }
      }
      const prox = R.veiculos.find((x) => !e.garagem.includes(x.id) && (!esperto || x.id === 'carro'));
      if (prox && R.nivel(e.xp) >= prox.nivel && e.moedas >= prox.preco + R.guarda) { e.moedas -= prox.preco; e.garagem.push(prox.id); log.chegou[prox.id] = d; }
      if (!esperto && d > ultimaRoupa) {
        const r = R.roupas.filter((x) => x.nivel <= R.nivel(e.xp) && !e.tem.includes(x.id)).sort((a, b) => a.preco - b.preco)[Math.floor(sorte() * 4)];
        if (r && e.moedas >= r.preco + R.guarda && (d - ultimaRoupa > 1 || sorte() < 0.35)) { e.moedas -= r.preco; e.tem.push(r.id); log.roupas.push([d, r.preco]); ultimaRoupa = d; }
      }
    }
    log.porDia.push(ganhoDia); log.menorGanho = Math.min(log.menorGanho, ganhoDia); log.gastoComida += comida; log.nivelDia.push(R.nivel(e.xp));
  }
  log.moedas = e.moedas;
  return log;
}
/** Junta várias crianças de mentirinha: o dia do meio de cada compra (31 = não chegou em 30 dias). */
function mede(R, minutos, jeito = 'crianca', quantas = 15) {
  const l = Array.from({ length: quantas }, (_, i) => robo(R, minutos, i + 1, jeito));
  const meio = (q) => q.sort((a, b) => a - b)[Math.floor(q.length / 2)];
  const dia = (id) => l.map((x) => x.chegou[id] ?? 31);
  const r = { minutos, jeito, porDia: meio(l.map((x) => Math.round(x.porDia.reduce((a, b) => a + b, 0) / x.porDia.length))), pouco: Math.min(...l.map((x) => x.menorGanho)), comida: meio(l.map((x) => Math.round(x.gastoComida / 30))), roupas: meio(l.map((x) => x.roupas.length)), filhotes: meio(l.map((x) => x.filhotes.length)), primeiroFilhote: meio(l.map((x) => x.filhotes[0] ?? 31)), primeiraRoupa: meio(l.map((x) => x.roupas[0]?.[0] ?? 31)), semMoeda: Math.max(...l.map((x) => x.fomeSemMoeda)), nivel30: meio(l.map((x) => x.nivelDia[29])), veiculos: {}, cedo: {} };
  for (const v of R.veiculos) { const d = dia(v.id); r.cedo[v.id] = Math.min(...d); r.veiculos[v.id] = meio(d); }
  return r;
}
/** As regras de verdade, tiradas do próprio jogo (D = dinheiro.ts, dados.ts e catalogo.ts juntos). `seg`: quanto a criança leva, contando o caminho. */
function regras(D) {
  const A = {
    limpou: { seg: 45, xp: 8, cura: 'banho' }, dormiu: { seg: 30, xp: 5, cura: 'sono' }, escovou: { seg: 40, xp: 4, peso: 0.6, ate: 1 }, leu: { seg: 10, xp: 4, peso: 0.4, ate: 1 }, emocao: { seg: 35, xp: 4, peso: 0.5, ate: 5 }, maquiou: { seg: 60, xp: 4, peso: 0.4, ate: 1 },
    orou: { seg: 35, xp: 8, peso: 1, ate: 1 }, historia: { seg: 80, xp: 8, peso: 1, ate: 8 }, musica: { seg: 60, xp: 10, peso: 0.7, ate: 1 }, gratidao: { seg: 40, xp: 4, peso: 0.4, ate: 1 }, oracao: { seg: 30, xp: 4, peso: 0.4, ate: 1 }, versos: { seg: 60, xp: 6, peso: 0.4, ate: 1 },
    aula: { seg: 85, xp: 6, peso: 2.2, ate: 30 }, atelie: { seg: 120, xp: 10, peso: 0.5, ate: 1 }, mercado: { seg: 60, xp: 6, peso: 1 }, povo: { seg: 60, xp: 6, peso: 1, ate: 9 }, amigo: { seg: 120, xp: 3, peso: 1, ate: 4 },
    jogo: { seg: 75, xp: 7, peso: 4 }, brinquedo: { seg: 60, xp: 4, peso: 1.4 }, parque: { seg: 50, xp: 8, peso: 1.4, ate: 4 }, praia: { seg: 55, xp: 6, peso: 1.2, ate: 5 }, academia: { seg: 50, xp: 6, peso: 0.9, ate: 3 }, surpresa: { seg: 25, xp: 2, peso: 0.5 }, casa: { seg: 60, xp: 6, peso: 0.4, ate: 1 }, pet: { seg: 70, xp: 4, peso: 0.8, ate: 1 },
    venda: { seg: 170, xp: 10, peso: 1, ate: 3, nivel: 5 }, // a barraca: uma venda por lugar por dia (escola no 5, parque no 7, praia no 9), de 9 a 17 moedas
    grande: { seg: 110, xp: 0, peso: 2.2, ate: 5 }, // uma etapa da missão do nível (com a história e uma tentativa a mais de vez em quando); o prêmio sai na última
    passo: { seg: 14, xp: 1 }, pronta: { seg: 4, xp: 2 }, escola: { seg: 20, xp: 6 },
  };
  for (const k in A) A[k].id = k;
  // quantos jeitos diferentes tem cada uma (4 brinquedos do parque...); ela vai trocando. Os joguinhos são os que já abriram no nível dela
  const JEITOS = { brinquedo: 6, parque: 4, praia: 5, academia: 3, povo: 9, historia: 8, emocao: 5, ajuda: 4 };
  const vezes = (e, id) => Object.entries(e.hoje.vezes ?? {}).reduce((q, [k, n]) => q + (D.familia(k) === D.familia(id) ? n : 0), 0);
  const cheio = (e, a) => (a.id === 'jogo' ? 6 : a.id === 'brinquedo' ? 4 : a.id === 'aula' ? (e.licoes < 164 ? 4 + (e.licoes % 2) : 2) : undefined);
  // as 164 aulas da escola: a nova paga pelo menos 2 moedas; quando acabarem, ela repete
  const piso = (e, a) => (a.id === 'aula' && e.licoes < 164 ? 2 : 1);
  const jogos = (e) => D.JOGOS.filter((j) => !j.natal && j.abre <= D.nivel(e.xp)).map((j) => j.id), qualJogo = (e) => { const l = jogos(e); return l[(vezes(e, 'jogo') + (e.dia ?? 0)) % l.length]; };
  const motivo = (e, a) => (a.id === 'jogo' ? `jogo_${qualJogo(e)}` : a.id === 'amigo' ? (e.amigos < 4 ? 'amigonovo' : `ajuda_${vezes(e, 'ajuda') % 4}`) : a.id === 'aula' ? `aula_${e.licoes % 164}` : JEITOS[a.id] ? `${a.id}_${vezes(e, a.id) % JEITOS[a.id]}` : a.id);
  return {
    /** O jogo aconselha a guardar isto antes de comprar (para a comidinha). */ guarda: D.LANCHE,
    nivel: D.nivel, atos: A, presenteNivel: D.presenteNivel, veiculos: D.VEICULOS, roupas: D.ROUPAS.filter((r) => !r.festa), pets: D.PETS,
    /** A Corrida dos Amigos leva uma volta inteira; o resto é mais curto. */ tempo: (e, a) => (a.id === 'jogo' && qualJogo(e) === 'kart' ? 90 : a.seg),
    comeca: () => ({ moedas: D.COMECO, xp: 6, garagem: [], tem: [], filhotes: [], sexo: 'menina', despensa: [], premios: { baus: 0, dias: 0, dia: '', roda: '' }, estrelas: 0, grandes: {}, idade: 0, licoes: 0, amigos: 0, surpresas: 0, hoje: { dia: '', feitos: [] }, rel: { d: 0, t: 0, foi: false, viu: [] } }),
    // um dia novo de verdade: o caderninho do dia zera sozinho, como no jogo
    novoDia: (e, d) => { e.dia = d; e.hoje = { dia: '', feitos: [] }; D.hoje(e); e.premios.dia = e.premios.roda = ''; e.missoes = 0; e.escolas = 0; e.etapas = 0; },
    // o relógio do jogo é o de verdade (relogio.ts): cada visita começa de manhã, a noite espera ela dormir
    bebe: (e) => D.fase(e.xp) === 0, mama: (e) => D.paga(e, 'mamou'),
    chegou: (e) => D.relogio.abriu(e, 8),
    passa: (e, seg) => D.relogio.anda(e, seg),
    hora: (e) => {
      const r = D.relogio, q = r.chama(e);
      if (!q) return null;
      r.chamou(e, q);
      if (q === 'dormir') return Object.assign([A.dormiu], { sempre: true, depois: () => r.amanhece(e) });
      if (q !== 'escola') return null; // o passeio e a igreja já estão no sorteio das brincadeiras
      return Object.assign([A.passo, A.passo, A.passo, A.passo, A.pronta, A.aula, A.escola], { depois: () => r.voltou(e) });
    },
    viu: () => {}, rende: (e, xp) => D.rende(e, xp),
    comida: (e, sorte) => { if (e.despensa.length) return { ...e.despensa.pop(), preco: 0 }; const l = D.COMIDAS.filter((c) => c.preco > 0 && c.preco < 9 && c.fome > 12); return l[Math.floor(sorte() * l.length)]; },
    pode: (e, a) => (a.id === 'grande' ? e.etapas < a.ate && !!D.grandes.daVez(e) : a.id === 'pet' && !e.filhotes.length ? false : a.id === 'surpresa' ? e.surpresas < 18 : a.id === 'venda' ? vezes(e, 'venda') < [5, 7, 9].filter((n) => D.nivel(e.xp) >= n).length : a.id === 'amigo' ? vezes(e, 'ajuda') + vezes(e, 'amigonovo') < 4 : !a.ate || vezes(e, a.id) < a.ate),
    quanto: (e, a) => a.id === 'grande' ? D.grandes.vale(D.grandes.daVez(e).nivel) / D.grandes.total(D.grandes.daVez(e)) : a.id === 'venda' ? 13 : D.quanto(e, motivo(e, a), cheio(e, a), piso(e, a)),
    ganha: (e, a) => { if (a.id === 'grande') { const g = D.grandes.daVez(e), n = D.grandes.feitas(e, g) + 1; e.etapas++; if (n < D.grandes.total(g)) { e.grandes[g.nivel] = n; return { moedas: 0, xp: 0 }; } e.grandes[g.nivel] = D.grandes.PAGO; return { moedas: D.grandes.vale(g.nivel), xp: D.grandes.experiencia(g.nivel) }; }
      if (a.id === 'venda') { D.anota(e, 'venda'); return { moedas: 13, xp: a.xp }; } const id = motivo(e, a), moedas = D.paga(e, id, cheio(e, a), piso(e, a)); if (a.id === 'aula') e.licoes++; if (id === 'amigonovo') e.amigos++; if (a.id === 'surpresa') e.surpresas++; return { moedas, xp: id === 'amigonovo' ? 14 : a.xp }; },
    // presente do dia, roda (depois da aula) e baús de nível: a roupa entra no armário, a comida na despensa
    premia: (e, sorte) => {
      const P = D.premios; let q = 0;
      for (const p of [P.pegaPresente(e, sorte), P.gira(e, sorte)?.p, P.abreBauNivel(e, sorte)?.p]) {
        if (!p) continue;
        q += p.moedas ?? 0;
        if (p.roupa) e.tem.push(p.roupa);
        for (let i = 0; i < (p.comida?.[1] ?? 0); i++) e.despensa.push(D.COMIDAS.find((c) => c.id === p.comida[0]));
      }
      return q;
    },
    // missões (três por dia, uma a cada três atividades diferentes), estrelas e baús
    extras: (e, quer) => {
      if (!quer) return 0;
      let q = 0; const k = new Set(Object.keys(e.hoje.vezes ?? {}).map(D.familia).filter((x) => x !== 'passo' && x !== 'pronta')).size;
      while (e.missoes < 3 && k >= (e.missoes + 1) * 3) { e.missoes++; e.estrelas++; q += D.MISSAO; const t = D.TROFEUS.indexOf(e.estrelas); if (t >= 0) q += D.presenteEstrela(t); }
      for (let b = D.abreBau(e); b; b = D.abreBau(e)) q += b;
      return q;
    },
  };
}
module.exports = { robo, mede, regras };
