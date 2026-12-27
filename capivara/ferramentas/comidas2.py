"""Monta public/modelos/comidas2.glb: as comidas que chegam depois (o jogo abre sem esperar por elas).
Tudo feito aqui, com as mesmas peças de frutas.py.
Uso: python(bpy) comidas2.py pasta_poly_haven saida.glb pasta_temp"""
import os
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frutas.py'), encoding='utf8').read().split('def laranja(d):')[0], 'frutas.py', 'exec'))
F = 256
y, x = np.mgrid[0:F, 0:F] / F
def satura(d, s, b=1): g = d.mean(2, keepdims=True); return np.clip((g + (d - g) * s) * b, 0, 1)
def folha(nome, mat, comp, larg, curva, onda=0, n=8, m=5, fase=0, ponta=.75):
    u = np.linspace(0, 1, n); v = np.linspace(-1, 1, m); L = larg * np.sin(np.pi * np.clip(u * .96 + .03, 0, 1)) ** ponta
    X = L[:, None] * v[None]; Y = np.repeat((u * comp)[:, None], m, 1); Z = curva * (u[:, None] ** 1.6) * comp + .16 * np.abs(X) + onda * np.sin(u[:, None] * 19 + fase + v[None] * 2) * np.abs(v[None]) ** 2
    return grade(nome, np.dstack([X, Y, Z]), mat)
