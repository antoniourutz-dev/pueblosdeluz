import { readFileSync,existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
import {gunzipSync} from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('../dist/',import.meta.url));
const read=file=>readFileSync(join(root,file),'utf8');
const sandbox=vm.createContext({console,TextDecoder,window:{},document:{
 querySelector:()=>({}),querySelectorAll:()=>[],addEventListener(){}}
});
const run=(s,file)=>vm.runInContext(s,sandbox,{filename:file});
const html=read('index.html');
for(const [,file] of html.matchAll(/<script src="([\w.-]+)"/g)){
 const script=read(file);
 assert(!/drive\.google\.com|service_role|sb_secret_|127\.0\.0\.1|localhost:/.test(script),file);
 run(script.replace('window.onhashchange=route;route();',''),file)
}
const {pueblos,red,lugares,fotos,modelos,materiales}=run('({pueblos,red,lugares,fotos,modelos,materiales})');
assert.equal(new Set(pueblos.map(p=>p.name)).size,pueblos.length);
assert.equal(pueblos.filter(p=>p.prov==='Cáceres').length,25);
assert.equal(pueblos.filter(p=>p.prov==='Badajoz').length,38);
assert(red.length>=118);
for(let d of red){
 for(const prop of ['name','tipo','zona','prov','texto','fecha','fuente','url'])assert(d[prop],d.name+' '+prop);
 assert.match(d.url,/^https?:\/\//);
 assert.equal(d.lat==null,d.lon==null,d.name);
}
for(let d of lugares){
 assert(d.lat>36&&d.lat<41&&d.lon>-8&&d.lon< -4,d.name)
}
for(const [file] of fotos)assert(existsSync(join(root,'img',file)),file);
for(const d of materiales)assert(d.credito&&d.titulo&&pueblos[d.pueblo]&&d.ruta&&!d.ruta.includes('..'));
for(const k of Object.keys(modelos))assert(run('estudio(modelos['+k+'][0]).polys.length')>0);
const checks=['home()','historia()','agua()','colonos()','familias()','catalog()','archivo()','sourcesPage()','infraestructura()','rutasPage()'];
const {historiasLocales,fichasArchivo}=run('({historiasLocales,fichasArchivo})');
assert(historiasLocales.length>=121&&fichasArchivo.length>=192);
for(const h of historiasLocales)assert(lugares[h.i]&&h.titulo&&h.texto&&h.fuente&&/^https?:/.test(h.url));
console.log('Fototeca ·',fichasArchivo.length,'fichas');
assert(fichasArchivo.filter(f=>f.local||f.imagen).length>=112);
for(const f of fichasArchivo){
 assert(f.fecha&&f.titulo&&f.fondo&&/^https?:/.test(f.url),f.titulo);
 if(f.local)assert(existsSync(join(root,f.local)),f.local);
}
for(let i=0;i<64;i++){
 assert(historiasLocales.some(h=>h.i===i),lugares[i].name);
 assert(fichasArchivo.some(f=>f.i===i||f.relacionados?.includes(i)),lugares[i].name);
 assert(existsSync(join(root,'modelos',i+'.bin')));
 checks.push('fototeca('+i+')','historiasDe('+i+')','fondosLugar('+i+')');
}
assert.equal(run('seguirPersona({x:1,y:0,yaw:0,tilt:0},0,0,()=>true).avatar'),undefined);
assert.equal(run('seguirPersona({x:1,y:0,yaw:0,tilt:0},0,0,()=>false).avatar.x'),1);
assert(run('postura({phase:1,stride:1}).every(({p,q})=>p.concat(q).every(Number.isFinite))'));
const tours=run('rutasAgua');
assert.equal(tours.length,13);
const stops=new Set(tours.flatMap(t=>t.paradas));
for(let i=0;i<pueblos.length;i++)assert(stops.has(i),pueblos[i].name);
for(let t of tours)for(let i of t.paradas){
 assert(lugares[i]);
 for(let aire of [true,false])checks.push('visitPage('+i+','+aire+',rutasAgua['+t.id+'])')
}
assert.equal(run('generarRelieve({relief:[],water:[]})'),null);
assert(run('(()=>{let model=generarRelieve({water:[],relief:[100,200].map((h,i)=>({attr:{cota_0201:h},p:[[-650,i*700],[650,i*700]]}))});return model.height(0,600)>model.height(0,25)})()'));

pueblos.forEach((d,i)=>checks.push('place('+i+')','modelPage('+i+')','card('+i+')'));
lugares.forEach((d,i)=>checks.push('visitPage('+i+',false)','visitPage('+i+',true)','orthoPage('+i+')','mapPage('+i+')'));
red.forEach((d,i)=>checks.push('obra('+i+')','obraCard(red['+i+'])'));
const counts={pueblo:pueblos.length,'3d':pueblos.length,visita:lugares.length,vuelo:lugares.length,vuelos:lugares.length,atlas:lugares.length,obra:red.length};
const {cronica,archivoCronica,idx}=run('({cronica,archivoCronica,idx})');
counts.cronica=cronica.length;
assert.equal(new Set(cronica.map(c=>c.titulo)).size,30);
for(const [k,c] of cronica.entries()){
 assert(c.fuentes.length&&c.fuentes.every(f=>archivoCronica[f]&&/^https:/.test(archivoCronica[f][1])));
 assert(fichasArchivo[c.lamina].local&&lugares[c.lugar]);
 assert(idx.some(a=>a[0]===c.titulo&&a[2]==='cronica/'+k));
 const cap=run('paginaCronica('+k+')');
 assert(cap.includes('href="#visita/'+c.lugar)&&cap.includes('href="#vuelo/'+c.lugar));
 assert(run('vinculosCronica('+c.lugar+')').includes('href="#cronica/'+k+'"'));
 checks.push('paginaCronica('+k+')')
}
console.log(cronica.length,'capítulos ·',new Set(cronica.flatMap(c=>c.fuentes)).size,'referencias de la crónica');
const routes=new Set(run('Object.keys(names)').concat('foto'));
const {historiasObras,historiasFachadas,vuelosArchivo}=run('({historiasObras,historiasFachadas,vuelosArchivo})');
assert(historiasObras.length>=56 && historiasFachadas.length>=10);
assert(new Set(historiasObras.map(h=>h.i)).size>=49);
for(const [list,where] of [[historiasObras,red],[historiasFachadas,pueblos]]){
 for(const h of list)assert(where[h.i] && h.titulo && h.texto && h.fuente && /^https?:/.test(h.url),h.titulo);
}
assert.equal(vuelosArchivo.length,lugares.length);
assert(new Set(vuelosArchivo.flat().map(x=>x[0])).size>=656);
counts.terreno=lugares.length;
checks.push('fondoAgua()');
for(let i=0;i<lugares.length;i++){
 assert(existsSync(join(root,'modelos',i+'.bin')));
 checks.push('terrenoPage('+i+')');
}
for(const [i,n] of [[14,954],[44,2077],[63,1219]]){
 const data=JSON.parse(read('pares/'+i+'.json'));
 assert.equal(data.pares.length,n);
 assert(data.pares.every(pair=>pair.length===4 && pair.every(v=>Number.isFinite(v) && v>=0 && v<data.n) && Math.abs(pair[1]-pair[3])<1.2));
 for(let j=0;j<2;j++)assert(existsSync(join(root,'pares',i+'-'+j+'.jpg')));
}
console.log('Relatos',historiasLocales.length+historiasObras.length+historiasFachadas.length,'· Fichas con imagen',fichasArchivo.filter(f=>f.local||f.imagen).length,'· Pueblos con foto',new Set(fichasArchivo.filter(f=>f.tipo==='foto' && (f.local||f.imagen) && f.i>=0 && f.i<63).map(f=>f.i)).size);
counts.nube=lugares.length;
const {capturasReales,alturasLaser,fasesLugar,decodificarNube,postura}=run('({capturasReales,alturasLaser,fasesLugar,decodificarNube,postura})');
assert.equal(Object.keys(capturasReales).length,lugares.length);
assert.throws(()=>decodificarNube(new ArrayBuffer(17)),/incompleto/);
const levantamiento=file=>readFileSync(join(root,'levantamientos',file));
let alturas=0;
lugares.forEach((l,i)=>{
 checks.push('nubePage('+i+')');
 const m=capturasReales[i];
 if(i<pueblos.length){
  const medidas=Object.values(alturasLaser[i]);
  assert(medidas.every(([a,b,n])=>a>0&&b>=a&&n>=7));
  alturas+=medidas.length
 }
 if(i===73){assert.equal(m.laser,capturasReales[63].laser);return}
 assert(m.laser>=m.laserWeb&&m.laserWeb>0);
 for(const id of m.foto?['laser','foto']:['laser']){
  const n=m[id+'Web'];
  const b=m.part==null?Buffer.concat([0,1,2].map(k=>levantamiento(i+'-'+id+'-'+k+'.bin'))):levantamiento('sector-'+m.part+'.bin').subarray(m.offset,m.offset+n*10);
  assert.equal(b.length,n*10,l.name);
  const points=decodificarNube(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),m.base);
  assert.equal(points.n,n);
  assert(points.xyz.every(Number.isFinite));
 }
 if(m.foto){
  assert.equal(fasesLugar[i].length,3);
  assert(fasesLugar[i].every(h=>h.titulo&&h.texto&&h.fecha&&h.fuente&&/^https?:/.test(h.url)));
  for(let k=0;k<4;k++)assert.equal(levantamiento(i+'-etapa-'+k+'.jpg').readUInt16BE(),0xffd8)
 }
});
assert.equal(alturas,18745);
const actor=readFileSync(join(root,'actor/caminante.glb'));
const rig=JSON.parse(actor.toString('utf8',20,20+actor.readUInt32LE(12)));
assert.equal(rig.skins[0].joints.length,24);
assert.deepEqual(rig.animations.map(a=>a.name).sort(),['Caminar','Reposo']);
for(let j=0;j<32;j++)assert(postura({phase:Math.PI*j/16,stride:j/31}).every(({p,q})=>p.concat(q).every(Number.isFinite)));
console.log('Nubes verificadas en',lugares.length,'destinos y',alturas,'alturas estimadas en las localidades.');
for(let check of checks){
 let text=run(check);
 assert(!text.includes('undefined')&&!text.includes('[object Object]')&&!text.includes('NaN'),check);
 for(const [,path] of text.matchAll(/href="#([^"]+)"/g)){
   let [r,n]=path.split('/');
   assert(routes.has(r),check+' '+path);
   if(n&&counts[r]&&path!=='atlas/obras')assert(Number.isInteger(+n)&&+n>=0&&+n<counts[r],path)
 }
}
console.log('Validadas',checks.length,'vistas y componentes,',pueblos.length,'pueblos,',red.length,'fichas de obras y',lugares.length,'destinos.');
// Rendimiento y fidelidad del terreno.
assert(run('(()=>{let model=generarRelieve({water:[],relief:[100,200].map((h,i)=>({attr:{cota_0201:h},p:[[-650,i*700],[650,i*700]]}))});return model.light.points.length===49*49 && model.light.points.at(-1)===model.points.at(-1) && model.light.points[49*24+24]===model.points[97*48+48]})()'));
for(const flight of [true,false]){
 const control=run("controlCalidad('auto',"+flight+")");
 assert.equal(control.choose(false),2);
 assert.equal(control.choose(true),flight?0:1);
 for(let j=0;j<230;j++)control.sample(16.66);
 assert.equal(control.choose(true),2);
 for(let j=0;j<60;j++)control.sample(50);
 assert.equal(control.choose(true),0);
 assert.equal(control.choose(false),2);
 assert.equal(run("controlCalidad('fine',"+flight+").choose(true)"),2);
 assert.equal(run("controlCalidad('fast',"+flight+").choose(true)"),0)
}
console.log("Verificados los controles de calidad y las mallas del relieve.");

