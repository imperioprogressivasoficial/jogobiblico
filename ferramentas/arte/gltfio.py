import json, struct
import numpy as np
from scipy.spatial.transform import Rotation as R

class G:
    def __init__(self, path, need_bin=True):
        b = open(path, 'rb').read()
        l = struct.unpack('<I', b[12:16])[0]
        self.d = json.loads(b[20:20 + l])
        self.bin = None
        if need_bin and len(b) > 20 + l:
            bl = struct.unpack('<I', b[20 + l:24 + l])[0]
            self.bin = b[28 + l:28 + l + bl]
        d = self.d
        self.parent = {}
        for i, n in enumerate(d['nodes']):
            for c in n.get('children', []):
                self.parent[c] = i
        self.byname = {n.get('name'): i for i, n in enumerate(d['nodes'])}

    def acc(self, i):
        a = self.d['accessors'][i]
        bv = self.d['bufferViews'][a['bufferView']]
        n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        dt = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5122: np.int16, 5120: np.int8}[a['componentType']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        stride = bv.get('byteStride')
        itemsize = np.dtype(dt).itemsize * n
        if stride and stride != itemsize:
            raw = np.frombuffer(self.bin, dtype=np.uint8, count=stride * a['count'], offset=off).reshape(a['count'], stride)[:, :itemsize]
            arr = np.frombuffer(raw.tobytes(), dtype=dt).reshape(a['count'], n)
        else:
            arr = np.frombuffer(self.bin, dtype=dt, count=n * a['count'], offset=off).reshape(a['count'], n)
        arr = arr.astype(np.float64)
        if a.get('normalized'):
            arr = arr / {np.uint8: 255, np.uint16: 65535, np.int8: 127, np.int16: 32767}[dt]
        return arr

    def rest(self, i):
        n = self.d['nodes'][i]
        t = np.array(n.get('translation', [0, 0, 0]), float)
        q = np.array(n.get('rotation', [0, 0, 0, 1]), float)
        s = np.array(n.get('scale', [1, 1, 1]), float)
        return t, q, s

    def chain(self, i):
        out = []
        while i is not None:
            out.append(i)
            i = self.parent.get(i)
        return out[::-1]

    def clip(self, name):
        for a in self.d['animations']:
            if a['name'] == name:
                tracks = {}
                for ch in a['channels']:
                    s = a['samplers'][ch['sampler']]
                    node = ch['target']['node']
                    tracks[(node, ch['target']['path'])] = (self.acc(s['input'])[:, 0], self.acc(s['output']), s.get('interpolation', 'LINEAR'))
                return tracks
        raise KeyError(name)

def sample(track, t):
    times, vals, interp = track
    if interp == 'CUBICSPLINE':
        vals = vals.reshape(len(times), 3, -1)[:, 1, :]
    if t <= times[0]:
        return vals[0]
    if t >= times[-1]:
        return vals[-1]
    k = np.searchsorted(times, t) - 1
    u = (t - times[k]) / (times[k + 1] - times[k])
    a, b = vals[k], vals[k + 1]
    if interp == 'STEP':
        return a
    if len(a) == 4:
        if np.dot(a, b) < 0:
            b = -b
        r = R.from_quat([a, b])
        from scipy.spatial.transform import Slerp
        return Slerp([0, 1], r)([u]).as_quat()[0]
    return a + (b - a) * u
