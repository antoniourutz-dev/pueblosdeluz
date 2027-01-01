// Comprobar los activos 3D y el renderizado por CPU en memoria con las bibliotecas locales.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {avion,figuraLigera} from '../dist/figuras.mjs';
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
globalThis.fetch=previous;
console.log('Avioneta de '+tris+' triángulos · 36 fotogramas de prueba con profundidad e iluminación local.');
