// Fotos das lojas, tiradas do próprio jogo.
// uso: node ferramentas/fotos_loja.cjs <largura> <altura> <escala> <pasta> <começo do nome> <png|jpeg> [cenas]   (PORTA=4391, com o vite preview ligado)
//   Android 360 720 3 loja tela- png | iPhone 440 956 3 loja/apple iphone- jpeg | iPad 688 917.34 3 loja/apple ipad- jpeg (o app do iPad mostra tudo 1,5 vez maior: 1032 x 1376 vira 688 x 917); sai com 2751 de altura: esticar para 2064 x 2752, a medida exata da Apple
const {chromium}=require('playwright');const [,,w,h,escala,pasta,pre,tipo,quais]=process.argv;const W=+w,H=+h;
const CENAS=(quais||'capa,comida,cidade,materias,aula,parque,corrida,roupas').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:W,height:Math.ceil(H)},deviceScaleFactor:+escala,hasTouch:true});p.setDefaultTimeout(120000);p.on('pageerror',e=>console.log('ERRO',e.message));
await p.addInitScript(()=>{Date.prototype.getHours=()=>10;if(localStorage.getItem('capivara.perfis'))return;localStorage.setItem('capivara.perfis','[{"id":"a","jogador":"Ana"}]');
 const bicho=(tipo,nome)=>({tipo,nome,fome:90,banho:90,carinho:90,sono:90,xp:12});
 localStorage.setItem('capivara.v1.a',JSON.stringify({aprendeu:true,idade:1,nome:'Pipoca',sexo:'menina',xp:900,regua:2,mama:2,fome:86,sede:78,banho:92,alegria:95,sono:74,moedas:347,som:false,rel:{d:1,t:0,foi:true,viu:['escola']},mascote:{lista:[bicho('cachorrinho','Bolota'),bicho('gatinho','Mel')],com:0,visto:Date.now(),junto:['cachorrinho','gatinho']},quando:Date.now()}))});
