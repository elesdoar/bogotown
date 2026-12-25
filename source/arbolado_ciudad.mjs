// Pone los árboles reales de la ciudad donde source/urbana/sectores.py los había sembrado al azar: posición,
// altura y especie del censo del Jardín Botánico (Arbolado Urbano, SIGAU), también en andenes y separadores.
//   node source/arbolado_ciudad.mjs CACHE            baja el censo a CACHE si no está, y siembra
//   node source/arbolado_ciudad.mjs CACHE --seco     sólo cuenta
//   node source/arbolado_ciudad.mjs CACHE --quitar   retira lo suyo (los árboles al azar no vuelven)
// Lo que añade va etiquetado en la celda: [x, z, altura, variante, perfil, 'censo']. Es idempotente.
// No toca la parte de dist/ciudad/ que ya salió del censo (arbolado.py), ni lo que puso otro guion con su
// etiqueta o su registro. Donde el censo no llegó (predios cerrados, borde rural) se queda lo que había.
//
// Las celdas con un lugar modelado (sedes.js) quedan como están: su arbolado se revisó a mano junto con sus
// lagos, parqueaderos y senderos, que la celda no conoce, y tienen un tope de triángulos propio.
//
// Fluidez: LIBRE es lo que gastaban en árboles nueve de cada diez celdas antes de este guion. Ninguna pasa de ahí
// o de lo que ya gastaba. Primero van los altos, que son los que se ven.
// Después: node source/al_dia.mjs.
import {execFile,spawn} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {gunzipSync,gzipSync} from 'node:zlib'
import {RAIZ,Rejilla,aJuego,caja,celdaDe,escribirCelda,leerCelda} from './parques/comun.mjs'
import {forma,perfil} from './esperanza/especies.mjs'
import {arbolesLibres} from '../dist/arbolesLibres.js'
import {caminosTM} from '../dist/caminosTM.js'
import {estacionesTM} from '../dist/pisoTM.js'
const [cache,...op]=process.argv.slice(2),seco=op.includes('--seco'),quitar=op.includes('--quitar')
if(!cache)throw Error('Falta la carpeta de caché')
const parte=op.find(a=>a.startsWith('--parte='))?.slice(8).split('/').map(Number)
// TOPE: árboles por celda en las laderas, el de source/vacios/arbolar.mjs.
const LIBRE=[2500,4000,28000],TOPE=258,ETIQUETA='censo',PAGINA=50000
const URL_CENSO='https://geoportal.jbb.gov.co/agc/rest/services/IDECA/CensoArbol/FeatureServer/0/query'

async function pedir(q){
 const {stdout}=await promisify(execFile)('curl',['-sfLS','--compressed','--max-time','120','--retry','2',URL_CENSO+'?'+new URLSearchParams({...q,f:'json'})],{maxBuffer:1<<28})
 const d=JSON.parse(stdout);if(d.error||d.exceededTransferLimit&&!q.resultRecordCount)throw Error('Censo: '+JSON.stringify(d.error??'página incompleta'))
 return [stdout,d]
}
async function censo(){
 mkdirSync(cache,{recursive:true})
 const [,u]=await pedir({where:'1=1',orderByFields:'OBJECTID DESC',resultRecordCount:1,outFields:'OBJECTID',returnGeometry:false}).catch(e=>{
  if(existsSync(cache+'/completo'))return [0,null]
  throw e
 })
 const ultimo=u?u.features[0].attributes.OBJECTID:+readFileSync(cache+'/completo','utf8'),paginas=Math.floor(ultimo/PAGINA)+1
 const faltan=[...Array(paginas).keys()].filter(k=>!existsSync(`${cache}/p${k}.json.gz`))
 await Promise.all([0,1,2,3].map(async()=>{
  for(let k;(k=faltan.shift())!==undefined;){
   const [t]=await pedir({where:`OBJECTID>${k*PAGINA} AND OBJECTID<=${(k+1)*PAGINA}`,outFields:'OBJECTID,Nombre_Esp,Altura_Total',returnGeometry:true,outSR:4326,geometryPrecision:7})
   writeFileSync(`${cache}/p${k}.json.gz`,gzipSync(t,{level:4}))
  }
 }))
 writeFileSync(cache+'/completo',String(ultimo))
 const celdas=new Map(),n={leidos:0,sinPunto:0,sinAltura:0,bajos:0}
 for(let k=0;k<paginas;k++)for(const {attributes:a,geometry:g} of JSON.parse(gunzipSync(readFileSync(`${cache}/p${k}.json.gz`))).features){
  n.leidos++
  if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y)){n.sinPunto++;continue}
  const h=a.Altura_Total,[x,z]=aJuego(g.x,g.y)
  if(!(h>0&&h<=65)){n.sinAltura++;continue}
  if(h<1.5){n.bajos++;continue}
  const id=celdaDe(x,z);if(!celdas.has(id))celdas.set(id,[])
  celdas.get(id).push([x,z,h,(a.Nombre_Esp??'').trim()])
 }
 return [celdas,n]
}

