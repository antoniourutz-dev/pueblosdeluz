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
const checks=['home()','historia()','agua()','colonos()','familias()','catalog()','archivo()','sourcesPage()','infraestructura()'];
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