await p.goto(`http://localhost:${process.env.PORTA||4391}/?teste&festa=nenhuma`);await p.waitForFunction(()=>document.body.classList.contains('pronto')&&document.querySelector('#b-jogar-ja'),null,{timeout:300000});
await p.evaluate(()=>{__capi.desenha(false);__capi.rend.setPixelRatio(devicePixelRatio)});
const anda=s=>p.evaluate(async s=>{for(let i=0;i<s*30;i++){__capi.passo(1/30);await 0;await 0;await 0}},s);
const clica=q=>p.evaluate(q=>{const x=document.querySelector(q);if(!x)throw Error('não achei '+q);x.click()},q);
const livre=()=>p.waitForFunction(()=>!document.querySelector('#cortina'));
// fecha as falas e avisos que ficaram na tela
const seca=async()=>{await p.waitForTimeout(400);await livre();await p.evaluate(()=>{document.querySelector('#fala')?.classList.remove('on')});await anda(.3)};
const vai=async l=>{await p.evaluate(l=>{__capi.vai(l)},l);await p.waitForTimeout(300);await seca();await anda(3);await p.evaluate(()=>{document.querySelector('#fala')?.classList.remove('on')})};
const sai=async()=>{await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.matches('.fechar')||/Parar|Sair|Voltar|Fechar/.test(b.getAttribute('aria-label')||b.innerText)))[0];b?.click()});await anda(1);await seca()};
// a imagem 3D é tirada uma vez só, no tamanho cheio, e a tela é fotografada por cima
const tira=async n=>{await p.evaluate(async()=>{const s=document.querySelector('#f-parado')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'f-parado'}));s.textContent='*{transition:none!important}#mao,#aviso{visibility:hidden!important}';await Promise.all([...document.images].filter(i=>i.offsetParent&&!i.complete).map(i=>i.decode().catch(()=>0)));await document.fonts.ready});await p.waitForTimeout(500);
 await p.evaluate(()=>{const k=__capi;k.rend.shadowMap.needsUpdate=true;k.rend.render(k.cena,k.filme()?.cam??k.cam);const u=k.rend.domElement.toDataURL('image/jpeg',.95);let i=document.querySelector('#f-foto');if(!i){i=new Image();i.id='f-foto';i.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0';document.body.prepend(i)}i.src=u;i.style.display='';k.rend.domElement.style.opacity=0;return i.decode()});
 await p.screenshot({clip:{x:0,y:0,width:W,height:H},path:`${pasta}/${pre}${n}.${tipo==='jpeg'?'jpg':'png'}`,type:tipo,...(tipo==='jpeg'?{quality:90}:{})});await p.evaluate(()=>{document.querySelector('#f-foto').style.display='none';__capi.rend.domElement.style.opacity='';document.querySelector('#f-parado')?.remove()})};
const faz={
 capa:async()=>{await anda(1)},
 comida:async()=>{await vai('cozinha');await anda(2);await p.evaluate(()=>{__capi.comeJa('laranja')});await anda(.8)},
 cidade:async()=>{await vai('vila');await anda(3)},
 materias:async()=>{await p.evaluate(async()=>{const A=__capi.aulas,q=[9,7,6,8,4,5,6,3,7];let i=0;for(const d of A.DISCIPLINAS)(await A.trilhaDe(d.id)).slice(0,q[i++]).forEach((a,k)=>{__capi.e.aulas[a.id]=k%4===3?2:3})});await vai('escola');await clica('#b-aulas');await p.waitForSelector('.disciplinas');await p.waitForTimeout(1200);return sai},
 aula:async()=>{await vai('escola');for(let i=0;i<30;i++){await p.evaluate(()=>{__capi.licao('ingles.fazenda')});await p.waitForSelector('.aula .pede');await p.waitForTimeout(700);if(await p.evaluate(()=>document.querySelectorAll('.aula .opcoes img').length>2))break}return sai},
 parque:async()=>{await vai('parque');await p.evaluate(()=>[...document.querySelectorAll('#bandeja button')].find(b=>/Balanço/.test(b.innerText)).click());await anda(1);await seca();await anda(4);return sai},
 corrida:async()=>{await vai('quintal');await clica('#b-jogar');await p.waitForSelector('[data-jogo=kart]');await clica('[data-jogo=kart]');await p.waitForSelector('#b-ja');await clica('#b-ja');await p.waitForFunction(()=>__capi.jogo());await p.waitForTimeout(500);await livre();await anda(9);return async()=>{await clica('#b-sair').catch(()=>0);await anda(1);await sai()}},
 roupas:async()=>{await vai('cozinha');await clica('#b-loja');await anda(1);for(let i=0;i<150;i++){await anda(.2);if(await p.evaluate(()=>{const f=[...document.querySelectorAll('.lojinha .vitrine button > img')].slice(0,9);return f.length>8&&f.every(i=>i.naturalWidth>0)}))break;await p.waitForTimeout(300)}await p.evaluate(()=>document.querySelectorAll('.lojinha .vitrine button')[2].click());await anda(1.5);return sai},
 historia:async()=>{await vai('igreja');await p.evaluate(()=>{__capi.historia().comeca('noe')});await p.waitForFunction(()=>__capi.historia().teatro);await seca();await anda(7);return sai},
 praia:async()=>{await vai('praia')},
};
let n=0;for(const c of CENAS){n++;if(process.env.SO&&!process.env.SO.split(',').includes(c)&&c!=='capa')continue;try{const depois=await faz[c]();if(!process.env.SO||process.env.SO.split(',').includes(c))await tira(n);console.log('foto',n,c);if(c==='capa'){await clica('#b-jogar-ja');await p.waitForSelector('[data-p]');await clica('[data-p]');await p.waitForFunction(()=>!document.querySelector('#cortina')&&!document.querySelector('#janela.on')&&!document.body.classList.contains('comecando'));await seca();await anda(1)}else await depois?.()}catch(e){console.log('FALHOU',c,e.message.slice(0,300))}}
await b.close();console.log('FOTOS FIM')})().catch(e=>{console.log('QUEBROU',e.message);process.exit(1)});
