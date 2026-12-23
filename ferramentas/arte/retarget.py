"""Converte animações da Universal Animation Library (Quaternius, CC0) para o esqueleto do Davi.
Não mexe no davi.glb: gera um JSON com trilhas de rotação (e posição do quadril) por osso."""
import sys, json
sys.path.insert(0, __import__('os').path.dirname(__file__))
from gltfio import G, sample
import numpy as np
from scipy.spatial.transform import Rotation as R

DAVI, OUT = sys.argv[1], sys.argv[2]
LIBS = sys.argv[3:]
MAP = {
    'Hips': 'DEF-hips', 'Spine02': 'DEF-spine.001', 'Spine01': 'DEF-spine.002', 'Spine': 'DEF-spine.003',
    'neck': 'DEF-neck', 'Head': 'DEF-head',
    'LeftShoulder': 'DEF-shoulder.L', 'LeftArm': 'DEF-upper_arm.L', 'LeftForeArm': 'DEF-forearm.L', 'LeftHand': 'DEF-hand.L',
    'RightShoulder': 'DEF-shoulder.R', 'RightArm': 'DEF-upper_arm.R', 'RightForeArm': 'DEF-forearm.R', 'RightHand': 'DEF-hand.R',
    'LeftUpLeg': 'DEF-thigh.L', 'LeftLeg': 'DEF-shin.L', 'LeftFoot': 'DEF-foot.L', 'LeftToeBase': 'DEF-toe.L',
    'RightUpLeg': 'DEF-thigh.R', 'RightLeg': 'DEF-shin.R', 'RightFoot': 'DEF-foot.R', 'RightToeBase': 'DEF-toe.R',
}
# osso -> filho que define a direção (ausente = herda o alinhamento do pai)
DIR_T = {'Hips': 'Spine02', 'Spine02': 'Spine01', 'Spine01': 'Spine', 'Spine': 'neck', 'neck': 'Head',
         'LeftShoulder': 'LeftArm', 'LeftArm': 'LeftForeArm', 'LeftForeArm': 'LeftHand',
         'RightShoulder': 'RightArm', 'RightArm': 'RightForeArm', 'RightForeArm': 'RightHand',
         'LeftUpLeg': 'LeftLeg', 'LeftLeg': 'LeftFoot', 'LeftFoot': 'LeftToeBase',
         'RightUpLeg': 'RightLeg', 'RightLeg': 'RightFoot', 'RightFoot': 'RightToeBase'}
DIR_S = {'DEF-hips': 'DEF-spine.001', 'DEF-spine.001': 'DEF-spine.002', 'DEF-spine.002': 'DEF-spine.003', 'DEF-spine.003': 'DEF-neck',
         'DEF-neck': 'DEF-head', 'DEF-shoulder.L': 'DEF-upper_arm.L', 'DEF-upper_arm.L': 'DEF-forearm.L', 'DEF-forearm.L': 'DEF-hand.L',
         'DEF-shoulder.R': 'DEF-upper_arm.R', 'DEF-upper_arm.R': 'DEF-forearm.R', 'DEF-forearm.R': 'DEF-hand.R',
         'DEF-thigh.L': 'DEF-shin.L', 'DEF-shin.L': 'DEF-foot.L', 'DEF-foot.L': 'DEF-toe.L',
         'DEF-thigh.R': 'DEF-shin.R', 'DEF-shin.R': 'DEF-foot.R', 'DEF-foot.R': 'DEF-toe.R'}
CLIPS = {  # nome no jogo: (biblioteca, clipe, loop)
    'sprint': (0, 'Sprint_Loop', True), 'jog': (0, 'Jog_Fwd_Loop', True), 'walk': (0, 'Walk_Loop', True),
    'jump_start': (0, 'Jump_Start', False), 'jump_loop': (0, 'Jump_Loop', True), 'jump_land': (0, 'Jump_Land', False),
    'roll': (0, 'Roll', False), 'hit': (0, 'Hit_Chest', False), 'dance': (0, 'Dance_Loop', True),
    'idle2': (0, 'Idle_Loop', True), 'talk': (0, 'Idle_Talking_Loop', True), 'interact': (0, 'Interact', False),
    'slide_start': (1, 'Slide_Start', False), 'slide': (1, 'Slide_Loop', True), 'slide_exit': (1, 'Slide_Exit', False),
    'throw': (1, 'OverhandThrow', False), 'yes': (1, 'Yes', False), 'fold_arms': (1, 'Idle_FoldArms_Loop', True),
    'knockback': (1, 'Hit_Knockback', False), 'ninja_jump': (1, 'NinjaJump_Start', False),
}
FPS = 30
UE = {'DEF-hips': 'pelvis', 'DEF-spine.001': 'spine_01', 'DEF-spine.002': 'spine_02', 'DEF-spine.003': 'spine_03',
      'DEF-neck': 'neck_01', 'DEF-head': 'Head'}
