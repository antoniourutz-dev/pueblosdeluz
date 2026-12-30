import { readFileSync,existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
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
assert(historiasLocales.length>=121&&fichasArchivo.length>=165);
for(const h of historiasLocales)assert(lugares[h.i]&&h.titulo&&h.texto&&h.fuente&&/^https?:/.test(h.url));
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
const routes=new Set(run('Object.keys(names)').concat('foto'));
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
