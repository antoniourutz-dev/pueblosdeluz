import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {strict as assert} from 'node:assert';
import vm from 'node:vm';
import {exportar,construir,dispose,nivelesSuelo} from '../dist/ciudad.mjs';
const read=p=>fs.readFileSync(new URL('../dist/'+p,import.meta.url));
const c=vm.createContext({console,TextDecoder,Float32Array});
for(let f of ['pueblos','red','mediciones','alturas','motor','tejido','parcelas','relieve','alzados'])vm.runInContext(read(f+'.js').toString(),c);
const {clavesPlaza,fichaAlzado,archivosAlzado,rejillaAlzado,leerMalla,leerEntorno,meshTown,hitos,terrenoIGN,lugares}=vm.runInContext('({clavesPlaza,fichaAlzado,archivosAlzado,rejillaAlzado,leerMalla,leerEntorno,meshTown,hitos,terrenoIGN,lugares})',c);
globalThis.rejillaAlzado=rejillaAlzado;
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}};
let n=0,total=0,alturas=0,visibles=0;
const ids=process.argv.includes('--plazas')?[14,44]:lugares.map((d,i)=>i);
for(let i of ids){
 const src=leerEntorno(JSON.parse(gunzipSync(read('modelos/'+i+'.bin'))));
 assert.equal(src.name,lugares[i].name);assert.equal(src.lat,lugares[i].lat);assert.equal(src.lon,lugares[i].lon);
 const piloto=i===14||i===44;
 if(piloto){
  src.laminas=[];
  for(const j of clavesPlaza(i))src.laminas[j]=fichaAlzado(j,read('fachadas/'+archivosAlzado[j]));
  const b=gunzipSync(read('mallas/'+i+'.bin'));
  src.malla=leerMalla(src,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
  assert.equal(src.malla.roofs.size,i===14?258:189)
 }
 const town=meshTown(src);if(i<63){assert(town.length>0);n+=town.length}
 assert(src.laser&&src.laser.every(z=>z>0&&z<1200));
 assert(src.tiles>0);
 const list=hitos(src,town),ground=terrenoIGN(src);
 assert(Number.isFinite(ground.height(0,0)));
 if(i<63){alturas+=town.filter(b=>b.medida).length;visibles+=list.filter(b=>b.medida).length}
 if([14,44,63].includes(i)){
  const model=construir(src,list,ground);assert(model.children.find(a=>a.name==='Monumento'));
  model.traverse(o=>{if(o.geometry)for(let a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name)});
  if(piloto){
   const geo=model.getObjectByName('Suelo PNOA').geometry;
   const niveles=nivelesSuelo(geo,src.malla.n);
   assert.deepEqual(niveles.map(a=>a.count/3),[8192,32768,294912]);
   for(const a of niveles)assert(a.array.every(j=>j<geo.attributes.position.count));
   assert(geo.attributes.normal.array.every((v,k)=>k%3!==1||v>0));
   const techos=model.getObjectByName('Tejados PNOA').geometry;
   assert(techos.attributes.uv.array.every(v=>v>=0&&v<=1));
   assert.equal(techos.index.count,3*src.malla.caras)
  }
  dispose(model)
 }
 const bytes=Buffer.from(await exportar(src,list,ground,piloto?read('img/pnoa'+i+'.jpg'):undefined));
 assert.equal(bytes.toString('utf8',0,4),'glTF');assert.equal(bytes.readUInt32LE(4),2);assert.equal(bytes.readUInt32LE(8),bytes.length);
 const root=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert(root.meshes.length>=1&&root.nodes[0].name===src.name);
 assert(root.nodes.some(m=>m.name==='Terreno'&&m.mesh!=null));
 if(piloto){
  assert(root.nodes[0].extras.cubiertasReconstruidas===src.malla.roofs.size);
  assert(root.nodes[0].extras.triangulosCubierta===src.malla.caras);
  assert.equal(root.images.length,i===14?2:4);
  for(const [k,img] of root.images.entries()){
   if(!k)continue;
   const source=src.laminas.find(a=>a?.nombre===img.name);
   assert(source&&img.extras.fuente===source.fuente&&img.extras.licencia===source.licencia);
   const v=root.bufferViews[img.bufferView],o=28+bytes.readUInt32LE(12)+v.byteOffset;
   assert(bytes.subarray(o,o+v.byteLength).equals(source.bytes));
   assert(root.materials.some(m=>m.pbrMetallicRoughness.baseColorTexture?.index===k))
  }
  assert.equal(root.images[0].mimeType,'image/jpeg');
  assert.equal(root.materials.filter(m=>m.pbrMetallicRoughness.baseColorTexture?.index===0).length,2);
  const image=root.bufferViews[root.images[0].bufferView],offset=28+bytes.readUInt32LE(12)+image.byteOffset;
  assert(bytes.subarray(offset,offset+image.byteLength).equals(read('img/pnoa'+i+'.jpg')));
  console.log(src.name,root.nodes[0].extras.cubiertasReconstruidas,src.malla.caras,bytes.length)
 }
 if(i===63){
  assert.equal(root.nodes.filter(m=>m.name?.includes('Compuerta ')).length,7);
  for(const item of ['Aliviadero','Central este','Central oeste','Coronación','Pasarela'])assert(root.nodes.some(m=>m.name==='Monumento · '+item));
 }
 if(process.argv[2]&&process.argv[2]!=='--plazas')fs.writeFileSync(process.argv[2]+'/'+i+'.glb',bytes);
 total+=bytes.length
}
console.log('Alturas estimadas en la malla base y tras añadir monumentos',alturas,visibles);
console.log(ids.length+' GLB comprobados, '+n+' volúmenes base de pueblos y '+Math.round(total/1e6)+' MB exportados.');
