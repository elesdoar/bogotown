"""Muros de barrio en relieve, para Blender: piezas con canto gastado, desportilles, poros y mortero con arena.
Uso: blender -b --python muros.py -- <carpeta> [nombre...]
Por piel escribe <nombre>_color.png (color con la oclusión del relieve, sin sol) y <nombre>_alto.png (altura, 16 bits).
Todo se repite sin costura. Las medidas son las de las piezas corrientes en Bogotá. Ninguna foto entra aquí."""
import bpy,sys,os,zlib,numpy as np
arg=sys.argv[sys.argv.index('--')+1:];SALE=os.path.abspath(arg[0]);PIDE=arg[1:]
N=1024;Y,X=np.mgrid[0:N,0:N]/N# Y crece hacia abajo, como en la imagen.
F=np.fft.fftfreq(N)*N;K=np.hypot(*np.meshgrid(F,F))
c=lambda h:(np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.)**2.2
paso=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mezcla=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
class Muro:
    def __init__(s,nombre):s.R=np.random.default_rng(zlib.crc32(nombre.encode()))
    def ruido(s,beta=1.6,lo=1,hi=512):
        a=np.where((K>=lo)&(K<=hi),1/np.maximum(K,1)**beta,0);n=np.real(np.fft.ifft2(np.fft.fft2(s.R.standard_normal((N,N)))*a));return np.clip((n-n.mean())/(n.std()*5)+.5,0,1)
    def rayas(s,n,eje,v):
        r=np.zeros_like(n)
        for i in range(v):r+=np.roll(n,i*2,eje)
        r/=v;return np.clip((r-r.mean())/(r.std()*5)+.5,0,1)
    def hiladas(s,lado,nx,ny,junta,tonos,pesos,mortero,trabazon=.5,torcido=.0016,sale=.004,canto=.006,hondo=.009,desportille=.5,poros=.5,quema=.25,tono=.09):
        """lado, junta, sale, canto y hondo en metros. Devuelve color lineal, altura en metros y las coordenadas de cada pieza."""
        R=s.R;wx=X+(s.ruido(1.9,3,60)-.5)*torcido*3;wy=Y+(s.ruido(1.9,3,60)-.5)*torcido*2
        j=np.floor(wy*ny).astype(int);J=j%ny;fy=wy*ny-j;des=J*trabazon%1;i=np.floor(wx*nx+des).astype(int);fx=wx*nx+des-i;I=i%nx
        g=lambda f:f[J,I];al=lambda a,b:g(R.uniform(a,b,(ny,nx)))
        # Cada pieza queda un poco corrida, ladeada y más o menos salida.
        ax=np.minimum(fx-al(-.006,.006),1-fx+al(-.006,.006))*lado/nx-junta/2;ay=np.minimum(fy-al(-.02,.02),1-fy+al(-.02,.02))*lado/ny-junta/2
        q=canto*1.5;d=q-np.hypot(np.maximum(q-ax,0),np.maximum(q-ay,0));d=np.where((ax<0)|(ay<0),np.minimum(ax,ay),d)# esquina redonda
        roto=paso(.60,.80,s.ruido(1.25,14,220))*desportille;d=d+(s.ruido(1.1,30)-.5)*.004-roto*.011
        m=paso(-.0006,.0009,d);cara=al(0,1)*sale+(fx-.5)*al(-.5,.5)*sale+(fy-.5)*al(-.5,.5)*sale*.6
        lomo=canto*(1-np.sqrt(np.clip(1-(1-np.clip(d/canto,0,1))**2,0,1)))*.55
        hoyo=paso(.70,.78,s.ruido(.75,60,330))*poros;grano=s.ruido(.6,60)
        pieza=hondo+cara-lomo-hoyo*.0022+(grano-.5)*.0011+(s.ruido(1.7,4,60)-.5)*.0016
        arena=s.ruido(.45,120);mor=(s.ruido(1.5,6,120)-.5)*.004+(arena-.5)*.0016+hondo*.12
        # Mortero que se embarra contra la pieza de abajo.
        mor=mor+paso(.56,.74,s.ruido(1.4,8,90))*hondo*.55
        h=np.where(m>.5,np.maximum(pieza,mor),mor*(1-m)+np.minimum(pieza,mor+.002)*m)
        t=R.choice(len(tonos),(ny,nx),p=np.array(pesos)/sum(pesos));v=1+R.normal(0,tono,(ny,nx))
        col=np.array([c(q) for q in tonos])[g(t)]*np.clip(g(v),.6,1.5)[...,None]
        # Puntas y bordes más tostados por el horno, manchas dentro de cada pieza y grano de arcilla.
        ex=np.minimum(fx,1-fx);tosta=g((R.uniform(0,1,(ny,nx))<.5)*1.)*paso(.28,.02,ex+(s.ruido(1.5,6,80)-.5)*.3)*quema
        col=col*(1-tosta)[...,None]*(.80+.4*s.ruido(1.5,3,60))[...,None]*(.84+.32*grano)[...,None]*(1-.45*hoyo)[...,None]
        vivo=paso(.004,.0,d)*m*paso(.45,.7,s.ruido(1.2,20,200));col=mezcla(col,np.clip(col*1.35+.02,0,1),vivo*.7)
        cm=c(mortero)*(.62+.76*arena)[...,None]*(.8+.4*s.ruido(1.6,3,60))[...,None]
        return mezcla(cm,col,m),h,(J,I,fx,fy,m,d)
    def chorreo(s,col,f,claro=0):# mugre y salitre que escurren
        t=paso(.52,.8,s.rayas(s.ruido(1.3,6,160),0,70))*f;col=col*(1-t*.6)[...,None]
        if claro:u=paso(.62,.8,s.ruido(1.5,3,50))*claro;col=mezcla(col,np.full(3,.62)*(.8+.4*s.ruido(.8,40))[...,None],u)
        return col
