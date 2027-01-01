// Ventana de 425 m. Los dos niveles de visualización consultan la misma superficie métrica.
function leerMalla(src,bin){
 const data=new DataView(bin);let k=0;
 function leer(){const n=data.getUint16(k,true);k+=2;return n}
 function bloque(n,Type=Int16Array){const a=new Type(bin,k,n);k+=n*2;return a}
 if(data.getUint32(0)!==0x50444c37)throw Error('Cabecera de superficie');
 k=4;
 const i=leer(),n=leer(),count=leer(),arboles=leer();
 if(i!==src.id||n!==384||count>src.polys.length||!src.laser)throw Error('Malla incompatible');
 const apoyo=Array.from(new Uint32Array(bin,k,4));k+=16;
 const cm=bloque((n+1)**2),trees=[],roofs=new Map();
 let caras=0;
 for(let j=0;j<arboles;j++){
  const [x,y,t]=bloque(3),h=t*.1;
  trees.push({x,y,h,r:h*.39,n:j%6,tree:true,medido:true})
 }
 for(let j=0;j<count;j++){
  const fid=leer(),m=leer(),length=leer(),nt=leer(),alero=bloque(1)[0]/100;
  const xyz=bloque(length*3),ind=bloque(nt*3,Uint16Array);
  if(m>length||m<3||!nt||roofs.has(fid)||!src.polys[fid]||ind.some(v=>v>=length))throw Error('Cubierta incompleta');
  roofs.set(fid,{m,alero,xyz,ind});caras+=nt
 }
 if(k!==bin.byteLength)throw Error('Datos de superficie sobrantes');
 // Misma diagonal que la triangulación del pavimento. El personaje pisa el triángulo exacto.
 function height(x,y){
  const u=clamp(x*n/425+n/2,0,n),v=clamp(y*n/425+n/2,0,n);
  const a=Math.min(n-1,u|0),b=Math.min(n-1,v|0),j=b*(n+1)+a;
  const p=u-a,q=v-b,B=cm[j+1],C=cm[j+n+1];
  return .01*(p+q<=1?cm[j]*(1-p-q)+B*p+C*q:cm[j+n+2]*(p+q-1)+B*(1-q)+C*(1-p))
 }
 return {n,cm,height,trees,roofs,caras,apoyo}
}
async function abrirMalla(src,signal){
 if(![14,44].includes(src.id)||!src.laser)return;
 const r=await fetch('mallas/'+src.id+'.bin',{signal});
 if(!r.ok)throw Error('Falta la superficie');
 const data=await r.arrayBuffer();
 const raw=new Uint8Array(data)[0]===31?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data;
 src.malla=leerMalla(src,raw);src.groundModel=null
}
const paseos={"14":[["Plaza de España",[[-88.0,-100.0],[-66.39,-85.34],[-63.3,-83.45],[-61.11,-82.43],[-45.65,-77.03],[-19.0,-71.0]]],["Calle Dulce Chacón",[[32.4,-93.1],[46.07,-106.75],[51.12,-111.09],[53.43,-113.92],[55.52,-116.07],[66.57,-125.34],[69.55,-128.51],[74.54,-132.94],[89.62,-147.68],[95.87,-153.37],[101.44,-158.04],[105.77,-162.23],[114.1,-169.2]]],["Calle Francisco Pizarro",[[76.9,-44.8],[80.21,-48.44],[88.03,-55.1],[98.77,-64.92],[111.3,-75.37],[121.57,-84.92],[127.32,-89.42],[133.31,-95.32],[136.62,-98.9],[145.11,-106.01],[149.04,-108.89],[158.6,-117.2]]],["Calle Ruiz de la Serna",[[114.1,-169.2],[121.21,-160.96],[125.29,-156.66],[126.84,-154.77],[129.67,-152.22],[131.73,-150.0],[135.11,-144.99],[142.39,-137.62],[146.04,-132.04],[147.63,-130.25],[150.71,-127.3],[153.51,-123.32],[161.32,-113.33],[180.9,-85.7]]],["Calle Santiago",[[-43.7,-0.3],[-56.07,5.94],[-57.67,7.44],[-58.19,8.38],[-58.65,9.99],[-59.26,15.31],[-60.35,30.44],[-60.4,81.4]]]],"44":[["Plaza de José Luis Fernández del Amo",[[-16.0,2.0],[-9.84,4.79],[-6.66,6.55],[-2.91,9.62],[-1.04,11.93],[0.68,15.78],[3.66,24.48],[4.5,28.67],[6.0,39.0]]],["Calle la Jara",[[41.1,42.4],[39.44,32.36],[38.66,30.25],[37.64,28.94],[33.46,25.7],[-2.8,0.93],[-4.1,-0.15],[-5.08,-1.32],[-5.39,-2.21],[-5.32,-3.71],[-4.5,-6.41],[-2.54,-11.44],[6.85,-34.93],[9.32,-40.42],[44.52,-109.02],[74.0,-164.3]]],["Plaza de los Artesanos",[[-30.3,36.9],[-48.38,71.28],[-66.8,102.7]]],["Plaza del Golfo",[[-32.1,-28.9],[8.43,-116.72],[9.91,-120.38],[10.09,-122.21],[9.86,-123.05],[9.2,-124.24],[7.41,-125.93],[-5.79,-132.63],[-7.28,-133.58],[-10.17,-136.0],[-11.37,-136.49],[-13.85,-136.96],[-15.52,-137.54],[-25.31,-142.04],[-31.66,-145.48],[-36.11,-147.32],[-44.74,-151.38],[-46.3,-151.94],[-47.78,-152.13],[-48.66,-151.89],[-49.47,-151.34],[-51.69,-148.83],[-72.44,-120.13],[-76.43,-114.11],[-79.45,-110.36],[-81.88,-106.93],[-103.31,-73.57],[-107.4,-67.63],[-111.09,-61.43],[-139.61,-16.91],[-141.87,-12.95],[-142.18,-12.03],[-142.22,-11.18],[-141.87,-10.42],[-140.81,-9.43],[-136.33,-6.81],[-71.19,28.07],[-67.58,29.78],[-65.75,30.07],[-64.64,29.45],[-63.0,27.37],[-56.91,17.12],[-53.39,10.13],[-32.1,-28.9]]],["Plaza de la Isla",[[92.3,69.8],[96.16,62.32],[97.97,57.11],[100.31,54.23],[101.6,52.22],[114.65,27.8],[119.05,19.92],[121.39,16.37],[122.68,12.96],[123.99,10.25],[141.3,-22.07],[141.94,-23.65],[142.81,-27.34],[143.58,-28.5],[146.15,-31.27],[148.16,-34.87],[150.08,-39.27],[157.09,-57.85],[158.09,-60.02],[160.07,-63.13],[161.34,-67.18],[163.44,-71.42],[164.6,-74.28],[165.29,-75.32],[167.82,-77.98],[169.24,-79.91],[183.7,-102.1]]]]};