// Muestreo de cada tramo en ambos sentidos, también en las proximidades de las esquinas.
const {leerEntorno,leerMalla,terrenoIGN,meshTown,hitos,trazarPaseo,paseos,inShape}=run('({leerEntorno,leerMalla,terrenoIGN,meshTown,hitos,trazarPaseo,paseos,inShape})');
let total=0,muestras=0;
for(const i of [14,44]){
 const block=key=>gunzipSync(readFileSync(join(root,key,i+'.bin')));
 const src=leerEntorno(JSON.parse(block('modelos'))),b=block('mallas');
 const bytes=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
 assert.throws(()=>leerMalla(src,bytes.slice(0,-12)));
 src.malla=leerMalla(src,bytes);
 const dem=terrenoIGN(src),objetos=hitos(src,meshTown(src)).filter(b=>b.collide!==false&&b.p.length);
 assert.equal(src.malla.roofs.size,i===14?258:189);
 assert.equal(src.malla.caras,i===14?49422:34114);
 assert.equal(paseos[i].length,5);
 for(let k=0;k<5;k++){
  const ida=trazarPaseo(i,k),vuelta=trazarPaseo(i,k,true);
  total+=ida.largo;
  const n=Math.ceil(ida.largo/.2);
  for(let j=0;j<=n;j++){
   const s=ida.largo*j/n;
   const {x,y,yaw}=ida.pose(s),p=vuelta.pose(vuelta.largo-s);
   assert(Math.hypot(p.x-x,p.y-y)<.00001);
   assert(Math.max(Math.abs(x),Math.abs(y))<202);
   assert(!objetos.some(b=>Math.abs(x-b.x)<b.r&&Math.abs(y-b.y)<b.r&&inShape(b.p,x,y)),ida.nombre);
   assert(!src.malla.trees.some(b=>(b.x-x)**2+(b.y-y)**2<.8**2),ida.nombre);
   assert(Number.isFinite(dem.height(x,y)+yaw));
   const av=ida.pose(s,true);
   assert(Number.isFinite(av.x+av.y+av.yaw+av.z+av.tilt));
   muestras++
  }
 }
}
console.log('Diez recorridos ·',Math.round(total),'metros ·',muestras,'posiciones verificadas.');

