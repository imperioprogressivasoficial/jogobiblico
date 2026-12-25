"""Grava as perguntas das aulas (src/escola/materias) na voz da Professora Lili (vozes-ref/povo_lili, desenhada por texto; Qwen3-TTS, Apache-2.0).
O que está em inglês sai com pronúncia de inglês. O nome do arquivo vem da própria frase (o mesmo cálculo de aulas.ts): mudou a frase, grava outra.
uso: python vozes_aulas.py lista                             -> quantas são e quantas faltam
     python vozes_aulas.py grava <modelo Base> <pasta> [seg] -> as que faltam, das aulas dos pequenos para as dos maiores; para depois de tantos segundos
     python vozes_aulas.py confere <pasta>                   -> ouve tudo; apaga as que saíram erradas
     python vozes_aulas.py entrega <pasta>                   -> mp3 em public/voz/aula e a lista em src/escola/vozes.json"""
import difflib, glob, json, os, re, subprocess, sys, time, unicodedata, zlib
A = os.path.dirname(os.path.abspath(__file__)); R = A + '/..'
def cod(t):
    h = 0x811C9DC5
    for b in t.encode(): h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'
def pecas(t, ingles):
    """A frase em pedaços (texto, língua): o que está entre aspas numa aula de inglês é dito em inglês."""
    t = t.replace('14-Bis', 'catorze bis')
    if not ingles: return [(t.replace('"', ''), 'Portuguese')]
    l = [(x.strip(), 'English' if i % 2 else 'Portuguese') for i, x in enumerate(t.split('"'))]
    if re.search(r'Como se diz ".*" em inglês', t): return [(t.replace('"', ''), 'Portuguese')]
    return [x for x in l if re.search(r'\w', x[0])]
def tudo():
    fonte = open(R + '/src/escola/aulas.ts').read(); r = {}
    for k in ('OUVE', 'DIGA'): r[cod(re.search(k + r" = '([^']+)'", fonte)[1])] = (0, pecas(re.search(k + r" = '([^']+)'", fonte)[1], False))
    for f in sorted(glob.glob(R + '/src/escola/materias/*.ts')):
        t = open(f).read(); fx = 0; ing = f.endswith('ingles.ts')
        for l in t[t.index('`') + 1:t.rindex('`')].strip().split('\n'):
            if l.startswith('# '): fx = int(l[2]); continue
            if l.startswith('g '): continue
            if l.startswith('w '): w = l.split(' ')[2].replace('_', ' '); r.setdefault(cod('en:' + w), (fx, [(w[0].upper() + w[1:] + '.', 'English')])); continue
            p = (l[2:] if l[:2] in ('c ', 's ') else l).split('|')[0]; r.setdefault(cod(p), (fx, pecas(p, ing)))
    return r
T = tudo(); modo = sys.argv[1]
arq = lambda B, c, i, t: f'{B}/{c}.{i}.{zlib.crc32(t.encode()):08x}.wav'
if modo == 'lista':
    tem = set(json.load(open(R + '/src/escola/vozes.json'))); print(len(T), 'falas; faltam', len(set(T) - tem), '; letras', sum(len(t) for _, p in T.values() for t, _ in p))