def bola(p, r, mat, seg=14, esc=(1, 1, 1), giro=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(5, seg // 2 + 1), radius=r, location=p, rotation=giro); o = bpy.context.object; o.scale = esc
    o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def poe(o, p=(0, 0, 0), g=(0, 0, 0), e=(1, 1, 1)): o.location = p; o.rotation_euler = g; o.scale = e; return o
def tinta(nome, claro, escuro, cel=6, sem=1, rel=2.2, rug=.5, k0=1.2, seg=5):
    k = ruido(F, F, cel, sem, seg); return material(nome, imagem(nome + '_cor', mix(cor(escuro), cor(claro), np.clip(k * k0 - .1, 0, 1))), imagem(nome + '_rel', normal(k, rel), True), rug)
verde = tinta('verde2', 0x86c94a, 0x3c8a2c, 6, 3, 2, .55); verde.use_backface_culling = False
cabo = material('cabo2', c=0x7a6a34, rug=.8)

# metades de fruta: a casca é uma cuia, e a cara cortada é um desenho
def metade(nome, contorno, casca, dentro, fundo=.8, extra=()):
    """contorno: (n, 2) fechado, em x e z. A cara cortada olha para a frente (-y)."""
    c = np.array(contorno); m = c.mean(0); Q = np.linspace(0, 1, 9); X = m[0] + Q[:, None] * (c[:, 0] - m[0])[None]; Z = m[1] + Q[:, None] * (c[:, 1] - m[1])[None]; lo, hi = c.min(0), c.max(0); w = (hi - lo).max()
    U = np.dstack([.5 + (X - (lo[0] + hi[0]) / 2) / w, .5 + (Z - (lo[1] + hi[1]) / 2) / w]); fr = grade('f', np.dstack([X, np.zeros_like(X), Z]), dentro, uv=U)
    ang = np.linspace(0, math.pi / 2, 9); s = np.cos(ang); X = m[0] + s[:, None] * (c[:, 0] - m[0])[None]; Z = m[1] + s[:, None] * (c[:, 1] - m[1])[None]; Y = np.repeat((np.sin(ang) * fundo * w / 2)[:, None], len(c), 1)
    return [fr, grade('c', np.dstack([X, Y, Z]), casca, True), *extra]
A = np.linspace(0, 2 * math.pi, 45)
# kiwi
rr = np.hypot(x - .5, y - .5) * 2; an = np.arctan2(y - .5, x - .5); k = ruido(F, F, 8, 5, 3); raios = .5 + .5 * np.sin(an * 22 + k * 3)
c = mix(cor(0x8fce3a), cor(0x5fa822), suave(.35, .95, rr) * .8 + raios * .18); c = mix(c, cor(0xdff0a4), suave(.42, .2, rr) if False else (1 - suave(.22, .36, rr + (raios - .5) * .10))); c = mix(c, cor(0xc9e87a), suave(.90, .95, rr) * .8)
sem_ = np.zeros((F, F))
for i in range(34):
    a = i / 34 * 6.283; q = .40 + .055 * (i % 2) + rng.uniform(-.015, .015); dx, dy = x - .5 - q / 2 * math.cos(a), y - .5 - q / 2 * math.sin(a); u_ = dx * math.cos(a) + dy * math.sin(a); v_ = -dx * math.sin(a) + dy * math.cos(a); sem_ = np.maximum(sem_, 1 - suave(.6, 1.1, np.hypot(u_ / .021, v_ / .010)))
c = mix(c, cor(0x1c130c), sem_); mk = material('kiwi', imagem('kiwi_cor', c), None, .25)
junta('kiwi', metade('k', [(.5 * math.cos(a), .46 * math.sin(a)) for a in A], tinta('kiwi_casca', 0xa87842, 0x74502a, 12, 6, 2, .85), mk, 1.05))
# abacate, com o caroço
ab = lambda a: (.36 * math.cos(a) * (1 - .24 * math.sin(a)), .50 * math.sin(a)); co = np.array([ab(a) for a in A]); w = max(np.ptp(co[:, 0]), np.ptp(co[:, 1])); px = (x - .5) * w; py = (.5 - y) * w; ra = np.hypot(px / (.36 * (1 - .24 * np.clip(py / .5, -1, 1))), py / .50); k = ruido(F, F, 6, 7, 4)
c = mix(cor(0xf6ee9c), cor(0xd3e06a), suave(.45, .86, ra + (k - .5) * .06)); c = mix(c, cor(0x86b83a), suave(.84, .97, ra)); mab = material('abacate', imagem('abacate_cor', c), None, .38)
junta('abacate', metade('a', co, tinta('abacate_casca', 0x4f8a34, 0x25501f, 16, 8, 3, .5), mab, 1.0, [bola((0, .015, -.13), .165, tinta('caroco', 0xa8653a, 0x6b3a1e, 5, 9, 1, .28), 22, (1, .8, 1.08))]))
# pera
k = ruido(F, F, 6, 14, 5); g = ruido(F, F, 70, 15, 2); c = mix(cor(0xd9dc52), cor(0x9fc43a), np.clip(k * 1.5 - .25, 0, 1)); c = mix(c, cor(0xf0a23c), suave(.55, .85, np.sin(np.pi * x) * .6 + k * .5) * .55); c = mix(c, cor(0xa5852f), suave(.72, .82, g) * .4); mpe = material('pera', imagem('pera_cor', c), None, .36)
z = np.linspace(0, 1, 26); r = np.interp(z, [0, .05, .14, .30, .45, .58, .70, .82, .92, .98, 1], [.03, .20, .335, .40, .372, .285, .215, .185, .145, .06, .012]); r = np.convolve(np.pad(r, 2, 'edge'), [.1, .2, .4, .2, .1], 'valid'); r[0] = .01; r[-1] = .01
junta('pera', [torno('p', z, r, mpe, 34), poe(torno('t', [0, .1, .2], [.022, .015, .021], cabo, 8), (0, 0, .955), (.16, .1, 0)), poe(folha('f', verde, .32, .10, .2, .01, 8, 5), (.01, 0, 1.03), (.2, 0, -1.1))])
# fatia de bolo de chocolate com creme e morango
def fatia(z0, z1, mat, R=1.0, t=math.radians(46), n=12):
    base = [(0.0, 0.0)] + [(R * math.cos(-t / 2 + t * i / n), R * math.sin(-t / 2 + t * i / n)) for i in range(n + 1)]; q = len(base); V = [(*p, z0) for p in base] + [(*p, z1) for p in base]; fa = [list(range(q))[::-1], [i + q for i in range(q)]] + [[i, (i + 1) % q, (i + 1) % q + q, i + q] for i in range(q)]
    me = bpy.data.meshes.new('b'); me.from_pydata(V, [], fa); o = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(o); me.materials.append(mat); bpy.context.view_layer.objects.active = o; b_ = o.modifiers.new('b', 'BEVEL'); b_.width = min(.022, (z1 - z0) * .4); b_.segments = 2; bpy.ops.object.modifier_apply(modifier='b')
    u = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name='UVMap'); u.name = 'UVMap'
    for l in me.loops: p = me.vertices[l.vertex_index].co; u.data[l.index].uv = (p.x * .9 + p.y * .4, p.z * .9 + p.y * .7 + .5)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=.7); return o
