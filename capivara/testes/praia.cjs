// brinca na praia: node testes/praia.cjs chega|castelo|conchas|ondas|surfe|pequena|media|grande|protetor|historia|sai|menu|tela  (TELA=360x640, XP=0 bebê)
const {chromium}=require('playwright');(async()=>{const parte=process.argv[2]||'castelo';let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log(parte,v?'ok ':'FALHOU',n,x)};
const [w,h]=(process.env.TELA||'390x844').split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({bypassCSP:true,viewport:{width:w,height:h}});p.setDefaultTimeout(90000);
p.on('pageerror',e=>ok('sem erro',false,e.message));p.on('response',r=>r.status()>=400&&!/favicon|\/voz\//.test(r.url())&&ok('arquivo',false,r.url()));
await p.addInitScript(x=>{if(localStorage.getItem('capivara.perfis'))return;localStorage.setItem('capivara.perfis','[{"id":"a","jogador":"Ana"}]');localStorage.setItem('capivara.v1.a',JSON.stringify({aprendeu:true,nome:'Pipoca',sexo:'menina',cor:'',moedas:100,xp:x,fome:80,sede:30,banho:80,alegria:40,sono:80,tem:[],usa:{cabeca:'',corpo:'',rosto:''},recorde:0,som:true,quando:Date.now()}))},+(process.env.XP||60));
await p.goto(`http://localhost:${process.env.PORTA||4330}/?teste`);await p.waitForFunction(()=>document.body.classList.contains('pronto'));
await p.evaluate(()=>{__capi.desenha(false);window.anda=async(s,f)=>{for(let i=0;i<Math.round(s*30);i++){if(f&&f())return true;__capi.passo(1/30);for(let j=0;j<6;j++)await null}return !f};
 window.aperta=()=>document.querySelector('#b-impulso')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,clientX:innerWidth/2,clientY:innerHeight*.6}));
 window.dedo=(x,y,t='pointerdown')=>document.querySelector('#tela').dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y}))});
const seca=()=>p.waitForFunction(()=>!document.querySelector('#cortina'));const clica=q=>p.evaluate(q=>document.querySelector(q).click(),q);
await clica('#b-jogar-ja');await p.waitForSelector('[data-p]');await seca();await clica('[data-p]');await p.waitForTimeout(300);await seca();
const anda=s=>p.evaluate(s=>window.anda(s),s);const est=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__capi.e)));const onde=()=>p.evaluate(()=>document.body.dataset.lugar);
const entra=async()=>{await p.evaluate(()=>__capi.vai('praia'));await seca();await anda(1.6)};
const comeca=async id=>{await clica(`#bandeja [data-jogo=${id}]`);await p.waitForFunction(()=>__capi.praia().brincando);await seca();await anda(.4);return p.evaluate(()=>__capi.praia().brincando?.id)};
const conta=()=>p.evaluate(()=>+(document.querySelector('.praia .estrelinhas b')?.textContent??-1));const fim=()=>p.evaluate(()=>__capi.praia().fim);
const limpa=()=>p.evaluate(()=>{const P=__capi.praia(),c=__capi.capi;return !P.brincando&&!__capi.mexe.ocupado&&!document.body.classList.contains('no-mar')&&Math.abs(c.raiz.position.y)<.02&&Math.abs(c.raiz.rotation.x)<.02&&c.molhado===0});
// cada brincadeira jogada do jeito de uma criança: aperta, espera, aperta
const jogo={
 castelo:()=>p.evaluate(async()=>{const P=__capi.praia();for(let i=0;i<60&&!P.fim;i++){const e=document.querySelectorAll('.praia [data-escolha]');if(e.length)e[window.so??i%3].click();else aperta();await anda(.7)}return P.fim}),
 conchas:()=>p.evaluate(async()=>{const P=__capi.praia();return anda(75,()=>{const j=P.brincando;if(P.fim)return true;const c=j.pecas.find(x=>x.e===2);if(c&&(window.k=(window.k||0)+1)%12===0){const t=j.naTela(c.o.position);dedo(t.x+15,t.y-10)}return false})}),
 ondas:()=>p.evaluate(async()=>{const P=__capi.praia();return anda(75,()=>{if(P.fim)return true;if(P.brincando.hora()>.9)aperta();return false})}),
 // toca quando o botão acende e depois segue a setinha que pisca, como uma criança faria
 surfe:()=>p.evaluate(async()=>{const P=__capi.praia();document.querySelector(`[data-escolha=${window.onda||'pequena'}]`)?.click();return anda(110,()=>{const j=P.brincando;if(P.fim)return true;if((window.q=(window.q||0)+1)%9)return false;if(j.fase==='rema'&&j.hora()>.5)aperta();if(j.fase==='surfa')document.querySelector('.praia .pr-vai')?.click();return false})}),
 protetor:()=>p.evaluate(async()=>{const P=__capi.praia();for(let i=0;i<70&&!P.fim;i++){aperta();await anda(.6)}return P.fim}),
 historia:()=>p.evaluate(async()=>{const P=__capi.praia();for(let i=0;i<4;i++){await anda(1.5);document.querySelector('#b-segue').click()}await anda(.5);return P.fim})};