def tolete(s):# 24 x 6 cm con pega de 1 cm
    col,h,_=s.hiladas(2,8,28,.0105,['#b9715a','#ad664f','#c27d64','#a55d49','#b86d53','#c98a70'],[5,5,4,3,4,1],'#8d857b');return s.chorreo(col,.3,.12),h
def quemado(s):
    col,h,_=s.hiladas(2,8,28,.0115,['#9a6a52','#845846','#5d4038','#a87c62','#8c6250','#b48d70'],[6,4,1.6,3,5,1],'#7e776e',torcido=.003,sale=.006,desportille=.5,poros=.18,quema=.5);return s.chorreo(col,.36,.1),h
def bloque(s):# bloque n.º 5: 33 x 23 cm, estrías a lo largo y mortero embarrado
    col,h,(J,I,fx,fy,m,d)=s.hiladas(2,6,8,.017,['#c07850','#b56c46','#ca8860','#aa6444'],[5,4,3,2],'#9a958b',torcido=.0022,sale=.005,canto=.004,hondo=.010,desportille=.28,poros=0,quema=.18,tono=.09)
    k=np.cos(fy*2*np.pi*8);e=paso(-.5,.3,k);h=h-.0036*m*(1-e)*paso(.004,.012,d);col=col*(1-.24*m*(1-e))[...,None]
    b=paso(.44,.56,s.ruido(1.35,4,120))*paso(.011,.001,d+(s.ruido(1.2,10)-.5)*.02);b=np.maximum(b,paso(.86,.89,s.ruido(1.6,4,90)))
    col=mezcla(col,c('#a39d92')*(.7+.6*s.ruido(.6,60))[...,None],b*.9);h=np.maximum(h,(h.max()*.72+.003*s.ruido(1,30))*b);return s.chorreo(col,.3,.1),h
def tableta(s):# tableta vitrificada de 24 x 6 cm, pareja y a junta corrida
    col,h,_=s.hiladas(2,8,30,.007,['#8a4f3e','#7e4637','#955a47','#85493a'],[4,4,3,3],'#a49a8c',trabazon=0,torcido=.0004,sale=.0014,canto=.0025,hondo=.004,desportille=.18,poros=.12,quema=.3,tono=.06);return s.chorreo(col,.14),h
def juntaBlanca(s):
    col,h,_=s.hiladas(1.8,7,20,.0165,['#a85a44','#9c5140','#b2644c'],[4,3,2],'#d9d4c8',torcido=.0005,sale=.002,canto=.004,hondo=.005,desportille=.25,poros=.3,quema=.25,tono=.06);return s.chorreo(col,.16),h