g = ruido(F, F, 44, 17, 2); k = ruido(F, F, 7, 18, 4); mbo = material('bolo', imagem('bolo_cor', mix(cor(0x8a4a26), cor(0x5a2a14), np.clip(k * .9 + g * .5 - .2, 0, 1))), imagem('bolo_rel', normal(g * 1.6, 3), True), .75); mcr = material('creme2', c=0xfff3e4, rug=.4); mch = material('cobertura', c=0x5b2a16, rug=.2)
ob = [fatia(0, .19, mbo), fatia(.19, .245, mcr, 1.012), fatia(.245, .43, mbo), fatia(.43, .50, mch, 1.018)]
for i in range(7): a = math.radians(-20 + 40 * i / 6); ob.append(bola((.93 * math.cos(a), .93 * math.sin(a), .525), .062, mcr, 12, (1, 1, .9)))
bolo_ = ob

# capim: um maço amarrado com um lacinho
k = ruido(F, F, 5, 12, 4); c = mix(cor(0xa9d95a), cor(0x3f9430), np.clip(y * .9 + k * .3 - .1, 0, 1)); mc = material('capim', imagem('capim_cor', c), None, .6); mc.use_backface_culling = False
ob = []
for i in range(46):
    a = i * 2.39996; r = .014 * math.sqrt(i); ab = .10 + .5 * (i / 46) * (.7 + .6 * rng.random()); L = .78 + .3 * rng.random()
    f = folha('f', mc, L, .021 + .008 * rng.random(), ab, 0, 7, 3, ponta=.55); f.rotation_euler = (math.pi / 2 - .06 - .16 * i / 46, 0, a + math.pi / 2); f.location = (r * math.cos(a), r * math.sin(a), 0); ob.append(f)
mf = material('fita', c=0xe8493f, rug=.55)
ob.append(torno('l', [.27, .285, .34, .355], [.118, .132, .134, .12], mf, 28))
for l in (-1, 1): ob.append(bola((l * .075, -.145, .315), .07, mf, 14, (1, .42, .62), (0, l * .35, 0)))
ob.append(bola((0, -.152, .312), .03, mf, 12))
junta('capim', ob)

# pão francês
k = ruido(F, F, 7, 20, 5); g = ruido(F, F, 40, 21, 2); corte = np.exp(-((x - .75) / .045) ** 2) * suave(.12, .24, y) * (1 - suave(.76, .88, y))
c = mix(cor(0xe9a54e), cor(0xb96a22), np.clip(k * 1.3 - .15, 0, 1)); c = mix(c, cor(0xf7dda6), np.clip(corte * (.8 + .5 * g), 0, 1)); mp = material('pao', imagem('pao_cor', c), imagem('pao_rel', normal(k * .9 + g * .5 + corte * .8, 2.6), True), .62)
t = np.linspace(0, 1, 26); r = .19 * np.sin(np.pi * np.clip(t * .97 + .015, 0, 1)) ** .42; r[0] = r[-1] = .004
def racha(R, Z, A):
    q = np.exp(-((A - 1.5 * np.pi) / .34) ** 2) * np.clip(np.sin(np.pi * Z) * 1.6 - .45, 0, 1); return R * (1 - .16 * q + .10 * np.exp(-((np.abs(A - 1.5 * np.pi) - .42) / .16) ** 2) * np.clip(np.sin(np.pi * Z) * 1.6 - .45, 0, 1)), Z, A
p = torno('p', t, r, mp, 40, racha); p.rotation_euler = (0, math.pi / 2, 0); bpy.context.view_layer.update(); p.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'Z')); junta('pao', [poe(p, (0, 0, 0), (0, math.pi / 2, 0), (.86, 1, 1))])