function trazarPaseo(i,k,reves=false){
 const [nombre,ps]=paseos[i][k],p=reves?[...ps].reverse():ps;
 const d=[0];
 for(let j=1;j<p.length;j++)d.push(d[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));
 const largo=d.at(-1);
 function punto(s){
  s=clamp(s,0,largo);let j=1;
  while(d[j]<s)j++;
  const f=(s-d[j-1])/(d[j]-d[j-1]);
  return [p[j-1][0]*(1-f)+p[j][0]*f,p[j-1][1]*(1-f)+p[j][1]*f]
 }
 function pose(s,vuelo=false){
  const [x,y]=punto(s);
  const a=punto(s-3.8),b=punto(s+3.8);
  let yaw=Math.atan2(b[0]-a[0],a[1]-b[1]);
  if(!vuelo)return {x,y,yaw,tilt:-.04,z:1.68};
  // Aproximación por múltiples muestras del eje. El avión describe una curva amplia
  // aunque la calle cambie bruscamente de dirección. Se conserva el punto del paseo.
  function prolongar(t){
   if(t>=0&&t<=largo)return punto(t);
   const v=t<0?0:largo,q=punto(v),a=punto(v-24),b=punto(v+24);
   const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
   return q.map((x,j)=>x+(t-v)*(b[j]-a[j])/l)
  }
  function suavizado(t){
   const centro=[0,0];let peso=0;
   for(let j=-12;j<=12;j++){
    const g=Math.exp(-.5*(j/4.5)**2),v=prolongar(t+j*4);
    centro[0]+=v[0]*g;centro[1]+=v[1]*g;peso+=g
   }
   return centro.map(n=>n/peso)
  }
  const [cx,cy]=suavizado(s),q=suavizado(s-4),r=suavizado(s+4);
  yaw=Math.atan2(r[0]-q[0],q[1]-r[1]);
  return {x:cx,y:cy,yaw,tilt:.67,z:73}
 }
 return {nombre,p,largo,punto,pose}
}
function barraPaseo(i,flight){
 return `<div class="paseo" hidden id="paseo">
  <label for="tramo">${ic('map')} Recorridos</label>
  <select id="tramo" aria-label="Plaza o calle">${paseos[i].map(([t],j)=>`<option value="${j}">${esc(t)}</option>`).join('')}</select>
  <button type="button" id="sentido" title="Invertir el recorrido" aria-label="Invertir el recorrido"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 13a8 8 0 1 1 4 6M4 6v7h7"/></svg></button>
  <input id="posRuta" type="range" min="0" max="1000" value="0" aria-label="Posición en el recorrido">
  <output for="posRuta" id="distRuta"></output>
  <button id="sigueRuta" type="button">${flight?'Sobrevolar':'Recorrer'}</button>
 </div>`
}
function datosMalla(src){
 const {malla}=src;
 if(!malla)return '';
 const fmt=n=>n.toLocaleString('es-ES');
 const [sl,sf]=malla.apoyo;
 return `<summary>Cómo se reconstruyó ${esc(src.name)}</summary>
 <p>La zona de detalle cubre 425 × 425 m. La malla del suelo tiene ${fmt(2*malla.n**2)} triángulos. Combina ${fmt(sl)} retornos LiDAR de suelo y ${fmt(sf)} observaciones fotogramétricas compatibles con el MDT02. Los huecos se completan con el modelo del IGN.</p>
 <p>En ${malla.roofs.size} cubiertas se han combinado alturas de ambos vuelos dentro del contorno de cada edificio. La ortofoto del PNOA da color al suelo y a los tejados. Los demás tejados, las fachadas, las copas y el acabado del pavimento son interpretaciones. La vista ligera simplifica las formas al moverte.</p>
 <p>Los recorridos siguen la cartografía urbana y se han separado de muros y árboles para la visita virtual. Puedes elegir otro sentido, mover el indicador de distancia o tomar el control con las flechas.</p>
 <div class="actions">${verNube(src.id)}${btn('terreno/'+src.id,'Ver el par estéreo','layers','bare')}</div>`
}