if(parte==='chega'){await p.evaluate(()=>__capi.vai('vila'));await seca();await anda(.8);ok('a praia existe na cidade',await p.locator('[data-predio=praia]').count()===1);
 for(let n=0;n<2;n++){await clica('#placas .rumo.dir');await anda(5)}
 ok('duas setas para a direita chegam no bairro',await p.evaluate(()=>!document.querySelector('[data-predio=praia]').hidden));
 await clica('[data-predio=praia]');for(let i=0;i<18&&await onde()!=='praia';i++){await anda(1);await p.waitForTimeout(150)}await seca();ok('chegou na praia pela rua',await onde()==='praia',await onde());await anda(1.6);
 ok('cinco brincadeiras e a história',await p.locator('#bandeja [data-jogo]').count()===6,await p.locator('#bandeja [data-jogo]').count());
 ok('os botões do lado não aparecem aqui',await p.evaluate(()=>{const l=document.querySelector('#lado');return !l||getComputedStyle(l).display==='none'}));
 const mexe=await p.evaluate(async()=>{const m=[];for(let i=0;i<14;i++){m.push(__capi.praia().mar.beira(0));await anda(.6)}return Math.max(...m)-Math.min(...m)});ok('a onda vai e volta na areia',mexe>.4,mexe.toFixed(2))}
if(jogo[parte]&&parte!=='surfe'||parte==='pequena'){const id=parte==='pequena'?'surfe':parte;await entra();const a=await est();ok('começou',await comeca(id)===id);
 if(parte!=='historia')ok('sem tocar nada se perde',await p.evaluate(async()=>{const q=()=>document.querySelector('.praia .estrelinhas b').textContent,n=q();await anda(2);return q()>=n}));
 ok('chegou ao fim',await jogo[id](),await conta());const e=await est();ok('primeira vez do dia: 5 moedas',e.moedas===a.moedas+5,e.moedas-a.moedas);ok('experiência no máximo 6',e.xp>a.xp&&e.xp-a.xp<=6,(e.xp-a.xp).toFixed(2));ok('alegria sobe',e.alegria>a.alegria,(e.alegria-a.alegria).toFixed(1));
 if(parte==='protetor')ok('a água de coco mata a sede',e.sede>a.sede+30,Math.round(e.sede-a.sede));
 ok('mostra De novo e Sair',await p.locator('#b-denovo').count()===1&&await p.locator('#b-desce').count()===1);
 await clica('#b-denovo');await anda(1);ok('de novo começa do zero',!(await fim())&&(parte==='historia'||await conta()===0));ok('terminou outra vez',(await p.evaluate(()=>{window.so=0}),await jogo[id]()));ok('no mesmo dia não dá moeda de novo',(await est()).moedas===e.moedas);
 await clica('#b-desce');await seca();await anda(1);ok('voltou para a areia',await p.locator('#bandeja [data-jogo]').count()===6&&await limpa())}
// surfe: o equilíbrio, o dedo para os lados e a queda sem perder nada; media e grande vão até o fim
if(parte==='surfe'||parte==='media'||parte==='grande'){await entra();await comeca('surfe');const J=f=>p.evaluate(f);
 if(parte==='surfe'){ok('três ondas para escolher',await p.locator('.praia [data-escolha]').count()===3);await clica('[data-escolha=grande]');ok('de colete e deitada na prancha',await J(async()=>{await anda(1);const c=__capi.capi,v=c.pontoBoca(c.raiz.position.clone());return v.y<c.raiz.position.y+1.1*c.tamanho&&__capi.praia().brincando.quem.senta===1}));
  ok('a onda passa e vem outra',await J(async()=>{const o=__capi.praia().brincando.onda;let alto=0,foi=false;await anda(26,()=>{const z=o.z;alto=Math.max(alto,o.alto);if(foi&&z<-18)return true;if(z>-5)foi=true;return false});return foi&&alto>.8&&__capi.praia().brincando.fase==='rema'}));
  ok('toca e fica em pé',await J(async()=>{const j=__capi.praia().brincando;await anda(16,()=>j.hora()>.5);aperta();await anda(1.2);const c=__capi.capi,v=c.pontoBoca(c.raiz.position.clone());return j.fase==='surfa'&&v.y>c.raiz.position.y+1.1*c.tamanho}));
  const lado=async d=>J(`(async()=>{const j=__capi.praia().brincando;const a=j.x.x;dedo(200,300);for(let i=1;i<9;i++){dedo(200+${d}*i*7,300,'pointermove');await anda(.04)}dispatchEvent(new PointerEvent('pointerup'));await anda(.5);return j.x.x-a})()`);
  const [a,c]=[await lado(1),await lado(-1)];ok('o dedo leva para a direita e para a esquerda',a>.2&&c<-.2,a.toFixed(2)+' '+c.toFixed(2));
  const q=await J(async()=>{const j=__capi.praia().brincando,n=j.n;let maior=0,ant=null;dedo(200,300);for(let i=0;i<60&&j.fase==='surfa';i++){dedo(200+(i%20<10?1:-1)*160,300,'pointermove');await anda(.2)}dispatchEvent(new PointerEvent('pointerup'));const caiu=j.fase==='cai';const c=__capi.capi;await anda(6,()=>{const y=c.raiz.position.y;if(ant!==null)maior=Math.max(maior,Math.abs(y-ant));ant=y;return j.fase==='surfa'});const m=c.molhado;await anda(.6);return{caiu,maior,volta:j.fase==='surfa',n:j.n>=n,m,alto:c.raiz.position.y}});
  ok('exagerou: cai na água',q.caiu&&q.m>0);ok('volta sozinha para a prancha, sem perder nada',q.volta&&q.n&&q.alto>-.4,JSON.stringify(q));ok('sem pulo seco no movimento',q.maior<.2,q.maior.toFixed(3))}
 else{await p.evaluate(x=>{window.onda=x},parte);const T=await J(()=>__capi.praia().mar.u.uT.value);ok('chegou ao fim seguindo a setinha',await jogo.surfe(),await conta());ok('levou menos de um minuto e meio',await J(()=>__capi.praia().mar.u.uT.value)-T<90);ok('coisas da onda '+parte,await conta()===(parte==='media'?8:10),'quedas '+await J(()=>__capi.praia().brincando.quedas))}
 await clica('#b-desce');await seca();await anda(1);ok('voltou para a areia, sem colete e seca',await p.locator('#bandeja [data-jogo]').count()===6&&await limpa())}
