# Gera um personagem 3D a partir de UMA imagem recortada, so em CPU, por etapas
# (cada etapa grava o resultado; se cair, retoma de onde parou).
# Uso: python -I trellis_cpu.py entrada_rgba.png pasta_saida [--seed N] [--steps N] [--cfg-ss X] [--cfg-slat X]
import os, sys, json, time, gc, types, argparse
os.environ['ATTN_BACKEND'] = 'sdpa'
os.environ['SPARSE_ATTN_BACKEND'] = 'sdpa'
os.environ['SPARSE_BACKEND'] = 'spconv'
os.environ['SPCONV_ALGO'] = 'native'
from pathlib import Path
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image
from safetensors.torch import load_file

BASE = Path(os.environ['GOLIAS_BASE'])  # pasta com src/trellis e models/
SRC = BASE / 'src/trellis'
CK = BASE / 'models/trellis/ckpts'
# pacote sem executar o __init__ original (que puxa dependencias de GPU)
for nome in ['trellis', 'trellis.pipelines']:
    m = types.ModuleType(nome)
    m.__path__ = [str(SRC / nome.replace('.', '/'))]
    sys.modules[nome] = m

ap = argparse.ArgumentParser()
ap.add_argument('entrada'); ap.add_argument('saida')
ap.add_argument('--seed', type=int, default=1)
ap.add_argument('--steps', type=int, default=12)
ap.add_argument('--cfg-ss', type=float, default=7.5)
ap.add_argument('--cfg-slat', type=float, default=3.0)
ap.add_argument('--ate', default='fim', help='parar depois de: cond | ss | slat | fim')
A = ap.parse_args()
OUT = Path(A.saida); OUT.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(4)
torch.set_grad_enabled(False)
T0 = time.time()


def log(*a):
    print(f'[{time.time() - T0:7.1f}s]', *a, flush=True)


def carrega(nome):
    from trellis import models as M
    cfg = json.load(open(CK / f'{nome}.json'))
    args = dict(cfg['args']); args['use_fp16'] = False
    m = getattr(M, cfg['name'])(**args)
    sd = load_file(str(CK / f'{nome}.safetensors'))
    m.load_state_dict({k: v.float() for k, v in sd.items()}, strict=True)
    del sd
    return m.eval()


def prepara(caminho):
    im = Image.open(caminho).convert('RGBA')
    sc = min(1, 1024 / max(im.size))
    if sc < 1:
        im = im.resize((int(im.width * sc), int(im.height * sc)), Image.Resampling.LANCZOS)
    a = np.array(im)[:, :, 3]
    bb = np.argwhere(a > 0.8 * 255)
    x0, y0, x1, y1 = bb[:, 1].min(), bb[:, 0].min(), bb[:, 1].max(), bb[:, 0].max()
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    size = int(max(x1 - x0, y1 - y0) * 1.2)
    im = im.crop((cx - size // 2, cy - size // 2, cx + size // 2, cy + size // 2))
    im = im.resize((518, 518), Image.Resampling.LANCZOS)
    arr = np.array(im).astype(np.float32) / 255
    return Image.fromarray((arr[:, :, :3] * arr[:, :, 3:4] * 255).astype(np.uint8))


pipe = json.load(open(BASE / 'models/trellis/pipeline.json'))['args']
ss_par = dict(pipe['sparse_structure_sampler']['params'])
sl_par = dict(pipe['slat_sampler']['params'])
ss_par.update(steps=A.steps, cfg_strength=A.cfg_ss)
sl_par.update(steps=A.steps, cfg_strength=A.cfg_slat)
log('amostrador ss', ss_par, '| slat', sl_par)

# ---------- etapa A: condicionamento pela imagem ----------
f_cond = OUT / 'cond.pt'
if f_cond.exists():
    cond = torch.load(f_cond, weights_only=True)
else:
    img = prepara(A.entrada)
    img.save(OUT / 'entrada_518.png')
    from transformers import AutoModel
    dino = AutoModel.from_pretrained(str(BASE / 'models/dinov2'), local_files_only=True).eval()
    x = torch.from_numpy(np.array(img).astype(np.float32) / 255).permute(2, 0, 1)[None]
    x = (x - torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)) / torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)
    pre = dino(pixel_values=x, output_hidden_states=True).hidden_states[-1]
    cond = F.layer_norm(pre, pre.shape[-1:])
    torch.save(cond, f_cond)
    del dino; gc.collect()
