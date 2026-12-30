// Modelo local. X apunta al este, Y al sur y Z es la altura en metros.
// La malla derivada y las huellas proceden del IGN, CC BY 4.0, scne.es.
function leerEntorno(d){
 const p=a=>a.map(([x,y])=>[x/10,y/10]);
 const polys=d.b.map(([kind,title,h,points])=>({kind,title,h,p:p(points)}));
 const roads=d.v.map(([kind,title,points])=>Object.assign(p(points),{kind,title}));
 const water=d.w.map(([kind,title,sub,buried,line,points])=>({kind,title,sub,buried,line,p:p(points)}));
 const land=d.l.map(([kind,points])=>({kind,p:p(points)}));
 let last=0;
 const dem=Float32Array.from(d.m,v=>(last+=v)/10);
 if(![257,129].includes(Math.sqrt(dem.length)))throw Error('Malla incompatible');
 return {id:d.i,name:d.name,ign:true,tiles:d.tiles,polys,roads,water,land,dem,step:dem.length===66049?5:25,count:d.n,lat:d.lat,lon:d.lon}
}
async function abrirEntorno(i,signal){
 if(i<0||i>63)throw Error('Fuera del catálogo');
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
 const avg=src.id===63?429.5:a[(a.length-1)/2];
 const height=(x,y)=>{
  const u=clamp(x*scale+(n-1)*.5,0,n-1.00001),v=clamp(y*scale+(n-1)*.5,0,n-1.00001),k=(v|0)*n+(u|0),r=u%1,s=v%1;
  let h=(a[k]*(1-r)+a[k+1]*r)*(1-s)+(a[k+n]*(1-r)+a[k+n+1]*r)*s;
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
 function grid(N){
  const points=[];
  for(let j=0;j<N*N;j++){
   const u=(j%N)/(N-1),v=Math.floor(j/N)/(N-1),x=3400*(u-.5),y=3400*(v-.5);
   points.push([x,y,height(x,y),u*2047,v*2047])
  }
  return {N,points}
 }
 return src.groundModel={...grid(97),light:grid(49),avg,height,n,step:src.step}
}
const pilotos={
 14:{nombre:'Nuestra Señora de Begoña',texto:'La nave circular de ladrillo, la cubierta de teja y el pequeño campanario identifican la iglesia de Alejandro de la Sota. La posición se ha ajustado a la ortofoto. Los huecos y las alturas son aproximaciones.',ref:'Ayuntamiento de Entrerríos · Guía de arquitectura',url:'https://www.ayuntamientoentrerrios.es/wp-content/uploads/2023/06/folleto-arquitectura.pdf#page=13',pie:[-44,-75,1.865],aire:[-75,108,102,.46,.54]},
 44:{nombre:'Nuestra Señora de Fátima',texto:'Dos torres prismáticas encuadran el frente de la iglesia de Fernández del Amo. Los contrafuertes recorren sus muros de pizarra encalada. Se han aproximado las dimensiones de los cuerpos y omitido el detalle figurativo del mural.',ref:'Junta de Extremadura · Descripción del conjunto',url:'https://doe.juntaex.es/pdfs/doe/2009/1290o/09061971.pdf',pie:[-4,-4,2.994],aire:[92,-132,105,-2.70,.47]},
 63:{nombre:'El Portillo de Cíjara',texto:'El eje de la presa sigue la garganta. Su coronación mide 295 metros y queda 80 metros por encima de los cimientos. La maqueta interpreta el perfil del muro y del aliviadero. La cota del embalse procede del modelo del terreno y no representa el nivel de agua de hoy.',ref:'SEPREM · Ficha de Cíjara',url:'https://www.seprem.es/ficha.php?idpresa=335&p=13',pie:[-60,-30.2,2.075],aire:[-68,331,157,.20,.355]}
};
// Cuerpos singulares interpretados a partir de las fuentes enlazadas y las ortofotos.
// La misma geometría sirve para Canvas, el visor en GPU y los ficheros GLB.
function hitos(src,buildings){
 const i=src.id;
 if(!pilotos[i])return buildings;
 const result=buildings.filter(b=>!b.faces[0].church);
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
 function gable(x,y,w,d,z,h){
  for(const s of [-1,1]){
   const p=rect(x+s*w/4,y,w/2,d),q=rect(x+s*.005,y,.01,d);
   volume(p,z,z+h,tile,s<0?'#ab5536':'#ca784e',q,false)
  }
 }
 if(i===14){
  start(8.7,-59,.29);
  const circle=r=>Array.from({length:48},(_,k)=>pos(r*Math.cos(k*Math.PI/24),r*Math.sin(k*Math.PI/24)));
  volume(circle(11.25),-.6,9.45,'#ad6249',tile);
  volume(circle(11.62),9.45,12.4,tile,tile,circle(.48));
  for(let k=0;k<32;k++){
   let a=(k+.5)*Math.PI/16,u=Math.cos(a),v=Math.sin(a);
   const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>pos(u*(11.22+x*.09)-v*y*.21,v*(11.22+x*.09)+u*y*.21));
   volume(p,7.35,8.85,dark)
  }
  box(-11.25,0,.24,4.35,0,3.8,dark);box(-12.2,0,2.7,5.6,3.85,.22,white);
  box(0,20,5,21,-.5,4.35,white,tile);box(6,29,14,5,-.4,4.25,white,tile);
  for(const s of [-1,1])box(s*.75,0,.15,.4,11.7,4.3,dark);
  box(0,0,1.7,.3,15.85,.16,dark);box(0,0,.1,.1,16,1.9,dark);box(0,0,1,.1,17.22,.11,dark)
 }else if(i===44){
  start(4,51,.449);
  box(0,16.3,12.9,32,-.45,9.1,white);gable(0,16.3,13.4,32.6,8.6,1.9);
  for(let sign of [-1,1]){
   let x=sign*5.2;
   box(x,1,4.0,4.4,-.55,14.95,white);
   for(let dx of [-1.72,0,1.72])box(x+dx,1,.54,4.4,14.4,3.4,white);
   for(let dx of [-.85,.85])box(x+dx,.65,.82,.8,15.1,1.26,dark);
   box(x,1,4.35,4.75,17.8,.34,white,tile);gable(x,1,4.5,4.84,18.14,.65);
   for(let z=6;z<31;z+=4)box(sign*6.9,z,1.05,.82,0,8.3,white);
  }
  box(0,.1,4.6,.6,0,3.5,'#4e3725');box(0,-.7,6,2.4,3.45,.29,white);
  box(0,.15,4.6,.36,4.35,3.3,'#b7946e');box(0,1,.14,.14,9.8,3.25,dark);box(0,1,1.7,.14,12.25,.15,dark)
 }else{
  start(0,3,.505);
  volume(rect(0,27,178,65),-80,-.34,stone,'#c4bcb0',rect(0,0,295,8.8),false);
  box(0,0,295,8.95,-.35,.35,'#9b9487','#807c74');
  for(const j of [-1,1]){
   box(0,j*4.25,295,.35,0,.89,'#dfd5ba');
   box(0,j*3.81,295,.54,0,.095,'#cabca7');
   box(0,j*3.275,295,.09,0,.015,'#f1e8cc')
  }
  for(let j=-3;j<=3;j++){
   let x=j*15;
   volume(rect(x,51,2,6),-69,.86,'#b9b09f','#d4cbb8',rect(x,6,2,3.5),false);
   if(j<3)box(x+7.5,5.09,12,.85,-5.7,5.55,'#63757a');
  }
  for(const x of [-80,80])box(x,-7,4.6,6,-3.1,5.1,stone)
 }
 return result
}