def laja(s):# listones de piedra partida, largos y gruesos distintos
    R=s.R;filas=24;B=np.r_[0,np.cumsum(R.uniform(.55,1.5,filas))];B/=B[-1];wy=(Y+(s.ruido(1.8,3,40)-.5)*.004)%1
    f=np.clip(np.searchsorted(B,wy,side='right')-1,0,filas-1);ident=np.zeros((N,N),int);dx=np.ones((N,N));T=['#b7a08a','#a58d78','#c9b7a2','#94796a','#bfa594','#8a7a6e','#d3c5b2','#a98876'];tonos=[];k=0
    for q in range(filas):
        n=int(R.integers(5,10));C=np.sort((np.arange(n)+R.uniform(-.3,.3,n))/n%1);z=f==q;x=X[z];i=(np.searchsorted(C,x,side='right')-1)%n
        a=(x-C[i])%1;b=(C[(i+1)%n]-x)%1;dx[z]=np.minimum(a,b);ident[z]=k+i;k+=n
    dy=np.minimum(wy-B[f],B[f+1]-wy);al=lambda a,b:R.uniform(a,b,k)[ident];d=np.minimum(dx,dy)*1.5+(s.ruido(1.1,24)-.5)*.007
    m=paso(-.0002,.0028,d-.0012);veta=s.rayas(s.ruido(1.1,8,300),1,36);lasca=np.round(s.ruido(1.5,5,90)*7)/7
    h=m*(.006+al(0,.017)+(veta-.5)*.006+(lasca-.5)*.007+(s.ruido(.8,40)-.5)*.0025)-(1-m)*.004-.004*paso(.007,0,d)*m
    col=np.array([c(q) for q in T])[R.integers(0,len(T),k)[ident]]*al(.72,1.2)[...,None]*(.6+.8*veta)[...,None]*(.78+.44*s.ruido(1,10))[...,None]
    oxido=paso(.62,.78,s.ruido(1.5,3,70));col=mezcla(col,col*np.array([1.25,.86,.6]),oxido*.6);return mezcla(c('#4b443c')*(.6+.8*s.ruido(.6,60))[...,None],col,m),h
def canto(s):# filo de la placa: concreto rústico con la piedra a la vista
    R=s.R;P=R.uniform(0,1,(420,2));d1=np.full((N,N),9.);d2=d1.copy();ident=np.zeros((N,N),int)
    for k,(a,b) in enumerate(P):
        dx=np.abs(X-a);dy=np.abs(Y-b);d=np.hypot(np.minimum(dx,1-dx),np.minimum(dy,1-dy))*R.uniform(.8,1.25);n=d<d1;d2=np.where(n,d1,np.minimum(d2,d));ident=np.where(n,k,ident);d1=np.where(n,d,d1)
    o=(d2-d1)*.8+(s.ruido(1.2,20)-.5)*.006;v=(R.uniform(0,1,420)<.5)[ident];z=paso(.002,.014,o)*v;tono=R.choice(5,420)
    piedra=np.array([c(q) for q in('#8f877a','#a69c8c','#7c746a','#b3a998','#97836f')])[tono[ident]]*(.7+.6*s.ruido(1,14))[...,None]
    h=z*(.005+R.uniform(0,.009,420)[ident])+(s.ruido(1.4,4,160)-.5)*.004+(s.ruido(.5,90)-.5)*.0016;hueco=paso(.80,.86,s.ruido(1.1,25,160))*(1-z);h-=hueco*.002
    return mezcla(c('#a39b8d')*(.62+.7*s.ruido(1,10))[...,None],piedra,z)*(1-.4*hueco)[...,None],h
PIELES={'tolete':(tolete,2),'quemado':(quemado,2),'bloque':(bloque,2),'laja':(laja,1.5),'tableta':(tableta,2),'canto':(canto,.8),'juntaBlanca':(juntaBlanca,1.8)}
def imagen(nombre,a,datos,ruta=None,bits=8):
    i=bpy.data.images.new(nombre,a.shape[1],a.shape[0],float_buffer=True,is_data=datos);p=np.ones(a.shape[:2]+(4,),'f4');p[...,:3]=a if a.ndim==3 else a[...,None];i.pixels.foreach_set(p[::-1].ravel());i.update();return i
