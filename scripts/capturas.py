"""Genera dist/huellas.mjs a partir de tres tomas originales CC BY 4.0 de HOLD.
Uso: python scripts/capturas.py DIRECTORIO_BVH. Requiere numpy y scipy.
Descargar en ese directorio S0_{slow,normal,fast}_walk_0.bvh de
https://github.com/rai-opensource/hold/tree/main/data/bvh/100_percent_scale
"""
import sys
import json
from pathlib import Path
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial.transform import Rotation

def posiciones(f, fin):
    stack, rig, base = [], {}, 0
    for line in f:
        s = line.split()
        if not s:
            continue
        if s[0] == 'MOTION':
            break
        if s[0] in ('ROOT', 'JOINT', 'End'):
            stack.append(s[1])
        if s[0] == 'OFFSET':
            offset = np.array(s[1:], dtype=float)
        if s[0] == 'CHANNELS':
            n = int(s[1])
            rig[stack[-1]] = (stack[-2] if len(stack)>1 else '', offset, base, n, ''.join(x[0] for x in s[-3:]))
            base += n
        if s[0] == '}':
            stack.pop()
    assert f.readline().startswith('Frames:')
    assert abs(float(f.readline().split()[-1])-1/120) < .000001
    data = np.loadtxt(f, max_rows=fin+1)
    p, r = {}, {}
    for name,(parent,offset,o,k,seq) in rig.items():
        rot = Rotation.from_euler(seq,data[:,o+k-3:o+k],degrees=True)
        pos = np.tile(offset,(len(data),1))
        if k == 6:
            pos += data[:,o:o+3]
        if parent:
            pos = r[parent].apply(pos)+p[parent]
            rot = r[parent]*rot
        p[name], r[name] = pos, rot
    return p

def paso(p,a,b):
    # Alinear el avance con Z local y retirar sólo el desplazamiento del cuerpo.
    root = p['Hips'][a:b+1]
    d = root[-1,:2]-root[0,:2]
    largo = np.linalg.norm(d)
    x,y = d/largo
    base = np.array([[-y,0,x],[x,0,y],[0,1,0]])
    t = np.linspace(0,1,b-a+1)
    pistas = {}
    for k,j in p.items():
        data = (j[a:b+1]-root.mean(0))@base
        data[:,2] -= (t-.5)*largo
        data[:,1] += root[:,2].mean()
        data -= (t[:,None]-.5)*(data[-1]-data[0])
        data[-1] = data[0]
        pistas[k] = CubicSpline(t,data,bc_type='periodic')(np.arange(48)/48)
    h = pistas['Hips']
    muestras = [h[:,0],h[:,1]-h[:,1].mean(),h[:,2]]
    for par in ('UpLeg','Arm'):
        u,v,w = (pistas['Left'+par]-pistas['Right'+par]).T
        muestras.extend([-np.arctan2(w,u),np.arctan2(v,u)])
    for lado in ('Left','Right'):
        def articulacion(k):
            return pistas[lado+k]
        rodilla = articulacion('Leg')
        pie = articulacion('Foot')
        talon,punta = (articulacion('Sole'+s+'_Estimated') for s in ('Heel','Toe'))
        suela = punta-talon
        giro = -np.arctan2(suela[:,1],np.linalg.norm(suela[:,[0,2]],axis=1))
        libre = np.minimum(punta[:,1],talon[:,1])
        muestras.extend([pie[:,0],pie[:,2]/largo,giro,libre-libre.min(),rodilla[:,0]])
        for i,j in [('Arm','ForeArm'),('ForeArm','Hand')]:
            v = articulacion(j)-articulacion(i)
            muestras.extend((v/np.linalg.norm(v,axis=1)[:,None]).T)
    return np.round(np.array(muestras).T*10000).astype(int).tolist()

clips = []
for k,a,b in [('slow',592,747),('normal',480,605),('fast',319,418)]:
    with (Path(sys.argv[1])/f'S0_{k}_walk_0.bvh').open() as f:
        clips.append(paso(posiciones(f,b),a,b))
texto = """// HOLD · RAI Institute y Boston Dynamics · CC BY 4.0.
// https://github.com/rai-opensource/hold · https://creativecommons.org/licenses/by/4.0/
// S0_slow_walk_0 592–747, S0_normal_walk_0 480–605 y S0_fast_walk_0 319–418 (índices desde cero).
// Coordenadas adaptadas, normalizadas y remuestreadas con scripts/capturas.py.
export const huellas="""
(Path(__file__).resolve().parents[1]/'dist'/'huellas.mjs').write_text(texto+json.dumps(clips,separators=(',',':'))+';\n')

