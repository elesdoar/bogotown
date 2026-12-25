// Los árboles del censo que siembra source/arbolado_ciudad.mjs: fuera de calzadas y edificios, con especie y
// altura creíbles, y sin gastar más triángulos de lo previsto.
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {RAIZ,leerCelda} from './parques/comun.mjs'
const costo=(h,t)=>t===8?6:t===6?64:h<6?90:150
const aLinea=(l,x,z)=>{let m=1e9;for(let i=1;i<l.length;i++){const [a,b]=l[i-1],u=l[i][0]-a,v=l[i][1]-b,k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));m=Math.min(m,Math.hypot(x-a-u*k,z-b-v*k))}return m}
const dentro=(p,x,z)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])d=!d}return d}
let celdas=0,arboles=0,especie=0,caras=0
for(const f of ['urbana/','norte/'].flatMap(c=>readdirSync(RAIZ+'dist/ciudad/'+c)).filter(f=>/^-?\d+_-?\d+\.bin$/.test(f))){
 const id=f.slice(0,-4),d=leerCelda(id),mios=d[3].filter(a=>a[5]==='censo')
 if(!mios.length)continue
 celdas++;arboles+=mios.length
 const gasto=d[3].reduce((s,a)=>s+costo(a[2],a[3]),0);if(gasto>28000)caras++
 // Uno de cada tres recorre la ciudad entera en unos segundos.
 for(let i=celdas%3;i<mios.length;i+=3){
  const [x,z,h,t,k]=mios[i],donde=id+' '+x/10+','+z/10
  assert.ok(h>=.5&&h<=28,donde+' mide '+h);assert.ok(t>=3&&t<=8,donde+' forma '+t)
  if(k)especie++
  for(const e of d[1])if(Array.isArray(e[3])&&e[3].length>2)assert.ok(!dentro(e[3],x,z),donde+' dentro del edificio '+e[0])
  for(const v of d[0])if(!(v[6]>0))assert.ok(aLinea(v[3],x,z)>v[0]/20,donde+' en la calzada de '+v[2])
 }
}
assert.ok(celdas>3000&&arboles>300000,'el censo llega a la ciudad: '+arboles+' en '+celdas)
assert.ok(especie>arboles/3*.8,'casi todos con especie')
assert.ok(caras<celdas*.12,caras+' celdas caras')
console.log('Censo: '+arboles+' árboles reales en '+celdas+' celdas; '+caras+' pasan de 28.000 triángulos')
