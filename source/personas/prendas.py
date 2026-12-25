"""Marca en cada persona los vértices de su prenda de arriba (saco, camisa o chaqueta) para teñirla por peatón.
Uso: python source/personas/prendas.py [muestra.jpg]. Escribe dist/prendasPersonas.js.
Una isla de UV cuenta si la mueven el tronco o los brazos, no tiene el color de la cara y comparte el de la isla mayor.
Los uniformes (domicilios, obra, enfermería, vigilancia) y las prendas de varios colores conservan el suyo."""
import glob,gzip,io,json,os,re,struct,sys,numpy as np
from PIL import Image,ImageDraw
raiz=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','dist');FIJAS={'hombre03','hombre05','hombre17','mujer11'};lista=re.findall(r"\['(\w+)',\d,\d\]",open(raiz+'/modelosPersonas.js').read())
def leer(k):
    b=open(f'{raiz}/calle/{k}.bin','rb').read();b=gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b;n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'f4',5123:'u2',5125:'u4',5121:'u1'}[a['componentType']];m={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
        assert 'byteStride' not in v or v['byteStride']==np.dtype(t).itemsize*m
        q=np.frombuffer(B,t,a['count']*m,o).reshape(-1,m).astype('f8');return q/{'u1':255,'u2':65535}[t] if a.get('normalized') else q
    i=j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']];s=i.get('source',i.get('extensions',{}).get('EXT_texture_webp',{}).get('source'));v=j['bufferViews'][j['images'][s]['bufferView']];o=v.get('byteOffset',0)
    p=j['meshes'][0]['primitives'][0];A=p['attributes'];return [acc(A[q]) for q in('TEXCOORD_0','JOINTS_0','WEIGHTS_0')]+[acc(p['indices']).astype(int).reshape(-1,3),[j['nodes'][q]['name'] for q in j['skins'][0]['joints']],Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')]
def islas(uv,I):
    padre=np.arange(len(uv))
    def raiz_(a):
        while padre[a]!=a:padre[a]=padre[padre[a]];a=padre[a]
        return a
    for a,b,c in I:
        r=raiz_(a);padre[raiz_(b)]=r;padre[raiz_(c)]=r
    return np.array([raiz_(a) for a in range(len(uv))])
tabla={};hojas=[]
for k in lista:
    if not re.match(r'(hombre|mujer|oficina)',k) or k in FIJAS:continue
    uv,J,W,I,nombres,im=leer(k);px=np.asarray(im,float)/255;lin=px**2.2;H=px.shape[0];grupo=islas(uv,I)
    arriba=np.array([bool(re.match(r'(Spine|Chest|UpperArm|LowerArm|Shoulder|Abdomen|Torso|Clavicle)',q)) for q in nombres]);w=(W*arriba[J.astype(int)]).sum(1);cabeza=(W*np.array([q=='Head' for q in nombres])[J.astype(int)]).sum(1);cand=[]
    for g in np.unique(grupo):
        t=I[grupo[I[:,0]]==g]
        if not len(t):continue
        vs=np.unique(t);a,b=uv[vs].min(0),uv[vs].max(0);p,q=uv[t[:,1]]-uv[t[:,0]],uv[t[:,2]]-uv[t[:,0]];area=np.abs(p[:,0]*q[:,1]-p[:,1]*q[:,0]).sum()/2
        M=Image.new('L',(H,H));d=ImageDraw.Draw(M)
        for q in t:d.polygon([tuple(e*H) for e in uv[q]],fill=255)
        m=np.asarray(M)>0
        if not m.any():continue
        cand.append((area,g,w[vs].mean(),np.median(px[m],0),cabeza[vs].mean(),m,t))
    cara=max((q for q in cand if q[4]>.8),key=lambda q:q[0]);f=px[cara[5]];cara=np.median(f[(f[:,0]>f[:,2]*1.25)&(f[:,0]>.35)],0) if ((f[:,0]>f[:,2]*1.25)&(f[:,0]>.35)).sum()>500 else cara[3]
    tono=lambda c:c/max(c.sum(),1e-3);ropa=[q for q in cand if q[2]>.6 and q[0]>.0004 and np.abs(q[3]-cara).max()>.11];mayor=max(ropa,key=lambda q:q[0]);C=mayor[3]
    igual=[q for q in ropa if np.abs(q[3]-C).max()<.13 and np.abs(tono(q[3])-tono(C)).max()<.07];M=np.logical_or.reduce([q[5] for q in igual]);luz=float((lin[M]@[.2126,.7152,.0722]).mean())
    v=np.zeros(len(uv),bool)
    for q in igual:v[grupo==q[1]]=1
    # Tramos seguidos de vértices, como saltos: fuera, dentro, fuera…
    e=np.flatnonzero(np.diff(np.r_[False,v,False].astype(int)));tabla[k]=[round(luz,4),len(uv)]+np.diff(np.r_[0,e]).tolist();print(k,'islas',len(igual),'de',len(ropa),'vértices',int(v.sum()),'de',len(uv),'tramos',len(e)//2,'luz',round(luz,4))
    o=np.asarray(im).copy();b=M^np.roll(M,6,0)|M^np.roll(M,6,1);o[b]=(0,255,0);o=Image.fromarray(o).resize((300,300));ImageDraw.Draw(o).text((4,4),f'{k} {luz:.3f}',fill='white');hojas.append(o)
open(raiz+'/prendasPersonas.js','w').write('// Lo escribe source/personas/prendas.py: persona -> [luz media de la prenda, vértices, tramos alternos de vértices fuera y dentro].\nexport const prendas={\n'+',\n'.join(f" {k}:{json.dumps(v,separators=(',',':'))}" for k,v in tabla.items())+'\n}\n')
if len(sys.argv)>1:
    W=Image.new('RGB',(6*304,-(-len(hojas)//6)*304))
    for i,v in enumerate(hojas):W.paste(v,(i%6*304,i//6*304))
    W.save(sys.argv[1],quality=88)