log('cond', tuple(cond.shape), float(cond.mean()), float(cond.std()))
neg = torch.zeros_like(cond)
if A.ate == 'cond':
    sys.exit(0)

from trellis.pipelines import samplers
amostrador = samplers.FlowEulerGuidanceIntervalSampler(sigma_min=pipe['sparse_structure_sampler']['args']['sigma_min'])

# ---------- etapa B: estrutura esparsa (quais voxels existem) ----------
f_coords = OUT / 'coords.pt'
if f_coords.exists():
    coords = torch.load(f_coords, weights_only=True)
else:
    flow = carrega('ss_flow_img_dit_L_16l8_fp16')
    log('ss_flow carregado')
    torch.manual_seed(A.seed)
    r = flow.resolution
    ruido = torch.randn(1, flow.in_channels, r, r, r)
    z = amostrador.sample(flow, ruido, cond=cond, neg_cond=neg, verbose=True, **ss_par).samples
    del flow; gc.collect()
    dec = carrega('ss_dec_conv3d_16l8_fp16')
    occ = dec(z) > 0
    coords = torch.argwhere(occ)[:, [0, 2, 3, 4]].int()
    torch.save(coords, f_coords)
    del dec; gc.collect()
log('voxels ocupados', coords.shape[0], 'min', coords[:, 1:].min(0).values.tolist(), 'max', coords[:, 1:].max(0).values.tolist())
if A.ate == 'ss':
    sys.exit(0)

from trellis.modules import sparse as sp

# ---------- etapa C: latente estruturado ----------
f_slat = OUT / 'slat.pt'
if f_slat.exists():
    feats = torch.load(f_slat, weights_only=True)
    slat = sp.SparseTensor(feats=feats, coords=coords)
else:
    flow = carrega('slat_flow_img_dit_L_64l8p2_fp16')
    log('slat_flow carregado')
    torch.manual_seed(A.seed)
    ruido = sp.SparseTensor(feats=torch.randn(coords.shape[0], flow.in_channels), coords=coords)
    slat = amostrador.sample(flow, ruido, cond=cond, neg_cond=neg, verbose=True, **sl_par).samples
    std = torch.tensor(pipe['slat_normalization']['std'])[None]
    mean = torch.tensor(pipe['slat_normalization']['mean'])[None]
    slat = slat * std + mean
    torch.save(slat.feats.clone(), f_slat)
    del flow; gc.collect()
log('slat', tuple(slat.feats.shape), float(slat.feats.mean()), float(slat.feats.std()))
if A.ate == 'slat':
    sys.exit(0)

# ---------- etapa D: decodificadores (malha + gaussianas) ----------
f_gs = OUT / 'gauss.npz'
if not f_gs.exists():
    dec = carrega('slat_dec_gs_swin8_B_64l8gs32_fp16')
    log('dec gaussianas carregado')
    g = dec(slat)[0]
    C0 = 0.28209479177387814
    np.savez_compressed(
        f_gs,
        xyz=g.get_xyz.numpy().astype(np.float32),
        rgb=(0.5 + C0 * g._features_dc.reshape(-1, 3)).clamp(0, 1).numpy().astype(np.float32),
        opacidade=g.get_opacity.reshape(-1).numpy().astype(np.float32),
        escala=g.get_scaling.numpy().astype(np.float32),
        rot=g.get_rotation.numpy().astype(np.float32),
    )
    log('gaussianas', g.get_xyz.shape[0])
    del dec, g; gc.collect()

f_mesh = OUT / 'malha_bruta.npz'
if not f_mesh.exists():
    dec = carrega('slat_dec_mesh_swin8_B_64l8m256c_fp16')
    log('dec malha carregado')
    m = dec(slat)[0]
    v = m.vertices.numpy().astype(np.float32)
    f = m.faces.numpy().astype(np.int32)
    at = m.vertex_attrs.numpy().astype(np.float32) if m.vertex_attrs is not None else np.zeros((len(v), 6), np.float32)
    np.savez_compressed(f_mesh, v=v, f=f, attrs=at)
    log('malha', v.shape, f.shape, 'limites', v.min(0).tolist(), v.max(0).tolist())
log('FIM')