// Mandos analógicos, tiempos de respuesta, límites y colisiones.
const {mandoCircular,nuevaInercia,actualizarPaso,actualizarVuelo,orbitaLocal}=run('({mandoCircular,nuevaInercia,actualizarPaso,actualizarVuelo,orbitaLocal})');
assert.equal(Math.hypot(...mandoCircular(.07,.01)),0);
assert(Math.hypot(...mandoCircular(.45,.28))<.5);
assert(Math.abs(Math.hypot(...mandoCircular(2,2))-1)<1e-8);
const base=()=>({x:0,y:0,yaw:0,bank:0,z:90,climb:0});
function caminar(hz,diagonal,pared){
 const cam=base(),m=nuevaInercia(),esMuro=(_,y)=>pared&&y< -1.65;
 for(let f=0;f<3*hz;f++)actualizarPaso(m,cam,1/hz,1,+diagonal,0,1.48,esMuro);
 for(let f=0;f<hz;f++)actualizarPaso(m,cam,1/hz,0,0,0,1.48,esMuro);
 assert(m.postura<.002&&m.paso<.002);return cam
}
for(const hz of [15,30,60,120]){
 const normal=caminar(hz,false,false),diagonal=caminar(hz,true,false),lateral=caminar(hz,true,true);
 assert(normal.y< -4.25&&normal.y> -4.5);
 assert(Math.hypot(diagonal.x,diagonal.y)<-normal.y);
 assert(lateral.y>= -1.65&&lateral.y< -1.52&&lateral.x>2);
 const cam=base(),m=nuevaInercia();
 for(let j=0;j<hz;j++)actualizarVuelo(m,cam,1/hz,33,1,1,true);
 assert(cam.bank>.58&&cam.bank<.68&&cam.x>0&&cam.y<0&&cam.z>90);
 for(let j=0;j<2*hz;j++)actualizarVuelo(m,cam,1/hz,33,0,0,true);
 assert(Math.abs(cam.bank)<.001&&Math.abs(cam.climb)<.001);
 const pos=[cam.x,cam.y];actualizarVuelo(m,cam,1/hz,33,0,0,false);
 assert.equal(cam.x,pos[0]);assert.equal(cam.y,pos[1]);
 cam.z=559.99;actualizarVuelo(m,cam,.1,49,0,1,true);assert.equal(cam.z,560);
 cam.z=36.01;actualizarVuelo(m,cam,.1,49,0,-1,true);assert.equal(cam.z,36);
 for(const [x,y] of [[0,0],[4,72],[120,320],[790,-130],[850,823]]){
  const ring=orbitaLocal({...cam,x,y},m);
  assert(Math.hypot(m.ox+Math.sin(ring)*m.radio-x,m.oy+Math.cos(ring)*m.radio-y)<1e-6)
 }
}
console.log('Mandos, colisiones y vuelo verificados con pasos de simulación de 15, 30, 60 y 120 Hz.');

