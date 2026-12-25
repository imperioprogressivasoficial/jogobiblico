// joga o parquinho: node testes/parque.cjs gangorra|balanco|escorregador|roda|amigos|sai|tela
const {chromium}=require('playwright');(async()=>{const parte=process.argv[2]||'gangorra';let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log(parte,v?'ok ':'FALHOU',n,x)};
const [w,h]=(process.env.TELA||'390x844').split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(100000);
p.on('pageerror',e=>ok('sem erro',false,e.message));p.on('response',r=>r.status()>=400&&!/favicon|\/voz\//.test(r.url())&&ok('arquivo',false,r.url()));
const xp=['amigos','tela'].includes(parte)?+(process.env.XP||1500):5; // sem nível nenhum amigo chegou ainda
await p.addInitScript(x=>{if(localStorage.getItem('capivara.perfis'))return;localStorage.setItem('capivara.perfis','[{"id":"a","jogador":"Ana"}]');localStorage.setItem('capivara.v1.a',JSON.stringify({aprendeu:true,nome:'Pipoca',sexo:'menina',cor:'',moedas:100,xp:x,fome:80,sede:80,banho:80,alegria:40,sono:80,tem:[],usa:{cabeca:'',corpo:'',rosto:''},recorde:0,som:true,quando:Date.now()}))},xp);
await p.goto(`http://localhost:${process.env.PORTA||4330}/?teste`);await p.waitForFunction(()=>document.body.classList.contains('pronto'));
await p.evaluate(()=>{__capi.desenha(false);window.anda=async(s,f)=>{for(let i=0;i<Math.round(s*30);i++){if(f&&f())return true;__capi.passo(1/30);for(let j=0;j<6;j++)await null}return !f}});
const seca=()=>p.waitForFunction(()=>!document.querySelector('#cortina'));const clica=q=>p.evaluate(q=>document.querySelector(q).click(),q);
await clica('#b-jogar-ja');await p.waitForSelector('[data-p]');await seca();await clica('[data-p]');await p.waitForTimeout(300);await seca();
const anda=s=>p.evaluate(s=>window.anda(s),s);const est=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__capi.e)));const onde=()=>p.evaluate(()=>document.body.dataset.lugar);
const entra=async()=>{await p.evaluate(()=>__capi.vai('parque'));await seca();await anda(1.6)};
const sobe=async id=>{await clica(`[data-brinquedo=${id}]`);await p.waitForFunction(()=>__capi.parque().brincando);await seca();return p.evaluate(()=>window.anda(16,()=>__capi.parque().brincando?.ativo))};
// toca sempre na hora boa, até contar n
const brinca=(n,seg)=>p.evaluate(([n,seg])=>{const P=__capi.parque();let calma=0;return window.anda(seg,()=>{const g=P.brincando;if(calma--<0&&g.hora()>.85){document.querySelector('#b-impulso').click();calma=8}return +document.querySelector('.estrelinhas b').textContent>=n})},[n,seg]);
const conta=()=>p.evaluate(()=>+document.querySelector('.estrelinhas b').textContent);
const maos=()=>p.evaluate(()=>Math.max(...__capi.parque().brincando.gente.flatMap(g=>[0,1].filter(i=>g.segura[i]>.99&&Math.abs(g.ergue[i].x)<.01).map(i=>g.folga(i)))));

if(parte==='gangorra'){
 await clica('[data-lugar=vila]');await seca();await anda(.5);ok('tem placa na cidade',await p.locator('[data-predio=parque]').count()===1);
 await clica('[data-predio=parque]');for(let i=0;i<12&&await onde()!=='parque';i++){await anda(1);await p.waitForTimeout(150)}await seca();ok('chegou no parquinho',await onde()==='parque',await onde());await anda(1.6);
 ok('4 brinquedos',await p.locator('.brinq').count()===4);ok('a ovelha está lá para brincar',await p.evaluate(()=>{const a=__capi.parque().amigo;return a.especie==='ovelha'&&a.raiz.visible}));
 const a=await est();ok('subiu',await sobe('gangorra'));
 // sem tocar ela fica parada, sem perder nada
 ok('contou 10',await brinca(10,60),await conta());const e=await est();ok('festinha: 5 moedas',e.moedas===a.moedas+5,e.moedas-a.moedas);ok('alegria subiu',e.alegria>a.alegria+10,[a.alegria,e.alegria].map(Math.round));
 ok('mãos na alça',await maos()<.2,(await maos()).toFixed(3));
 ok('balança de verdade',await p.evaluate(async()=>{const g=__capi.parque().brincando;let a=9,b=-9;await window.anda(3,()=>{a=Math.min(a,g.g);b=Math.max(b,g.g);return false});return b-a})>.3);
 await brinca(20,60);ok('no mesmo dia não dá moeda de novo',(await est()).moedas===e.moedas);
 await clica('#b-desce');await anda(5);ok('desceu',await p.locator('.brinq').count()===4&&!(await p.evaluate(()=>__capi.mexe.ocupado)));
 ok('voltou para a calçadinha',await p.evaluate(()=>{const r=__capi.capi.raiz;return Math.abs(r.position.y)<.01&&r.position.z>1&&Math.abs(r.rotation.x)<.01&&r.scale.x===1}))}
