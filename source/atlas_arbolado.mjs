// Desde la raíz: npm install --no-save --package-lock=false @napi-rs/canvas@1.2.1
// node source/atlas_arbolado.mjs [ruta opcional a @napi-rs/canvas]
// Herramienta de generación. El juego descarga sólo la textura WebP.
import {createRequire} from 'node:module'
import {writeFile} from 'node:fs/promises'
const {createCanvas,loadImage}=createRequire(import.meta.url)(process.argv[2]||'@napi-rs/canvas')
function azar(seed){
 let state=seed>>>0
 return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
}
// Las seis copas salen de source/copas/copas.py, modeladas en Blender hoja por hoja. Lugar y lado de cada una.
const COPAS={simple:[4,4,504],pinnada:[516,4,504],ancha:[4,516,504],aguja:[520,514,152],colgante:[686,514,152],palmeada:[852,514,152]}
function atlas(copas){
 const c=createCanvas(1,1)
 c.width=c.height=1024
 const g=c.getContext('2d')
 for(const [k,[x,y,n]] of Object.entries(COPAS))g.drawImage(copas[k],x,y,n,n)
 for(let j=0;j<2;j++){
   const x=570+j*108
   g.fillStyle='#202421';g.fillRect(x-52,690,104,291)
   for(let k=0;k<3;k++){
     g.fillStyle=k===j*2?(j?'#43ff97':'#ff3720'):['#4c2722','#49402c','#193a32'][k]
     g.beginPath();g.arc(x,740+95*k,35,0,Math.PI*2);g.fill()
     g.lineWidth=4;g.strokeStyle='#080d0d';g.stroke()
     g.beginPath();g.arc(x,744+95*k,39,Math.PI,2*Math.PI);g.stroke()
   }
 }
 // La columna entre el semáforo y la placa reutiliza el mismo atlas.
 // La sombra del cuello y la hojarasca quedan dentro de la abertura.
 const brotes=azar(1570)
 for(let k=0;k<2;k++){
  g.save()
  if(k){
   // La mitad izquierda de la pieza y su reflejo comparten el centro.
   // Aprovechar la simetría mantiene el paso fino de las ranuras.
   g.beginPath();g.rect(733,774,76,144);g.clip()
   g.translate(805,846);g.scale(2,2)
  }else{
   g.translate(771,724);g.beginPath();g.rect(-38,-38,76,76);g.clip()
  }
  g.fillStyle='#614937';g.fillRect(-38,-38,76,76)
  const tonos=['#644936','#50392b','#8e704f','#836347','#95734e']
  for(let i=0;i<850;i++){
   g.fillStyle=tonos[i%5]
   g.fillRect(brotes()*76-38,brotes()*76-38,.68+brotes()*2.7,.75+brotes()*1.25)
  }
  if(k){
   g.fillStyle='#424746';g.fillRect(-38,-38,76,76)
   for(let j=-7;j<=0;j++){
    const a=j*4.21
    for(const u of [-1,1]){
     g.fillStyle='#101716';g.fillRect(a-1.19,1.03*u,2.38,30.2*u)
     g.fillStyle='#81857a';g.fillRect(a+1.19,1.03*u,.61,30.2*u)
     g.fillStyle='#676d67';g.fillRect(a-1.19,31.25*u,2.38,.58*u)
    }
   }
   const aro=(r,c)=>{g.beginPath();g.arc(0,0,r,0,6.284);g.fillStyle=c;g.fill()}
   aro(23.1,'#242b29');aro(22.5,'#84887d');aro(21.8,'#515954');aro(20.6,'#231a12')
   g.save();g.beginPath();g.arc(0,0,19.7,0,6.284);g.clip()
   g.drawImage(c,737,690,68,68,-31,-31,62,62);g.restore()
   for(const d of [-1,1]){
    g.save();g.translate(-29.3,d*28.7)
    aro(2.31,'#393e3e');aro(1.4,'#1d2121');aro(.88,'#9fa095');g.restore()
   }
  }
  const oscuro=g.createRadialGradient(0,0,4,0,0,k?23:34)
  oscuro.addColorStop(0,'rgba(16,13,10,.96)');oscuro.addColorStop(.52,'rgba(21,18,14,.72)')
  oscuro.addColorStop(1,'rgba(21,18,14,0)');g.fillStyle=oscuro;g.fillRect(-36,-36,72,72)
  for(let i=0;i<(k?7:32);i++){
   const a=brotes()*6.283,r=(k?25:12)+brotes()*(k?8:25)
   g.save();g.translate(r*Math.cos(a),r*Math.sin(a));g.rotate(a+brotes()*3)
   g.fillStyle=['#ac773a','#a49452','#88854a','#945731'][i%4]
   g.beginPath();g.ellipse(0,0,.45+brotes()*.62,1.34+brotes()*1.65,0,0,6.284);g.fill();g.restore()
  }
  g.restore()
 }
 const hojasBajas=azar(2991842917) // Semilla original de las palmas y macollas.
 g.lineWidth=3;g.strokeStyle='#a7bb65'
 g.beginPath();g.moveTo(786,986);g.lineTo(997,986);g.stroke()
 for(let i=0;i<44;i++){
   const x=787+4.39*i,r=7+20*Math.sin(Math.PI*i/44)**.65
   for(const d of [-1,1]){
     g.fillStyle=['#acc673','#95b668','#83a755'][Math.floor(3*hojasBajas())]
     g.beginPath();g.moveTo(x-4,986)
     g.quadraticCurveTo(x,986+d*r*.48,x+13+hojasBajas()*5,986+d*r)
     g.quadraticCurveTo(x+11,986+d*r*.48,x+3,986);g.fill()
   }
 }
 // Dos macollas en la franja que queda libre bajo los semáforos.
 for(let t=0;t<2;t++){
  const x=518+127*t
  for(let j=0;j<69;j++){
   const u=x+22+(j%4)*24+(hojasBajas()-.5)*11,k=(hojasBajas()-.5)*29
   const h=(t?9:13)+hojasBajas()*(t?17:15),l=1017-h
   g.fillStyle=['#acc47b','#c1c991','#97b367','#809e5b','#d1bd85'][Math.floor((t?5:4)*hojasBajas())]
   g.beginPath();g.moveTo(u-2,1017)
   g.quadraticCurveTo(u+k*.15,l+4,u+k,l)
   g.quadraticCurveTo(u+k*.26,l+6,u+2,1017);g.fill()
   if(t&&j%8===0){g.fillStyle='#eccc8c';g.fillRect(u+k-1,l-2,2,3)}
  }
 }
 // Barrotes del Museo del Chicó en la franja vacía entre los avisos del SITP.
 g.clearRect(822,670,172,35)
 g.fillStyle='#fff'
 for(let i=0;i<16;i++)g.fillRect(832+i*10,673,2,30)
 // Cuantizar el alfa de las hojas conserva los huecos en los mipmaps. El
 // nivel que supera la prueba de recorte empieza en el mismo byte (87).
 const datos=g.getImageData(0,0,1024,1024),rgba=datos.data
 for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
  if(x>=512&&y>666)continue
  const i=4*(y*1024+x)+3,a=rgba[i]
  rgba[i]=a<25?0:a<87?51:a<159?120:a<222?191:255
 }
 g.putImageData(datos,0,0)
 return c
}
const copas=Object.fromEntries(await Promise.all(Object.keys(COPAS).map(async k=>[k,await loadImage('source/copas/'+k+'.webp')])))
await writeFile('dist/arbolado.webp',await atlas(copas).encode('webp',62))
