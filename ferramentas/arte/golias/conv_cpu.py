# Convolução esparsa 3x3x3 (stride 1) só com torch, para rodar sem placa de vídeo.
import torch
def vizinhos(idx, k=3):
    c = idx.long(); lo = c.min(0).values - 2; c = c - lo; dim = c.max(0).values + 3
    h = lambda x: ((x[:, 0] * dim[1] + x[:, 1]) * dim[2] + x[:, 2]) * dim[3] + x[:, 3]
    ch, o = h(c).sort(); r = range(-(k // 2), k // 2 + 1); out = []
    for a in r:
        for b in r:
            for d in r:
                q = h(c + torch.tensor([0, a, b, d])); p = torch.searchsorted(ch, q).clamp(max=len(ch) - 1)
                out.append(torch.where(ch[p] == q, o[p], torch.full_like(p, len(c))))
    return out
_c = {}
def subm(feats, idx, weight, bias, k=3):
    key = (len(idx), int((idx.long() * torch.tensor([7, 1009, 100003, 10000019])).sum()), int(idx[len(idx) // 2].sum()), k)
    if key not in _c:
        if len(_c) > 6: _c.clear()
        _c[key] = vizinhos(idx, k)
    W = weight.reshape(weight.shape[0], k ** 3, -1)                      # [saida, k*k*k, entrada]
    f = torch.cat([feats, feats.new_zeros(1, feats.shape[1])]); out = 0
    for i, n in enumerate(_c[key]): out = out + f[n] @ W[:, i].T
    return out if bias is None else out + bias
