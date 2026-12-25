// tira do próprio jogo as fotos da página de vendas. uso: PORTA=4338 node pagina/fotos.cjs [nome,nome]
const {abre}=require(process.env.BASE||'/tmp/claude-0/s/599025624179/scratchpad/abre/base.cjs');
const so=(process.argv[2]||'').split(',').filter(Boolean),D=Date.now();
const bichos=[['cachorrinho','Caramelo'],['gatinho','Mingau']].map(([tipo,nome])=>({tipo,nome,fome:90,banho:90,carinho:90,sono:90,xp:20}));
const E={xp:2600,idade:1,moedas:340,fome:88,sede:84,banho:92,alegria:95,sono:80,mascote:{lista:bichos,com:0,junto:bichos.map(b=>b.tipo),visto:D}};
const ir=(l,s=2)=>async(p,anda)=>{await p.evaluate(l=>__capi.vai(l),l);await p.waitForFunction(()=>!document.querySelector('#cortina'));await anda(s)};
const quieto=p=>p.addStyleTag({content:'#fala{display:none!important}'});
const C={
 capa:{w:1600,h:900,dpr:1.25,limpa:1,f:ir('quintal',4)}, capaalta:{w:560,h:900,dpr:2,limpa:1,f:ir('quintal',4)},
 cozinha:{f:async(p,a)=>{await ir('cozinha',1.5)(p,a);await p.evaluate(()=>{__capi.e.fome=40;__capi.comeJa('laranja')});await a(1.5)}},
 banho:{f:async(p,a)=>{await ir('banho',1.5)(p,a)}}, rua:{f:ir('vila',2)},
 roupas:{f:async(p,a)=>{await ir('vila',1.5)(p,a);await p.evaluate(()=>document.querySelector('#placas .rumo.esq').click());await a(6)}},
 loja:{f:async(p,a)=>{await ir('shopping',1)(p,a);await p.evaluate(()=>document.querySelector('#b-loja').click());await a(2);await p.waitForTimeout(6000);await a(.5)}},
 escola:{f:ir('escola',2)}, igreja:{f:ir('igreja',2)}, parque:{f:ir('parque',3)}, praia:{f:ir('praia',3)}, quarto:{f:ir('quarto',2)},
};
(async()=>{for(const [n,c] of Object.entries(C)){if(so.length&&!so.includes(n))continue;try{
 const {b,p,anda,foto}=await abre({w:c.w||428,h:c.h||860,dpr:c.dpr||2,url:'?teste&festa=nenhuma&clima=sol&hora=11&forca=2',estado:E});
 await quieto(p);if(c.limpa)await p.addStyleTag({content:'#ui{opacity:0!important}'});await c.f(p,anda);await foto('pagina/'+n);console.log('foto',n);await b.close()}catch(e){console.log('FALHA',n,e.message.slice(0,120))}}process.exit(0)})();
