// treina na academia: node testes/academia.cjs chega|esteira|bici|peso|corpo|agua|sai|tela  (TELA=360x640, XP=60 bebê, 200 jovem, 700 adulta)
const {chromium}=require('playwright');(async()=>{const parte=process.argv[2]||'esteira';let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log(parte,v?'ok ':'FALHOU',n,x)};
const [w,h]=(process.env.TELA||'390x844').split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(70000);
p.on('pageerror',e=>ok('sem erro',false,e.message));p.on('response',r=>r.status()>=400&&!/favicon|\/voz\//.test(r.url())&&ok('arquivo',false,r.url()));
const xp=+(process.env.XP||60);
await p.addInitScript(x=>{if(localStorage.getItem('capivara.perfis'))return;localStorage.setItem('capivara.perfis','[{"id":"a","jogador":"Ana"}]');localStorage.setItem('capivara.v1.a',JSON.stringify({aprendeu:true,nome:'Pipoca',sexo:'menina',cor:'',moedas:100,xp:x,fome:80,sede:80,banho:80,alegria:40,sono:80,tem:[],usa:{cabeca:'',corpo:'',rosto:''},recorde:0,som:true,quando:Date.now()}))},xp);
await p.goto(`http://localhost:${process.env.PORTA||4330}/?teste`);await p.waitForFunction(()=>document.body.classList.contains('pronto'));
await p.evaluate(()=>{__capi.desenha(false);window.anda=async(s,f)=>{for(let i=0;i<Math.round(s*30);i++){if(f&&f())return true;__capi.passo(1/30);for(let j=0;j<6;j++)await null}return !f}});
const seca=()=>p.waitForFunction(()=>!document.querySelector('#cortina'));const clica=q=>p.evaluate(q=>document.querySelector(q).click(),q);
await clica('#b-jogar-ja');await p.waitForSelector('[data-p]');await seca();await clica('[data-p]');await p.waitForTimeout(300);await seca();
const anda=s=>p.evaluate(s=>window.anda(s),s);const est=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__capi.e)));const onde=()=>p.evaluate(()=>document.body.dataset.lugar);
const poe=v=>p.evaluate(v=>{Object.assign(__capi.e,v)},v);
const entra=async()=>{await p.evaluate(()=>__capi.vai('academia'));await seca();await anda(1.6)};
const comeca=async id=>{await clica(`[data-treino=${id}]`);await p.waitForFunction(()=>__capi.academia().agora);await seca();return p.evaluate(()=>window.anda(16,()=>__capi.academia().agora?.ativo))};
const conta=()=>p.evaluate(()=>+(document.querySelector('.estrelinhas b')?.textContent??-1));
// toca sempre na hora boa, até contar n
const treina=(n,seg)=>p.evaluate(([n,seg])=>{const A=__capi.academia();let calma=0;return window.anda(seg,()=>{if(calma--<0&&A.agora.hora()>.85){document.querySelector('#b-impulso').click();calma=8}return +document.querySelector('.estrelinhas b').textContent>=n})},[n,seg]);
const solta=()=>p.evaluate(()=>window.anda(14,()=>!__capi.academia().agora));
const ID=['esteira','bici','peso'];

if(parte==='chega'){await poe({peso:.9});await p.evaluate(()=>__capi.vai('vila'));await seca();await anda(1);
 ok('a placa chama quando ela precisa se mexer',await p.evaluate(()=>document.body.classList.contains('mexer')&&getComputedStyle(document.querySelector('[data-predio=academia]')).animationName==='convida'));
 await clica('[data-predio=academia]');for(let i=0;i<14&&await onde()!=='academia';i++){await anda(1);await p.waitForTimeout(150)}await seca();ok('chegou na academia pela rua',await onde()==='academia',await onde());await anda(1.6);
 ok('três treinos e a água',await p.locator('#bandeja .brinq').count()===4);ok('mostra Energia, sem número',(await p.locator('.energia').innerText()).trim()==='Energia');
 await poe({peso:0});await anda(.3);await p.evaluate(()=>__capi.vai('vila'));await seca();await anda(.6);ok('com o corpo no ponto a placa fica quieta, e ela pode ir igual',await p.evaluate(()=>!document.body.classList.contains('mexer')&&!!document.querySelector('[data-predio=academia]')));
 const D=require('path').join(__dirname,'../dist/assets/');const f=require('fs').readdirSync(D).filter(x=>x.endsWith('.js')).map(x=>require('fs').readFileSync(D+x,'utf8')).join('');ok('nenhuma palavra que machuca na tela',!/Gordinh|Magrinh|\bobes[ao]|Comi demais\. Pega/.test(f))}
