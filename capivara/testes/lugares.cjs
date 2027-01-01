// A criança de verdade: toca nos lugares com o dedo, em qualquer hora, e o lugar tem que abrir. Sem ?teste, com o tempo do relógio.
// uso: PORTA=4330 node testes/lugares.cjs sorte <semente> [segundos] [freio do processador] [celular: android|iphone]
//      PORTA=4330 node testes/lugares.cjs sinal <parado|lento|cai>   o sinal do celular some depois que o jogo abriu
//      PORTA=4330 node testes/lugares.cjs cartao              ela puxou conversa: o toque no lugar passa pelo cartão
//      PORTA=4330 node testes/lugares.cjs cai                 o celular toma de volta o desenho: volta sozinho para o mesmo lugar
const copa=require('./copa.cjs');const {chromium}=require('playwright');const PORTA=process.env.PORTA||4330;
const [,,parte='sorte',semente='1',segundos='45',freio='1',cel='android']=process.argv;
(async()=>{let ruim=0,bom=0;const nome=`${parte} ${semente}`;const ok=(n,v,x='')=>{if(v)bom++;else ruim++;if(!v||process.env.TUDO)console.log(nome,v?'ok ':'FALHOU',n,x)};
let s=(+semente||5)*7919+17;const sorte=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};const um=l=>l[Math.floor(sorte()*l.length)];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({...(cel==='iphone'?{viewport:{width:428,height:745}}:{viewport:{width:360,height:640}}),deviceScaleFactor:1,timezoneId:(h=>`Etc/GMT${h>=0?'+':'-'}${Math.abs(h)}`)(((new Date().getUTCHours()-(parte==='cartao'?13:15)+36)%24)-12),hasTouch:true,isMobile:true,serviceWorkers:'block'});
const p=await c.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>ok('sem erro no programa',false,(e.stack||e.message).slice(0,500)));p.on('console',m=>/error|warning/.test(m.type())&&!/GPU stall|GL Driver|swiftshader|WebGL|Failed to load/i.test(m.text())&&console.log(nome,'aviso:',m.text().slice(0,260)));
const HOJE=await p.evaluate(()=>new Date().toLocaleDateString('pt-BR'));const salvo={aprendeu:true,nome:'Pipoca',sexo:sorte()<.5?'menina':'menino',cor:'',moedas:200,xp:um([0,200,900,4000]),regua:2,idade:um([0,1,2]),fome:um([20,60,95]),sede:90,banho:um([30,90]),alegria:80,sono:85,tem:[],usa:{cabeca:'',corpo:'',rosto:''},recorde:0,som:false,quando:Date.now(),premios:{baus:20,dias:3,dia:HOJE,roda:HOJE}};
await p.addInitScript(s=>{if(localStorage.getItem('capivara.perfis'))return;sessionStorage.setItem('capivara.filme','1');localStorage.setItem('capivara.perfis','[{"id":"a","jogador":"Ana"}]');localStorage.setItem('capivara.v1.a',s)},JSON.stringify(salvo));
await p.goto(`http://localhost:${PORTA}/?forca=0`);await p.waitForFunction(()=>document.body.classList.contains('pronto'),null,{timeout:60000});const clica=async q=>{await p.waitForSelector(q);await p.evaluate(q=>document.querySelector(q).click(),q)};await clica('#b-jogar-ja');await clica('[data-p]');await p.waitForFunction(()=>!document.querySelector('#cortina')&&document.body.dataset.lugar);
if(+freio>1)await (await c.newCDPSession(p)).send('Emulation.setCPUThrottlingRate',{rate:+freio});
const est=()=>p.evaluate(()=>({lugar:document.body.dataset.lugar,cortina:!!document.querySelector('#cortina'),janela:document.querySelector('#janela').className,diz:document.querySelector('#janela').className?document.querySelector('#janela').innerText.slice(0,90):'',corpo:document.body.className}));
// toca de verdade no ponto; devolve o que estava por cima
const dedo=async q=>{const r=await p.evaluate(q=>{const e=document.querySelector(q);if(!e)return null;const r=(e.querySelector('i')??e).getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return{x,y,certo:!!t&&e.contains(t),em:t&&(t.id||t.className||t.tagName)+' '+(t.closest('#janela,#conselho,#cortina')?.innerText??'').slice(0,80).replace(/\n/g,' / ')}},q);if(r)await p.touchscreen.tap(r.x,r.y);return r};
const fecha=async()=>{for(let i=0;i<4;i++){const e=await est();if(!e.janela.includes('on'))return;await p.evaluate(()=>window.__voltar());await p.waitForTimeout(350)}};
if(parte==='sinal'){ // as figuras da passagem não chegam (sinal parado), demoram ou dão erro
 await p.waitForTimeout(500);await c.route(/\.(webp|png|mp3)(\?|$)/,async r=>{if(semente==='parado')return;if(semente==='cai')return r.abort();await new Promise(q=>setTimeout(q,4000));await r.continue().catch(()=>0)});
 await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelector('#conselho [data-c=x], #conselho .texto')?.click());for(const alvo of ['quintal','banho','quarto','vila']){await fecha();await p.evaluate(()=>document.querySelector('#conselho [data-c=x]')?.click());const t0=Date.now();const r=await dedo(`nav [data-lugar=${alvo}]`);let foi=0,mexeu=0,a;while(Date.now()-t0<20000){a=await est();if(!mexeu&&a.cortina&&await p.evaluate(()=>[...document.querySelectorAll('#cortina, #cortina *')].some(x=>x.getAnimations().length)))mexeu=Date.now()-t0;if(a.lugar===alvo&&!a.cortina){foi=Date.now()-t0;break}await p.waitForTimeout(60)}
  ok(`abre ${alvo}`,!!foi,JSON.stringify({toque:r,agora:a}));ok(`${alvo}: a passagem começa logo`,mexeu>0&&mexeu<3500,`começou em ${mexeu}ms, abriu em ${foi}ms`);if(!foi)break}
 console.log(nome,ruim?`PROBLEMAS ${ruim}`:'TUDO OK',bom);await b.close();process.exit(ruim?1:0)}