def escena(nombre,col,h,lado):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=int(os.environ.get("MUESTRAS",96));S.cycles.use_denoising=False;S.cycles.diffuse_bounces=2;S.cycles.max_bounces=2
    S.render.resolution_x=S.render.resolution_y=N;S.view_settings.view_transform='Standard';S.render.image_settings.color_depth='8';S.render.image_settings.file_format='PNG'
    # La malla se sale un poco del paño y se repite, para que el borde reciba la sombra del vecino.
    g=72;M=np.arange(-g,N+g+1);Q=len(M);xs=(M+.5)/N*lado;z=h[np.ix_(M%N,M%N)];V=np.empty((Q,Q,3),'f4');V[...,0]=xs[None,:];V[...,1]=lado-xs[:,None];V[...,2]=z
    i=np.arange(Q*Q).reshape(Q,Q);C=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1);m=bpy.data.meshes.new(nombre);n=(Q-1)**2
    m.vertices.add(Q*Q);m.vertices.foreach_set('co',V.ravel());m.loops.add(n*4);m.loops.foreach_set('vertex_index',C);m.polygons.add(n);m.polygons.foreach_set('loop_start',np.arange(n)*4);m.polygons.foreach_set('loop_total',np.full(n,4));m.update()
    o=bpy.data.objects.new(nombre,m);S.collection.objects.link(o);t=bpy.data.materials.new(nombre);t.use_nodes=True;T=t.node_tree;T.nodes.clear();L=T.links.new
    pos=T.nodes.new('ShaderNodeNewGeometry');esc=T.nodes.new('ShaderNodeVectorMath');esc.operation='SCALE';esc.inputs[3].default_value=1/lado;im=T.nodes.new('ShaderNodeTexImage');im.image=imagen(nombre+'c',np.clip(col,0,1),True);im.extension='REPEAT'
    dif=T.nodes.new('ShaderNodeBsdfDiffuse');sal=T.nodes.new('ShaderNodeOutputMaterial');L(pos.outputs['Position'],esc.inputs[0]);L(esc.outputs[0],im.inputs[0]);L(im.outputs[0],dif.inputs[0]);L(dif.outputs[0],sal.inputs[0]);m.materials.append(t)
    # Cielo parejo, con algo más de luz desde arriba. El sol lo pone el juego con el relieve.
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;W=w.node_tree;tc=W.nodes.new('ShaderNodeTexCoord');se=W.nodes.new('ShaderNodeSeparateXYZ');mr=W.nodes.new('ShaderNodeMapRange');a=.45
    mr.inputs[1].default_value=-1;mr.inputs[2].default_value=1;mr.inputs[3].default_value=1-a;mr.inputs[4].default_value=1+a;W.links.new(tc.outputs['Generated'],se.inputs[0]);W.links.new(se.outputs[1],mr.inputs[0]);W.links.new(mr.outputs[0],W.nodes['Background'].inputs[1]);W.nodes['Background'].inputs[0].default_value=(1,1,1,1)
    k=bpy.data.cameras.new('c');k.type='ORTHO';k.ortho_scale=lado;q=bpy.data.objects.new('c',k);q.location=(lado/2,lado/2,2);S.collection.objects.link(q);S.camera=q
    S.render.filepath=os.path.join(SALE,nombre+'_color.png');bpy.ops.render.render(write_still=True)
    a,b=np.percentile(h,[.3,99.7]);u=np.clip((h-a)/(b-a),0,1);i=imagen(nombre+'h',u,True);S.render.image_settings.color_mode='BW';S.render.image_settings.color_depth='16';i.file_format='PNG';S.view_settings.view_transform='Raw';i.save_render(os.path.join(SALE,nombre+'_alto.png'),scene=S);print('PIEL',nombre,'relieve',round((b-a)*1000,1),'mm',flush=True)
for n,(f,lado) in PIELES.items():
    if PIDE and n not in PIDE:continue
    col,h=f(Muro(n));escena(n,col,h,lado)