if(parte==='sai'){for(const id of Object.keys(jogo)){await entra();await comeca(id);await p.evaluate(async()=>{aperta();await anda(.5)});ok(id+': botão voltar sai da brincadeira',await p.evaluate(()=>__voltar()));await seca();await anda(.8);ok(id+': e fica na praia, em pé',await onde()==='praia'&&await limpa()&&await p.locator('#bandeja [data-jogo]').count()===6)}
 ok('voltar de novo vai para a cidade',await p.evaluate(()=>__voltar()));await seca();ok('na cidade',await onde()==='vila')}
if(parte==='menu'){for(const id of Object.keys(jogo)){await entra();await comeca(id);await p.evaluate(async()=>{aperta();await anda(.4)});await p.evaluate(()=>__capi.vai('cozinha'));await seca();await anda(1);ok(id+': sair pelo menu no meio',await onde()==='cozinha'&&await limpa()&&!document_tem(await p.content()))}
 function document_tem(h){return /class="pr-numero"|class="pr-conto"/.test(h)}
 await entra();ok('de volta, tudo no lugar',await p.locator('#bandeja [data-jogo]').count()===6&&await limpa())}
if(parte==='tela'){const dentro=async(q,nome)=>{await p.waitForTimeout(700);const r=await p.evaluate(q=>[...document.querySelectorAll(q)].map(x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}).filter(r=>r[2]>r[0]),q);const fora=r.filter(x=>x[0]<-.5||x[1]<-.5||x[2]>w+.5||x[3]>h+.5);let bate=0;r.forEach((a,i)=>r.slice(i+1).forEach(c=>{if(a[0]<c[2]-2&&c[0]<a[2]-2&&a[1]<c[3]-2&&c[1]<a[3]-2)bate++}));ok(nome,r.length&&!fora.length&&!bate,`${r.length} peças, ${fora.length} fora, ${bate} batendo`);return r};
 // o rosto dela, em pixels, tem de ficar livre dos botões e das estrelinhas
 const rosto=async id=>{const x=await p.evaluate(async()=>{await anda(2.5);__capi.cam.updateMatrixWorld();const c=__capi.capi;c.raiz.updateMatrixWorld(true);const v=c.pontoBoca(c.raiz.position.clone());v.project(__capi.cam);const bx=(v.x+1)/2*innerWidth,by=(1-v.y)/2*innerHeight;return[bx,by,[...document.querySelectorAll('#bandeja button,.praia .estrelinhas,.pr-conto,#fala.on')].filter(q=>{const r=q.getBoundingClientRect();return bx>r.left-14&&bx<r.right+14&&by>r.top-30&&by<r.bottom+14}).length]});ok(id+': rosto livre',x[2]===0,x.map(Math.round).join(' '))};
 await entra();const r=await dentro('#bandeja [data-jogo]','brincadeiras');ok('dedo de criança acerta',Math.min(...r.flatMap(x=>[x[2]-x[0],x[3]-x[1]]))>=44);await rosto('lugar');
 for(const id of ['castelo','conchas','ondas','surfe','protetor']){await comeca(id);await dentro('#bandeja button',id+': botões');await rosto(id);await clica('#b-desce');await seca();await anda(.8)}
 await comeca('historia');await dentro('.pr-sai,.pr-conto,nav button','história: cartão e sair')}
console.log(parte,ruim?'PROBLEMAS '+ruim:'TUDO OK');await b.close();process.exit(ruim?1:0)})().catch(e=>{console.log(process.argv[2],'QUEBROU',e.message.slice(0,500));process.exit(1)});
