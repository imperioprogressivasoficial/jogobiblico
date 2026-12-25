"""Corta e nivela os efeitos (gravações CC0 do Freesound) em public/som/fx.
Uso: python efeitos.py pasta_dos_mp3 [nomes]   (cada mp3 tem o número da gravação no Freesound)
     python efeitos.py --creditos              (a lista que vai em public/creditos.html)"""
import subprocess,sys,os,html
import numpy as np
AQUI=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(AQUI,'..','public','som','fx')
TAXA=44100
ALVO,CLARO,TETO=-25,-27,-13   # em dB: trecho mais forte (50 ms), o mesmo medido como o ouvido ouve (agudo incomoda mais) e pico
AMBIENTE=-34                  # som de fundo dos lugares, em LUFS; o jogo ainda abaixa mais 6 dB
# nome: (número no Freesound, começo, duração, afinação, volume em dB[, acertos: grave e agudo cortados em Hz, entra e sai em segundos])
F={
# comendo
'croc1':(822335,.24,.75,1.06,0),'croc2':(718593,.08,.8,1.05,0),'croc3':(370368,.15,.95,1.08,0),
'folha1':(412531,.28,.55,1,0),'folha2':(682095,0,.6,1.1,0),
'mole1':(700417,.55,.6,1.1,0),'mole2':(842099,.6,.95,1.1,0),'suco':(483932,0,.9,1.05,0),
'chupa':(583716,0,.5,1.12,0),'lambe':(573583,0,.4,1.05,0),'engole':(712054,.78,.6,1.12,0),
'arroto':(332913,.12,.85,1.5,-2),'ronca':(618147,.6,1.7,1.45,-2),
# banho, quintal e passagens
'agua1':(333351,0,.74,1,0),'agua2':(143257,0,2.2,1,0),'agua3':(333347,1.7,1.4,1,-3),'esponja':(154369,1.6,1.5,1.15,-5),'bolhas':(389626,.1,1.7,1.1,-3),'bolha':(842185,0,.8,1.1,0),
'mato1':(178615,0,1.1,1,0),'mato2':(540278,0,1.25,1,0),'cesta':(209012,0,.45,1.05,0),'estrelas':(789596,0,1.05,1,-4),'desce':(879801,0,2,1,-4),
# botões, janelas e notinhas (kal, caixinha e gloc saem afinados em dó)
'pop1':(221091,0,.14,1,-2),'pop2':(348022,0,.19,.8,-2),'pop3':(166325,.2,.3,1,-2),'tique':(268108,0,.16,.9,-5),'chave':(348224,.02,.1,.8,-3),
'swish':(878248,0,.21,.7,-4),'vupt':(389590,.02,.3,.95,-3),'vupt2':(60013,0,.45,1.25,-3),'vupt3':(352719,.02,.4,1.15,-3,dict(grave=320)),'papel':(457767,0,.42,1,-2),'toc':(218460,0,.26,.9,-2),
'kal':(536550,0,1.5,1,0),'caixinha':(218459,0,1.7,.7042,0),'gloc':(352493,0,1.5,1.1235,-2),'carrilhao':(419594,0,3.2,1,-5),
'moedas':(17502,.27,.95,1,-3),'registra':(878619,0,1.2,1,-2),'leitor':(202530,.07,.2,.8,-5),'carrinho':(232515,.5,1.4,.9,-6),
# roupas, cores e obra
'pano1':(493505,.08,.6,1,-2),'pano2':(51144,.06,.36,1,-2),'pincel':(409608,.05,.5,1,-3),'giz':(822704,.2,.38,.85,-5),
# ela
'cuic1':(435748,.06,.4,.82,-3),'cuic2':(435748,.42,.4,.82,-3),'cuic3':(435748,.78,.42,.82,-3),'oi':(849980,.72,.42,1.05,-4),
'rom1':(583077,.12,1.0,1,-3),'rom2':(583077,2.2,1.3,1,-3),'boceja':(490164,0,1.77,.95,-2),'coca':(464303,.05,1.5,.9,-6),
'palma1':(218214,.06,.17,1.1,-1),'palma2':(218214,.21,.2,1.1,-1),'palma3':(208875,0,.2,.9,-2,dict(agudo=4200)),'maraca':(385843,0,.14,1,-6),
'pouso':(872227,.09,.28,1.1,-1),'boing':(540790,0,.9,.95,-3),'plof':(209010,.06,.45,1,-3),'mosca':(352075,.28,.9,1,-8),
# passos: madeira, azulejo e grama
'pmad1':(732813,.1,.24,1.3,-4),'pmad2':(732813,.86,.24,1.3,-4),'pmad3':(732813,1.74,.24,1.3,-4),
'pazu1':(834027,0,.26,1.25,-5),'pazu2':(834027,.89,.26,1.25,-5),'pazu3':(834027,1.77,.26,1.25,-5),
'pgra1':(396016,0,.3,.9,-10),'pgra2':(396013,.05,.3,.9,-10),
# areia molhada e calçada
'pare1':(384082,2.2,.3,1.05,-7),'pare2':(384082,2.78,.3,1.05,-7),'pare3':(384082,3.35,.3,1.05,-7),
'prua1':(272380,2.12,.2,1.35,-6),'prua2':(272380,2.65,.2,1.35,-6),'prua3':(272380,3.16,.2,1.35,-6),
# praia: ondinha que quebra e gaivotas longe
'onda1':(459813,37.4,2.7,1.1,-3,dict(grave=180,agudo=6000,entra=.5,sai=1.5)),'onda2':(852826,8.9,2.7,1,-3,dict(grave=180,agudo=6000,entra=.5,sai=1.5)),
'gaivota1':(798340,3.38,.36,1,-7,dict(grave=950)),'gaivota2':(798340,5.5,.52,1.04,-7,dict(grave=950)),'gaivota3':(798340,7.92,.32,1,-7,dict(grave=950)),
# academia, parquinho, ateliê e dentes
'halter1':(655899,.6,.75,1,-6),'halter2':(418551,.92,.8,1,-4),'range1':(387896,.8,.6,.45,-9),'range2':(387896,2.15,.6,.45,-9),
'tesoura1':(178669,.77,.2,.85,-4,dict(grave=900)),'tesoura2':(178669,1.2,.2,.85,-4,dict(grave=900)),'tesoura3':(178669,1.0,.2,.85,-4,dict(grave=900)),
'escova1':(25913,.5,.24,1,-6,dict(entra=.04,sai=.1)),'escova2':(25913,1.1,.24,1,-6,dict(entra=.04,sai=.1)),
# amigos
'ovelha':(847401,.2,1.0,1.05,-3),'coelho':(875087,.07,.72,1.5,-4),'leao':(415107,.14,.7,.88,-3),'jumento':(839974,.03,.8,1.08,-3),
'passaro1':(233255,.05,.26,.85,-6),'passaro2':(233254,.18,.78,1,-6),'passaro3':(170819,.08,.48,1.2,-6),
# rua
'carro':(401558,0,2.4,1.1,-3),'moto':(321073,.08,1.7,1.05,-5),'motofim':(321074,1.2,1.15,1.05,-5),'buzina':(188039,.05,.6,1,-4),'sineta':(188032,.02,.75,.55,-4),
'portacarro':(778421,0,.36,1.1,-2),'porta':(321086,.08,.8,1.05,-2),'portaigreja':(264058,.08,1.2,.9,-2),'loja':(879804,0,1.5,1,-4),'recreio':(648960,0,1.4,.5,-5),
}
# sons que se repetem sem emenda. nome: (segundos, volume em dB, [(número, começo, afinação, volume da camada, grave cortado em Hz, agudo cortado em Hz)])
L={
'chuveiro':(3,-7,[(371818,.2,1,0,140,9000)]),
'motor':(3,-9,[(522218,1,1.15,0,140,3500)]),'lambreta':(2,-10,[(747916,1,1,0,140,3500)]),'turbo':(2,-9,[(413658,1,1,0,140,3000)]),'corrente':(2,-13,[(274481,0,.5,0,300,6000)]),
'esteira':(3,-10,[(651214,8.5,1,0,160,5000)]),'costura':(2,-6,[(119790,3,1,0,200,6000)]),'chuva':(6,-7,[(167034,12,1,0,200,7000)]),
'amb_praia':(16,None,[(459813,9,1,0,160,5000)]),
'amb_parque':(14,None,[(274175,10,1,0,300,6000),(469613,20,1,-9,400,4000)]),
'amb_academia':(12,None,[(204490,2,1,0,200,3500)]),
'amb_atelie':(12,None,[(205165,10,1,0,140,2500),(408741,.55,.9,-5,300,3000),(451301,6,.9,-14,1500,6000)]),
'amb_cozinha':(12,None,[(473723,4,1,0,140,5000),(408741,.55,.9,-7,300,3000)]),
'amb_banho':(12,None,[(205165,6,1,0,140,3000),(513955,1,.95,-4,500,6000)]),
'amb_quarto':(12,None,[(637083,8,.8,0,500,5000),(205165,3,1,-4,140,1500)]),
'amb_quintal':(14,None,[(402794,8,1,0,200,4500),(798842,5,.95,-3,900,5000)]),
'amb_vila':(14,None,[(135074,20,1,0,140,5000),(451301,2,.9,-13,1500,6000)]),
'amb_igreja':(12,None,[(483127,30,1,0,140,3000)]),
'amb_escola':(14,None,[(84359,2,1,0,200,4500)]),
'amb_mercado':(14,None,[(237331,10,1,0,140,3500)]),
}
# de onde veio cada gravação: todas CC0, conferidas na página https://freesound.org/s/NÚMERO/
FONTES={
822335:('apple crunch eat sound','kirikkola'),718593:('Crispy bite','JoMungus'),370368:('Eating Apple','devilqube'),412531:('Lettuce','d.n.audio.uk'),682095:('Bite 2.wav','HenKonen'),700417:('Biting Food','FaKexxChaos'),
842099:('Eating a Wet Food','Benthran'),483932:('Crushing a Lemon 1_5','Joao_Janz'),583716:('Slurping A Drink','DexD73'),573583:('Cartoon Slurp','Breviceps'),712054:('Swallow Delicious Food','lotcsystems'),
332913:('burp.wav','LatiNeedsGoodSounds'),618147:('Tummy Rumble.wav','AddictPunk'),333351:('Splash bathroom','cabled_mess'),143257:('singleSplash.wav','Zabuhailo'),333347:('Splashing water bathroom','cabled_mess'),
154369:('toilet scrub.wav','semccab'),389626:('Bubbles_Short_1.wav','SilentStrikeZ'),842185:('Bubble Burst Free','AardsReal'),178615:('The Rustle of a Bush','Montacue'),540278:('tree shake.wav','zepurple'),
209012:('Fruit Impact 1','OwlStorm'),789596:('Chimes 1 - Short','13712885766'),879801:('Celesta Chime Descending','Qvantor'),221091:('cartoon pop or drip','AlaskaRobotics'),
348022:('Water Drop 01','LilMati'),166325:('Water_drop_9.wav','deleted_user_2104797'),268108:('Button Tick','NenadSimic'),348224:('Switch Light 06.wav','tbrook'),878248:('UI Hover Micro Swish','Qvantor'),
389590:('Swing Woosh','Jofae'),457767:('turnPage.mp3','partheeban'),218460:('Wood block hit','thomasjaunism'),536550:('Kalimba C2','dvdfu'),218459:('Music box note','thomasjaunism'),352493:('gockenspiel_A.aif','joseph.larralde'),
419594:('Mystical Wind Chimes Transition FX','djlprojects'),17502:('Coin dropping.wav','Jace'),878619:('Purchase Ka-Ching','Qvantor'),202530:('scanner beep.wav','kalisemorrison'),232515:('shopping cart.wav','ArnyDnD'),
493505:('Clothes Rustling Movement 13_22','Joao_Janz'),51144:('Flutter Short.wav','RutgerMuller'),409608:('Pincel en lienzo','Pipe98x'),822704:('drawing with chalk 01','_sinny_'),435748:('Guineapig','RICHERlandTV'),
849980:('capybara','Капыбара_12345'),583077:('Purring Guinea Pig','Breviceps'),490164:('fangsie yawn.wav','jinxycat49'),464303:('ScratchHead.wav','eyesonlegs'),218214:('glovedhandsclapping2.wav','Reitanna'),
385843:('shake5.aiff','cernoel'),872227:('Soft Impact - Pillow Hit','KoimeMatsuchiya'),540790:('Boing 2','magnuswaker'),209010:('Ker-plonk','OwlStorm'),
352075:('House Fly, Take Of, Fly By','Kinoton'),732813:('Generic Soft Wood/Floor Hits','SirBagel'),834027:('Footsteps On Tile','IENBA'),396016:('Rustling Grass 4.wav','morganpurkis'),396013:('Rustling Grass 2.wav','morganpurkis'),
847401:('Sheep - Lamb Bleat, Take 3','TheKingOfGeeks360'),875087:('Small Mammals - Rabbit; Low Rumbles, some Grassy Movements, Close Perspective','TheKingOfGeeks360'),415107:('catwhirr.wav','steffcaffrey'),
839974:('Donkey (goofy)- Sm57','Sadiquecat'),233255:('Single Bird Chirp','alegemaate'),233254:('Single Bird Chirp 2','alegemaate'),170819:('bird 3 f.mp3','esperar'),401558:('SFX_Car_Engine_Outside_Start.wav','GiocoSound'),
321073:('Bubble Engine Starting','elliotlp'),321074:('Bubbly Engine Stopping','elliotlp'),188039:('Bicycle Horn','AntumDeluge'),188032:('Rotating Bicycle Bell','AntumDeluge'),778421:('Car_Door_Closing_Dull_04','BlondPanda'),
321086:('Open Door #1','BenjaminNelan'),264058:('Big Door Open & Close','Paul368'),879804:('Shop Door Chime','Qvantor'),648960:('Handheld Bell','IENBA'),371818:('H3_shower.mp3','Iamgiorgio'),
522218:('Vehicle_Car_Peugeot_308_Idle_Exterior_Loop_Mono_01.wav','Nox_Sound'),747916:('Scooter engine loop','Dmitry_mansurev64'),413658:('Racing Car','alegemaate'),274481:('bike-wheel-free-looped.flac','yurkobb'),
473723:('Kitchen Ambience During Daytime .wav','Joao_Janz'),408741:('Alarm clock ticking.wav','straget'),205165:('KITCHEN_AMBIENCE_ROOMTONE_01.wav','justingregoire'),513955:('dripping tapwater','STERREDEVRESSE'),
637083:('Ambiance_Nature_Night_Cricket_Calm_Loop_Stereo.wav','Nox_Sound'),402794:('breeze tree.wav','Lisework'),798842:('Morning Birds in a Quiet Urban Garden','WhisperingEarth'),
135074:('Residential Street Ambience Quiet Birds.wav','mzui'),451301:('Sparrows in shrubs around 10am in the morning.mp3','bunting'),483127:('Gap Cathedral France','Astounded'),84359:('children distant.wav','cognito perceptu'),
237331:('Supermarket','Soundkrampf'),
60013:('Whoosh', 'qubodup'),352719:('Woosh (stick swung in the air)', 'Dalesome'),208875:('Hand Clap', 'adammusic18'),384082:('Foot_Step_grit_Sand.wav', 'savataivanov'),272380:('Footsteps On Sidewalk.wav', 'danhelbling'),459813:('Waves on a sand bar', 'plantmonkey'),852826:('Gentle Ocean Waves Loop', 'kkenny101'),
798340:('Seagull', 'AlienXXX'),655899:('Dumbbell OWI .wav', 'Jarryd28'),418551:('Laying of weights.WAV', '14FPanskaBubik_Lukas'),387896:('sfx_swing_hojdacka.wav', 'bajko'),178669:('scissor snips.wav', 'Hanbaal'),25913:('toothbrush.wav', 'beymer'),651214:('Treadmill start and run', 'RCSound99'),
119790:('Sewing Machine.wav', 'lmbubec'),167034:('Light Rain', 'soundrecorder7'),274175:('Park ambience - mostly birds', 'Mafon2'),469613:('Kids Playing', 'brunoboselli'),204490:('TREADMILL_GYM-AMB.wav', 'gthall'),
}