const espera=async(l,ms=20000)=>{const t0=Date.now();let a;while(Date.now()-t0<ms){a=await est().catch(()=>null);if(a&&a.lugar===l&&!a.cortina)return Date.now()-t0;await p.waitForTimeout(80)}return 0};
const foto=async n=>{if(process.env.FOTO)await p.screenshot({path:`${process.env.FOTO}/lugares-${n}.png`})};
if(parte==='cartao'){
 const veio=await p.waitForSelector('#conselho',{timeout:50000}).then(()=>true,()=>false);await p.waitForTimeout(700);ok('ela puxou conversa',veio);await foto('cartao');
 const m=await p.evaluate(()=>{const c=document.querySelector('#conselho .papo').getBoundingClientRect(),i=[...document.querySelectorAll('nav i')].map(x=>x.getBoundingClientRect());return{fim:c.bottom,topo:c.top,barra:Math.min(...i.map(r=>r.top))}});ok('o cartão não tapa os botões dos lugares',m.fim<=m.barra&&m.topo>=0,JSON.stringify(m));
 await dedo('nav [data-lugar=quintal]');const t=await espera('quintal');ok('o quintal abre com o cartão na tela',!!t,`${t}ms`);ok('o cartão saiu',await p.evaluate(()=>!document.querySelector('#conselho')&&!document.body.classList.contains('conversando')));
 await p.waitForTimeout(600);await dedo('nav [data-lugar=banho]');ok('e dali vai para o banho',!!await espera('banho'));
 console.log(nome,ruim?`PROBLEMAS ${ruim}`:'TUDO OK',bom);await b.close();process.exit(ruim?1:0)}