for side, s2 in (('L', 'l'), ('R', 'r')):
    UE.update({f'DEF-shoulder.{side}': f'clavicle_{s2}', f'DEF-upper_arm.{side}': f'upperarm_{s2}', f'DEF-forearm.{side}': f'lowerarm_{s2}',
               f'DEF-hand.{side}': f'hand_{s2}', f'DEF-thigh.{side}': f'thigh_{s2}', f'DEF-shin.{side}': f'calf_{s2}',
               f'DEF-foot.{side}': f'foot_{s2}', f'DEF-toe.{side}': f'ball_{s2}'})
def sname(g, name):
    return name if name in g.byname else UE[name]

def trs_mat(t, q, s):
    M = np.eye(4); M[:3, :3] = R.from_quat(q).as_matrix() * s; M[:3, 3] = t; return M

def globals_of(g, pose=None):
    out = {}
    def rec(i, M):
        t, q, s = g.rest(i)
        if pose is not None:
            q = pose.get((i, 'rotation'), q); t = pose.get((i, 'translation'), t); s = pose.get((i, 'scale'), s)
        W = M @ trs_mat(t, q, s)
        out[i] = W
        for c in g.d['nodes'][i].get('children', []):
            rec(c, W)
    roots = [i for i in range(len(g.d['nodes'])) if i not in g.parent]
    for r0 in roots:
        rec(r0, np.eye(4))
    return out

def rot_of(M):
    U, _, Vt = np.linalg.svd(M[:3, :3]); Q = U @ Vt
    if np.linalg.det(Q) < 0: Q = -Q
    return Q

def align(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b)
    v = np.cross(a, b); c = np.dot(a, b)
    if np.linalg.norm(v) < 1e-8:
        return np.eye(3) if c > 0 else R.from_rotvec(np.pi * np.array([0, 0, 1])).as_matrix()
    return R.from_rotvec(v / np.linalg.norm(v) * np.arctan2(np.linalg.norm(v), c)).as_matrix()

dv = G(DAVI, need_bin=False)
libs = [G(p) for p in LIBS]
T = {n: dv.byname[n] for n in MAP}
Tg = globals_of(dv)
order = [n for n in MAP]  # já está do pai para o filho
hip_h_t = Tg[T['Hips']][1, 3]

out = {}
for game_name, (li, clip, loop) in CLIPS.items():
    g = libs[li]
    S = {n: g.byname[sname(g, MAP[n])] for n in MAP}
    Sg0 = globals_of(g)
    # alinhamento de repouso por osso (direção do osso fonte -> direção do osso alvo)
    A = {}
    for n in order:
        sn = MAP[n]
        if n in DIR_T:
            dt = Tg[dv.byname[DIR_T[n]]][:3, 3] - Tg[T[n]][:3, 3]
            ds = Sg0[g.byname[sname(g, DIR_S[sn])]][:3, 3] - Sg0[S[n]][:3, 3]
            A[n] = align(ds, dt)
        else:
            p = dv.parent.get(T[n]); pn = dv.d['nodes'][p]['name']
            A[n] = A.get(pn, np.eye(3))
    tracks = g.clip(clip)
    dur = max(v[0][-1] for v in tracks.values())
    nf = max(2, int(round(dur * FPS)) + 1)
    times = np.linspace(0, dur, nf)
    hip_h_s = Sg0[S['Hips']][1, 3]
    k = hip_h_t / hip_h_s
    qs = {n: [] for n in order}
    hip_pos = []
    for t in times:
        pose = {key: sample(v, t) for key, v in tracks.items()}
        Sg = globals_of(g, pose)
        Gt = {}
        for n in order:
            Ds = rot_of(Sg[S[n]]) @ rot_of(Sg0[S[n]]).T
            Gt[n] = Ds @ A[n].T @ rot_of(Tg[T[n]])
        for n in order:
            p = dv.parent[T[n]]; pn = dv.d['nodes'][p]['name']
            Pr = Gt[pn] if pn in Gt else rot_of(Tg[p])
            L = Pr.T @ Gt[n]
            qs[n].append(R.from_matrix(L).as_quat())
        # quadril: deslocamento do fonte (escala pela altura), em espaço do pai do alvo
        dpos = (Sg[S['Hips']][:3, 3] - Sg0[S['Hips']][:3, 3]) * k
        P = Tg[dv.parent[T['Hips']]]
        world = Tg[T['Hips']][:3, 3] + dpos
        loc = np.linalg.inv(P) @ np.append(world, 1.0)
        hip_pos.append(loc[:3])
    clipdata = {'duration': round(float(dur), 4), 'loop': loop, 'times': [round(float(x), 4) for x in times], 'q': {}, 'hips': []}
    for n in order:
        arr = np.array(qs[n])
        for i in range(1, len(arr)):
            if np.dot(arr[i], arr[i - 1]) < 0: arr[i] = -arr[i]
        clipdata['q'][n] = [round(float(x), 4) for x in arr.flatten()]
    clipdata['hips'] = [round(float(x), 5) for x in np.array(hip_pos).flatten()]
    out[game_name] = clipdata
    print(game_name, clip, round(dur, 2), nf)
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
