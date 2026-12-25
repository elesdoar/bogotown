import {R} from './nivelGrafico.js'
import {numeroCarriles} from './demarcacion.js'
import {interiorAutonorte,andenesExteriores,dibujarSeparadoresNorte} from './medianaNorte.js'
import {sectorUrbano,sectorRural,alcanceCelda} from './urbana.js'
import {completar85} from './frentes85.js'
import {troncosTM} from './estacionesTM.js'
import {ejeMetro} from './metroDatos.js'
import {ejesAnden,acabadoAnden,sendaCaracas} from './corredores.js'
import {redAgua} from './aguaDatos.js'
import {bordeSeco} from './cauces.js'
import {cauces,quebradas,fajaDePasto,senderoARas} from './crucesZonas.js'
import {vadoParqueo93} from './parqueo93.js'
import {jardines} from './jardines.js'
import {prepararSede,calleAntigua,entornoNorte,conjuntoDe,dibujarConjuntos} from './sedes.js'
import {parque,ajustarArbolesParque} from './parque.js'
import {dibujarParques} from './parques.js'
import {T,Batch,scene,mats,mobile,renderer} from './render.js'
import {llegada} from './turnos.js'
import {empacar,soltarMalla} from './soltar.js'
import {telefono} from './telefono.js'
import {descomprimir} from './chico.js'
import {sectoresNorte} from './extensionNorte.js'
import {altura,cargarPagina,revisionRelieve} from './relieve.js'
import {coberturaSuelo} from './sueloPintado.js'
import {registrar,retirar} from './espacio.js'
import {edificios,preparar as prepararMuros} from './edificios.js'
import {eje93} from './eje93.js'
import {separadores} from './separadores.js'
import {arborizacion} from './arborizacion.js'
import {enCebra94,recortarCruce94,sustituyeCruce94,vadosCalle94,sobreCalzada94} from './cruces94.js'
import {asignarNiveles,bordillosEnSuperficie,excavado} from './desniveles.js'
import {arbolesFueraDeObra,dibujarMetro,sustituyePredioMetro} from './metro.js'
import {ajustarSenderosCruces,dibujarFerrocarril} from './crucesEspeciales.js'
import {patioLiceo} from './patioLiceo.js'
import {separarLiceo} from './revision100.js'
import {arbolesSinObras,dibujarObras} from './obras.js'
import {despejarTM} from './despejeTM.js'
import {canchaDe,deFutbol,pintarCanchas,pisoCancha} from './canchas.js'
import {arbolesLibres} from './arbolesLibres.js'
const {abs,hypot,ceil,min,max,floor}=Math
const metros=path=>{for(const p of path){p[0]/=10;p[1]/=10}}
// Puntos en metros, sobre los espacios libres del andén. Se incorporan
// antes de proyectar paraderos, vados y obstáculos. No duplicar el censo.
const filaArboles=(x,z,dx,dz,n)=>Array.from({length:n},(_,k)=>[x+k*dx,z+k*dz,8+(k*7)%6,3+k%3])
const copasNorte={
 '4_4':[[913.2,980.2,7.5,3,18],[922.9,986.4,12,2],[939.6,984.1,9,3],[904,983.6,10,2],[910.2,984.7,8,3],[927.4,987.3,11,2],[935.3,988.7,8.5,4],
        [944,990.4,10,3],[952.3,991.9,9,2],[960.8,993.5,12,2],[971.2,995.1,10,4],
        [981.4,999.6,11,3],[979.5,1006.9,10,2],[977,1015.3,12,4],[974.1,1024.5,9,2],[971.3,1033.6,10,2]],
 '4_5':[[946.7,1085.1,12,2],[952.9,1073.1,14,7,13],[968.9,1041.7,11,2],[966.4,1049,9,3],[960.2,1072.5,9,4],[951.5,1092.7,10,2],
        [946.5,1106.2,12,3],[937.7,1103.1,8.5,4],[915.2,1095.7,9.5,2],[905.4,1092.3,9,4]],
 '3_5':[[895.3,1089,10,2],[850.6,1073.9,11,3],[855.5,1059.3,8,2],[860,1047,10,4]],
 '2_2':[...filaArboles(624.7,445,-.02,-5.4,14),...filaArboles(617,442,-.03,-8,9),
        [621,442,16,5],[621,425,17,5],[612,419,15,4],[624,419,13,3],[619,396,14,5]],
 '2_3':[[562,632,11,4],[587,636,10,5],[591,650,12,4],[566,636,9,4],[596,658,11,3],[590,641,13,3],[570,634,10,4],[582,655,9,3]],
 '2_8':[...filaArboles(481,1812,-1.28,10.45,11),...filaArboles(462,1973,9,.98,9),
        ...filaArboles(557,1816,-1,10.1,9),...filaArboles(475,1925,9,.88,6),
        ...filaArboles(467,1982,-1.2,10,4),...filaArboles(537,1977,-1.2,10,4),
        ...filaArboles(498,2012,10,1.1,4),...filaArboles(566,1985,8,1,2),
        [608,1981,11,4],[619,1997,13,3],[612,2011,12,4],[630,2028,14,5],[572,1883,11,3]],
 '3_8':[...filaArboles(672,1980,-1.3,10.2,6),...filaArboles(682,1891,-1.3,10.2,6)],
 '5_6':[[1392.1,1483,11,3],[1393.9,1491,10,4],[1395.7,1499,12,5],
        [1397.6,1507,9,3],[1399.4,1515,13,4],[1401.2,1523,11,3],
        [1403.5,1533,10,4],[1405.8,1543,12,3]],
 '2_5':[[542.8,1164.6,8,3],[540.6,1182.5,11,4],[538.3,1200.3,9,3]],
 '3_2':[[655.3,328.3,10,3],[655.5,310.3,8,4]],
 '2_7':[[491.9,1551.3,8,4],[489.6,1569.1,12,3]],
 '1_10':[[379.7,2439.8,9,4]],
 '-1_-3':[[-376.8,-929.7,8,3],[-382.2,-946.9,9,4]],
 '-3_-8':[[-777.9,-2087.9,9,4],[-775.9,-2069.6,10,3],[-788.4,-2120.3,10,4],[-781.9,-2103.5,7,3]]
}
function abrir(d,id){
 // Todos los predios de la celda, también los que se retiran abajo: apagan su silueta lejana.
 const ids=d[1].map(p=>p[0]>>>0)
 if(typeof completar85==='function'&&(id==='2_4'||id==='1_4'||id==='0_4'))completar85(d,id)
 if(typeof ajustarSenderosCruces==='function')d[2]=ajustarSenderosCruces(d[2],id)
 d[1]=separarLiceo(d[1])
 asignarNiveles(d[0],id)
 if(d[0].some(via=>via[6]===3)){
  // La lista nueva conserva lo que las zonas de source/cruces anotaron en la vieja.
  const {zonaTM,bajoTablero}=d[0];d[0]=d[0].filter(via=>via[6]!==3)
  if(zonaTM)Object.assign(d[0],{zonaTM,bajoTablero})
 }
 d[4]=bordillosEnSuperficie(d[4],id,d[8])
 for(const via of d[0]){
  metros(via[3])
  if(via[2]==='Calle 90'&&via[0]===518&&via[3].every(([x,z])=>Math.abs(x)<=128&&Math.abs(z-289)<1))via[0]=368
 }
 for(const predio of d[1])metros(predio[3])
 if(d[1].some(p=>sustituyePredioMetro(p[0])))d[1]=d[1].filter(p=>!sustituyePredioMetro(p[0]))
 for(const zona of d[2])metros(zona[1])
 for(const p of d[3]){p[0]/=10;p[1]/=10}
 const retirarTM=troncosTM[id]
 if(retirarTM)d[3]=d[3].filter(([x,z])=>!retirarTM.some(([u,v])=>x===u&&z===v))
 d[3]=arbolesSinObras(id,arbolesFueraDeObra(id,d[3]))
 if(typeof conjuntoDe==='function')for(const {mod} of conjuntoDe(id)??[])mod.arboladoOnce?.(id,d)
 for(const a of copasNorte[id]??[]){
  if(!d[3].some(([x,z])=>(x-a[0])**2+(z-a[1])**2<20))d[3].push([...a])
 }
 // Separador de la 100 con la Novena. Las copas del inventario atraviesan
 // las vigas de la calzada mixta y el carril de TransMilenio (losa a 6,2 m).
 if(id==='0_-3'||id==='1_-3')for(const a of d[3]){
  const [x,z]=a
  if(x===99.5&&z===-990.6||x===129&&z===-990.5||x===127.1&&z===-982)a[2]=Math.min(a[2],3.5)
 }
 // El muestreo sobre el eje de la calle ubicaba dos copas en los
 // accesos de Unilago y Alta Tecnología, y otra en el borde del andén.
 // Copas sobre la 97. Los tres arbustos del Loft se alinean con el antejardín.
 for(const a of d[3])if(a[3]===8&&a[0]<=-463&&a[0]>=-472&&a[1]>=-655&&a[1]<=-651){
  if(a[0]===-463.5&&a[1]===-654.3||a[0]===-467.4&&a[1]===-653||a[0]===-471.2&&a[1]===-651.8){
   a[0]-=.3;a[1]-=.8;a[2]=1.6
  }
 }
 if(d[1].some(([id])=>id===1498816433)){
  for(const a of [[-504.2,-641.8,10,2],[-424.4,-681.2,4.5,2],[-422.3,-674.5,4.5,2],[-639.2,-582.8,6.8,2]]){
   if(!d[3].some(([x,z])=>(x-a[0])**2+(z-a[1])**2<4))d[3].push(a)
  }
 }
 // Referencia de la transversal 21. Dejar libre el arco de entrada del hotel.
 for(const a of d[3])if(a[0]===-618.1&&a[1]===-719.1){a[0]=-613.2;a[1]=-704.7}
 // Dos arbustos del censo caían sobre la guía táctil de la Zona T; en foto no están.
 if(id==='1_4')d[3]=d[3].filter(([x,z])=>!(x===372.2&&z===1024.8||x===380.2&&z===1025.4))
 if(d[3].some(([x,z])=>x===91.2&&z===1538.9)){
   d[3]=d[3].filter(([x,z])=>!(x===91.2&&z===1538.9||x===34.6&&z===1422.4))
   for(const a of d[3])if(a[0]===94.2&&a[1]===1436.1){a[0]=91.2;a[1]=1434;a[2]=13}
 }
 if(id==='2_5'&&d[6])d[6]=d[6].filter(([x,z])=>!(x>=5620&&x<6070&&z>=11540&&z<=11880))
 if(d[1].some(([id])=>id===290958839)){
   for(const [x,z,h,t] of [[416.9,1085.7,12,3],[417.2,1072.6,9,4],[421.7,1062.3,11.6,4],[423.4,1106,12.7,4],[436.7,1109,11.5,4],[447.2,1109,10.8,3],[454.3,1111,13,4],[463.2,1111.7,11,4],[471.6,1112.3,9.1,4]]){
    if(!d[3].some(([u,v])=>(x-u)**2+(z-v)**2<5))d[3].push([x,z,h,t])
   }
 }
 for(const p of d[4])metros(p)
 for(let i=6;i<=7;i++)for(const p of d[i]||[]){p[0]/=10;p[1]/=10;p[2]/=1000;p[3]/=i===6?10:100}
 for(const p of d[5]){p[1]/=10;p[2]/=10}
 despejarTM(id,d)
 // La antigua cuadrícula recortaba los índices al borde del mapa. Los
 // registros exteriores de las ampliaciones pertenecen a su propia celda.
 const [columna,fila]=id.split('_').map(Number)
 if(fila>=-61&&fila<=6&&Math.abs(columna*256-.32*(fila*256-115)+705)<300){
  d[4]=andenesExteriores(d[4])
  d[0].sinAnden=interiorAutonorte
 }
 d[5]=d[5].filter(([tipo,x,z])=>tipo!==1||
  Math.round(x/256)===columna&&Math.round((z+115)/256)===fila)
 if(d[3].some(([x,z])=>x>384&&x<540&&z> -156&&z< -125)){
  for(const a of d[3])if(a[0]>386&&a[0]<539&&a[1]>-155&&a[1]<-144){
   a[2]=Math.max(a[2],12);a[3]=2
  }
  for(const x of [402.4,410.5,418.9,434.2,463,475.4,493,502,521.3]){
    if(!d[3].some(([a,b])=>Math.hypot(a-x,b+146)<3.4))d[3].push([x,-146.2,12+x%3,2])
  }
  ajustarArbolesParque(d[3],d[2])
  d[6]=(d[6]||[]).filter(([x,z])=>!(x>385&&x<433&&z<-116&&z>-132))
 }
 d[3]=arbolesLibres(id,d)
 d.ids=ids
 return d
}
const enCentro=(x,z)=>x>-97&&x<102&&z>-235&&z<6||x>94&&x<176&&z>-142.55&&z<-134.65||x>-41&&x<-33&&z>=0&&z<18
// Esquinas donde prolongar el encuentro exterior invadiría el muro
// u otra acera, incluso de la celda contigua. Claves en decímetros.
const esquinasOcupadas=new Set([
 -1927557398,-1898177444,-1895097359,-1857350399,-1851074953,-1804560201,-1804035905,-1803249471,-1802594114,-1802069834,
 -1801257646,-1800471218,-1800012499,-1799946939,-1799750343,-1790601747,-1790274077,-1789028919,-1788897858,-1788766764,
 -1788176933,-1780659036,-1780508756,-1779853391,-1757199356,-1757133809,-1756740584,-1756512513,-1754324463,-1751571449,
 -1745261654,-1734355536,-1731458735,-1730803379,-1727526410,-1727264255,-1723398079,-1723135924,-1709649054,-1676456022,
 -1675210826,-1654325453,-1653932246,-1638279517,-1606028312,-1595934734,-1594376875,-1593860511,-1585638230,-1585245056,
 -1556154938,-1502154841,-1499215560,-1478282613,-1477561702,-1461182164,-1457498353,-1443940976,-1443220065,-1434511425,
 -1433987145,-1432153162,-1431694419,-1431563359,-1409955642,-1348418280,-1308162309,-1303058967,-1297304123,-1243980004,
 -1243324650,-1227675552,-1223824626,-1219827410,-1184094029,-1143697174,-1143645472,-1140041110,-1132635266,-1126999475,
 -1116959151,-1112175758,-1097494840,-1090535983,-1055749073,-1051697303,-1036295752,-1036230205,-1036033618,-1035771444,
 -1035443801,-1028746807,-1025287064,-1025155981,-1024959395,-1024369577,-1018515214,-1017014406,-1016745656,-1010200712,
 -1007906858,-1006137300,-1005610605,-998270609,-989972298,-988861567,-972823686,-972120893,-972102755,-964915055,
 -962042752,-948673917,-948295600,-948084100,-947640329,-942593637,-940155732,-938193165,-935830245,-935371484,
 -931010942,-930683272,-922701825,-919260840,-908310800,-900530928,-898157831,-891029885,-888788379,-865062406,
 -849875581,-840108231,-838862988,-837703485,-830343435,-825501561,-822204945,-819516983,-817051794,-815716819,
 -804535633,-797195635,-788781427,-782192329,-780875982,-776346788,-773601524,-771967695,-764138348,-755046052,
 -746665444,-746472877,-745358705,-728904342,-716579994,-708462181,-707216938,-703144678,-702489313,-682710235,
 -680478446,-679233203,-656351107,-654395273,-640099551,-629098480,-627787701,-622190280,-621534915,-613095357,
 -607131176,-601364028,-599083149,-595517038,-595189368,-594534014,-593957879,-593813119,-593750580,-593092218,
 -591129478,-583930526,-574413390,-574347843,-574085720,-573954617,-573299252,-571099405,-567338137,-556790495,
 -554497278,-551097531,-550105765,-538605177,-524290428,-509272307,-508616942,-505206984,-503110644,-502455291,
 -502123630,-501734395,-501599333,-488312250,-487591349,-485750919,-484565124,-484237455,-483582101,-482861206,
 -482205840,-481097022,-474153291,-473474428,-472437315,-470591649,-468510811,-459996281,-453906019,-453578349,
 -419563683,-419378617,-406180550,-406115003,-405852880,-394591617,-379179317,-378523963,-378196293,-367526699,
 -330107458,-314515244,-314187574,-313859855,-313204490,-300550525,-298371463,-294013809,-293423978,-290171444,
 -287025756,-245675331,-245020024,-217826622,-215926057,-210443371,-206576766,-201526441,-200215633,-198646327,
 -196155713,-194779723,-190125507,-174812575,-169088685,-157533207,-147377818,-145845806,-141763630,-127542696,
 -124545896,-95628866,-94379161,-93789344,-93527211,-23537108,-22816150,-17606967,-16951614,-16623946,
 12636733,18470088,28011061,28725568,29249789,30397777,53794187,104060163,105267054,107467819,
 110875725,112082950,122086104,126082289,131666185,139542812,147213167,154815356,199487473,200011753,
 200732646,205637681,212256878,216655957,217499398,217573701,220719189,224053059,228074339,232708108,
 248437033,254998245,266067161,349639770,351177070,351999066,357176409,359135011,360197496,365338460,
 367483427,369401692,394379199,412138586,412603389,412924047,414302362,415700705,415744252,416201812,
 416552572,418496082,419015677,419474403,420271098,420654242,420927029,422028523,422368454,422943817,
 424717474,426107418,447237413,449793221,466892002,467416228,485866757,485997892,496081952,497792795,
 501921557,503090969,511610524,515206291,520922348,530296668,531160876,540124398,543644445,563369260,
 563827960,564978193,570533158,570986139,571182809,580237130,585084897,587439017,600811949,601467302,
 610670120,611194417,611915316,612636210,613160490,619592502,628769133,629127394,645716013,650396403,
 660183591,664817036,667184064,678468115,682024201,684288273,708260386,716935260,718378944,724537451,
 740019382,740215978,740281536,743612340,744775037,745561380,749804718,749935812,750066872,758322313,
 758644569,764542806,764784868,768589818,769114114,769310733,770710404,773398165,779258883,779296402,
 779521065,779848714,779979808,780110869,782939928,783595293,794555969,797163407,801371766,805251591,
 812709159,818690897,826400009,829480711,834256782,836168835,836558137,836951841,839637169,842848918,
 843896467,844029268,850320047,888484479,891179143,907371649,922446092,922947022,922965033,930547316,
 930940502,931071595,931202656,1096782825,1147965014,1148685908,1149210190,1225563838,1226284736,1227005628,
 1227464371,1227595432,1755728902,1756384266,1756777513,1756908563,1757039646
])
function suelo(...args){
 for(const _ of fasesSuelo(...args)){}
}
const aguaPropia=malla=>malla==='simonBolivar'||malla==='lagartos'||malla==='canal'||malla==='humedal'
function* fasesSuelo(b,i,j,[red,predios,zonas,arboles,bordes,,,pasos=[]],nivel,obra94){
 if(cauces.has(i+'_'+j))zonas=zonas.flatMap(q=>q[0]>=6&&q[0]<=8?senderoARas(q[1]).map(r=>[q[0],r,...q.slice(2)]):[q])
 // Pisos de predios sin adoquinar: [material, color, metros por repetición, desnivel]. Los usan las
 // zonas de plaza con apellido ([5,puntos,'recebo']) y, para la tierra, la máscara de sueloPintado.js.
 const pisosPredio={
  asfalto:['road',0xb3b1aa,6.3,0],
  tierra:['old',0xf3c8ab,5.3,.002],
  recebo:['old',0xf8efdc,4.7,.004],
  losa:['paving',0xcfcabc,3.2,0],
  patio:['paving',0xcfcabc,3.2,0] // Como losa, pero sólo de cerca (niza.js).
 }
 // La V corrida le dice a suelos.js que ese concreto es tierra suelta: más clara y pareja.
 // Reservar un intervalo fuera de las UV de las ciclorrutas del sur.
 const suelta=-32768
 let corrido=0
 // Vías recién construidas (boyacaNorte.js): la misma señal pide a suelos.js asfalto parejo, sin grietas ni parches.
 const recien=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.viaNueva)?.mod.viaNueva:null,carpeta=(x,z)=>recien?.(x,z)?-8192:0
 // El tablero de la T1 ya incluye las dos rampas hasta la cota del suelo.
 // Mantener sus ejes en la red de tráfico, fuera del pavimento de Llegadas.
 const vias=red.filter(via=>abs(via[6]||0)<2&&!(via[6]===1&&via[2]==='Salidas'))
 const X=i*256-128,Z=j*256-243,alta=i>=3||j>46&&altura(X+128,Z+128)>55,quebrada=quebradas.has(i+'_'+j),fina=alta||quebrada||cauces.has(i+'_'+j) // en los taludes de un cauce hondo, como en ladera
 // Calles y pisos del centro histórico (candelariaCalles.js).
 const centro=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.pisoCentro)?.mod.pisoCentro(i,j,T,mats,vias):null,propios={}
 if(centro?.preparar)yield* centro.preparar(nivel,b)
 // Piso de los lotes con su contorno real (calle13.js): cambia sólo el material de base; andenes y calzadas siguen igual.
 const campo=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.pisoLotes)?.mod.pisoLotes(i,j,T):null
 if(campo)yield* campo.preparar(nivel,b)
 // Piso de los barrios con receta propia (casasBarrios.js).
 const barrio=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.pisoBarrio)?.mod.pisoBarrio(i+'_'+j,T,mats):null
 // Compensar el tono cálido del concreto de base para dejar la banda gris.
 const concretoCiclo=0xa2b0ce,asfaltoCiclo=0xc4c8cf
 // Batch copia las UV al recibir cada cara. Reutilizamos las coordenadas de
 // trabajo en vez de crear una lista y un par por cada vértice del suelo.
 const uv=[0,0,0,0,0,0,0,0]
 function planoOriginal(m,c,pts,rep){
   for(let k=0;k<pts.length;k++){
    uv[k*2]=pts[k][0]/rep
    uv[k*2+1]=pts[k][2]/rep+corrido
   }
   b.face(m,pts,c,uv)
 }
 function uvSardinel(s,e,alto,bajo){
  uv[0]=uv[6]=s;uv[2]=uv[4]=e
  uv[1]=uv[3]=alto/1.42-12289
  uv[5]=uv[7]=bajo/1.42-12289
  return uv
 }
 function tramoRecortado(m,c,caras,rep){
  for(const cara of caras)for(let j=2;j<cara.length;j++)planoOriginal(m,c,[cara[0],cara[j-1],cara[j]],rep)
 }
 function plano(m,c,pts,rep){
  const corte=obra94&&(m==='paving'||m==='old'||m==='pavers'||m==='paint')&&obra94.recortarCruce94(pts)
  if(corte)tramoRecortado(m,c,corte,rep)
  else planoOriginal(m,c,pts,rep)
 }
 // Cada hilera conserva su par final. Si las dos esquinas coinciden
 // al milímetro, el siguiente adoquín sólo añade dos vértices más.
 function continua(fila,m,c,pts,rep,local){
   const corte=obra94&&obra94.recortarCruce94(pts)
   if(corte){
    tramoRecortado(m,c,corte,rep)
    fila.B=null;fila.C=null
    return
   }
   const [A,B,C,D]=pts,o=b.chunks?.[m]
   const igual=(a,p)=>a[0]===p[0]&&a[1]===p[1]&&a[2]===p[2]
   if(o&&fila.B&&igual(A,fila.B)&&igual(D,fila.C)){
    const i=fila.i,j=o.pos.length/3,k=3*i
    o.pos.push(B[0],B[1],B[2],C[0],C[1],C[2])
    if(local)o.u.push(local[2],local[3],local[4],local[5])
    else o.u.push(B[0]/rep,B[2]/rep,C[0]/rep,C[2]/rep)
    o.n.push(0,1,0,0,1,0)
    o.c.push(o.c[k],o.c[k+1],o.c[k+2],o.c[k],o.c[k+1],o.c[k+2])
    o.i.push(i,j,j+1,i,j+1,i+1)
    fila.i=j
   }else{
    if(local)b.face(m,pts,c,local)
    else plano(m,c,pts,rep)
    const lote=b.chunks?.[m]
    if(!lote)return
    fila.i=lote.pos.length/3-3
   }
   fila.B=B;fila.C=C
 }
 // Los planos se subdividen en la ladera para seguir la elevación y mantener el asfalto por encima.
 const paso=alta?(nivel===2?2:nivel?4:8):nivel===2?4:nivel?8:16, verde=i>=6&&(!predios.length||vias.length<4)||(j>46||i< -11)&&!predios.length&&vias.length<4||sectorRural(i,j)
 // Cada retícula reutiliza sus esquinas. Al cambiar de material, color
 // o eje vial se crea una nueva para conservar las normales y las UV.
 function reticula(m,c,y,rep,columnas,filas,v0=0){
  const q=new Int32Array(columnas*filas)
  let o,color
  const vertice=(i,x,z)=>{
   if(q[i])return q[i]-1
   const n=o.pos.length/3
   o.pos.push(x,y,z);o.n.push(0,1,0);o.c.push(color.r,color.g,color.b);o.u.push(x/rep,z/rep+v0)
   q[i]=n+1
   return n
  }
  return (k,x,z,X,Z,u,v,U,V)=>{
   // La primera cara abre el lote en Batch. El dibujo también funciona
   // con los consumidores de pruebas que sólo aceptan caras completas.
   if(!o){
    corrido=v0;plano(m,c,[[x,y,z],[X,y,Z],[u,y,v],[U,y,V]],rep);corrido=0
    o=b.chunks?.[m]
    if(o){
     color=new T.Color(c)
     const j=o.pos.length/3-4
     q[k]=j+1;q[k+1]=j+2;q[k+columnas+1]=j+3;q[k+columnas]=j+4
    }
    return
   }
   const a=vertice(k,x,z),e=vertice(k+1,X,Z),f=vertice(k+columnas+1,u,v),g=vertice(k+columnas,U,V)
   o.i.push(a,e,f,a,f,g)
  }
 }
 const lado=1+256/paso,base=alta||quebrada?(nivel===2?.037:nivel?-.045:-.2):fina&&nivel===2?.037:.083
 const filasPorTurno=min(16,max(1,floor(256/(lado-1))))
 let cotas=alta&&!verde&&X+256>1050?new Float64Array(lado).fill(NaN):null
 let siguientes=cotas?new Float64Array(lado):null
 function cota(fila,i,x,z){
  const h=fila[i]
  return Number.isNaN(h)?(fila[i]=altura(x,z)):h
 }
 // Manchas aprobadas (source/vacios/pintar.mjs): bloques de 16 m que van en pasto (1) o tierra (2).
 const pintado=coberturaSuelo(i,j)
 // Bajo los predios con lindero propio, la losa base repite el piso de encima: en las laderas asoma
 // entre las caras grandes de la zona y se veía como parches de concreto. Sólo bloques enteros.
 const patio=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.patioAsfalto)?.mod.patioAsfalto(i+'_'+j):null
 const lotes=[...zonas.filter(q=>q[2]==='prado'||pisosPredio[q[2]]),...(patio??[])],bajo=lotes.length?Array(256):null
 const faja=fajaDePasto(i,j,red)
 let pruebasDeSuelo=0
 for(const [,r,piso] of lotes){
  // No probar toda la celda por cada predio pequeño. Un bloque que
  // quepa en el polígono debe tener las cuatro esquinas en sus límites.
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const p of r){
   x0=min(x0,p[0]);x1=max(x1,p[0]);z0=min(z0,p[1]);z1=max(z1,p[1])
  }
  const dentro=(x,z)=>{
   let s=false
   for(let a=0,c=r.length-1;a<r.length;c=a++)if((r[a][1]>z)!==(r[c][1]>z)&&x<(r[c][0]-r[a][0])*(z-r[a][1])/(r[c][1]-r[a][1])+r[a][0])s=!s
   return s
  }
  for(let k=0;k<256;k++){
   const x=X+(k>>4)*16,z=Z+(k&15)*16
   if(x+.1<x0||x+15.9>x1||z+.1<z0||z+15.9>z1)continue
   pruebasDeSuelo+=r.length
   if(pruebasDeSuelo>12000){pruebasDeSuelo=0;yield}
   if(dentro(x+8,z+8)&&dentro(x+.1,z+.1)&&dentro(x+15.9,z+.1)&&dentro(x+.1,z+15.9)&&dentro(x+15.9,z+15.9))bajo[k]=piso
  }
 }
 // Predios con pasto propio (predioClub.js): su piso base no va en concreto.
 const prados=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.map(g=>g.mod.pradoBase?.(i+'_'+j)).filter(Boolean)??[]:[],prado=prados.length<2?prados[0]??null:(...a)=>prados.some(f=>f(...a))
 let cesped,concreto
 const bases={}
 for(let x=X;x<X+256;x+=paso){
  if(x>X&&(x-X)%(filasPorTurno*paso)===0){
   // Al reanudar el cálculo ya puede estar disponible una página del MDT.
   cotas?.fill(NaN)
   yield
  }
  siguientes?.fill(NaN)
  let k=0
  for(let z=Z;z<Z+256;z+=paso,k++){
   const bloque=(x-X)>>4<<4|(z-Z)>>4,pinta=bajo?.[bloque]??(pintado?.[bloque]===2?'tierra':pintado?.[bloque]?'prado':0),piso=pisosPredio[pinta],monte=!piso&&(verde||pinta==='prado'||barrio?.jardin||prado?.(x+paso*.5,z+paso*.5,paso*.5)||red.sinAnden?.(x+paso*.5,z+paso*.5)&&!red.asfalto?.(x+paso*.5,z+paso*.5)||faja?.(x+paso*.5,z+paso*.5)||alta&&x>1050&&(
    Math.abs(cota(cotas,k,x,z)-cota(siguientes,k+1,x+paso,z+paso))>paso*.205||
    Math.abs(cota(siguientes,k,x+paso,z)-cota(cotas,k+1,x,z+paso))>paso*.205||
    altura(x+paso*.5,z+paso*.5)>113
   ))
   // Compensar el ocre de la textura solo en el concreto de fondo.
   // Conservar los accesos, las franjas podotáctiles y el adoquín local.
   const propio=centro?.suelo(x+paso*.5,z+paso*.5,monte)??campo?.suelo(x+paso*.5,z+paso*.5)
   const losa=propio?(propios[propio[3]??propio[0]]??=reticula(propio[0],propio[1],base,propio[2],lado,lado,propio[4]?suelta:0)):monte?(cesped??=reticula('grass',red.tonoPasto??0x719177,base,7,lado,lado)):piso?(bases[pinta]??=reticula(piso[0],piso[1],base,piso[2],lado,lado,piso[0]==='old'?suelta:0)):(concreto??=reticula('paving',0xc5dcf7,base,4.15,lado,lado))
   losa(((x-X)*lado+z-Z)/paso,x,z,x,z+paso,x+paso,z+paso,x+paso,z)
   // La cuadra siguiente ya es de ladera y su piso va 4,6 cm más abajo: un canto cierra la rendija por la que se veía el cielo.
   if(nivel===2&&i===2&&!alta&&!propio&&x+paso===X+256){const E=X+256,m=monte?'grass':piso?piso[0]:'paving';b.face(m,[[E,base,z+paso],[E,-.3,z+paso],[E,-.3,z],[E,base,z]],monte?red.tonoPasto??0x719177:piso?piso[1]:0xc5dcf7,[z+paso,base,z+paso,-.3,z,-.3,z,base].map(v=>v/(monte?7:4.15)))}
  }
  const anterior=cotas;cotas=siguientes;siguientes=anterior
 }
 yield
 // Cortar por metros y por cantidad de esquinas. Un solo borde puede
 // contener cientos de losas en una cuadra en pendiente.
 const umbral=nivel===2?(alta?48:90):nivel?150:260
 let recorrido=0
 function* tramo(r,cb){
   for(let k=1;k<r.length;k++){
    const [x,z]=r[k-1],[a,h]=r[k],dx=a-x,dz=h-z,l=hypot(dx,dz)
    if(l<.02)continue
    if(recorrido>=umbral){recorrido=0;yield}
    recorrido+=l+9
    const u=dx/l,v=dz/l
    const P=(s,w,y)=>[x+s*u-w*v,y,z+s*v+w*u]
    const banda=(m,c,a,b,w,W,y,rep=3.2)=>plano(m,c,[P(a,W,y),P(b,W,y),P(b,w,y),P(a,w,y)],rep)
    const partes=cb(l,P,banda,x,z,u,v,k)
    if(partes)yield* partes
   }
 }
 // Cada borde comparte su bisectriz con el tramo siguiente. Se limita
 // la unión en curvas cerradas para no invertir las caras más cortas.
 function extremos(tramos){
  // Algunos anillos se cortan incluso en mitad de una esquina. Buscar
  // también la arista contigua de otra parte dentro de la misma celda.
  const entrada=new Map(),salida=new Map()
  const vincular=(m,a,d)=>m.set(a+'',m.has(a+'')?null:d)
  for(const r of tramos){
   const n=r.length-1
   if(n<1)continue
   vincular(entrada,r[n],r[n-1]);vincular(salida,r[0],r[1])
  }
  return (p,s)=>(s<0?entrada:salida).get(p+'')
 }
 // Los extremos redondos de las vías transversales pueden sobresalir
 // del sardinel recto de un separador. Rectificar sólo abultamientos
 // cortos entre dos tramos alineados y orientados en el mismo sentido.
 function rectificar(r){
  if(r.length<5)return r
  let quitar,i=0
  for(let j=1;j<r.length;j++){
   const A=r[j-1],x=r[j][0]-A[0],z=r[j][1]-A[1]
   if(x*x+z*z<45)continue
   if(i&&j-i>2&&j-i<=7){
    const [X,Z]=r[i],a=A[0]-X,b=A[1]-Z,l=hypot(a,b),u=X-r[i-1][0],v=Z-r[i-1][1]
    if(l>1.15&&l<9.5&&abs(a*z-b*x)<.039*(a*x+b*z)&&abs(a*v-b*u)<.039*(a*u+b*v)){
     let k=i+1
     for(;k<j-1;k++){
      const dx=r[k][0]-X,dz=r[k][1]-Z,t=a*dx+b*dz,w=(a*dz-b*dx)/l
      if(t<0||t>l*l||w<.06||w>1.43)break
     }
     if(k===j-1){
      quitar??=new Set()
      for(let k=i+1;k<j-1;k++)quitar.add(k)
     }
    }
   }
   i=j
  }
  return quitar?r.filter((_,k)=>!quitar.has(k)):r
 }
 const rio127=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.interior127)?.mod:null
 const interior127=rio127?.interior127
 const andenPropio=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.andenPropio)?.mod.andenPropio:null
 const pastoAnden=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.andenVerde)?.mod.andenVerde:null
 // Separadores de pasto de la 86, la 87 y la Novena en La Cabrera (laCabrera.js).
 // Donde se cruzan dos avenidas (la 63 con la Boyacá, la 80 con la Cali), responde la primera que tenga el punto.
 const verdes=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.map(g=>g.mod.separadorVerde).filter(Boolean)??[]:[]
 const verde54=verdes.length<2?verdes[0]??null:Object.assign((x,z)=>{for(const f of verdes){const w=f(x,z);if(w)return w}return 0},{
  sinPintar:(x,z)=>Math.max(...verdes.map(f=>f.sinPintar?.(x,z)??0)),
  acabado:(...a)=>{for(const f of verdes){const q=f.acabado?.(...a);if(q)return q}},duro:(x,z)=>verdes.find(f=>f(x,z))?.duro?.(x,z)})
 // En la Séptima, solo el eje longitudinal tiene pavimento específico.
 const cicloPropio=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.ciclorutaOriginal)?.mod:null
 bordes=(cicloPropio?.bordesSeptima?.(bordes)??bordes).map(rectificar)
 if(centro)bordes=centro.bordes(bordes)
 const bordillo=extremos(bordes),ciclo=extremos(zonas.filter(([t])=>t===7).map(([,r])=>r))
 function unir(r,k,P,u,v,l,ancho,continuar=bordillo){
  const n=r.length-1,cerrada=r[0][0]===r[n][0]&&r[0][1]===r[n][1]
  const extremo=(i,s)=>{
   const q=r[i+s]||(cerrada?r[s<0?n-1:1]:continuar(r[i],s))
   if(!q)return 0
   const a=q[0]-r[i][0],d=q[1]-r[i][1],L=hypot(a,d)
   const giro=(u*d-v*a)/max(.001,L+s*(u*a+v*d))
   const tope=min(1.31,.47*min(l,L)/ancho)
   // El límite por longitud evita pliegues en la cara interior. Hacia
   // el exterior, aplicarlo abría una cuña entre losas consecutivas.
   if(giro < -tope&&continuar===bordillo&&tope<1.31){
    const clave=Math.round(r[i][0]*10)*65536+Math.round(r[i][1]*10)
    if(!esquinasOcupadas.has(clave))return max(-1.31,giro)
   }
   return max(-tope,min(tope,giro))
  }
  const a=extremo(k-1,-1),d=(a+extremo(k,1))/l
  return [(s,w,y)=>P(s+w*(a-s*d),w,y),a,l*d-a]
 }
 // El ángulo de los pasos se mide sobre el eje de la vía, no del andén.
 const cruces=nivel?pasos.map(([x,z,a,w])=>[x,z,Math.cos(a),Math.sin(a),w]):[]
 // Recortar la ciclorruta contra cada triángulo del andén o del asfalto.
 // Las intersecciones llevan la altura interpolada del mismo plano que pisan,
 // también en las pendientes y en los rebajes de los pasos peatonales.
 const ciclos=[],ciclosPorCelda=new Map(),ladoCiclo=12
 const claveCiclo=(i,j)=>i*65536+j
 function recorte(p,a,b,c){
  if(!p.length)return p
  const r=[]
  let u=p[p.length-1],h=a*u[0]+b*u[1]+c
  for(const v of p){
   const H=a*v[0]+b*v[1]+c
   if((H>=0)!==(h>=0)){
    const t=h/(h-H)
    if(t>1e-8&&t<1-1e-8)r.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,u[2]+(v[2]-u[2])*t])
   }
   if(H>=0)r.push(v)
   h=H;u=v
  }
  return r
 }
 function superficie(m,c,pts,rep){
  plano(m,c,pts,rep)
  if(ciclos.length)proyectar(pts,false)
 }
 function proyectar(pts,calle){
  const [A,B,C,D]=pts
  const x0=min(A[0],B[0],C[0],D[0]),x1=max(A[0],B[0],C[0],D[0])
  const z0=min(A[2],B[2],C[2],D[2]),z1=max(A[2],B[2],C[2],D[2])
  const cx=floor(x0/ladoCiclo),cz=floor(z0/ladoCiclo)
  // Una cara que cruza la cuadrícula conserva el orden de los tramos.
  // Las caras pequeñas consultan la lista de su celda en ese mismo orden.
  const candidatos=cx===floor(x1/ladoCiclo)&&cz===floor(z1/ladoCiclo)?ciclosPorCelda.get(claveCiclo(cx,cz)):ciclos
  if(!candidatos)return
  for(const r of candidatos){
   if(x0>r.x1||x1<r.x0||z0>r.z1||z1<r.z0)continue
   const {x,z,u,v,l,a,d,P}=r
   const lado=([X,y,Z])=>(Z-z)*u-(X-x)*v
   const i=lado(A),j=lado(B),k=lado(C),h=lado(D)
   if(min(i,j,k,h)>1.18||max(i,j,k,h)<-1.18)continue
   const local=([X,y,Z],w)=>[(X-x)*u+(Z-z)*v,w,y+altura(X,Z)]
   const emitir=(q,tinta,tinte,offset,escala)=>{
    if(q.length<3)return
    const puntos=q.map(([s,w,y])=>{
     const p=P(s,w,y+offset)
     p[0]=Math.fround(p[0]);p[2]=Math.fround(p[2])
     p[1]-=altura(p[0],p[2])
     return p
    })
    const A=puntos[0]
    for(let k=2;k<puntos.length;k++){
     const B=puntos[k-1],C=puntos[k]
     if((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2])>1e-6)plano(tinta,tinte,[A,B,C],escala)
    }
   }
   const cruce=calle&&abs(u*(B[2]-A[2])-v*(B[0]-A[0]))>.58*hypot(B[0]-A[0],B[2]-A[2])
   const marca=calle?.014:.023
   const pieza=q=>{
    for(const m of r.marcas)if(min(q[0][0],q[1][0],q[2][0])<=m.s+.95&&max(q[0][0],q[1][0],q[2][0])>=m.s-.95){
     m.capas.push([q[0],q[1],q[2],calle?.016:.025])
    }
    q=recorte(recorte(q,1,-a,0),-1,-d,l)
    q=recorte(recorte(q,0,1,1.18),0,-1,1.18)
    if(q.length<3)return
    if(calle)emitir(q,'road',asfaltoCiclo,.007,6.3)
    else emitir(q,'old',concretoCiclo,.016,3.2)
    if(nivel<2)return
    if(calle)for(const signo of [-1,1])emitir(recorte(q,0,signo,cruce?-1.07:-1.111),'paint',0xc9c5b5,marca,1)
    const linea=recorte(recorte(q,0,1,.046),0,-1,.046)
    if(linea.length<3)return
    let s0=l,s1=0
    for(const [s] of linea){s0=min(s0,s);s1=max(s1,s)}
    for(let s=floor((s0+r.fase)/4.4)*4.4-r.fase;s<s1;s+=4.4){
     if(s+1.67<=s0)continue
     emitir(recorte(recorte(linea,1,0,-s),-1,0,s+1.67),'paint',0xdabb71,marca,1)
    }
   }
   const p=local(A,i),q=local(C,k)
   pieza([p,local(B,j),q]);pieza([p,q,local(D,h)])
  }
 }
 function* cicloruta(r){
  let fase=0
  yield* tramo(r,(l,P,banda,x,z,u,v,k)=>{
   const [Q,a,d]=unir(r,k,P,u,v,l,1.18,ciclo)
   const X=x+l*u,Z=z+l*v,paso=l/ceil(l/(nivel===2?(alta?2.8:4.4):alta?4:8))
   const marcas=[]
   if(nivel===2)for(let s=11.8-fase%4.4;s<l-6;s+=39.6){
    const [a,,d]=P(s,0,0)
    if(!cruces.some(([px,pz,,,w])=>(a-px)**2+(d-pz)**2<(w+3)**2))marcas.push({s,capas:[]})
   }
   if(nivel){
    const tramo={P,x,z,u,v,l,a,d,fase,marcas,x0:min(x,X)-2.2,x1:max(x,X)+2.2,z0:min(z,Z)-2.2,z1:max(z,Z)+2.2}
    ciclos.push(tramo)
    for(let i=floor(tramo.x0/ladoCiclo);i<=floor(tramo.x1/ladoCiclo);i++)for(let j=floor(tramo.z0/ladoCiclo);j<=floor(tramo.z1/ladoCiclo);j++){
     const clave=claveCiclo(i,j),lista=ciclosPorCelda.get(clave)
     if(lista)lista.push(tramo)
     else ciclosPorCelda.set(clave,[tramo])
    }
   }
   const franja=(m,c,s,e,w,y,rep)=>plano(m,c,[Q(s,w,y),Q(e,w,y),Q(e,-w,y),Q(s,-w,y)],rep)
   const nueva=carpeta(x+u*l*.5,z+v*l*.5)
   corrido=nueva
   for(let s=0;s<l-.001;s+=paso)franja(...nueva?['road',asfaltoCiclo]:['old',concretoCiclo],s,min(l,s+paso),1.18,.161,nueva?6.3:3.2)
   corrido=0
   if(nivel===2)for(let s=-fase%4.4;s<l;s+=4.4){
    if(s+1.67>0)franja('paint',0xdabb71,max(0,s),min(l,s+1.67),.046,.171,1)
   }
   fase+=l
  })
 }
 function* poligono(r,m,c,h,rep){
  // Los puntos de trabajo guardan el índice de dibujo. Las copias de
  // las esquinas originales no modifican las zonas usadas en colisiones.
  // Las dos caras de una arista deben seguir la misma pendiente. En
  // laderas el refinado adaptativo puede cortar sólo una de las dos.
  const corredor=j===2&&i>=-2&&i<=2&&r.some(([x,z])=>z>=425&&z<=525&&x>=-525)
  const unir=(fina||corredor)&&nivel===2&&m==='grass',medios=unir?new Map():null,caras=[]
  const puntos=r.map(([x,z],i)=>[x,z,undefined,i])
  let siguiente=r.length,turno=1
  const llave=(a,b)=>a[3]<b[3]?a[3]*2097152+b[3]:b[3]*2097152+a[3]
  let lote,color
  const vertice=p=>{
   if(p[2]!==undefined)return p[2]
   const i=lote.pos.length/3
   lote.pos.push(p[0],h,p[1]);lote.n.push(0,1,0)
   lote.c.push(color.r,color.g,color.b);lote.u.push(p[0]/rep,p[1]/rep+corrido)
   return p[2]=i
  }
  const l=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2
  function elevacion(p){
   if(p[4]!==turno){p[4]=turno;p[5]=altura(p[0],p[1])}
   return p[5]
  }
  // Un triángulo grande puede producir miles de fragmentos sobre una
  // ladera. Recorrer el mismo árbol en profundidad con una pila interrumpible.
  const pendientesTri=[]
  function tri(a,b1,d){
   const A=l(a,b1),B=l(b1,d),C=l(d,a),L=max(A,B,C)
   let cortar=L>(alta?100:nivel?196:484)
   if(!cortar&&unir&&L>5.5){
    // Detectar depresiones del MDT. Dividir siempre la arista más
    // larga hace que la triangulación converja incluso en puntas.
    const comprobar=(a,b,l)=>{
     if(l<=5.5||cortar)return
     const error=(elevacion(a)+elevacion(b))*.5-altura((a[0]+b[0])*.5,(a[1]+b[1])*.5)
     if(error>.014||error<-.055)cortar=true
    }
    comprobar(a,b1,A);comprobar(b1,d,B);comprobar(d,a,C)
   }
   if(cortar){
    if(B===L){const tmp=a;a=b1;b1=d;d=tmp}
    else if(C===L){const tmp=d;d=b1;b1=a;a=tmp}
    const k=unir?llave(a,b1):0
    let mid=medios?.get(k)
    if(!mid){
     mid=[(a[0]+b1[0])*.5,(a[1]+b1[1])*.5,undefined,siguiente++]
     medios?.set(k,mid)
    }
    pendientesTri.push(d,b1,mid,d,mid,a);return
   }
   if(unir)caras.push(a,b1,d)
   else emitir(a,b1,d)
  }
  function emitir(a,b1,d){
   if(unir){
    let p=medios.get(llave(a,b1))
    if(p){emitir(a,p,d);emitir(p,b1,d);return}
    p=medios.get(llave(b1,d))
    if(p){emitir(b1,p,a);emitir(p,d,a);return}
    p=medios.get(llave(d,a))
    if(p){emitir(d,p,b1);emitir(p,a,b1);return}
   }
   if(!lote){
    plano(m,c,[a,b1,d].map(([x,z])=>[x,h,z]),rep)
    lote=b.chunks?.[m]
    if(lote){
     color=new T.Color(c)
     const i=lote.pos.length/3
     a[2]=i-3;b1[2]=i-2;d[2]=i-1
    }
   }else lote.i.push(vertice(a),vertice(b1),vertice(d))
  }
  let trabajo=0
  for(const [a,f,g] of T.ShapeUtils.triangulateShape(r.map(p=>new T.Vector2(...p)),[])){
   tri(puntos[g],puntos[f],puntos[a])
   while(pendientesTri.length){
    tri(pendientesTri.pop(),pendientesTri.pop(),pendientesTri.pop())
    if(++trabajo===384){trabajo=0;turno++;yield}
   }
  }
  for(let j=0;j<caras.length;j+=3){
   if(j&&j%768===0)yield
   emitir(caras[j],caras[j+1],caras[j+2])
  }
 }
 // El catálogo se corta por sector antes de publicar. Una sola banda de
 // caras comparte el material de flujo y conserva la distancia en las curvas.
 if(mats.corriente&&mats.estanque){
  // Fuera del núcleo no hay catálogo: el agua sale de las zonas de la celda, salvo donde la
  // dibuja el módulo del canal de la 127.
  const agua=redAgua[i+'_'+j]??(sectorUrbano(i,j)||!rio127&&(abs(i)>11||abs(j)>11)?zonas.filter(([t,,malla])=>!aguaPropia(malla)&&(t===3||t===9||t===10))
   // El agua de completar_zonas.mjs puede ir sobre un parque ya dibujado: sube 8 cm para que el
   // pasto, que se triangula distinto, no asome por el espejo. En un cauce hondo la diferencia es mayor.
   .map(([t,r,malla])=>[t===3?0:t===9?2.64:6.64,t!==3?0:cauces.has(i+'_'+j)?.2:malla==='cobertura'?.08:0,r]):[])
  const laminas=agua.filter(q=>!q[0]).map(q=>q[2])
  for(const [ancho,fase,r] of agua){
   if(ancho===7&&rio127?.sustituyeAgua127(i+'_'+j,r))continue
   if(!ancho){yield* poligono(r,'estanque',0xffffff,.151+fase,1);continue}
   let recorridoAgua=fase
   yield* tramo(r,(l,P,banda,x,z,u,v,k)=>{
    const w=ancho*.5,h=.164,[Q]=unir(r,k,P,u,v,l,w,()=>null)
    const n=ceil(l/(nivel===2?3.25:8))
    for(let m=0;m<n;m++){
     const s=l*m/n,e=l*(m+1)/n,a=recorridoAgua+s,d=recorridoAgua+e
     b.face('corriente',[Q(s,w,h),Q(e,w,h),Q(e,-w,h),Q(s,-w,h)],0xffffff,[a,1,d,1,d,-1,a,-1])
     if(nivel===2)for(const signo of [-1,1]){
      // Se quita sólo si 60 cm más allá sigue habiendo agua: en la orilla misma se queda.
      const M=Q((s+e)/2,signo*(w+.6),h)
      if(!bordeSeco(laminas,M[0],M[2]))continue
      const lo=signo*w,hi=signo*(w+.24),A=Q(s,lo,h-.018),B=Q(e,lo,h-.018)
      const C=Q(e,hi,h+.063),D=Q(s,hi,h+.063)
      b.face('solid',signo>0?[D,C,B,A]:[A,B,C,D],ancho>=4?0x827e70:0x637055)
     }
    }
    recorridoAgua+=l
   })
   yield
  }
 }
 let piezas=0
 for(let [t,r,malla,desde] of zonas){
  // Retazos pequeños junto a una avenida: salen desde ese nivel de detalle (cali.js).
  if(desde>nivel)continue
  // Cada parque dibuja su superficie con cotas propias. Conservar los
  // anillos para mapa y colisión, sin una segunda lámina sobre el terreno.
  if(aguaPropia(malla))continue
  // Contorno de un predio que sólo pinta el mapa: su pasto lo pone el piso base.
  if(malla==='mapa'||malla==='patio'&&nivel<2)continue
  if(mats.corriente&&mats.estanque&&(t===3||t===9||t===10))continue
  if(centro?.omitir(t,r))continue
  if((piezas+=r.length)>=36){piezas=0;yield}
  // El predio del Liceo cruza cuatro celdas. Los recortes de las
  // tres pistas se sustituyen juntos por las canchas completas en 4_5.
  if(t===4&&i>=3&&i<=4&&j>=4&&j<=5&&r.every(([x,z])=>x>=890&&x<=973&&z>=990&&z<=1069))continue
  if(t<=5){
   const sotobosque=malla==='ladera' // source/vacios/arbolar.mjs: suelo en sombra entre copas
   if(verde&&t===2&&!sotobosque)continue
   const piso=t===5&&pisosPredio[malla]
   if(piso){
    corrido=piso[0]==='old'?suelta:carpeta(...r[0])
    yield* poligono(r,piso[0],piso[1],.153+piso[3],piso[2])
    corrido=0;continue
   }
   // Las de fútbol se pintan enteras más abajo; aquí llegan en pedazos.
   const cancha=t===4?canchaDe(i+'_'+j,r):undefined
   if(deFutbol(cancha))continue
   if(t===4){yield* poligono(r,...pisoCancha(cancha,r),.162,6.3);continue}
   const m=t<=2?'grass':t===5?'pavers':'solid',c=sotobosque?0x54754f:[0,0x99d49d,0x68966c,0x56777f,,0xc4bdb4][t]
   // El prado de un predio va más abajo que su bosque y sus pisos para no asomar en la ladera.
   // Pasto y bosque suelen venir uno sobre otro: con 3 mm entre los dos se atravesaban.
   yield* poligono(r,m,c,malla==='prado'?.122:[0,.141,.160,.147,.162,.164][t],t===5?5:6.3)
  }else{
   if(t===7){
    if(!cicloPropio?.ciclorutaOriginal(r))yield* cicloruta(r)
    continue
   }
   const tramoVirrey=t===6&&j===2&&i>=-2&&i<=5&&r.every(([,h])=>h>=427&&h<=545)
   const w=[.87,1.18,2.45,1.32,3.32][t-6]
   yield* tramo(r,function*(l,P,banda,x,z,u,v,k){
    const [Q]=unir(r,k,P,u,v,l,w,()=>null)
    // Caminos longitudinales del parque. Ajustar la malla al relieve en los
    // tramos largos y dejar los cruces de calzada a su cota original.
    const virrey=tramoVirrey&&Math.abs(u)>.64&&x>=-522&&x<1160&&z<=544&&!(x>=82&&x<=104)
    const corto=fina&&nivel===2,n=ceil(l/(corto||virrey?1.65:alta?4:8)),filas=corto?ceil(2*w/1.8):1
    const h=virrey?.182:.154+t*.001
    // La Caracas en obra se guarda como senderos, sin eje de coches.
    // Usar sus dos bordes reales, incluso donde la vía se curva en Héroes.
    const senda=t===6&&sendaCaracas(ejeMetro,x+u*l*.5,z+v*l*.5,u,v)
    const emitir=senda?null:virrey?reticula('ladrilloVirrey',0xd4dedf,h,4.8,n+1,filas+1):reticula(t>=9?'solid':'paving',[0xc9d9e9,null,0xc5d2e3,0x536f73,0x4c6d77][t-6],h,3.2,n+1,filas+1)
    const pausa=max(1,floor(96/filas))
    for(let j=0;j<n;j++){
     if(virrey&&nivel===2)for(const signo of [-1,1]){
      const a=l*j/n,e=l*(j+1)/n,d=signo*w,L=d+signo*.105
      const borde=[Q(a,L,h),Q(e,L,h),Q(e,d,h),Q(a,d,h)]
      plano('paving',0xb8c6d0,signo>0?borde:borde.reverse(),3.5)
     }
     if(j&&j%pausa===0)yield
     for(let f=0;f<filas;f++){
      const s=l*j/n,e=l*(j+1)/n,a=w-2*w*f/filas,d=w-2*w*(f+1)/filas
      const A=Q(s,a,h),B=Q(e,a,h),C=Q(e,d,h),D=Q(s,d,h)
      if(senda){
       const origen=(x*u+z*v)%58,banda=12288+senda.tipo
       const m=(origen+s)/2.9,r=(origen+e)/2.9,alto=banda+(a+1.386)/2.9,o=banda+(d+1.386)/2.9
       b.face('paving',[A,B,C,D],0xffffff,[m,alto,r,alto,r,o,m,o])
      }else emitir(j+f*(n+1),A[0],A[2],B[0],B[2],C[0],C[2],D[0],D[2])
     }
    }
   })
  }
 }
 yield* pintarCanchas(b,i,j,zonas,nivel,poligono)
 yield
 recorrido=0
 // Vías privadas de adoquín o piedra: [material, color, metros por repetición] (cerrosAlpes.js).
 const pisoVia=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.pisoVia)?.mod.pisoVia:null
 for(const [ancho,clase,nombre,r] of vias){
  const w=ancho/100,propia=typeof conjuntoDe==='function'?conjuntoDe(i+'_'+j)?.find(g=>g.mod.viaPropia)?.mod.viaPropia(ancho,clase,nombre):0 // La Calera: tono y raya propios.
  yield* tramo(r,function*(l,P,banda,x,z,u,v,idx){
   const [,g0,g1]=unir(r,idx,P,u,v,l,w,()=>null)
   const cruce=obra94&&nivel===2&&x> -325&&x< -188&&z> -390&&z< -280
   const n=ceil(l/(cruce?1.6:alta?(nivel===2?1.75:3):nivel?5:9)),paso=l/n
   const filas=ceil(2*w/(cruce?1.5:alta?(nivel===2?1.9:3.6):5.7))
   const propio=pisoVia?.(nombre,x+u*l*.5,z+v*l*.5),calzada=propio?reticula(propio[0],propio[1],.2,propio[2],n+1,filas+1):reticula('road',propia||0xbcbcbf,.185,6.3,n+1,filas+1,carpeta(x+u*l*.5,z+v*l*.5))
   const pausa=max(1,floor((ciclos.length?32:96)/filas))
   let adoquin
   // asfalto: suelo que ya cubre un módulo. Ni pasto debajo, que asoma en el borde, ni vía de losas.
   const pisoLocal=centro||propio||propia||recien?.(x+u*l*.5,z+v*l*.5)||red.asfalto?.(x+u*l*.5,z+v*l*.5)?null:barrio?.calzada(nombre,clase) // una vía recién hecha no lleva el piso del barrio
   if(pisoLocal){
    // Cortar donde la calle entra en otra más ancha: allí manda el pavimento de la avenida.
    const tapada=s=>{const X=x+s*u,Z=z+s*v;for(const [W,c,,q] of vias)if(c>clase||c===clase&&W>ancho)for(let h=1;h<q.length;h++){
     const [a,g]=q[h-1],A=q[h][0]-a,G=q[h][1]-g,L=A*A+G*G||1,t=min(1,max(0,((X-a)*A+(Z-g)*G)/L));if((X-a-t*A)**2+(Z-g-t*G)**2<(W/100)**2)return true}return false}
    let s0=-.35,s1=l+.35;while(s0<l&&tapada(s0))s0+=.3;while(s1>s0&&tapada(s1))s1-=.3
    const y=barrio.cota(u),m=max(1,ceil((s1-s0)/(nivel===2?4:9))),p=(s1-s0)/m
    // Donde el suelo se curva a lo largo o a lo ancho, los mismos cortes del asfalto: con otros, éste asomaba entre las losas.
    const h=(q,o=0)=>altura(x+q*u-v*o,z+q*v+u*o),curva=nivel===2&&([-w,0,w].some(o=>[.25,.5,.75].some(q=>abs(h(l*q,o)-h(0,o)-(h(l,o)-h(0,o))*q)>.003))||[0,.25,.5,.75,1].some(q=>abs(h(l*q,w)+h(l*q,-w)-2*h(l*q))>.003)),cortes=[s0],franjas=curva?filas:2
    if(curva){for(let k=1;k<n;k++)if(k*paso>s0+.05&&k*paso<s1-.05)cortes.push(k*paso)}else for(let k=1;k<m;k++)cortes.push(s0+k*p)
    cortes.push(s1)
    if(s1-s0>.4)for(let k=0;k<cortes.length-1;k++){
     const s=cortes[k],e=cortes[k+1]
     for(let q=0;q<franjas;q++){const a=-w+2*w*q/franjas,d=-w+2*w*(q+1)/franjas;barrio.pista(b,pisoLocal,[P(s,d,y),P(e,d,y),P(e,a,y),P(s,a,y)],s,e,a,d,x*u+z*v)}
     if(k%12===11)yield
    }
   }
   for(let k=0;k<n;k++){
    if(k&&k%pausa===0)yield
    const t=(k+.5)*paso
    if(enCentro(x+t*u,z+t*v)||centro?.calzada(nombre,x+t*u,z+t*v))continue
    const s=k?k*paso:-.35,e=k===n-1?l+.35:(k+1)*paso
    for(let q=0;q<filas;q++){
     const a=-w+2*w*q/filas,d=-w+2*w*(q+1)/filas
     const A=P(k?s:min(s,max(-1.9,d*g0)),d,.185),B=P(k===n-1?max(e,l-max(-1.9,d*g1)):e,d,.185)
     const C=P(k===n-1?max(e,l-max(-1.9,a*g1)):e,a,.185),D=P(k?s:min(s,max(-1.9,a*g0)),a,.185)
     const emitir=i>=4&&j<=-10&&typeof calleAntigua==='function'&&calleAntigua(T,mats,nombre,x+t*u,z+t*v)
       ?(adoquin??=reticula('adoquinUsaquen',0xeeeeee,.185,4.2,n+1,filas+1)):calzada
     emitir(k+(filas-q-1)*(n+1),A[0],A[2],B[0],B[2],C[0],C[2],D[0],D[2])
     if(ciclos.length)proyectar([A,B,C,D],true)
    }
   }
   if(!nivel)return
   const carriles=numeroCarriles(w,clase),libres=[]
   if(carriles<2||propio||propia)return
   for(const [px,pz,a,d] of cruces){
    if(abs(u*a+v*d)<.86||abs((px-x)*v-(pz-z)*u)>.57)continue
    libres.push((px-x)*u+(pz-z)*v)
   }
   for(let k=1;k<carriles;k++)for(let s=2.7;s<l-1;s+=6.7){
    const t=s+1.55,o=(2*k/carriles-1)*w
    if(enCentro(x+t*u,z+t*v)||libres.some(h=>abs(h-t)<3.87))continue
   if(obra94?.enCebra94(x+t*u-o*v,z+t*v+o*u))continue
    if(ciclos.some(c=>{
     const dx=x+t*u-o*v-c.x,dz=z+t*v+o*u-c.z,h=dx*c.u+dz*c.v
     return h>-1.64&&h<c.l+1.64&&abs(dx*c.v-dz*c.u)<1.28+1.62*abs(u*c.v-v*c.u)
    }))continue
    if(centro?.sinPintura?.(x+(s+1.5)*u,z+(s+1.5)*v))continue
    banda('paint',0xd0cabb,s,min(s+3.15,l),o-.058,o+.058,.201)
   }
  })
 }
 // Bordes de la unión de calzadas. La normal positiva apunta al andén.
 // Mantener el mismo pavimento en los tres niveles de detalle.
 yield
 const ejes=ejesAnden(vias)
 // Neutralizar la base cálida de la textura en la losa de todos los
 // niveles. El andén es continuo salvo las guías táctiles de los vados.
 // Seleccionar por distancia al eje y tangente del bordillo. Así las
 // esquinas reservadas y los vados conservan sus propias losas.
 const ejesNorte=[]
 if(nivel)for(const [cm,,nombre,r] of vias){
  const once=nombre==='Avenida Carrera 11'||nombre==='Carrera 11'
  const calle94=nombre==='Avenida Calle 94'
  if(!once&&!calle94)continue
  for(let k=1;k<r.length;k++){
   const [a,c]=r[k-1],dx=r[k][0]-a,dz=r[k][1]-c,l=hypot(dx,dz)
   if(l>.2)ejesNorte.push({a,c,u:dx/l,v:dz/l,l,r:cm/100,ruta:once?11:94})
  }
 }
 function acabadoNorte(x,z,u,v){
  for(const q of ejesNorte){
   if(abs(u*q.u+v*q.v)<.96)continue
   const a=x-q.a,c=z-q.c,t=a*q.u+c*q.v
   if(t<-.45||t>q.l+.45||abs(abs(a*q.v-c*q.u)-q.r)>.58)continue
   if(q.ruta===94&&(x< -726||x>1173||abs(x-645)<44||abs(x-96)<46))continue
   if(q.ruta!==94&&(z< -2900||z>2785))continue
   return q.ruta
  }
 }
 const losaAnden=0xcadbed
 const tonos=[0xb6c9de,0xacbfd7,0xb2c6dd,0xa4b2c3,0xb9c8d9,0xafbbc8,0x9caebe]
 const caraBorde=[0x615f58,0x979289,0x979289,0x615f58]
 const caraFondo=[0x615b51,0x88837b,0x88837b,0x615b51]
 const hierro=[0x4a4843,0x52504c,0x65635c,0x5b5853]
 // Prolongar hasta la calzada sólo garajes realmente conectados.
 const garajes=[]
 if(nivel===2&&i===1&&j===0)garajes.push(vadoParqueo93)
 // Nove se modela a mano, por lo que su acceso lateral no aparece
 // en el inventario de puertas generado por edificios().
 if(nivel===2&&i===-2&&j===-2)garajes.push([-429.38976,-702.84395,.309786,.950806,2.38])
 if(nivel===2&&b.accesos)for(const [x,z,u,v,w,l,g,garaje] of b.accesos)if(garaje){
  const k=hypot(1,g),d=l+2.55*k
  garajes.push([x+d*v,z-d*u,u,v,w*k+.07])
 }
 yield
 recorrido=0
 // Compartir el cupo entre curvas, vados y tramos contiguos. El recorte
 // contra una ciclorruta puede emitir varias caras por losa del andén.
 const cupoAnden=ciclos.length?5:9
 let trabajoAnden=0
 const pausarAnden=()=>{
  if(++trabajoAnden<cupoAnden)return false
  trabajoAnden=0;return true
 }
 for(const r of bordes)yield* tramo(r,function*(l,P,banda,x,z,u,v,k){
  // El giro termina cerca de la esquina. Las juntas de vados y losas
  // vuelven a ser transversales al eje en los tramos rectos.
  const [,g0,g1]=unir(r,k,P,u,v,l,2.57),radio=min(l*.5,3.6)
  const Q=(s,w,y)=>P(s+w*(g0*max(0,1-s/radio)-g1*max(0,1-(l-s)/radio)),w,y)
  const maximo=alta?(nivel===2?1.75:3):nivel?5:9
  const cortes=nivel===2&&obra94?obra94.vadosCalle94(x,z,u,v,l):[],paralelas=[]
  if(nivel===2)for(const [px,pz,a,d,w] of cruces){
   if(abs(u*a+v*d)<.88||abs((px-x)*v-(pz-z)*u-w)>.52)continue
   const s=(px-x)*u+(pz-z)*v
   if(s>.93&&s<l-.93)cortes.push([s-1,s+1,false])
  }
  if(nivel===2)for(const c of ciclos){
   const det=u*c.v-v*c.u
   if(abs(det)<.58){
    if(abs(det)<.245&&l>=3.5){
     const dot=u*c.u+v*c.v,t=(x-c.x)*c.u+(z-c.z)*c.v,r=t+dot*l
     const w=((x-c.x)*c.v-(z-c.z)*c.u)/dot,m=det/dot
     if(max(t,r)>=0&&min(t,r)<=c.l&&max(w,w+m*l)>-1.46&&min(w,w+m*l)<4.04)paralelas.push({t,dot,w,m,det,l:c.l})
    }
    continue
   }
   const s=((c.x-x)*c.v-(c.z-z)*c.u)/det,t=((c.x-x)*v-(c.z-z)*u)/det
   if(s<=.93||s>=l-.93||t<0||t>c.l)continue
   const extremo=s+2.57*(u*c.u+v*c.v)/det,semi=1.19/abs(det)
   cortes.push([min(s,extremo)-semi,max(s,extremo)+semi,true])
  }
  if(l>3.1)for(const [X,Z,A,D,w] of garajes){
   if(A*u+D*v<.76||abs((X-x)*v-(Z-z)*u)>.03)continue
   const s=(X-x)*u+(Z-z)*v
   if(s<w+.6||s>l-w-.6)continue
   if(cortes.some(([a,d,,g])=>!g&&s+w+1.18>a&&s-w-1.18<d))continue
   if(ciclos.some(c=>{
    const dx=X-c.x,dz=Z-c.z,t=max(0,min(c.l,dx*c.u+dz*c.v))
    return (dx-c.u*t)**2+(dz-c.v*t)**2<(w+2.7)**2
   }))continue
   // Descartar un acceso aunque el árbol esté al fondo del andén.
   if(arboles.some(([a,d])=>abs((a-X)*u+(d-Z)*v)<w+.75&&abs((d-Z)*u-(a-X)*v)<2.9))continue
   cortes.push([s-w,s+w,false,true])
  }
  if(cortes.length>1)cortes.sort((a,d)=>a[0]-d[0])
  // Si la ciclovía discurre sobre la junta longitudinal con la vía o
  // el césped, salvar el escalón dentro de la propia franja. La acera
  // conserva su plano peatonal a partir de 1,48 m del eje ciclista.
  function perfil(s){
   for(const c of paralelas){
    const d=c.w+c.m*s,t=c.t+c.dot*s+c.det*d
    if(t<-.02||t>c.l+.02)continue
    const tras=d>1.285,h=min(1,(1.285-abs(tras?d-2.57:d))/.153)
    if(h<=0)continue
    const w=max(.245,min(2.52,tras?d-1.138:d+1.138))
    const y=.287-h*(tras?.126:.094)
    return tras?{frente:.287,fondo:y,a:max(.224,w-.315),b:w,rebaje:0,tras}:
                {frente:y,fondo:.287,a:w,b:min(2.548,w+.315),rebaje:h,tras}
   }
  }
  // El primer corte de un vado comparte el borde de una placa entera.
  // Interpolar en esa arista evita rendijas por la curvatura del MDT.
  function junta(s,d){
   const a=Q(s,.202,0),b=Q(s,2.57,0),p=Q(s,d,.287)
   const h=altura(a[0],a[2])
   p[1]+=h+(altura(b[0],b[2])-h)*(d-.202)/2.368-altura(p[0],p[2])
   return p
  }
  const acabado=acabadoAnden(ejes,x+l*.5*u,z+l*.5*v,u,v)||verde54?.acabado?.(x+l*.5*u,z+l*.5*v,u,v)
  // U mide el avance sobre la calle y V el ancho útil. El desplazamiento
  // entero de V identifica la sección sin desplazar el normal map repetido.
  // Conservar las caras originales para los alcorques y las rampas.
  // Separador de la Séptima junto al cruce de la 85. Seguir sus dos
  // bordes internos hasta la esquina, sin pintar el andén de los locales.
  const mediana85=i===5&&j===4&&acabado?.via==='Avenida Carrera 7'&&
   (z+v*l/2>800&&z+v*l/2<944)&&(v<0?x>1180&&x<1187:x<1190&&x>1185)
  const fase=((x*u+z*v)%58+58)%58
  const rutaAnden=!acabado&&l>1.95&&acabadoNorte(x+.5*l*u,z+.5*l*v,u,v)
  // Salitre: franja de ladrillo y adoquín gris (1), o losas de concreto con juntas de ladrillo (2).
  const andenZona=!acabado&&!rutaAnden&&andenPropio?.(x+.5*l*u-1.3*v,z+.5*l*v+1.3*u),origenJuntas=x*u+z*v
  const losas={},biseles={}
  // En la avenida: 1 quita los sardineles de colores, 2 también la baldosa del barrio y 3 pone el andén en ladrillo.
  const avenida=verde54?.sinPintar?.(x+u*l/2,z+v*l/2)??0
  const andenBarrio=barrio?.conAnden&&!acabado&&!centro&&!(avenida>1)?(t,s,e,w)=>barrio.anden(b,t,x,z,u,v,s,e,w):null
  function pisoAnden(t,s,e,w,guia){
   if(andenZona===1&&w<1.3){
    const a=junta(s,1.45),d=junta(e,1.45)
    plano('paving',0x9ea6ad,[t[0],t[1],d,a],2.4);plano(nivel===2?'pavers':'paving',nivel===2?0xc99c8a:0xdc8a76,[a,d,t[2],t[3]],2.08) // de lejos, el mismo tono sin otra malla
    return
   }
   if(andenZona){
    plano('paving',andenZona===1?0x9ea6ad:0xb4bac0,t,2.9)
    if(nivel!==2||andenZona===1)return
    for(let k=ceil((origenJuntas+s+.13)/3);k*3<origenJuntas+e-.13;k++){
     const q=[junta(k*3-origenJuntas-.12,2.57),junta(k*3-origenJuntas+.12,2.57),junta(k*3-origenJuntas+.12,w),junta(k*3-origenJuntas-.12,w)]
     for(const r of q)r[1]+=.012
     plano('pavers',0xc08f7c,q,1.4)
    }
    return
   }
   if(andenBarrio)return andenBarrio(t,s,e,w)
   if(!acabado)return avenida===3?plano('pavers',0xc8a693,t,2.08):continua(losas,'paving',losaAnden,t,2.9)
   const canal=acabado.tipo+(guia&&acabado.guia&&!mediana85?5:0)
   const a=(fase+s)/2.9,d=(fase+e)/2.9,b=12288+canal
   const v=b+2.57/2.9,h=b+w/2.9
   if(losas.canal!==canal){losas.B=null;losas.canal=canal}
   continua(losas,'paving',0xffffff,t,2.9,[a,v,d,v,d,h,a,h])
  }
  let contador=k,drenaje=0
  function placa(s,e,f,g,bici=false,garaje=false,tactilLocal=false){
   const M=paralelas.length&&!f?perfil(s):null,N=paralelas.length&&!g?perfil(e):null
   if((M||N)&&!f&&!g&&e-s>.83&&(M?.tras!==N?.tras||abs(M.a-N.a)>.43)){
    const h=(s+e)*.5
    placa(s,h,0,0);placa(h,e,0,0);return
   }
   const vado=f||g,m=M?.rebaje||0,n=N?.rebaje||0,p=.305-.103*f-m*.129,q=.305-.103*g-n*.129
   // El acceso peatonal termina en plano, la franja ciclista continúa
   // hasta la cota del sendero del separador y no tropieza con el respaldo.
   const S=M?M.fondo:bici?.287-.126*f:.287,E=N?N.fondo:bici?.287-.126*g:.287
   const desnivel=garaje?.085*(.61-.202)/(.61-.016):.085
   const F=M?M.frente:.287-desnivel*f,G=N?N.frente:.287-desnivel*g
   const enMediana=(interior127||pastoAnden||verde54)&&!vado&&!bici&&!M&&!N&&!garaje,mediana127=enMediana&&(interior127?.(i+'_'+j,x+u*(s+e)/2,z+v*(s+e)/2,u,v)||!!pastoAnden?.(x+u*(s+e)/2-1.3*v,z+v*(s+e)/2+1.3*u)||verde54?.(...(p=>[p[0],p[2]])(Q((s+e)/2,1.1,0))))
   // Rebajes y pasos de bicicleta en un separador angosto: la rampa de 2,57 m también cruzaba al carril del otro lado.
   const paso54=verde54&&!mediana127&&!garaje&&(vado||bici||M||N)?verde54(...(p=>[p[0],p[2]])(Q((s+e)/2,1.1,0))):0
   const angosto=typeof paso54==='number'&&paso54&&abs(paso54)<2.4?abs(paso54):0
   if(angosto){
    const t=[Q(s,angosto,F),Q(e,angosto,G),Q(e,.202,G),Q(s,.202,F)]
    plano('paving',losaAnden,t,2.9);if(ciclos.length)proyectar(t,bici)
   }else if(mediana127){
    // Un separador angosto trae su medio ancho, negativo si es de concreto: la franja de 2,57 m montaba en el carril del otro lado.
    const W=typeof mediana127==='number'?abs(mediana127):2.57,Y=W<2.57?.287:.25
    const [M,C,R]=mediana127<0?verde54.duro?.(x+u*(s+e)/2,z+v*(s+e)/2)??['paving',losaAnden,4]:['grass',0x99c67c,4]
    plano(M,C,[Q(s,W,Y),Q(e,W,Y),Q(e,.202,.287),Q(s,.202,.287)],R)
   }else if(M||N){
    const seccion=(t,r,a,b)=>{
     const h=bici?a+(b-a)*1.278/2.368:.287
     if(!r&&a===.287&&b===.287)return [Q(t,.202,a),junta(t,.841),junta(t,1.48),Q(t,2.57,b)]
     return [Q(t,.202,a),r?Q(t,r.a,a):Q(t,.841,(a+h)*.5),r?Q(t,r.b,b):Q(t,1.48,h),Q(t,2.57,b)]
    }
    const a=seccion(s,M,F,S),d=seccion(e,N,G,E)
    // Si el eje coincide con el borde longitudinal, mantener el
    // asfalto coloreado hasta el otro costado sin cortar la pintura.
    const asfalto=m>.57||n>.57
    for(let k=1;k<4;k++){
     const t=[a[k],d[k],d[k-1],a[k-1]]
     plano(avenida===3?'pavers':'paving',avenida===3?0xc8a693:losaAnden,t,avenida===3?2.08:2.9)
     proyectar(t,asfalto)
    }
    if(asfalto){
     const cierre=(w,y,m)=>Q(w,-.02-.51*max(0,12*m-11),y-.005*m)
     proyectar([a[0],d[0],cierre(e,q,n),cierre(s,p,m)],true)
    }
   }else if(bici){
    const a=Q(s,2.57,S),d=Q(e,2.57,E)
    plano('paving',0xc0cedf,[a,d,Q(e,.202,G),Q(s,.202,F)],2.9)
    proyectar([a,d,Q(e,-.02,q),Q(s,-.02,p)],false)
   }else if(vado){
    // Un garaje sólo modifica los primeros 61 cm y deja plana la
    // circulación peatonal, incluso en una calle de fuerte pendiente.
    const ancho=garaje?.61:1.48
    const rampa=garaje&&f&&g
    const a=f?Q(s,ancho,.287):junta(s,ancho),d=g?Q(e,ancho,.287):junta(e,ancho)
    superficie('paving',garaje?0xacb8c6:0xc0cedf,[a,d,rampa?Q(e,.016,q):Q(e,.202,G),rampa?Q(s,.016,p):Q(s,.202,F)],2.9)
    const t=[Q(s,2.57,.287),Q(e,2.57,.287),d,a]
    pisoAnden(t,s,e,ancho,garaje)
    if(ciclos.length)proyectar(t,false)
   }else{
    const t=[Q(s,2.57,.287),Q(e,2.57,.287),Q(e,.202,.287),Q(s,.202,.287)]
    if(rutaAnden&&!paralelas.length){
     const loseta88=rutaAnden===11&&x<637&&x>627&&z+v*(s+e)/2>365&&z+v*(s+e)/2<451
     const rojo=!loseta88&&(rutaAnden===11&&z>350&&z<1700||rutaAnden===94&&x<300)
     const tono=rojo?0xc8a693:0xd8cebf
     plano(rojo?'pavers':'paving',tono,t,rojo?2.08:2.9)
     if(nivel===2&&e-s>.36){
      // Alinear el relieve con los vértices del andén incluso en la ladera.
      const tira=(a,d,w,W,c,y=.006)=>{
       const P=(m,k)=>{const p=junta(m,k);p[1]+=y;return p}
       const vertices=[P(a,W),P(d,W),P(d,w),P(a,w)]
       const corte=obra94?.recortarCruce94(vertices)
       if(corte)tramoRecortado('solid',c,corte,1)
       else planoOriginal('solid',c,vertices,1)
      }
      tira(s,e,.23,.37,rojo?0x8a5545:0xa09581)
      tira(s,e,2.39,2.52,rojo?0x895342:0x938878)
      if(!rojo)tira(s,s+.018,.37,2.39,0x928a7f)
      if(loseta88){
       for(let j=0;j<6;j++)tira(s,e,.46+j*.345,.473+j*.345,0x978f82)
       for(let m=s+.32;m<e-.02;m+=.32)tira(m,m+.012,.36,2.4,0x9a9184)
      }else if(rutaAnden===11){
       tira(s,e,1.51,1.81,rojo?0xe0b164:0xcabb90,.009)
       for(let j=0;j<3;j++)tira(s,e,1.551+j*.09,1.579+j*.09,0xb08c51,.016)
      }
     }
    }else pisoAnden(t,s,e,.202,true)
    if(ciclos.length)proyectar(t,false)
   }
   const pintura=mediana85&&!vado&&!bici&&!M&&!N
   // Mantener la alternancia reglada del separador pintado. Para el
   // hormigón desnudo, variar los lotes según la posición de cada pieza.
   const lote=Math.imul(floor((x+s*u)*10),0x27d4eb2d)^Math.imul(floor((z+s*v)*10),0x165667b1)
   const color=pintura?(contador%2?0x343532:0xffc43b):tonos[(lote>>>0)%tonos.length]
   contador++
   const a=nivel===2?.016:-.02
   // Canal negativo reservado para la cara superior y el bisel. Mantener
   // las coordenadas compartidas incluso cuando una esquina cambia de ancho.
   const U=(fase+s)/1.42,V=(fase+e)/1.42
   if(!garaje||!f||!g){
    const tapa=[Q(s,.202,F),Q(e,.202,G),Q(e,a,q),Q(s,a,p)]
    const corte=obra94?.recortarCruce94(tapa)
    if(corte)tramoRecortado('paving',color,corte,1.42)
    else b.face('paving',tapa,color,uvSardinel(U,V,.202,a))
   }
   if(!nivel)return
   const h=nivel===2?p-.022+.017*(f+m):p,H=nivel===2?q-.022+.017*(g+n):q
   if(nivel===2){
    continua(pintura?{}:biseles,'paving',pintura?color:0xabbed6,
     [Q(s,a,p),Q(e,a,q),Q(e,-.02,H),Q(s,-.02,h)],1.42,uvSardinel(U,V,a,-.02))
   }
   const sardinel=[Q(s,-.02,.087),Q(s,-.02,h),Q(e,-.02,H),Q(e,-.02,.087)]
   const respaldo=[Q(e,2.57,-.09),Q(e,2.57,E),Q(s,2.57,S),Q(s,2.57,-.09)]
   const borde94=obra94?.recortarCruce94(sardinel),respaldo94=obra94?.recortarCruce94(respaldo)
   if(borde94)tramoRecortado('solid',caraBorde,borde94,1)
   else b.face('solid',sardinel,pintura?color:caraBorde)
   if(barrio&&nivel===2&&!vado&&!bici&&!M&&!N&&!mediana127&&!verde54?.sinPintar?.(x+u*(s+e)/2,z+v*(s+e)/2))barrio.sardinel(b,Q,x,z,u,v,s,e)
   if(mediana127||angosto)return
   // El respaldo de la franja no va por dentro de un carril de TransMilenio: ahí la losa ya la recortó.
   if(red.zonaTM&&red.invasionTM&&[s,(s+e)/2,e].some(t=>{const [x,,z]=Q(t,2.57,0);return red.invasionTM(x,z,.4)}))return
   // El respaldo que cae en el vano no se ve, pero sigue dando sombra: una franja oscura en el muro de la zanja.
   if(excavado((respaldo[1][0]+respaldo[2][0])*.5,(respaldo[1][2]+respaldo[2][2])*.5));
   else if(respaldo94)tramoRecortado('solid',caraFondo,respaldo94,1)
   else b.face('solid',respaldo,caraFondo)
   const franja=(m,c,d,D,y,rep)=>plano(m,c,[Q(s,D,y),Q(e,D,y),Q(e,d,y),Q(s,d,y)],rep)
   if(M&&(M.tras||M.b>1.89)||N&&(N.tras||N.b>1.89))return
   if(f&&g&&!bici&&!garaje&&!tactilLocal){
    franja('paving',0xedbd68,1.493,1.841,.294,1.1)
    if(nivel===2)for(let j=0;j<3;j++)franja('paving',0xce9c4d,1.539+j*.107,1.57+j*.107,.3,1.1)
   }
  }
  function* regular(a,d){
   if(d<=a)return
   const n=ceil((d-a)/maximo),paso=(d-a)/n
   for(let j=0;j<n;j++){
    placa(a+j*paso,a+(j+1)*paso,0,0)
    if(pausarAnden())yield
   }
   if(nivel!==2||d-a<9)return
   // Marco, lecho, nervaduras y travesaño. Mantener libres los rebajes.
   for(let s=max(drenaje,a+5.4);s<d-2.6;s+=24){
    drenaje=s+24
    if(obra94?.sobreCalzada94?.(x+s*u,z+s*v,.25))continue
    banda('solid',0x474640,s,s+.868,-.519,-.059,.197)
    banda('solid',0x1d1f1e,s+.047,s+.821,-.477,-.102,.2)
    for(let j=0;j<9;j++)banda('solid',hierro,s+.078+j*.084,s+.111+j*.084,-.484,-.096,.205)
    banda('solid',0x4e4e4a,s+.043,s+.827,-.309,-.274,.208)
    if(pausarAnden())yield
   }
  }
  let inicio=0
  for(let t=0;t<cortes.length;t++){
   let [s,e,bici,garaje,tactilLocal]=cortes[t]
   while(t+1<cortes.length&&cortes[t+1][0]-e<1.16){
    const q=cortes[++t]
    e=max(e,q[1]);bici||=q[2];tactilLocal||=q[4]
   }
   const a=s<.61?0:s-.54,A=max(s,a+.31),d=e>l-.61?l:e+.54,D=min(e,d-.31)
   yield* regular(inicio,a)
   placa(a,A,0,1,bici,garaje)
   if(pausarAnden())yield
   const n=ceil((D-A)/maximo)
   for(let k=0;k<n;k++){
    placa(A+k*(D-A)/n,A+(k+1)*(D-A)/n,1,1,bici,garaje,tactilLocal)
    if(pausarAnden())yield
   }
   placa(D,d,1,0,bici,garaje)
   if(pausarAnden())yield
   inicio=d
  }
  yield* regular(inicio,l)
 })
 yield
 // Esténcil pintado en los tramos largos. Las nueve muestras evitan
 // partir el símbolo entre un sardinel y el asfalto o sobre un rebaje.
 for(const {P,marcas} of ciclos)for(const {s,capas} of marcas){
  yield
  let minY=Infinity,maxY=-Infinity
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const p=s+i*.95,q=j*1.04
   let h=.174
   const [x,,z]=P(p,q,0)
   for(const [A,B,C,H] of capas){
    const u=B[0]-A[0],v=B[1]-A[1],a=C[0]-A[0],d=C[1]-A[1],det=u*d-v*a
    const t=((p-A[0])*d-(q-A[1])*a)/det,m=((q-A[1])*u-(p-A[0])*v)/det
    if(t<-.001||m<-.001||t+m>1.001)continue
    h=max(h,A[2]+t*(B[2]-A[2])+m*(C[2]-A[2])+H-altura(x,z))
   }
   minY=min(minY,h);maxY=max(maxY,h)
  }
  if(maxY-minY>.012)continue
  // Sentidos opuestos. Cada ciclista conserva la derecha sin que la
  // orientación original del eje decida a qué lado se lee el símbolo.
  for(const dir of [-1,1]){
   const punto=(x,z)=>P(s+dir*z*1.12,dir*(.577+x*.74),maxY)
   const tinta=pts=>b.face('paint',pts,0xd9d6c6)
   for(const x of [-.369,.369]){
    const aro=(k,r)=>punto(x+r*Math.cos(k*Math.PI/5),-.142+r*Math.sin(k*Math.PI/5))
    let a=aro(0,.226),d=aro(0,.168)
    for(let k=1;k<=10;k++){
     const A=aro(k,.226),D=aro(k,.168)
     tinta([a,A,D,d]);a=A;d=D
    }
   }
   const linea=(a,b,c,d)=>{
    const k=.03/hypot(c-a,d-b),u=(d-b)*k,v=(a-c)*k
    tinta([punto(a+u,b+v),punto(c+u,d+v),punto(c-u,d-v),punto(a-u,b-v)])
   }
   linea(-.37,-.142,-.021,-.142);linea(-.37,-.142,-.148,.176)
   linea(-.021,-.142,-.188,.307);linea(-.299,.307,-.087,.307)
   linea(-.021,-.142,.255,.184);linea(-.148,.176,.255,.184)
   linea(.37,-.142,.207,.342);linea(.182,.342,.36,.342)
   linea(0,.472,0,.796);linea(-.21,.631,0,.796);linea(.21,.631,0,.796)
  }
 }
}
function cruces(b,d,nivel){
 if(!nivel)return
 for(const [x,z,a,w] of d[7]||[]){
  const u=Math.cos(a),v=Math.sin(a)
  const P=(l,t)=>[x+u*l-v*t,.211,z+v*l+u*t]
  const barra=(l,h,t,s)=>b.face('paint',[P(l,t+s),P(l+h,t+s),P(l+h,t),P(l,t)],0xc5c3b4)
  const m=Math.floor(w/.88)
  for(let k=-m;k<m;k++)barra(-1.17,2.34,k*.88+.24,.38)
  if(w>3.1)barra(2.18,.24,-w+.32,w-.39)
 }
}
// Asentar y medir en los mismos turnos. Si se dejan sin preparar, encuadre
// y Three recorren de golpe todas las mallas al incorporarlas a la escena.
// Una fachada suele repetir la misma planta en todos los pisos. Reutilizar
// el spline sólo dentro de un paso síncrono, antes de que pueda cambiar el MDT.
const cotasSector=new Float64Array(3*512)
function alturaEnCache(cotas,x,z){
 const k=(((x*109)|0)^((z*239)|0))&511
 if(cotas[k]!==x||cotas[k+512]!==z){
  cotas[k]=x;cotas[k+512]=z;cotas[k+1024]=altura(x,z)
 }
 return cotas[k+1024]
}
function* asentarSector(g,recalcular){
 const paso=2048*3,a=g.attributes.position.array,caja=new T.Box3()
 const bajo=caja.min,alto=caja.max
 for(let j=0;j<a.length;j+=paso){
  const fin=min(a.length,j+paso)
  cotasSector.fill(NaN,0,512)
  for(let i=j;i<fin;i+=3){
   const x=a[i],z=a[i+2]
   a[i+1]+=alturaEnCache(cotasSector,x,z)
   // Medir sobre el valor ya redondeado a Float32, igual que Three.
   const y=a[i+1]
   bajo.x=min(bajo.x,x);bajo.y=min(bajo.y,y);bajo.z=min(bajo.z,z)
   alto.x=max(alto.x,x);alto.y=max(alto.y,y);alto.z=max(alto.z,z)
  }
  if(a.length>=paso)yield
 }
 g.boundingBox=caja
 const esfera=g.boundingSphere=new T.Sphere()
 const centro=caja.getCenter(esfera.center)
 let radio2=0
 // El lote normal usa índices, posiciones vec3 y normales Float32.
 // En mallas de prueba u otros formatos delegar en la biblioteca.
 const normal=g.attributes.normal
 if(recalcular&&(!g.index||!normal||!(normal.array instanceof Float32Array))){
  g.computeVertexNormals()
  recalcular=false
 }
 const n=recalcular?normal.array:null
 if(n){
  const caras=g.index.array
  n.fill(0)
  // Misma suma ponderada por área y en el mismo orden de triángulos
  // que computeVertexNormals. Las caras degeneradas aportan cero.
  for(let j=0;j<caras.length;j+=paso){
   const fin=min(caras.length,j+paso)
   for(let i=j;i<fin;i+=3){
    const p=caras[i]*3,q=caras[i+1]*3,r=caras[i+2]*3
    const x=a[r]-a[q],y=a[r+1]-a[q+1],z=a[r+2]-a[q+2]
    const u=a[p]-a[q],v=a[p+1]-a[q+1],w=a[p+2]-a[q+2]
    const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u
    n[p]+=X;n[p+1]+=Y;n[p+2]+=Z
    n[q]+=X;n[q+1]+=Y;n[q+2]+=Z
    n[r]+=X;n[r+1]+=Y;n[r+2]+=Z
   }
   if(caras.length>=paso)yield
  }
 }
 for(let j=0;j<a.length;j+=paso){
  const fin=min(a.length,j+paso)
  for(let i=j;i<fin;i+=3){
   const x=a[i]-centro.x,y=a[i+1]-centro.y,z=a[i+2]-centro.z
   radio2=max(radio2,x*x+y*y+z*z)
   if(n){
    const u=n[i],v=n[i+1],w=n[i+2],k=1/(Math.sqrt(u*u+v*v+w*w)||1)
    n[i]=u*k;n[i+1]=v*k;n[i+2]=w*k
   }
  }
  if(j+paso<a.length)yield
 }
 esfera.radius=Math.sqrt(radio2)
 if(n)normal.needsUpdate=true
}
// Ajustar los avisos antes de subirlos a la GPU. No modificar texturas
// compartidas ni mapas de datos. Los letreros cercanos conservan su resolución.
function* ajustarAvisos(locales,n,preparar){
 const limite=n?32768:8192
 for(const m of Object.values(locales)){
  const mapa=m.map
  if(!mapa)continue
  if(n===2||!mapa.isCanvasTexture){preparar?.(mapa);continue}
  const c=mapa.image,escala=Math.sqrt(limite/(c.width*c.height))
  if(escala>=1){preparar?.(mapa);continue}
  const copia=document.createElement('canvas')
  copia.width=Math.max(1,Math.round(c.width*escala))
  copia.height=Math.max(1,Math.round(c.height*escala))
  copia.getContext('2d').drawImage(c,0,0,copia.width,copia.height)
  mapa.image=copia
  preparar?.(mapa)
  yield
 }
}
// Terminar fuera de la escena. El sector anterior sigue dando imagen y
// colisiones hasta que la nueva geometría, su relieve y sus normales estén listos.
// Las piezas fijas de una cuadra terminada se apoyan en la escena
// inmóvil. Propagar al montar, al mover la raíz y en consultas forzadas.
// Si cambia la jerarquía se vuelve al recorrido normal de Three.
function matricesSector(forzar){
 if(forzar||this.matrixWorldNeedsUpdate||this.matrixAutoUpdate||this.parent!==scene)
  T.Group.prototype.updateMatrixWorld.call(this,forzar)
}
function reabrirSector(){
 delete this.updateMatrixWorld
 this.removeEventListener('childadded',reabrirSector)
}
function* construir(t,d,n,locales,g,prepararProgramas,cortar,calle,catalogo){
 prepararMuros()
 const b=new Batch(g,false),alCompletar=[]
 if(n===2)b.apoyoSalto=scene.userData.saltos?.lote(g)
 const obra94=t.i>=-2&&t.i<=-1&&t.j>=-2&&t.j<=-1?{enCebra94,recortarCruce94,vadosCalle94,sobreCalzada94}:null
 if(obra94&&d[7]?.some(([x,z])=>sustituyeCruce94(x,z))){
  d=d.slice()
  d[7]=d[7].filter(([x,z])=>!sustituyeCruce94(x,z))
 }
 b.alCompletar=fn=>alCompletar.push(fn)
 g.userData.calleFija=true
 g.matrixAutoUpdate=false;g.updateMatrix()
 g.name='Sector '+t.id+' · '+n
 // La copia visual deja intactos los datos de colisión y la caché.
 // Los edificios modelados desde fotos van antes que el modelo de su calle.
 // Cada calle recibe la lista completa: hay andenes, postes y cerramientos
 // que sólo dibuja si encuentra cierto predio.
 const fotos=catalogo?.separarFotos(t.id,d)
 if(fotos)d=fotos.sinAvisos
 if(calle)d=calle.preparar(t,d,n)??d
 const dCalle=d
 if(fotos)d=fotos.quitar(d)
 separadores(b,d,n,t.i,t.j)
 yield* dibujarSeparadoresNorte(b,t.i,t.j)
 yield
 yield* dibujarMetro(b,t.id,n,altura)
 if(typeof dibujarFerrocarril==='function')yield* dibujarFerrocarril(b,t.id,n)
 yield* dibujarObras(b,t.id,n,altura)
 yield* dibujarParques(b,t.id,n,altura)
 const grupos=conjuntoDe(t.id)
 const lotes=grupos?d[1].filter(([id])=>!grupos.some(g=>g.mod.sustituye?.(id,t.id,n)||(n===2||g.dibujo==='parqueVirrey'||g.dibujo==='felicidad'||g.dibujo==='moderno'||g.dibujo==='japon'||g.dibujo==='octava')&&g.ids?.has(id))):d[1]
 if(!n&&t.i<2){
  // Una celda distante también puede contener cientos de predios.
  for(let i=0;i<lotes.length;i+=6){
   edificios(b,lotes.slice(i,i+6),n)
   yield
  }
  for(const [id] of fotos?.predios??[]){yield* catalogo.dibujarFoto(b,fotos,id,n);yield}
 }
 else{
  // Arriba los pisos deben ser horizontales, aunque el acceso siga la pendiente local.
  // Los edificios comparten vértices entre caras. Ajustar solo la copia
  // temporal que consume Batch protege esos originales y evita miles de slice.
  const cuatro=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],tres=cuatro.slice(0,3)
  // Las ventanas de distintos pisos comparten columnas. Conservar alturas
  // exactas sólo durante la construcción, antes del redondeo a Float32.
  const cotas=fotos?new Float64Array(3*512):null
  let revisionCotas=-1
  let medio,planta,ultimoX,ultimoZ,desnivel
  const local={g,alCompletar:b.alCompletar,face(m,pts,c,uv,norms){
   if(cotas&&revisionCotas!==revisionRelieve){
    cotas.fill(NaN,0,512);revisionCotas=revisionRelieve;ultimoX=Infinity
   }
   const cara=pts.length===4?cuatro:tres
   for(let k=0;k<pts.length;k++){
    const a=pts[k],x=a[0],y=a[1],z=a[2],p=cara[k]
    if(x!==ultimoX||z!==ultimoZ){
     ultimoX=x;ultimoZ=z
     desnivel=medio-(cotas?alturaEnCache(cotas,x,z):altura(x,z))
    }
    p[0]=x;p[1]=y+desnivel*min(1,max(0,(y-.16)/planta));p[2]=z
   }
   b.face(m,cara,c,uv,norms)
  }}
  for(const predio of fotos?[...lotes,...fotos.predios]:lotes){
   let bajo=Infinity,alto=-Infinity
   for(const p of predio[3]){
    const h=altura(p[0],p[1]);bajo=min(bajo,h);alto=max(alto,h)
   }
   medio=(alto+bajo)*.5;ultimoX=Infinity
   planta=max(3.4,min(predio[1]*2.9,alto-bajo+1.4))
   if(fotos?.datos.edificios[predio[0]]){yield* catalogo.dibujarFoto(local,fotos,predio[0],n,prepararProgramas?.aviso,b);yield;continue}
   const pasos=edificios(local,[predio],n,d[6],d,b,true)
   if(pasos)yield* pasos
   yield
  }
 }
 // Los predios ya han registrado qué garajes llegan al andén.
 yield
 const suelo=fotos?.suelo(d)??d
 yield* fasesSuelo(b,t.i,t.j,suelo,n,obra94)
 if(t.id==='4_5')yield* patioLiceo(b,n)
 if(t.j<=-4)yield* entornoNorte(T,mats,b,d,n,t)
 if(n===2)yield* jardines(b,suelo,t.i,t.j)
 yield
 if(grupos)yield* dibujarConjuntos(b,t,n,d,altura,T,mats)
 const ramas=arborizacion(b,suelo,n,true,t.id)
 if(ramas)yield* ramas
 yield
 cruces(b,d,n)
 if(n&&t.i>=2&&t.i<=5&&t.j>=0&&t.j<=1)yield* eje93(b,d,n,t.i,t.j,mats.estanque?'estanque':'steel')
 if(n===2&&locales&&d[6]?.length){
  const negocios=locales(b,d,n,true)
  if(negocios)yield* negocios
 }
 if(t.i===2&&t.j===0){
  b.subdividir=true
  const pasos=parque(b,n,true,d)
  if(pasos)yield* pasos
 }
 yield
 if(calle){
  const locales=b.materiales=Object.create(mats)
  g.userData.liberarCalle=()=>{
   for(const m of Object.values(locales)){m.map?.dispose();m.dispose()}
  }
  yield* calle.detalle({b:fotos?fotos.fueraDe(b):b,t,d:dCalle,n,altura,T,mats:locales})
  yield* ajustarAvisos(locales,n,prepararProgramas?.aviso)
 }
 if(b.terminar)yield* b.terminar()
 else b.finish()
 // El Virrey, TransMilenio y los pasos inferiores cambian el programa
 // de los materiales. Anticipar la variante que se verá en pantalla.
 // Conservar el material base para las normales y la sombra de cada suelo.
 const corte127=grupos?.find(g=>g.mod.cortar127)?.mod.cortar127
 const originales=cortar||corte127?g.children.map(o=>o.material):null
 if(cortar)cortar(g,t.i,t.j)
 if(corte127)corte127(g,t.id,T,mats)
 prepararProgramas?.(g)
 yield
 for(let i=0;i<g.children.length;i++){
  const o=g.children[i],m=originales?originales[i]:o.material
  // El agua recibe la sombra del entorno. Proyectarla también sobre
  // su propio lecho causa franjas de interferencia a pocos centímetros.
  o.castShadow=n===2&&!m.userData?.sinSombra&&m!==mats.corriente&&m!==mats.estanque&&m!==mats.piscina&&!m.userData?.sueloSeptima&&!m.userData?.normalesSuelo&&![mats.senalSitp,mats.vidrioSitp,mats.road,mats.adoquinUsaquen,mats.paint,mats.ladrilloVirrey,mats.pavers,mats.old,mats.grass,mats.paving].includes(m)
  o.receiveShadow=n>0
  // Las instancias llegan apoyadas en el relieve por su matriz.
  if(!o.isInstancedMesh)yield* asentarSector(o.geometry,m===mats.grass||m===mats.road||m===mats.adoquinUsaquen||m===mats.old||m===mats.paving||!!m.userData?.normalesSuelo)
  o.matrixAutoUpdate=false;o.updateMatrix()
  // Ya es definitiva: a la cola de subida, en paralelo con el resto de la cuadra.
  if(!o.userData.geometriaCompartida){
   // En celular se empaca primero, al final.
   if(!telefono||o.isInstancedMesh)scene.userData.encolarSubida?.(g,o.geometry,true)
   if(o.isInstancedMesh)scene.userData.encolarSubida?.(g,o.instanceMatrix,true)
  }
  yield
 }
 if(scene.userData.prepararEncuadre)yield* scene.userData.prepararEncuadre(g)
 if(n>=1&&scene.userData.prepararEspejo){
  // Durante un viaje la cámara aún está en el lugar de salida. El relieve
  // del destino ya está disponible al terminar la geometría del sector.
  const d=t.destino
  yield* scene.userData.prepararEspejo(g,d?new T.Vector3(d.x,altura(d.x,d.z)+2,d.z):undefined)
 }
 if(telefono)g.userData.sinCopias=true
 if(telefono)for(const o of g.children)if(o.isMesh&&!o.isInstancedMesh&&!o.userData.geometriaCompartida){yield* empacar(T,o);soltarMalla(T,o)}
 // Subir los atributos por tramos dentro de los turnos de la cuadra. Al
 // publicarla, Three los copia dentro de la GPU en vez de transferirlos en draw.
 if(scene.userData.subirGeometrias){
  const propias=[]
  for(const o of g.children)if(o.isMesh&&!o.userData.geometriaCompartida){
   propias.push(o.geometry)
   if(o.isInstancedMesh)propias.push(o.instanceMatrix)
  }
  yield* scene.userData.subirGeometrias(propias)
 }
 for(const publicar of alCompletar)publicar()
 // Las cajas de los sectores estáticos se pueden descartar en conjunto.
 g.userData.sectorEstatico=true
 if(g.children.every(o=>o.isMesh&&!o.matrixAutoUpdate&&!o.children.length&&!o.isSkinnedMesh)){
  g.matrixWorldNeedsUpdate=true
  g.updateMatrixWorld=matricesSector
  g.addEventListener('childadded',reabrirSector)
 }
 g.userData.accesos=b.accesos
 return g
}
function liberar(g){g.userData.liberarAvisosCentro?.();g.userData.liberarLetrerosFoto?.();g.userData.liberarCalle?.();g.userData.liberarCorteTM?.();scene.remove(g);const m=g.userData.rotulos;if(m){m.map.dispose();m.dispose();if(mats.rotulos===m)delete mats.rotulos}for(const o of g.children){if(!o.userData.geometriaCompartida)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()}}
const radio=mobile?406:530
// Desde el aire no hay fachadas que tapen lo de atrás: el detalle llega más lejos que a pie.
// Con menos de 8 GB la mitad de cuadras: cada una en detalle ocupa unos 15 MB.
const corto=(globalThis.navigator?.deviceMemory??8)<8
const radioVuelo=mobile?406:corto?700:1000,medioVuelo=mobile?214:1100,finoVuelo=mobile?88:corto?250:450
const cuadro=(x,z,i,j)=>hypot(max(0,abs(x-i*256)-128),max(0,abs(z+115-j*256)-128))
export function sectores(prepararProgramas,cortar,medir,calles){
 // El catálogo es opcional. Si llega tarde, mantener la cuadra visible
 // mientras se prepara el reemplazo con el mismo presupuesto de trabajo.
 const modelosFoto=new Map(),esperanModelo=new Set()
 // En celular, los catálogos que fallaron se vuelven a pedir mientras la cuadra siga puesta: 5, 15 y 45 s, y luego cada minuto.
 const espejada=new Map(),faltaFoto=new Map()
 function repetirFoto(id){const n=(faltaFoto.get(id)?.n??-1)+1;faltaFoto.set(id,{n,cuando:performance.now()+min(60000,5000*3**n)})}
 function cuidarFotos(){
  const ahora=performance.now()
  for(const [id,f] of faltaFoto){
   if(!activos.has(id)&&!cache.has(id)){faltaFoto.delete(id);continue}
   if(ahora>=f.cuando&&activos.has(id)&&!esperanModelo.has(id)){const q=activos.get(id);pedirModelos(id,q.i,q.j)}
  }
  // Y los de cuadras que ya no están puestas ni guardadas se sueltan: manejando un rato se juntaban todos.
  for(const [id,mod] of modelosFoto)if(!activos.has(id)&&!cache.has(id)&&!recibidos.has(id)&&!peticiones.has(id)&&tarea?.t.id!==id){modelosFoto.delete(id);mod.olvidarFotos(id)}
 }
 let arriba=false
 let catalogoFoto
 function pedirModelos(id,i,j){
  if(modelosFoto.has(id)||esperanModelo.has(id))return
  esperanModelo.add(id)
  catalogoFoto??=import('./edificiosFoto.js')
  catalogoFoto.then(async mod=>{
   if(!mod.celdasFoto.has(id))return
   if(await mod.prepararFotos(id,()=>cuadro(ultimoX,ultimoZ,i,j))){modelosFoto.set(id,mod);faltaFoto.delete(id)}
   else if(telefono)repetirFoto(id)
  }).catch(e=>{catalogoFoto=null;console.warn('Sin modelos de fachada',e);if(telefono)repetirFoto(id)}).finally(()=>{esperanModelo.delete(id);pendientes=true})
 }
 const recibidos=new Map()
 const activos=new Map(),peticiones=new Map(),cache=new Map(),fallos=new Map()
 const tropiezos=new Map()
 let avance=0
 const tropezar=id=>tropiezos.set(id,(tropiezos.get(id)||0)+1)
 let objetivos=[],ultimoX=Infinity,ultimoZ=Infinity,proximo=0
 let pendientes=false,entorno=null,entornoVial=null,revision=0
 // Con la pantalla de carga puesta sólo se baja y se arma lo que hace falta para entrar. Lo de más allá compite por la red
 // y va adelante en la fila: la regla de abajo pone primero lo que se ve al fondo.
 let alcanceInicial=Infinity,soloBajar=false
 // Adelantar la descarga a 96 m del sector, antes del cambio a
 // nivel 2 a 88 m. Las celdas ya en caché siguen el mismo camino.
 let locales,cargandoLocales=false,reintento=0,esperarHasta=0
 function acercarLocales(ahora){
  cargandoLocales=true
  if(!reintento)esperarHasta=ahora+2500
  // Su grafo incluye las tiendas y cafés. Una única promesa garantiza
  // que estén listos antes de montar las vitrinas y sus materiales.
  import('./locales.js').then(m=>{locales=m.locales},e=>{
   console.warn('No se pudieron cargar los comercios',e)
   reintento=performance.now()+4200;esperarHasta=0
  }).finally(()=>{cargandoLocales=false;pendientes=true})
 }
 // Conservar la caché de los sectores sin cambios. Sólo estos archivos
 // urbanos incorporan el arbolado nuevo de los parques y humedales.
 const arbolado3=new Set(`-12_48 -12_49 -12_50 -12_51 -13_48 -13_49 -13_50 -13_51 -13_52 -14_48 -14_49 -14_50 -14_51 -15_48 -15_49 -15_50 -15_51
-10_12 -10_13 -10_14 -10_15 -18_-46 -19_-46 -19_-47 -19_-48 -20_-48 -20_-49
-21_-49 -21_-50 -29_-58 -30_-57 -30_-58 -32_5 -33_5 -34_5 -34_6 -35_-44
-35_-45 -35_-46 -35_2 -35_3 -35_4 -35_5 -36_-44 -36_-45 -36_-46 -36_2
-36_3 -37_1 -37_2 -37_3 -37_4 -37_5 -38_0 -38_1 -38_2 -38_3
-38_4 -38_5 -39_0 -39_1 -39_2 -40_0 -40_1 -40_2 -41_-1 -41_0
-41_1 -41_2 -42_-1 -42_0 -42_1 -42_2 -43_-1 -43_0 -43_1 -43_2
-44_-1 -44_0 -44_1 -45_0 -45_1 -46_1 -47_22 -47_23 -6_13 -7_13
-7_14 -8_13 -8_14 -8_15 -9_12 -9_13 -9_14 -9_15`.split(/\s+/))
 const versionesUrbanas={"-10_-35":"41225462c1","-10_14":"7052fdb2b1","-10_15":"531a6bee9a","-10_17":"17f19e85af","-10_18":"26ef87a8bb","-10_24":"756d84a0dd","-10_25":"9dc4be836d","-10_43":"20d08b4e8d","-10_50":"1b130c3ffb","-11_-12":"4641a9342a","-11_-13":"4aa3bcaa59","-11_14":"9bb405465c","-11_15":"a676d769e3","-11_23":"6c23207d80","-11_24":"4681607db1","-11_25":"e526801fe8","-11_36":"cbd22b1a03","-11_37":"99c9f9d1e8","-11_43":"7859d21317","-12_-11":"6bfb36a4cc","-12_-12":"4a04ca969c","-12_-13":"b19e6e20aa","-12_-14":"6c07f030ea","-12_-15":"dc27a2f9ec","-12_23":"3414d769d3","-12_24":"6ea8a011a3","-12_25":"7c16f15c20","-12_36":"f204844384","-12_37":"669f41914a","-12_43":"90e1f12b90","-12_47":"fff6654025","-13_-41":"8ee61f850b","-13_-42":"75fe875438","-13_-43":"256fa64c0d","-13_-6":"cfae4c0074","-13_13":"d1c57b4b0c","-13_22":"7450b8178d","-13_23":"22ea1e636d","-13_24":"6e1c335c57","-13_42":"f28fd1d2e5","-13_43":"e4c2f954c0","-14_-43":"2100cd1781","-14_-44":"29a5f25b46","-14_-5":"de86e5c434","-14_13":"c6f5c68f92","-14_22":"e7d7bcdb59","-14_23":"edbbcad0b6","-14_24":"9cc7a9e5fe","-14_42":"fc30675634","-14_60":"15bda247ca","-15_-5":"f74bd63be7","-15_13":"04af9bbfd6","-15_14":"8bb64ff492","-15_22":"dbc1ae9b15","-15_23":"b37181567c","-15_24":"9ef9002449","-15_33":"bb0fdbe54d","-15_42":"7bac317638","-15_61":"04c407e2b6","-15_62":"b97e9fd03a","-16_-22":"6008172614","-16_-41":"9473149a38","-16_-42":"967b2a3657","-16_-43":"d498885815","-16_-5":"63efa1a675","-16_13":"3d53802388","-16_14":"8c298852d8","-16_21":"494d6124ae","-16_22":"66a8d231e0","-16_23":"ffb0c56ab4","-16_41":"9590392c6f","-16_42":"9b75e36282","-17_13":"42469e927f","-17_14":"01ed4c62b2","-17_21":"58625a70ef","-17_23":"76a7158b90","-17_41":"ac1209b62a","-17_42":"d7753d6291","-17_59":"49490f2cf4","-18_13":"0380071628","-18_14":"a64712c81a","-18_20":"126e9ae3ab","-18_21":"21e99e48dd","-18_23":"1e52b76f7a","-18_41":"2b02520a4b","-18_42":"1134af19a9","-19_-10":"fcea6db18f","-19_19":"d9c40ca41c","-19_20":"cbfa948cd8","-19_21":"59b031691d","-19_23":"6edb9bf943","-19_41":"5a7c1758ea","-19_42":"f3eb62bac5","-1_-14":"fb5d818161","-1_-15":"062e22b26d","-1_-16":"da6aaf7e19","-1_-17":"d232d5b42b","-1_41":"2dec2e13aa","-20_-35":"ae83675e4e","-20_19":"6474706789","-20_20":"50e268d89d","-20_22":"45f15b2f5a","-20_23":"8ac6f24758","-20_41":"c53df79742","-20_59":"9f7f4638c6","-20_66":"64334e394b","-21_-33":"aefc7d798a","-21_-34":"c1eefb9446","-21_-35":"3973ef163d","-21_19":"f790629dec","-21_22":"a150e3679b","-21_35":"a0e3481623","-21_40":"cedc798b4a","-21_41":"3060850cce","-21_64":"670e89850b","-22_-34":"5c788fb001","-22_-35":"54e4bf9574","-22_-36":"a17eb18a21","-22_-38":"461d6bd4ad","-22_-50":"f0ffcf9142","-22_22":"0326497fd1","-22_40":"a74ad6a7fe","-22_41":"18e1c8551b","-22_48":"77b9856299","-22_57":"759ce035e5","-23_-34":"6553046470","-23_-35":"95e77383f9","-23_-36":"4b8b02ff01","-23_-37":"95a13cb9c0","-23_-38":"d35de2763e","-23_-50":"e473d910e5","-23_21":"fbb75d9a32","-23_22":"18b0850253","-23_28":"6e7e3072d1","-23_40":"108d46e470","-23_41":"547eb05bbd","-24_-49":"394c049f7b","-24_-50":"3023f40d70","-24_21":"a8d0016282","-24_41":"8b5307cf36","-24_42":"d50c502737","-24_61":"53387fec4d","-25_-48":"a625f7ac00","-25_-49":"d8b3f00926","-25_-50":"19b78eb73b","-25_21":"9046f75e4a","-25_22":"7e01010bc2","-25_42":"6c724a3a47","-26_-49":"40bd42e503","-26_-50":"6508f2de4d","-26_22":"2f7a6f836b","-26_23":"5e79a7ec9b","-26_24":"02a2111655","-26_31":"9abe6f5a18","-26_42":"ae1555055d","-26_43":"79b6c213be","-26_53":"3022286131","-26_54":"f44d3348bf","-27_24":"99a9991c83","-27_25":"e67cb12f3e","-27_31":"81a70d0cf4","-27_43":"547140d2c0","-27_44":"1291330a39","-28_44":"f34690bc1a","-28_45":"950d309f19","-29_45":"4b225670ea","-29_46":"e87e9b3d1e","-2_-14":"c470cc2aaf","-2_-15":"beccad9f10","-2_-16":"5cbb98ad1b","-2_-17":"f410d4e033","-2_24":"0dbe25b028","-2_41":"d3613e6154","-2_42":"ed2916c23f","-30_35":"a247c49a23","-30_45":"9ac6823abd","-30_46":"4e14de1c38","-31_-3":"b3760e08be","-31_-4":"19cc968678","-31_-52":"d1853b3f7c","-31_24":"ddfb8b73df","-32_-49":"ac6d5df40d","-32_-50":"6b475daff4","-32_-51":"7acef6e2d8","-32_-52":"3d7573b674","-32_24":"2c48951146","-32_44":"4ec2baaee9","-32_45":"1eb3032e6c","-33_-49":"b8a5558fb4","-33_-50":"5b00c2c353","-33_-51":"420f4def3f","-33_-52":"dc82740efc","-33_44":"ee9c3fea75","-34_-49":"f2db4abc0a","-34_-50":"d231398082","-34_-51":"ece1bc3654","-34_-52":"25c7df603e","-34_43":"a2ddd23428","-34_44":"4c3dacf2e3","-35_-49":"b87fcd9232","-35_-50":"fdd60b2de4","-35_-51":"2269f99f98","-35_-52":"ec9c896475","-35_-6":"508daae250","-35_43":"2094811d5b","-35_44":"499e825681","-36_-38":"401396fe9b","-36_-39":"f8a7bf33bb","-36_-45":"bb774859cd","-36_-49":"4a1606a326","-36_-50":"8e50ca5194","-36_-51":"14057e23b4","-36_-52":"d314860cdc","-36_-6":"8a0f2ad5b4","-36_42":"8c8d2f8bbd","-36_43":"8e3eed22bb","-36_52":"089d3157d1","-37_-42":"e1a28c1226","-37_-43":"c6b8b9bee6","-37_-44":"fdbe0813a2","-37_-45":"2962926edd","-37_-46":"13f1dde417","-37_-47":"0bd87ffd47","-37_-48":"f80732760e","-37_-49":"bc62502e8d","-37_-50":"c94191e4a1","-37_-51":"817173e9b6","-37_-52":"2ea6413083","-37_11":"1b7621558d","-37_25":"f42a65549f","-37_27":"24c0f44b82","-37_41":"94ac944faa","-37_42":"89a9b08d5a","-38_-4":"2dbcd627db","-38_-43":"b99b48efda","-38_-44":"4ad07b2635","-38_-45":"6353167219","-38_-5":"5a9cf9192a","-38_11":"5a01520f82","-38_26":"96f7251c21","-38_27":"695004a369","-38_28":"2d3f7ed8fb","-38_34":"1687d5725f","-38_41":"16587ad596","-38_42":"d08d8d5c3b","-39_-3":"b4a1a50968","-39_-4":"2875e86c44","-39_-5":"78d2a230d8","-39_-6":"540ccf88da","-39_11":"55d17e52fa","-39_25":"a8907303e8","-39_26":"19f6c1f0a5","-39_27":"73d3761988","-39_28":"7ef916fb1f","-39_33":"b38abbd726","-39_34":"bf77987997","-39_40":"60cf4c3005","-39_41":"9726f814c0","-3_-13":"7f5f36cbc7","-3_-14":"f28424edad","-3_-15":"3421834954","-3_-16":"a682d0fac5","-3_-17":"b1020ee027","-3_42":"f2d56fc6bc","-40_-4":"f2b672f84d","-40_-5":"01c47ffb7c","-40_-6":"f4c2d71066","-40_-7":"6c9207eba1","-40_-8":"625c8243a2","-40_25":"be4dfb29c6","-40_26":"75ac22eddb","-40_27":"b0ac070e6e","-40_28":"89404cde0d","-40_34":"8d78f0c75f","-40_39":"355c046da5","-40_40":"5d5587d4d0","-40_49":"4171c78061","-40_50":"712ac36008","-41_-12":"dbaeafeae9","-41_-13":"a10628a88a","-41_-14":"7bdd32d4ba","-41_-15":"161d1a6b26","-41_-16":"b3fc187892","-41_-19":"f88c03e01a","-41_-20":"c15bb82dd2","-41_-21":"f60fdf529e","-41_-22":"e2898c4da5","-41_-3":"6026bb9d34","-41_-4":"a00736382c","-41_-5":"6ec44fa3d7","-41_-6":"6c71d69201","-41_-7":"69f6336549","-41_-8":"c1c6200c72","-41_26":"dbea7be7de","-41_27":"3490bca5f1","-41_28":"5b79a6b76e","-41_32":"d23636d4f6","-41_39":"cc4e29c881","-41_40":"f7f8b9f2d7","-42_-11":"add73543f6","-42_-12":"4ea471ac63","-42_-13":"b6b3a24df4","-42_-14":"a257636cd5","-42_-15":"91087d1fce","-42_-16":"54a01b166c","-42_-17":"64781ff6f2","-42_-19":"6140f63874","-42_-20":"9d45cddd94","-42_-21":"ebefa6ebca","-42_-22":"c531a782dd","-42_-23":"3d97f42ac8","-42_-3":"49508d199e","-42_-4":"c5f13820ff","-42_-5":"cbde5a6389","-42_-6":"6f95655135","-42_-8":"86b739383e","-42_26":"1b5ec06e32","-42_27":"fad3726098","-42_28":"c61e241eb4","-42_38":"ad090db5e3","-42_39":"e50d733906","-43_-10":"69f5d6fc8c","-43_-11":"287a3af833","-43_-12":"2f63bd8bf3","-43_-13":"cdc562913b","-43_-14":"ff345816bd","-43_-15":"81b237bef7","-43_-16":"3a48c147e7","-43_-17":"05ae2eaa98","-43_-18":"e6193c8838","-43_-19":"b523b570e8","-43_-20":"c809a96451","-43_-21":"6663d3c7b1","-43_-22":"67b5760020","-43_-23":"d11c909a87","-43_-3":"87cac67a8b","-43_-4":"accf200ac0","-43_-7":"83e0b28087","-43_-8":"14b9c705a8","-43_-9":"693025b58d","-43_27":"96688049f4","-43_28":"8c0492e40b","-43_38":"2b775179d0","-43_61":"7bf0b3c946","-44_-12":"d679c371f5","-44_-13":"cfb1d10f7a","-44_-14":"280ad3d789","-44_-15":"2bb8befadf","-44_-16":"ad002d1e66","-44_-17":"cd9690ad24","-44_-18":"9d24215606","-44_-19":"1bd2f6b72b","-44_-2":"9ce81740d1","-44_-20":"4ab161f2cc","-44_-21":"d0aa3db2c0","-44_-22":"3ce0ab95c5","-44_-3":"09454bc63c","-44_-4":"ddae774ff3","-44_-8":"d52dcf150b","-44_-9":"8e2dbd209a","-44_26":"8f49401a8f","-44_27":"659e1c0210","-44_28":"bf975edffd","-44_38":"48f21ed207","-44_39":"6eac9aa871","-45_-1":"8e8d7c0de0","-45_-10":"bb07556040","-45_-11":"f106ef2b49","-45_-2":"7a941d7ea7","-45_-3":"3482ca4ec3","-45_25":"abe21da689","-45_26":"3332b82777","-45_27":"24097cabd1","-45_39":"a84dbb8653","-45_40":"76c57179ba","-46_-1":"728d6890fe","-46_-2":"00a80540db","-46_0":"f8bcef3a9a","-46_1":"e80e5eb57c","-46_19":"db7fdf67a2","-46_20":"abc5cb0ae8","-46_21":"023714e992","-46_25":"5a8e4ff75d","-46_26":"f6a8e07c1b","-46_39":"b5f1b853aa","-46_40":"cec2480fa6","-47_-1":"b4056aa3cb","-47_0":"b878843bed","-47_1":"c1e236055a","-47_18":"20b5bde0e7","-47_19":"8a94577bab","-47_2":"349ae52b26","-47_20":"aeacb8a705","-47_21":"513b04165c","-47_22":"f4b02d3574","-47_23":"eeb561f1eb","-47_24":"b2c570bbda","-47_25":"902b11722c","-47_26":"9072f5259a","-47_3":"41a26c18a2","-47_40":"ae62b73d7d","-47_8":"eaaefc7a4b","-48_1":"a674ad2bf4","-48_14":"8d624177d9","-48_18":"574da7759d","-48_19":"70b6454a9a","-48_2":"f52d0ddcca","-48_20":"c3ac5bd007","-48_21":"ae68120ca1","-48_22":"ecdded784b","-48_23":"20159724f3","-48_24":"49b123e43b","-48_25":"ee42ec624e","-48_3":"6f1d5995ac","-48_40":"ff2b458c54","-49_1":"04964e669f","-49_10":"fa9ee0f655","-49_13":"406ebf54ed","-49_14":"a20481e138","-49_15":"43cc470441","-49_16":"8e07c450a5","-49_17":"4503c16d8c","-49_18":"270eceffc4","-49_19":"6e38ba1763","-49_2":"6806d46ac3","-49_22":"4b1c88df6f","-49_23":"88e69e8ec7","-49_3":"57e1d10e10","-49_40":"d6ddd8ea63","-49_8":"68e727fa94","-49_9":"67575dfd4c","-4_-13":"6daf20fbb8","-4_-14":"9006c92437","-4_-15":"00e257a9be","-4_-16":"9ae97ae4b9","-4_42":"6c2d4ff958","-50_1":"7019f87065","-50_10":"1cbbe1d386","-50_11":"d98d45babe","-50_12":"72abc5a033","-50_13":"8d1e13009d","-50_14":"37fa119528","-50_15":"3f9ff2805f","-50_16":"450839bf99","-50_17":"511964b6f0","-50_18":"a8d0116b11","-50_19":"bd02d93190","-50_2":"5076876756","-50_3":"166049f34b","-50_4":"fb7812d206","-50_5":"875e7bf33a","-50_6":"ec6a24504f","-50_8":"9e80cae7ec","-50_9":"2e6d48b456","-51_10":"e6ab6ddff1","-51_11":"5258b42475","-51_12":"8fea0a6c6e","-51_13":"1547320ff4","-51_14":"9d3a41520c","-51_15":"c8cb675329","-51_16":"2d80a18730","-51_17":"7628583ee7","-51_18":"8568a7e69f","-51_2":"00d1c78a0e","-51_3":"2e3a4b1e4e","-51_4":"7b2546627f","-51_5":"ebfb23467b","-51_6":"cf2961a4c3","-51_7":"c7d6234cb0","-51_8":"32be032eb2","-51_9":"8cf897e7b7","-52_10":"c5b8b25cb0","-52_11":"43979f6b21","-52_12":"6468013289","-52_13":"57217a56b8","-52_14":"7490c308ec","-52_15":"cac451c623","-52_16":"f21b898e68","-52_4":"c82bbcb6e3","-52_5":"0a18195bb5","-52_6":"9a37d1f4d2","-52_7":"85d5bcda4f","-52_8":"906624460e","-52_9":"ac57f5ab51","-53_10":"7f32210614","-53_11":"24c85129aa","-53_12":"7b6cbe1284","-53_13":"4f138225ee","-53_14":"588cf0a63b","-53_15":"668bedee13","-53_16":"78aa847ea9","-53_7":"2213ec7451","-53_8":"762d5782d6","-53_9":"b47d5ac46b","-54_10":"f4fd64bf48","-54_11":"6f34e5fcc3","-54_15":"f0eab4bba3","-54_9":"d361594de4","-5_-13":"d4f2bfc421","-5_-14":"f3c389eee7","-5_-15":"6d62a77e5c","-5_-16":"cd70545fb8","-5_41":"1b3973c37e","-5_42":"23e83c4408","-5_60":"d9e4100d68","-6_26":"6190420bfd","-7_16":"86d7cdf11a","-7_17":"c84aecbdd1","-7_18":"70af4072dc","-7_19":"a3b5e6ab86","-7_26":"37f974ec2b","-7_43":"a4d1319dba","-7_44":"a2f79da711","-8_17":"7e12ea4169","-8_18":"72fe63a85d","-8_24":"c6312f4e9a","-8_25":"f1f4c924f3","-8_26":"96c2cff907","-8_43":"6c92377ac6","-8_44":"7c25482e28","-9_17":"3cfecb2c9a","-9_18":"f14ba952d9","-9_24":"31ef2d6fe4","-9_25":"743a802df6","-9_43":"1db2e94a59","-9_50":"024073d666","0_-15":"990bc369cc","0_-16":"d083d06311","0_-17":"088a1bbaac","0_12":"1f31f80d74","0_20":"2e9cc66db2","0_26":"df587bd925","0_41":"ce1e331674","10_26":"8543dabb0a","10_27":"0417cdb1f9","10_28":"d54c3601a8","11_26":"e5867aece5","11_27":"6f549a92da","11_28":"1c34f078ab","11_29":"7a8a1392cd","12_-4":"0ca6d8917c","12_-5":"1c58a980d7","12_-6":"1e898ab01e","12_26":"126ccbd01c","12_27":"54786ca271","12_28":"58374928a6","12_29":"b093ff6c7a","13_-4":"064bf1ab4e","13_-5":"b709b98d11","13_-6":"bea1a43647","13_26":"4a4e7d57ca","13_27":"71288aaf55","13_28":"8efcdbb29f","13_29":"26b3875f6d","13_47":"66c9298ba2","14_-4":"cf25393579","14_-5":"ec557444d5","14_-6":"5a7b026d12","14_26":"e911ad7221","14_27":"494b10c2ec","14_28":"f7979fcc61","14_29":"eae0c0dc96","14_30":"901140a57d","14_47":"a6a8757b0d","15_-3":"7396430a63","15_-4":"88f03a5af4","15_-5":"c569d8e66e","15_-6":"e908301d21","15_29":"01b2ba5649","15_30":"9abcea45ac","16_-2":"eb845e79f8","16_-3":"367669baf6","16_-4":"543eb6f330","16_-5":"19d971578e","16_33":"b1dd482f5f","16_34":"b9b35db469","17_-2":"ab66ee5f70","17_-3":"c2348f6205","17_-4":"ae919e36c7","17_-5":"d1975baaea","17_33":"268c559807","17_34":"5ad9b1618a","18_-2":"c7e39d2241","18_-3":"f56c97dc45","18_-4":"5703364fbe","18_-5":"c442ff2c0a","19_-2":"86e77b575e","19_-3":"0f8e118319","19_-4":"fb37d09934","1_-20":"07e882a148","1_-21":"8549c7bfa0","1_12":"08c42783fd","1_13":"0e4ee4080c","1_14":"d92776629e","1_15":"93f50dc7d5","1_26":"d2018c5f0c","1_41":"cb86e327ac","20_-2":"1ba14e4b37","20_-3":"1d590ab01a","2_-19":"7972b9a288","2_-20":"14589a4b26","2_-21":"6bc805e78c","2_-22":"c81aed9560","2_16":"209ae4f94b","2_17":"b532360d47","2_18":"f3782292a5","2_19":"017d1af1e5","2_41":"38db556550","3_-17":"dd92956049","3_-18":"f32821a7cb","3_-19":"2916ed5b17","3_-20":"c6f719d5d4","3_-21":"a00d2b7a77","3_-22":"0d8496bfaf","3_19":"8435b8fd1b","3_20":"11dd723620","3_21":"afde271bc2","3_22":"76d67bc566","3_38":"337a9064eb","3_39":"15af673948","3_40":"7653f1a284","3_41":"cb82317ca2","4_-17":"be313d490a","4_-18":"55ff630259","4_-19":"202291d181","4_-20":"bc150ea292","4_-21":"1c297b7ab8","4_22":"cff61f799d","4_23":"7f4bbcecb9","4_24":"005c696022","4_25":"7f652c9956","4_26":"aa42beb538","4_29":"1cce63c6b1","4_30":"d6fef04631","4_31":"d9cd7fb374","4_32":"d2f369c245","4_33":"0a525b7d3c","4_34":"6898938494","4_35":"d6e4d16832","4_36":"44b6e4a5f2","4_37":"bda718ba5b","4_38":"c85f2e6693","4_39":"5e449cb038","5_-12":"e74efa1698","5_-20":"766289804a","5_-21":"2e020ee544","5_29":"473bd5cede","5_30":"6c15d78a42","5_38":"f4b52b4842","6_-12":"411b51625d","6_-13":"a5fa337e2b","6_23":"b58fc6d2f8","7_-12":"66a07b7554","7_-13":"c373f106e9","7_42":"9dfee1399d","8_14":"161fe24c6d","8_16":"fb113298b3","9_47":"fc6f96669d","-10_-12":"1cc6daa861","-10_-13":"ec9b0f9701","-10_-14":"958871a4db","-10_-15":"a7aeac1fb9","-10_-16":"f9b99db4a9","-10_-17":"625b0fac62","-10_-18":"9d69623cd7","-10_-19":"6f99c4b3df","-10_-20":"3515627b1a","-10_-21":"a149419801","-10_-25":"1b8f86dc3b","-10_-26":"2203a16797","-10_-27":"7af041a9a8","-10_-28":"328e912378","-10_-29":"6b441eb99c","-10_-32":"ee308c65e0","-10_-33":"ecad4ea1a7","-10_-34":"c0b3a89d5b","-10_-38":"a564685a3c","-10_36":"5694e60101","-10_37":"2c5e3dad9f","-10_38":"6836216478","-10_39":"1d5168dd70","-10_40":"1920dd700c","-10_41":"e8887ef173","-10_42":"1d91184415","-10_44":"9e76af258e","-10_45":"ed2261f46c","-10_46":"6ee4e18230","-10_49":"660aa984be","-10_51":"3037871cb6","-10_52":"252de54738","-10_53":"fe24d8f5e1","-10_59":"0772165aa0","-10_60":"04a9fe9967","-10_61":"e4444d4315","-10_62":"1c9063b843","-10_64":"ca21a78ff6","-10_65":"8e8ae54e88","-10_67":"65d7dc6f24","-10_68":"23c8d7720e","-10_69":"b315bb3b5a","-10_70":"397b7e721e","-10_71":"52d8c7413c","-10_72":"0f26fc6570","-10_73":"e07007b0d7","-10_74":"bd5d5b5319","-11_-14":"ac463ed42a","-11_-15":"761aecf7d8","-11_-16":"e620dc02e0","-11_-20":"638629ab49","-11_-21":"c9b2eed8bf","-11_-22":"b6383b409e","-11_-23":"a60ff7fbb6","-11_-24":"c3939ec168","-11_-25":"d8e2455e15","-11_-26":"598479c792","-11_-27":"746075163e","-11_-28":"c6d26b955d","-11_-29":"147d0e7cad","-11_-33":"f991c5ac60","-11_-34":"7ae68c5f4d","-11_-35":"d3c14722f6","-11_32":"819664e795","-11_33":"92664d42ac","-11_34":"f1c8a29c3d","-11_35":"fe2a27c444","-11_38":"4b203e9fd7","-11_39":"01b9e17be4","-11_40":"ef87bf17a8","-11_41":"dbfcae71b9","-11_42":"2ed3f4c16e","-11_44":"3fce7c6390","-11_45":"5afa7a3e3e","-11_46":"564380bad4","-11_48":"8515daea0e","-11_49":"7db7af71f4","-11_50":"1ad60a3304","-11_51":"686b6349ff","-11_52":"07736f1649","-11_53":"9e6bf019c4","-11_54":"3a9c85fbb7","-11_59":"3e4e207dae","-11_60":"00f2f2e6ce","-11_61":"563ca8be77","-11_62":"79f60676c5","-11_63":"594b05a4a7","-11_64":"145cbae051","-11_65":"237d968995","-11_66":"0ff70d04c1","-11_67":"a26b74961d","-11_71":"8bad7644d8","-11_72":"8b7593fbaa","-12_-1":"e73c38fcc9","-12_-2":"f5678b5c2c","-12_-26":"7417fcbf3e","-12_-27":"cb5b8dba08","-12_-28":"acbcfb78a2","-12_-29":"6c5af499c9","-12_-30":"75d366c681","-12_-34":"53d65e3c5f","-12_-35":"1ce5b2bd73","-12_-36":"4b35e04b9b","-12_-7":"b1bd912d68","-12_0":"ced5fc8d60","-12_1":"ae54075fee","-12_10":"fbddc8e18d","-12_29":"5cc92bc2d7","-12_33":"6da3eac7ce","-12_34":"e41b48a0ef","-12_35":"922053726f","-12_38":"0afd0fa294","-12_39":"743e6acc30","-12_40":"970ac0adfd","-12_41":"a15b2552e0","-12_42":"2d344b0565","-12_44":"5d67a0b004","-12_45":"4ef064021e","-12_46":"487c9a1c2b","-12_5":"0a17efe701","-12_52":"3fb8339b1b","-12_53":"a858d190c8","-12_54":"76c7b742a0","-12_55":"dbfbd6fae0","-12_56":"e7a511d77c","-12_57":"279028d723","-12_6":"2b294d5179","-12_68":"c5d92d5619","-12_69":"ae9d18e8e2","-12_7":"208d6a9aa7","-12_70":"88e4ebdec6","-12_72":"d2fdd601cf","-12_73":"c15cfd6c36","-12_8":"2f430db232","-12_9":"88a61b3f50","-13_-1":"efd32ebdeb","-13_-11":"ee7c524bc8","-13_-12":"d6092479de","-13_-13":"9491b16c7b","-13_-14":"1abe1af9e3","-13_-24":"65b9834980","-13_-25":"b374a7782a","-13_-26":"e656787323","-13_-27":"7ebc5062e9","-13_-28":"851bf16d87","-13_-29":"9d42d3fd57","-13_-30":"9f46629576","-13_-34":"4b1afb4f4f","-13_-35":"caf17b23fd","-13_-36":"d3e3251613","-13_-37":"1728f13adf","-13_-38":"322d0a1d19","-13_-39":"835eb15092","-13_0":"4886929335","-13_1":"2c89bf7463","-13_10":"b4b40fc437","-13_29":"a906108e4b","-13_31":"c8fddacaf6","-13_32":"ace3079b35","-13_33":"070debea7c","-13_34":"82e5ab0e3c","-13_35":"2e1039dfd7","-13_36":"f9726cbaf7","-13_37":"43f5a1779e","-13_38":"dbc8e4b476","-13_39":"9142e62d74","-13_4":"4a697cf336","-13_40":"d9234cbe5b","-13_41":"956f026fce","-13_44":"56f2b9531e","-13_45":"aa06e0e5d2","-13_46":"0dfde63fdf","-13_5":"3edc346b16","-13_54":"6348ba73ef","-13_55":"7905996d80","-13_56":"9dc5737ecc","-13_57":"b7bcf8bfe8","-13_58":"96bc1329a8","-13_59":"ce68196773","-13_60":"b8720cfab3","-13_61":"0ee780051a","-13_62":"74a1af1236","-13_64":"e64f912fc5","-13_65":"1e7d5b766b","-13_7":"5c0f0eea69","-13_70":"c76f4ab0c3","-13_71":"594d424cdc","-13_72":"73da32ff55","-13_73":"a296c37323","-13_9":"26e941057e","-14_-1":"754ba7dc21","-14_-13":"ca7d6d4b01","-14_-14":"35d046fd08","-14_-24":"616fbd4a8c","-14_-25":"1bd7abad48","-14_-26":"7276b21354","-14_-27":"8f51b22107","-14_-28":"ff5bf198b1","-14_-31":"f0bf6d9ae3","-14_-32":"78add762de","-14_-36":"1c6a1394b0","-14_-40":"2e285875ce","-14_0":"71e3b849ed","-14_1":"b40419d243","-14_10":"cc39cab993","-14_28":"0ef7a3d2b4","-14_29":"1edfb13764","-14_3":"0b43a7503b","-14_30":"c20c584a42","-14_31":"eb1ff7312d","-14_32":"3eceed2827","-14_33":"09962dc825","-14_34":"17eda72d1d","-14_35":"56b5fd16f1","-14_36":"4a16326de6","-14_37":"762d9a847a","-14_38":"95e68456f9","-14_39":"8291cdda27","-14_4":"779611dfa2","-14_40":"eb3c57547b","-14_41":"3cd6660527","-14_43":"528bda2090","-14_44":"98450529f8","-14_45":"1a0fd61bf7","-14_46":"3ff1ce211b","-14_47":"7c301b771a","-14_5":"d1fc9ef931","-14_52":"8119c578dc","-14_53":"38d33046c7","-14_54":"9eaa78b4c9","-14_55":"0dcdcbf443","-14_56":"305d80247b","-14_57":"2fa0ee6203","-14_58":"ef73b52b4e","-14_59":"b3d6221266","-14_61":"ef0bdbe6a0","-14_62":"c6bb41c2e6","-14_63":"951b7c4cf7","-14_64":"a0018dbcc3","-14_65":"6c332a6bae","-14_66":"555b8d2ad7","-14_67":"e4b19af761","-14_68":"0c9035ad19","-14_7":"f1eecfcad2","-14_71":"bcb5cde2b7","-14_73":"1706be9ba4","-14_74":"ad9e4a55c3","-14_8":"28a1628409","-14_9":"68d544925a","-15_-11":"9d650a8978","-15_-12":"94313dd3f9","-15_-13":"c35ff6b7e5","-15_-14":"05a2c7f766","-15_-23":"4539f01044","-15_-24":"785add3c15","-15_-25":"956953db79","-15_-26":"a15076b026","-15_-27":"e72d159408","-15_-28":"2d08b32fc1","-15_-31":"730bfbf745","-15_-32":"43238a2501","-15_-33":"0a90c48aaf","-15_-35":"ad8f6d7a2a","-15_-36":"2f98897d75","-15_-37":"317c4be4ba","-15_0":"072e93fb2d","-15_10":"152a021b59","-15_28":"b09c22c494","-15_29":"580cfab3c3","-15_3":"7e8927e16c","-15_32":"a7946deb15","-15_34":"d202d68f2e","-15_35":"2a0519fbad","-15_36":"6d80b79d26","-15_37":"d3a8614b99","-15_38":"e524d19210","-15_39":"b9253ce8a9","-15_4":"4123511dc7","-15_40":"434a79e029","-15_41":"a3438ec8ee","-15_43":"b0dee96ee5","-15_44":"f043ab36dc","-15_45":"9b695c65ee","-15_46":"8206099ec6","-15_47":"04a8fa6a75","-15_5":"c98208ed04","-15_51":"8df28fa2d1","-15_52":"294d23cf63","-15_53":"b135553d54","-15_54":"540d3dc611","-15_55":"ca7980f4f2","-15_56":"4dc5f94956","-15_57":"e7fe7584f4","-15_58":"e90300ed94","-15_59":"a37b7b2552","-15_6":"7634b23e7d","-15_60":"73e66ea0be","-15_63":"d667561015","-15_64":"83c21f32c8","-15_65":"dc5c397f91","-15_66":"8da2a2f5fe","-15_67":"501dc0e661","-15_68":"81e33ccb73","-15_69":"189896f39a","-15_7":"b5cea61e47","-15_71":"b6e2f5fe57","-15_72":"7ac3d28e7a","-15_73":"8c1aada916","-15_74":"0042cb60af","-15_75":"323049b4ae","-15_8":"13798b7203","-15_9":"1be7880d8b","-16_-12":"f655729133","-16_-13":"cda464dee4","-16_-14":"8c22bf2143","-16_-24":"6887022803","-16_-25":"034a36adce","-16_-26":"b67f7f42eb","-16_-27":"aedcf7b681","-16_-28":"c7f4884bcb","-16_-34":"0916f09863","-16_-35":"c7bac3fb6c","-16_-36":"8c065162ed","-16_-37":"ef0845f6b1","-16_-38":"42ba3bf632","-16_-39":"a2e06ee6a1","-16_-40":"60bce7a9d5","-16_-45":"2c51e6b512","-16_-46":"e1ffe04b27","-16_-47":"12c4db0703","-16_-48":"c1e3f7cf95","-16_-49":"87a817da54","-16_10":"726917f417","-16_2":"4f06990077","-16_3":"24352b2112","-16_31":"055181c244","-16_33":"d4f60a3581","-16_34":"22109a043a","-16_35":"e0a8efbb93","-16_36":"5a1f320e11","-16_37":"bee2e976db","-16_38":"d5afe7fa97","-16_39":"aaaa9a0b68","-16_40":"476c2da9c4","-16_43":"daf3fd9af4","-16_44":"fd40f771c8","-16_45":"25dccfad18","-16_46":"bf1d344396","-16_47":"457f0088fd","-16_5":"c21a46b978","-16_50":"441f6b1638","-16_51":"a8adc709f3","-16_52":"02123614be","-16_53":"3da686fdb8","-16_54":"a67279116e","-16_55":"843a7d5e82","-16_56":"432a8724c0","-16_57":"e7e2e9ace7","-16_58":"d40cbdbf72","-16_59":"7970016626","-16_6":"6f573c6470","-16_60":"ade22642c1","-16_61":"028dbd066a","-16_62":"aca3424e37","-16_63":"11d1bc6f71","-16_64":"c57ec5d0e9","-16_65":"d50350f2fb","-16_68":"67fc52596c","-16_69":"1f73070e6e","-16_7":"b644f3629f","-16_71":"e9dd33d294","-16_72":"3111ad1515","-16_73":"477efb1abe","-16_74":"0b55af6949","-16_75":"5daa60067f","-16_8":"f859b7728d","-16_9":"997ac6c3aa","-17_-24":"5d32c17cc0","-17_-25":"8691d27d37","-17_-26":"2fc841e8e6","-17_-27":"efd5d70e6c","-17_-29":"7f7c4ad0f6","-17_-30":"f4d799e107","-17_-34":"42cd573a25","-17_-35":"5898b2c69a","-17_-36":"29f8945e62","-17_-37":"f5c9c92607","-17_-38":"9a6591262b","-17_-40":"ec25119319","-17_-47":"0df5f27e67","-17_-48":"ca26c08c62","-17_-49":"c3eec3814c","-17_-51":"20349260d0","-17_10":"5094f1fca1","-17_11":"52d66506e7","-17_2":"2e521f25e6","-17_3":"bf5331cde6","-17_31":"91cdd5e136","-17_33":"fb1243fa1c","-17_34":"b3359aac96","-17_35":"30519da989","-17_36":"3e290b76fd","-17_37":"382437b6dc","-17_38":"172d9c7128","-17_39":"d03155961b","-17_4":"4520effebb","-17_40":"a2bb1b7dd4","-17_43":"2021a5d2f8","-17_44":"08b4692c0a","-17_45":"e6326b699b","-17_46":"2c89a0cbfb","-17_47":"f7b1bc840d","-17_5":"8f9bb813a2","-17_50":"8ca3328013","-17_51":"e9f29e6c40","-17_52":"3d0e60439b","-17_53":"1b7709a421","-17_54":"52512521bf","-17_55":"148d91c496","-17_56":"ac56c70e21","-17_57":"c5c5495c12","-17_58":"9938bb2a4f","-17_6":"b8f598c490","-17_60":"0b2ca03664","-17_61":"1c06225de6","-17_62":"5221dd8bf6","-17_63":"ef827db461","-17_64":"2133d585d0","-17_65":"0e38cb8610","-17_68":"01fa9626e5","-17_69":"64df9c7326","-17_7":"9d2d93af76","-17_73":"d8a312c045","-17_9":"ca6218a09c","-18_-11":"e22478241b","-18_-12":"0b894db180","-18_-13":"3d6593be76","-18_-14":"acb36a30d6","-18_-15":"b5217f0f94","-18_-16":"5de67c982c","-18_-25":"4b7ff5335d","-18_-26":"1ffbfaced3","-18_-27":"e58a6eec95","-18_-29":"8780ed361f","-18_-30":"82bce53f4a","-18_-34":"8c052a403c","-18_-35":"0600aca585","-18_-36":"52573b6878","-18_-49":"847fdd3d86","-18_-50":"8dd38e152a","-18_-51":"6b7aaed373","-18_-52":"d287469fc9","-18_10":"059ea0803d","-18_11":"e1f7b928b7","-18_12":"6dba04e075","-18_34":"0363656e67","-18_35":"fcd4a23637","-18_36":"dbde109edd","-18_37":"a60a8b0726","-18_38":"9cf7bc105f","-18_39":"75f3fb7eb8","-18_40":"19c8bdb77e","-18_43":"14291cedc7","-18_44":"119bc7ff61","-18_45":"8ad9b1d3c4","-18_46":"a13ffbb1b0","-18_47":"55c9aaeddc","-18_51":"1f3558d5bd","-18_52":"108fa1cc6c","-18_53":"9cf6d5fd55","-18_54":"01c7b0eb63","-18_55":"99f96d1c4d","-18_56":"c643eaefd3","-18_57":"ca9b04ffa7","-18_58":"60fed67462","-18_59":"fb238c4a1a","-18_60":"f52d78fa52","-18_61":"ff00430efc","-18_62":"211b4661aa","-18_63":"8849992af4","-18_64":"e89e64af35","-18_72":"24effd8fd9","-18_8":"8814a897d3","-18_9":"cf0cecc23f","-19_-11":"220f19c60a","-19_-12":"dfff723361","-19_-13":"ae33b98eca","-19_-14":"788a09467d","-19_-15":"dd54de4434","-19_-16":"d247888c6b","-19_-23":"0291810b08","-19_-29":"c8f2fe9ec5","-19_-30":"82e8a082de","-19_-31":"878eb61064","-19_-34":"5465b59017","-19_-52":"4fa0577c63","-19_-54":"12a35535f0","-19_-55":"21adbf429a","-19_2":"590e7ae60d","-19_3":"364fc54a40","-19_33":"2e7eb8e51b","-19_34":"c2d8befccf","-19_35":"26c4a5c2e5","-19_36":"b0d0d8ada6","-19_37":"c75ab6f2c7","-19_38":"f0e95ca0c5","-19_39":"ec532f9ee8","-19_4":"fa25dbd59b","-19_40":"ab18de6881","-19_43":"ad5ebb7c06","-19_44":"a0e5b30593","-19_45":"a91aafd60b","-19_46":"2dd723d7a1","-19_48":"1a3763dbc5","-19_5":"9587318280","-19_52":"df5dd16591","-19_53":"f49d210903","-19_54":"86ddc11807","-19_55":"eac8fec85a","-19_56":"66d6748114","-19_57":"0d542d3696","-19_58":"cb14a494bc","-19_59":"ba3b26c9b2","-19_60":"f7afbf745f","-19_61":"fb13468c9f","-19_62":"5191c4af06","-19_63":"1de52b667c","-19_64":"54efbfb40a","-1_-18":"69e17b002f","-1_-19":"fa32aeee16","-1_-20":"44ebad1e34","-1_-21":"df8d9ec409","-1_-22":"363b44fb3d","-1_-23":"fbbe70f167","-1_-24":"932ee5cb24","-1_-25":"17a99a2d3e","-1_-26":"fca383c97d","-1_-27":"8baff60ca2","-1_-28":"c87d686557","-1_-29":"487e8376ce","-1_-30":"8a18cbada3","-1_-31":"d3b458b728","-1_-32":"fbb77287a9","-1_12":"3a4a6e9b27","-1_13":"8b428ff8dc","-1_15":"e5c718ca32","-1_16":"4da213c9a2","-1_17":"5df8080bf9","-1_19":"f17ce0570d","-1_20":"e542e4845a","-1_21":"ecf859a9fb","-1_26":"ff685583f2","-1_28":"18d4254db1","-1_29":"6924749cad","-1_32":"0676545193","-1_33":"acb489604d","-1_34":"85e5ea3b27","-1_35":"4ce19dc169","-1_36":"aa5eb3758a","-1_38":"3baa1591f9","-1_39":"bc89c524ac","-1_40":"c5058e35bf","-1_42":"46592e28e6","-1_43":"fa04ff0bb7","-1_44":"9f5b598d92","-1_45":"0f8a6a0545","-1_47":"b0cf084e40","-1_49":"4457f00303","-1_50":"83b6315edd","-1_51":"0071a8b1f2","-1_52":"bb3b8b577a","-1_53":"78f2664093","-1_54":"d4bba653cf","-1_55":"3fc2bf4c0f","-1_56":"cdaf89ee12","-1_57":"263115d496","-1_58":"8bcf6b06d4","-1_59":"05f6738ce0","-1_60":"affefd5e44","-1_61":"8ea0dbc6af","-1_69":"2933340910","-1_70":"57400a6f12","-1_71":"3c695f8e11","-20_-1":"006946d2c2","-20_-10":"d6e308e5f3","-20_-11":"484713f59f","-20_-12":"839ce3816d","-20_-13":"170743ea35","-20_-14":"a27838851e","-20_-15":"7d8fc7993e","-20_-16":"4f5c202f8b","-20_-2":"351abe0438","-20_-23":"89493953bd","-20_-24":"0e7f5d106e","-20_-3":"91c283756b","-20_-30":"02e1b20541","-20_-31":"1877c2dee7","-20_-52":"e681d6537f","-20_-53":"b1766a4135","-20_-55":"c148e09b7b","-20_10":"08524be08d","-20_12":"b686cd3bf4","-20_2":"006c649815","-20_3":"9a1fcb17c2","-20_31":"2648df5479","-20_32":"54bc132a5f","-20_33":"c0e15b8737","-20_34":"e1a463d031","-20_35":"2601f86838","-20_36":"e2688f4598","-20_4":"2f8fcc1ed3","-20_42":"50d9cbc4d4","-20_43":"d14223676a","-20_5":"2f07284f92","-20_52":"7ac8cb17f8","-20_53":"4ea628865c","-20_54":"9d753842cb","-20_55":"51111ad3e5","-20_56":"e13f32523f","-20_6":"543ccebf26","-20_60":"b0d572e76b","-20_62":"a5840dac40","-20_63":"ad5d298007","-20_64":"a86b84b7b7","-20_65":"ac2933070f","-20_67":"ce2a464e7b","-20_7":"6461a30d8e","-20_8":"9eb5ee53e3","-20_9":"125e4c62f5","-21_-1":"4d74dcd1cd","-21_-10":"5bfbf74345","-21_-11":"2f7dbf4ecf","-21_-12":"fb9192b775","-21_-15":"89f7012517","-21_-16":"0fd5174be6","-21_-17":"805e7716b8","-21_-18":"46b4ace063","-21_-19":"a513380990","-21_-2":"e60414c811","-21_-20":"ec28d8d1b2","-21_-21":"a66b687b5f","-21_-22":"8a26b850d3","-21_-24":"4df3630dbe","-21_-25":"c0b2dd75da","-21_-26":"577518a725","-21_-3":"a2bcb83112","-21_-30":"f208c4331d","-21_-31":"838fcc433c","-21_-32":"96474458ed","-21_-52":"d7547bbae8","-21_-53":"a8e62817c7","-21_-54":"8a44321990","-21_-55":"848c9dc442","-21_-56":"c9aabe46c1","-21_-57":"dd5e36c34c","-21_-58":"c66864a642","-21_-9":"4a9028b100","-21_10":"fd7b947ea4","-21_14":"a3d6b21b11","-21_2":"9b4d51af48","-21_3":"9f65912066","-21_30":"88ee6c53ee","-21_31":"7804f88d3f","-21_32":"dcf8089d15","-21_33":"2eeaf8166b","-21_34":"72b3245b8b","-21_36":"6ed4b87b93","-21_4":"658595d6c4","-21_46":"ee08fa0753","-21_47":"dff58bd425","-21_48":"377aca1830","-21_49":"e496408bb9","-21_5":"beda8c1c98","-21_53":"41d97eb9c0","-21_54":"2ed913dba9","-21_55":"ae97a3d8b0","-21_56":"0b0784fddf","-21_6":"3af0fa3787","-21_60":"b8b5aaad24","-21_61":"075ac3bf7e","-21_65":"7f281f2769","-21_66":"858662d339","-21_67":"f4f04974cd","-21_7":"c907d23dbd","-21_8":"0bbf2a2826","-21_9":"e2563bafda","-22_-1":"430a82164e","-22_-10":"4252299898","-22_-11":"0ed41bfade","-22_-12":"32add9073b","-22_-13":"a98557f421","-22_-14":"cf5ede141c","-22_-15":"5388f82920","-22_-17":"2c30621866","-22_-18":"900f47943c","-22_-19":"d008e42955","-22_-2":"4610eeaabe","-22_-20":"7bd07582a4","-22_-21":"cf5cb84477","-22_-24":"5372dfe274","-22_-25":"168f33d8ac","-22_-26":"7b8e51676d","-22_-3":"283712533b","-22_-30":"aefc99c290","-22_-31":"219d743602","-22_-32":"eff300debd","-22_-33":"e0fd2eaf2f","-22_-52":"46eb9500f0","-22_-53":"ac264e777c","-22_-54":"71bd79d6ce","-22_-55":"203fe3263b","-22_-56":"2dd2252f62","-22_-57":"eb9b2d530a","-22_-58":"0a5cad28ff","-22_-9":"a1b1815ec0","-22_10":"17d5677311","-22_13":"b8bcf6c685","-22_14":"0d11e7fd9d","-22_2":"8416d6d380","-22_29":"1af63eee0e","-22_3":"bf334c3e7f","-22_30":"e81a9d08c0","-22_31":"e661825e00","-22_32":"8dee999c91","-22_33":"f8142be22b","-22_34":"1272a87847","-22_35":"f67133f0fe","-22_36":"c197a6249c","-22_37":"b265a9e932","-22_4":"d6e7ca0928","-22_43":"05d681fd49","-22_44":"893aced64b","-22_45":"a2a684b1f1","-22_46":"06715b94f8","-22_47":"4f7a19145c","-22_49":"5cfdc95096","-22_5":"06110fb3b0","-22_50":"a0b32043a1","-22_53":"2015d677c5","-22_54":"2c051be86e","-22_55":"bbfa359616","-22_56":"a35d9c8a2c","-22_6":"f0c5dfec16","-22_60":"bbcb56201e","-22_61":"f6edcd6330","-22_62":"5a1412a123","-22_63":"6c3991b110","-22_64":"18ec178176","-22_65":"8a3cae363b","-22_66":"77aea6dda9","-22_67":"6994368723","-22_7":"d6667d5e28","-22_8":"8d1bb3408e","-22_9":"a2c13ec3d4","-23_-10":"2866af1c2b","-23_-11":"c08f305e9f","-23_-12":"2c6845ce75","-23_-13":"b3cd075079","-23_-14":"b741dea6f0","-23_-15":"b434d3a17f","-23_-17":"63651c0b22","-23_-18":"3d1bce66d6","-23_-21":"ba21188f05","-23_-22":"5a952b9db3","-23_-24":"ac0e040fa0","-23_-26":"cb8b1ac50b","-23_-27":"473db0c75d","-23_-30":"f8f7ebcbdc","-23_-31":"22de4a15d2","-23_-32":"08f3a3c294","-23_-33":"552610ba02","-23_-52":"cc0b0dc539","-23_-53":"90a10eef70","-23_-54":"91465065a2","-23_-55":"b4a96c5cce","-23_-56":"a7033a848d","-23_-57":"8fa8430768","-23_-9":"89801fe21b","-23_1":"5294578c81","-23_10":"a5a445b93c","-23_11":"07c1920ca6","-23_13":"852bc6690b","-23_14":"019b75320e","-23_2":"3269faac22","-23_29":"79280c9f00","-23_3":"0961049738","-23_30":"0555af2da5","-23_33":"7b149fab46","-23_34":"9f377b9f0c","-23_39":"5bc6e2cd7d","-23_4":"391b827a75","-23_42":"d4133c89d1","-23_43":"dc51351c07","-23_44":"82dc6d24fd","-23_45":"ec854daaa2","-23_46":"8b476384e9","-23_47":"ee8df4894d","-23_48":"5875df26f8","-23_49":"1ff1a3f6f3","-23_5":"bdccbab535","-23_50":"839abf2335","-23_53":"cfb73afe96","-23_54":"82c72e5910","-23_55":"02af2a92e4","-23_57":"05f8df7427","-23_58":"b376b5b7d7","-23_59":"4ba38e273c","-23_6":"0daa09b5a3","-23_60":"4b66f3576d","-23_61":"dd8d2669e7","-23_62":"0e99600cae","-23_63":"3a636d834d","-23_64":"239fdc87ab","-23_65":"7be3d8ea0d","-23_66":"9e52802690","-23_67":"6f9d7167c5","-23_7":"f90a53dd29","-23_8":"7379a365b0","-23_9":"347274733b","-24_-10":"3a2424d690","-24_-11":"e93a4e2968","-24_-12":"116bb352f2","-24_-13":"ddab462b10","-24_-14":"5e5cb775df","-24_-15":"ffdc261f0d","-24_-17":"5bdc04bb62","-24_-21":"df0b287bbd","-24_-22":"cce878a76f","-24_-23":"30a3585cd1","-24_-24":"ec0f490c30","-24_-25":"acca5f9e10","-24_-26":"479a97984d","-24_-27":"14bb8a724e","-24_-28":"2a644ece0c","-24_-29":"1424c3a521","-24_-3":"386d620934","-24_-30":"2c9e039ab9","-24_-31":"8b49932ab0","-24_-32":"464292f31d","-24_-4":"b9e8e6ab45","-24_-5":"3a45b9d417","-24_-52":"b60f1fccc7","-24_-54":"03353de803","-24_-55":"59b3a40d60","-24_-56":"e5c6afbd0f","-24_-57":"dbf4e7f215","-24_-9":"62c4713a5a","-24_10":"efd2d26459","-24_13":"c227bf00e6","-24_14":"befc82e7ee","-24_16":"17dcc186c9","-24_17":"314d8daa91","-24_18":"b986035951","-24_19":"24e365ee8b","-24_20":"440c337fe0","-24_22":"56fed8fff5","-24_23":"67b954a7e0","-24_37":"92efc5b0b2","-24_38":"de0fff2ec0","-24_39":"d343b995d3","-24_40":"96c9bfb64c","-24_43":"b9df52dc06","-24_44":"8f70ae0e6b","-24_45":"78454f195e","-24_46":"9bc778861e","-24_47":"c26639d62e","-24_48":"5e6bbac04b","-24_49":"c9cd3fcf36","-24_50":"5a8d224b79","-24_54":"88da778164","-24_55":"8b2e220eda","-24_56":"c1d6438e1c","-24_57":"0e58bec671","-24_58":"4e58060089","-24_59":"832da720e1","-24_60":"48ce34f412","-24_62":"5563bb7121","-24_63":"7d744ad283","-24_64":"bca90e1224","-24_65":"b1ec2de420","-24_66":"ea27d0dfba","-24_67":"27d0d583b7","-25_-1":"95c604b73d","-25_-12":"fe5ca82cee","-25_-13":"bb28cb80da","-25_-14":"0e6a1ab32a","-25_-15":"e27c1ff608","-25_-19":"5b7ea146e7","-25_-2":"baa45174da","-25_-20":"ebbd8edf92","-25_-21":"50935adac8","-25_-24":"0c128950fe","-25_-25":"2104abf5b9","-25_-26":"ecc992f387","-25_-27":"e758f566b9","-25_-3":"439dd217ff","-25_-4":"7761d7fc82","-25_-5":"449d867105","-25_-52":"4732eeba4d","-25_-54":"659869ea80","-25_-55":"dd85ca3a5b","-25_-56":"2559f4c441","-25_-6":"99b132b1ad","-25_1":"a044bb3e0a","-25_15":"6e430f504c","-25_16":"3e92f6588a","-25_17":"60f39215d0","-25_18":"6be6e2ae03","-25_19":"f75545e96f","-25_2":"6a35c716b8","-25_20":"1b7dd24d6a","-25_28":"66949cfafe","-25_3":"a53ab581df","-25_34":"71b41e6973","-25_35":"8f45cdbf99","-25_36":"b18bcf5aa3","-25_37":"dd06e6c313","-25_38":"5b856e56aa","-25_39":"c3f9643dda","-25_4":"33c5b9ce66","-25_40":"2332237e83","-25_41":"3951f3d459","-25_43":"1003dac1cc","-25_44":"58aca3e8bc","-25_45":"508b007e01","-25_46":"c5d6590bae","-25_47":"956ded342f","-25_48":"e4157ad8a8","-25_49":"09be88f203","-25_5":"4be264732f","-25_50":"626fda8d6a","-25_51":"9dbaeb532c","-25_55":"beb22d0b09","-25_56":"a716ca0684","-25_57":"6dcd777ccb","-25_58":"ad175ac959","-25_59":"6561251968","-25_6":"673e76317e","-25_60":"9a029791f3","-25_61":"0420bcecfa","-25_62":"be209b88a2","-25_63":"2b472365fb","-25_64":"9fd0d8dafb","-25_65":"76fedc3661","-25_66":"341d70092b","-25_67":"8b094b9280","-26_-1":"24927a23c0","-26_-10":"8a593d8503","-26_-11":"50c6f33ec5","-26_-12":"96ba548dd8","-26_-13":"b870e5d6ab","-26_-14":"5c67dd36d9","-26_-15":"e604cd37a4","-26_-16":"e9275eb6c4","-26_-17":"d090beea92","-26_-18":"63f088e92e","-26_-19":"624ff3fe7c","-26_-2":"1b3eab9a13","-26_-20":"51122f3ee0","-26_-21":"d2a5daae43","-26_-24":"7dcd2cee93","-26_-25":"bcdd5c81b3","-26_-26":"e433e27eed","-26_-3":"ce86106f15","-26_-4":"7f91d91ece","-26_-5":"2f2ef68636","-26_-52":"ab7b127f64","-26_-53":"5f1254eb44","-26_-54":"6bd067ac27","-26_-55":"ef4b4f5715","-26_-56":"d2b952a8a1","-26_-6":"f7d8d3b52e","-26_17":"44cbe01ebf","-26_18":"485b803c6b","-26_19":"e204f0d99a","-26_2":"8009ba5050","-26_20":"10f038340c","-26_28":"9e17702b2f","-26_29":"e70369a60e","-26_3":"ce614db953","-26_30":"a71d7031ed","-26_32":"78a92dbea0","-26_33":"4799e28b10","-26_34":"09895a350d","-26_35":"53af4eb47e","-26_36":"dbb571453f","-26_37":"17e90f02d9","-26_38":"9e88b93248","-26_39":"b45999fa56","-26_4":"6cdd0423ff","-26_40":"d02e9d106b","-26_41":"f1fa2fc7e0","-26_44":"4ec4a182a9","-26_45":"a942796d1a","-26_46":"5b828ef518","-26_47":"7517c202aa","-26_48":"04e5f57b6c","-26_49":"326596e5dc","-26_5":"5b0c94cd03","-26_50":"eb11b4ee0d","-26_51":"e24cdf7ee8","-26_52":"db42683d4c","-26_55":"98fe345afd","-26_56":"3fb0f82f42","-26_57":"294cac9d21","-26_58":"2a08d64aa9","-26_59":"39f7109fbf","-26_6":"70df377e66","-26_60":"8e97f86995","-26_61":"3580f43e4b","-26_62":"4ea57b4daa","-26_63":"f2a3f70496","-26_64":"9e309e489a","-26_65":"1cfced6357","-26_7":"b45e84d4c5","-26_8":"c6956e32a9","-26_9":"5599848b91","-27_-1":"e9d1c73068","-27_-11":"e1835df007","-27_-12":"6668a45c27","-27_-13":"2cbc6104cf","-27_-14":"8ea98e6a6e","-27_-15":"f5346a72c8","-27_-16":"97d274867a","-27_-17":"1d80cf6dcf","-27_-18":"5b61630047","-27_-19":"791e3bc5bf","-27_-2":"edae5b4651","-27_-20":"6782aeafc0","-27_-21":"5d57cec4da","-27_-22":"eb1d265cda","-27_-23":"bbb7abce92","-27_-24":"8c1905e6fc","-27_-25":"f3d54455eb","-27_-3":"befe048f6a","-27_-4":"f6afd1288e","-27_-5":"4648b4f5a2","-27_-52":"0475ee899f","-27_-53":"9a118899ba","-27_-54":"2df94d1a4e","-27_-55":"85502ea196","-27_-56":"2b3b946a3f","-27_-57":"700fb6a32e","-27_-6":"b29675fd2a","-27_1":"9acaa7a3e8","-27_10":"dc5e83586e","-27_11":"02f3a3318c","-27_2":"1daf19114c","-27_27":"e1a3d1be29","-27_28":"bb383c0ce0","-27_29":"5644d7ab43","-27_3":"d9f1b42a2b","-27_30":"3dffea78ae","-27_32":"ab407b82e0","-27_33":"d97a0f5927","-27_34":"770247a295","-27_35":"c1267a0acf","-27_36":"1e13df3953","-27_37":"b2c3c0fc9c","-27_38":"0b964cf775","-27_39":"c1e9a0226f","-27_4":"c45a1785c7","-27_40":"8e2afb0ad2","-27_41":"1104b2384a","-27_42":"9d46358cfd","-27_45":"c99b18e29b","-27_46":"c8c375ea51","-27_47":"256a4d162c","-27_48":"ace628d3d4","-27_49":"0754f69eb5","-27_5":"4c6acc3e4d","-27_50":"d2f3afa4b9","-27_51":"4389218ce0","-27_52":"cd8333ed50","-27_56":"fdcaa11d9b","-27_57":"16e2e181f2","-27_58":"1754868ecd","-27_59":"8b15c6e3bd","-27_6":"152d0e05fc","-27_60":"55e57272f1","-27_61":"74f8744e7b","-27_62":"824bb0bc66","-27_63":"a81948d6e2","-27_64":"480f81820c","-27_7":"40a8256953","-27_8":"a1090ccbd3","-27_9":"a9d0366a8e","-28_-1":"ace4d33a61","-28_-11":"179ab18770","-28_-12":"63989baabc","-28_-13":"f070d5ab1c","-28_-14":"2dc7bfcf1b","-28_-15":"0eba8d8e61","-28_-16":"51b5032642","-28_-17":"87a2f58bcd","-28_-18":"e2ad7b384b","-28_-19":"66d4ad0ade","-28_-2":"1028a96726","-28_-20":"b656859b4c","-28_-21":"54e98a4b85","-28_-22":"1581701748","-28_-23":"0e7983fa55","-28_-24":"2065f43ca6","-28_-25":"22f4daf401","-28_-3":"1040210970","-28_-4":"d1ec57492a","-28_-5":"7db72aaa41","-28_-52":"514ff8185e","-28_-53":"9d0d1b0c16","-28_-54":"045418c3e1","-28_-55":"de63d5b311","-28_-56":"abe3c0877e","-28_-6":"93a92cccfd","-28_-7":"d15c397eb6","-28_1":"a846b87833","-28_10":"a927592965","-28_11":"5126d1f8f3","-28_12":"b9493482e5","-28_13":"9b01c785ea","-28_14":"f798e217d4","-28_15":"012b832875","-28_16":"d3db0e2664","-28_2":"2243be6579","-28_27":"a067e7da4b","-28_28":"3bccd27589","-28_29":"3e9544cfdf","-28_3":"654ef0c969","-28_30":"0873645e96","-28_31":"a37f8899bd","-28_32":"f17736ef02","-28_33":"d4f08fc507","-28_34":"5f173239d1","-28_35":"bbea81948c","-28_38":"067de3aa78","-28_39":"44c59df0c8","-28_4":"18db786cd8","-28_40":"4ca956ff64","-28_42":"3bb49a285a","-28_43":"83c299ccd5","-28_46":"5a0e335793","-28_47":"b8e26e3414","-28_48":"83bbc5a17b","-28_49":"d93f19bfbc","-28_5":"7e6b191b85","-28_50":"8fe977cc3d","-28_51":"133f072777","-28_52":"86de6e0e40","-28_53":"c9bc16f0a7","-28_57":"b98e66c54d","-28_58":"393dab8b9a","-28_59":"0d699fc55d","-28_6":"419f9d2e04","-28_60":"83d7219b05","-28_61":"5a4e23b9e9","-28_62":"a69ebf8b82","-28_63":"f38d69df04","-28_7":"9b2f67e11d","-28_8":"ef4fe0ef15","-28_9":"01ada42fa5","-29_-14":"b6d9b15323","-29_-15":"44cee5319c","-29_-16":"76114e33f8","-29_-17":"54b579c45e","-29_-18":"6c6c897af1","-29_-19":"5507151772","-29_-2":"db2e8beee8","-29_-20":"93c83a66f0","-29_-21":"96c7b50f60","-29_-22":"d817941e2c","-29_-23":"f39db0eb4c","-29_-24":"9d0eb8c8f3","-29_-3":"4c42900d54","-29_-4":"498bb565b1","-29_-5":"ca417a8954","-29_-52":"294c09d89e","-29_-53":"e2b8c7616f","-29_-54":"fd4f05f2e0","-29_-55":"a7d7457fa1","-29_-56":"0a3c57d578","-29_-57":"8ab3c29cdb","-29_-6":"ae86d8ddc7","-29_-7":"10a76e3800","-29_-8":"0e46704c75","-29_1":"5fe4285261","-29_11":"7148826a9e","-29_12":"21289c4d7d","-29_13":"d6d5f0b9bf","-29_15":"ccbf2c1849","-29_16":"953c6acacf","-29_17":"ff3e643ecd","-29_18":"7ea3c80efa","-29_19":"2dd38f3bf0","-29_2":"9cc4e9d719","-29_21":"0450cdc4b6","-29_28":"01b6f38284","-29_29":"0ba6db2275","-29_30":"fd9781b54d","-29_31":"18958ce044","-29_32":"58a5fd1349","-29_33":"e22c1e82c6","-29_34":"7ccd4a3482","-29_35":"ef2d27a682","-29_36":"4c7712ed1c","-29_37":"8aeaf7657e","-29_38":"b4ec6dec75","-29_39":"c02eb1e2b6","-29_42":"6d2949ecf2","-29_43":"4bfb0d92cf","-29_44":"fb9f214fbc","-29_47":"498bf0261f","-29_48":"0607d3199d","-29_49":"77bbd474a9","-29_5":"2b1deed447","-29_50":"5226cef529","-29_51":"a75d682325","-29_52":"db6b50ff14","-29_53":"2005aa2bdc","-29_54":"618b70213e","-29_57":"90b9fb97fc","-29_58":"1bcf594727","-29_59":"68e2899abf","-29_6":"40f735e387","-29_60":"4dac8995b0","-29_61":"026ad33d9a","-29_62":"cf0a7a2d31","-29_63":"dd87a3c103","-29_64":"a86030b8d9","-29_7":"6ce52ec979","-29_8":"fff09d6487","-2_-18":"d268c39446","-2_-19":"cfebd0d708","-2_-20":"9b3e0b573a","-2_-21":"68b9b3e896","-2_-22":"728949613a","-2_-23":"1b66642732","-2_-24":"4625ba2660","-2_-25":"12c315dbcd","-2_-26":"bb006bcfd5","-2_-27":"99bb590911","-2_-28":"0802fade58","-2_-29":"cd1a2aca2c","-2_-31":"f7c9a599e7","-2_-32":"e22046e98c","-2_-33":"886322ac52","-2_12":"6bcbe3b7a5","-2_13":"fcba7e6c18","-2_16":"88fbfe3a7a","-2_17":"6093e27b40","-2_26":"ec9f30470d","-2_27":"170da88e05","-2_28":"84defccfb9","-2_29":"d650bb90f0","-2_32":"1015c85250","-2_33":"041d509fc8","-2_34":"1e9e72b58a","-2_35":"fbdac8b373","-2_36":"e176fe00eb","-2_38":"4fb7b0209b","-2_39":"432abce214","-2_40":"59cadeb6c5","-2_43":"c15121b209","-2_44":"24c8ad9000","-2_45":"6a9a865d50","-2_46":"5cda52282c","-2_49":"fc2dda53b0","-2_50":"0b17ac93f6","-2_51":"8d80c8a75b","-2_52":"f5db2c0a81","-2_53":"3b969b3edf","-2_54":"a56fed60d9","-2_55":"fc73ef3b30","-2_56":"ac77275de3","-2_57":"1eb099fc5f","-2_58":"0f7c5351fe","-2_59":"710a233df0","-2_60":"eedd8f70bd","-2_69":"38fedfb66f","-2_70":"396d84c0f3","-30_-2":"d8e4a9f7e1","-30_-24":"ac7005ad26","-30_-3":"84fb3fcd17","-30_-4":"6798371de1","-30_-5":"b570557a7d","-30_-52":"b90715157d","-30_-53":"7d1758f54d","-30_-54":"db66139fbc","-30_-55":"7db0796253","-30_-6":"8f0e0c2a5b","-30_-7":"64838222cc","-30_1":"b900d04b35","-30_12":"3abdaac23a","-30_13":"acc46d3b8d","-30_14":"933828deb0","-30_15":"f2b19f5bce","-30_16":"7c022736fd","-30_17":"6cded621ad","-30_18":"efb67e22fa","-30_2":"54cf054ebe","-30_3":"514b8d71f6","-30_31":"fd4d285aa4","-30_32":"539f8f1a56","-30_33":"e2ce1b7a8e","-30_34":"d241ff8ba2","-30_36":"469e1ba058","-30_37":"8b23594fb9","-30_4":"85c48b5f78","-30_42":"2f86282234","-30_43":"a6e991f1f5","-30_47":"193796e279","-30_48":"1aa4291681","-30_49":"f2ab3195c2","-30_5":"d53f2803de","-30_50":"54d8798d85","-30_51":"6577602e8b","-30_52":"0fe620f643","-30_53":"a0e7d187f0","-30_57":"6389e17d5f","-30_58":"84fabba7b4","-30_59":"051a38c8f6","-30_6":"eb63179feb","-30_60":"38de96afbd","-30_61":"a6edbaab9c","-30_62":"67ddc52822","-30_7":"300a668068","-31_-11":"dc742c7ffc","-31_-12":"06f8e24b5e","-31_-13":"da9a93e501","-31_-14":"8fe6277541","-31_-2":"b9a9dd14cd","-31_-24":"0a80afd6d3","-31_-5":"938f979708","-31_0":"6b3a112e63","-31_1":"90c2187b47","-31_12":"75dfc6c562","-31_13":"a73fcbe813","-31_14":"c25bc1dc82","-31_15":"f6a5738a1e","-31_16":"e99b61de2c","-31_17":"9b61eabe40","-31_18":"eb42164c0c","-31_2":"c139bd3c9c","-31_26":"cf7909b7da","-31_27":"7d56a06ec9","-31_3":"2611589a2f","-31_33":"37a865f0ba","-31_34":"eabbdcff54","-31_35":"f94ae774d4","-31_36":"cf5788890d","-31_37":"4e351af3e8","-31_4":"497442db1a","-31_42":"7a0aa97bfd","-31_43":"0fe887919b","-31_44":"c20376e77a","-31_45":"769f7fe496","-31_46":"a8ff8179d9","-31_47":"ee43ee2dfc","-31_48":"f8a43f9d51","-31_49":"859dc0978f","-31_5":"c858f42940","-31_50":"1e1bcbb7c1","-31_51":"df9d1ad662","-31_52":"51158a55e2","-31_53":"767dd59081","-31_57":"98c893e6d9","-31_58":"71cc337cb9","-31_59":"091e0a9861","-31_6":"5bc175a732","-31_60":"2b74ebfa14","-31_61":"79c6f92ed8","-31_62":"29951fb57c","-31_7":"605fa25d56","-32_-10":"5be43c7686","-32_-11":"2484453b4b","-32_-12":"7631371f56","-32_-13":"5b74cb1a5e","-32_-14":"a40e17cd9e","-32_-15":"adc2687bfc","-32_-16":"72fce962b1","-32_-17":"35b07f2e2f","-32_-19":"88e19ca965","-32_-20":"ac79689928","-32_-21":"c30c50c9b7","-32_-22":"892815fa86","-32_-23":"a6153fcef5","-32_-3":"17b993feae","-32_-8":"9a34970cbb","-32_0":"fac77ca549","-32_1":"fe0e946af5","-32_12":"c33c3c9687","-32_13":"017a3df2d7","-32_14":"c9c72734df","-32_15":"7480b85ae0","-32_16":"e50fcb928b","-32_17":"95e70c169e","-32_18":"1fc54d0835","-32_19":"5e3f7b7721","-32_2":"e7622488d9","-32_20":"0fbb978d95","-32_26":"03d5c39702","-32_27":"11a9cdbf85","-32_28":"01b43b277c","-32_29":"ec48b5367c","-32_3":"681ea85b79","-32_36":"380d03383d","-32_37":"63abf972ba","-32_4":"0394dd7c52","-32_42":"f4d2d6f336","-32_43":"39f5ddf908","-32_46":"2193bb2822","-32_47":"08570f4f09","-32_48":"6bbe2d398b","-32_49":"26dd627e5c","-32_5":"9513a8efd8","-32_50":"74c6e27dbf","-32_51":"b9f9768c29","-32_52":"a65867d3e3","-32_53":"5cf965e3af","-32_55":"92599fbd9a","-32_58":"ed6cb15ecf","-32_59":"0cfa992157","-32_6":"8db4aad22e","-32_60":"a20b192641","-32_7":"e4952351e1","-33_-1":"fa4aebc340","-33_-10":"f95f7f664c","-33_-11":"69b0a787fe","-33_-12":"c0fabaf8ba","-33_-13":"cbd9214279","-33_-14":"a16c8f249b","-33_-15":"9c273579c7","-33_-16":"48b2a63913","-33_-17":"beb78c335f","-33_-18":"016fb347b6","-33_-19":"cdeb42b2b9","-33_-20":"3574d08d53","-33_-21":"609b2f74da","-33_-22":"ba11ad40c9","-33_-23":"ee7be2547b","-33_-8":"91425d5e26","-33_-9":"c6a749eef2","-33_0":"966ee49a3d","-33_1":"424980f1db","-33_16":"7ddef88609","-33_17":"208b1543dd","-33_18":"de6918eb10","-33_19":"2d0ea67d93","-33_2":"6c9408abb0","-33_20":"22dccf23f6","-33_21":"561e2825f0","-33_28":"21f4ea697f","-33_29":"f4a8faca7c","-33_3":"dc7204c0ad","-33_30":"6d308ead66","-33_31":"fe9cd879cf","-33_32":"0d5491757f","-33_4":"268adb9f3d","-33_42":"280d70b635","-33_43":"72de0a4a31","-33_45":"05aa6fe2bb","-33_46":"330a09d60a","-33_47":"32dfee9c1c","-33_48":"f224316a74","-33_49":"f40d789389","-33_5":"745d9dd3a1","-33_50":"aff1319c2b","-33_51":"2168e895e9","-33_52":"432bb34093","-33_53":"9b3242b878","-33_54":"ae2172758e","-33_55":"88021573c1","-33_58":"ae9697af85","-33_59":"3f889c6ddd","-33_6":"7b003085d7","-33_7":"e327201650","-34_-1":"15387ddb0b","-34_-10":"f298cbead2","-34_-11":"a139a10f03","-34_-12":"e92e2e0e7a","-34_-13":"35e9fd5fec","-34_-14":"b1d8a4a72a","-34_-15":"2e0249032a","-34_-16":"590413689c","-34_-17":"1fbfd2a46f","-34_-18":"619e6f5505","-34_-19":"8f576ea34e","-34_-20":"2a2f2886a5","-34_-21":"7ff5e188e4","-34_-22":"14c21b9b3b","-34_-23":"ab885eaff6","-34_-9":"245d7c1bfc","-34_0":"10704d186b","-34_1":"ad85f8dfb5","-34_16":"042db16db1","-34_17":"164dca7e3d","-34_18":"cfca18863d","-34_19":"6215395c25","-34_2":"717f388e7e","-34_29":"88d40e7fa1","-34_3":"ef7da9718f","-34_30":"95a641e87c","-34_31":"0c6cb5db1b","-34_32":"821ab5dd14","-34_33":"f0bb079035","-34_34":"8dede42381","-34_35":"7439758c1c","-34_36":"4bafe1d374","-34_4":"7e0ad5f91b","-34_42":"7956fa8680","-34_45":"3533ab3a0a","-34_46":"61684a5728","-34_47":"27d5664554","-34_48":"cc45e75c04","-34_49":"176417a2de","-34_5":"3a12aab25f","-34_50":"3cbd6f23a4","-34_51":"5eae81db5f","-34_52":"1b5a2f1cdf","-34_53":"b2347e4891","-34_54":"04a888c29e","-34_55":"388d54ba00","-34_6":"177cafc18d","-35_-1":"d3e6739e35","-35_-10":"fcfb2304b2","-35_-11":"26331f3916","-35_-12":"25e7926179","-35_-13":"d6f4a53457","-35_-14":"5beffec107","-35_-15":"f245306ab8","-35_-16":"8c6424bba9","-35_-17":"abee97fb94","-35_-18":"57e44ac8bf","-35_-19":"adc39c16c0","-35_-2":"c6414bb47e","-35_-20":"67209a0369","-35_-21":"ecbb2cc92e","-35_-22":"f62fefeb91","-35_-5":"5fda130917","-35_-8":"1c2f7d4db3","-35_-9":"236d8b75a0","-35_0":"798872cfda","-35_1":"abb5afee1f","-35_15":"7f50b394a9","-35_16":"bcdfffad62","-35_17":"7c2f539692","-35_18":"f9a83f8b54","-35_2":"d6a83e548c","-35_21":"d04ea37a0c","-35_29":"93105cb9a4","-35_3":"ea19ae5c47","-35_30":"40850b3452","-35_31":"2ac8e4763b","-35_32":"11ab94a9f4","-35_33":"7da9cb7339","-35_34":"84de232b1a","-35_35":"72791b2bdd","-35_36":"4a4dc1f689","-35_37":"821a83e507","-35_38":"bec1c6740b","-35_39":"0b514e052e","-35_4":"0f3f3b0ea8","-35_45":"1d02b29f91","-35_46":"72f3ada141","-35_47":"2b73dc7ed3","-35_48":"bce52c14fb","-35_49":"0c05805399","-35_5":"7bf8e04b8a","-35_50":"803296b4a6","-35_51":"30b446e30b","-35_52":"57ac54fc13","-35_53":"f6f5da8122","-35_54":"1b5d020a43","-35_55":"9dbcad15f4","-35_56":"26915106ca","-35_6":"a9adb2a02a","-36_-1":"b76e929362","-36_-10":"7c8cfd6193","-36_-11":"e305b98a65","-36_-12":"cfbafe3b6e","-36_-13":"36dc7c9e56","-36_-14":"8ce9f7dd9e","-36_-15":"349842e9c8","-36_-16":"f025faf39d","-36_-17":"e526c67fcc","-36_-18":"f02a6fd797","-36_-19":"debfedc839","-36_-20":"6d7b924a7b","-36_-21":"44add8ba27","-36_-22":"e6e712fba9","-36_-23":"411fe246bc","-36_-24":"72c9fb819d","-36_-25":"69c3bad50d","-36_-5":"8df98f5fb2","-36_-7":"e396d9adb5","-36_-8":"9cfc22760c","-36_-9":"a3a367369d","-36_0":"0bbb545e85","-36_1":"f6c4dd4911","-36_15":"40e1ef14bf","-36_16":"9b7e02ee3b","-36_17":"1160d3eeea","-36_18":"99b8e41b7e","-36_19":"72a1608485","-36_2":"26b529afdf","-36_20":"2cdcb390eb","-36_26":"48dc2b46fc","-36_29":"6c45a5e361","-36_3":"fb63e12a06","-36_30":"1ac695ebb8","-36_31":"d70e170dbc","-36_32":"f09956f034","-36_33":"cb6609c280","-36_34":"2fca7655c6","-36_35":"e47fdf5c01","-36_36":"74758fae19","-36_37":"0fcf294076","-36_38":"be1295cc8b","-36_39":"8d769a2b69","-36_4":"5bacd06eda","-36_40":"027a21db87","-36_45":"9f6798baf5","-36_46":"ebf518954a","-36_47":"11dc4bb36a","-36_48":"0282e16f8c","-36_49":"e6a606fdb7","-36_5":"3081f229f3","-36_50":"3c0e3a670b","-36_51":"bfd7917971","-36_53":"b146d2e506","-36_55":"0ec16ee9d7","-36_56":"10682b7aac","-36_57":"5c3d7cb3f2","-36_6":"437f7e7487","-37_-1":"a4c1b24c21","-37_-10":"1d0b00b51c","-37_-11":"bb386a9965","-37_-12":"5bc73c0c97","-37_-13":"39177a90b6","-37_-14":"3bfbc527e4","-37_-15":"a2809e8814","-37_-16":"c2791cbe33","-37_-17":"f0bce6ba4e","-37_-18":"a3004c18e7","-37_-19":"2a385dd0dc","-37_-2":"a8b75c4a43","-37_-20":"33b290d9e7","-37_-21":"d3f80c2850","-37_-22":"298beea0fd","-37_0":"8ca2951194","-37_1":"03fbd220ec","-37_15":"6aa0fbd20b","-37_16":"f767c7d4db","-37_17":"19c5a07022","-37_18":"245eba37e1","-37_19":"75f4ded86f","-37_2":"407c2a5c6d","-37_20":"c424763b8d","-37_26":"d7c4f6a594","-37_3":"533e2121de","-37_31":"db320e9f7c","-37_32":"701fa231d5","-37_33":"2407c42cc4","-37_34":"05f6e41267","-37_35":"73d692d3ea","-37_36":"5b9f4d2df0","-37_37":"6bcdfb68bd","-37_38":"5ac6ccf405","-37_39":"39c8b664b2","-37_4":"10ae95586e","-37_40":"d21bbf11a0","-37_46":"7329a29922","-37_47":"918e2ce26e","-37_48":"d939574d02","-37_49":"c61c2e7359","-37_5":"501660fa96","-37_50":"24f6224014","-37_56":"eb18b61f7b","-37_57":"ae6671c42c","-37_58":"dd620d7328","-37_6":"d9beee32f7","-38_-1":"930e0af8b8","-38_-10":"c82643575d","-38_-11":"8837fa6de4","-38_-12":"85cfe71cbd","-38_-13":"5e27f347e5","-38_-14":"ef94de21f6","-38_-15":"1813cd67c2","-38_-16":"3ed375a06d","-38_-17":"4288418888","-38_-18":"a5b90f73e2","-38_-19":"ee695f4209","-38_-2":"60cf37b9b6","-38_-20":"360a87bb55","-38_-21":"447cd21698","-38_-3":"b5622eb651","-38_0":"63df8a4d55","-38_1":"77cb0f034f","-38_15":"fd8aa8c9bd","-38_16":"01eb36b059","-38_17":"4a67a1d223","-38_18":"5089280d56","-38_19":"49081fdcb4","-38_2":"b33e0612ec","-38_25":"fc7069a368","-38_3":"5b9ec6e636","-38_32":"38024057d1","-38_33":"317a80c0b0","-38_35":"ab1c5a23ff","-38_36":"0402151bcc","-38_37":"0e9165e0fd","-38_38":"26d0e77970","-38_39":"d6e9a1a631","-38_4":"c6cb436de2","-38_40":"bde6dd91cc","-38_43":"b8c70efd13","-38_48":"027d520386","-38_5":"ff07975f93","-38_54":"afff587813","-38_55":"42895e3290","-38_56":"a8eb7be630","-38_57":"2f5ffc7792","-38_58":"97695818e8","-38_6":"f3a47cda09","-39_-1":"3e91b86134","-39_-10":"1d5d6a4d83","-39_-11":"3a2b6f5943","-39_-12":"aa1582421d","-39_-13":"8f51a8573c","-39_-14":"80a850595f","-39_-15":"265e7c243d","-39_-16":"6b872a491c","-39_-17":"b37bc82062","-39_-18":"61617034ec","-39_-19":"04dd11863b","-39_-2":"89e09c140e","-39_0":"6d4240d9be","-39_1":"aa99cc4d1d","-39_15":"a813d2d471","-39_16":"f2f30fd76a","-39_17":"86d03dc34c","-39_2":"d8461b11c6","-39_24":"ad0c33fefd","-39_3":"b9344802d8","-39_32":"92c0a509cc","-39_35":"0bb97b8270","-39_36":"78d5e79c2a","-39_37":"7cbc0e5faa","-39_38":"f9a772efb5","-39_39":"fb05657075","-39_4":"13ea8917bb","-39_42":"8988e9cb25","-39_43":"b7ddfeff7d","-39_44":"b48f0b0b1b","-39_45":"919681ccb6","-39_5":"78383b3f38","-39_51":"c0edbfa346","-39_52":"8a880cc865","-39_53":"f9786210e0","-39_54":"b0a9627a6d","-39_55":"ad3169b64c","-39_56":"9aa300dccb","-39_57":"0503816094","-39_58":"535454b7dd","-39_59":"0dd4a47a76","-3_-18":"b572782374","-3_-19":"0b4620e269","-3_-20":"839473e312","-3_-21":"6365115c54","-3_-22":"0802959ffd","-3_-23":"e1d0307928","-3_-25":"edf8ebace2","-3_-26":"97e7c6fdb1","-3_-27":"bed8e01b77","-3_-28":"57b3209db4","-3_-31":"a372ae357e","-3_-33":"148c688e64","-3_-34":"ed24d4bd43","-3_16":"b517f2f405","-3_25":"748df80c03","-3_26":"92681e1582","-3_28":"ac7dc2381d","-3_29":"3afcbd1db1","-3_32":"f92da953a0","-3_33":"e9eb5a8323","-3_35":"7ec25bfda8","-3_38":"0e8a8e7fba","-3_39":"8dcf6199ab","-3_40":"8051505cb9","-3_41":"91ba064406","-3_43":"cad48eb6fc","-3_44":"c11c56023a","-3_45":"e425464fb4","-3_46":"d82c4f7e97","-3_49":"da9c31cb27","-3_50":"346350e199","-3_51":"210411ef51","-3_52":"7ab324e770","-3_53":"be91f8f4df","-3_54":"38ce5f760c","-3_55":"6290b28a15","-3_56":"dc64fed8ed","-3_57":"5dd1f826cf","-3_58":"47330de26a","-3_59":"e9da9802ad","-3_60":"3e8f6f95a3","-3_61":"6e3a9c7088","-3_62":"c0db98d519","-3_63":"c4d7780646","-3_64":"c1380e72c4","-3_65":"29f1067934","-3_66":"b57e3442c7","-3_69":"384e912759","-3_70":"a709933972","-40_-1":"d1dad67388","-40_-10":"213cdb4b3f","-40_-11":"3753a4e147","-40_-12":"22e413b9b9","-40_-13":"ffca9f1298","-40_-14":"13d583dc52","-40_-15":"39b455636f","-40_-16":"87b696f50b","-40_-17":"53a7cc80ef","-40_-18":"020a815e2c","-40_-19":"5cdcc6725a","-40_-2":"45464cd39d","-40_-3":"8b659724f0","-40_0":"0d052f888b","-40_1":"fe9a775979","-40_15":"350ec7cc07","-40_16":"db63afc5ad","-40_17":"9adf0a451f","-40_2":"b17395547c","-40_3":"336dac98e2","-40_32":"7ac265e1b0","-40_33":"fc0b2beac4","-40_35":"f45bd40afc","-40_36":"3b7f704984","-40_37":"eca36dadd8","-40_38":"43308d69fc","-40_4":"a0826008c7","-40_41":"cdc9a9f0a9","-40_42":"27edde9adb","-40_43":"9303a7b914","-40_44":"0406bb32ca","-40_45":"e03533f11b","-40_46":"8fe6afb337","-40_47":"5903954473","-40_48":"d5517b407f","-40_5":"640eb070b1","-40_51":"ddb8eae2ab","-40_52":"a91133749f","-40_53":"6ee67fdf6e","-40_54":"116e1e7277","-40_55":"fbf45f5fb3","-40_56":"fb434c0e2d","-40_57":"84d913cc2e","-40_58":"e0aff51dde","-40_59":"d4519e1970","-41_-1":"31e6a988b4","-41_-17":"c9c264386b","-41_-18":"38949c1f73","-41_-2":"2281c487de","-41_-9":"dc7c7a9b69","-41_0":"5b5306f1a5","-41_1":"567358d3da","-41_14":"41af09ed1f","-41_15":"2710eca850","-41_16":"28cbe5ba42","-41_17":"5ff9784dd3","-41_2":"8adf043360","-41_3":"a5835caddf","-41_33":"ab1693db71","-41_34":"198f5f6556","-41_35":"575bd86488","-41_36":"6c75290117","-41_37":"c8f4d61b55","-41_38":"4b6a2475f2","-41_4":"ea2764fab3","-41_41":"7330ae7020","-41_42":"d53c21aa03","-41_43":"26e1a45368","-41_44":"32f98cc6f3","-41_45":"44d6527cd1","-41_46":"dbd3ae2d56","-41_47":"a8328c30bd","-41_48":"b90cb3a305","-41_49":"b91ac4a8c3","-41_5":"2357679508","-41_53":"ee7d6a6629","-41_54":"6eeeeba5d5","-41_55":"ca284a49d4","-41_56":"44d47de6a8","-41_57":"22c223af21","-41_58":"921dc1c3a8","-41_59":"6447ac74ae","-42_-1":"66ca92550d","-42_-10":"83ce1e0ecd","-42_-18":"ad7d1f000b","-42_-2":"16648c4a88","-42_-7":"4af4c67a9e","-42_-9":"6c402861d4","-42_0":"330556af7d","-42_14":"284bc4feff","-42_15":"16624ef510","-42_2":"ae53fc4529","-42_34":"2346eb1e72","-42_35":"a1d0a10568","-42_36":"165c059046","-42_37":"204a888252","-42_40":"d0c9f194d2","-42_41":"45dd8ffe26","-42_42":"e0e019f0f2","-42_43":"a9c48299d5","-42_44":"845ee86c72","-42_45":"fd4de3dea7","-42_46":"585af480ce","-42_47":"70630026de","-42_48":"11082aa4a1","-42_49":"5879e4d343","-42_5":"9c48946669","-42_50":"9b3dbb5443","-42_54":"0fde79a331","-42_55":"40b58bdb6f","-42_56":"9064b47051","-42_57":"86bc3caa65","-42_58":"3cf369300a","-42_59":"442d7ec0a1","-42_60":"47556fc8bf","-43_-1":"9d454d74a5","-43_-2":"a881860eb1","-43_0":"d68a8208f6","-43_1":"b0c9271f78","-43_14":"f5281ac57a","-43_15":"88b0c28d47","-43_16":"be3b658682","-43_2":"4a43120ab0","-43_25":"f4ce3f945b","-43_26":"9bf69b1c84","-43_34":"d9772d3285","-43_35":"6371d4aeb4","-43_36":"7008a481e3","-43_37":"df94b66ee1","-43_39":"67f360eb2d","-43_40":"eb6c2ef7c2","-43_41":"7ed15e0c26","-43_43":"d79187d0ef","-43_44":"9abb389fe9","-43_45":"6708af7e31","-43_46":"8a6103b3f5","-43_47":"45278a53c6","-43_48":"8a3827822d","-43_49":"16b6c58453","-43_5":"1f86c4cc50","-43_50":"01b8cccd04","-43_51":"bc5e04ece6","-43_52":"f29ce98e17","-43_55":"99881c19d7","-43_56":"5a02c018ae","-43_57":"abf35d6339","-43_58":"2b51138347","-43_59":"a063ba0ee5","-43_60":"6126361551","-44_-1":"a9e2a84178","-44_0":"f19f230521","-44_1":"aae7d25ad4","-44_14":"e7b8559cde","-44_2":"681278cf3d","-44_25":"1db598faef","-44_37":"e3763cbc02","-44_40":"d88c178c83","-44_41":"56aa84fe22","-44_44":"cd53140383","-44_45":"9b78b9515c","-44_46":"0c6b55bc81","-44_47":"8232aa879c","-44_48":"db36394666","-44_49":"073c0c34b5","-44_50":"3c680a67c8","-44_51":"fb6f99936d","-44_52":"415c0862cc","-44_53":"0430d46e5a","-44_58":"80f00db121","-44_59":"ba688b655f","-44_60":"802542054b","-45_0":"cf94ef5153","-45_1":"6a22f7c034","-45_14":"6d3fb2175f","-45_41":"663e21773d","-45_42":"0c93ff30e8","-45_44":"dd842a51e3","-45_45":"6b8ca10d47","-45_48":"d0aec35bc2","-45_49":"e72db306cc","-45_50":"e1c0d71b6d","-45_51":"372fbc9af6","-45_52":"a9b6870220","-45_53":"209242a396","-45_59":"5b5d137753","-45_60":"3222db326e","-46_14":"d732d5a818","-46_22":"499c24ff9e","-46_23":"7491bc20aa","-46_24":"2bbb637644","-46_41":"85ce29aab6","-46_42":"0ce5066225","-46_43":"84eebadb2b","-46_44":"873dcbadb0","-46_45":"117b150b78","-46_46":"bee2a58046","-46_47":"7c0316283e","-46_48":"7bcb3b718e","-46_49":"9b8034f6ef","-46_50":"62a5c97b6e","-46_51":"d92f829d66","-46_52":"e1f3ade1ac","-46_53":"380fb77489","-46_54":"91daaa5f15","-46_55":"d56bad24f0","-46_56":"2a394d606f","-46_57":"dcef92a141","-47_13":"9bc5acf129","-47_14":"7e0f78c276","-47_41":"f344022178","-47_42":"dea99cee6e","-47_43":"650461aacc","-47_44":"648292f2d9","-47_45":"89fd2ae774","-47_46":"8d78141667","-47_47":"3d7e70d86c","-47_48":"2e6c586c0f","-47_49":"b535c3284e","-47_50":"dffbe43f4d","-47_51":"c37212c0f9","-47_52":"74c8cd9294","-47_53":"41c644431f","-47_54":"8838cd710c","-47_55":"92f0ea3f9f","-47_56":"0fd357f96c","-47_57":"7006b0375d","-47_58":"969b702be6","-47_59":"1f226d03d2","-48_38":"274e1c7693","-48_39":"4771bee76f","-48_41":"be0f6a7a7f","-48_42":"6153a03e0e","-48_43":"0223bbfacf","-48_44":"f841e4e431","-48_45":"f15129a1bc","-48_46":"a023c29445","-48_47":"3860132ab5","-48_48":"25b27f506f","-48_49":"8b57a58ac8","-48_50":"bf89c8a59c","-48_51":"dcb9e930d1","-48_52":"accbae04bc","-48_54":"b6ad8c7711","-48_55":"ac42009df8","-48_56":"e182b50be9","-48_57":"a1babeb61c","-48_58":"bdd99ed61d","-49_38":"2237f8e5d5","-49_43":"c651345bb8","-49_44":"ceb6f982f3","-49_45":"219561ac5e","-49_46":"40f027e3c4","-49_47":"03dfa36bd3","-49_48":"0b6066e9fa","-49_49":"4c68bfbc07","-49_51":"cc1ecbdd4b","-49_52":"4a87a5e8fc","-49_53":"a143263f9a","-49_55":"5503fbc765","-49_56":"ace08d6b2c","-49_57":"96b7ed2acf","-49_58":"dddcfb9adb","-4_-17":"ca491f689f","-4_-18":"15826e4840","-4_-19":"f41821d68d","-4_-20":"ac67ffdd8a","-4_-21":"bfd0c0c4e6","-4_-22":"8828692464","-4_-23":"9b5ad8acac","-4_-24":"66dd4e4471","-4_-25":"0db7ecc6c0","-4_-26":"fedaef9880","-4_-27":"aea38fe463","-4_-28":"aaf945e159","-4_-31":"a40a4e032e","-4_-32":"ebb6c22003","-4_-33":"d98cd37a7a","-4_-34":"00a0a95c24","-4_-35":"e9835b1847","-4_-36":"dd23897444","-4_-37":"34c6470b8b","-4_14":"727c0e81b0","-4_25":"994a0a15a8","-4_28":"971560f9dd","-4_29":"4061ecd5a3","-4_31":"66952951c3","-4_33":"ed689ee908","-4_34":"98cc91c06c","-4_35":"474e8ac543","-4_38":"2b372f35b1","-4_39":"46a9ffa4d9","-4_40":"0d9e608853","-4_41":"1e72310adc","-4_43":"66b75dd497","-4_44":"90a51dc45f","-4_45":"e9dfeaafe7","-4_46":"3998b1ab66","-4_47":"b828cf733d","-4_48":"56e698b42b","-4_49":"e87d605845","-4_50":"88fd8457dc","-4_51":"732af5c3d9","-4_52":"e45a5dcfaa","-4_53":"655dffac13","-4_54":"098a4217ac","-4_56":"b6dd0ccedb","-4_57":"78f1f0c9a4","-4_58":"92d5587d76","-4_59":"363d4cb022","-4_60":"278c0e0b70","-4_61":"cc33bf9f98","-4_62":"60a5547186","-4_63":"d5d20fbc6c","-4_64":"f0d441691e","-4_65":"6fd75ac2c2","-4_66":"b40fa9a042","-4_69":"584f3c1275","-4_70":"8bee801344","-4_71":"e0df65b432","-50_44":"4db8267283","-50_45":"61b8011091","-50_46":"1c9a8a53eb","-50_47":"97cfbe0487","-50_48":"c96de92cda","-50_54":"776d630c83","-50_55":"15a72462da","-50_56":"fa7f869da9","-50_57":"3065c0afcd","-51_44":"48f617576e","-51_45":"75bcb27509","-51_47":"f4b9149491","-51_52":"494547fd91","-51_53":"39b7f3e07d","-51_54":"bf7f6b6429","-51_55":"91d17c08bc","-51_56":"0333f99d7c","-51_57":"d6f3ea8253","-52_46":"f141f9ae37","-52_47":"bf945ce671","-52_51":"3e0236d5dd","-52_52":"cc1dfffcf9","-52_53":"65f0f58bc9","-52_56":"bbed4d6a46","-52_57":"a403c82614","-53_56":"04281a057c","-54_52":"f7d7e1b7f9","-54_53":"e44f9c1fe9","-54_54":"af3b7b07f7","-54_55":"8ff80b1527","-54_56":"9dd755a912","-55_52":"c9d23040ad","-55_53":"1ee71cf684","-55_54":"0f82e49368","-5_-17":"d17bf2951a","-5_-18":"fe2df60114","-5_-19":"423c3392d1","-5_-20":"fa3ab3e4c1","-5_-21":"b3f80e1aa6","-5_-22":"ada1f04e0d","-5_-23":"57f2d07ed9","-5_-24":"543fe78c54","-5_-25":"518ffbb3e5","-5_-26":"9ec392de7c","-5_-27":"a6371c6831","-5_-29":"00e3926331","-5_-30":"dcd72d104a","-5_-31":"c18b00dff1","-5_-33":"4c4655049a","-5_-36":"f350264df1","-5_-37":"7c217d50ed","-5_-38":"91eca90f6f","-5_12":"1bd7fa8388","-5_18":"6ad4190791","-5_25":"19bbcb6c23","-5_28":"0c19d47966","-5_31":"38462cc4cc","-5_33":"bc4b3827d6","-5_34":"59eb19348a","-5_35":"aea69f12ef","-5_38":"14e95a5296","-5_39":"501d419793","-5_40":"b82d0960b1","-5_43":"02e049abe5","-5_44":"40cfd406e9","-5_45":"4c1a3744d7","-5_46":"28f43f698a","-5_47":"cb712cca2d","-5_48":"7a50aa478e","-5_49":"5c12e57544","-5_50":"e7dc35f6c1","-5_51":"642cf9b6c5","-5_52":"d7bd1e58c8","-5_53":"1064704dda","-5_54":"dd1e120fea","-5_55":"f4723264c5","-5_56":"24b8faa335","-5_57":"a8749110e3","-5_58":"933d825f37","-5_59":"4843384a1e","-5_61":"f3a3374529","-5_62":"cc28b54993","-5_63":"fa8e43edcc","-5_64":"8c83d6463a","-5_65":"d92e65c340","-5_68":"b28c4128dc","-5_69":"c1f43cabd0","-5_70":"1a7a723ea0","-5_71":"cc932f8d06","-5_72":"e2ddde870c","-6_-13":"e376c0295b","-6_-14":"19208214bf","-6_-15":"4e643ba03b","-6_-16":"bc6d4f235d","-6_-17":"cfdfeb131e","-6_-18":"f18c5b7cfd","-6_-19":"9c37f52ce7","-6_-20":"711076a6ff","-6_-21":"7c23e48ad0","-6_-22":"adc93814f5","-6_-25":"0b1bae1c49","-6_-26":"9bd0ce8695","-6_-27":"85ddb93433","-6_-29":"64d6e1fb17","-6_-30":"1a7ab6e126","-6_-36":"d649a2e82e","-6_-37":"be3b5c7229","-6_-38":"82eaceaed0","-6_-39":"ff6d77542a","-6_-40":"0199b7d048","-6_17":"d3e6f628d6","-6_18":"e669c5a639","-6_25":"cdcff2c84d","-6_28":"c80c2d877c","-6_29":"224a3bdc57","-6_32":"b0661afdcc","-6_33":"5189130585","-6_35":"52d072fda8","-6_37":"af93761fce","-6_38":"93694f41c6","-6_39":"cefbb096e0","-6_40":"e940ef0aef","-6_41":"cbb7ed5a90","-6_42":"b04cd52a2e","-6_44":"6bbe8e3df2","-6_45":"b9a895bd0d","-6_46":"0ad0735056","-6_47":"f4e02c1b5d","-6_48":"dabd63af7c","-6_49":"aed3043792","-6_50":"1ea46bda4e","-6_51":"1e066d3c90","-6_52":"8f78bbe069","-6_53":"347a3934c1","-6_54":"14c6b06b5c","-6_55":"6d72f47f0b","-6_56":"c1f1ececc6","-6_57":"3d91ce83da","-6_58":"907c77f487","-6_59":"b8a88fe2c8","-6_60":"727af0a8fc","-6_61":"ac16942ce1","-6_62":"308d42fccd","-6_63":"b06178a51b","-6_64":"9c7df0f5b5","-6_65":"4b2dc4a9da","-6_67":"5768f19967","-6_68":"ce3c384724","-6_69":"a8beb00983","-6_70":"b9617f4ec5","-6_71":"00e02d9ba9","-6_72":"f22c0ca96c","-6_73":"3223ec42c5","-7_-12":"35be02eb13","-7_-13":"1758bab4c0","-7_-14":"ac0744f7f9","-7_-15":"faa007c8c0","-7_-16":"2f797fb952","-7_-17":"825d812d11","-7_-18":"becd7b54f9","-7_-19":"8abaaf7e9f","-7_-20":"4f97dcbcfa","-7_-21":"b0409357c3","-7_-25":"bcf66fa374","-7_-26":"2722e167b5","-7_-27":"6665196aa2","-7_-28":"75bf667cce","-7_-29":"6b62e626a2","-7_-30":"56add79c1f","-7_-36":"1c0214464b","-7_-37":"d45bde0c96","-7_-38":"f360d7dbbb","-7_-39":"b9c686959c","-7_-40":"80ca71e465","-7_-41":"9ec8ebac81","-7_12":"29f36ba07d","-7_20":"f23d0d895f","-7_21":"f6297613b7","-7_25":"88a02d2358","-7_28":"46af9803a4","-7_29":"29e51f5997","-7_30":"b98cbbee33","-7_33":"fb489d290c","-7_37":"7a968d0f20","-7_38":"0ea17eaad7","-7_39":"478ef8afa2","-7_40":"f46765c0b8","-7_41":"600bf42075","-7_42":"e68660a224","-7_45":"d2598f8ad8","-7_46":"41317d6591","-7_47":"040f86875d","-7_48":"ce05818381","-7_49":"01507a482d","-7_50":"3bb2bb8080","-7_51":"65e9c92055","-7_52":"f4bae82ce0","-7_53":"93898e8899","-7_54":"1921ad874c","-7_55":"d703dc3d2a","-7_56":"992bf8ba07","-7_57":"f82daeefff","-7_58":"b312493c13","-7_59":"2cccc0eb3b","-7_60":"68ad709957","-7_61":"68977e94ee","-7_62":"ca45e95f37","-7_63":"23af4604df","-7_64":"b389b33714","-7_65":"65edde7c6f","-7_66":"53c7b316a4","-7_67":"cf88bf12c7","-7_68":"97864dcb06","-7_69":"acc04065d0","-7_70":"1e8afe4975","-7_71":"2961c6447e","-7_72":"978b608ba3","-7_74":"460ddd650a","-7_75":"d0853c73ab","-8_-12":"734887e8c6","-8_-13":"37f6447d88","-8_-14":"61b9e8c14f","-8_-15":"ef10fd6739","-8_-16":"41dc2c4c90","-8_-17":"460fdbfd8b","-8_-18":"1b3391a74e","-8_-19":"bcc5de4c45","-8_-20":"d0b315bd0c","-8_-21":"0eac7968e8","-8_-22":"189b150d51","-8_-25":"a0be2f3505","-8_-26":"a03901cf16","-8_-27":"72634658cd","-8_-28":"8edff39b50","-8_-29":"2054308ed6","-8_-30":"b810c84e50","-8_-31":"af037ed090","-8_-34":"a143e39354","-8_-35":"6e96a092da","-8_-36":"387d472d88","-8_-37":"829b15e273","-8_-38":"4c711066db","-8_-39":"2082b95235","-8_-40":"d14d145243","-8_-41":"a12769a908","-8_21":"f24db5ebd6","-8_27":"6726160c29","-8_28":"a0ce03d371","-8_29":"9e4b40bcae","-8_30":"f72a03fa0c","-8_33":"1e68ddc60c","-8_36":"167ec2c3ad","-8_37":"5c8fce2a3e","-8_38":"f840f45394","-8_39":"752dd99418","-8_40":"4e5a37095b","-8_41":"6f45e4326d","-8_42":"bf079ad1a0","-8_45":"41bb4a85a0","-8_46":"23e9b2f6c9","-8_47":"244f8189de","-8_48":"054110c219","-8_49":"b600c00e4f","-8_50":"315e492cd0","-8_51":"3c8a22d9cb","-8_52":"c32408c9c3","-8_53":"8abe0fce4b","-8_54":"73f2294e0d","-8_55":"d0403e6ddd","-8_57":"996f136ad9","-8_58":"e8acf70b41","-8_59":"f2f0166074","-8_60":"0b3683dba0","-8_61":"4ccd35fba9","-8_62":"874827e583","-8_63":"3bce38b9e4","-8_64":"e52c86f05a","-8_65":"e838c0cadf","-8_66":"9752845135","-8_67":"1c53e48d21","-8_68":"a90bb6a419","-8_69":"3cc0222d65","-8_70":"4742c0a888","-8_71":"bd4293f80d","-8_72":"0fa84424c5","-8_73":"a9a0267ae4","-8_74":"dad278023b","-8_75":"302ce6f99c","-9_-12":"c3c2ab636a","-9_-13":"fd31b5e617","-9_-14":"62dd03fa4d","-9_-15":"ed0529b6b3","-9_-16":"9ef36195f7","-9_-17":"ff5830534e","-9_-18":"5cb1baee0d","-9_-19":"264959b88a","-9_-20":"5b79f4a449","-9_-21":"4beaaa5889","-9_-22":"1dec221474","-9_-25":"f2a7b6c6e3","-9_-26":"28d0e72e86","-9_-27":"3bfa6275cb","-9_-28":"143a326326","-9_-29":"967502c115","-9_-32":"d607ee8831","-9_-33":"d4452d063f","-9_-34":"d935778ae3","-9_-35":"e443821c7d","-9_-38":"1c544ebfdf","-9_-39":"ae47c312ea","-9_-40":"cc15009036","-9_32":"f802da5625","-9_35":"695f5b96a0","-9_36":"22f29ec716","-9_37":"07ba1339fc","-9_38":"dfb1436ab3","-9_39":"3c64e4f639","-9_40":"1c82c2f08f","-9_41":"85110b08b1","-9_42":"d9f4d8928b","-9_44":"ac37123b2b","-9_45":"15314cc5f7","-9_46":"289a7ccf29","-9_48":"b370beb250","-9_49":"f5524ad00c","-9_51":"e0bdad95ab","-9_52":"caccc5bc57","-9_53":"2df4073f3a","-9_54":"ecb3860a0c","-9_55":"ff18bc0a2b","-9_58":"d11b7920f8","-9_61":"461670ad65","-9_62":"1f669acdfe","-9_63":"87b27c2431","-9_64":"4d1c1a692f","-9_65":"99167468cb","-9_66":"1fa3ebe9cb","-9_67":"bd8993c3fd","-9_68":"ced68cac0c","-9_69":"cc07aa69e9","-9_70":"ed17327fbd","-9_71":"32bdc4b7e4","-9_72":"6e13d8654d","-9_73":"dc0cf1b2cf","-9_74":"eefd4c2875","-9_75":"9ec7e2501f","0_-18":"04958bffdc","0_-19":"cf7619b419","0_-20":"87b888905d","0_-21":"f633f853f4","0_-22":"a00d8db05f","0_-23":"d139accd6e","0_-24":"1f8fe1396a","0_-25":"15dd7a1fdd","0_-26":"afe42ee666","0_-27":"f3f6730656","0_-28":"27f2a350a6","0_-29":"d265b7bfea","0_-30":"903ceee89e","0_-31":"3564c14285","0_-32":"c60680919e","0_15":"c7e7b804ec","0_16":"d389a5ed13","0_17":"2bdfaf8066","0_19":"1315952255","0_24":"135aa7c1de","0_25":"b8e8f14903","0_27":"eeb806bd12","0_28":"06da8f010d","0_29":"864433c235","0_32":"05ea1c0408","0_34":"1bc82cf105","0_38":"e192dba153","0_39":"109f9afa4d","0_40":"d0ca61e290","0_42":"de6d586ee3","0_43":"458821a00b","0_44":"fcfcf9b583","0_45":"1bf6d1f5f4","0_46":"f1f19fd27f","0_49":"81d8dd69a2","0_50":"6a0ee54909","0_51":"bfafa9ac18","0_52":"0a515424ce","0_53":"2597b50ee2","0_54":"6322e01daa","0_55":"9cd59508c7","0_56":"16701d0886","0_57":"ae74030c24","0_58":"f755345f78","0_59":"9fafb55b07","0_60":"87a017930b","0_61":"4afa641e7b","0_66":"54c464f136","0_70":"6aa8fd2304","0_71":"dcd325402c","0_72":"48a07dfafb","10_29":"0607be7eda","10_39":"abfc262842","10_40":"4632e97105","10_41":"752e325f63","10_42":"ffbbb0b802","10_43":"4f86c7a5d6","10_44":"555194226c","10_45":"cb25498009","10_46":"af7811ab15","10_49":"e59b255962","10_50":"9104ce6644","10_51":"c2eaab9d56","10_52":"cda005f37b","10_53":"d091097df1","10_54":"f974b06a3c","10_55":"51e9f57894","10_56":"a717421c29","10_57":"658e75cb18","10_58":"7d6f76873d","10_59":"6e04f9cc8e","10_60":"b5f3371f64","10_61":"bd253b0ec5","10_62":"e9e1402800","10_63":"3b1e865772","10_74":"ac447a4dda","10_75":"40b2e54630","10_76":"358472946f","10_77":"1287b4656b","10_78":"1ca2cc6370","10_79":"c34dce05dc","10_80":"b5705b52e3","10_81":"606120f17d","10_82":"dad646b588","10_83":"e928e0c0b1","10_84":"64051b8eef","10_85":"5564e331dc","10_86":"f2808ca481","10_93":"129e6c59aa","10_94":"d9d7383109","11_38":"e34c66d110","11_39":"8c2d3db628","11_40":"9630747517","11_41":"adab5c4e06","11_42":"39d8d9ea6c","11_43":"434eaa87a2","11_44":"769c2586bf","11_45":"bf4d445728","11_46":"f565315900","11_47":"97b63b3e63","11_48":"937086f7ef","11_49":"ad2d5f5963","11_50":"53eafc6d4d","11_51":"fc503e2d7f","11_52":"688de246dd","11_53":"bb699d7e1b","11_54":"1f0367c268","11_55":"cd4d857b37","11_56":"c510954a76","11_57":"9cc1bff097","11_58":"430e1306cd","11_59":"6b106ceb02","11_60":"12c04e8a62","11_61":"bd1c44c2aa","11_62":"18e6bab3da","11_63":"47a526bf57","11_64":"e71504f2d3","11_74":"68b7839a52","11_75":"255a54f17c","11_76":"d45d98a164","11_77":"eea29c8a04","11_78":"22f89ab9b3","11_79":"638f3a6893","11_80":"d8ad53557d","11_81":"0223c9df98","11_82":"38f56415d9","11_83":"835dd7f2be","11_84":"a13ac5288f","11_85":"992f41563c","11_86":"41bfab7169","11_87":"3c1bca63bf","11_91":"f0f38dd71a","11_92":"e9b60763dd","11_93":"e2e43ebe0c","11_94":"e883e24286","12_33":"0f7cdcc559","12_34":"a68296f778","12_35":"b378ed5aa7","12_36":"40ae9b26ad","12_37":"bb6914f2be","12_38":"40fdc4db47","12_39":"8ac389aecb","12_40":"a163acb47f","12_41":"3bf31ffc30","12_42":"1aa2acd3a5","12_43":"0c3839b015","12_44":"b945344e2c","12_45":"286921ef23","12_47":"c3035fe049","12_48":"9d8e578a96","12_49":"a56f18d3fa","12_50":"4f4d5f0757","12_51":"e9ed28bdcb","12_52":"e00e5c15b6","12_53":"1f893a6c76","12_54":"33e21db98e","12_55":"d333911aa5","12_56":"2c361b9cc3","12_57":"10a7d89772","12_58":"e7b36c14da","12_59":"a0dd907e4d","12_60":"a967c15611","12_61":"3d05e82b9f","12_62":"967f427527","12_63":"338a053567","12_64":"1264a9f76e","12_65":"b80bd4cfcd","12_66":"d2aa238402","12_67":"c49bb3b2c0","12_68":"367fde8f4e","12_69":"f9c2b25610","12_70":"d518a72159","12_71":"e2d151a7d1","12_74":"57d5fdd034","12_75":"d1c40ff4c0","12_76":"6aa9d56f51","12_77":"165c8e9960","12_78":"2e925a36c6","12_79":"46f6b4da57","12_80":"81344099cd","12_81":"93565a128e","12_82":"6bfde7acf9","12_83":"f3786984b3","12_84":"8f49f657de","12_85":"7a6a93ce84","12_86":"8de5cbbb71","12_87":"347a593094","12_89":"c5088c8de2","12_90":"b1f4f39126","12_91":"cdb88dbe8f","12_92":"9452ebd0b1","12_93":"98bacb53be","12_94":"2b30c5df2d","13_35":"d42915b517","13_36":"567102ea32","13_37":"6cf655bd2a","13_38":"6cff8c6868","13_39":"247707a8c8","13_40":"a0f357c371","13_41":"9f14144aa3","13_42":"1b878450fd","13_43":"145a2b91a3","13_46":"da7277b3d2","13_50":"86ff43d2cf","13_51":"b2033fcd3b","13_52":"6003b5c216","13_53":"9de496be95","13_54":"98fbf3406a","13_55":"f23c889407","13_56":"0c0efb0791","13_57":"2df3f72b77","13_58":"5a0d14f8c7","13_59":"e6a7066349","13_60":"8c2c60f9fb","13_61":"1b77fcc305","13_62":"2a3b462915","13_63":"53fb71d9cc","13_64":"e22030a46b","13_65":"c87445a289","13_66":"c581438b6c","13_67":"97cc975983","13_68":"58be46678e","13_69":"cea3bf18f6","13_70":"bf12931f70","13_71":"02e1ca2adc","13_73":"fe103c46e1","13_74":"e2039956c9","13_75":"370a6cfd26","13_76":"4b0f8658f8","13_77":"ea9ae5b429","13_78":"1bcda1382a","13_79":"baa7ef389c","13_80":"ff126e5e99","13_81":"6816ba45c0","13_82":"86e1a11cd4","13_83":"b07bad9bc3","13_84":"d83096b8f2","13_85":"012491cad6","13_86":"e485ac29f1","13_89":"63586ecc6d","13_90":"aacc3789e4","13_91":"9e692c571b","13_92":"9ea5a8fff2","13_93":"2164069ba8","13_95":"6b2fe90c6c","14_36":"dcff1eb353","14_37":"58d822bc4c","14_38":"e1f25313d4","14_39":"edb94c35e4","14_46":"16deaad33c","14_53":"6dc7e86c02","14_54":"1d67947cc7","14_55":"eac5dbb336","14_56":"58ca98b641","14_57":"83100faac5","14_58":"01ed58b253","14_59":"3f235eeae1","14_60":"8045b396f5","14_61":"4fddf01683","14_62":"d514b20b9c","14_63":"169acd005a","14_64":"c589bf2832","14_65":"660d739599","14_66":"3ae2bb6544","14_67":"82794ecdd2","14_68":"dafb830e7c","14_69":"a66ec30f50","14_70":"7ee675fc8c","14_71":"8213e8e303","14_73":"f9071024a4","14_74":"4711327166","14_75":"fdf27bd4ce","14_76":"010e6d20dd","14_77":"20bcb1340a","14_78":"25af119b3d","14_79":"00c2e15811","14_80":"9d67ad1334","14_81":"c7a7ec8656","14_82":"72aa6bcf29","14_83":"b3bf5698d9","14_84":"ead44da462","14_85":"4fe4a405e9","14_86":"a40ea89033","14_91":"3f6159dd01","14_92":"996134519c","14_93":"8e44d9f2df","14_94":"9cfbe5801e","14_95":"4426819a15","15_46":"beeb3d157f","15_47":"6840b0a5fa","15_55":"d8956f6b1a","15_56":"cb462655eb","15_57":"b5ad541d56","15_58":"65b1748620","15_59":"038ce144db","15_60":"fb758fd827","15_61":"af06e2b037","15_62":"31c7fb0764","15_63":"017e9917f6","15_64":"b568debfe9","15_65":"4005a97471","15_66":"969152c7d4","15_67":"07505ae729","15_68":"02420c25b9","15_69":"4d9ed46db0","15_70":"f7c89bda39","15_73":"0ea7affe32","15_74":"e91e5896ed","15_75":"bdcca02c49","15_76":"c97fa8312e","15_77":"0bba5c1af5","15_78":"72361ebf11","15_79":"cc9ba786b0","15_80":"ea54778b8f","15_81":"c752fde339","15_82":"acba11f96d","15_83":"5c11abd248","15_84":"5b88549b30","15_85":"41ce646c99","15_86":"c07230c9b1","16_45":"8712a5c048","16_46":"f734d3fdce","16_47":"03c90d9024","16_55":"d6b268569c","16_56":"d14f3588fe","16_57":"cdd020af43","16_58":"bada1405f5","16_59":"6fe14d81f5","16_60":"77bd36e0c3","16_61":"e031753b6f","16_62":"7022e30d5b","16_63":"e76defa2ce","16_64":"e08995d9ed","16_65":"3434bb475e","16_66":"6996f91890","16_67":"86fae36060","16_68":"5da41febc9","16_69":"f844cf2f1f","16_70":"98f2f04601","16_71":"631709afb8","16_72":"6af63dc4d9","16_73":"17cdebd26c","16_74":"988fdb46ac","16_75":"d450373090","16_76":"f4dc786f78","16_77":"fa626be770","16_78":"fdf1e6e2da","16_79":"7fe93a6939","16_80":"7ed7d003d2","16_81":"0e5b0479b2","16_84":"54318f37b2","16_86":"9367c192ab","17_56":"c0d3501306","17_57":"512da120e4","17_58":"8ad2560441","17_59":"4a44b43896","17_60":"94acaca45d","17_61":"9f5e8a7f3f","17_62":"b8ab1d2952","17_63":"e8b1ec87dd","17_64":"bf9d00bdc2","17_65":"e0d548bcfd","17_66":"6330efc8df","17_67":"d43f3160af","17_68":"210cfacbb6","17_69":"af7d645f28","17_70":"173db99dce","17_71":"dbb0837bea","17_72":"6ab211d3d8","17_73":"063d38b1c9","17_74":"925260aeb9","17_76":"f25cdc34e0","17_77":"2008d6503f","17_78":"476eba05e4","17_79":"2da7c32ab5","17_80":"d150993acc","17_81":"3ec9c8e4a5","17_82":"0ac1051d35","17_83":"aedd5e3f80","17_84":"6d9a6159be","17_85":"1370dca197","18_56":"a86499dc9e","18_57":"5836b10d2c","18_58":"0df5b24275","18_60":"5c4e5990f1","18_61":"ddb1998450","18_62":"1b734798fb","18_63":"648dc5c0c7","18_64":"50527a57a4","18_65":"6dd82a7f81","18_67":"9999fc3936","18_68":"1d76e3a805","18_69":"631d10201a","18_70":"4a4ab45db8","18_71":"5b19602ba5","18_72":"999289c347","18_76":"88f3f96e49","18_77":"cf4a1210b6","18_78":"6072ef76f1","18_79":"37453c5c73","18_80":"3fbe8fd080","18_81":"e81093d35e","18_82":"85d8c4d7e1","18_83":"aee1f661a3","18_84":"b6e18472ad","18_85":"51360b0fb6","19_68":"13496b68db","19_70":"3d464cf300","19_71":"5e5e026e21","19_72":"f03245dc80","19_75":"cd38404765","19_77":"f453cd1e51","19_81":"be1e72cdcf","19_82":"bafcf02d82","19_83":"27686edb16","19_84":"e6cfe3e170","1_-18":"205dde441e","1_-24":"4eddf3f9c3","1_-25":"afe7dbc7f9","1_-26":"25e5e5a877","1_-28":"468213fceb","1_-29":"63e58a6df2","1_-30":"820361b06f","1_-32":"f0b2a6dce5","1_19":"256062af3a","1_20":"3444c284b7","1_27":"a3068641d6","1_28":"71cade1ebb","1_29":"e75997c9b4","1_30":"5e3390f51e","1_32":"c74314bb1a","1_34":"17f26d10fd","1_38":"03d8e262a6","1_39":"9770e89d31","1_40":"1dbf463a11","1_43":"6740250d43","1_44":"871578f4d1","1_45":"01dd845b9c","1_46":"a109ff71b0","1_47":"d4d3d68a75","1_48":"27ca19699a","1_49":"0e0f8cc7a6","1_50":"e69bf37e11","1_51":"83fa65f873","1_52":"ba52f27fb5","1_53":"9b3b3849a1","1_54":"abdd4b4817","1_55":"1abaed3845","1_56":"0d0820d02d","1_57":"48a2cfb9f9","1_58":"2197cc2159","1_59":"771d6c0bcd","1_60":"a52306e378","1_61":"8663165784","1_63":"ff9201015a","1_64":"a149b1789b","1_65":"70cc4572e9","1_66":"5e64842cb4","1_67":"ee7f388564","1_68":"d9d60fb055","1_71":"cb26af727f","1_72":"26686ae801","1_73":"bf8ac402b7","20_72":"b0b72b992e","20_73":"ef7d1a2bb0","20_74":"6a94a3b0ab","20_75":"306a84ad63","20_81":"4d692e63b3","20_82":"59f5c87d03","20_83":"299a40d7b3","20_84":"ddbeaaf788","21_72":"f2e8e3060f","21_73":"283acb3b3c","21_75":"591bfe42d9","21_76":"e36a289a13","21_82":"cc1a2526c6","21_83":"bfbe02d64a","22_72":"1367b97360","22_74":"fbf515987b","22_75":"9fe80f1b7b","22_76":"fcde5f6679","23_73":"117dff6423","23_74":"030edef813","23_75":"bcc90f8e6b","23_76":"f342863b83","24_73":"01aad0d54e","24_74":"5dadbd0991","25_74":"ec9b8128ab","2_-18":"65ca00c521","2_-24":"3e52201aee","2_-25":"5ea6b3ba5e","2_-28":"3bb2551dcb","2_-29":"9b8d517559","2_-30":"59c3cc3cf2","2_27":"ae642664bb","2_28":"8bb470c6ac","2_29":"540d500ec0","2_30":"f4b5d2091c","2_32":"060c2b2a0f","2_34":"ada6da8c98","2_43":"e53714f09a","2_44":"882bf730eb","2_45":"c56200afdd","2_46":"ad097aa340","2_47":"ca0b348be6","2_48":"78bb6e198d","2_49":"29db35908f","2_50":"50c306fdc2","2_51":"2fb13f0120","2_52":"24d866a7c8","2_53":"6d9035bc48","2_54":"df79ae1825","2_55":"43a2476289","2_57":"9427673483","2_58":"561e60326c","2_59":"cd44f6c719","2_60":"ecd3266103","2_61":"f03baad326","2_62":"02f2404e6c","2_63":"d5b6ee8114","2_64":"c8c792d26f","2_65":"bd22f4ed45","2_66":"b642c1c84e","2_68":"2512dd0e22","2_69":"618a233cce","2_70":"d7e9679d34","2_72":"fe26b3fcb3","2_73":"6ab705ab57","2_74":"30d917d866","3_-12":"e1485c8384","3_-23":"8163e8678a","3_-24":"a8b32c45af","3_-27":"995687601a","3_-28":"72060c4167","3_-30":"e5815657ad","3_23":"548dcfa85d","3_24":"2fd417317d","3_27":"2cbc68be52","3_28":"4ea7fcb618","3_29":"d7eebb3915","3_30":"91b092a6e5","3_32":"716d008e78","3_34":"67aee95c68","3_36":"b07b85a736","3_42":"94ebe5feb3","3_43":"e3db410ef4","3_44":"5345ae85c3","3_45":"81064143d3","3_46":"abdd0d148a","3_47":"70b6bd76c0","3_48":"a0c4a4266f","3_49":"8440062190","3_50":"b2a4a7efea","3_52":"c613eada09","3_53":"3029b61e2f","3_54":"4389be6677","3_55":"0a242f162c","3_57":"603f1c83b0","3_58":"3f8b6b23f8","3_59":"fc335f32d3","3_60":"c85c92a3ca","3_61":"894123a8a6","3_62":"2a82838985","3_65":"388ee838e1","3_66":"703c456b06","3_67":"a86eee6ccb","3_68":"b25f590727","3_71":"813f5eadeb","3_72":"c0c81aa363","3_73":"4e48410b47","3_74":"4fcece7548","3_75":"12846c26e9","4_-12":"63303f1856","4_-27":"8f1caef275","4_-28":"bbeb4d130f","4_-29":"ce829e0d2a","4_-30":"8c155bc912","4_12":"2763575cf1","4_18":"8ff1846e9c","4_19":"7e24f237ac","4_27":"dc68e82cf1","4_28":"0408012582","4_43":"10d8adf5f8","4_44":"8fd5ed3fdb","4_45":"cedecf7828","4_46":"d193f9d209","4_47":"16e36b4f1a","4_48":"a35eaed1ac","4_49":"c196e404df","4_50":"8314c7bba6","4_51":"279923f453","4_52":"2eeaf2d644","4_53":"cf7acd1e7b","4_54":"670dd1bd0b","4_55":"4d1ae04ebe","4_56":"c9c647cd31","4_57":"9bc93a851c","4_58":"670ea65d01","4_59":"c941ceb8d9","4_60":"2a555ddc57","4_61":"56fed1f2b1","4_62":"e056855a20","4_65":"46de31e327","4_66":"dd63c1ada1","4_67":"ded148cbcb","4_68":"9671642ca8","4_70":"850521e419","4_71":"a335a8c07f","4_72":"3b0805d308","4_73":"c32228741d","4_74":"760b294dd3","4_75":"84dce04da3","4_76":"141c8b7b9d","5_-28":"ae40b1e1aa","5_40":"19852d781d","5_43":"dcd0fc6927","5_44":"79b022bf89","5_45":"72c46e67dd","5_46":"2d7cd96177","5_49":"bfe3a4e7ec","5_53":"e5d4b7dae0","5_54":"ffbb9af081","5_55":"589fa564bb","5_56":"dd9bb59eda","5_57":"54700c6737","5_58":"752c718190","5_59":"1ef419573e","5_60":"81b9a8f8d0","5_61":"5c5b46c279","5_62":"f94eda118b","5_63":"3d7b1de6e6","5_64":"2954f8af76","5_65":"ee253e9f49","5_66":"657b297391","5_67":"dd0273d599","5_68":"103c9d2956","5_69":"e63e41f3ef","5_70":"637e2fc709","5_71":"ad79eb355b","5_72":"b741b6b4e8","5_73":"ee84e91f3c","5_74":"44e0745591","5_75":"a2718d1619","5_76":"9f117abd75","6_-15":"3bc4164fdf","6_-16":"d53a23b756","6_-17":"b7d38b1963","6_41":"8736a58cdb","6_42":"5aa1ec2b35","6_43":"8f98173e44","6_44":"dc1f70a535","6_45":"76577934a1","6_46":"638e5f09e6","6_49":"83bd3fbaa2","6_51":"a47c52cd31","6_52":"64ed3e6fc9","6_53":"5e606413d8","6_54":"8e4ebaafc6","6_55":"70ce404687","6_56":"c9cc10dc0f","6_57":"34cceb9878","6_58":"dc48e479e8","6_59":"f59cae69a8","6_60":"ed818311e5","6_61":"aeef02a3ea","6_62":"ab1887e6d1","6_63":"15d21386de","6_64":"185da8b853","6_65":"6cfef07054","6_66":"3619620693","6_67":"1a8a346df0","6_68":"8be5e4a0f6","6_69":"75dff3752f","6_70":"1ce0f070c5","6_71":"1f2d77006a","6_72":"d62caf00b5","6_73":"aafa88c418","6_74":"1a4f07068f","6_75":"6f3304b6f7","6_76":"fa11f157c3","6_77":"060150de37","6_78":"4931cd72d0","6_81":"b9508b52d2","6_82":"87a07ddb39","7_-15":"d65003d22e","7_-16":"842d2764fe","7_18":"47ffa8483b","7_40":"95bdcb3a7c","7_41":"1461f997a8","7_43":"26726f908e","7_44":"25e0f0c787","7_45":"f3676e405f","7_46":"6dc324cd39","7_47":"65c7dbfbe8","7_48":"3b0f1437fb","7_49":"b450750b6c","7_50":"16b42f5c42","7_51":"b609e8b7b4","7_52":"72f1b4acac","7_53":"83f8648ba1","7_54":"02465ab453","7_55":"d99aa75bbf","7_56":"dcf41cfc1e","7_57":"3e892b5a36","7_58":"87b7f4d07b","7_59":"dcd8d4f88a","7_60":"e5e97833c5","7_61":"1a1070847c","7_62":"aaccbff03d","7_63":"07614276cf","7_64":"aeeead3bcf","7_65":"350a9169cf","7_66":"5738157ec4","7_67":"0163281cf3","7_68":"9e6d2f7d38","7_69":"7d02da6564","7_70":"2b560149b8","7_71":"827512e0e7","7_72":"e87f002c63","7_73":"08998110e1","7_74":"adeefce9f6","7_75":"54e61e9cd0","7_76":"f43d331ced","7_77":"1586b26672","7_78":"624430c667","7_79":"7817aac9fd","7_80":"f833c83dc9","7_81":"2f576f5b35","7_82":"2fd9033ed1","8_20":"9daac87a0c","8_41":"003ab6628d","8_42":"dc882cab47","8_43":"50532e0558","8_44":"88dd3e4f87","8_45":"93ea6697f0","8_46":"e7bf857d06","8_47":"afc097266a","8_48":"9deecc243e","8_49":"b1697a60c7","8_50":"b143e90442","8_51":"5d6b97bc8c","8_52":"31b3ea322b","8_53":"06b9cb7aa1","8_54":"73769fb801","8_55":"cc45125df7","8_58":"fd32c62b3b","8_59":"0f3d6c3e5c","8_60":"727736adad","8_61":"895a99d735","8_62":"7d989c68a1","8_63":"02c365b303","8_64":"138767bc30","8_65":"cb68448eca","8_66":"2f7c19091b","8_67":"33a42121cb","8_73":"48ff628c4e","8_74":"5792260b06","8_75":"dc830cfe11","8_76":"8a4ca82d9e","8_77":"9664d6d939","8_78":"702e52cf80","8_79":"fd6dabb5da","8_80":"9c0b796dd0","8_81":"bb5b60e7a0","9_20":"194b69e62b","9_40":"947d46d7de","9_41":"37ad3a31ee","9_42":"c9ede62cfa","9_43":"cd117290d8","9_44":"810cd8eae7","9_45":"aa5679d2e1","9_46":"8385b62883","9_49":"c3497ae251","9_50":"26b3471841","9_51":"4c9225a5fa","9_52":"ddc9c9982e","9_53":"cf0f176f6d","9_54":"fde810988f","9_55":"efd68dc0cb","9_58":"43617664b8","9_59":"5a59bbe834","9_60":"ff10a87aab","9_61":"30e448d4ff","9_62":"34d87a03f2","9_73":"6aae49fad7","9_74":"d5adc1f65d","9_75":"63c0502419","9_76":"0be5d43fb3","9_77":"8b680f9118","9_78":"de0f64766c","9_79":"c60bf2c1c4","9_80":"98db72afd2","9_81":"6baa95f756","9_82":"5815535d93","9_83":"bfb94ea66d","9_84":"e89f4428a8"}
 // CELDAS4 inicio (generado por source/versionar_celdas.mjs)
 const celdas4=new Set(`-56:53,54
-55:52,53,54
-54:9,10,11,15,52,53,54,55,56
-53:7,8,9,10,11,12,13,14,15,16,53,54,55,56
-52:4,5,6,7,8,9,10,11,12,13,14,15,16,46,47,51,52,53,54,55,56,57
-51:2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,44,45,47,52,53,54,55,56,57
-50:1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,44,45,46,47,48,54,55,56,57
-49:1,2,3,7,8,9,10,13,14,15,16,17,18,19,22,23,38,40,43,44,45,46,47,48,49,51,52,53,55,56,57,58
-48:1,2,3,7,8,14,18,19,20,21,22,23,24,25,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,54,55,56,57,58,59
-47:-1,0,1,2,3,8,13,14,18,19,20,21,22,23,24,25,26,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59
-46:-2,-1,0,1,8,9,14,19,20,21,22,23,24,25,26,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58
-45:-11,-10,-3,-2,-1,0,1,14,23,24,25,26,27,39,40,41,42,44,45,48,49,50,51,52,53,59,60
-44:-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-9,-8,-4,-3,-2,-1,0,1,2,14,22,23,25,26,27,28,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,58,59,60
-43:-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-4,-3,-2,-1,0,1,2,5,14,15,16,23,25,26,27,28,34,35,36,37,38,39,40,41,43,44,45,46,47,48,49,50,51,52,55,56,57,58,59,60,61
-42:-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,0,2,5,14,15,22,23,25,26,27,28,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,54,55,56,57,58,59,60
-41:-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,14,15,16,17,22,23,26,27,28,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,53,54,55,56,57,58,59
-40:-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,15,16,17,21,22,25,26,27,28,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59
-39:-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,11,15,16,17,24,25,26,27,28,32,33,34,35,36,37,38,39,40,41,42,43,44,45,51,52,53,54,55,56,57,58,59
-38:-45,-44,-43,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,11,15,16,17,18,19,25,26,27,28,32,33,34,35,36,37,38,39,40,41,42,43,48,54,55,56,57,58
-37:-52,-51,-50,-49,-48,-47,-46,-45,-44,-43,-42,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-2,-1,0,1,2,3,4,5,6,11,15,16,17,18,19,20,25,26,27,31,32,33,34,35,36,37,38,39,40,41,42,46,47,48,49,50,56,57,58
-36:-52,-51,-50,-49,-47,-46,-45,-39,-38,-37,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-6,-5,-1,0,1,2,3,4,5,6,15,16,17,18,19,20,26,29,30,31,32,33,34,35,36,37,38,39,40,42,43,45,46,47,48,49,50,51,52,53,55,56,57
-35:-52,-51,-50,-49,-47,-46,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-6,-5,-2,-1,0,1,2,3,4,5,6,15,16,17,18,21,29,30,31,32,33,34,35,36,37,38,39,43,44,45,46,47,48,49,50,51,52,53,54,55,56
-34:-52,-51,-50,-49,-48,-47,-38,-37,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-3,-1,0,1,2,3,4,5,6,16,17,18,19,29,30,31,32,33,34,35,36,40,42,43,44,45,46,47,48,49,50,51,52,53,54,55
-33:-52,-51,-50,-49,-48,-40,-39,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-1,0,1,2,3,4,5,6,7,16,17,18,19,20,21,28,29,30,31,32,33,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,58,59,60
-32:-52,-51,-50,-49,-42,-40,-39,-23,-22,-21,-20,-19,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-3,0,1,2,3,4,5,6,7,12,13,14,15,16,17,18,19,20,24,26,27,28,29,31,32,33,34,36,37,41,42,43,44,45,46,47,48,49,50,51,52,53,55,58,59,60
-31:-53,-52,-42,-41,-24,-23,-21,-14,-13,-12,-11,-10,-9,-8,-5,-4,-3,-2,0,1,2,3,4,5,6,7,12,13,14,15,16,17,18,19,24,26,27,31,32,33,34,35,36,37,40,41,42,43,44,45,46,47,48,49,50,51,52,53,57,58,59,60,61,62
-30:-58,-57,-55,-54,-53,-52,-48,-42,-41,-40,-24,-10,-9,-8,-7,-6,-5,-4,-3,-2,1,2,3,4,5,6,7,12,13,14,15,16,17,18,19,31,32,33,34,35,36,37,42,43,45,46,47,48,49,50,51,52,53,57,58,59,60,61,62
-29:-58,-57,-56,-55,-54,-53,-52,-48,-42,-41,-40,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-11,-9,-8,-7,-6,-5,-4,-3,-2,1,2,5,6,7,8,11,12,13,14,15,16,17,18,19,21,28,29,30,31,32,33,34,35,36,37,38,39,42,43,44,45,46,47,48,49,50,51,52,53,54,57,58,59,60,61,62,63,64
-28:-56,-55,-54,-53,-52,-41,-40,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-9,-8,-7,-6,-5,-4,-3,-2,-1,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,27,28,29,30,31,32,33,34,35,38,39,40,42,43,44,45,46,47,48,49,50,51,52,53,57,58,59,60,61,62,63
-27:-57,-56,-55,-54,-53,-52,-38,-36,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-8,-7,-6,-5,-4,-3,-2,-1,1,2,3,4,5,6,7,8,9,10,11,13,14,24,25,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,56,57,58,59,60,61,62,63,64
-26:-58,-56,-55,-54,-53,-52,-50,-49,-37,-35,-26,-25,-24,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-8,-7,-6,-5,-4,-3,-2,-1,2,3,4,5,6,7,8,9,11,13,15,17,18,19,20,22,23,24,25,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65
-25:-58,-56,-55,-54,-52,-50,-49,-48,-38,-27,-26,-25,-24,-21,-20,-19,-15,-14,-13,-12,-8,-7,-6,-5,-4,-3,-2,-1,1,2,3,4,5,6,7,8,13,14,15,16,17,18,19,20,21,22,23,24,28,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,55,56,57,58,59,60,61,62,63,64,65,66,67
-24:-57,-56,-55,-54,-52,-50,-49,-48,-47,-44,-43,-38,-32,-31,-30,-29,-28,-27,-26,-25,-24,-23,-22,-21,-20,-19,-18,-17,-15,-14,-13,-12,-11,-10,-9,-7,-6,-5,-4,-3,10,13,14,15,16,17,18,19,20,21,22,23,25,29,30,31,32,33,34,37,38,39,40,41,42,43,44,45,46,47,48,49,50,54,55,56,57,58,59,60,61,62,63,64,65,66,67
-23:-60,-57,-56,-55,-54,-53,-52,-50,-49,-48,-47,-45,-44,-43,-39,-38,-37,-36,-35,-34,-33,-32,-31,-30,-27,-26,-24,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,1,2,3,4,5,6,7,8,9,10,11,13,14,19,21,22,25,28,29,30,31,32,33,34,39,40,41,42,43,44,45,46,47,48,49,50,53,54,55,57,58,59,60,61,62,63,64,65,66,67
-22:-60,-59,-58,-57,-56,-55,-54,-53,-52,-50,-45,-44,-43,-40,-38,-36,-35,-34,-33,-32,-31,-30,-26,-25,-24,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-3,-2,-1,2,3,4,5,6,7,8,9,10,13,14,18,19,22,29,30,31,32,33,34,35,36,37,40,41,43,44,45,46,47,48,49,50,53,54,55,56,57,60,61,62,63,64,65,66,67
-21:-59,-58,-57,-56,-55,-54,-53,-52,-50,-49,-44,-43,-35,-34,-33,-32,-31,-30,-26,-25,-24,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-5,-4,-3,-2,-1,2,3,4,5,6,7,8,9,10,14,17,18,19,22,30,31,32,33,34,35,36,40,41,46,47,48,49,53,54,55,56,60,61,64,65,66,67
-20:-59,-58,-55,-53,-52,-50,-49,-48,-35,-31,-30,-24,-23,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-5,-4,-3,-2,-1,2,3,4,5,6,7,8,9,10,12,18,19,20,22,23,31,32,33,34,35,36,41,42,43,52,53,54,55,56,59,60,62,63,64,65,66,67
-19:-57,-56,-55,-54,-52,-49,-48,-47,-34,-31,-30,-29,-23,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-5,-4,0,2,3,4,5,18,19,20,21,23,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48,52,53,54,55,56,57,58,59,60,61,62,63,64
-18:-56,-55,-52,-51,-50,-49,-45,-44,-42,-39,-36,-35,-34,-30,-29,-27,-26,-25,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-5,-4,8,9,10,11,12,13,14,20,21,23,34,35,36,37,38,39,40,41,42,43,44,45,46,47,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,71,72
-17:-53,-51,-49,-48,-47,-44,-43,-40,-39,-38,-37,-36,-35,-34,-30,-29,-27,-26,-25,-24,-19,-18,-17,-12,-11,-10,-9,-8,-5,-4,2,3,4,5,6,7,9,10,11,13,14,15,21,23,31,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,68,69,73,74,75
-16:-49,-48,-47,-46,-45,-43,-42,-41,-40,-39,-38,-37,-36,-35,-34,-28,-27,-26,-25,-24,-22,-14,-13,-12,-7,-6,-5,-4,2,3,5,6,7,8,9,10,13,14,21,22,23,24,31,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,67,68,69,71,72,73,74,75
-15:-43,-42,-41,-37,-36,-35,-33,-32,-31,-28,-27,-26,-25,-24,-23,-14,-13,-12,-11,-8,-7,-6,-5,-4,-3,0,3,4,5,6,7,8,9,10,13,14,22,23,24,25,28,29,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,71,72,73,74,75
-14:-44,-43,-42,-40,-36,-34,-32,-31,-28,-27,-26,-25,-24,-14,-13,-8,-7,-5,-4,-3,-2,-1,0,1,3,4,5,7,8,9,10,13,14,22,23,24,25,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,71,73,74,75
-13:-43,-42,-41,-39,-38,-37,-36,-35,-34,-33,-30,-29,-28,-27,-26,-25,-24,-14,-13,-12,-11,-7,-6,-5,-4,-3,-2,-1,0,1,4,5,7,9,10,13,22,23,24,25,26,27,28,29,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48,49,50,51,52,54,55,56,57,58,59,60,61,62,64,65,70,71,72,73
-12:-36,-35,-34,-30,-29,-28,-27,-26,-15,-14,-13,-12,-11,-10,-8,-7,-6,-5,-2,-1,0,1,5,6,7,8,9,10,23,24,25,26,29,31,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,68,69,70,72,73
-11:-39,-35,-34,-33,-29,-28,-27,-26,-25,-24,-23,-22,-21,-20,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-6,-5,14,15,22,23,24,25,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48,49,50,51,52,53,54,59,60,61,62,63,64,65,66,67,71,72,73
-10:-38,-35,-34,-33,-32,-29,-28,-27,-26,-25,-23,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,-8,-7,-6,14,15,17,18,21,22,23,24,25,36,37,38,39,40,41,42,43,44,45,46,49,50,51,52,53,59,60,61,62,64,65,67,68,69,70,71,72,73,74
-9:-40,-39,-38,-35,-34,-33,-32,-29,-28,-27,-26,-25,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,2,17,18,23,24,25,32,35,36,37,38,39,40,41,42,43,44,45,46,48,49,50,51,52,53,54,55,58,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75
-8:-41,-40,-39,-38,-37,-36,-35,-34,-33,-32,-31,-30,-29,-28,-27,-26,-25,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,2,3,4,13,17,18,21,22,23,24,25,26,27,28,29,30,33,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75
-7:-41,-40,-39,-38,-37,-36,-33,-32,-31,-30,-29,-28,-27,-26,-25,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,2,3,4,12,13,14,16,17,18,19,20,21,22,23,24,25,26,28,29,30,33,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,74,75
-6:-41,-40,-39,-38,-37,-36,-33,-32,-31,-30,-29,-27,-26,-25,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,3,4,13,17,18,19,20,21,22,23,24,25,26,28,29,32,33,35,37,38,39,40,41,42,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,67,68,69,70,71,72,73,81,82,84,86
-5:-39,-38,-37,-36,-33,-31,-30,-29,-27,-26,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,3,9,12,18,19,20,21,22,23,24,25,28,31,33,34,35,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,68,69,70,71,72,81,82,83,84,85,86
-4:-38,-37,-36,-35,-34,-33,-32,-31,-28,-27,-26,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-12,0,14,19,20,21,22,23,24,25,28,29,31,33,34,35,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,56,57,58,59,60,61,62,63,64,65,66,69,70,71,82,83,84,85
-3:-37,-36,-35,-34,-33,-32,-31,-28,-27,-26,-25,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,0,9,16,20,21,22,23,24,25,26,28,29,32,33,35,38,39,40,41,42,43,44,45,46,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,69,70,85,86
-2:-36,-35,-34,-33,-32,-31,-29,-28,-27,-26,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,2,3,12,13,16,17,21,22,23,24,26,27,28,29,32,33,34,35,36,38,39,40,41,42,43,44,45,46,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,69,70,84,85,86
-1:-35,-34,-33,-32,-31,-30,-29,-28,-27,-26,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-6,2,3,6,7,8,12,13,15,16,17,19,20,21,26,28,29,32,33,34,35,36,38,39,40,41,42,43,44,45,47,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,69,70,71,84
0:-33,-32,-31,-30,-29,-28,-27,-26,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-14,-13,-6,-5,2,3,8,9,10,11,12,15,16,17,19,20,22,23,24,25,26,27,28,29,32,34,38,39,40,41,42,43,44,45,46,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,70,71,72
1:-33,-32,-31,-30,-29,-28,-27,-26,-25,-24,-23,-22,-21,-20,-18,-13,2,4,12,13,14,15,19,20,23,24,26,27,28,29,30,31,32,34,38,39,40,41,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,71,72,73
2:-32,-31,-30,-29,-28,-27,-26,-25,-24,-23,-22,-21,-20,-19,-18,-17,2,16,17,18,19,20,24,25,27,28,29,30,31,32,34,41,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,72,73,74
3:-30,-29,-28,-27,-25,-24,-23,-22,-21,-20,-19,-18,-17,-16,-13,-12,2,19,20,21,22,23,24,27,28,29,30,32,34,36,38,39,40,41,42,43,44,45,46,47,48,49,50,52,53,54,55,56,57,58,59,60,61,62,65,66,67,68,71,72,73,74,75
4:-30,-29,-28,-27,-24,-23,-22,-21,-20,-19,-18,-17,-16,-15,-13,-12,-9,2,12,16,17,18,19,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,64,65,66,67,68,70,71,72,73,74,75,76
5:-29,-28,-27,-21,-20,-18,-17,-16,-15,-14,-13,-12,1,2,4,5,14,15,16,17,29,30,38,40,43,44,45,46,49,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76
6:-17,-16,-15,-14,-13,-12,-10,-1,0,1,2,3,7,8,9,10,15,16,17,19,20,23,27,28,41,42,43,44,45,46,47,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,81,82
7:-16,-15,-13,-12,-11,-10,-9,-4,-3,-2,-1,0,1,8,10,14,15,16,17,18,19,20,21,22,25,28,34,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82
8:-9,-4,14,15,16,19,20,21,22,23,24,25,26,28,29,39,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,58,59,60,61,62,63,64,65,66,67,73,74,75,76,77,78,79,80,81,84,85
9:-4,-3,20,21,22,23,25,26,27,29,32,36,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,58,59,60,61,62,66,73,74,75,76,77,78,79,80,81,82,83,84
10:-4,8,26,27,28,29,30,35,36,39,40,41,42,43,44,45,46,47,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,74,75,76,77,78,79,80,81,82,83,84,85,86,93,94
11:-5,-4,26,27,28,29,30,33,34,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,91,92,93,94,95
12:-6,-5,-4,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,89,90,91,92,93,94
13:-6,-5,-4,26,27,28,29,30,31,35,36,37,38,39,40,41,42,43,45,46,47,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,89,90,91,92,93,94,95
14:-6,-5,-4,26,27,28,29,30,36,37,38,39,41,42,45,46,47,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,73,74,75,76,77,78,79,80,81,82,83,84,85,86,91,92,93,94,95
15:-6,-5,-4,-3,29,30,45,46,47,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,73,74,75,76,77,78,79,80,81,82,83,84,85,86,92,94
16:-5,-4,-3,-2,33,34,45,46,47,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,84,85,86
17:-5,-4,-3,-2,33,34,47,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,76,77,78,79,80,81,82,83,84,85
18:-5,-4,-3,-2,49,56,57,58,60,61,62,63,64,65,67,68,69,70,71,72,73,76,77,78,79,80,81,82,83,84,85
19:-4,-3,-2,68,70,71,72,75,76,77,81,82,83,84,85
20:-3,-2,72,73,74,75,76,81,82,83,84,85
21:72,73,74,75,76,82,83,84
22:72,74,75,76
23:73,74,75,76
24:73,74,75
25:74`.split('\n').flatMap(f=>{const [i,z]=f.split(':');return z?z.split(',').map(j=>i+'_'+j):[]}))
 // CELDAS4 fin
 async function descargar(t,signal,extra){
  const carpeta=sectorUrbano(t.i,t.j)?'urbana/':sectoresNorte.has(t.id)?'norte/':''
  const version=versionesUrbanas[t.id]??(celdas4.has(t.id)?4:carpeta==='urbana/'&&arbolado3.has(t.id)?3:2)
  const r=await fetch('ciudad/'+carpeta+t.id+'.bin?arbolado='+version,{signal,priority:t.d<165?'high':'auto',...extra})
  if(!r.ok)throw Error('Sector '+t.id+' '+r.status)
  const bytes=await r.arrayBuffer()
  if(signal.aborted)return
  medir?.('archivo',t.id)
  return descomprimir(bytes)
 }
 function pedir(t){
  const ctrl=new AbortController()
  peticiones.set(t.id,ctrl)
  medir?.('pedido',t.id)
  // Un sector con problemas de red no puede ocupar un cupo indefinidamente.
  // El relieve y los módulos son compartidos por varias celdas.
  let plazo
  const contar=()=>{plazo=setTimeout(()=>{
   if(peticiones.get(t.id)!==ctrl)return
   ctrl.abort();peticiones.delete(t.id);fallos.set(t.id,performance.now()+1500);tropezar(t.id)
   medir?.('tiempo agotado',t.id);red()
  },20000)}
  // En celular el reloj arranca cuando a la descarga le toca el turno (turnos.js).
  if(!telefono)contar()
  pedirModelos(t.id,t.i,t.j)
  Promise.all([descargar(t,ctrl.signal,telefono?{alEmpezar:contar}:null),cargarPagina(t.i*256,t.j*256-115),prepararSede(t.id),calles?.preparar(t.id),
   // Obras que dibuja una celda sobre el relieve de la página vecina: el Liceo y las gradas de la 84A frente al Andino.
   // Sin ella en memoria se armaban con la cota del horizonte y quedaban medio metro corridas.
   t.id==='4_5'?cargarPagina(919,990):t.id==='2_5'?cargarPagina(480,990):null]).then(([raw])=>{
    if(ctrl.signal.aborted)return
    // Nunca abrir cuatro sectores seguidos en callbacks de red. Encolar
    // los datos y aplicar transformaciones dentro del presupuesto del juego.
    recibidos.set(t.id,raw);fallos.delete(t.id);pendientes=true;avance=performance.now()
    medir?.('datos',t.id)
  }).catch(e=>{
   if(!ctrl.signal.aborted){console.warn(e);fallos.set(t.id,performance.now()+4200);tropezar(t.id);medir?.('error',t.id)}
  }).finally(()=>{
   clearTimeout(plazo)
   if(peticiones.get(t.id)===ctrl){peticiones.delete(t.id);red()}
  })
 }
 function abrirPendiente(t){
  const raw=recibidos.get(t.id)
  recibidos.delete(t.id)
  try{
   const d=abrir(raw,t.id)
   cortar?.despejar?.(d)
   cache.set(t.id,d)
   if(cache.size>(telefono?30:55))cache.delete(cache.keys().next().value)
   medir?.('abierto',t.id)
   return d
  }catch(e){console.warn(e);fallos.set(t.id,performance.now()+4200);medir?.('error',t.id)}
 }
 function red(){
  for(let t of objetivos){
   if(t.d>alcanceInicial)continue
   if(peticiones.size>=(R.cargar>530?8:t.rapido?6:4))break
   if(!recibidos.has(t.id)&&!cache.has(t.id)&&!activos.has(t.id)&&!peticiones.has(t.id)&&!(performance.now()<fallos.get(t.id)))pedir(t)
  }
 }
 let tarea=null
 function avanzar(hasta){
  const {pasos,g,t,d,q,provisional}=tarea
  const porTurnos=hasta!==Infinity
  let tiempo=porTurnos?performance.now():0
  do{
   const paso=pasos.next()
   if(paso.done){
    if(q)liberar(q.g);else{registrar(t.id,d);entorno=entornoVial=null;revision++}
    scene.add(g)
    medir?.('visible',t.id,t.n)
    avance=performance.now()
    activos.set(t.id,{g,n:t.n,i:t.i,j:t.j,d,provisional,catalogo:tarea.catalogo})
    if(t.n===2||q?.n===2)renderer.shadowMap.needsUpdate=true
    tarea=null
    return
   }
   // La subida a la GPU ya usó su cupo de este cuadro.
   if(porTurnos&&paso.value!==undefined&&paso.value===scene.userData.pausaSubida)return
   if(porTurnos){
    const ahora=performance.now()
    // Cada paso es indivisible. Reservar su coste habitual antes de
    // empezar el siguiente, con un paso de progreso incluso sin margen.
    tarea.coste=min(.65,max(.20,.68*(tarea.coste??.20)+.32*(ahora-tiempo)))
    if(ahora+tarea.coste>=hasta)return
    tiempo=ahora
   }
  }while(true)
 }
 // Repartir la construcción entre el cuadro y el margen libre que anuncie
 // el navegador. Si nos acercamos demasiado a una cuadra aún incompleta,
 // recuperar el turno entero aunque no haya habido ningún intervalo libre.
 function turno(x,z,inicio,presupuesto){
  if(!(presupuesto>0))return avanzar(Infinity)
  if(tarea.t.destino)return avanzar(inicio+presupuesto)
  // En vuelo todo lo cargado está a la vista: el turno entero, sin guardar para la calle.
  // Quieto o despacio, lo lejano también: a esa distancia no compite con la calle que se pisa.
  if(tarea.t.vuelo||R.armado>1||tarea.t.d>250&&!tarea.t.rapido){
   avanzar(inicio+presupuesto)
   // Si terminó antes, la siguiente cuadra empieza en este mismo cuadro.
   if(!tarea&&inicio+presupuesto-performance.now()>1)return siguiente(x,z,inicio,presupuesto)
   return
  }
  const {i,j}=tarea.t
  const margen=min(1,max(0,(cuadro(x,z,i,j)-32)/32))
  // Anticipar en toda la ciudad. A distancia dejar tiempo a la animación
  // y al render. Conservar el turno completo a menos de 32 m de la celda.
  // Los lotes grandes de Zona Rosa y el Liceo necesitan un margen
  // adicional al terminar la geometría. A pie hay más turnos disponibles.
  const densa=tarea.t.n===2&&((i===1||i===2)&&(j===4||j===5)||i===4&&j===5)
  // En marcha, pasar más trabajo distante al tiempo ocioso real.
  // El turno cercano y el tope por cuadro siguen intactos.
  const objetivo=tarea.aPie?(densa?.60:.75):tarea.t.rapido?.75:(densa?1:1.25)
  const libre=max(0,presupuesto-objetivo)*margen
  // Si el navegador ya otorgó tiempo libre al sector, desplazar la
  // siguiente mejora a ese intervalo. Al faltar un turno o al acercarse
  // a una celda sin calzada, vuelve automáticamente el presupuesto normal.
  const holgura=tarea.ocioso&&tarea.t.rapido&&tarea.q
  tarea.ocioso=false
  if(!holgura)avanzar(inicio+presupuesto-libre)
  if(!tarea||typeof requestIdleCallback!=='function')return
  // Si la conducción deja tiempo entre dos cuadros, avanzar una sola
  // vez más, incluso si el sector ya está junto al vehículo.
  tarea.libre=tarea.t.rapido?2.35:libre
  if(tarea.libre>.5&&!tarea.cita){
   // Una cita tardía no debe retener la malla cancelada ni avanzar otra.
   const cita=tarea.cita={}
   requestIdleCallback(plazo=>{
    if(tarea?.cita!==cita)return
    tarea.cita=null
    // No agotar la reserva del cuadro al conducir. Un paso indivisible
    // puede exceder la estimación, así que dejar 2 ms de margen al navegador.
    const ms=tarea.t.rapido?min(tarea.libre,plazo.timeRemaining()-4):min(.8,tarea.libre,plazo.timeRemaining()-2)
    if(ms>.5){
     const inicio=performance.now()
     avanzar(inicio+ms)
     if(tarea&&performance.now()-inicio>=.6)tarea.ocioso=true
    }
   })
  }
 }
 // Cuando hay bastantes turnos por metro recorrido se conserva el
 // reparto habitual. Filtrar cuadros aislados para evitar reordenar
 // sectores por un único tirón.
 let periodo=1/60
 function actualizar(x,z,forzar=false,presupuesto=0,movimiento,destino,dt=1/60){
  if(movimiento)presupuesto*=R.armado
  if(movimiento?.seat)periodo+=.12*(min(.05,dt)-periodo)
  else periodo=1/60
  let now=performance.now()
  if(forzar||hypot(x-ultimoX,z-ultimoZ)>6||now>=proximo){
   proximo=now+1500;ultimoX=x;ultimoZ=z;objetivos=[];pendientes=true
   const a=floor((x+128)/256),c=floor((z+243)/256)
   // Anticipar la calzada en el radio existente. Los umbrales de
   // distancia y detalle de las manzanas no dependen de la velocidad.
   const v=movimiento?.seat?movimiento.v:0
   // En vuelo cuenta la distancia real: arriba de 88 m no hace falta el detalle de la calle.
   const sube=movimiento?.seat?.avion?movimiento.seat.nivel:0,tope=sube?300:90
   const avance=Number.isFinite(v)&&Number.isFinite(movimiento?.a)?max(-tope,min(tope,v*(sube?5:3))):0
   const X=avance?x+Math.sin(movimiento.a)*avance:x,Z=avance?z-Math.cos(movimiento.a)*avance:z
   // La calle que se va a pisar necesita suelo y colisiones antes de
   // dedicar el turno a una mejora de detalle en una cuadra ya visible.
   // En autopista cuenta la velocidad, no los cuadros: a 120 Hz nunca se
   // llegaba al avance por cuadro que pedía esta condición.
   const rapido=movimiento?.seat&&!sube&&abs(avance)>=30&&(abs(v)>=22||periodo>.023||abs(v)*periodo>.56)
   // Lo que se pisará en los próximos 8 s, hasta 260 m.
   const ruta=rapido&&abs(v)>=16?max(-260,min(260,v*8)):0,U=ruta?Math.sin(movimiento.a)*ruta/4:0,V=ruta?-Math.cos(movimiento.a)*ruta/4:0
   // Con margen, para no cambiar de lámina a cada rato (edificiosFoto.js).
   arriba=sube>(arriba?60:90)
   for(const mod of new Set(modelosFoto.values()))mod.verDesdeArriba?.(arriba)
   const mira=(movimiento?.a??0)+(movimiento?.seat&&movimiento.aim||0),fx=Math.sin(mira),fz=-Math.cos(mira)
   const alcanceR=sube?max(radioVuelo,R.cargar):R.cargar,celdasR=floor(alcanceR/256)+2
   for(let i=a-celdasR;i<=a+celdasR;i++)for(let j=c-celdasR;j<=c+celdasR;j++){
    if((abs(i)>11||abs(j)>11)&&!sectoresNorte.has(i+'_'+j)&&!sectorUrbano(i,j))continue
    const d=cuadro(x,z,i,j),id=i+'_'+j,old=activos.get(id)?.n??-1
    const delante=avance?min(d,cuadro(X,Z,i,j)):d
    // Algunas celdas de montaña se cargan desde más cerca: las tapa el cerro (urbana.js).
    if(d>(sube||typeof alcanceCelda!=='function'?alcanceR:min(alcanceR,alcanceCelda(id))))continue
    // Lo que ya quedó atrás del avión no se arma ni se mejora: conserva lo que tenga.
    const atras=sube&&d>200&&(i*256-x)*Math.sin(movimiento.a)-(j*256-115-z)*Math.cos(movimiento.a)<-120
    if(atras&&(old<0||d>500))continue
    // La cuadra que se va a cruzar pasa directo al detalle cuando aún está lejos,
    // sin el nivel medio que duraba dos segundos y cambiaba encima del carro. La
    // que quedó atrás conserva el suyo hasta salir del radio medio.
    const dv=sube?hypot(d,sube):d
    const enRuta=ruta&&sube<60&&d<240&&min(cuadro(x+U,z+V,i,j),cuadro(x+2*U,z+2*V,i,j),cuadro(x+3*U,z+3*V,i,j),cuadro(x+4*U,z+4*V,i,j))<24
    let n=atras?old:dv<(old===2?(ruta&&!sube?max(240,R.fino*1.27):sube?finoVuelo*1.2:R.fino*1.27):sube?finoVuelo:R.fino)||enRuta?2:dv<(sube?medioVuelo*(old>=1?1.1:1):old>=1?R.medio*1.12:R.medio)?1:0
    let prioridad=atras?5:3
    // En vuelo lo primero es que nada falte, de cerca a lejos y en nivel medio: desde 200 m
    // casi no se distingue del máximo y se arma tres veces más rápido. Las mejoras van al
    // final, salvo volando bajo.
    if(sube&&!atras){
     if(dv<180)prioridad=1
     else if(old<0){prioridad=2;n=min(n,1)}
    }
    if(rapido){
     // Mirar dentro del radio ya solicitado. La calzada que se pisa y
     // la siguiente tienen preferencia sobre mejoras de calles paralelas.
     const tramo=min(delante,cuadro(2*X-x,2*Z-z,i,j),cuadro(3*X-2*x,3*Z-2*z,i,j))
     if(old<0&&(tramo<42||delante<120))prioridad=0
     else if(tramo<8)prioridad=1
     else if(old>n)prioridad=4
     else if(n===2)prioridad=2
    }
    // A lo lejos manda lo que se ve: primero lo que falta hacia donde se mira, después mejorar lo que ya está y al
    // final lo de atrás. De la más cercana a la más lejana, las torres del fondo llegaban de últimas y, manejando,
    // cada mejora de una cuadra cercana les quitaba el turno.
    if(!sube&&d>112&&prioridad>1&&!enRuta){
     const cx=i*256-x,cz=j*256-115-z
     if(old>=1)prioridad=n===2?3.6:4
     else if(d>214)prioridad=cx*fx+cz*fz>.5*hypot(cx,cz)?3.2:4.2
    }
    objetivos.push({i,j,id,d,delante,n,prioridad,rapido,vuelo:sube>0})
   }
   objetivos.sort((a,b)=>a.prioridad-b.prioridad||(a.d+2*a.delante)-(b.d+2*b.delante))
   // Una mejora opcional no debe impedir que se publique la vía.
   // Sólo ceder cuando ya llegaron sus datos y queda la malla anterior.
   const urgente=rapido&&tarea?.q&&objetivos.some(t=>t.prioridad===0&&t.d<175&&
    (cache.has(t.id)||recibidos.has(t.id)))
   // Si el jugador alcanza el siguiente nivel durante el montaje, publicar
   // primero la fachada intermedia y reutilizar sus letreros en la cercana.
   // Las calzadas urgentes y la salida del sector aún cancelan la tarea.
   const terminarFachada=tarea?.t.n===1&&tarea.q?.n===0&&!!tarea.g.userData.liberarLetrerosFoto
   if(tarea&&(urgente||!objetivos.some(t=>t.id===tarea.t.id&&
      (t.n===tarea.t.n||tarea.base||terminarFachada&&t.n===2)))){
    tarea.pasos.return()
    scene.userData.prepararEspejo?.cancelar?.(tarea.g)
    liberar(tarea.g)
    tarea=null
   }
   for(let [id,q] of activos)if(cuadro(x,z,q.i,q.j)>(sube||typeof alcanceCelda!=='function'?max(R.cargar,sube?radioVuelo:0):min(R.cargar,alcanceCelda(id)))+35||sube&&cuadro(x,z,q.i,q.j)>535&&!objetivos.some(t=>t.id===id)){
     retirar(id);liberar(q.g);activos.delete(id);entorno=entornoVial=null;revision++
   }
   for(const id of recibidos.keys())if(!objetivos.some(t=>t.id===id))recibidos.delete(id)
   if(telefono)cuidarFotos()
   for(let [id,c] of peticiones)if(!objetivos.some(t=>t.id===id)){c.abort();peticiones.delete(id)}
   red()
  }
  // No buscar una tarea cada fotograma si nada se movió ni terminó de cargar.
  // Al iniciar o viajar, centrar() reserva turnos más amplios para preparar
  // las cuadras cercanas mientras continúan las descargas.
  if(tarea)return turno(x,z,now,presupuesto)
  if(soloBajar)return
  siguiente(x,z,now,presupuesto,movimiento,destino)
 }
 function siguiente(x,z,now,presupuesto,movimiento,destino){
  if(!pendientes)return
  let abierto=false
  for(let t of objetivos){
   const q=activos.get(t.id)
   let d=q?.d||cache.get(t.id)
   if(!d&&recibidos.has(t.id)){
    if(abierto&&presupuesto>0)return
    d=abrirPendiente(t);abierto=true
   }
   if(!d)continue
   // La silueta lejana cubre esta espera. Construir sin los modelos de foto
   // obligaba a rehacer la cuadra y a cambiar sus fachadas a la vista.
   if(!q&&t.d>214&&esperanModelo.has(t.id))continue
   if(!locales&&d[6]?.length&&t.delante<R.fino+8&&!cargandoLocales&&now>=reintento)acercarLocales(now)
   const catalogo=modelosFoto.get(t.id)
   // En celular, una cuadra que perdió su copia para los espejos se rehace al acercarse. A lo sumo una vez cada 20 s.
   const sinEspejo=telefono&&q?.g.userData.sinEspejo&&now>=(espejada.get(t.id)??0)
   if(q?.n===t.n&&!(q.provisional&&locales)&&q.catalogo===catalogo&&!sinEspejo)continue
   // Si falta la respuesta al primer intento, conservar el sector anterior
   // brevemente. Una red lenta no bloquea la ciudad. Al llegar los locales
   // se rehacen únicamente los sectores provisionales que sigan a la vista.
   // Si entra tarde una celda, publicar primero su malla general.
   // El objetivo original sigue en cola hasta completar la mejora.
   const base=!q&&t.prioridad===0
   if(base&&t.n)t={...t,n:0}
   const provisional=!!(!locales&&t.n===2&&d[6]?.length)
   if(provisional&&now<esperarHasta)continue
   if(presupuesto>0&&abierto&&performance.now()-now>=presupuesto*.65)return
   const g=new T.Group()
   medir?.('construcción',t.id,t.n)
   t.destino=destino
   if(sinEspejo)espejada.set(t.id,now+20000)
   tarea={g,t,d,q,base,provisional,catalogo,aPie:movimiento&&!movimiento.seat,pasos:construir(t,d,t.n,locales,g,prepararProgramas,cortar,calles?.modelo(t.id),catalogo)}
   return turno(x,z,now,presupuesto)
  }
  pendientes=false
 }
 const listo=(r=165)=>objetivos.length&&objetivos.every(t=>t.d>r||activos.get(t.id)?.n===t.n)
 async function centrar(x,z){
  // Rendirse sólo si en 16 s no llegó nada, o si la cuadra donde se está parado falla tres veces. Con mala señal cada archivo
  // tarda, pero mientras sigan llegando no hay por qué mostrar un error.
  const destino={x,z},empezo=performance.now()
  avance=empezo;tropiezos.clear()
  const perdida=()=>performance.now()-max(avance,llegada.cuando)>16000||performance.now()-empezo>120000||objetivos.some(t=>t.d===0&&tropiezos.get(t.id)>=3)
  actualizar(x,z,true,10,null,destino)
  while(!listo()){
   if(perdida())throw Error('No se pudo preparar el sector')
   // Ceder al navegador entre tramos sin añadir una espera de vsync
   // por cada 10 ms de trabajo. Si sólo falta la red, esperar al cuadro.
   if(!tarea)await new Promise(requestAnimationFrame)
   else if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
   else await new Promise(r=>setTimeout(r,0))
   actualizar(x,z,false,10,null,destino)
  }
 }
 function pintar(ctx,x,z,l){
  function linea(r){ctx.beginPath();for(let p of r)ctx.lineTo(...p)}
  ctx.fillStyle='#192b33';ctx.fillRect(x-l,z-l,2*l,2*l)
  const vecinas=[...activos.values()].filter(q=>cuadro(x,z,q.i,q.j)<l*1.45)
  const vias=[]
  for(const {d} of vecinas){
   for(const [k,r] of d[2])if(k<=5){linea(r);ctx.fillStyle=k===3?'#286480':'#285e50';ctx.fill()}
   ctx.fillStyle='#354954';ctx.strokeStyle='#1d3038';ctx.lineWidth=.6
   for(const [,,,r] of d[1]){linea(r);ctx.closePath();ctx.fill();ctx.stroke()}
  }
  ctx.lineCap=ctx.lineJoin='round'
  for(const {d} of vecinas)for(const [w,,nombre,r] of d[0]){
   linea(r);ctx.lineWidth=w/50+1.2;ctx.strokeStyle='#101f27';ctx.stroke()
   vias.push([nombre,r,w])
  }
  for(const [,r,w] of vias){
   linea(r);ctx.lineWidth=w/50;ctx.strokeStyle=w>=450?'#abc5c7':'#8098a3';ctx.stroke()
  }
  return vias
 }
 // Mientras el desplazamiento sea menor que la distancia al borde más
 // cercano de inclusión, ni la selección ni su orden pueden cambiar.
 function vecinas(x,z,r=135){
  const previo=r===135?entorno:entornoVial
  if(previo&&r===previo.r&&abs(x-previo.x)+abs(z-previo.z)<previo.margen)return previo.datos
  const datos=[]
  let margen=Infinity
  for(const q of activos.values()){
   const d=cuadro(x,z,q.i,q.j)
   if(d<r)datos.push(q.d)
   margen=min(margen,abs(r-d))
  }
  const consulta={x,z,r,margen:margen-1e-8,datos}
  if(r===135)entorno=consulta;else entornoVial=consulta
  return datos
 }
 function vecinasHasta(x,z,r){const l=[];for(const q of activos.values())if(cuadro(x,z,q.i,q.j)<r)l.push(q.d);return l}
 return {actualizar,centrar,pintar,listo,vecinasHasta,vecinas,activos,get revision(){return revision},
  get armando(){return !!tarea},set alcanceInicial(d){alcanceInicial=d;proximo=0},
  // Lo lejano se va bajando, pero no se arma mientras se prepara el primer cuadro.
  set soloBajar(si){soloBajar=si}}
}
