# Adapta a copia local do gerador (pasta de rascunho) para rodar so em CPU:
# atencao esparsa via torch (sem bibliotecas de GPU) e nada de "cuda" fixo.
import re, sys
from pathlib import Path

R = Path(sys.argv[1])  # .../src/trellis/trellis


def troca(rel, pares, regex=False):
    p = R / rel
    s = p.read_text()
    o = s
    for a, b in pares:
        if regex:
            s = re.sub(a, b, s, flags=re.S)
        else:
            s = s.replace(a, b)
    if s != o:
        p.write_text(s)
        print('alterado', rel)
    else:
        print('igual   ', rel)


# 1) aceita o backend 'sdpa' na atencao esparsa
troca('modules/sparse/__init__.py', [("in ['xformers', 'flash_attn']:", "in ['xformers', 'flash_attn', 'sdpa']:")])

CAB = """if ATTN == 'xformers':
    import xformers.ops as xops
elif ATTN == 'flash_attn':
    import flash_attn
else:
    raise ValueError(f"Unknown attention module: {ATTN}")
"""
CAB_N = """if ATTN == 'xformers':
    import xformers.ops as xops
elif ATTN == 'flash_attn':
    import flash_attn
elif ATTN == 'sdpa':
    import torch.nn.functional as F_sdpa
else:
    raise ValueError(f"Unknown attention module: {ATTN}")
"""
for f in ['full_attn', 'serialized_attn', 'windowed_attn']:
    troca(f'modules/sparse/attention/{f}.py', [(CAB, CAB_N)])

# 2) atencao completa: um trecho por item do lote
troca('modules/sparse/attention/full_attn.py', [(
"""    else:
        raise ValueError(f"Unknown attention module: {ATTN}")
    
    if s is not None:""",
"""    elif ATTN == 'sdpa':
        if num_all_args == 1:
            q, k, v = qkv.unbind(dim=1)
        elif num_all_args == 2:
            k, v = kv.unbind(dim=1)
        outs = []
        qs = 0
        ks = 0
        for ql, kl in zip(q_seqlen, kv_seqlen):
            qi = q[qs:qs + ql].permute(1, 0, 2).unsqueeze(0)
            ki = k[ks:ks + kl].permute(1, 0, 2).unsqueeze(0)
            vi = v[ks:ks + kl].permute(1, 0, 2).unsqueeze(0)
            oi = F_sdpa.scaled_dot_product_attention(qi, ki, vi)
            outs.append(oi.squeeze(0).permute(1, 0, 2))
            qs += ql
            ks += kl
        out = torch.cat(outs, dim=0)
    else:
        raise ValueError(f"Unknown attention module: {ATTN}")
    
    if s is not None:""")])

# 3) atencao em janelas: agrupa janelas de tamanho parecido, com preenchimento e mascara
troca('modules/sparse/attention/windowed_attn.py', [(
"""    if all([seq_len == window_size for seq_len in seq_lens]):""",
"""    if ATTN == 'sdpa':
        q, k, v = qkv_feats.unbind(dim=1)                           # [M, H, C]
        out = torch.empty_like(q)
        lens = torch.tensor(seq_lens, dtype=torch.long)
        starts = torch.cumsum(lens, 0) - lens
        order = torch.argsort(lens)
        i = 0
        nw = len(seq_lens)
        while i < nw:
            j = i
            lmax = 0
            while j < nw:
                lj = int(lens[order[j]])
                novo = max(lmax, lj)
                if j > i and (j - i + 1) * novo * novo * H > 48_000_000:
                    break
                lmax = novo
                j += 1
            sel = order[i:j]
            B = sel.shape[0]
            ar = torch.arange(lmax).unsqueeze(0)
            mask = ar < lens[sel].unsqueeze(1)                      # [B, L]
            idx = (starts[sel].unsqueeze(1) + ar).clamp(max=M - 1)  # [B, L]
            idx = torch.where(mask, idx, torch.zeros_like(idx))
            qb = q[idx].permute(0, 2, 1, 3)                         # [B, H, L, C]
            kb = k[idx].permute(0, 2, 1, 3)
            vb = v[idx].permute(0, 2, 1, 3)
            ob = F_sdpa.scaled_dot_product_attention(qb, kb, vb, attn_mask=mask[:, None, None, :])
            ob = ob.permute(0, 2, 1, 3)                             # [B, L, H, C]
            out[idx[mask]] = ob[mask]
            i = j
    elif all([seq_len == window_size for seq_len in seq_lens]):""")])

# 4) representacoes: nada de GPU fixa
for f in ['representations/mesh/cube2mesh.py', 'representations/mesh/utils_cube.py',
          'representations/mesh/flexicubes/flexicubes.py', 'representations/gaussian/gaussian_model.py',
          'representations/gaussian/general_utils.py', 'representations/radiance_field/strivec.py',
          'representations/octree/octree_dfs.py']:
    troca(f, [('device="cuda"', 'device="cpu"'), ("device='cuda'", "device='cpu'"), ('.cuda()', '')])
troca('representations/mesh/flexicubes/flexicubes.py', [(
    'from kaolin.utils.testing import check_tensor',
    'def check_tensor(*a, **k):\n    return True')])
troca('representations/gaussian/gaussian_model.py', [('import utils3d\n', 'utils3d = None\n')])