// Árboles que otros guiones pusieron mirando la aérea, los planos u OSM: no son del relleno al azar.
const ajenos=new Set()
{
 const llave=a=>a[0]+','+a[1]+','+a[2],anotar=o=>{
  if(Array.isArray(o)){if(o.length>=4&&o.length<7&&o.every(v=>v===null||typeof v!=='object')&&typeof o[0]==='number')ajenos.add(llave(o));else o.forEach(anotar)}
  else if(o&&typeof o==='object')Object.values(o).forEach(anotar)
 }
 for(const d of ['source/parques/datos/','source/predios/datos/','source/urbana/datos/'])for(const f of readdirSync(RAIZ+d)){
  if(!/^(aplicado_|registro|.*arboles).*\.json$/.test(f))continue
  anotar(JSON.parse(readFileSync(RAIZ+d+f,'utf8')))
 }
}
const borde=new Set(JSON.parse(readFileSync(RAIZ+'source/urbana/datos/borde_celdas.json','utf8')).map(c=>c.join('_')))
const alAzar=(id,a)=>a.length===4&&a[3]<6&&!borde.has(id)&&!ajenos.has(a[0]+','+a[1]+','+a[2])

// Triángulos de un árbol de dist/arborizacion.js en los niveles 0 (lejos), 1 y 2 (cerca).
const costo=([,,h,t])=>t===8?[4,4,6]:t===6?[22,48,64]:h<6?[10,16,90]:[10,16,150]
const gasto=l=>l.map(costo).reduce((s,c)=>s.map((v,k)=>v+c[k]),[0,0,0])
const metros=r=>r.map(([x,z])=>[x/10,z/10]),memoria=new Map()
const leer=id=>{if(!memoria.has(id))memoria.set(id,leerCelda(id));return memoria.get(id)}
const [real,cuenta]=await censo()
const total={celdas:0,conSede:0,alAzar:0,quitados:0,conservados:0,censo:0,puestos:0,corridos:0,sinSitio:0,juntos:0,tope:0,maximo:0},especies={}
const ids=['dist/ciudad/urbana/','dist/ciudad/norte/'].flatMap(c=>readdirSync(RAIZ+c)).filter(f=>/^-?\d+_-?\d+\.bin$/.test(f)).map(f=>f.slice(0,-4))
 .sort((a,b)=>{const [p,q]=a.split('_').map(Number),[r,s]=b.split('_').map(Number);return p-r||q-s})