if(ID.includes(parte)){await poe({peso:.9});await entra();const a=await est();const e0=await p.evaluate(()=>parseFloat(document.querySelector('.energia u').style.width));ok('começou',await comeca(parte));
 ok('sem tocar ela espera, sem perder nada',await p.evaluate(async()=>{const n=document.querySelector('.estrelinhas b').textContent;await window.anda(2);return document.querySelector('.estrelinhas b').textContent===n}));
 ok('contou 10',await treina(10,70),await conta());const e=await est();ok('festinha: 4 moedas',e.moedas===a.moedas+4,e.moedas-a.moedas);ok('xp e alegria sobem',e.xp>a.xp&&e.alegria>a.alegria+8);ok('gasta um pouquinho de fome, sede e sono',['fome','sede','sono'].every(m=>e[m]<a[m]&&e[m]>a[m]-20),['fome','sede','sono'].map(m=>(a[m]-e[m]).toFixed(1)).join(' '));
 ok('o corpo fica mais leve aos poucos',e.peso<a.peso-.1&&e.peso>a.peso-.25,(a.peso-e.peso).toFixed(3));ok('a energia subiu',await p.evaluate(()=>parseFloat(document.querySelector('.energia u').style.width))>e0+5);
 // na bicicleta as mãos seguram o guidão; no pesinho, cada peso fica na palma; na esteira os braços balançam soltos
 if(parte!=='esteira'){const d=await p.evaluate(()=>{const t=__capi.academia().agora,q=t.p;if(!t.halter)return[q.folga(0),q.folga(1)];return[0,1].map(i=>{const a=q.palma(i,__capi.capi.raiz.position.clone()),b=t.halter[i].getWorldPosition(a.clone());return a.distanceTo(b)})});ok('mãos no lugar',Math.max(...d)<.12,d.map(x=>x.toFixed(3)).join(' '))}
 // nada tremendo: de um quadro para o outro a cabeça anda pouco
 ok('sem tranco',await p.evaluate(async()=>{const c=__capi.capi,o=c.osso(1);let a=null,m=0;await window.anda(3,()=>{c.raiz.updateMatrixWorld(true);const v=o.getWorldPosition(c.raiz.position.clone());if(a)m=Math.max(m,v.distanceTo(a));a=v;return false});window.__m=m;return m<.12}),await p.evaluate(()=>window.__m.toFixed(3)+' por quadro'));
 await treina(20,70);ok('no mesmo dia não dá moeda de novo',(await est()).moedas===e.moedas);
 await clica('#b-desce');await solta();await seca();await anda(1.2);ok('voltou para o meio',await p.locator('#bandeja .brinq').count()===4&&await p.evaluate(()=>{const r=__capi.capi.raiz;return !__capi.mexe.ocupado&&Math.abs(r.position.x)<.05&&Math.abs(r.rotation.x)<.01&&r.scale.x===1&&__capi.academia().agora===null}))}
if(parte==='corpo'){await poe({peso:1,fome:100,sede:100,sono:100});await entra();await anda(3);const l=[];await comeca('peso');
 // dez estrelinhas valem uma série
 for(let s=1;s<=8;s++){await p.evaluate(()=>{for(let i=0;i<10;i++)__capi.academia().conta()});await anda(1);l.push((await est()).peso)}ok('afina em algumas séries',l[0]<.9&&l[4]<.25,l.map(x=>x.toFixed(2)).join(' '));ok('nunca passa do ponto',l.at(-1)===0&&await p.evaluate(()=>__capi.capi.peso)===0);
 const e=await est();ok('nunca fica com fome ou sede de verdade',e.fome>40&&e.sede>17&&e.sono>40,[e.fome,e.sede,e.sono].map(Math.round).join(' '));await poe({peso:-.6});await p.evaluate(()=>__capi.academia().conta());ok('magrinha não emagrece',(await est()).peso===-.6);ok('com sede baixa o treino não gasta mais',await p.evaluate(()=>{__capi.e.sede=9;__capi.academia().conta();return __capi.e.sede})===9)}
