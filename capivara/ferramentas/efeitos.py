"""Corta e nivela os efeitos (gravações CC0 do Freesound) em public/som/fx. Uso: python efeitos.py pasta_dos_mp3"""
import subprocess,sys,os,array,math
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','som','fx')
# nome: (número no Freesound, começo, duração, afinação, volume em dB)
F={
'croc1':(822335,.24,.75,1.06,0),'croc2':(718593,.08,.8,1.05,0),'croc3':(370368,.15,.95,1.08,0),
'folha1':(412531,.28,.55,1,0),'folha2':(682095,0,.6,1.1,0),
'mole1':(700417,.55,.6,1.1,0),'mole2':(842099,.6,.95,1.1,0),'suco':(483932,0,.9,1.05,0),
'chupa':(583716,0,.5,1.12,0),'lambe':(573583,0,.4,1.05,0),'engole':(712054,.78,.6,1.12,0),
'arroto':(332913,.12,.85,1.5,-2),'ronca':(618147,.6,1.7,1.45,-2),
'agua1':(333351,0,.74,1,0),'agua2':(143257,0,2.2,1,0),'agua3':(333347,1.7,1.4,1,-3),'chuveiro':(371818,.3,3.6,1,-7),'esponja':(154369,1.6,1.5,1.15,-5),'bolhas':(389626,.1,1.7,1.1,-3),'bolha':(842185,0,.8,1.1,0),
'mato1':(178615,0,1.1,1,0),'mato2':(540278,0,1.25,1,0),'carro':(401558,0,2.4,1.1,-3),'cesta':(209012,0,.45,1.05,0),'sopro':(830856,0,.5,1.1,-4),'estrelas':(789596,0,1.05,1,-4),'desce':(879801,0,2,1,-4),
}
os.makedirs(R,exist_ok=True)
ALVO,TETO=-25,-13   # volume do trecho mais forte e pico máximo, em dB: tudo baixinho e sem estourar
def mede(src,f):
    b=subprocess.run(['ffmpeg','-v','error','-i',src,'-af',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True,check=True).stdout; x=array.array('f',b)
    j=2205; r=max(sum(y*y for y in x[k:k+j])/j for k in range(0,max(1,len(x)-j),j)); return 10*math.log10(r+1e-12),20*math.log10(max(map(abs,x))+1e-9)
for n,(i,a,d,p,v) in F.items():
    src=f'{sys.argv[1]}/{i}.mp3'; dur=d/p
    base=f'atrim={a}:{a+d},asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,aresample=44100,highpass=f=140,lowpass=f=9000,asetrate={int(44100*p)},aresample=44100,afade=t=in:d=0.012,afade=t=out:st={max(0.05,dur-.12):.3f}:d=0.12'
    forca,pico=mede(src,base); g=ALVO+v-forca
    lim=10**(TETO/20)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-af',f'{base},volume={g:.2f}dB,alimiter=limit={max(.0625,lim):.4f}:attack=2:release=60:level=0','-b:a','96k',f'{R}/{n}.mp3'],check=True)
    f2,p2=mede(f'{R}/{n}.mp3','anull'); print(f'{n:9} força {f2:6.1f}  pico {p2:6.1f}')