# ovo frito
k = ruido(F, F, 6, 30, 4); ra = np.hypot(x - .5, y - .5) * 2; c = mix(cor(0xffffff), cor(0xfff3dc), k); c = mix(c, cor(0xe7b066), suave(.86, 1, ra + (k - .5) * .16) * .75); mb = material('clara', imagem('clara_cor', c), None, .32); mg = material('gema', c=0xffb21c, rug=.16)
nA, nR = 49, 13; A = np.linspace(0, 2 * math.pi, nA); Q = np.linspace(0, 1, nR); borda = .44 + .035 * np.sin(A * 3 + .6) + .028 * np.sin(A * 5 + 2) + .012 * np.sin(A * 11)
Rr = Q[:, None] * borda[None]; alt = .062 * (1 - Q ** 5)[:, None] + .010 * np.sin(A * 7)[None] * (Q ** 3)[:, None]; P = np.dstack([Rr * np.cos(A)[None], Rr * np.sin(A)[None], alt]); P[:, -1] = P[:, 0]
U = np.dstack([.5 + .5 * Q[:, None] * np.cos(A)[None], .5 + .5 * Q[:, None] * np.sin(A)[None]]); cl = grade('c', P, mb, True, uv=U); ba = P[::-1].copy(); ba[..., 2] = 0
junta('ovo', [cl, grade('b', ba, mb, True, uv=U[::-1]), bola((.03, -.02, .055), .165, mg, 24, (1, 1, .62))])

# morango
k = ruido(F, F, 6, 40, 4); c = mix(cor(0xf2303a), cor(0xc7121f), np.clip(k * 1.1, 0, 1)); c = mix(c, cor(0xffb6a0), (1 - suave(.0, .05, y)) * .45); mm = material('morango', imagem('morango_cor', c), None, .26); ms = material('sementinha', c=0xf5cf66, rug=.5)
def morango(s=1.0, sem=0):
    z = np.linspace(0, 1, 20); r = .40 * np.sin(np.pi * np.clip(z * .72 + .02, 0, 1)) ** .8 * (1 - .10 * z); r[0] = .004; r[-1] = .02; l = [torno('m', z * .92, r, mm, 28)]
    for i in range(70):
        q = (i + .5) / 70; zz = .07 + .76 * q; a = i * 2.39996; rr = np.interp(zz / .92, z, r); inc = math.atan2(np.interp(zz / .92 + .03, z, r) - np.interp(zz / .92 - .03, z, r), .055)
        l.append(bola((rr * math.cos(a), rr * math.sin(a), zz), .017, ms, 6, (.75, .5, 1.25), (0, 0, a + math.pi / 2)))
    for i in range(8):
        f = folha('g', verde, .36, .085, .30, .01, 7, 3, i); l.append(poe(f, (0, 0, .87), (-.12 + .16 * (i % 2), 0, i / 8 * 6.283)))
    l.append(torno('t', [.86, .94, 1.0], [.026, .018, .021], cabo, 8)); return l
for o in morango(): o.scale = (.34, .34, .34); o.location = Vector(o.location) * .34 + Vector((.52, 0, .485)); bolo_.append(o)
junta('bolo', bolo_)
junta('morango', morango())

# uva
mu = tinta('uva', 0x8a4fc4, 0x4c1f7c, 5, 50, 1, .2); ob = []; i = 0
for cam, (z, q, R) in enumerate([(.06, 1, 0), (.17, 3, .07), (.29, 6, .135), (.41, 8, .19), (.53, 9, .225), (.65, 8, .20), (.75, 4, .10)]):
    for j in range(q):
        a = j / q * 6.283 + cam * .55; ob.append(bola((R * math.cos(a), R * math.sin(a), z + rng.uniform(-.015, .015)), .083 + rng.uniform(-.006, .006), mu, 12))
ob.append(torno('t', [.74, .86, .97], [.02, .015, .019], cabo, 8)); ob.append(poe(folha('f', verde, .34, .15, .15, .02, 8, 5), (.02, 0, .86), (.25, 0, -.7))); junta('uva', ob)

# milho
k = ruido(F, F, 9, 60, 3); mi = material('milho', imagem('milho_cor', mix(cor(0xffd543), cor(0xf3a71b), np.clip(k * 1.2 - .1, 0, 1))), None, .3)
z = np.linspace(0, 1, 70); r = .15 * np.clip((1 - z) * 5, 0, 1) ** .4 * (1 - .28 * z ** 2); r[-1] = .004
def graos(R, Z, A):
    fi = Z * 17; de = A * 13 / (2 * np.pi); g = np.abs(np.sin(np.pi * fi)) ** .45 * np.abs(np.sin(np.pi * de)) ** .45; return R * (.86 + .16 * g), Z, A