// El follaje es interpretado. La nube sitúa la copa y da su altura.
// Perfiles de copa inspirados en la dehesa de Vegaviana. Las especies y el
// sotobosque se interpretan, las posiciones medidas conservan su altura LiDAR.
const hojasLocal=new Map();
const porteArbol=[1.11,1.02,.76,.92,1.07,.88];
function encina(semilla,vuelo=false){
 const key=semilla+10*Number(vuelo);if(hojasLocal.has(key))return hojasLocal.get(key);
 const tile=document.createElement('canvas'),g=tile.getContext('2d');
 tile.width=tile.height=448;
 let s=20071+semilla*991;
 const rnd=()=>((s=s*16807%2147483647)/2147483647);
 g.lineCap='round';g.lineJoin='round';
 const hojas=[[90,110,57],[84,102,61],[121,139,92],[110,134,57],[76,101,63],[121,137,80]][semilla];
 const olivo=semilla===2,alto=semilla===5;
 const verde=(l,amarillo)=>'rgb('+Math.round(hojas[0]*l+amarillo)+','+Math.round(hojas[1]*l+amarillo*.68)+','+Math.round(hojas[2]*l+amarillo*.36)+')';
 function rama(x,y,b,c,r){
  const k=(rnd()-.5)*Math.min(27,r*3.1),m=(x+b)/2+k,n=(y+c)/2;
  for(const [w,d,color] of [[1,0,'#493b2d'],[.76,-.07,'#584838'],[.34,-.26,'#75614d'],[.1,-.38,'#897562']]){
   g.lineWidth=r*w;g.strokeStyle=color;g.beginPath();g.moveTo(x+d*r,y);
   g.lineTo(m+d*r,n);g.lineTo(b+d*r,c);g.stroke()
  }
 }
 const centros=[];
 let y0=alto?278:320,x0=207+rnd()*34;
 if(!vuelo){
  for(let i=0;i<6;i++)rama(224,417,224+(rnd()-.5)*71,446,4+rnd()*6);
  rama(224,439,x0,y0,(olivo?12:18)+rnd()*8)
 }
 for(let i=0;i<12;i++){
  const t=i/11,ang=t*6.28,off=(rnd()-.5)*30;
  const x=vuelo?224+Math.cos(ang)*123:79+287*t+off;
  const y=vuelo?224+Math.sin(ang)*127:62+Math.pow(Math.abs(2*t-1),1.6)*(alto?126:87)+rnd()*61;
  const ax=x0+(x-x0)*(.38+rnd()*.42),ay=y+(y0-y)*(.27+rnd()*.27);
  if(!vuelo){
   rama(x0+(rnd()-.5)*8,y0+11*rnd(),ax,ay,4+rnd()*6);
   rama(ax,ay,x,y,3.8+rnd()*4)
  }
  for(let j=0;j<8;j++){
   const a=j*2.4+i,r=j?rnd()*65:0;
   const cx=Math.max(43,Math.min(405,x+Math.cos(a)*r)),cy=Math.max(43,Math.min(405,y+Math.sin(a)*r+(vuelo?0:23*rnd())));
   if(!vuelo&&j%2)rama(ax,ay,cx,cy,1+rnd()*2.2);
   centros.push({cx,cy,r:18+rnd()*(olivo?20:28),l:.75+(405-cx)/1200-cy/690+.27*rnd()})
  }
 }
 if(!vuelo)for(let k=0;k<17;k++)centros.push({cx:94+247*rnd(),cy:145+rnd()*63,r:18+rnd()*30,l:.34+rnd()*.34});
 if(vuelo)for(let k=0;k<32;k++)centros.push({cx:154+rnd()*142,cy:157+rnd()*134,r:37,l:.73+rnd()*.41});
 centros.sort((a,b)=>a.l-b.l);
 for(const {cx,cy,r,l} of centros){
  const theta=rnd()*6.28;
  for(let j=0;j<27;j++){
   const a=theta+j*2.4,u=r*Math.sqrt(rnd());
   const x=cx+Math.cos(a)*u,y=cy+Math.sin(a)*u*(vuelo?1:.76),m=r*(.16+.24*rnd());
   const light=l*(.83+(cy-y)/r*.28+.21*rnd());
   g.fillStyle=verde(Math.max(.26,light*.74),3);
   g.beginPath();g.arc(x,y,m,0,6.284);g.fill();
   for(let p=0;p<8;p++){
    const dx=(rnd()-.5)*m*2.6,dy=(rnd()-.65)*m*2.15;
    g.fillStyle=verde(Math.max(.25,light*(1+.69*rnd()-.43*dy/m)),rnd()*11);
    g.fillRect(x+dx,y+dy,1+rnd()*4,1+rnd()*2.8)
   }
  }
 }
 hojasLocal.set(key,tile);return tile
}
function matorral(n){
 const key=20+n;if(hojasLocal.has(key))return hojasLocal.get(key);
 const c=document.createElement('canvas');c.width=192;c.height=128;
 const g=c.getContext('2d');
 let s=1777+44*n;const rnd=()=>((s=s*16807%2147483647)/2147483647);
 for(let j=0;j<460;j++){
  const d=(rnd()-.5)*146,x=96+d,y=124-(1-Math.pow(d/89,2))*(8+106*rnd());
  g.strokeStyle=['#a39247','#707235','#75804a','#737d50'][n];
  g.lineWidth=.8+rnd()*1.7;g.beginPath();g.moveTo(96+d*.26,125);g.quadraticCurveTo(x,110,x+(rnd()-.5)*25,y);g.stroke();
  g.fillStyle=j%11===0?['#d7c778','#efd273','#faf6ce','#9880ac'][n]:j%3?'#798543':'#a2a964';
  g.fillRect(x,y,1+rnd()*3,1+rnd()*4)
 }
 hojasLocal.set(key,c);return c
}
function bajoEncinas(src,trees,buildings){
 if(src.archive||!trees.length||!src.malla&&!src.historica)return [];
 const lista=[];
 let seed=src.id+2913;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(const t of trees){
  if(Math.max(Math.abs(t.x),Math.abs(t.y))>360||!src.historica&&rnd()>.64)continue;
  const n=src.historica?6:2;
  for(let j=0;j<n;j++){
   const a=6.28*rnd(),r=src.historica?.7+rnd()*4:.36+rnd()*.74;
   const x=t.x+r*Math.sin(a),y=t.y+r*Math.cos(a);
   if(buildings.some(b=>Math.abs(x-b.x)<b.r&&Math.abs(y-b.y)<b.r&&b.collide!==false&&inShape(b.p,x,y)))continue;
   if(src.roads.length&&nearWay(src.roads,x,y).dist<2.8)continue;
   const h=(.3+.64*rnd())*(src.historica?1:.62);
   lista.push({x,y,h,r:h*.87,n:Math.floor(rnd()*4),tree:true,arbusto:true})
  }
 }
 return lista
}


// Recortar las cubiertas una vez para evitar cientos de operaciones de recorte por fotograma.
function recorteTejado(b,foto){
 if(b.recorte)return b.recorte;
 const scale=1600/425;
 const x=Math.floor(Math.min(...b.p.map(p=>p[0]))*scale+800);
 const y=Math.floor(Math.min(...b.p.map(p=>p[1]))*scale+800);
 const tile=document.createElement('canvas');
 tile.width=Math.ceil(Math.max(...b.p.map(p=>p[0]))*scale+800)-x;
 tile.height=Math.ceil(Math.max(...b.p.map(p=>p[1]))*scale+800)-y;
 const g=tile.getContext('2d');
 g.beginPath();
 for(const p of b.p)g.lineTo(p[0]*scale+800-x,p[1]*scale+800-y);
 g.closePath();g.clip();g.drawImage(foto,-x,-y);
 return b.recorte={tile,x,y}
}