if(parte==='agua'){await poe({sede:40});await entra();ok('o copo chama',await p.evaluate(()=>document.querySelector('#b-agua').classList.contains('quer')));await clica('#b-agua');await anda(7);const e=await est();ok('bebeu',e.sede>80,Math.round(e.sede));ok('livre de novo',!(await p.evaluate(()=>__capi.mexe.ocupado)));await clica('#b-agua');await anda(1);ok('sem sede não bebe',Math.abs((await est()).sede-e.sede)<2)}
if(parte==='sai'){await entra();await comeca('bici');await treina(1,20);ok('a ciclovia corre por baixo',await p.evaluate(()=>__capi.academia().agora.andou)>1);await p.evaluate(()=>__capi.vai('cozinha'));await seca();await anda(1.5);ok('sair pelo menu no meio do treino',await onde()==='cozinha'&&!(await p.evaluate(()=>__capi.mexe.ocupado||document.body.classList.contains('no-treino')))&&await p.evaluate(()=>Math.abs(__capi.capi.raiz.position.x)<.05&&__capi.capi.raiz.scale.x===1));
 await entra();ok('de volta ao galpão',await p.locator('#bandeja .brinq').count()===4);await comeca('esteira');ok('botão voltar desce do aparelho',await p.evaluate(()=>__voltar()));await solta();await anda(1);ok('e fica na academia',await onde()==='academia'&&await p.locator('#bandeja .brinq').count()===4)}
if(parte==='tela'){// projeta na tela os pontos do aparelho e do corpo: nada pode ficar atrás dos botões nem sair pelos lados
 const mede=()=>p.evaluate(()=>{const A=__capi.academia(),{cam,capi}=__capi,t=A.agora;const W=innerWidth,H=innerHeight;cam.updateMatrixWorld();const r=[9e9,9e9,-9e9,-9e9];const v=capi.raiz.position.clone();
  const ve=o=>{if(!o.visible)return;if(o.geometry&&!o.isInstancedMesh&&!o.isPoints){o.updateWorldMatrix(true,false);const n=o.geometry.attributes.position.count,k=Math.max(1,Math.floor(n/700));for(let i=0;i<n;i+=k){o.getVertexPosition?o.getVertexPosition(i,v):v.fromBufferAttribute(o.geometry.attributes.position,i);v.applyMatrix4(o.matrixWorld).project(cam);const x=(v.x+1)/2*W,y=(1-v.y)/2*H;r[0]=Math.min(r[0],x);r[1]=Math.min(r[1],y);r[2]=Math.max(r[2],x);r[3]=Math.max(r[3],y)}}o.children.forEach(ve)};
  capi.raiz.updateMatrixWorld(true);ve(capi.raiz);const ela=r.slice();if(t)ve(t.grupo);else for(const x of Object.values(A.treino))ve(x.grupo);
  const b=[...document.querySelectorAll('#bandeja button')].map(x=>x.getBoundingClientRect());const c=(document.querySelector('.estrelinhas')??document.querySelector('.energia')).getBoundingClientRect();const pe=document.querySelector('#b-impulso, #bandeja .brinq').getBoundingClientRect().top;
  return{r:r.map(Math.round),ela:ela.map(Math.round),pe:Math.round(pe),cima:Math.round(c.bottom),cabe:b.every(q=>q.left>=0&&q.right<=W&&q.bottom<=H&&q.width>=44&&q.height>=44),W}});
 const teste=async nome=>{await p.waitForTimeout(500);const m=await mede();ok(nome,m.cabe&&m.r[3]<=m.pe&&m.ela[1]>=m.cima-2&&m.r[0]>=-1&&m.r[2]<=m.W+1,`desenho ${m.r} | ela ${m.ela} | vão ${m.cima}-${m.pe}`)};
 for(const [idade,x] of [['bebê',60],['adulta',700]]){await p.evaluate(x=>{__capi.e.xp=x},x);await entra();await anda(1);await teste(`${idade} ${w}x${h} parada`);
  for(const id of ID){await comeca(id);await anda(1.4);if(id==='peso'){await clica('#b-impulso');await anda(.7)}await teste(`${idade} ${w}x${h} ${id}`);await clica('#b-desce');await solta();await seca();await anda(1.2)}}}
console.log(parte,ruim?'PROBLEMAS '+ruim:'TUDO OK');await b.close();process.exit(ruim?1:0)})().catch(e=>{console.log(process.argv[2],'QUEBROU',e.message.slice(0,500));process.exit(1)});
