"""Vozinhas dos bichos (gravações CC0 do Freesound), cortadas e niveladas em public/bichos. Uso: python efeitos_bichos.py pasta_dos_mp3 [nome,nome]"""
import subprocess,sys,os,array,math
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','bichos')
# nome: (número no Freesound, começo, duração, afinação, volume em dB)
F={
'ruge':(684527,0,1.4,1.0,2),'me1':(677221,0,1.15,1.06,-2),'me2':(171152,.1,.5,1.1,-2),'zurro':(560692,.1,1.2,1.0,-3),
'auau':(583142,.05,.36,1.12,-3),'miau':(448084,0,.6,1.0,-4),'ronrom':(553375,.3,2.4,1.25,-3),'piu':(842312,.1,.62,.94,-5),
# o Príncipe só late: além do auau, um latidinho macio, um bem curtinho e um gemidinho
'uau':(427167,.03,.27,1.0,-4),'au':(813120,0,.215,.98,-4),'gane':(350593,0,.66,1.0,-8),
}
SO=sys.argv[2].split(',') if len(sys.argv)>2 else list(F)
os.makedirs(R,exist_ok=True)
ALVO,TETO=-25,-13
def mede(src,f):
    b=subprocess.run(['ffmpeg','-v','error','-i',src,'-af',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True,check=True).stdout; x=array.array('f',b)
    j=2205; r=max(sum(y*y for y in x[k:k+j])/j for k in range(0,max(1,len(x)-j),j)); return 10*math.log10(r+1e-12),20*math.log10(max(map(abs,x))+1e-9)
for n,(i,a,d,p,v) in F.items():
    if n not in SO: continue
    src=f'{sys.argv[1]}/{i}.mp3'; dur=d/p
    base=f'atrim={a}:{a+d},asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,aresample=44100,highpass=f=110,lowpass=f=6500,asetrate={int(44100*p)},aresample=44100,afade=t=in:d=0.02,afade=t=out:st={max(0.05,dur-.18):.3f}:d=0.18'
    forca,_=mede(src,base); g=ALVO+v-forca
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-af',f'{base},volume={g:.2f}dB,alimiter=limit={10**(TETO/20):.4f}:attack=2:release=60:level=0','-b:a','80k',f'{R}/{n}.mp3'],check=True)
    print(f'{n:7}','força %.1f  pico %.1f'%mede(f'{R}/{n}.mp3','anull'))