if modo == 'grava':
    import soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(int(os.environ.get('FIOS', 3))); m = Qwen3TTSModel.from_pretrained(sys.argv[2], device_map='cpu', dtype=torch.bfloat16)
    B = sys.argv[3]; fim = time.time() + float(sys.argv[4] if len(sys.argv) > 4 else 1e9); sem = int(os.environ.get('SEMENTE', 1)); os.makedirs(B, exist_ok=True)
    voz = m.create_voice_clone_prompt(ref_audio=f'{A}/vozes-ref/povo_lili.flac', ref_text=json.load(open(A + '/vozes-ref/textos.json'))['povo_lili'])[0]
    fila = sorted([(fx, len(t) // 12, t, l, arq(B, c, i, t)) for c, (fx, p) in T.items() for i, (t, l) in enumerate(p) if not os.path.exists(arq(B, c, i, t))]); N = 6; feitas = 0
    print('faltam', len(fila), flush=True)
    while fila and time.time() < fim:
        l, fila = fila[:N], fila[N:]; t0 = time.time(); torch.manual_seed(sem)
        w, sr = m.generate_voice_clone(text=[x[2] for x in l], language=[x[3] for x in l], voice_clone_prompt=[voz] * len(l), max_new_tokens=60 + 2 * max(len(x[2]) for x in l))
        for x, y in zip(l, w): sf.write(x[4], y, sr)
        feitas += len(l); print(feitas, 'faixa', l[0][0], l[0][2][:40], round(time.time() - t0), 's', flush=True)
    print('GRAVA FIM faltam', len(fila), flush=True)
if modo == 'confere':
    import librosa, numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2); B = sys.argv[2]; bons = set(json.load(open(B + '/bons.json'))) if os.path.exists(B + '/bons.json') else set(); ruins = 0
    # quem ouve uma palavra só escreve o número, ou outra palavra com o mesmo som
    IGUAIS = dict(zip('1 2 3 4 5 6 7 8 9 10 won to too for ate i bred reed right i son sum rein flour none bare i pare'.split(), 'one two three four five six seven eight nine ten one two two four eight eye bread read write eye sun sun rain flower nun bear eye pear'.split()))
    PT = dict(zip('1 2 3 4 5 6 7 8 9 10 24'.split(), 'um dois três quatro cinco seis sete oito nove dez vinte e quatro'.split()))
    def limpa(s, l): return ' '.join((IGUAIS if l == 'English' else PT).get(x, x) for x in re.sub(r'[^\w ]', '', s.lower().replace('-', ' ')).split())
    for c, (fx, p) in T.items():
        for i, (t, l) in enumerate(p):
            f = arq(B, c, i, t); b = os.path.basename(f)
            if b in bons or not os.path.exists(f): continue
            y, sr = librosa.load(f, sr=16000); s, _ = m.transcribe(y, beam_size=2, language='en' if l == 'English' else 'pt'); tx = ' '.join(x.text.strip() for x in s)
            q = difflib.SequenceMatcher(None, limpa(tx, l), limpa(t, l)).ratio(); dur = len(y) / sr; f0 = librosa.pyin(y, fmin=80, fmax=700, sr=sr, frame_length=1024)[0]; tom = float(np.nanmedian(f0)) if np.any(~np.isnan(f0)) else 0
            ok = q >= (.74 if l == 'English' and len(t) < 14 else .8) and .03 * len(t) < dur < 2.2 + .16 * len(t) and 120 < tom < 420
            if ok: bons.add(b); json.dump(sorted(bons), open(B + '/bons.json', 'w'))
            else: ruins += 1; os.replace(f, f + '.ruim'); print('RUIM', f'{q:.2f} {dur:.1f}s tom {tom:.0f}', t, '|', tx, flush=True)
    print('CONFERE FIM boas', len(bons), 'ruins', ruins, flush=True)
if modo == 'entrega':
    B = sys.argv[2]; bons = set(json.load(open(B + '/bons.json'))); D = R + '/public/voz/aula'; os.makedirs(D, exist_ok=True); prontas = []
    corta = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.12,areverse'
    for c, (fx, p) in T.items():
        fs = [arq(B, c, i, t) for i, (t, _) in enumerate(p)]
        if not all(os.path.basename(f) in bons for f in fs): continue
        prontas.append(c); s = f'{D}/{c}.mp3'
        if os.path.exists(s) and os.path.getmtime(s) > max(map(os.path.getmtime, fs)): continue
        g = ''.join(f'[{i}:a]{corta},apad=pad_dur=0.12[a{i}];' for i in range(len(fs))) + ''.join(f'[a{i}]' for i in range(len(fs))) + f'concat=n={len(fs)}:v=0:a=1,highpass=f=100,loudnorm=I=-17:TP=-2,aresample=44100,afade=t=in:d=0.01,adelay=50[s]'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *[x for f in fs for x in ('-i', f)], '-filter_complex', g, '-map', '[s]', '-ac', '1', '-b:a', '48k', s], check=True)
    for f in os.listdir(D):
        if f[:-4] not in T: os.remove(f'{D}/{f}')
    json.dump(sorted(prontas), open(R + '/src/escola/vozes.json', 'w')); print('prontas', len(prontas), 'de', len(T), sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D)) // 1024, 'KB')