if(parte==='balanco'){await entra();ok('subiu',await sobe('balanco'));ok('contou 3',await brinca(3,40),await conta());const alto=await p.evaluate(()=>Math.abs(__capi.parque().brincando.estado()[1])+Math.abs(__capi.parque().brincando.estado()[2]));ok('pegou embalo',alto>.2,alto.toFixed(2));ok('mãos na corda',await maos()<.3,(await maos()).toFixed(3));
 await clica('#b-troca');await anda(9);ok('trocou: agora ela empurra',await p.evaluate(()=>__capi.parque().brincando.estado()[0])===1);const n=await conta();ok('continua contando',await brinca(n+3,40),await conta());await clica('#b-desce');await anda(4);await seca();await anda(.5);ok('desceu',await p.locator('.brinq').count()===4)}
if(parte==='escorregador'||parte==='roda'){await entra();const a=await est();ok('subiu',await sobe(parte));const n=parte==='roda'?10:5;ok('contou '+n,await brinca(n,90),await conta());ok('ganhou moedas',(await est()).moedas===a.moedas+5);await clica('#b-desce');await anda(6);await seca();await anda(.5);ok('desceu',await p.locator('.brinq').count()===4)}
if(parte==='amigos'){await p.evaluate(()=>__capi.chamaAmigos());await entra();const n=await p.locator('[data-amigo]').count();ok('escolhe entre os amigos',n>=3,n);await clica('[data-amigo=leao]');ok('leão escolhido',await p.locator('[data-amigo=leao].usa').count()===1);await sobe('gangorra');ok('o leão sentou',await p.evaluate(()=>{const P=__capi.parque();return P.brincando.gente[1].c.especie==='leao'&&__capi.amigos.filter(a=>a.raiz.visible).length===1}));
 await p.evaluate(()=>__capi.vai('quintal'));await seca();await anda(1);ok('no quintal os amigos voltam ao lugar e ao tamanho deles',await p.evaluate(()=>__capi.amigos.every(a=>a.raiz.visible&&Math.abs(a.raiz.rotation.x)<.01&&a.raiz.position.y<.05)))}
if(parte==='sai'){await entra();await sobe('gangorra');await brinca(2,20);await p.evaluate(()=>__capi.vai('cozinha'));await seca();await anda(1.5);ok('sair pelo menu no meio da brincadeira',await onde()==='cozinha'&&!(await p.evaluate(()=>__capi.mexe.ocupado||document.body.classList.contains('no-brinquedo')||Math.abs(__capi.capi.raiz.rotation.x)>.01)));
 await entra();ok('de volta, botões no lugar',await p.locator('.brinq').count()===4);await sobe('gangorra');ok('botão voltar desce do brinquedo',await p.evaluate(()=>__voltar()));await anda(5);ok('e fica no parquinho',await onde()==='parque'&&await p.locator('.brinq').count()===4);ok('voltar de novo vai para a cidade',await p.evaluate(()=>__voltar()));await seca();ok('na cidade',await onde()==='vila');
 // outra criança convidada no celular dela: a brincadeira do outro time mexe nos mesmos brinquedos
 await entra();ok('contrato da dupla',await p.evaluate(async()=>{const P=__capi.parque(),am=P.amigo;P.convidado(am);const g=P.brinquedo('gangorra');let foi=false;g.senta(__capi.capi,am).then(()=>foi=true);await window.anda(8,()=>{g.passo(1/30);return foi});g.impulso(0);const s=g.estado();g.poe(s.map(x=>-x));const ok=foi&&g.ativo&&s.length===2&&g.estado().length===2;g.larga?.();P.convidado(null);return ok}))}
if(parte==='tela'){const dentro=async(q,nome)=>{await p.waitForTimeout(900);const r=await p.evaluate(q=>[...document.querySelectorAll(q)].map(x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}).filter(r=>r[2]>r[0]),q);const fora=r.filter(x=>x[0]<-.5||x[1]<-.5||x[2]>w+.5||x[3]>h+.5);let bate=0;r.forEach((a,i)=>r.slice(i+1).forEach(c=>{if(a[0]<c[2]-2&&c[0]<a[2]-2&&a[1]<c[3]-2&&c[1]<a[3]-2)bate++}));ok(nome+` em ${w}x${h}`,r.length&&!fora.length&&!bate,r.length+' botões '+(fora.length?'fora '+JSON.stringify(fora.map(x=>x.map(Math.round))):'')+(bate?' sobrepostos '+bate:''));return r};
 await p.evaluate(()=>__capi.chamaAmigos());await p.evaluate(()=>__capi.vai('vila'));await seca();await anda(.6);await dentro('[data-predio]','placas da cidade');
 await entra();const r=await dentro('.brinq,[data-amigo]','brinquedos e amigos');const menor=Math.min(...r.flatMap(x=>[x[2]-x[0],x[3]-x[1]]));ok('dedo de criança acerta',menor>=44,Math.round(menor)+' px');await sobe('balanco');await dentro('.embalo button','botões do balanço')}
console.log(parte,ruim?'PROBLEMAS '+ruim:'TUDO OK');await b.close();process.exit(ruim?1:0)})().catch(e=>{console.log(process.argv[2],'QUEBROU',e.message.slice(0,500));process.exit(1)});