ob = [torno('m', z, r, mi, 52, graos)]
for i in range(7):
    f = folha('p', verde, .74 + .1 * (i % 2), .15, -.12 - .16 * (i % 3) / 2, .008, 9, 5, i); a = i / 7 * 6.283; ob.append(poe(f, (.10 * math.cos(a), .10 * math.sin(a), -.03), (math.pi / 2 - .16, 0, a - math.pi / 2)))
ob.append(torno('t', [-.14, -.05, 0, .03], [.045, .05, .10, .10], verde, 16)); junta('milho', ob)

# queijo: uma fatia com buracos de verdade
mq = tinta('queijo', 0xffd45e, 0xf6b52c, 5, 70, .8, .42); mq2 = tinta('queijo_dentro', 0xf2b338, 0xdc9420, 5, 71, .8, .5)
t = math.radians(52); n = 14; base = [(0, 0)] + [(math.cos(-t / 2 + t * i / n), math.sin(-t / 2 + t * i / n)) for i in range(n + 1)]; h = .46
V = [(*p, 0) for p in base] + [(*p, h) for p in base]; q = len(base); fa = [list(range(q))[::-1], [i + q for i in range(q)]] + [[i, (i + 1) % q, (i + 1) % q + q, i + q] for i in range(q)]
me = bpy.data.meshes.new('q'); me.from_pydata(V, [], fa); qj = bpy.data.objects.new('q', me); bpy.context.collection.objects.link(qj); me.materials.append(mq); me.materials.append(mq2)
bpy.context.view_layer.objects.active = qj; b = qj.modifiers.new('b', 'BEVEL'); b.width = .025; b.segments = 3; bpy.ops.object.modifier_apply(modifier='b')
for p, r in [((.42, -.21, .30), .09), ((.70, -.34, .16), .075), ((.60, -.29, .39), .05), ((.86, -.42, .33), .06), ((.45, .22, .2), .08), ((.75, .37, .3), .09), ((.55, .02, .46), .085), ((.80, .13, .46), .06), ((.78, -.14, .47), .05), ((1.0, .1, .2), .09), ((.99, -.2, .3), .06), ((.26, .0, .46), .05)]:
    e = bola(p, r, mq2, 16); bo = qj.modifiers.new('x', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = e; bo.solver = 'EXACT'; bpy.context.view_layer.objects.active = qj; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(e)
u = qj.data.uv_layers.new(name='UVMap') if not qj.data.uv_layers else qj.data.uv_layers[0]
for l in qj.data.loops: p = qj.data.vertices[l.vertex_index].co; u.data[l.index].uv = (p.x * .8 + p.z * .3, p.y * .8 + p.z * .6 + .5)
bpy.ops.object.select_all(action='DESELECT'); qj.select_set(True); bpy.context.view_layer.objects.active = qj; bpy.ops.object.shade_smooth_by_angle(angle=.7); junta('queijo', [qj])

# tigela de sopa
mt = material('louca', c=0x4b9fe0, rug=.22); mt2 = material('louca_dentro', c=0xfdf6e8, rug=.25); k = ruido(F, F, 8, 80, 4); mso = material('caldo', imagem('caldo_cor', mix(cor(0xffb03a), cor(0xf08a1c), k)), None, .2)
mce = material('rodela', c=0xff7a1a, rug=.4); mer = material('ervilha', c=0x6fbe3c, rug=.35); mma = material('macarrao', c=0xffe7a0, rug=.45)
ob = [torno('f', [0, 0, .03, .06, .17, .32, .44, .455, .45], [.002, .19, .19, .17, .33, .455, .50, .495, .478], mt, 40), torno('d', [.45, .40, .20, .13], [.478, .455, .30, .002], mt2, 40)]
A = np.linspace(0, 2 * math.pi, 41); Q = np.linspace(0, 1, 5); P = np.dstack([.462 * Q[:, None] * np.cos(A)[None], .462 * Q[:, None] * np.sin(A)[None], np.full((5, 41), .405)]); P[:, -1] = P[:, 0]; ob.append(grade('s', P, mso, True, uv=np.dstack([.5 + .5 * Q[:, None] * np.cos(A)[None], .5 + .5 * Q[:, None] * np.sin(A)[None]])))
for i in range(7): a = i * 2.4 + .3; r = .12 + .25 * ((i * .37) % 1); ob.append(poe(torno('r', [-.016, -.016, .016, .016], [.001, .068, .068, .001], mce, 16), (r * math.cos(a), r * math.sin(a), .415), (.18 * math.sin(i * 3), .15 * math.cos(i * 5), 0)))
for i in range(13): a = i * 2.39996 + 1; r = .06 + .10 * math.sqrt(i); ob.append(bola((min(.4, r) * math.cos(a), min(.4, r) * math.sin(a), .412), .029, mer, 10))
for i in range(9): a = i * 1.9 + .8; r = .08 + .28 * ((i * .61) % 1); ob.append(poe(bola((0, 0, 0), .05, mma, 8, (1, .3, .3)), (r * math.cos(a), r * math.sin(a), .412), (0, 0, a * 2.2), (1, .3, .3)))
for i in range(3): ob.append(poe(folha('v', verde, .13, .05, .2, .01, 5, 3, i), (.03, -.02, .425), (.1, 0, i * 2.1)))
junta('sopa', ob)

# arroz, feijão, ovo e salada
mpr = material('prato', c=0xfffaf0, rug=.2); map_ = material('prato_fio', c=0x4b9fe0, rug=.3)
g = ruido(F, F, 46, 90, 2); mar = material('arroz', imagem('arroz_cor', mix(cor(0xfffdf4), cor(0xeadfc4), suave(.45, .75, g) * .8)), imagem('arroz_rel', normal(g * 2.2, 4), True), .5)
g2 = ruido(F, F, 24, 91, 2); mfe = material('feijao', imagem('feijao_cor', mix(cor(0x7a3a22), cor(0x3f1a10), np.clip(g2 * 1.4 - .2, 0, 1))), imagem('feijao_rel', normal(g2 * 2, 4), True), .24); mfg = material('feijao_grao', c=0x6b2c1a, rug=.22); mto = material('tomate', c=0xe8392c, rug=.25)
ob = [torno('p', [0, 0, .02, .035, .075, .085, .075, .045, .04], [.002, .28, .29, .33, .50, .505, .492, .33, .002], mpr, 44), torno('q', [.0785, .0835, .0815, .0765], [.468, .487, .489, .470], map_, 44)]
def monte(mat, cx, cy, rx, ry, h, gira=0, sem=0):
    A = np.linspace(0, 2 * math.pi, 33); Q = np.linspace(0, 1, 12); w = 1 + .05 * np.sin(A * 3 + sem) + .035 * np.sin(A * 7 + sem * 2); w[-1] = w[0]; H = h * np.sqrt(np.clip(1 - Q ** 2.6, 0, 1))[:, None] * (1 + .05 * np.sin(A * 4 + sem)[None] * Q[:, None]); X = rx * Q[:, None] * (w * np.cos(A))[None]; Y = ry * Q[:, None] * (w * np.sin(A))[None]
    P = np.dstack([cx + X * math.cos(gira) - Y * math.sin(gira), cy + X * math.sin(gira) + Y * math.cos(gira), .04 + H]); P[:, -1] = P[:, 0]; return grade('m', P, mat, True, uv=np.dstack([.5 + X / rx * .48, .5 + Y / ry * .48]))
ob += [monte(mar, -.13, .02, .20, .25, .17, .1, 1), monte(mfe, .15, .10, .19, .19, .12, 0, 2)]
for i in range(20): a = i * 2.39996; q = math.sqrt((i + .5) / 20) * .86; ob.append(poe(bola((0, 0, 0), .026, mfg, 8), (.15 + .19 * q * math.cos(a), .10 + .19 * q * math.sin(a), .045 + .12 * math.sqrt(max(0, 1 - q ** 2.6))), (0, .3, a * 3), (1.25, .85, .8)))
for i in range(5): ob.append(poe(folha('v', verde, .24, .10, .28, .02, 7, 5, i), (.13, -.13, .05), (.12, 0, -2.6 + i * .5)))
for i in range(2): ob.append(poe(torno('t', [-.018, -.018, .018, .018], [.001, .078, .078, .001], mto, 20), (.09 + i * .13, -.23 + i * .06, .11), (.5, .25 - i * .3, 0)))
junta('prato', ob)

# tapioca dobrada, com queijo e coco
g = ruido(F, F, 60, 100, 2); k = ruido(F, F, 6, 101, 4); mta = material('tapioca', imagem('tapioca_cor', mix(mix(cor(0xffffff), cor(0xeee6d6), suave(.4, .8, g) * .55), cor(0xe2ae68), suave(.5, .78, k) * .8)), imagem('tapioca_rel', normal(g * .7 + k, 2), True), .7); mco = material('coco', c=0xfffefa, rug=.6)
ob = []; A = np.linspace(0, math.pi, 25); Q = np.linspace(0, 1, 9)
for l in (-1, 1):
    bo_ = .47 * (1 + .012 * np.sin(A * 9 + l)); X = Q[:, None] * (bo_ * np.cos(A))[None]; Z = Q[:, None] * (bo_ * np.sin(A))[None]; ab = .035 + .095 * (Z / .47) ** 1.1
    for e in (0, .032):
        P = np.dstack([X, l * (ab + e), Z]); U = np.dstack([.5 + X, Z + .1]); P = P if (l < 0) == (e > 0) else P[:, ::-1]; U = U if (l < 0) == (e > 0) else U[:, ::-1]; ob.append(grade('t', P, mta, uv=U))
    B = np.array([[[Px, l * (a_ + e), Pz] for Px, Pz, a_ in zip(X[-1], Z[-1], ab[-1])] for e in (0, .016, .032)]); B[1, :, 0] *= 1.02; B[1, :, 2] *= 1.02; ob.append(grade('b', B if l > 0 else B[:, ::-1], mta))
ob.append(torno('d', np.linspace(-.46, .46, 9), [.012] + [.05] * 7 + [.012], mta, 14)); ob[-1].rotation_euler = (0, math.pi / 2, 0)
mrq = tinta('recheio', 0xffd45e, 0xf6b52c, 6, 102, 1, .4)
for i in range(30): a = .10 + (i + .5) / 30 * 2.94; r = .455 + .03 * math.sin(i * 5); ob.append(poe(bola((0, 0, 0), .058, mrq if i % 2 else mco, 8), (r * math.cos(a), .06 * math.sin(i * 7) * math.sin(a), r * math.sin(a)), (i, i * 2, 0), (1.2, .8, .7)))
junta('tapioca', ob)

# pipoca
li = ((x * 10) % 1) < .5; mpi = material('caixinha', imagem('caixinha_cor', np.where(li[..., None], cor(0xe8392c), cor(0xfffaf0))), None, .6); mpo = tinta('estourada', 0xfffdf2, 0xffe7a8, 5, 110, 1.4, .6, 1.5)
def quadra(z, l, mat):
    n = 11; lado = np.linspace(-1, 1, n)[:-1]; C = np.array([(q, -1) for q in lado] + [(1, q) for q in lado] + [(-q, 1) for q in lado] + [(-1, -q) for q in lado] + [(-1, -1)]); return grade('c', np.array([[[a * r, b * r, zz] for a, b in C] for zz, r in zip(z, l)]), mat)
ob = [quadra([0, .0, .3, .6], [.001, .21, .245, .285], mpi), quadra([.6, .5], [.283, .27], mpi)]
for i in range(44):
    a = i * 2.39996; q = math.sqrt((i + .5) / 44); p = (.27 * q * math.cos(a), .27 * q * math.sin(a), .60 + .20 * (1 - q * q) + rng.uniform(-.02, .03))
    for j in range(3): d = rng.normal(size=3) * .028; ob.append(bola(tuple(np.array(p) + d), .043 + .012 * rng.random(), mpo, 7))
junta('pipoca', ob)

for o in list(bpy.data.objects):
    if o not in feitos: bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=False, export_yup=True, export_image_format='WEBP', export_image_quality=70)
print(round(os.path.getsize(OUT) / 1e6, 2), 'MB')
