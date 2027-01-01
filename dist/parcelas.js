// Modelo local. X apunta al este, Y al sur y Z es la altura en metros.
// La malla derivada y las huellas proceden del IGN, CC BY 4.0, scne.es.
function leerEntorno(d){
 const p=a=>a.map(([x,y])=>[x/10,y/10]);
 const polys=d.b.map(([kind,title,h,points],fid)=>({kind,title,h,fid,p:p(points)}));
 const roads=d.v.map(([kind,title,points])=>Object.assign(p(points),{kind,title}));
 const water=d.w.map(([kind,title,sub,buried,line,points])=>({kind,title,sub,buried,line,p:p(points)}));
 const land=d.l.map(([kind,points])=>({kind,p:p(points)}));
 let last=0;
 const dem=Float32Array.from(d.m,v=>(last+=v)/10);
 if(![257,129].includes(Math.sqrt(dem.length)))throw Error('Malla incompatible');
 last=0;
 const laser=d.m2?Float32Array.from(d.m2,v=>(last+=v)/10):null;
 if(laser&&![257,513].includes(Math.sqrt(laser.length)))throw Error('Detalle de terreno incompatible');
 return {laser,id:d.i,name:d.name,ign:true,tiles:d.tiles,polys,roads,water,land,dem,step:dem.length===66049?5:25,count:d.n,lat:d.lat,lon:d.lon}
}
async function abrirEntorno(i,signal){
 if(i<0||i>=lugares.length)throw Error('Fuera del catálogo');
 const res=await fetch('modelos/'+i+'.bin',{signal});
 if(!res.ok)throw Error('Fichero de geometría');
 const bytes=new Uint8Array(await res.arrayBuffer());
 const json=bytes[0]===31?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(bytes));
 if(json.i!==i||json.name!==lugares[i].name||json.lat!==lugares[i].lat||json.lon!==lugares[i].lon)throw Error('Identificación incorrecta de la cartografía');
 return leerEntorno(json)
}
function terrenoIGN(src){
 if(src.groundModel)return src.groundModel;
 const a=src.dem,n=Math.sqrt(a.length),scale=(n-1)/3400;
 const laser=src.laser,N=laser?Math.sqrt(laser.length):0,R=N-1;
 const avg=src.id===63?429.5:laser?laser[(laser.length-1)/2]:a[(a.length-1)/2];
 function cota(x,y){
  const u=(x+R)*.5,v=(y+R)*.5,j=Math.floor(v)*N+Math.floor(u),p=u%1,q=v%1;
  return (laser[j]*(1-p)+laser[j+1]*p)*(1-q)+(laser[j+N]*(1-p)+laser[j+N+1]*p)*q
 }
 const height=(x,y)=>{
  if(src.malla&&Math.max(Math.abs(x),Math.abs(y))<=212.5)return src.malla.height(x,y);
  const u=clamp(x*scale+(n-1)*.5,0,n-1.00001),v=clamp(y*scale+(n-1)*.5,0,n-1.00001),k=(v|0)*n+(u|0),r=u%1,s=v%1;
  let h=(a[k]*(1-r)+a[k+1]*r)*(1-s)+(a[k+n]*(1-r)+a[k+n+1]*r)*s;
  const dist=Math.max(Math.abs(x),Math.abs(y));
  if(laser&&dist<R-1){
   // La transición conserva las cotas del modelo exterior, sin escalones en el borde.
   let t=clamp((R-1-dist)/(R*.16),0,1);t=t*t*(3-2*t);
   h+=(cota(x,y)-h)*t
  }
  if(src.id===63){
   // La malla suaviza la discontinuidad de la obra. Ajuste local al tablero y al pie.
   const cross=(y-3)*.875-x*.484,axis=x*.875+(y-3)*.484;
   if(Math.abs(axis)<130&&cross>-9&&cross<88){
    const t=clamp((131-Math.abs(axis))/57,0,1)*clamp((88-cross)/25,0,1)*clamp((cross+9)/5,0,1);
    h=h*(1-t)+t*(cross<0?428:429.25-clamp((cross-4)/43,0,1)*70)
   }
  }
  return h-avg
 };
 // Malla de paso variable. Conservar la retícula general fuera del núcleo y
 // muestrear el centro a 1,90 m. Los UV son proporcionales a los metros reales.
 function eje(nBase,divs){
  if(!laser)return Array.from({length:nBase},(_,k)=>3400*(k/(nBase-1)-.5));
  const edge=src.malla?212.5:R===512?425:212.5;
  const outer=Math.round((1700-edge)*(nBase-1)/3400);
  const x=[];
  for(let k=0;k<outer;k++)x.push(-1700+k*(1700-edge)/outer);
  for(let k=0;k<divs;k++)x.push(edge*(2*k/divs-1));
  for(let k=0;k<=outer;k++)x.push(edge+k*(1700-edge)/outer);
  return x
 }
 const axis=eje(src.malla?97:n,src.malla?64:R===512?448:224);
 function grid(oldN,divs){
  const axis=eje(oldN,divs),N=axis.length;
  const points=[];
  for(let j=0;j<N*N;j++){
   const x=axis[j%N],y=axis[Math.floor(j/N)],u=x/3400+.5,v=y/3400+.5;
   points.push([x,y,height(x,y),u*2047,v*2047])
  }
  return {N,points}
 }
 return src.groundModel={...grid(73,src.malla?96:80),light:grid(41,src.malla?48:32),avg,height,n,axis,step:src.step}
}
const pilotos={
 14:{plaza:[-81,-96,-.975],nombre:'Nuestra Señora de Begoña',texto:'La nave circular de ladrillo, la cubierta de teja y el pequeño campanario identifican la iglesia de Alejandro de la Sota. La posición se ha ajustado a la ortofoto. Los huecos y las alturas son aproximaciones.',ref:'Ayuntamiento de Entrerríos · Guía de arquitectura',url:'https://www.ayuntamientoentrerrios.es/wp-content/uploads/2023/06/folleto-arquitectura.pdf#page=13',pie:[-44,-75,1.865],aire:[-75,108,102,.46,.54]},
 44:{plaza:[4,21,-1.11],nombre:'Nuestra Señora de Fátima',texto:'Dos torres de pizarra encalada flanquean el porche de la iglesia. Una columna divide el acceso bajo el mural cerámico de Antonio Valdivieso. En la escena actual, el mural y los campanarios se reconocen en las fotografías de Estevoaei.',ref:'Junta de Extremadura · Descripción del conjunto',url:'https://doe.juntaex.es/pdfs/doe/2009/1290o/09061971.pdf',pie:[-4,-4,2.994],aire:[92,-132,105,-2.70,.47]},
 63:{nombre:'El Portillo de Cíjara',texto:'El eje de la presa sigue la garganta. La coronación mide 295 m de largo y 9,5 m de ancho. Siete compuertas dominan la caída hacia el Guadiana. A ambos lados se distinguen las centrales. Las naves, la pasarela y el perfil de los vertederos son interpretaciones. La cota del embalse procede del modelo del terreno y no representa el nivel de agua de hoy.',ref:'CHG · Fotografía del aliviadero',url:'https://www.chguadiana.es/sites/default/files/2018-03/Cijara.jpg',pie:[-60,-30.2,2.075],aire:[-68,331,157,.20,.355]}
};
// Cuerpos singulares interpretados a partir de las fuentes enlazadas y las ortofotos.
// La misma geometría sirve para Canvas, el visor en GPU y los ficheros GLB.
function hitos(src,buildings){
 const i=src.id;
 if(!pilotos[i])return buildings;
 const result=buildings.filter(b=>i===63?![1,19,20].includes(b.fid):!(b.faces[0].church&&Math.hypot(b.x,b.y)<100)&&b.fid!==(i===14?78:304));
 const white='#f5ecd7',tile='#b6603e',dark='#403529',stone='#ada698';
 let origin,axis,base;
 function start(x,y,r){origin=[x,y];axis=[Math.cos(r),Math.sin(r)];base=[x,y]}
 function pos(u,v){return [origin[0]+u*axis[0]-v*axis[1],origin[1]+u*axis[1]+v*axis[0]]}
 function volume(p,z,top,col,roof=col,topPoly=p,collide=z<1){
  const a=p.map(q=>[...q,z]),b=topPoly.map(q=>[...q,top]),faces=[];
  for(let j=0;j<p.length;j++){
   let k=(j+1)%p.length,A=p[j],B=p[k],l=Math.hypot(B[0]-A[0],B[1]-A[1]);
   if(l<.001)continue;
   let light=.8+.18*((B[0]-A[0])*.65-(B[1]-A[1])*.76)/l;
   const shade='#'+col.slice(1).match(/../g).map(c=>Math.round(parseInt(c,16)*light).toString(16).padStart(2,'0')).join('');
   faces.push({q:[a[j],a[k],b[k],b[j]],side:true,col:shade,albedo:col})
  }
  faces.push({q:b,col:roof,cap:true});
  if(z>1)faces.push({q:a.slice().reverse(),col:col,bottom:true});
  const [x,y]=centerOf(p);
  result.push({x,y,h:top,z,anchor:base,r:Math.max(...p.map(a=>Math.hypot(a[0]-x,a[1]-y))),p,faces,special:true,collide:i===63?false:collide})
 }
 const rect=(x,y,w,d)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]].map(a=>pos(...a));
 const box=(x,y,w,d,z,h,c,r=c)=>volume(rect(x,y,w,d),z,z+h,c,r);
 // Las cuatro marcas se toman sobre el original de 960 × 640, empezando arriba a la izquierda.
 function foto(j,archivo,marcas){
  const imagen=src.laminas?.[archivo];
  if(imagen)result.at(-1).faces[j].lamina={imagen,uv:[marcas[2],marcas[3],marcas[0],marcas[1]]}
 }
 function gable(x,y,w,d,z,h){
  for(const s of [-1,1]){
   const p=rect(x+s*w/4,y,w/2,d),q=rect(x+s*.005,y,.01,d);
   volume(p,z,z+h,tile,s<0?'#ab5536':'#ca784e',q,false)
  }
 }
 const brass='#956333',glass='#263a3e',ochre='#d8a464',iron='#363635';
 function column(x,y,r,z,h,c){
  volume(Array.from({length:12},(_,k)=>pos(x+r*Math.cos(k*Math.PI/6),y+r*Math.sin(k*Math.PI/6))),z,z+h,c)
 }
 function clock(x,y,z,r){
  const poly=(r0,v)=>Array.from({length:20},(_,k)=>[...pos(x+r0*Math.sin(k*Math.PI/10),y+v),z+r0*Math.cos(k*Math.PI/10)]);
  const q=poly(r,0),faces=[];
  for(let n=0;n<20;n++){
   const j=(n+1)%20,b=poly(r*.86,.01);
   faces.push({q:[q[n],q[j],b[j],b[n]],col:iron},{q:[b[n],b[j],[...pos(x,y+.01),z]],col:'#f7f2db'})
  }
  const [X,Y]=pos(x,y);
  result.push({x:X,y:Y,h:z+r,z:z-r,anchor:base,p:[],r,faces,special:true,collide:false});
  box(x,y+.05,.045,.04,z-.08,r*.78,iron);box(x+r*.26,y+.05,r*.57,.04,z-.04,.055,iron)
 }
 function windowAt(x,y,w,z,h,border=ochre){
  box(x,y,w+.23,.14,z-.08,h+.21,border);box(x,y+.087,w,.105,z,h,glass);
  box(x,y+.16,.049,.048,z,h,white);box(x,y+.16,w,.05,z+h*.79,.04,white);
  box(x,y+.09,w+.22,.31,z-.055,.06,'#bfaa89')
 }
 function arch(x,y,w,h,r,c){
  for(let j=0;j<12;j++){
   const edge=k=>[...pos(x+(k/12-.5)*w,y),h+r*(1-((k-6)/6)**2)];
   const a=edge(j),b=edge(j+1),q=[a,b,[b[0],b[1],h+r+.09],[a[0],a[1],h+r+.09]];
   const [X,Y]=pos(x,y);
   result.push({x:X,y:Y,h:h+r+.09,z:h,anchor:base,r:w/2,faces:[{q,col:c}],p:[],special:true,collide:false})
  }
 }
 if(i===14){
  // Nave, porche, linterna y dependencias de Begoña. Archivo INC y guía municipal.
  start(8.7,-59,.29);
  const circle=r=>Array.from({length:48},(_,k)=>pos(r*Math.cos(k*Math.PI/24),r*Math.sin(k*Math.PI/24)));
  volume(circle(11.25),-.6,11.8,'#ad6249',tile);
  volume(circle(11.62),11.8,14.05,tile,tile,circle(.74));
  for(let k=0;k<8;k++){
   let a=(k+.5)*Math.PI/4,u=Math.cos(a),v=Math.sin(a);
   const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>pos(u*(11.22+x*.09)-v*y*.39,v*(11.22+x*.09)+u*y*.39));
   volume(p,4.55,6.12,dark)
  }
  box(-11.25,0,.24,4.35,0,3.8,dark);
  box(-12.2,0,3.3,17.4,3.38,.19,white);
  for(let k=-2;k<=2;k++)box(-13.65,k*4.2,.43,.43,-.45,3.91,white);
  for(let k=-2;k<2;k++){
   const prev=[...origin],rot=axis,anchor=base;
   origin=pos(-13.87,k*4.2+2.1);axis=[-rot[1],rot[0]];
   arch(0,0,4.2,2.95,.36,white);origin=prev;axis=rot;base=anchor
  }
  box(0,20,5,21,-.5,4.35,white,tile);box(6,29,14,6,-.4,10.25,'#b67759',tile);
  for(let j=0;j<4;j++){
   for(let z of [1,4.5])windowAt(.65+j*3.5,32,1,z,1.3,'#c48565');
   box(.65+j*3.5,32.04,2.2,.22,7.36,1.98,dark)
  }
  for(let k=0;k<6;k++)column(0,0,.79,14.04+k*.32,.321,k%2?white:dark);
  column(0,0,.62,15.95,.85,iron);
  for(const s of [-1,1])box(s*.75,0,.1,.14,16.3,2.2,dark);
  box(0,0,1.7,.3,18.48,.13,dark);
  for(let j=-1;j<2;j++)column(j*.5,0,.18,17.68,.46,brass);
  // Consistorio. Cuatro crujías de 4,50 m y porche de 2,40 m según reforma de 1954.
  start(-106.85,-113.55,-.984);
  for(const side of [-1,1]){
   box(side*6.8,-6.8,4.95,8.8,-.4,3.58,white);
   box(side*6.94,-5.45,4.7,10.9,3.18,4.33,white,tile);
   foto(2,0,side===-1?[[457,241],[519,238],[519,311],[457,318]]:[[675,236],[741,240],[741,315],[675,313]]);
   if(!src.laminas?.[0]){
   windowAt(side*6.76,.04,1.12,4.48,1.27,'#f3dbb7');
   for(let j=0;j<8;j++)box(side*6.76,.245,1.12,.06,4.54+j*.15,.105,'#b49a7b');
   }
   box(side*6.93,.035,4.74,.34,7.44,.14,tile);
   for(let j of [1.32,2.52])windowAt(side*(5.1+j),-2.37,.68,1.16,.83,white);
   for(let j of [3.38,4.53]){
    box(side*j,0,.24,.31,10.86,.34,white);
    column(side*j,0,.095,11.2,.12,iron)
   }
  }
  box(0,-5.4,9.52,10.8,3.19,7.58,white);
  foto(2,0,[[521,193],[672,186],[673,311],[520,311]]);
  box(0,-.04,9.56,.23,10.71,.15,white);
  for(let k=-2;k<=2;k++){
   box(k*4.5,-.29,.6,.6,-.48,3.78,ochre);
   if(k<2)arch(k*4.5+2.25,.04,4.5,2.76,.37,white)
  }
  if(!src.laminas?.[0])for(let j=-1;j<=1;j++){
   windowAt(2.94*j,.05,1.07,3.64,2.24);
   windowAt(2.94*j,.05,.79,8.03,1.16,white)
  }
  box(0,.51,9.54,1.28,3.32,.19,ochre);box(0,1.12,9.46,.06,4.39,.06,iron);
  for(let j=-20;j<=20;j++)box(j*.23,1.12,.025,.025,3.43,.96,iron);
  for(const h of [3.55,4.27])box(0,1.12,9.46,.04,h,.038,iron);
  for(const s of [-1,1])box(s*4.68,.56,.05,1.15,4.39,.06,iron);
  box(0,-1.2,1.37,2.4,10.75,2.53,white);foto(2,0,[[589,153],[607,152],[608,187],[588,187]]);if(!src.laminas?.[0])clock(0,.05,12.38,.43);
  box(0,.04,.48,.12,11.05,.51,dark);
  volume(rect(0,-1.2,1.66,2.7),13.28,16.29,iron,iron,rect(0,-1.2,.08,.08));
  box(0,-1.2,.055,.055,16.29,1,iron);
  column(0,17.5,2.91,-.6,1.06,stone);column(0,17.5,2.67,.46,.085,'#548082');
  column(0,17.5,.32,.49,1.59,white);box(0,17.5,2.67,1.13,2,.75,'#bf9c71')
 }else if(i===44){
  start(4,51,.449);
  box(0,18.25,12.9,29,-.45,12.65,white);gable(0,18.25,13.4,29.3,12.19,1.28);
  for(let sign of [-1,1]){
   let x=sign*5.36;
   box(x,1,4.5,4.4,-.55,16.9,white);
   if(sign===1)foto(0,2,[[111,163],[201,108],[177,577],[102,573]]);
   else{
    // El árbol tapa la mitad inferior. Se toma únicamente la franja visible de la torre.
    const frente=result.at(-1).faces[0];
    const tercio=frente.q.map(p=>[...p]);
    tercio[0][2]=tercio[1][2]=10.9;tercio[2][2]=17.45;tercio[3][2]=16.43;
    if(src.laminas?.[2])result.at(-1).faces.push({...frente,q:tercio,lamina:{imagen:src.laminas[2],uv:[[557,232],[424,224],[422,61],[558,77]]},soloFoto:true})
   }
   if(!src.laminas?.[2]){
   box(x+sign*.94,-1.24,.87,.14,13.87,1.73,dark);
   box(x+sign*.94,-1.35,.96,.29,13.8,.075,stone);
   box(x+sign*.94,-1.34,.83,.08,14.87,.09,iron);
   column(x+sign*.94,-1.37,.055,14.49,.4,iron);
   column(x+sign*.94,-1.37,.28,14.04,.45,brass);
   column(x+sign*.94,-1.37,.32,14.03,.075,brass);
   }
   for(let j of [-.04,1.98])box(x+sign*2.28,j,.18,1.1,13.79,.08,stone);
   for(let j of [-1,1]){
    box(x-sign*1.49+j*.48,-.89,.038,.038,17.32,.56,iron);
    box(x-sign*1.49,-.89,.99,.04,17.52+j*.29,.037,iron)
   }
   for(let j of [-.04,1.98])box(x+sign*2.26,j,.1,1.02,13.87,1.73,dark);
   const p=rect(x,1,4.5,4.4);
   const z=p.map((v,k)=>[...v,16.43+(k===1||k===2?-sign:sign)*.51+.51]);
   const last=result.find(m=>m.special&&Math.abs(m.h-16.35)<.01&&Math.hypot(m.x-pos(x,1)[0],m.y-pos(x,1)[1])<.1);
   if(last){last.faces.slice(0,4).forEach((s,j)=>{s.q[2]=z[(j+1)%4];s.q[3]=z[j]});last.faces[4].q=z}
   for(let j=6;j<31;j+=4){
    box(sign*6.9,j,1.05,.82,0,10.5,white);
    box(sign*6.5,j+1.9,.13,1.31,5.45,4.77,'#495d60')
   }
  }
  if(!src.laminas?.[2]){box(5.65,-1.28,.88,.18,4.05,1.8,dark);box(5.65,-1.53,1.38,.77,4,.14,stone)}
  box(0,2.06,6.4,3.38,3.15,9.27,white);box(0,.28,4.95,.22,3.78,6.83,'#90563f');
  foto(0,1,[[416,277],[556,265],[553,462],[407,460]]);
  box(0,3.61,4.74,.31,0,3.1,dark);column(0,.32,.245,-.28,3.51,'#9b795a');
  box(0,-.38,6.46,1.88,11.94,.39,white);
  box(0,-1.31,6.56,.19,12.31,.14,'#5e4d44');
  for(const side of [-1,1]){
   box(side*1.25,3.39,1.96,.14,.08,2.96,'#664131');
   for(let j=-2;j<=2;j++)box(side*1.25+j*.36,3.31,.025,.02,.08,2.96,dark)
  }
  arch(0,-1.34,6.52,11.27,.59,white);
  // Ayuntamiento en el flanco oeste. Seis balconeras y un séptimo vano en la torre.
  start(-24.4,6.8,-1.088);
  box(0,-5.9,25.9,6.7,-.65,4.08,white);
  box(-1.88,-4.55,22.28,9.1,3.2,4.65,white);foto(2,3,[[204,388],[379,380],[379,423],[204,419]]);gable(-1.88,-4.5,22.57,9.43,7.8,1.1);
  box(11.15,-3.04,3.79,6.04,3.2,8.74,white);foto(2,3,[[382,336],[421,334],[416,423],[380,423]]);
  box(0,-.09,26.55,.59,3.11,.25,stone);
  for(let j=0;j<7;j++){
   let x=-11.13+j*3.71;
   if(!src.laminas?.[3])windowAt(x,.08,.85,3.58,2.52,'#dacdb6');
   box(x,.34,1.13,.05,4.53,.05,dark);
   box(x,.15,1.17,.49,3.48,.085,stone);
   for(let k=-4;k<=4;k++)box(x+k*.13,.34,.026,.03,3.56,.97,iron);
   windowAt(x,-2.46,1.28,.18,2.45,white)
  }
  for(let j=0;j<=7;j++)column(-12.99+j*3.71,-.27,.16,-.49,3.71,stone);
  if(!src.laminas?.[3])clock(11.15,.06,10.19,.7);volume(rect(11.15,-1.86,2.3,2.3),11.94,15.15,dark,iron,rect(11.15,-1.86,.08,.08));
  box(11.15,-1.86,.048,.048,15.15,1.69,iron)
 }else{
  // Referencia vertical 429,50 m. El centro de la coronación es el origen local.
  start(0,3,.505);
  const piedra='#a3907e',pilastra='#827366',pasarela='#59646a',acero='#61534a',amarillo='#ba8c38';
  const rotulo=nombre=>{result.at(-1).pieza=nombre};
  // Talud principal y alas. La geometría entre cotas y las instalaciones son interpretativas.
  volume(rect(0,28.2,178,73.95),-80.5,-10.9,piedra,stone,rect(0,2,295,15),false);
  result.at(-1).muro=true;
  for(const s of [-1,1]){
   volume(rect(101*s,2.1,92.9,14.95),-10.9,-.35,piedra,stone,rect(101*s,0,92.9,9.5),false);
   for(let j=0;j<4;j++)volume(rect(s*(62+j*13),55,1.08,5),-67,-.23,pilastra,stone,rect(s*(62+j*21),6.2,1.32,3.8),false)
  }
  box(0,0,295,9.5,-.4,.4,'#aaa392','#797771');rotulo('Coronación');
  for(const s of [-1,1]){
   box(0,s*4.55,295,.35,0,.89,'#dfd5ba');
   box(0,s*4.05,295,.76,0,.095,'#cabca7');
   box(0,s*3.48,295,.09,0,.015,'#f1e8cc')
  }
  for(let n=-6;n<=6;n++){
   box(n*22,-4.12,.084,.085,.3,4.87,pasarela);
   box(n*22,-3.69,.13,.98,5.1,.11,pasarela);
   box(n*22,-3.24,.33,.51,5.01,.12,'#f7eaca')
  }
  // Siete vanos, seis pilas intermedias y dos estribos. Vista de aguas abajo.
  for(let j=0;j<8;j++){
   const x=(j-3.5)*15.5;
   volume(rect(x,50,2.1,19),-65,-9.6,pilastra,piedra,rect(x,10,2.3,8),false);
   box(x,6.65,2.21,16.3,-13.8,12.58,pilastra);
   volume(rect(x,6.5,2.22,16.4),-1.22,.05,piedra,stone,rect(x,3,2.22,9.4),false);
   box(x,13.07,3.15,3.26,-14.5,1.36,stone);
   if(j===7)continue;
   const u=x+7.75;
   box(u,.2,13.22,.81,-10.9,9.51,acero);rotulo('Compuerta '+(j+1));
   for(let k=0;k<4;k++)box(u,.71,13.27,.33,-9.79+2.35*k,.23,'#877269');
   for(let sign of [-1,1]){
    volume(rect(u+sign*5.31,13.63,.32,.6),-12.5,-2.14,amarillo,amarillo,rect(u+sign*5.31,1.12,.32,.45),false);
    volume(rect(u+sign*5.31,13.63,.32,.6),-12.5,-9.45,amarillo,amarillo,rect(u+sign*5.31,1.12,.32,.45),false)
   }
   const perfil=[[1.2,-10.9],[5,-11.65],[8,-13.8],[13,-20.4],[44,-61],[50,-66.2],[55,-68.07],[60,-68.4],[65,-67.4],[68,-66]];
   for(let k=1;k<perfil.length;k++){
    const [v,z]=perfil[k-1],[t,h]=perfil[k];
    const q=[[...pos(u-6.73,v),z],[...pos(u+6.73,v),z],[...pos(u+6.73,t),h],[...pos(u-6.73,t),h]];
    const [cx,cy]=pos(u,(v+t)/2);
    result.push({x:cx,y:cy,h:Math.max(h,z),z:Math.min(z,h),anchor:base,p:[],r:Math.hypot(7,(t-v)/2),faces:[{q,col:k<6?'#847469':'#a3998c'}],special:true,collide:false,pieza:'Aliviadero'})
   }
  }
  box(0,14.86,114,1.51,-13.85,.54,pasarela);rotulo('Pasarela');
  for(let k=-19;k<=19;k++)box(k*2.96,15.48,.065,.09,-13.33,1.08,pasarela);
  for(let z of [-12.29,-12.84])box(0,15.48,113,.12,z,.081,'#a69b83');
  column(-109,-6.45,3.12,-4.1,8.35,stone);
  volume(rect(111,-6.5,6.84,5.56),-6.19,7.23,piedra,'#565552',rect(111,-6.5,6.22,5),false);
  box(111,-6.5,6.66,5.54,7.23,.33,pilastra);box(111,-3.98,3.67,.17,1.06,5.26,'#496061');
  // Las dos naves se sitúan en grupos de retornos de edificación. Coronación de cubiertas a 379 y 389 m.
  for(const side of [-1,1]){
   const x=side<0?-53:74,y=side<0?111:122,w=side<0?27:23,d=side<0?31:65,h=side<0?-50.6:-40.5;
   box(x,y,w,d,-73,73+h,'#b3a292','#76695d');rotulo(side<0?'Central oeste':'Central este');
   for(let k=0;k<Math.floor(d/4);k++){
    const v=y-d/2+2+k*4;
    box(x-side*(w/2+.065),v,.18,2.94,h-7.5,5.5,'#43585a')
   }
   for(let k=-2;k<=2;k++)box(x+k*4.1,y+d/2+.09,2.92,.22,h-8,6,'#465e61');
   box(x,y,w+.87,d+.98,h,.39,'#9b9186','#b0ada3');
   for(let k=-1;k<=1;k++)box(x+4.3*k,y,2.65,d*.62,h+.37,.36,'#666057')
  }
 }
 if(i===44&&src.epoca===1&&src.hilera){
  // La fotografía permite recuperar una sucesión de casas, no su dirección exacta.
  // Se reserva este tramo entre huellas del núcleo inicial, sin tocar el modelo actual.
  for(let k=result.length-1;k>=0;k--)if([474,552,412,515].includes(result[k].fid))result.splice(k,1);
  start(-13.8,-147.8,Math.atan2(29.3,58.5));
  function pared(u,w,prof,frente,altoIz,altoDer,x0,x1,y0,y1,yBase,id){
   base=pos(u+w/2,frente);
   box(u+w/2,frente-prof/2,w,prof,-.2,altoIz+.2,white,tile);
   const b=result.at(-1),q=b.faces[2].q;
   b.casa=id;b.pieza='Vivienda '+id;
   // Los vértices son compartidos por fachada, medianeras y tejado.
   q[3][2]=b.faces[0].q[2][2]=altoDer;
   const uv=[[x1,yBase],[x0,yBase],[x0,y0],[x1,y1]].map(([x,y])=>[x+50,y+384]);
   b.faces[2].lamina={imagen:src.hilera,uv};
  }
  casasVegaviana.forEach(([a,b,c,h,j,k,s],n)=>{
   const u=n*10.91,w=7.06;
   pared(u,w,7.5,0,7.12,6.01,a,b,h,j-6,s,n+1);
   pared(u+w,10.91-w,6.75,-.53,3.54,3.54,b,c,k,k-3,s,n+1);
   // Continuar la pendiente hasta la medianera sobre el acceso retranqueado.
   box(u+1.12,-4.58,.7,.74,6.76,1.22,'#ece8d8');
   box(u+1.12,-4.58,.85,.85,7.98,.12,'#745041');
   box(u+1.12,.245,1.7,.6,2.77,.12,'#837561');
   for(let j=0;j<2;j++)box(u+1.12,.52,1.58,.038,2.9+j*.63,.037,'#3b3b33');
   for(let j=0;j<7;j++)box(u+.4+j*.24,.52,.025,.038,2.89,.68,'#49463a');
   box(u+8.94,-.35,1.64,.52,-.38,.46,'#b8ab94')
  })
 }
 return result
}
