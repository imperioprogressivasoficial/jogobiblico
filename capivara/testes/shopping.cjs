// passeia no shopping: node testes/shopping.cjs rua|corredor|roupas|beleza|sorvete|loja|casa|sai|tela
const {chromium}=require('playwright');(async()=>{const parte=process.argv[2]||'rua';let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log(parte,v?'ok ':'FALHOU',n,x)};
const [w,h]=(process.env.TELA||'360x640').split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(90000);
p.on('pageerror',e=>ok('sem erro',false,e.message));p.on('response',r=>r.status()>=400&&!/favicon|\/voz\//.test(r.url())&&ok('arquivo',false,r.url()));
await p.addInitScript(x=>{if(localStorage.getItem('capivara.perfis'))return;localStorage.setItem('capivara.perfis','[{"id":"a","jogador":"Ana"}]');localStorage.setItem('capivara.v1.a',JSON.stringify({aprendeu:true,nome:'Pipoca',sexo:'menina',cor:'',moedas:300,xp:x,fome:50,sede:90,banho:90,alegria:50,sono:90,tem:[],usa:{},...JSON.parse(localStorage.getItem('mais')||'{}'),quando:Date.now()}))},+(process.env.XP||400));
await p.goto(`http://localhost:${process.env.PORTA||4330}/?teste`);await p.waitForFunction(()=>document.body.classList.contains('pronto'));
await p.evaluate(()=>{__capi.desenha(false);window.anda=async(s,f)=>{for(let i=0;i<Math.round(s*30);i++){if(f&&f())return true;__capi.passo(1/30);for(let j=0;j<6;j++)await null}return !f}});
const seca=()=>p.waitForFunction(()=>!document.querySelector('#cortina'));const clica=q=>p.evaluate(q=>document.querySelector(q).click(),q);
await clica('#b-jogar-ja');await p.waitForSelector('[data-p]');await seca();await clica('[data-p]');await p.waitForTimeout(300);await seca();
const anda=s=>p.evaluate(s=>window.anda(s),s);const est=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__capi.e)));const onde=()=>p.evaluate(()=>document.body.dataset.lugar);
const vai=async l=>{await p.evaluate(l=>__capi.vai(l),l);await seca();await anda(l==='shopping'?3:1)};const parada=()=>p.evaluate(()=>[__capi.compras().onde,__capi.compras().dentro]);
const rumos=()=>p.evaluate(()=>[...document.querySelectorAll('#corredor.on .rumo:not([hidden])')].map(x=>x.textContent).join('|'));
const arrasta=async d=>{await p.mouse.move(w/2-d/2,h*.42);await p.mouse.down();await p.mouse.move(w/2,h*.42,{steps:2});await p.mouse.move(w/2+d/2,h*.42,{steps:2});await p.mouse.up()};
// entra na loja pelo botão e espera a sala abrir
const entra=async id=>{await clica(`#bandeja [data-loja=${id}]`);for(let i=0;i<14&&(await parada())[1]!==id;i++){await anda(.6);await p.waitForTimeout(120)}await seca();await anda(.4);return(await parada())[1]===id};
const dentro=async(q,nome)=>{await p.waitForTimeout(700);const r=await p.evaluate(q=>[...document.querySelectorAll(q)].filter(x=>x.offsetParent).map(x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}).filter(r=>r[2]>r[0]),q);const fora=r.filter(x=>x[0]<-1||x[1]<-1||x[2]>w+1||x[3]>h+1);ok(nome+' cabem na tela',r.length&&!fora.length,JSON.stringify(fora.map(x=>x.map(Math.round))));return r};

if(parte==='rua'){
 await clica('[data-lugar=vila]');await seca();await anda(.5);await clica('#placas .rumo.esq');await anda(7);await p.waitForTimeout(200);
 ok('bairro do Shopping',await p.evaluate(()=>[...document.querySelectorAll('#placas [data-predio]:not([hidden])')].some(x=>x.textContent==='Shopping')));
 await clica('[data-predio=shopping]');for(let i=0;i<12&&await onde()!=='shopping';i++){await anda(1);await p.waitForTimeout(150)}await seca();ok('entrou no shopping',await onde()==='shopping');
 await anda(3);ok('para na fonte',(await parada())[0]===2);ok('4 lojas nos botões',await p.locator('#bandeja [data-loja]').count()===4);ok('setas com os nomes',await rumos()==='Beleza|Sorvetes',await rumos());
 ok('ela no meio, de frente',await p.evaluate(()=>{const r=__capi.capi.raiz;return Math.abs(r.position.x)<.01&&Math.abs(r.position.z)<.01&&Math.abs(r.rotation.y)<.1}));
 await clica('nav [data-lugar=vila]');await seca();await anda(.5);ok('Passear volta para a rua, no bairro do Shopping',await onde()==='vila'&&await p.evaluate(()=>__capi.rua().bairro)===0)}
if(parte==='corredor'){await vai('shopping');
 await clica('#corredor .rumo.dir');await anda(4);ok('seta leva para Sorvetes',(await parada())[0]===3&&await rumos()==='Fonte|Brinquedos',await rumos());
 await arrasta(-160);await anda(4);ok('arrastar leva para Brinquedos',(await parada())[0]===4,await rumos());ok('na ponta só tem uma seta',await rumos()==='Sorvetes');await arrasta(-160);await anda(1);ok('não passa da ponta',(await parada())[0]===4);
 for(const n of [3,2,1,0]){await arrasta(160);await anda(4)}ok('volta até Roupas',(await parada())[0]===0&&await rumos()==='Beleza',await rumos());
 ok('o salão acompanha',await p.evaluate(()=>Math.abs(__capi.cenarios.shopping.salao.position.x-8.8)<.02));
 await arrasta(160);await anda(.3);await vai('shopping');await clica('#corredor .rumo.dir');await anda(.4);await clica('nav [data-lugar=quarto]');await seca();await anda(1);
 ok('sair no meio da caminhada',await onde()==='quarto'&&!(await p.evaluate(()=>__capi.mexe.ocupado||document.querySelector('#corredor').className||__capi.compras().anda)))}
if(parte==='roupas'){await vai('shopping');
 // toque na vitrine de verdade, no vidro da loja ao lado
 await clica('#corredor .rumo.esq');await anda(4);await clica('#corredor .rumo.esq');await anda(4);await p.mouse.click(w*.16,h*.5);await anda(.2);
 for(let i=0;i<10&&!await p.locator('#janela.on').count();i++){await anda(.5);await p.waitForTimeout(100)}ok('tocar na vitrine abre a loja de roupas',/oup/.test(await p.locator('#janela.on').textContent()));await anda(1);
 ok('ela volta para o corredor',await p.evaluate(()=>Math.abs(__capi.capi.raiz.position.z)<.01&&!__capi.mexe.ocupado));ok('voltar do Android fecha a loja',await p.evaluate(()=>__voltar())&&!await p.locator('#janela.on').count()&&await onde()==='shopping');
 ok('voltar de novo sai para a rua',await p.evaluate(()=>__voltar()));await seca();ok('na rua',await onde()==='vila')}
console.log(parte,ruim?'PROBLEMAS '+ruim:'TUDO OK');await b.close();process.exit(ruim?1:0)})().catch(e=>{console.log(process.argv[2],'QUEBROU',e.message.slice(0,500));process.exit(1)});