if(parte==='cai'){
 const derruba=()=>p.evaluate(()=>{const t=document.querySelector('#tela'),g=t.getContext('webgl2');g.getExtension('WEBGL_lose_context').loseContext()});
 const volta=async(l)=>{await p.waitForFunction(()=>document.body.classList.contains('pronto'),null,{timeout:45000}).catch(()=>0);return espera(l,45000)};
 for(let i=0;i<20&&!(await est()).lugar;i++)await p.waitForTimeout(100);
 await p.evaluate(()=>{const f=document.querySelector('nav [data-lugar=quintal]');f.click()});await p.waitForTimeout(700);await p.evaluate(()=>{window.velha=1});await derruba();await p.waitForFunction(()=>!window.velha,null,{timeout:20000});
 const t=await volta('quintal');ok('caiu indo para o quintal: volta no quintal, sem passar pelo começo',!!t,JSON.stringify(await est()));ok('com o mesmo jogador',await p.evaluate(()=>!document.querySelector('#b-jogar-ja')&&!document.querySelector('[data-p]')&&document.querySelectorAll('#bandeja button').length>0));await foto('voltou');
 await p.evaluate(()=>{sessionStorage.setItem('capivara.voltou','3')});await derruba();await p.waitForTimeout(900);ok('caiu muitas vezes: aparece o botão de tentar',await p.isVisible('#b-tenta'));await foto('tentar');
 await p.evaluate(()=>{window.velha=1;document.querySelector('#b-tenta').click()});await p.waitForFunction(()=>!window.velha,null,{timeout:20000});ok('e o botão traz de volta',!!await volta('quintal'));
 console.log(nome,ruim?`PROBLEMAS ${ruim}`:'TUDO OK',bom);await b.close();process.exit(ruim?1:0)}
const fim=Date.now()+ +segundos*1000;let n=0;const tempos={};
while(Date.now()<fim){const e=await est();if(e.cortina){await p.waitForTimeout(100);continue}
 if(e.janela.includes('on')){await fecha();continue}
 // uma traquinagem antes de trocar de lugar
 const t=um(['nada','nada','ela','gira','item','item','dois']);let feito=t;
 if(t==='ela')await p.touchscreen.tap(180+sorte()*20,320);
 if(t==='gira')await p.evaluate(async()=>{const t=document.querySelector('#tela'),f=(n,x)=>t.dispatchEvent(new PointerEvent(n,{bubbles:true,pointerId:5,pointerType:'touch',isPrimary:true,clientX:x,clientY:330}));f('pointerdown',90);for(let x=110;x<300;x+=30){f('pointermove',x);await new Promise(r=>setTimeout(r,14))}f('pointerup',300)});
 if(t==='item'){await copa(p);const l=await p.evaluate(()=>[...document.querySelectorAll('#bandeja button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.left>=0&&r.right<=innerWidth}).map(b=>b.id?'#'+b.id:b.dataset.comida?`[data-comida=${b.dataset.comida}]`:b.dataset.ferramenta?`[data-ferramenta=${b.dataset.ferramenta}]`:'').filter(Boolean));if(l.length){feito=um(l);await dedo(feito)}}
 await p.waitForTimeout(um([0,60,250,900,2200]));
 let a=await est();if(a.janela.includes('on')||a.cortina)continue;
 const alvo=um(['cozinha','banho','quarto','quintal','quintal','vila'].filter(l=>l!==a.lugar));
 if(!await p.isVisible(`nav [data-lugar=${alvo}]`)){ // numa brincadeira sem a barra: volta
  await p.evaluate(()=>window.__voltar());await p.waitForTimeout(400);continue}
 const t0=Date.now();const r=await dedo(`nav [data-lugar=${alvo}]`);if(t==='dois'){await p.waitForTimeout(um([20,120,400]));await dedo(`nav [data-lugar=${alvo}]`)}
 let foi=false,abriu=0;while(Date.now()-t0<20000){a=await est();if(a.lugar===alvo&&!a.cortina){foi=true;abriu=Date.now()-t0;break}await p.waitForTimeout(80)}
 if(!foi&&a.janela.includes('on')){console.log(nome,'uma janela abriu na frente:',a.diz);continue} // presente, prêmio: ela tem o próprio botão
 n++;(tempos[alvo]??=[]).push(abriu);
 ok(`abre ${alvo}`,foi,JSON.stringify({de:e.lugar,feito,toque:r,agora:a}));
 if(foi){const s=await p.evaluate(()=>{const c=document.querySelector('#bandeja');return c.children.length});ok(`${alvo} tem botões`,s>0)}
}
console.log(nome,`${n} trocas de lugar;`,Object.entries(tempos).map(([k,v])=>`${k} ${Math.round(v.reduce((a,b)=>a+b,0)/v.length)}ms (pior ${Math.max(...v)})`).join(', '));
console.log(nome,ruim?`PROBLEMAS ${ruim}`:'TUDO OK',bom);await b.close();process.exit(ruim?1:0)})().catch(e=>{console.log(parte,semente,'QUEBROU',e.message.slice(0,400));process.exit(1)});