const cambios=new Map()
// Por donde anda la gente entre la calle y las estaciones de TransMilenio.
const pasos=estacionesTM.flatMap(e=>(caminosTM[e.id]??[]).flatMap(([,ramas])=>ramas.map(([,,q])=>{
 const l=[];for(let i=0;i<q.length;i+=3)l.push([e.x+q[i]/10,e.z+q[i+1]/10]);return l
}))).filter(l=>l.length>1)
// Seis procesos, cada uno con una franja de la ciudad. Sólo el principal escribe, cuando todos leyeron.
const PARTES=6
if(!parte){
 const {preparar}=await import('./prueba_carga.mjs'),w=await preparar(false),{prepararSede,conjuntoDe}=await w.cargar('sedes')
 // Las casas de barrio (cargarPiel) y las rejas (solidosPorteria) cubren media ciudad por programa: no son un lugar.
 // Sin navegador, las casas no abren sus láminas y avisan por cada una: aquí sólo importa qué celdas tienen sede.
 const aviso=console.warn,fallo=console.error;console.warn=console.error=()=>{}
 for(const id of ids)await prepararSede(id)
 console.warn=aviso;console.error=fallo
 writeFileSync(cache+'/sedes.json',JSON.stringify(ids.filter(id=>conjuntoDe(id)?.some(({mod})=>!mod.cargarPiel&&!mod.solidosPorteria))));await w.limpiar()
}
const conSede=new Set(JSON.parse(readFileSync(cache+'/sedes.json','utf8')))
if(!parte)await Promise.all([...Array(PARTES).keys()].map(k=>new Promise((si,no)=>{
 const h=spawn(process.execPath,[fileURLToPath(import.meta.url),cache,...op,`--parte=${k}/${PARTES}`],{stdio:['ignore','ignore','inherit']})
 h.on('exit',c=>c?no(Error('Falló la parte '+k)):si())
})))
if(!parte)for(let k=0;k<PARTES;k++){
 const r=JSON.parse(readFileSync(`${cache}/parte${k}.json`,'utf8'))
 for(const [id,a] of r.cambios)cambios.set(id,a)
 for(const q in r.total)total[q]=q==='maximo'?Math.max(total[q],r.total[q]):total[q]+r.total[q]
 for(const q in r.especies)especies[q]=(especies[q]??0)+r.especies[q]
}
for(const id of parte?ids.slice(Math.floor(ids.length*parte[0]/parte[1]),Math.floor(ids.length*(parte[0]+1)/parte[1])):[]){
 const d=leer(id),[i,j]=id.split('_').map(Number),otros=d[3].filter(a=>a[5]!==ETIQUETA)
 if(quitar){cambios.set(id,otros);continue}
 const vecinas=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)vecinas.push((i+a)+'_'+(j+b))
 const cerca=vecinas.flatMap(v=>real.get(v)??[])
 // Lo que nació al azar se va sólo si el censo pasó por ahí.
 const censado=(x,z)=>cerca.some(q=>Math.abs(q[0]-x)<45&&Math.abs(q[1]-z)<45)
 const azarosos=otros.filter(a=>alAzar(id,a)),fuera=new Set(azarosos.filter(a=>censado(a[0]/10,a[1]/10)))
 const quedan=otros.filter(a=>!fuera.has(a)),mios=real.get(id)??[]
 if(conSede.has(id)){total.conSede++;cambios.set(id,d[3]);continue}
 total.celdas++;total.alAzar+=azarosos.length;total.quitados+=fuera.size;total.conservados+=azarosos.length-fuera.size;total.censo+=mios.length
 const nuevos=[]
 if(mios.length){
  // 1 = no cabe un tronco: calzada, andén pegado al bordillo, edificio, agua, sendero, cancha y cruces.
  const R=new Rejilla(vecinas,1),no=k=>{R.g[k]=1}
  for(const v of vecinas){
   const c=leer(v);if(!c)continue
   for(const e of c[1])if(Array.isArray(e[3])&&e[3].length>2){const r=metros(e[3]);R.poligono([r],no);R.banda([...r,r[0]],1.4,no)}
   for(const [t,r] of c[2])if(t>=3&&t<=5)R.poligono([metros(r)],no);else if(t>=6)R.banda(metros(r),[.9,1.2,2.5,1.3,3.3][t-6]+.5,no)
   for(const q of c[0])if(!(q[6]>0))R.banda(metros(q[3]),q[0]/200+.9,no)
   for(const r of c[4]??[])if(Array.isArray(r)&&Array.isArray(r[0]))R.banda(metros(r),.8,no)
   for(const [,x,z] of c[5]??[])R.banda([[x/10,z/10],[x/10,z/10]],4,no)
  }
  for(const l of pasos)if(l.some(q=>Math.hypot(q[0]-256*i,q[1]+115-256*j)<600))R.banda(l,1.3,no)
  const cubos=new Map(),cubo=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8)
  const poner=(x,z,r)=>{const k=cubo(x,z);if(!cubos.has(k))cubos.set(k,[]);cubos.get(k).push([x,z,r])}
  const libre=(x,z,r)=>{
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const q of cubos.get((Math.floor(x/8)+u)+','+(Math.floor(z/8)+v))??[])if(Math.hypot(q[0]-x,q[1]-z)<Math.min(r,q[2]))return false
   return true
  }
  for(const a of quedan)poner(a[0]/10,a[1]/10,4)
  // El ancho de las calles es aproximado: un árbol del bordillo puede caer hasta 3 m adentro. Se corre
  // al sitio libre más cercano, que conserva la hilera.
  const sitio=(x,z)=>{
   let mejor=null,m=9.01
   for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
    const e=u*u+v*v;if(e>=m)continue
    const k=R.en(x+u,z+v);if(k>=0&&!R.g[k]&&celdaDe(x+u,z+v)===id){mejor=[x+u,z+v];m=e}
   }
   return mejor
  }
  const antes=gasto(d[3]),usado=gasto(quedan),limite=antes.map((v,k)=>Math.max(v,LIBRE[k]))
  const cupo=quedan.some(a=>a[5]==='ladera')?TOPE-quedan.length:Infinity
  for(const [x,z,h,nombre] of [...mios].sort((a,b)=>b[2]-a[2]||a[0]-b[0]||a[1]-b[1])){
   const a=[0,0,Math.min(28,Math.round(h*2)/2),forma(h,nombre)],c=costo(a)
   if(nuevos.length>=cupo||c.some((v,k)=>usado[k]+v>limite[k])){total.tope++;continue}
   const s=sitio(x,z);if(!s){total.sinSitio++;continue}
   const r=Math.min(6,Math.max(2,h*.34));if(!libre(...s,r)){total.juntos++;continue}
   c.forEach((v,k)=>{usado[k]+=v});poner(...s,r);if(s[0]!==x||s[1]!==z)total.corridos++
   const k=perfil(nombre);especies[nombre]=(especies[nombre]??0)+1
   nuevos.push([Math.round(s[0]*10),Math.round(s[1]*10),a[2],a[3],k,ETIQUETA])
  }
 }
 // La misma regla del juego: nada en canchas, calzadas ni parqueaderos.
 const w=[d[0].map(q=>[q[0],q[1],q[2],metros(q[3]),...q.slice(4)]),[],d[2].map(q=>[q[0],metros(q[1]),...q.slice(2)]),nuevos.map(a=>[a[0]/10,a[1]/10,a])]
 const buenos=arbolesLibres(id,w).map(a=>a[2])
 total.puestos+=buenos.length;total.maximo=Math.max(total.maximo,quedan.length+buenos.length)
 cambios.set(id,[...quedan,...buenos])
}
if(parte){writeFileSync(`${cache}/parte${parte[0]}.json`,JSON.stringify({cambios:[...cambios],total,especies}));process.exit(0)}
let escritas=0
if(!seco)for(const [id,arboles] of cambios){const d=leerCelda(id);d[3]=arboles;if(escribirCelda(id,d))escritas++}
console.log(JSON.stringify({censo:cuenta,...total,escritas,arboles:[...cambios.values()].reduce((s,a)=>s+a.length,0),antes:ids.reduce((s,id)=>s+leer(id)[3].length,0)}))
console.log(Object.entries(especies).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([n,c])=>n+' '+c).join(' · '))
