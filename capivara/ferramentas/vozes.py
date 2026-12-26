"""Grava as falas de src/falas.json com as vozes de criança de vozes-ref/ (Qwen3-TTS, licença Apache-2.0).
As vozes foram desenhadas por texto: não são de nenhuma criança de verdade.
uso: python vozes.py grava <modelo Base> <pasta bruta> [quem,quem] [semente]   -> só as que faltam ou mudaram
     python vozes.py confere <pasta bruta>                                     -> ouve tudo; apaga as que saíram erradas
     python vozes.py entrega <pasta bruta> [quem,quem]                         -> mp3 em public/voz"""
import json, sys, os, time, hashlib, glob, re, difflib, subprocess
A = os.path.dirname(os.path.abspath(__file__)); R = A + '/..'
F = json.load(open(R + '/src/falas.json')); F['capim'] = {**F['capi'], **F['capim']}  # menino: as mesmas falas, trocando 'obrigada' por 'obrigado'
T = json.load(open(A + '/vozes-ref/textos.json'))
cod = lambda t: hashlib.md5(t.encode()).hexdigest()[:8]
modo = sys.argv[1]
ANTES = os.environ.get('ANTES', '').split(',')  # falas que passam na frente da fila
SO = os.environ.get('SO')  # grava só essas
if modo == 'grava':
    import torch, soundfile as sf
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(int(os.environ.get('FIOS', 3)))
    m = Qwen3TTSModel.from_pretrained(sys.argv[2], device_map='cpu', dtype=torch.bfloat16)
    B = sys.argv[3]; sem = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    for q in (sys.argv[4].split(',') if len(sys.argv) > 4 else [q for q in F if q in T]):
        dono = lambda k: 'povo_' + k.split('_')[0] if q == 'povo' else q  # cada morador da cidade tem a sua voz
        voz = {d: m.create_voice_clone_prompt(ref_audio=f'{A}/vozes-ref/{d}.flac', ref_text=T[d])[0] for d in {dono(k) for k in F[q]}}
        faltam = sorted([(k, t) for k, t in F[q].items() if (not SO or k in ANTES) and not os.path.exists(f'{B}/{q}_{k}.{cod(t)}.wav')], key=lambda x: (x[0] not in ANTES, len(x[1])))
        for i in range(0, len(faltam), 4):
            l = faltam[i:i + 4]; t0 = time.time(); torch.manual_seed(sem)
            w, sr = m.generate_voice_clone(text=[t for _, t in l], language=['Portuguese'] * len(l), voice_clone_prompt=[voz[dono(k)] for k, _ in l], max_new_tokens=60 + 2 * max(len(t) for _, t in l))
            for (k, t), x in zip(l, w): sf.write(f'{B}/{q}_{k}.{cod(t)}.wav', x, sr)
            print(q, f'{i + len(l)}/{len(faltam)}', [k for k, _ in l], round(time.time() - t0), 's', flush=True)
if modo == 'confere':
    import librosa, numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2); B = sys.argv[2]
    NUM = dict(zip('0 1 2 3 4 5 6 7 8 9 10'.split(), 'zero um dois três quatro cinco seis sete oito nove dez'.split()), novi='nove', seti='sete', dezi='dez', des='dez', desu='dez')  # quem ouve escreve o número em algarismo
    n = lambda s: ' '.join(NUM.get(x, x) for x in re.sub(r'[^\w ]', '', s.lower()).split() if not re.fullmatch(r'u+h+u+|(hi)+|h?i+h?|o+h+', x)); bons = set(json.load(open(B + '/bons.json'))) if os.path.exists(B + '/bons.json') else set()
    for q in F:
        for k, t in F[q].items():
            f = f'{B}/{q}_{k}.{cod(t)}.wav'; b = os.path.basename(f)
            if b in bons or not os.path.exists(f): continue
            y, sr = librosa.load(f, sr=16000); s, _ = m.transcribe(y, beam_size=2, language='pt'); tx = ' '.join(x.text.strip() for x in s)
            igual = difflib.SequenceMatcher(None, n(tx), n(t)).ratio(); dur = len(y) / sr; f0 = librosa.pyin(y, fmin=80, fmax=900, sr=sr, frame_length=1024)[0]; tom = float(np.nanmedian(f0)) if np.any(~np.isnan(f0)) else 0
            ok = igual >= .78 and .035 * len(t) < dur < 1.6 + .16 * len(t) and {'noel': 0, 'povo': 80, 'tartaruga': 150}.get(q, 260) < tom < 540
            print('ok ' if ok else 'RUIM', f'{q}_{k}', f'{igual:.2f} {dur:.1f}s tom {tom:.0f}', '' if ok else f'| {t} | {tx}', flush=True)
            if ok: bons.add(b); json.dump(sorted(bons), open(B + '/bons.json', 'w'))
            else: os.replace(f, f + '.ruim')
if modo == 'entrega':
    B = sys.argv[2]; falta = []
    for q in (sys.argv[3].split(',') if len(sys.argv) > 3 else F):
        for k, t in F[q].items():
            if SO and k not in ANTES: continue
            f = f'{B}/{q}_{k}.{cod(t)}.wav'
            if not os.path.exists(f): falta.append(f'{q}_{k}'); continue
            corta = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.12,areverse'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-af', f'{corta},highpass=f=120,loudnorm=I=-17:TP=-2,aresample=44100,afade=t=in:d=0.01,adelay=50,apad=pad_dur=0.12', '-ac', '1', '-b:a', '64k', f'{R}/public/voz/{q}_{k}.mp3'], check=True)
    print('faltam', falta)