// Invariantes de movilidad, emplazamiento, fachadas e interpolación por época.
const {aparcar,escenaEpoca,contextoVisita,cabeCoche,conducir,perfilesCoche,camaraAerea,habitantes,rejillaAlzado,seguirCoche}=run('({aparcar,escenaEpoca,contextoVisita,cabeCoche,conducir,perfilesCoche,camaraAerea,habitantes,rejillaAlzado,seguirCoche})');
let aparcamientos=0;
for(let i=0;i<63;i++){
 const bytes=k=>gunzipSync(readFileSync(join(root,k,i+'.bin')));
 const src=leerEntorno(JSON.parse(bytes('modelos')));
 if(paseos[i]){
  const raw=bytes('mallas');
  src.malla=leerMalla(src,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  src.laminas=[{},{},{},{}];
  const muros=hitos(src,meshTown(src)).flatMap(b=>b.faces.filter(s=>s.lamina));
  assert.equal(muros.length,i===14?4:5);
  for(const muro of muros){
   const {piezas,nodos}=rejillaAlzado(muro);assert.equal(piezas.length,50);
   assert(nodos.every(({p,f})=>p.every(Number.isFinite)&&f[0]>=0&&f[0]<=960&&f[1]>=0&&f[1]<=640))
  }
  for(const n of [0,1]){
   const periodo=escenaEpoca(src,n);
   assert(!periodo.detail&&!periodo.laminas&&!periodo.malla&&!periodo.water.length);
   assert(periodo.polys.length<src.polys.length);
   if(n)assert(periodo.polys.length>50&&periodo.roads.length>2);
   else assert(!periodo.polys.length&&!periodo.roads.length);
   assert(periodo.bosque.length>30);
   const con=run('contextoVisita('+i+',false,"#visita/'+i+'/'+(n?'nucleo':'finca')+'/tractor")');
   assert.equal(con.epoca,n);assert.equal(con.vehiculo,n?'tractor':'')
  }
 }
 const cuerpos=hitos(src,meshTown(src)).filter(b=>b.collide!==false);
 const blocked=(x,y)=>cuerpos.some(b=>Math.abs(x-b.x)<b.r&&Math.abs(y-b.y)<b.r&&inShape(b.p,x,y))||!!src.malla?.trees.some(b=>(b.x-x)**2+(b.y-y)**2<.48**2);
 const punto=paseos[i]?trazarPaseo(i,1).pose(i===14?6:15):run('nearWay')(src.roads,0,0,true);
 const salida=aparcar(src,punto.x,punto.y,blocked,punto.yaw);
 assert(salida&&cabeCoche(salida,blocked),src.name);
 for(const tipo of Object.keys(perfilesCoche)){
  const m=nuevaInercia(),cam={...salida};
  for(let f=0;f<18;f++)conducir(cam,m,.06,1,0,false,perfilesCoche[tipo][1],blocked);
  const view=seguirCoche(cam,m,tipo,blocked,terrenoIGN(src).height,.02,false);
  assert(Number.isFinite(view.z+view.yaw));
  assert(Math.hypot(cam.x-salida.x,cam.y-salida.y)>.05,src.name+' '+tipo);
  aparcamientos++
 }
 if(paseos[i]){
  for(let hora=0;hora<3;hora++)for(let t=0;t<=100;t+=2){
   const lista=habitantes(i,hora,t,blocked);
   assert.equal(lista.length,8);
   assert(lista.every(p=>Number.isFinite(p.yaw+p.phase)&&!blocked(p.x,p.y)),src.name+' peatones '+hora+' '+t)
  }
  assert.equal(habitantes(i,3,0,blocked).length,0)
 }
}
for(const hz of [15,30,60,120]){
 const cam=base(),m=nuevaInercia(),libre=()=>false;
 for(let f=0;f<3*hz;f++)conducir(cam,m,1/hz,1,0,false,8,(_,y)=>y< -7);
 assert(m.choque&&m.coche===0&&cam.y> -4.89);
 for(let f=0;f<hz;f++)conducir(cam,m,1/hz,-1,.6,false,8,libre);
 assert(m.coche<0&&cam.yaw<0);
 for(let f=0;f<hz;f++)conducir(cam,m,1/hz,0,0,true,8,libre);
 assert.equal(m.coche,0);
 const aire={...base(),tilt:.5},vuelo=nuevaInercia();
 for(let f=0;f<3*hz;f++){
  actualizarVuelo(vuelo,aire,1/hz,33,1,.45,true);
  const v=camaraAerea(aire,vuelo,1/hz,(x,y)=>Math.sin(x*.45)*2,false);
  assert(v.yaw<=aire.yaw&&Math.abs(v.yaw-aire.yaw)<.15);
  assert(Math.hypot(v.x-aire.x,v.y-aire.y)>15&&v.nave.h<v.z+2)
 }
}
console.log(aparcamientos+' salidas con vehículo · 9 proyecciones · 4 escenas históricas · 3 franjas horarias.');

// El encuadre no altera la dirección de marcha ni la física. Los dos
// sentidos de órbita deben mantener la tangente y el ala interior baja.
const {mirar,actualizarVista,alinear,girarEnCirculo,paradaCasas,cronometroVisita}=run('({mirar,actualizarVista,alinear,girarEnCirculo,paradaCasas,cronometroVisita})');
for(const hz of [15,30,60,120]){
 const dt=1/hz, libre=()=>false;
 for(const tipo of Object.keys(perfilesCoche)){
  const a=base(),b=base(),m=nuevaInercia(),ref=nuevaInercia();
  for(let f=0;f<hz;f++){
   mirar(m,1.52*dt,.12*dt);
   actualizarVista(m,dt,true,true,false);
   conducir(a,m,dt,1,.3,false,4,libre);conducir(b,ref,dt,1,.3,false,4,libre);
   const v=seguirCoche(a,m,tipo,libre,()=>0,dt,false);
   assert(v.auto&&Number.isFinite(v.z));assert.equal(v.auto.yaw,b.yaw);
   assert.equal(a.x,b.x);assert.equal(a.y,b.y)
  }
  assert(m.mirada>1.3);
  const dentro=seguirCoche(a,m,tipo,libre,()=>0,dt,true);
  assert(!dentro.auto&&dentro.yaw-a.yaw>1.3);
  alinear(m);
  for(let f=0;f<3*hz;f++)actualizarVista(m,dt,false,true,false);
  assert(Math.abs(m.mirada)<.002)
 }
 for(const x of [-80,80]){
  const m=nuevaInercia(),c={...base(),x,tilt:.4};
  orbitaLocal(c,m,33);
  for(let f=0;f<hz*10;f++){
   assert(girarEnCirculo(c,m,dt,33,0));
   assert(Math.abs(Math.hypot(c.x-m.ox,c.y-m.oy)-m.radio)<.001)
  }
  assert(c.bank*x<0&&Math.abs(c.bank)>.49);
  const v=camaraAerea(c,m,dt,()=>0,false);
  assert(v.nave&&v.bank===c.bank);
  mirar(m,1,.2);actualizarVista(m,.2,true,true,false);
  const perfil=camaraAerea(c,m,dt,()=>0,false);
  assert(Math.abs(perfil.yaw-c.yaw)>.77&&perfil.nave.yaw===c.yaw)
 }
 const detener=base();actualizarVuelo(nuevaInercia(),detener,.2,33,-1,0,false);
 assert(detener.bank<-.25&&detener.y===0);
 const m=nuevaInercia(),p=base();
 for(let f=0;f<hz;f++)actualizarPaso(m,p,dt,-1,0,0,1.48,libre,true);
 assert(p.y>1&&Math.abs(m.rumbo)>3);
 const medir=cronometroVisita(999);
 medir(0,false);medir(190,true);
 let r;
 for(let j=0;j<hz;j++)r=medir(1000/hz,true);
 assert(Math.abs(r.fps-hz)<.00001&&r.frames===hz)
}
const orig=leerEntorno(JSON.parse(gunzipSync(readFileSync(join(root,'modelos/44.bin')))));
const viejo={...escenaEpoca(orig,1),hilera:{naturalWidth:1920,naturalHeight:1280}};
const bloque=hitos(viejo,meshTown(viejo));
const fotosFila=bloque.filter(b=>b.casa);
assert.equal(fotosFila.length,12);assert.equal(new Set(fotosFila.map(b=>b.casa)).size,6);
for(const b of fotosFila){
 const fac=b.faces.find(l=>l.lamina),{nodos}=rejillaAlzado(fac);
 assert(nodos.every(({p,f})=>p.every(Number.isFinite)&&f[0]>=0&&f[0]<=1920&&f[1]>=0&&f[1]<=1280));
 const {x,y}=paradaCasas(b.casa-1);
 assert(!bloque.some(k=>k.collide!==false&&inShape(k.p,x,y)))
}
assert(fichasArchivo[177].local.endsWith('vegaviana-19.jpg'));
assert(fichasArchivo[178].local.endsWith('vegaviana-13.jpg'));
console.log('Seis casas, 12 paños, giro de cámara, vuelta completa y contador de fotogramas verificados.');

