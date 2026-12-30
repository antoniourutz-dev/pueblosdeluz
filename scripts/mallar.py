"""Genera las dos superficies de visita desde el paquete LAZ y las huellas BTN.
Uso: python scripts/mallar.py /directorio/con/los/laz
Requiere numpy, scipy, shapely >= 2.1, pyproj, laspy y lazrs.
"""
from pathlib import Path
import gzip, json, struct, sys
import numpy as np
from scipy.spatial import cKDTree, Delaunay
from scipy.ndimage import map_coordinates, gaussian_filter, maximum_filter
import shapely
import laspy
from pyproj import Transformer

D = Path(__file__).resolve().parents[1] / 'dist'
F = Path(sys.argv[1])
N, R = 384, 212.5
dest = D / 'mallas'
dest.mkdir(exist_ok=True)

def nube(path, src):
    las = laspy.read(F / (path+'.laz'))
    lon, lat = Transformer.from_crs(las.header.parse_crs(),4326,always_xy=True).transform(las.x,las.y)
    # Convención del visor. X este, Y sur, Z cota en metros.
    x = (lon-src['lon'])*111319.49079*np.cos(np.deg2rad(src['lat']))
    y = (src['lat']-lat)*111319.49079
    mask = (np.abs(x)<R)&(np.abs(y)<R)
    return np.column_stack((x[mask],y[mask],np.asarray(las.z)[mask],np.asarray(las.classification)[mask]))

def terreno(mdt, laser, foto):
    def resid(a, umbral):
        x,y,z = a[:,:3].T
        dif = z-map_coordinates(mdt,[256+y/2,256+x/2],order=1)
        ok = abs(dif)<umbral
        ij = np.rint((a[ok,:2]+R)*N/(2*R)).astype('i')
        jj = ij[:,1]*(N+1)+ij[:,0]
        def grid(weights):
            return np.bincount(jj,weights=weights,minlength=(N+1)**2).reshape(N+1,N+1)
        num = grid(None)
        return grid(dif[ok])/np.maximum(num,1),num
    # Los puntos de la segunda campaña solo refinan el suelo si concuerdan con la cota.
    l,nl = resid(laser[laser[:,3]==2],.70)
    f,nf = resid(foto,.38)
    wl,wf = np.minimum(nl,2),np.minimum(nf/10,1)*.28
    filtro = lambda a: gaussian_filter(a,1.08)
    ajuste = filtro(wl*l+wf*f)/(.15+filtro(wl+wf))
    eje = np.linspace(-R,R,N+1)
    y,x = np.meshgrid(eje,eje,indexing='ij')
    q = map_coordinates(mdt,[256+y/2,256+x/2],order=1)
    base = gaussian_filter(q,1.05)+ajuste
    k = np.clip((R-np.maximum(abs(x),abs(y)))/8,0,1)
    z = q+k*(base-q)
    for edge in (z[0],z[-1],z[:,0],z[:,-1]):
        edge[:] = np.interp(eje,eje[::6],edge[::6])
    return np.rint((z-mdt[256,256])*100).astype('<i2'),int(nl.sum()),int(nf.sum())

