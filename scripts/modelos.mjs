import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {strict as assert} from 'node:assert';
import vm from 'node:vm';
import {exportar,construir,dispose} from '../dist/ciudad.mjs';
const read=p=>fs.readFileSync(new URL('../dist/'+p,import.meta.url));
const c=vm.createContext({console,TextDecoder,Float32Array});
for(let f of ['pueblos','red','motor','parcelas','relieve'])vm.runInContext(read(f+'.js').toString(),c);
const {leerEntorno,meshTown,hitos,terrenoIGN,lugares}=vm.runInContext('({leerEntorno,meshTown,hitos,terrenoIGN,lugares})',c);
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}};
let n=0,total=0;
for(let i=0;i<lugares.length;i++){
 const src=leerEntorno(JSON.parse(gunzipSync(read('modelos/'+i+'.bin'))));
 assert.equal(src.name,lugares[i].name);assert.equal(src.lat,lugares[i].lat);assert.equal(src.lon,lugares[i].lon);
 const town=meshTown(src);if(i<63){assert(town.length>0);n+=town.length}
 assert(src.laser&&src.laser.every(z=>z>0&&z<1200));
 assert(src.tiles>0);
 const list=hitos(src,town),ground=terrenoIGN(src);
 assert(Number.isFinite(ground.height(0,0)));
 if([14,44,63].includes(i)){
  const model=construir(src,list,ground);assert(model.children.find(a=>a.name==='Monumento'));
  model.traverse(o=>{if(o.geometry)for(let a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name)});
  dispose(model)
 }
 const bytes=Buffer.from(await exportar(src,list,ground));
 assert.equal(bytes.toString('utf8',0,4),'glTF');assert.equal(bytes.readUInt32LE(4),2);assert.equal(bytes.readUInt32LE(8),bytes.length);
 const root=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert(root.meshes.length>=1&&root.nodes[0].name===src.name);
 assert(root.nodes.some(m=>m.name==='Terreno'&&m.mesh!=null));
 if(process.argv[2])fs.writeFileSync(process.argv[2]+'/'+i+'.glb',bytes);
 total+=bytes.length
}
console.log(lugares.length+' GLB comprobados, '+n+' volúmenes base en los 63 pueblos y '+Math.round(total/1e6)+' MB exportados.');
