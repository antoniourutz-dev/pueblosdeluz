// Comprobar los activos 3D y el renderizado por CPU en memoria con las bibliotecas locales.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {avion,figuraLigera,viajero} from '../dist/figuras.mjs';
const a=avion();
assert.equal(a.children.length,2);
let tris=0;
for(const piece of a.children){
 const geo=piece.geometry;
 assert(geo.index.array.every(i=>i<geo.attributes.position.count));
 assert(geo.attributes.position.array.every(Number.isFinite));
 assert(geo.attributes.normal.array.every(Number.isFinite));
 tris+=geo.index.count/3
}
a.animar(.6);
assert.equal(a.getObjectByName('Hélice').rotation.z,.6);
const actor=new URL('../dist/actor/caminante.glb',import.meta.url);
const body=readFileSync(actor);
const previous=globalThis.fetch;
globalThis.fetch=async arg=>{
 assert.equal(arg.url,actor.href);
 return new Response(body,{status:200,headers:{'Content-Length':String(body.length)}})
};
globalThis.ProgressEvent??=class{constructor(type,props){Object.assign(this,props)}};
let pixels;
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 return {getContext:()=>({
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData:buf=>{pixels=buf}
 })}
}};
const ctx={drawImage(tile,x,y,w,h){
 assert([x,y,w,h].every(Number.isFinite));assert(w>0&&h>0);
 assert.equal(pixels.width,tile.width);
 assert.equal(pixels.height,tile.height)
}};
for(const flight of [false,true]){
 const paint=await figuraLigera(flight);
 const outputs=new Set();
 for(const quality of [0,1,2])for(let f=0;f<6;f++){
  const cam={quality,tilt:flight?.73:.21,bank:flight?(f-2)*.19:0,climb:f*.025,rotor:f*.57,yaw:0,
   avatar:{phase:f*1.04,stride:f===0?0:1,yaw:0,x:0,y:-4,lean:0,tiempo:f*.1}};
  paint(ctx,1172,592,cam,[0,1.35,4.41],550);
  let count=0,x=0;
  for(let i=3;i<pixels.data.length;i+=4){
   if(pixels.data[i]){count++;x+=i*pixels.data[i-1]}
  }
  assert(count>pixels.width*pixels.height*.024);
  assert(count<pixels.width*pixels.height*.7);
  outputs.add(x)
 }
 assert.equal(outputs.size,18)
}
const modelo=await viajero();
let pasos=0,desliz=0;
for(const ciclo of [1.16,1.37,1.58]){
 const anterior={};
 for(let j=0;j<=120;j++){
  const t=j/120;
  modelo.updatePose({x:0,y:t*ciclo,yaw:Math.PI,stride:1,phase:2*Math.PI*t,ciclo,tiempo:t},0);
  modelo.updateMatrixWorld(true);
  for(const [lado,fase] of [['Left',t],['Right',(t+.5)%1]]){
   const pie=modelo.getObjectByName(lado+'Foot'),altura=pie.matrixWorld.elements[13],z=pie.matrixWorld.elements[14];
   assert(altura>.083&&altura<.37&&Number.isFinite(z));
   if(fase>.13&&fase<.35)desliz=Math.max(desliz,Math.abs(z-anterior[lado]));
   anterior[lado]=z
  }
  pasos++
 }
}
assert(desliz<.001);
modelo.liberar();
for(const tipo of ['tractor','camioneta','turismo']){
 const dibujar=await figuraLigera(false,tipo);
 const muestras=new Set();
 for(const calidad of [0,1,2])for(const angulo of [0,.28,-.45]){
  const cam={quality:calidad,tilt:.245,yaw:0,auto:{tipo,yaw:angulo,giro:angulo*4,volante:angulo,pitch:.02,roll:.03}};
  dibujar(ctx,1172,592,cam,[0,1.3,8.5],550);
  let forma=0;
  for(let j=3;j<pixels.data.length;j+=4)if(pixels.data[j])forma+=j;
  assert(forma>0);
  muestras.add(forma)
 }
 assert.equal(muestras.size,9)
}
console.log(pasos+' poses medidas · desplazamiento máximo en pleno apoyo '+(desliz*1000).toFixed(3)+' mm · 27 imágenes de vehículos');
globalThis.fetch=previous;
console.log('Avioneta de '+tris+' triángulos · 36 fotogramas de prueba con profundidad e iluminación local.');
