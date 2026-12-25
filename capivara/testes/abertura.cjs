// filme de abertura: abertura.cjs filme|pular|nocelular|denovo  (precisa de `npx vite preview --port 4330`)
const {chromium}=require('playwright');(async()=>{const parte=process.argv[2];let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log(parte,v?'ok ':'FALHOU',n,x)};
// um arquivo que não chega: na primeira falha o jogo tenta de novo sozinho; se nunca chegar, aparece o botão
if(parte==='denovo'){const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [falhas,nome] of [[1,'uma falha'],[99,'falha sempre']]){const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await c.newPage();let n=0;await p.route('**/modelos/folhas.webp',r=>++n<=falhas?r.abort():r.continue());
await p.goto('http://localhost:4330/?teste');const fim=await p.waitForFunction(()=>document.body.classList.contains('pronto')?'pronto':document.body.classList.contains('erro')&&'erro',null,{timeout:150000}).then(h=>h.jsonValue(),()=>'nada');
if(falhas===1)ok(nome+': abriu sozinho',fim==='pronto'&&n===2,`${fim} ${n}`);else{ok(nome+': avisa depois de 3 tentativas',fim==='erro'&&n===3,`${fim} ${n}`);ok('botão para tentar',await p.locator('#abrindo a').isVisible(),(await p.locator('#abrindo a').innerText()));ok('começa a contar do zero',await p.evaluate(()=>sessionStorage.getItem('capivara.denovo'))===null);if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'denovo.png'})}await c.close()}
await b.close();console.log(ruim?`${ruim} FALHAS`:'TUDO OK');process.exit(ruim?1:0)}
const livre=parte==='nocelular';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy='+(livre?'no-user-gesture-required':'document-user-activation-required')]});
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>ok('sem erro',false,e.message));p.on('response',r=>r.status()>=400&&!/favicon/.test(r.url())&&ok('arquivo',false,r.url()));
// o navegador só libera o som depois de um toque; aqui ele é imitado, porque o de teste libera sempre
if(!livre)await p.addInitScript(()=>{const P=AudioContext.prototype,R=P.resume,e=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'state').get,ja=()=>window.tocou===true;addEventListener('pointerdown',()=>{window.tocou=true},true);P.resume=function(){return ja()?R.call(this):new Promise(()=>{})};Object.defineProperty(P,'state',{get(){return ja()?e.call(this):'suspended'}})});
const abre=async()=>{await p.goto('http://localhost:'+(process.env.PORTA||4330)+'/?teste&filme');await p.waitForFunction(()=>document.body.classList.contains('pronto'),null,{timeout:70000});await p.evaluate(()=>__capi.desenha(false))};
const t=()=>p.evaluate(()=>__capi.filme()?.t??-1);const tem=q=>p.locator(q).count();
await abre();
if(!livre){ok('espera o toque para ter som',await p.waitForSelector('#b-comecar',{timeout:4000}).then(()=>true,()=>false));ok('parado até tocar',await t()===0);await p.click('#b-comecar',{force:true})}
await p.waitForFunction(()=>__capi.filme().rodando,null,{timeout:6000});const ini=Date.now();ok('botão de pular',await tem('#b-pular')===1);
if(parte==='pular'){await p.waitForTimeout(2500);await p.click('#b-pular');ok('pulou para o fim',await tem('#b-jogar-ja')===1&&await t()>14.7)}
else{const folga=[];const faladas=[];await p.evaluate(()=>{window.falas=[];const s=__capi.som,d=s.diz.bind(s);s.diz=i=>{falas.push([i,+(__capi.filme()?.t??-1).toFixed(2)]);return d(i)}});
 for(let i=0;i<5;i++){await p.waitForTimeout(2400);folga.push(await p.evaluate(()=>+(__capi.som.relogio()-__capi.filme().t).toFixed(3)))}
 ok('imagem junto com a música',folga.every(x=>Math.abs(x)<.12),folga.join(' '));
 await p.waitForSelector('#b-jogar-ja',{timeout:9000});const s=(Date.now()-ini)/1000;ok('dura uns 15 segundos',s>14&&s<16.5,s.toFixed(1));
 const f=await p.evaluate(()=>falas);ok('as três falas na hora',f.length===3&&f[0][0]==='capi_bomdia'&&f[2][0]==='capi_titulo',JSON.stringify(f));ok('a música segue',await p.evaluate(()=>__capi.som.tocando?.faixa)==='casa');
 await p.waitForTimeout(3500);ok('a turma continua viva',await t()>17)}
await p.click('#b-jogar-ja',{force:true});await p.waitForSelector('.cartao',{timeout:8000});await p.waitForFunction(()=>!document.querySelector('#cortina'),null,{timeout:15000});await p.waitForTimeout(300);
const d=await p.evaluate(()=>({lugar:document.body.dataset.lugar,filme:__capi.filme(),cortina:!!document.querySelector('#cortina'),clarao:document.querySelector('#clarao').style.opacity,visivel:__capi.capi.raiz.visible,fundo:!!__capi.cena.background}));
ok('entra no jogo',d.lugar==='cozinha'&&d.filme===null&&!d.cortina&&d.clarao==='0'&&d.visivel&&d.fundo,JSON.stringify(d));
await abre();await p.waitForTimeout(600);ok('não repete ao trocar de jogador',await tem('#b-jogar-ja')===1&&await tem('#b-comecar')===0&&await tem('#b-pular')===0);
await b.close();console.log(parte,ruim?ruim+' PROBLEMA(S)':'TUDO OK');process.exit(ruim?1:0)})().catch(e=>{console.log(process.argv[2],'PAROU',e.message.slice(0,400));process.exit(1)});
