"""Copas del follaje, modeladas hoja por hoja y vistas de frente, para dist/arbolado.webp.

blender -b --factory-startup --python source/copas/copas.py -- CARPETA [copa ...]

Cada copa es una rama de unos 3 m: horquillas, ramitas y hojas con el tamaño y el hábito de la especie
bogotana que más la usa en dist/arborizacion.js. Todo es geometría propia, sin fotos ni modelos ajenos.
La luz es casi pareja: sólo queda la oclusión entre hojas, porque el juego pone el sol encima.
"""
import math, random, sys
import bpy
from mathutils import Matrix, Vector

# hoja: 'simple', 'pinnada', 'aguja' o 'palmeada'. Largos en metros.
COPAS = {
    # Roble, nogal, cerezo, aliso, guayacán y sangregao: hoja simple, ovada, alterna.
    'simple': dict(hoja='simple', largo=.135, ancho=.40, n=11, vara=.34, cae=.15, lobulos=15, ramitas=96, px=504, semilla=11,
                   tonos=[(.075, .135, .030), (.115, .185, .042), (.175, .235, .060)]),
    # Urapán (Fraxinus chinensis) y acacias: hoja compuesta de folíolos en pares.
    'pinnada': dict(hoja='pinnada', largo=.25, ancho=.36, n=7, vara=.28, cae=.35, lobulos=15, ramitas=70, px=504, semilla=23,
                    tonos=[(.070, .140, .030), (.105, .185, .040), (.160, .235, .055)]),
    # Caucho, magnolio, cajeto y sauco: hoja grande, gruesa, con nervio claro.
    'ancha': dict(hoja='simple', largo=.20, ancho=.47, n=8, vara=.30, cae=.10, lobulos=14, ramitas=74, px=504, semilla=37,
                  tonos=[(.060, .120, .032), (.095, .165, .042), (.150, .215, .058)]),
    # Ciprés, pino y araucaria: ramillas de aguja.
    'aguja': dict(hoja='aguja', largo=.085, ancho=.10, n=26, vara=.42, cae=.05, lobulos=15, ramitas=110, px=152, semilla=41,
                  tonos=[(.040, .090, .042), (.060, .120, .052), (.095, .160, .066)]),
    # Sauce, falso pimiento y eucalipto: hoja angosta que cuelga.
    'colgante': dict(hoja='simple', largo=.17, ancho=.15, n=15, vara=.55, cae=1.25, lobulos=15, ramitas=90, px=152, semilla=53,
                     tonos=[(.095, .150, .050), (.140, .205, .070), (.205, .265, .095)]),
    # Yarumo: hoja palmeada con envés plateado.
    'palmeada': dict(hoja='palmeada', largo=.24, ancho=.30, n=5, vara=.26, cae=.10, lobulos=13, ramitas=44, px=152, semilla=67,
                     tonos=[(.110, .165, .105), (.190, .250, .180), (.330, .390, .310)]),
}


def lamina(v, f, base, eje, lado, normal, largo, ancho, cae):
    """Una hoja de seis caras: dos mitades en V, con la punta doblada hacia abajo."""
    o = len(v)
    perfil = [(0, .04), (.30, .92), (.62, .80), (1, .02)]
    for t, a in perfil:
        c = base + eje*(largo*t) - Vector((0, 0, 1))*(cae*largo*t*t*.45)
        for s in (-1, 0, 1):
            v.append(c + lado*(s*a*ancho*largo*.5) + normal*(abs(s)*a*ancho*largo*.16))
    for i in range(3):
        for s in range(2):
            a = o+3*i+s
            f.append((a, a+1, a+4, a+3))


def marco(eje, rnd):
    eje = eje.normalized()
    ref = Vector((0, 0, 1)) if abs(eje.z) < .9 else Vector((1, 0, 0))
    lado = eje.cross(ref).normalized()
    normal = lado.cross(eje).normalized()
    g = rnd.uniform(-.5, .5)
    return eje, lado*math.cos(g)+normal*math.sin(g), normal*math.cos(g)-lado*math.sin(g)