def le(i,corte):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{PASTA}/{i}.mp3','-af',corte,'-f','f32le','-ac','1','-ar',str(TAXA),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).astype(np.float64)
db=lambda x:20*np.log10(max(x,1e-9))
def forca(x):
    """Média do trecho mais forte, em janelas de 50 ms"""
    j=min(TAXA//20,len(x)); s=np.cumsum(np.concatenate([[0],x*x])); return db(np.sqrt(((s[j:]-s[:-j])/j).max()))
def ouvido(x):
    """O mesmo som com o peso que o ouvido dá a cada altura (curva A)"""
    f=np.fft.rfftfreq(len(x),1/TAXA)**2; a=12194**2*f*f/((f+20.6**2)*np.sqrt((f+107.7**2)*(f+737.9**2))*(f+12194**2))*1.2589
    return np.fft.irfft(np.fft.rfft(x)*a,len(x))
def grava(n,x,extra=(),taxa='64k'):
    # '32k' é para o que não passa de 7 kHz: metade da taxa de amostras, metade do peso
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(TAXA),'-ac','1','-i','-',*extra,*(('-ar','22050') if taxa=='32k' else ()),'-map_metadata','-1','-b:a',taxa,f'{R}/{n}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
def lufs(x):
    e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(TAXA),'-ac','1','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    return float(e.rsplit('I:',1)[1].split('LUFS')[0])

def efeito(n):
    i,a,d,p,v,*k=F[n]; k=dict(grave=140,agudo=9000,entra=.004,sai=.12)|(k[0] if k else {}); g=f'highpass=f={k["grave"]}'
    x=le(i,f'atrim={a}:{a+d},asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,aresample={TAXA},{g},{g if k["grave"]>140 else "anull"},lowpass=f={k["agudo"]},asetrate={int(TAXA*p)},aresample={TAXA}')
    # começa no som, sem silêncio na frente
    j=220; e=np.array([np.sqrt(np.mean(x[k:k+j]**2)) for k in range(0,len(x)-j,j)]); x=x[max(0,int(np.argmax(e>e.max()*10**(-26/20)))*j-j):]
    ent,sai=int(k['entra']*TAXA),min(int(len(x)*.6),int(k['sai']*TAXA)); x[:ent]*=np.linspace(0,1,ent); x[-sai:]*=np.linspace(1,0,sai)**1.5
    x*=10**((min(ALVO-forca(x),CLARO-forca(ouvido(x)))+v)/20)
    grava(n,x,('-af',f'alimiter=limit={max(.0625,10**(TETO/20)):.4f}:attack=2:release=60:level=0'),'32k' if k['agudo']<=6000 else '64k')
def pontas(x):
    """Sobra um pedaço igual nas duas pontas: o jogo repete por dentro e a emenda não aparece"""
    b=TAXA//4; return np.concatenate([x[-b:],x,x[:b]])
def laco(n):
    seg,v,cam=L[n]; N=seg*TAXA; m=min(TAXA,N//4); tudo=np.zeros(N)
    for i,a,p,q,grave,agudo in cam:
        x=le(i,f'highpass=f={grave},highpass=f={grave},lowpass=f={agudo},asetrate={int(TAXA*p)},aresample={TAXA}')
        x=x[int(a/p*TAXA):]; folga=len(x)-N-m
        if folga<0: x=np.tile(x,2+(N+m)//len(x)); folga=0
        # procura o ponto em que o fim combina melhor com o começo, e cruza os dois
        ini=max(range(0,min(folga,TAXA//2)+1,97),key=lambda s:np.dot(x[s:s+m],x[s+N:s+N+m])/(np.linalg.norm(x[s:s+m])*np.linalg.norm(x[s+N:s+N+m])+1e-9))
        x=x[ini:ini+N+m]; c=np.dot(x[:m],x[N:])/(np.linalg.norm(x[:m])*np.linalg.norm(x[N:])+1e-9); u=np.linspace(0,1,m); s,d=np.sin(u*np.pi/2),np.cos(u*np.pi/2)
        y=x[:N].copy(); y[:m]=(x[:m]*s+x[N:]*d)/np.sqrt(1+2*s*d*max(0,c)); tudo+=y/np.sqrt(np.mean(y*y))*10**(q/20)
    tudo*=10**(((AMBIENTE-lufs(np.tile(tudo,2))) if v is None else min(ALVO-forca(tudo),CLARO-forca(ouvido(tudo)))+v)/20)
    grava(n,pontas(tudo),('-af',f'alimiter=limit={10**((-22 if v is None else TETO)/20):.4f}:attack=5:release=80:level=0'),'32k' if max(c[5] for c in cam)<=7000 else '56k')
def ar(seg,altura,forma,seu,semente,larga=.4):
    """Ar passando, feito de chiado: `altura` é o caminho do som (Hz) e `forma` a força, em pontos (segundo, valor)."""
    N=int(seg*TAXA); r=np.random.default_rng(semente).normal(size=N); t=np.arange(N)/TAXA; f=np.fft.rfftfreq(N,1/TAXA); R0=np.fft.rfft(r); x=np.zeros(N)
    alt=np.log(np.interp(t,*zip(*altura))); cs=np.log(np.geomspace(250,3200,14)); L=cs[1]-cs[0]
    for c in cs: x+=np.fft.irfft(R0*np.exp(-((np.log(f+1)-c)/L)**2),N)/np.sqrt(np.exp(c))*np.exp(-((alt-c)/larga)**2)
    p=np.interp(t,*zip(*forma)); k=int(.03*TAXA); x*=np.convolve(p,np.ones(k)/k,'same')**1.5
    return x*10**((min(ALVO-forca(x),CLARO-forca(ouvido(x)))+seu)/20)
# assobio leve de quem passa correndo, balança ou pula (dois jeitos), e o ar entrando e saindo devagar
AR={'sopro':lambda:ar(.62,[(0,500),(.26,1250),(.62,600)],[(0,0),(.22,1),(.6,0)],-5,3),'sopro2':lambda:ar(.68,[(0,620),(.3,1050),(.68,480)],[(0,0),(.27,1),(.66,0)],-5,11),
'inspira':lambda:ar(2.6,[(0,600),(2.4,1500)],[(0,0),(.5,.5),(1.9,1),(2.5,0)],-8,5,.5),'expira':lambda:ar(2.9,[(0,1100),(2.8,420)],[(0,0),(.35,1),(1.2,.7),(2.8,0)],-8,6,.5)}
def respira():
    """Respiração de quem dorme: ar entrando (mais fino) e saindo (mais grave), feita de chiado filtrado."""
    N=4*TAXA; r=np.random.default_rng(7).normal(size=N); f=np.fft.rfftfreq(N,1/TAXA); t=np.arange(N)/TAXA
    faixa=lambda c,l:np.fft.irfft(np.fft.rfft(r)*np.exp(-(np.log((f+1)/c)/l)**2),N)
    sopro=lambda a,b,pico:np.where((t>a)&(t<b),np.interp(t,[a,pico,b],[0,1,0]),0)**1.6
    limpa=lambda y:y/np.sqrt(np.mean(y*y))
    x=limpa(faixa(900,.45))*sopro(.1,1.6,1.1)*.55+limpa(faixa(520,.5))*sopro(1.85,3.9,2.3)
    grava('respira',pontas(x*10**((ALVO-7-forca(x))/20)),taxa='32k')

if __name__=='__main__':
    if sys.argv[1]=='--creditos':
        for i in dict.fromkeys([v[0] for v in F.values()]+[c[0] for v in L.values() for c in v[2]]): t,a=FONTES[i]; print(f'<li>{html.escape(t,False)}, de {html.escape(a,False)} (Freesound {i})</li>')
        sys.exit()
    PASTA=sys.argv[1]; os.makedirs(R,exist_ok=True); quer=sys.argv[2:] or [*F,*L,*AR,'respira']
    for n in quer: efeito(n) if n in F else laco(n) if n in L else grava(n,AR[n](),taxa='32k') if n in AR else respira()
    PASTA=R; soma=0
    for n in quer:
        x=le(n,'anull'); k=os.path.getsize(f'{R}/{n}.mp3'); soma+=k
        print(f'{n:12} {len(x)/TAXA:5.2f}s  força {forca(x):6.1f}  ouvido {forca(ouvido(x)):6.1f}  pico {db(np.abs(x).max()):6.1f}  {k/1024:5.1f} KB'+(f'  {lufs(x):.1f} LUFS' if n.startswith('amb') else ''))
    print(f'total {soma/1024:.0f} KB')
