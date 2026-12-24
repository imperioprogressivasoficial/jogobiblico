"""Gera as vozes em public/voz a partir de src/falas.json. Voz Piper pt_BR faber (CC0), afinada para ficar fofa.
Uso: python vozes.py modelo.onnx [quem ...]"""
import json,subprocess,sys,tempfile,wave,os
from piper_tts import PiperVoice,SynthesisConfig
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); F=json.load(open(R+'/src/falas.json')); F['capim']={**F['capi'],**F['capim']}  # menino: as mesmas falas, com as trocas de 'obrigada' por 'obrigado'
v=PiperVoice.load(sys.argv[1])
# quem: (quanto a voz fica fina, ritmo). Subir tudo junto, sem mexer no tom à parte, é o que deixa a fala mais clara.
Q={'capi':(1.36,1.2),'capim':(1.22,1.18),'ovelha':(1.40,1.2),'coelho':(1.45,1.18),'leao':(1.10,1.16),'jumento':(1.18,1.2)}
for quem in (sys.argv[2:] or F):
    tim,rit=Q[quem]
    for k,t in F[quem].items():
        if os.environ.get('SO') and k not in os.environ['SO'].split(): continue
        with tempfile.NamedTemporaryFile(suffix='.wav') as w:
            with wave.open(w.name,'wb') as o: v.synthesize_wav(t,o,syn_config=SynthesisConfig(length_scale=rit,noise_scale=.3,noise_w_scale=.2))
            sr=wave.open(w.name).getframerate()
            f=f"asetrate={int(sr*tim)},aresample=44100,atempo={1.04/tim:.4f},highpass=f=140,loudnorm=I=-15:TP=-1.5,aresample=44100,adelay=60,apad=pad_dur=0.15"
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w.name,'-af',f,'-ac','1','-b:a','56k',f'{R}/public/voz/{quem}_{k}.mp3'],check=True)
    print(quem,len(F[quem]))