def ramita(p, rnd):
    """Malla de una ramita que crece hacia +Z, con sus hojas."""
    v, f = [], []
    for i in range(p['n']):
        t = (i+.6)/p['n']
        giro = i*2.39996 if p['hoja'] != 'pinnada' else (i*math.pi+(i//2)*1.35)
        nudo = Vector((.02*math.sin(5*t), .02*math.cos(4*t), p['vara']*t))
        abre = (1.25-.75*t)*rnd.uniform(.85, 1.15)
        eje = Vector((math.cos(giro)*math.sin(abre), math.sin(giro)*math.sin(abre), math.cos(abre)))
        e, l, n = marco(eje, rnd)
        L = p['largo']*rnd.uniform(.78, 1.12)*(1-.25*t)
        if p['hoja'] == 'simple':
            lamina(v, f, nudo+e*L*.12, e, l, n, L, p['ancho'], .35)
        elif p['hoja'] == 'aguja':
            for k in range(3):
                e2, l2, n2 = marco(e+l*(k-1)*.55, rnd)
                lamina(v, f, nudo, e2, l2, n2, L, p['ancho'], .1)
        elif p['hoja'] == 'pinnada':
            pares = 4
            for k in range(pares):
                q = nudo+e*L*(.28+.18*k)-Vector((0, 0, 1))*(.10*L*k*k/pares)
                for s in (-1, 1):
                    e2, l2, n2 = marco(e*.62+l*s, rnd)
                    lamina(v, f, q, e2, n.cross(e2).normalized(), n, L*.40, p['ancho'], .35)
            lamina(v, f, nudo+e*L*.86-Vector((0, 0, 1))*(.1*L), e, l, n, L*.42, p['ancho'], .35)
        else:
            c = nudo+e*L*.7
            for k in range(8):
                a = k*math.tau/8
                lamina(v, f, c, (l*math.cos(a)+e*math.sin(a)).normalized(), (e*math.cos(a)-l*math.sin(a)).normalized(), n, L*.62, p['ancho'], .5)
    m = bpy.data.meshes.new('ramita')
    m.from_pydata(v, [], f)
    m.update()
    return m


def material(nombre, tonos):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    azar = n.new('ShaderNodeObjectInfo')
    isla = n.new('ShaderNodeNewGeometry')
    suma = n.new('ShaderNodeMath'); suma.operation = 'ADD'
    mitad = n.new('ShaderNodeMath'); mitad.operation = 'MULTIPLY'; mitad.inputs[1].default_value = .5
    l.new(azar.outputs['Random'], suma.inputs[0]); l.new(isla.outputs['Random Per Island'], suma.inputs[1])
    l.new(suma.outputs[0], mitad.inputs[0])
    rampa = n.new('ShaderNodeValToRGB')
    r = rampa.color_ramp
    r.elements[0].position, r.elements[1].position = .12, .92
    r.elements[0].color, r.elements[1].color = (*tonos[0], 1), (*tonos[2], 1)
    r.elements.new(.5).color = (*tonos[1], 1)
    l.new(mitad.outputs[0], rampa.inputs[0])
    dif, tra, mez, sal = (n.new(t) for t in ('ShaderNodeBsdfDiffuse', 'ShaderNodeBsdfTranslucent', 'ShaderNodeMixShader', 'ShaderNodeOutputMaterial'))
    mez.inputs[0].default_value = .34
    for s in (dif, tra):
        l.new(rampa.outputs[0], s.inputs['Color'])
    l.new(dif.outputs[0], mez.inputs[1]); l.new(tra.outputs[0], mez.inputs[2]); l.new(mez.outputs[0], sal.inputs[0])
    return m


def corteza():
    m = bpy.data.materials.new('corteza')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    d, s = n.new('ShaderNodeBsdfDiffuse'), n.new('ShaderNodeOutputMaterial')
    d.inputs['Color'].default_value = (.115, .085, .055, 1)
    l.new(d.outputs[0], s.inputs[0])
    return m


def copa(nombre, p, destino):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    esc = bpy.context.scene
    rnd = random.Random(p['semilla'])
    hojas, palo = material('hojas', p['tonos']), corteza()
    mallas = [ramita(p, rnd) for _ in range(6)]
    for m in mallas:
        m.materials.append(hojas)
    curva = bpy.data.curves.new('ramas', 'CURVE')
    curva.dimensions = '3D'; curva.bevel_depth = 1; curva.bevel_resolution = 1

    def rama(puntos, r0, r1):
        s = curva.splines.new('POLY'); s.points.add(len(puntos)-1)
        for i, q in enumerate(puntos):
            s.points[i].co = (*q, 1); s.points[i].radius = r0+(r1-r0)*i/(len(puntos)-1)

    def arco(a, b, comba, k=7):
        m = (a+b)/2+comba
        return [a*(1-t)**2+m*(2*t*(1-t))+b*t*t for t in (i/k for i in range(k+1))]

    base = Vector((0, 0, -.80))
    # Lóbulos desiguales: dan un contorno de grupos de hojas con cielo entre ellos, no una bola.
    centros = []
    for i in range(p['lobulos']):
        a = i*2.39996+p['semilla']
        f = math.sqrt((i+.35)/p['lobulos'])
        r = 1.06*f*rnd.uniform(.74, 1.16)
        centros.append((Vector((math.cos(a)*r, rnd.uniform(-.45, .45)*(1-.5*f), math.sin(a)*r*.92)), rnd.uniform(.40, .54)*(1-.36*f)))
    # Brotes sueltos que se salen del contorno, cada uno con pocas hojas.
    for i in range(9):
        a = i*math.tau/9+rnd.uniform(-.3, .3)
        r = rnd.uniform(1.12, 1.42)
        centros.append((Vector((math.cos(a)*r, rnd.uniform(-.2, .2), math.sin(a)*r*.92)), rnd.uniform(.17, .27)))
    for c, R in centros:
        nudo = base*.45+Vector((c.x*.18, c.y*.2, 0))
        rama(arco(base, nudo, Vector((c.x*.05, 0, 0)), 4), .013, .011)
        eje = arco(nudo, c, Vector((-c.x*.12, 0, .16)))
        rama(eje, .012, .006)
        # Las ramitas siguen el área del lóbulo: los pequeños no quedan macizos.
        n = max(9, round(p['ramitas']*(R/.47)**2*.92))
        for j in range(n):
            z = 1-2*(j+.5)/n
            g = j*2.39996+rnd.uniform(-.3, .3)
            s = math.sqrt(1-z*z)
            d = Vector((math.cos(g)*s, math.sin(g)*s, z))
            if d.z < -.55 and rnd.random() < .6:
                continue
            q = c+d*R*rnd.uniform(.30, .98)
            if j % 3 == 0:
                rama(arco(eje[4+j % 4], q, Vector((0, 0, .05)), 4), .005, .002)
            sale = (d+Vector((0, 0, .45-p['cae']))+Vector((rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), rnd.uniform(-.2, .2)))).normalized()
            o = bpy.data.objects.new('r', mallas[rnd.randrange(6)])
            e = rnd.uniform(.72, 1.08)
            o.matrix_world = Matrix.Translation(q) @ sale.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(rnd.uniform(0, 6.28), 4, 'Z') @ Matrix.Scale(e, 4)
            esc.collection.objects.link(o)
    curva.materials.append(palo)
    esc.collection.objects.link(bpy.data.objects.new('ramas', curva))

    bpy.context.view_layer.update()
    # Encuadre: la copa llena la casilla y conserva un borde libre para los niveles de la textura.
    lim = [1e9, -1e9, 1e9, -1e9]
    for o in esc.objects:
        if o.type != 'MESH':
            continue
        for w in list(o.data.vertices)[::7]:
            q = o.matrix_world @ w.co
            lim = [min(lim[0], q.x), max(lim[1], q.x), min(lim[2], q.z), max(lim[3], q.z)]
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'
    cam.ortho_scale = max(lim[1]-lim[0], lim[3]-lim[2])*1.035
    oc = bpy.data.objects.new('cam', cam)
    oc.location = ((lim[0]+lim[1])/2, -12, (lim[2]+lim[3])/2); oc.rotation_euler = (math.pi/2, 0, 0)
    esc.collection.objects.link(oc); esc.camera = oc
    mundo = bpy.data.worlds.new('m'); mundo.use_nodes = True
    fondo = mundo.node_tree.nodes.get('Background') or mundo.node_tree.nodes.new('ShaderNodeBackground')
    fondo.inputs[0].default_value = (1, 1, 1, 1); fondo.inputs[1].default_value = 1.05
    esc.world = mundo
    sol = bpy.data.lights.new('sol', 'SUN'); sol.energy = 1.5; sol.angle = 1.2
    os_ = bpy.data.objects.new('sol', sol); os_.rotation_euler = (.62, .22, 0); esc.collection.objects.link(os_)
    esc.render.engine = 'CYCLES'; esc.cycles.device = 'CPU'; esc.cycles.samples = 40
    esc.cycles.use_denoising = False; esc.cycles.max_bounces = 5; esc.cycles.seed = 1
    esc.render.film_transparent = True
    esc.render.resolution_x = esc.render.resolution_y = p['px']*2
    esc.render.image_settings.file_format = 'PNG'; esc.render.image_settings.color_mode = 'RGBA'
    esc.view_settings.view_transform = 'Standard'
    esc.render.filepath = f'{destino}/{nombre}.png'
    bpy.ops.render.render(write_still=True)


args = sys.argv[sys.argv.index('--')+1:]
for nombre in args[1:] or COPAS:
    copa(nombre, COPAS[nombre], args[0])
    print('lista', nombre, flush=True)
