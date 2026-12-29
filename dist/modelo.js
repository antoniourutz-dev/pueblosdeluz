const modelos={
0:['cruz','Dos ejes y una plaza porticada','La plaza de España organiza el cruce de las dos vías principales. El pórtico enlaza el centro religioso con los comercios.'],
1:['cuadro','El cruce de Guadiana','Dos calles principales coinciden en el centro. La iglesia de la Soledad se levanta junto a la plaza Mayor.'],
3:['penta','El perímetro de cinco lados','Las fachadas continuas de dos plantas delimitan un recinto pentagonal. La iglesia de 1962 se sitúa fuera de ese primer contorno.'],
4:['doble','Una casa, dos entradas','La puerta doméstica y el acceso de carros se abren a calles distintas. La maqueta muestra el espacio de trabajo entre la casa y el portón.'],
5:['mixto','Dos geometrías','La parte norte se organiza en cuadrícula. La plaza sirve de transición hacia las calles radiales.'],
6:['este','El paseo y las pequeñas plazas','Un eje de jardines reúne los edificios públicos. Las casas se agrupan alrededor de plazuelas para los carros.'],
7:['lineal','El frente de la carretera','Las hileras siguen la antigua N‑V. Dos vías transversales entran al pueblo. Las entradas a las casas se retranquean respecto a la calle.'],
8:['mixto','El abanico y la cuadrícula','La combinación de calles en ángulo recto y un tramo radial distingue el trazado. La orientación del abanico es ilustrativa.'],
9:['curva','El giro al suroeste','En Alvarado la cuadrícula se curva en un extremo. La maqueta representa ese cambio de dirección.'],
10:['dos','Las primeras manzanas','La plaza, iglesia y ayuntamiento ordenan las dos grandes manzanas iniciales. La construcción posterior prolongó las hileras.'],
14:['elipse','La plaza elíptica','El ayuntamiento y la iglesia circular de ladrillo se miran desde lados opuestos de la plaza porticada. Las calles se curvan para rodear la plaza y los carros entran por detrás de las casas.'],
15:['cruz','Dos vías hacia la plaza','La plaza se sitúa en la intersección de las dos calles principales. Las atribuciones del proyecto difieren entre catálogos.'],
16:['parque','La plaza arbolada','Las calles forman manzanas regulares y la vía principal conduce hacia la plaza.'],
17:['portico','La plaza de los servicios','Los soportales vinculan los edificios de uso común. La escena representa el centro cívico.'],
18:['torre','Una torre separada','Los arcos entre el campanario y la iglesia de Guadalupe dejan pasar la vista. Se representa únicamente el conjunto religioso y su entorno inmediato.'],
21:['fuente','El centro de la plaza','La fuente de granito ocupa el centro y los edificios públicos y soportales se disponen a su alrededor.'],
27:['corrales','Los corrales de Vivares','Este corte de manzana muestra la proporción entre una casa, el patio y sus dependencias agrícolas.'],
30:['jardin','Casas con jardín','Se alternan casas de una y dos alturas con un jardín delantero. El modelo representa un tramo de calle.'],
37:['loma','Una iglesia en alto','El pueblo se proyectó con 36 viviendas. Una escalinata salva el desnivel hasta la iglesia, fuera del recinto residencial.'],
40:['cinco','Cinco plazas de barrio','En La Bazana las viviendas se reúnen alrededor de cinco espacios comunes. Las calles de servicio alcanzan los patios traseros.'],
41:['arco','El acceso porticado','El arco de entrada sirve de umbral entre el campo y las calles de la población. Se muestra un estudio del acceso.'],
42:['te','El ayuntamiento en T','El pórtico y el cuerpo transversal del edificio consistorial articulan el espacio de la plaza.'],
44:['encinas','Cuatro manzanas de encinas','En Vegaviana el arbolado se conserva entre las viviendas. La circulación agrícola discurre por fuera y el acceso peatonal por el interior.'],
45:['triangulo','Una planta triangular','Los bordes del conjunto convergen. Se refleja la forma del perímetro y se simplifica la distribución interior.'],
53:['semi','Un pueblo en semicírculo','Las manzanas tienen dos frentes. El proyecto reservaba las pendientes acusadas para zonas verdes.']
};
function modelPage(i){let d=pueblos[i],m=modelos[i];return wrap(`<div class="sectionhead compact"><h1>Pueblos en 3D</h1>${btn('pueblo/'+i,'Ficha del pueblo','book','bare')}</div>
<div class="toolbar"><select id="where" aria-label="Cambiar pueblo">${options(i)}</select><select id="mode" aria-label="Modelo mostrado">${m?'<option value="study">Maqueta interpretativa</option>':''}<option value="actual">Edificios actuales · en línea</option></select>${btn('visita/'+i,'A pie','people','solid')}${btn('vuelo/'+i,'Avioneta','cube')}${btn('vuelos/'+i,'Ortofotos','layers')}</div>
<div class="scenegrid"><div class="scene"><canvas id="model" tabindex="0" aria-label="Modelo tridimensional de ${d.name}. Flechas para girar o inclinar, más y menos para acercar o alejar."></canvas><div class="zoom"><button id="zi" aria-label="Acercar">+</button><button id="zo" aria-label="Alejar">−</button><button id="resetMap" aria-label="Restaurar vista">${ic('cube')}</button></div><div class="views"><button id="girar">Girar</button><button id="planta">Planta</button><button id="move">Desplazar</button></div><span class="credit" id="datacredit" hidden>PNOA © IGN · CC BY 4.0 scne.es</span><div id="modelstatus" role="status"></div></div><aside><div id="notes"></div><small>Arrastra para girar e inclinar. Usa los botones para cambiar la escala o pasar a vista en planta.</small></aside></div>
${sect('Referencias de '+d.name,`<p>${d.arquitectura}</p>${refs(i==14?'plano docomomo':i==53||i==45?'norba':'',d.fuentes)}`)}
${sect('Maquetas disponibles',`<p>${Object.keys(modelos).length} estudios de conjuntos, plazas y manzanas. Las proporciones y el número de casas se han simplificado para explicar un rasgo de cada lugar. No representan un levantamiento exacto del año de entrega.</p><div class="actions">${Object.keys(modelos).map(k=>btn('3d/'+k,pueblos[k].name)).join('')}</div>`)}`)}
function estudio(tipo){
 const polys=[],base=[],roads=[],tau=Math.PI*2;
 function flat(points,c){base.push({p:points,c})}
 const ring=(x,y,r,s=r,num=32)=>Array.from({length:num},(_,i)=>[x+r*Math.cos(i*tau/num),y+s*Math.sin(i*tau/num)]);
 const rect=(x,y,w,h,t=0)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[x+u*Math.cos(t)-v*Math.sin(t),y+u*Math.sin(t)+v*Math.cos(t)]);
 function b(x,y,w,d,h,c='#bd6942',a=0,roof=true,z=0){polys.push({p:rect(x,y,w,d,a),h,c,roof,z})}
 const colors=['#bb5637','#d27f4a','#c5623a','#d99863','#ba6445'];
 let seed=13;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function arbol(x,y,r=1.6){polys.push({p:ring(x,y,r,r,8),h:r*(1.55+rand()),z:.9,c:rand()>.42?'#61784b':'#819052',tree:true})}
 function fuente(x,y){polys.push({p:ring(x,y,3,3,14),h:.7,c:'#4e9e9a',z:0});b(x,y,.5,.5,2,'#eeedd5',0,false)}
 function house(x,y,t=0,h=3.35,patio=true){let co=Math.cos(t),si=Math.sin(t);if(patio){flat(rect(x-si*5,y+co*5,6.42,15,t),'#dbbd8c');b(x-si*10,y+co*10,5.9,3,2.4,'#a5755b',t);b(x+co*3.1-si*6,y+si*3.1+co*6,.33,9,1.9,'#f1e4c3',t,false)}
 b(x,y,6.35,5,h,colors[Math.floor(rand()*5)],t)}
 function row(x,y,n,t=0,h=3.35,patio=true){for(let j=0;j<n;j++){let v=(j-(n-1)/2)*6.7;house(x+Math.cos(t)*v,y+Math.sin(t)*v,t,h,patio)}}
 function templo(x,y,t=0,solo=false,z=0){b(x,y,10,16,7.8,'#b9653e',t,true,z);if(!solo)b(x+5,y+4,3.8,3.8,16,'#b65633',0,true,z)}
 function ayto(x,y,w=20){b(x,y,w,7,6.5,'#c46942');portico(x,y+5,w)}
 function portico(x,y,w=20){for(let j=-w/2;j<=w/2+.1;j+=w/6)b(x+j,y,1,1,3.6,'#f4dfb9',0,false);b(x,y,w+1,3,.6,'#ce8652',0,false,3.5)}
 function plaza(x=0,y=0,w=35,h=25){flat(rect(x,y,w,h),'#f8eaca');for(let s of [-1,1])for(let t of [-1,1])arbol(x+s*(w/2-4),y+t*(h/2-4))}
 function block(x,y,n=6){row(x,y-14,n);row(x,y+14,n,Math.PI)}
 function poly(n,r,off=0){let a=ring(0,0,r,r,n).map(([x,y])=>[x*Math.cos(off)-y*Math.sin(off),x*Math.sin(off)+y*Math.cos(off)]);flat(a,'#f1dfba');a.forEach(([x,y],j)=>{let [u,v]=a[(j+1)%n];row((x+u)/2,(y+v)/2,Math.floor(Math.hypot(u-x,v-y)/6.7)-1,Math.atan2(v-y,u-x),tipo==='penta'?5.9:3.3,false)})}
 flat(rect(0,0,151,121),'#cad092');
 for(let s of [-1,1])for(let j=0;j<20;j++){flat(rect(0,s*(57+j*.16),145,.08),'#a7af68');arbol(s*(67+rand()*5),rand()*105-52,rand()+1.1)}
 flat(rect(0,0,126,104),'#e9d5a9');
 if(tipo==='elipse'||tipo==='semi'){
  let semi=tipo==='semi';flat(ring(0,0,36,22),'#aaaf68');flat(ring(0,0,31,18),'#f6e5c4');
  for(let j=0;j<40;j++){if(j%10===0||semi&&j<20)continue;let a=j*tau/40;
  for(let r of [0,1]){let x=(42+14*r)*Math.cos(a),y=(28+15*r)*Math.sin(a);house(x,y,Math.atan2((28+15*r)*Math.cos(a),-(42+14*r)*Math.sin(a)),3.3,false)}
  if(j%2)arbol(Math.cos(a)*32,Math.sin(a)*19)}
  if(semi){templo(-23,0);ayto(22,-2,13);fuente(0,0)}else{
   polys.push({p:ring(-23,0,6,6,24),h:8,z:0,c:'#b56443',wall:'#ab5835'});
   b(-21,7,2.4,2.4,15,'#96654b',0,false);ayto(23,-2,12);
   for(let j=0;j<=32;j++){
    let t=j*Math.PI/32;let x=Math.cos(t)*26,y=Math.sin(t)*14;
    b(x,y,.62,.62,3,'#fef5da',0,false);b(x,y,3.3,2.5,.4,'#c97c50',Math.atan2(14*Math.cos(t),-26*Math.sin(t)),false,3)
   }
   for(let j=-2;j<=2;j++){flat(rect(0,j*2.7,30,.33),'#dfc393')}
   flat(ring(0,0,14,10),'#c3c78c');
   for(let j=0;j<14;j++){let t=j*tau/14;arbol(12*Math.cos(t),9*Math.sin(t),1+rand())}
  }if(semi)for(let j=0;j<22;j++)arbol(rand()*86-43,rand()*25+18);
 }else if(tipo==='penta'||tipo==='triangulo'){poly(tipo==='penta'?5:3,45,-Math.PI/2);row(0,12,5,0,tipo==='penta'?6:3,false);row(0,-14,4,0,4,false);if(tipo==='penta')templo(49,4);else templo(-10,1);fuente(0,0)
 }else if(tipo==='cinco'||tipo==='encinas'){
 for(let [x,y] of (tipo==='cinco'?[[-40,-22],[0,-22],[40,-22],[-20,24],[20,24]]:[[-28,-24],[28,-24],[-28,24],[28,24]])){
  let n=tipo==='cinco'?4:6;plaza(x,y,n*6.8,22);
  for(let s of [-1,1]){row(x,y+s*14,n,0,3.7,false);row(x+s*n*3.5,y,3,Math.PI/2,3.7,false)}
  if(tipo==='encinas'){flat(rect(x,y,37,19),'#b2bc78');for(let j=0;j<10;j++)arbol(x+rand()*34-17,y+rand()*18-9,1.5+rand()*1.7)}}
 }else if(tipo==='mixto'||tipo==='curva'){
  for(let s of [-1,1])block(27*s,-27,7);
  for(let j=-3;j<=3;j++){let a=tipo==='mixto'?j*.42:j<0?j*.22:0;row(tipo==='mixto'?Math.sin(a)*37:j*16,12+Math.cos(a)*25,4,Math.PI/2-a,3.4,false)}
  plaza();templo(-13,4);ayto(11,-1,13)
 }else if(tipo==='loma'){
 for(let y of [-26,0,26])row(-20,y,12);for(let j=0;j<12;j++)b(24+j,0,1,7,.6*(j+1),'#d0b48d',0,false);
 b(46,0,21,30,7,'#aeb672',0,false);templo(46,0,0,false,7)
 }else if(tipo==='lineal'||tipo==='este'||tipo==='doble'||tipo==='corrales'||tipo==='jardin'){
 for(let x of [-40,0,40])for(let s of [-1,1]){if(tipo==='este'&&x===-40)continue;
 if(tipo==='jardin'){for(let j=-2;j<3;j++){house(x+j*7.7,s*22,s<0?Math.PI:0,j%2?6.6:3.5);arbol(x+j*7.7,s*14)}}else block(x,s*28,5)}
 if(tipo==='este'){flat(rect(0,0,115,13),'#9ca965');for(let x=-44;x<52;x+=8)arbol(x,0);templo(-40,19);ayto(-40,-20);fuente(0,0)}
 if(tipo==='lineal'){flat(rect(0,46,124,10),'#a39682');for(let x of [-40,0,40])portico(x,38,32)}
 }else{
 let is2=tipo==='dos',isp=tipo==='parque';for(let s of [-1,1]){if(is2)block(39*s,0,5);else{for(let y of [-25,25])block(40*s,y,5);row(0,42,5,Math.PI);row(0,-42,5)}}
 plaza(0,0,40,36);
 if(tipo==='torre'){templo(-14,-4,0,true);b(15,-3,5,5,18,'#b29975');portico(2,-4,21)}
 else{templo(-14,-5);ayto(10,-10,16);if(tipo==='te')b(10,-18,6,14,6,'#d58a57');
 if(['cruz','portico','fuente','arco'].includes(tipo))portico(1,16,35);fuente(1,3)}
 if(tipo==='arco'){for(let x of [-4,4])b(x,24,2,2,6,'#edc28a');b(0,24,11,3,1.2,'#ab5836',0,true,6)}
 if(isp)for(let j=0;j<14;j++)arbol(rand()*28-14,rand()*10+6);
 if(tipo==='cuadro')for(let j=0;j<8;j++)arbol(j*5-17,12);
 }
 return {base,polys,roads,r:155}
}
// Lectura de geometrías MVT de OpenMapTiles. Edificios, usos del suelo, vías y agua.
function decodeTile(bytes,tx,ty,scale,radius=670,names=null){
 function fields(bytes){let at=0;
  function num(){let n=0,f=1,b;do{if(at>=bytes.length||f>2**63)throw Error('MVT');b=bytes[at++];n+=(b&127)*f;f*=128}while(b&128);return n}
  function next(){let u=num(),k=u>>3,w=u&7;if(w===0)return [k,num()];let end=(w===2?num():w===5?4:w===1?8:NaN)+at;if(!(end<=bytes.length))throw Error('MVT');let v=bytes.subarray(at,end);at=end;return [k,v,w]}
  return {num,all:()=>{let a=[];while(at<bytes.length)a.push(next());return a},nums:()=>{let a=[];while(at<bytes.length)a.push(num());return a}}
 }
 let dec=new TextDecoder(),polys=[],roads=[],water=[],land=[],relief=[];
 for(let [k,layer] of fields(bytes).all()){if(k!==3)continue;
 let L=fields(layer).all(),one=(ls,k)=>ls.find(t=>t[0]===k)?.[1],name=dec.decode(one(L,1));const raw=name;
 if(/^btn06(05l|22l|23l|26l)/.test(name))name='transportation';
 if(/^btn03\d+s_/.test(name)&&!name.includes('isla'))name='water';
 if(/^btn03\d+l_|^btn0552l|^btn0549l/.test(name))name='waterway';
 if(name==='btn0561s_zon_ver')name='landuse';
 if(name==='btn0201l_cur_niv')name='contour';
 if(/^btn05(07s_edific|13s_ins_ind|16s_edi_rel|19s_molino)/.test(name))name='building';
 if(!['building','transportation','water','waterway','landuse','landcover','contour'].includes(name))continue;
 let ext=one(L,5)||4096,keys=L.filter(v=>v[0]===3).map(v=>dec.decode(v[1])),vals=L.filter(v=>v[0]===4).map(v=>{let [a,b]=fields(v[1]).all()[0]||[];if(a===1)return dec.decode(b);if(a===2||a===3){let dv=new DataView(b.buffer,b.byteOffset,b.byteLength);return a===2?dv.getFloat32(0,true):dv.getFloat64(0,true)}return b});
 for(let [id,feature] of L){if(id!==2)continue;let F=fields(feature).all(),tags=fields(one(F,2)||[]).nums(),attr={};for(let k=0;k<tags.length;k+=2)attr[keys[tags[k]]]=vals[tags[k+1]];
 
 let geo=fields(one(F,4)||[]).nums(),x=0,y=0,p=[],zz=v=>(v>>>1)^-(v&1);
 function push(){if(p.length>1&&(p.some(([u,v])=>Math.abs(u)<radius&&Math.abs(v)<radius)||name==='water'||name==='waterway')){
 if(name==='building'&&p.length>=3){let h=Math.max(2,Math.min(80,+attr.render_height||+attr.height||4));polys.push({p,h:raw.includes('edi_rel')?9:attr.n_plantas?Math.max(3,Math.min(18,+attr.n_plantas*3.15)):raw.includes('ins_ind')?5.8:h,z:0,title:attr.nombre,kind:raw,c:h>7?'#b56850':'#d18b62'})}
 else if(name==='transportation'){p.kind=attr.class||raw;p.title=attr.nombre?[attr.tipin_0622,attr.nombre].filter(Boolean).join(' '):'';roads.push(p)}
 else if(name==='water'||name==='waterway')water.push({p,line:name==='waterway',kind:attr.class||raw,title:attr.nombre,sub:attr.tipo_0305,buried:/SUBTERR/.test(attr.situa_0305)})
 else if(name==='contour')relief.push({p,attr});
 else if(name==='landcover'||name==='landuse')land.push({p,kind:attr.class||raw})}p=[]}
 for(let j=0;j<geo.length;){let cmd=geo[j++],type=cmd&7,n=cmd>>>3;if(type===7){push();continue}if(![1,2].includes(type)||2*n>geo.length-j)break;for(let l=0;l<n;l++){if(type===1)push();x+=zz(geo[j++]);y+=zz(geo[j++]);p.push([(tx+x/ext)*scale,(ty+y/ext)*scale])}}
 push()
 }}
 return {polys,roads,water,land,relief}
}
async function actuales(i,signal,radius=670,ign=false,names=null,z=14){
 let d=lugares[i],[x,y]=coords(d),a=2**z,X=(.5+x/40075016.68558)*a,Y=(.5-y/40075016.68558)*a,s=40075016.68558/a*Math.cos(d.lat*Math.PI/180);
 let jobs=[];for(let u=Math.floor(X-radius/s);u<=Math.floor(X+radius/s);u++)for(let v=Math.floor(Y-radius/s);v<=Math.floor(Y+radius/s);v++){
 jobs.push(fetch(ign===2?'https://vt-mapabase.idee.es/1.0.0/mapabase/'+z+'/'+u+'/'+v+'.pbf':ign?'https://vt-btn.idee.es/1.0.0/btn/tile/'+z+'/'+v+'/'+u+'.pbf':'https://tiles.openfreemap.org/planet/latest/14/'+u+'/'+v+'.pbf',{signal}).then(async res=>{if(!res.ok)throw Error('tesela');let bytes=new Uint8Array(await res.arrayBuffer());if(bytes[0]===31&&bytes[1]===139){let stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));bytes=new Uint8Array(await new Response(stream).arrayBuffer())}return decodeTile(bytes,u-X,v-Y,s,radius,names)}))}
 let ok=(await Promise.allSettled(jobs)).filter(z=>z.status==='fulfilled').map(z=>z.value);
 // El búfer de las teselas solapa parte de las huellas en los bordes.
 const byShape=new Map();
 for(const t of ok)for(const b of t.polys){
   const key=b.p.map(([x,y])=>Math.round(x*10)+','+Math.round(y*10)).sort().join(';');
   byShape.set(key,b)
 }
 return {r:1350,polys:[...byShape.values()],roads:ok.flatMap(t=>t.roads),water:ok.flatMap(t=>t.water),land:ok.flatMap(t=>t.land),relief:ok.flatMap(t=>t.relief),base:[],partial:ok.length<jobs.length,tiles:ok.length}
}
function setupModel(i){
 let canvas=$('#model'),ctx=canvas.getContext('2d'),owner=new AbortController(),alive=true,src=null,theta=-.37,pitch=.73,dx=0,dy=0,mag=1,pan=false,drag,auto=false,req,job=0,obs,timer;
 const tpl=modelos[i],d=pueblos[i],status=$('#modelstatus'),notes=$('#notes');
 $('#where').onchange=e=>location.hash='3d/'+e.target.value;
 function draw(){
  if(!alive||!src)return;
  let W=canvas.clientWidth,H=canvas.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1);
  if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);let cs=Math.cos(theta),sn=Math.sin(theta),ct=Math.cos(pitch),st=Math.sin(pitch),k=Math.min(W*.87,H*1.12)/src.r*mag;
  const pr=([x,y],z=0)=>[W/2+dx+(x*cs-y*sn)*k,H*.5+dy+((y*cs+x*sn)*st-z*ct)*k];
  function path(p,c,line=0){ctx.beginPath();for(let j=0;j<p.length;j++){let [x,y]=p[j];if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}if(line){ctx.lineWidth=line;ctx.strokeStyle=c;ctx.stroke()}else{ctx.closePath();ctx.fillStyle=c;ctx.fill()}}
  if(src.aerial&&src.showAir){
    ctx.save();ctx.translate(W/2+dx,H*.5+dy);ctx.transform(k*cs,k*sn*st,-k*sn,k*cs*st,0,0);ctx.globalAlpha=.92;ctx.drawImage(src.aerial,-825,-825,1650,1650);ctx.restore()
  }
  for(let {p,c} of src.base)path(p.map(q=>pr(q)),c);
  if(!src.showAir||!src.aerial)for(let line of src.roads)path(line.map(q=>pr(q)),'#fff9e9',Math.max(1.4,k*6));
  if(src.hideBuildings)return;let list=src.polys.map(b=>{let x=0,y=0;for(let p of b.p){x+=p[0];y+=p[1]}return [b,(x*sn+y*cs)/b.p.length]}).sort((a,b)=>a[1]-b[1]);
  for(let [{p,h,z}] of list)path(p.map(([x,y])=>pr([x+(h+z)*.52,y+(h+z)*.28])),'rgba(79,60,35,.135)');
  function dark(col,f){let val=parseInt(col.slice(1),16);return 'rgb('+[val>>16,(val>>8)&255,val&255].map(n=>Math.round(n*f)).join(',')+')'}
  for(let [{p,h,z,c,roof,tree,wall}] of list){
   let foot=p.map(q=>pr(q,z)),top=p.map(q=>pr(q,z+h)),N=p.length;
   if(tree){let x=p.reduce((a,b)=>a+b[0],0)/N,y=p.reduce((a,b)=>a+b[1],0)/N;path([pr([x,y]),pr([x,y],h*.8)],'#896447',k*.55);let tip=pr([x,y],z+h*1.18);for(let j=0;j<N;j++)path([pr(p[j],z+h*.45),pr(p[(j+1)%N],z+h*.45),tip],dark(c,.82+Math.cos(j*tauGlobal/N)*.13));continue}
   for(let j=0;j<N;j++){let q=(j+1)%N,P=foot[j],Q=foot[q];if(P[0]<Q[0])continue;
    let tint=wall?dark(wall,.88+.13*Math.cos(j*tauGlobal/N)):(Q[1]<P[1]?'#ffefd2':'#cfb596');
    path([P,Q,top[q],top[j]],tint);
    if(roof&&h>=3&&k>1.3){let num=h>=10?1:Math.min(6,Math.max(1,Math.floor(Math.hypot(Q[1]-P[1],Q[0]-P[0])/k/2)));
     for(let l=0;l<num;l++){let u=(l+.5)/num,pt=(b,f)=>[P[0]+(Q[0]-P[0])*b,P[1]+(Q[1]-P[1])*b-h*ct*k*f];let du=.17/num,bot=l===0&&h<5?0:h>10?.71:.36;path([pt(u-du,bot),pt(u+du,bot),pt(u+du,.76+(h>10?.13:0)),pt(u-du,.76+(h>10?.13:0))],l===0?'#654a32':'#395958')}}
   }
   if(roof&&N===4){let mid=(a,b)=>pr([(p[a][0]+p[b][0])/2,(p[a][1]+p[b][1])/2],z+h+Math.min(1.9,h*.31));let A=mid(0,3),B=mid(1,2);
    path([top[0],top[1],B,A],dark(c,.84));path([top[3],top[2],B,A],c);
    if(foot[3][0]>=foot[0][0])path([top[3],top[0],A],'#fff1d2');else path([top[2],top[1],B],'#d2bda5')
   }else path(top,c)
  }
 }
 const tauGlobal=2*Math.PI;
 function stop(){auto=false;cancelAnimationFrame(req);$('#girar').textContent='Girar'}
 function reset(){stop();theta=-.37;pitch=.73;dx=0;dy=0;mag=1;draw()}
 async function go(){let version=++job;owner.abort();owner=new AbortController();clearTimeout(timer);stop();src=null;canvas.width=1;
  let local=$('#mode').value==='study';status.hidden=local;$('#datacredit').hidden=true;
  if(local){src=estudio(tpl[0]);notes.innerHTML=tag('Estudio de forma urbana')+'<h2>'+d.name+'</h2><h3>'+tpl[1]+'</h3><p>'+tpl[2]+'</p><p class="muted">Maqueta esquemática, sin escala. Volúmenes, alturas y vegetación orientativos.</p>';reset();return}
  notes.innerHTML=tag('Cartografía actual')+'<h2>'+d.name+'</h2><p>El visor levanta las huellas de edificios que constan en OpenStreetMap alrededor del centro. Las alturas son aproximadas y la cobertura varía por localidad.</p><small>'+href('https://openfreemap.org/','OpenFreeMap')+' · OpenMapTiles · '+href('https://www.openstreetmap.org/copyright','© OpenStreetMap')+'</small>';
  status.textContent='Consultando edificios actuales…';timer=setTimeout(()=>owner.abort(),10000);
  try{
   let [X,Y]=coords(d),span=1650/Math.cos(d.lat*Math.PI/180);
   const pnoa=new Promise(ok=>{let img=new Image();img.onload=()=>ok(img);img.onerror=()=>ok(null);img.src=wms(false,X,Y,span,span,1480,1480);owner.signal.addEventListener('abort',()=>ok(null),{once:true})});
   let [a,air]=await Promise.all([actuales(i,owner.signal,670,true),pnoa]);if(!a.polys.length)a=await actuales(i,owner.signal);else if(alive&&version===job)notes.innerHTML=tag("Base Topográfica Nacional · IGN")+"<h2>"+d.name+"</h2><p>Huellas actuales de los edificios en el entorno del núcleo. Las alturas son aproximadas y la cobertura varía por localidad.</p>";if(!alive||version!==job)return;
   if(!a.polys.length&&!air)throw Error('Sin edificios');
   src={...a,r:940,aerial:air,showAir:!!air,hideBuildings:false};status.hidden=true;$('#datacredit').hidden=!air;
   let info=a.polys.length?(a.polys.length+' geometrías recibidas'+(a.partial?' · cobertura parcial':'')+'. Los huecos pueden deberse a falta de datos.'):'Sin huellas en esta zona. Se muestra únicamente la ortofoto actual sobre un plano.';
   notes.innerHTML+='<p>'+info+'</p>'+(air&&a.polys.length?'<label class="layerToggle"><input type="checkbox" checked id="useair"> Ortofoto del IGN</label><label class="layerToggle"><input type="checkbox" checked id="builds"> Volúmenes 3D</label>':'');
   if($('#useair')){$('#useair').onchange=e=>{src.showAir=e.target.checked;$('#datacredit').hidden=!src.showAir;if(!src.showAir){src.hideBuildings=false;$('#builds').checked=true}draw()};$('#builds').onchange=e=>{src.hideBuildings=!e.target.checked;if(src.hideBuildings){src.showAir=true;$('#useair').checked=true;$('#datacredit').hidden=false}draw()}}
   reset()
  }catch{if(!alive||version!==job)return;
   status.innerHTML='<b>Sin geometría disponible</b><p>No se han recibido edificios para este encuadre. Puede faltar cobertura o conexión.</p><div class="actions"><button id="retry3" class="btn outline">Reintentar</button>'+btn(tpl?'3d/'+i:'3d/14',tpl?'Ver maqueta':'Maqueta de Entrerríos','cube','solid')+'</div>';$('#retry3').onclick=go}
 }
 $('#mode').onchange=go;$('#resetMap').onclick=reset;$('#planta').onclick=()=>{stop();theta=0;pitch=Math.PI/2;dx=dy=0;mag=.95;draw()};$('#move').onclick=e=>{pan=!pan;e.target.setAttribute('aria-pressed',pan);e.target.textContent=pan?'Rotar con el ratón':'Desplazar'};
 function zoom(f){mag=Math.min(9,Math.max(.35,mag*f));draw()}
 $('#zi').onclick=()=>zoom(1.25);$('#zo').onclick=()=>zoom(.8);$('#girar').onclick=()=>{if(auto){stop();return}auto=true;$('#girar').textContent='Pausa';let t=performance.now();function loop(tm){if(!auto||!alive)return;theta+=Math.min(45,tm-t)*.00035;t=tm;draw();req=requestAnimationFrame(loop)}req=requestAnimationFrame(loop)};
 canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.onpointermove=e=>{if(!drag)return;let u=e.clientX-drag[0],v=e.clientY-drag[1];drag=[e.clientX,e.clientY];if(pan||e.shiftKey){dx+=u;dy+=v}else{theta+=u*.011;pitch=Math.min(1.57,Math.max(.14,pitch+v*.008))}draw()};
 canvas.onkeydown=e=>{if(e.key=='+'||e.key=='-')zoom(e.key=='+'?1.2:.8);if(e.key.startsWith('Arrow')){e.preventDefault();theta+=.13*((e.key=='ArrowRight')-(e.key=='ArrowLeft'));pitch=Math.min(1.57,Math.max(.14,pitch+.09*((e.key=='ArrowUp')-(e.key=='ArrowDown'))));draw()}};
 canvas.onwheel=e=>{if(document.activeElement===canvas||e.ctrlKey){e.preventDefault();zoom(e.deltaY<0?1.1:.9)}};
 obs=new ResizeObserver(draw);obs.observe(canvas);go();cleanup=()=>{alive=false;stop();obs.disconnect();clearTimeout(timer);owner.abort()}
}