def medir(i, name):
    s = json.load(gzip.open(D/'modelos'/f'{i}.bin'))
    mdt = np.cumsum(s['m2']).reshape(513,513)*.1
    origen = mdt[256,256]
    laser = nube(name+'-LiDAR',s)
    foto = nube(name+'-Fotogrametria-2022',s)
    z,sl,sf = terreno(mdt,laser,foto)
    def suelo(p):
        return origen+.01*map_coordinates(z,[(p[:,1]+R)*N/(2*R),(p[:,0]+R)*N/(2*R)],order=1,mode='nearest')
    def alturas(a):
        h = a[:,2]-suelo(a)
        a = a[(h>1.95)&(h<26),:3]
        return a,cKDTree(a[:,:2])
    fuentes = [alturas(laser[laser[:,3]==6]),alturas(foto)]
    cubiertas = []
    cantidad = tl = tf = 0
    casas = []
    for fid,(tipo,_,__,puntos) in enumerate(s['b']):
        p = np.array(puntos)/10
        if len(p)<3: continue
        poly = shapely.Polygon(p)
        if not poly.is_valid or poly.area<1 or not poly.exterior.is_ccw: continue
        if abs(p).min(axis=0).max()>R+20: continue
        casas.append(poly)
        ctr = p.mean(axis=0)
        if abs(p).max()>201.8 or fid==(78 if i==14 else 304) or ('edi_rel' in tipo and np.linalg.norm(ctr)<105): continue
        radio = np.linalg.norm(p-ctr,axis=1).max()+.02
        def recorte(a,tree):
            v = a[tree.query_ball_point(ctr,radio)]
            return v[shapely.contains_xy(poly,v[:,0],v[:,1])]
        l,f = [recorte(*par) for par in fuentes]
        if len(l)<5 or len(f)<8: continue
        q1,q2,q3 = np.percentile(l[:,2],[15,50,87])
        if q3-q1>6 or abs(np.median(f[:,2])-q2)>2.0: continue
        def criba(a):
            return a[(a[:,2]>=q1-.55)&(a[:,2]<=q3+.6)]
        l,f = criba(l),criba(f)
        if len(l)<5 or len(f)<8: continue
        # Triangulación de puntos interiores y del perímetro densificado.
        cont = np.round(np.array(poly.segmentize(1.7).exterior.coords)[:-1],2)
        a,b,c,d = poly.bounds
        xy = np.mgrid[a+.55:c:1.28,b+.55:d:1.28].reshape(2,-1).T
        xy = xy[shapely.contains_xy(poly.buffer(-.43),*xy.T)]
        puntos = np.concatenate((cont,xy))
        geom = shapely.Polygon(cont)
        if not geom.is_valid or len(puntos)<3: continue
        tris = Delaunay(puntos).simplices
        faces = shapely.polygons(puntos[tris])
        tris = tris[shapely.covers(geom,faces)&(shapely.area(faces)>1e-8)]
        # La Delaunay sin restricciones puede saltar un rincón cóncavo.
        # Completar la diferencia sin cruzar la parcela ni cerrar los patios.
        if abs(shapely.area(shapely.polygons(puntos[tris])).sum()-geom.area)>.0001:
            resto = geom.difference(shapely.union_all(shapely.polygons(puntos[tris])))
            lookup = {tuple(p):j for j,p in enumerate(puntos)}
            add = []
            for t in shapely.get_parts(shapely.constrained_delaunay_triangles(resto)):
                if t.area<1e-8: continue
                a = [lookup[k] for k in list(t.exterior.coords)[:3]]
                add.append(a if t.exterior.is_ccw else a[::-1])
            if add: tris = np.vstack((tris,add))
        if not len(tris) or abs(shapely.area(shapely.polygons(puntos[tris])).sum()-geom.area)>.001: continue
        def cota(a,peso,k):
            dist,ids = cKDTree(a[:,:2]).query(puntos,k=min(k,len(a)))
            w = np.exp(-dist**2/1.26)
            media = (w*a[:,2][ids]).sum(1)/np.maximum(w.sum(1),1e-10)
            return media,peso*np.minimum(1,w.sum(1)/(k*.32))
        cl,wl = cota(l,1.4,6)
        cf,wf = cota(f,1,18)
        # En esquinas sin observaciones, recuperar gradualmente la mediana de la cubierta.
        h = (cl*wl+cf*wf+q2*.085)/(wl+wf+.085)
        h = np.clip(h,q1-.18,q3+.23)
        alero = max(np.min(h[:len(cont)])-.045,origen-100)
        xyz = np.rint(np.c_[puntos,h-origen]*100).astype('<i2')
        if np.min(h-suelo(puntos))<1.6: continue
        cubiertas.append(struct.pack('<HHHHh',fid,len(cont),len(xyz),len(tris),round((alero-origen)*100))+xyz.tobytes()+tris.astype('<u2').tobytes())
        cantidad+=len(tris)
        tl+=len(l)
        tf+=len(f)
    # Máximos locales de la vegetación alta. Los centros y diámetros de copa son estimaciones.
    arboles = []
    pts = laser[laser[:,3]==5]
    copas = np.zeros((427,427))
    u,v = np.rint(pts[:,:2]+213).astype(int).T
    np.maximum.at(copas,(v,u),np.clip(pts[:,2]-suelo(pts),0,20))
    c = gaussian_filter(maximum_filter(copas,3),1.2)
    locs = np.argwhere((maximum_filter(c,7)==c)&(c>3.1))
    union = shapely.union_all(casas).buffer(.62)
    shapely.prepare(union)
    for v,u in sorted(locs,key=lambda vu:-c[tuple(vu)]):
        x,y = int(u-213),int(v-213)
        h = round(float(c[v,u]),1)
        if abs(x)>198 or abs(y)>198 or shapely.contains_xy(union,x,y): continue
        if any((x-a)**2+(y-b)**2<max(3.9,min(8,.63*h))**2 for a,b,_ in arboles): continue
        arboles.append((x,y,round(h*10)))
    head = struct.pack('<4sHHHHiiii',b'PDL7',i,N,len(cubiertas),len(arboles),sl,sf,tl,tf)
    data = head+z.tobytes()+np.array(arboles,dtype='<i2').tobytes()+b''.join(cubiertas)
    packed = gzip.compress(data,compresslevel=9,mtime=0)
    (dest/f'{i}.bin').write_bytes(packed)
    print(name,len(packed),'bytes',len(cubiertas),'cubiertas',cantidad,'triángulos',len(arboles),'copas',sl,sf,tl,tf,flush=True)

for i,name in ((14,'Entrerrios'),(44,'Vegaviana')):
    medir(i,name)
