// Coordenadas métricas locales: este, sur, altura. Los volúmenes son interpretativos.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const area2=p=>p.reduce((v,a,j)=>v+cross2([0,0],a,p[(j+1)%p.length]),0);
const centerOf=p=>p.reduce((v,a)=>[v[0]+a[0]/p.length,v[1]+a[1]/p.length],[0,0]);
function inShape(p,x,y){
 let hit=false;
 for(let j=0,k=p.length-1;j<p.length;k=j++){
  let [u,v]=p[j],[a,b]=p[k];
  if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)hit=!hit
 }
 return hit
}
function nearWay(lines,x,y,roadOnly=false){
 let best={dist:Infinity,x:0,y:0,yaw:0,title:''};
 for(const p of lines){
  if(roadOnly&&!/urbana|residential|pedestrian|living_street|service/.test(p.kind))continue;
  for(let n=1;n<p.length;n++){
   let [u,v]=p[n-1],a=p[n][0]-u,b=p[n][1]-v,len=a*a+b*b;if(len<.1)continue;
   let t=clamp(((x-u)*a+(y-v)*b)/len,0,1),X=u+a*t,Y=v+b*t,D=(X-x)**2+(Y-y)**2;
   if(D<best.dist*best.dist)best={x:X,y:Y,dist:Math.sqrt(D),yaw:Math.atan2(a,-b)+(t>.5?Math.PI:0),title:p.title||'',kind:p.kind}
  }
 }
 return best
}
function meshTown(src){
 let buildings=[];
 const dark=(c,f)=>{let n=parseInt(c.substring(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.min(255,Math.round(v*f)).toString(16).padStart(2,'0')).join('')};
 for(const b of src.polys){
  let p=b.p.filter((v,j)=>!j||Math.hypot(v[0]-b.p[j-1][0],v[1]-b.p[j-1][1])>.05);
  if(p.length>2&&Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.05)p.pop();
  if(p.length<3||area2(p)<2)continue;
  let [x,y]=centerOf(p),r=Math.max(...p.map(a=>Math.hypot(a[0]-x,a[1]-y))),s=Math.abs(Math.floor(x*19+y*13)),church=b.kind.includes('edi_rel'),ind=b.kind.includes('ins_ind'),h=b.h===4&&!ind?(s%7===0?6.1:3.55):b.h;
  const medida=!src.historica&&typeof alturasLaser!=='undefined'&&alturasLaser[src.id]?.[b.fid];
  if(medida)h=medida[0]/10;
  const tin=src.malla?.roofs.get(b.fid);
  if(tin)h=Math.max(1.15,tin.alero-src.malla.height(x,y));
  let roof=ind?'#b5aea2':['#bd6744','#ca7552','#ae573d','#c46645','#b9795d','#d49368'][s%6],wall=church?'#deb68c':['#fff7e6','#f8f1de','#fffaf1','#f6e5ca','#fcefd6'][s%5],faces=[];
  let tops=p.map(a=>[...a,h]),corners=p.map(a=>[...a,0]);
  for(let j=0;j<p.length;j++){
   let k=(j+1)%p.length,a=p[j],c=p[k],l=Math.hypot(c[0]-a[0],c[1]-a[1]),light=.84+.14*((c[0]-a[0])*.65-(c[1]-a[1])*.76)/l;
   faces.push({q:[corners[j],corners[k],tops[k],tops[j]],col:dark(wall,light),albedo:wall,wall:true,l,h,s:s+j,ind,church})
  }
  const edge=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);
  if(tin){
   faces.push({q:tops,col:roof,photo:true})
  }else if(p.length===4&&r<40&&Math.abs(edge(0,1)-edge(2,3))<1.6&&Math.abs(edge(0,3)-edge(1,2))<1.6){
   let i=edge(0,1)>edge(1,2)?0:1,[A,B,C,D]=tops.slice(i).concat(tops.slice(0,i));
   let lift=medida?clamp((medida[1]-medida[0])/10,.04,4):clamp(Math.min(edge(0,1),edge(1,2))*.18,.36,2.1);
   const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,h+lift];
   let U=mid(D,A),V=mid(B,C);
   faces.push({q:[D,A,U],col:dark(wall,.89),side:true},{q:[B,C,V],col:dark(wall,.8),side:true},{q:[A,B,V,U],col:roof},{q:[U,V,C,D],col:dark(roof,.79)})
  }else faces.push({q:tops,col:roof})
  buildings.push({x,y,h,r,p,faces,fid:b.fid,medida,tin})
 }
 return buildings
}
function buildSurface(src,buildings,photo,waterOn,flight){
 const tile=document.createElement('canvas'),N=2048;tile.width=tile.height=N;
 let ctx=tile.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#b9bc87';ctx.fillRect(0,0,N,N);
 if(src.historica)ctx.drawImage(tierraDeLabor(src),0,0);else if(photo)ctx.drawImage(photo,0,0,N,N);
 if(src.detail)ctx.drawImage(src.detail,896,896,256,256);
 ctx.translate(N/2,N/2);ctx.scale(N/3400,N/3400);
 ctx.lineCap=ctx.lineJoin='round';
 function paint(p,c,w=0){
  ctx.beginPath();for(let j=0;j<p.length;j++)ctx[j?'lineTo':'moveTo'](...p[j]);
  if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
 }
 for(let a of src.land)if(a.kind.includes('zon_ver'))paint(a.p,'#72945180');
 for(let p of src.roads){
  let rural=/camino|senda|track|path/.test(p.kind),width=rural?3.2:/carretera/.test(p.kind)?7:5;
  if(photo)continue;
  if(!rural)paint(p,'#e1d4bc',width+2.6);
  paint(p,rural?'#c9ae80':'#aaa59a',width)
 }
 function drawWater(){
 for(let w of src.water){
  if(w.kind.includes('isla')||w.buried)continue;
  let dam=w.kind.includes('presa'),c=dam?'#c9b99b':waterOn?'#2696a9':'#4a828d';
  if(w.line){
   if(waterOn){paint(w.p,'#d7f4e3',flight?8:4);paint(w.p,c,flight?5:2.5)}
   else if(!photo)paint(w.p,c,2)
  }else if(!photo||waterOn)paint(w.p,c+(photo?'8f':'ff'))
 }
 }
 drawWater();
 // El mismo trazado de riego debe cruzar la unión de las dos resoluciones del PNOA.
 let detail=null,fine=null;
 if(src.detail||src.historica){
  detail=document.createElement('canvas');detail.width=detail.height=1600;
  let outer=ctx;ctx=detail.getContext('2d',{willReadFrequently:true});
  if(src.historica){
   ctx.drawImage(tile,896,896,256,256,0,0,1600,1600);
   let semilla=81489;const azar=()=>((semilla=semilla*16807%2147483647)/2147483647);
   for(let i=0;i<53000;i++){
    ctx.fillStyle=i%3?'#5c441819':'#fff8d32b';
    ctx.fillRect(azar()*1600,azar()*1600,1+azar()*3,1+azar()*2)
   }
  }else ctx.drawImage(src.detail,0,0);
  ctx.translate(800,800);ctx.scale(1600/425,1600/425);
  ctx.lineCap=ctx.lineJoin='round';
  for(let a of src.land)if(a.kind.includes('zon_ver'))paint(a.p,'#72945180');
  drawWater();
  fine=new Uint32Array(ctx.getImageData(0,0,1600,1600).data.buffer);
  ctx=outer
 }
 for(let b of buildings){
  if(b.special&&(b.z>1||!b.p.length))continue;
  ctx.save();ctx.translate(b.h*.7,b.h*.38);paint(b.p,'#301e124d');ctx.restore()
 }
 return {tile,fine,detail,pixels:new Uint32Array(ctx.getImageData(0,0,N,N).data.buffer)}
}
// Proyección con recorte del plano cercano. Los equipos sin WebGL usan el mismo modelo de edificios.
function createScene(canvas,src,buildings,photo,waterOn,flight){
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 let figura=null,terminado=false,pendiente=false;const garaje=new Map(),peatones=new Map();
 function cargarPersona(refrescar){
  if(terminado||pendiente||figura)return;
  if(!flight&&src.vehiculo)import('./figuras.mjs').then(mod=>mod.figuraLigera(false,src.vehiculo)).then(fn=>{
   if(!terminado){garaje.set(src.vehiculo,fn);refrescar()}
  });
  pendiente=true;
  import('./figuras.mjs').then(mod=>mod.figuraLigera(flight)).then(fn=>{
   if(terminado)return;
   figura=fn;refrescar()
  }).catch(()=>{if(!terminado)console.warn("Se usará la figura simplificada")})
 }
 let ground=buildSurface(src,buildings,photo,waterOn,flight),lastW=0,lastH=0,buf,base=document.createElement('canvas'),baseCtx=base.getContext('2d',{alpha:true});
 const deck=!flight&&src.id===63&&!!src.dem;
 const relief=(flight||deck||src.malla||src.historica)&&!src.archive?(src.dem?terrenoIGN(src):generarRelieve(src)):null;let zbuf;
 const fog=[226,224,199],trees=src.bosque|| (src.malla?[...src.malla.trees,...(photo?grove(ground,src).filter(b=>Math.max(Math.abs(b.x),Math.abs(b.y))>200):[])]:photo&&!src.archive?grove(ground,src):[]);
 const matorrales=flight?[]:bajoEncinas(src,trees,buildings);
 const objects=buildings.concat(trees,matorrales);
 const crowns=trees.length?Array.from({length:6},(_,i)=>encina(i,flight)):[];
 const iconos=crowns.map(tile=>{
  const c=document.createElement('canvas');c.width=c.height=72;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(tile,0,0,72,72);return c
 });
 // Agrupar por sectores de 64 m. Descartar cada sector distante o situado detrás
 // antes de proyectar sus árboles, sus muros y los detalles de la plaza.
 const sectores=new Map();
 for(const b of objects){
  const u=Math.floor(b.x/64),v=Math.floor(b.y/64),key=u+v*4096;
  if(!sectores.has(key))sectores.set(key,{x:(u+.5)*64,y:(v+.5)*64,r:46,objetos:[]});
  const zona=sectores.get(key);
  zona.r=Math.max(zona.r,Math.hypot(b.x-zona.x,b.y-zona.y)+b.r);zona.objetos.push(b)
 }
 const textures=new Map();
 function material(kind){
  if(textures.has(kind))return textures.get(kind);
  const a=document.createElement('canvas');a.width=a.height=256;
  const g=a.getContext('2d');let seed=1627;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  if(kind==='brick'){
   g.fillStyle='#bc8e70';g.fillRect(0,0,256,256);
   for(let j=0;j<16;j++)for(let k=-1;k<5;k++){
    g.fillStyle='hsl('+(12+rand()*7)+' 42% '+(34+rand()*18)+'%)';g.fillRect(k*64+(j%2)*32,j*16,62,14)
   }
  }else if(kind==='wood'){
   for(let k=0;k<16;k++){
    g.fillStyle='hsl(24 33% '+(17+rand()*11)+'%)';g.fillRect(k*16,0,16,256);
    g.fillStyle='#241906';g.fillRect(k*16,0,1.4,256)
   }
  }else{
   g.fillStyle=kind==='stone'?'#a69882':'#f2e7d4';g.fillRect(0,0,256,256);
   if(kind==='stone')for(let j=0;j<4;j++){g.fillStyle='#3d3a3447';g.fillRect(j*64,0,1.5,256)}
  }
  for(let n=0;n<15000;n++){g.fillStyle=n%2?'#ffffff24':'#16130b20';g.fillRect(rand()*256,rand()*256,1,1+rand()*2)}
  const pat=ctx.createPattern(a,'repeat');textures.set(kind,pat);return pat
 }
 let roads=[],rx=Infinity,ry=Infinity,local;
 // Cuando sólo se mueven los vecinos, reutilizar la capa estática en Canvas.
 let instantanea=null,claveFondo='';
 // Un anillo poco denso en el horizonte y muestras de suelo próximas al visitante.
 function sueloLocal(x,y,level){
  const cx=Math.round(x/12)*12,cy=Math.round(y/12)*12;
  if(local&&cx===local.cx&&cy===local.cy&&level===local.level)return local;
  const r=[14,19,30][level],N=2*r+1,points=[];
  const eje=Array.from({length:N},(_,k)=>{
   const m=Math.abs(k-r),a=m/r;
   return Math.sign(k-r)*(m*[2.0,1.56,1.1][level]+Math.pow(a,5)*234+Math.pow(a,24)*560)
  });
  for(const u of eje)for(const v of eje){
   const X=cx+v,Y=cy+u;
   points.push([X,Y,relief.height(X,Y),1024+X*2048/3400,1024+Y*2048/3400])
  }
  return local={cx,cy,level,N,points,cerca:true,rural:src.historica}
 }
 function draw(cam){
  const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  const level=cam.quality??2,device=Math.min(cam.ahorro?.60*(.82+.18*(cam.escala||1)):[.76,1.1,1.6][level],window.devicePixelRatio||1);
  // Presupuesto de píxeles en ambos ejes, también en orientación vertical.
  const limits=cam.ahorro?[Math.round(336*(cam.escala||1)),400,480]:src.malla&&!flight?[370,532,924]:[496,704,900];
  const tw=Math.max(1,Math.round(W*Math.min(1,limits[level]/W,[510,665,1024][level]/H)));
  if(lastW!==W||lastH!==H||base.width!==tw||canvas.width!==Math.round(W*device)||canvas.height!==Math.round(H*device)){
   lastW=W;lastH=H;canvas.width=Math.round(W*device);canvas.height=Math.round(H*device);
   base.width=tw;base.height=Math.max(1,Math.round(tw*H/W));
   buf=baseCtx.createImageData(base.width,base.height);zbuf=new Float32Array(base.width*base.height)
  }
  ctx.setTransform(device,0,0,device,0,0);
  let u=Math.cos(cam.yaw),v=Math.sin(cam.yaw),c=Math.cos(cam.tilt),s=Math.sin(cam.tilt),
   f=Math.min(H*(cam.avatar?.94:1.04),W*.84),X=cam.x,Y=cam.y,Z=cam.z,mid=H*.5;
  const aboveDeck=deck&&Math.abs(.875*X+.484*(Y-3))<148&&Math.abs(.875*(Y-3)-.484*X)<4.4;
  const terrain=relief&&(cam.relief||aboveDeck);let groundZ=0;
  if(terrain&&!aboveDeck)Z+=relief.height(X,Y);
  const view=([x,y,z])=>{let dx=x-X,dy=y-Y,d=dx*v-dy*u;return [dx*u+dy*v,(Z-z-groundZ)*c-d*s,d*c+(Z-z-groundZ)*s]};
  const screen=q=>[W/2+q[0]*f/q[2],mid+q[1]*f/q[2]];
  const horizon=mid-f*Math.tan(cam.tilt);
  function face(p,col,line=0,skin=null,roof=null){
   const near=.16;
   let q=p.map(view);
   if(q.every(a=>a[2]<near))return;
   if(q.some(a=>a[2]<near)){
    let cut=[];for(let i=0;i<q.length;i++){
     let a=q[i],b=q[(i+1)%q.length];if(a[2]>=near)cut.push(a);
     if((a[2]<near)!==(b[2]<near)){let t=(near-a[2])/(b[2]-a[2]);cut.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])}
    }q=cut
   }
   let points=q.map(screen);if(points.every(a=>a[0]<0)||points.every(a=>a[0]>W)||points.every(a=>a[1]<0)||points.every(a=>a[1]>H))return;
   ctx.beginPath();for(let j=0;j<points.length;j++)ctx[j?'lineTo':'moveTo'](...points[j]);ctx.closePath();
   ctx.fillStyle=col;ctx.fill();
   if(roof&&src.detail){
    // Proyección afín por cubierta para la vista de bajo consumo.
    const {x,y,h}=roof;
    const a=screen(view([x,y,h])),b=screen(view([x+1,y,h])),d=screen(view([x,y+1,h]));
    const sx=(b[0]-a[0])*425/1600,sy=(b[1]-a[1])*425/1600;
    const tx=(d[0]-a[0])*425/1600,ty=(d[1]-a[1])*425/1600;
    const u=x*1600/425+800,v=y*1600/425+800;
    if(Math.abs(sx*ty-tx*sy)>.002){
     ctx.save();ctx.clip();ctx.transform(sx,sy,tx,ty,a[0]-sx*u-tx*v,a[1]-sy*u-ty*v);
     const r=roof.r*4.8+3;
     ctx.drawImage(src.detail,u-r,v-r,2*r,2*r,u-r,v-r,2*r,2*r);ctx.restore()
    }
   }
   if(skin&&points.length===4&&p.length===4&&q.every(v=>v[2]>1)){
    const [A,B,C,D]=points,[a,b,,d]=p,unit=skin==='stone'?12:skin==='brick'?1.34:2.4;
    const sx=unit/(256*Math.max(.2,Math.hypot(b[0]-a[0],b[1]-a[1]))),sy=unit/(256*Math.max(.2,d[2]-a[2]));
    if(Math.abs(B[0]-A[0])>1&&Math.abs(D[1]-A[1])>2){
     ctx.save();ctx.clip();ctx.transform((B[0]-A[0])*sx,(B[1]-A[1])*sx,(D[0]-A[0])*sy,(D[1]-A[1])*sy,A[0],A[1]);
     ctx.globalAlpha*=skin==='lime'?.28:.53;ctx.fillStyle=material(skin);ctx.fill();ctx.restore()
    }
   }
   if(line){ctx.lineWidth=line;ctx.strokeStyle='#55331a42';ctx.stroke()}return true
  }
  const clave=cam.enReposo?[X,Y,Z,f,cam.yaw,cam.tilt,level,W,H,device].join('|'):'';
  if(clave&&clave===claveFondo&&instantanea){
   ctx.drawImage(instantanea,0,0,W,H)
  }else{
  let sky=ctx.createLinearGradient(0,Math.min(0,horizon-H*.73),0,Math.max(1,horizon));
  sky.addColorStop(0,'#5396bf');sky.addColorStop(.65,'#bfdae1');sky.addColorStop(1,'#f6ead1');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // Muestreo inverso de una ortofoto georreferenciada. Se calcula un incremento por línea de pantalla.
  let BW=base.width,BH=base.height,px=new Uint32Array(buf.data.buffer),ratio=W/BW,m=2048/3400,start=BH,tex=ground.pixels,fine=ground.fine;
  if(terrain){
   pintarTerreno((src.malla||src.historica)&&!flight?sueloLocal(X,Y,level):level<2&&(cam.z>=105||src.malla)?relief.light:relief,buf,tex,view,screen,W,H,zbuf,cam.tilt,f,fine);start=0
  }else for(let row=0;row<BH;row++){
   let a=((row+.5)*ratio-mid)/f,den=s+a*c;if(den<=0)continue;
   if(start===BH)start=row;
   let depth=Z/den,dist=depth*(c-a*s),step=ratio*depth/f,x=1024+(X+dist*v-W*.5*depth*u/f)*m,y=1024+(Y-dist*u-W*.5*depth*v/f)*m;
   let tx=u*step*m,ty=v*step*m,fade=clamp((dist-550)/1150,0,1),ix=row*BW;
   for(let j=0;j<BW;j++,x+=tx,y+=ty){
    let val=x>=0&&y>=0&&x<2048&&y<2048?tex[((y|0)<<11)+(x|0)]:0xffc7e0e2;
    if(fine&&x>=896&&y>=896&&x<1152&&y<1152)val=fine[Math.floor((y-896)*6.25)*1600+Math.floor((x-896)*6.25)];
    if(fade>0){let a=1-fade;val=0xff000000|((val&255)*a+fog[0]*fade)|(((val>>8&255)*a+fog[1]*fade)<<8)|(((val>>16&255)*a+fog[2]*fade)<<16)}
    px[ix+j]=val
   }
  }
  if(start<BH){baseCtx.putImageData(buf,0,0);ctx.drawImage(base,0,start,BW,BH-start,0,start*H/BH,W,H-start*H/BH)}
  if(!flight&&!aboveDeck&&!src.malla&&!src.historica){
   if(Math.hypot(X-rx,Y-ry)>22){rx=X;ry=Y;roads=pathDetail(src,X,Y)}
   const asphalt=ctx.createLinearGradient(0,horizon,0,Math.max(horizon+1,H));
   asphalt.addColorStop(0,'#c7beb0');asphalt.addColorStop(.38,'#a39c90');asphalt.addColorStop(1,'#847d72');
   for(let p of roads)face(p.side,'#cfbda2');
   for(let p of roads)for(let e of p.edge)face(e,'#f2dfbe');
   for(let p of roads){
    face(p.lane,asphalt);
    if(p.mark)face(p.mark,'#efe8cf');
    for(let drain of p.drains)face(drain,'#42392e38')
   }
   if(level===2)for(let p of roads)for(let seam of p.seams)face(seam,'#5d534745');
  }
  const range2=flight?(cam.ahorro&&src.malla?390625:1960000):[50176,108900,235225][level];
  const shadowLimit=[42,60,105][level],wallLimit=[460,770,1500][level];
  const edgeLimit=[18,38,90][level],paneLimit=[54,83,176][level];
  const trimLimit=[15,32,54][level],frameLimit=[17,31,44][level];
  let show=[];
  for(const zona of sectores.values()){
   const px=zona.x-X,py=zona.y-Y;
   if(px*px+py*py>(Math.sqrt(range2)+zona.r)**2)continue;
   if(!flight&&px*v-py*u < -zona.r-32)continue;
   for(const b of zona.objetos){
   let dx=b.x-X,dy=b.y-Y,dist2=dx*dx+dy*dy;
   if(dist2>range2||aboveDeck&&b.special)continue;
   if(b.arbusto&&dist2>[324,1024,2601][level])continue;
   if((src.malla||src.historica)&&level<2){
    if(!flight&&b.tree&&dist2>16900)continue;
    if(b.special&&b.r<.18&&dist2>2900)continue;
    if(cam.ahorro&&(b.special&&b.r<.63&&dist2>1600||b.tree&&dist2>(flight?28900:6700)))continue;
    if(cam.ahorro&&flight&&cam.z>=60&&dist2>105625&&!b.special)continue;
    if(cam.ahorro&&flight&&b.special&&b.r<.52&&cam.z>50)continue;
    if(!flight&&dist2>1600&&dx*v-dy*u < -b.r-14)continue
   }
   if(terrain&&b.alt==null)b.alt=b.anchor?(src.id===63?0:relief.height(...b.anchor)):relief.height(b.x,b.y);
   groundZ=terrain?b.alt:0;
   const lo=b.z??0,midZ=(lo+b.h)/2,radius=b.r+Math.abs(b.h-lo)*.5;
   let [x,y,z]=view([b.x,b.y,midZ]);
   if(z<-radius||Math.abs(x)>z*W/(2*f)+radius*2||Math.abs(y)>z*H/(2*f)+radius*2||z>(flight?1450:490))continue;
   if(terrain&&z>1&&!b.special&&!b.tree&&!src.malla){
    const [sx,sy]=screen([x,y,z]),j=Math.floor(sx*BW/W)+Math.floor(sy*BH/H)*BW;
    if(sx>=0&&sy>=0&&sx<W&&sy<H&&zbuf[j]>1/(z-1))continue
   }
   show.push([b,Math.sqrt(dist2),groundZ])
  }
  }
  show.sort((a,b)=>Number(!!b[0].muro)-Number(!!a[0].muro)||b[1]-a[1]);
  // Las sombras se proyectan sobre el suelo, incluidas las aceras, antes de dibujar las casas.
  if(!flight){
   for(const [b,d,alt] of show){
    groundZ=alt;
    if(b.arbusto||d>shadowLimit||src.malla&&d>(level===2?75:35))continue;
    if(b.tree){
     if(!b.shadow)b.shadow=Array.from({length:12},(_,k)=>{
      const a=k*Math.PI/6;
      return [b.x+b.h*(.45+.53*Math.cos(a)),b.y+b.h*(.25+.36*Math.sin(a)),0]
     });
     face(b.shadow,'#2d301d47')
    }else{
     for(let wall of b.faces){
      if(!wall.wall)continue;
      let [a,e]=wall.q;
      if((e[0]-a[0])*.38-(e[1]-a[1])*.70>=0)continue;
      wall.shadow??=[a,e,[e[0]+b.h*.70,e[1]+b.h*.38,0],[a[0]+b.h*.70,a[1]+b.h*.38,0]];
      face(wall.shadow,'#39342e39')
     }
    }
   }
  }
  for(let [b,d,alt] of show){
   groundZ=alt;
   ctx.globalAlpha=clamp(1-(d-(flight?740:205))/(flight?660:280),0,1);if(!ctx.globalAlpha)continue;
   if(b.tree){
    let a=view([b.x,b.y,0]);if(a[2]<.65||b.medido&&!flight&&d<1.6)continue;
    let [x,y]=screen(a),h=f*b.h/a[2];
    if(b.arbusto){
     if(x+h>=0&&x-h<=W&&y>=0&&y-h<=H)ctx.drawImage(matorral(b.n),x-h*.75,y-h,h*1.5,h)
    }else if(flight){
     const ytop=screen(view([b.x,b.y,b.h*.63]))[1],w=h*porteArbol[b.n];
     if(x+w*.5<0||x-w*.5>W||ytop+w<0||ytop-w>H)continue;
     ctx.drawImage(w<82?iconos[b.n]:crowns[b.n],x-w*.5,ytop-w*.43,w,w*.86)
    }else if(x+h*.6>=0&&x-h*.6<=W&&y>=0&&y-h<=H){
     const ancho=h*porteArbol[b.n];
     ctx.drawImage(h<82?iconos[b.n]:crowns[b.n],x-ancho*.5,y-h,ancho,h)
    }
    continue
   }
   for(let side of b.faces){
    let {q,col,l,h}=side,A=q[0],B=q[1];
    if(side.bottom&&Z-groundZ>=b.z)continue;
    if(cam.ahorro&&flight&&!b.special&&side.wall&&d>178&&cam.z>75)continue;
    if(side.cap&&Z-groundZ<b.h)continue;
    if((side.wall||side.side&&!b.special)&&((B[0]-A[0])*(Y-A[1])>=(B[1]-A[1])*(X-A[0])||flight&&d>wallLimit&&cam.z>125))continue;
    if(!b.special&&!side.wall&&!side.side&&Z-groundZ<b.h-.05&&q.length!==4)continue;
    if(!b.special&&!side.wall&&!side.side&&Z-groundZ<b.h&&q.every(a=>a[2]===b.h))continue;
    if(!flight&&side.wall&&d<(level===2?80:36)&&level>0){
     const depth=Math.max(1,view(A)[2]),base=mid+f*(Z*c-(depth-Z*s)*s/c)/depth;
     const shade=ctx.createLinearGradient(0,base,0,base-f*h/depth);
     const brick=parseInt(col.slice(1),16);
     const dim=g=>'rgb('+[(brick>>16)*g,(brick>>8&255)*g,(brick&255)*g].map(Math.round).join(',')+')';
     shade.addColorStop(0,dim(.72));shade.addColorStop(.23,dim(.94));shade.addColorStop(.82,col);shade.addColorStop(1,dim(.81));
     col=shade
    }
    if(b.special&&side.side&&cross2(A,B,[X,Y])>=0&&src.id!==63)continue;
    let skin=null;
    if(level>0&&side.side&&b.special&&(!src.malla||level===2||d<38))skin=src.id===63?'stone':side.albedo==='#ad6249'?'brick':side.albedo==='#403529'||side.albedo==='#4e3725'?'wood':side.albedo==='#f5ecd7'?'lime':null;
    else if(level===2&&d<42&&side.wall)skin='lime';
    if(side.photo&&flight&&terrain){
     if(level<2&&d>185){face(q,col);continue}
     if(level<2&&src.detail){
      const a=view([b.x,b.y,b.h]);
      if(a[2]>Math.max(3,1.8*b.r)){
       const [xo,yo]=screen(a),r=recorteTejado(b,src.detail);
       // Derivada de la proyección en el centro de la cubierta.
       const len=425/1600*f/a[2],ax=a[0]/a[2],ay=a[1]/a[2];
       const sx=len*(u-ax*v*c),tx=len*(v+ax*u*c),sy=-len*v*(s+ay*c),ty=len*u*(s+ay*c);
       const dx=r.x-800-b.x*1600/425,dy=r.y-800-b.y*1600/425;
       ctx.setTransform(device*sx,device*sy,device*tx,device*ty,device*(xo+dx*sx+dy*tx),device*(yo+dx*sy+dy*ty));
       ctx.drawImage(r.tile,0,0);ctx.setTransform(device,0,0,device,0,0);continue
      }
     }
     const {xyz,m}=b.tin;
     if(!side.perfil)side.perfil=Array.from({length:m},(_,j)=>[xyz[3*j]*.01,xyz[3*j+1]*.01,xyz[3*j+2]*.01-b.alt]);
     if(terrain&&level===2){
      const borde=side.perfil;
      for(let j=0;j<m;j++){
       const a=borde[j],c=borde[(j+1)%m];
       if(cross2(a,c,[X,Y])<0)face([[a[0],a[1],b.h],[c[0],c[1],b.h],c,a],'#ccab89')
      }
      face(borde,col,0,null,b)
     }else face(q,col,0,null,b);
     continue
    }
    if(side.lamina&&d<125){
     if(face(q,col))pintarAlzado(ctx,side,view,screen,level===0?1:d<38?4:2);
     continue
    }
    if(!face(q,col,d<edgeLimit?.48:0,skin)||!side.wall||l<1.6||d>paneLimit||flight&&cam.z>54)continue;
    function pane(left,right,low,high,tint){
     let at=(t,z)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,z];
     face([at(left,low),at(right,low),at(right,high),at(left,high)],tint)
    }
    pane(0,1,0,.37,'#95816b');pane(0,1,h-.2,h,'#815439');
    if(d<48&&level>0){
     pane(0,1,h-.48,h-.2,'#48342e30');
     pane(0,1,.37,.41,'#f6e5c4')
    }
    let count=clamp(Math.round(l/(side.church?5:3.4)),1,18),floors=side.church||side.ind?1:clamp(Math.round(h/3.2),1,4);
    for(let n=0;n<count;n++)for(let fl=0;fl<floors;fl++){
     let t=(n+.5)/count,door=n===side.s%count&&fl===0,half=(door?.21:.162)/count,y0=fl*h/floors+(door?0:side.church?4.7:1.04),y1=fl*h/floors+Math.min(side.church?6.7:2.4,h/floors*.84);
     if(d<trimLimit){
      pane(t-half-.13/l,t+half+.12/l,y0-.04,y1+.12,'#e1cfb1');
      if(level>0)pane(t-half-.06/l,t+half+.05/l,y0,y1+.07,'#806453')
     }
     pane(t-half,t+half,y0,y1,door?(side.s%2?'#694735':'#37584e'):'#354d51');
     if(level>0&&d<29){
      if(door){
       for(let j=0;j<4;j++)pane(t-half*.78+j*half*.43,t-half*.73+j*half*.43,.08,y1-.08,'#261e1b5c')
      }else{
       pane(t-half,t+half,y1-.19,y1,'#243635');
       pane(t-half,t+half,y0,y0+.3,'#628384')
      }
     }
     if(d<46&&door){
      let base=y0+.12;
      pane(t-half*.85,t+half*.85,base,base+.14,'#48382e');pane(t-.017,t+.017,base,Math.max(base,y1-.15),'#4c4031');
      pane(t+half*.65,t+half*.83,.95,1.04,'#dec189')
     }
     if(src.malla&&!door&&d<28&&level>0){
      const wd=half*2/6;
      for(let j=1;j<=5;j++)pane(t-half+wd*j-.01/l,t-half+wd*j+.01/l,y0,y1,'#433732')
     }
     if(d<frameLimit&&!door){pane(t-.035/l,t+.035/l,y0,y1,'#deceaa');pane(t-half,t+half,y1-.42,y1-.36,'#deceaa');pane(t-half-.08/l,t+half+.08/l,y0-.08,y0,'#a87954');
      if(!side.church&&side.s%3){pane(t-half*1.52,t-half*1.04,y0,y1,'#4e6960');pane(t+half*1.04,t+half*1.52,y0,y1,'#4e6960')}}
    }
   }
  }
  ctx.globalAlpha=1;
  if(aboveDeck){
   // La losa oculta la cara de aguas abajo. Dibujarla después de la ladera lejana.
   groundZ=0;
   const path=(x,y,z)=>[x*.875174-y*.483807,3+x*.483807+y*.875174,z];
   const strip=(a,b,c,d,z,t,col)=>face([path(a,c,z),path(b,c,z),path(b,d,t),path(a,d,t)],col);
   const asphalt=ctx.createLinearGradient(0,horizon,0,Math.max(horizon+1,H));
   asphalt.addColorStop(0,'#c7beb0');asphalt.addColorStop(.38,'#a39c90');asphalt.addColorStop(1,'#68645e');
   strip(-147.5,147.5,-4.46,4.46,0,0,asphalt);
   for(const j of [-1,1]){
    strip(-147.5,147.5,3.54*j,4.46*j,.095,.095,'#cabca7');
    strip(-147.5,147.5,3.54*j,3.54*j,0,.095,'#665e56');
    strip(-147.5,147.5,3.23*j,3.32*j,.01,.01,'#f1e8cc');
    strip(-147.5,147.5,4.075*j,4.075*j,.095,.89,j===1?'#c4b8a4':'#958675');
    strip(-147.5,147.5,4.075*j,4.425*j,.89,.89,'#e1d8be');
    for(let i=-144;i<=144;i+=8){
     strip(i,i+.04,4.075*j,4.075*j,.1,.89,'#56493a77');
     strip(i,i+.04,4.075*j,4.425*j,.89,.89,'#56493a77')
    }
   }
  }
  claveFondo=clave;
  if(clave){
   instantanea??=document.createElement('canvas');
   instantanea.width=canvas.width;instantanea.height=canvas.height;
   instantanea.getContext('2d',{alpha:false}).drawImage(canvas,0,0)
  }
  }
  for(const a of cam.gente||[]){
   groundZ=terrain?relief.height(a.x,a.y):0;
   const base=view([a.x,a.y,.035]);
   if(base[2]<1.4||Math.abs(base[0])>base[2]*W/(2*f)+1)continue;
   if(figura){
    const lejano=base[2]>(level===0?15:30);
    if(lejano){
     // Una pose ya proyectada para un peatón lejano se puede reutilizar brevemente.
     const paso=(a.phase/Math.PI*6|0),dir=Math.round(giroCorto(a.yaw-cam.yaw)*6);
     const clave=a.id+' '+paso+' '+dir+' '+Math.round(cam.tilt*6)+' '+(a.stride>.5);
     let ficha=peatones.get(a.id);
     if(!ficha||ficha.clave!==clave){
      const c=ficha?.c||document.createElement('canvas');c.width=74;c.height=92;
      const g=c.getContext('2d');
      figura(g,74,92,{...cam,quality:0,avatar:a},[0,1.02,10],400);
      ficha={clave,c};peatones.set(a.id,ficha)
     }
     const w=74*f/(40*base[2]),h=92*f/(40*base[2]),[x,y]=screen(base);
     ctx.drawImage(ficha.c,x-w*.5,y-h*.94,w,h)
    }else pintarPersona(a,view,face,0,()=>figura(ctx,W,H,{...cam,quality:0,avatar:a},base,f),ctx,screen)
   }
  }
  if(cam.auto){
   const {x,y,yaw,tipo}=cam.auto;
   groundZ=terrain?relief.height(x,y):0;
   const c=Math.cos(yaw),s=Math.sin(yaw);
   // Contacto difuso de las ruedas y proyección del chasis en dirección del sol.
   const tractor=tipo==='tractor';
   const forma=tractor?[[-.42,-1.72],[.42,-1.72],[.45,-1.33],[.92,-1.29],[.85,-.86],[.48,-.62],[.68,.22],[.99,.56],[1,1.58],[.62,1.78],[-.62,1.78],[-1,1.55],[-.97,.5],[-.43,.12],[-.41,-.82],[-.91,-.9],[-.91,-1.4],[-.42,-1.47]]:[[-.77,-2],[.73,-2],[.94,-1.52],[.96,1.45],[.8,2],[-.77,2],[-.95,1.57],[-.98,-1.65]];
   for(const g of [1.13,1.05,.96,.82]){
    face(forma.map(([u,v])=>[x+(c*u-s*v)*g+.35,y+(s*u+c*v)*g+.22,.02]),'#241e182e')
   }
   for(const lado of [-1,1])for(const eje of [-1.24,tractor?1.05:1.24]){
    face(Array.from({length:14},(_,j)=>{
     const u=lado*.8+.23*Math.cos(j*Math.PI/7),v=eje+.4*Math.sin(j*Math.PI/7);
     return [x+c*u-s*v,y+s*u+c*v,.03]
    }),'#1a191664')
   }
   garaje.get(tipo)?.(ctx,W,H,cam,view([x,y,.04]),f)
  }
  if(cam.avatar){groundZ=terrain?relief.height(cam.avatar.x,cam.avatar.y):0;pintarPersona(cam.avatar,view,face,level,figura?()=>figura(ctx,W,H,cam,view([cam.avatar.x,cam.avatar.y,0]),f):null,ctx,screen)}
  if(flight&&!cam.orbit){groundZ=0;if(figura)figura(ctx,W,H,cam,cam.nave?view([cam.nave.x,cam.nave.y,cam.nave.h]):null,f);else aircraft(ctx,W,H,cam)}else if(flight)return;
  else if(level===2){
   let x=197;ctx.globalAlpha=.13;
   for(let j=0;j<2800;j++){x=x*16807%2147483647;let px=x%W;x=x*16807%2147483647;let py=(x%H)*.28+H*.72;
    if(py>mid-f*Math.tan(cam.tilt)){ctx.fillStyle=j%2?'#e8e4d7':'#4a4237';ctx.fillRect(px,py,1.6,.9)}
   }ctx.globalAlpha=1
  }
 }
 return {draw,cargarPersona,relief,trees,matorrales,ground:()=>ground.tile,detail:()=>ground.detail,update(w){claveFondo='';ground=buildSurface(src,buildings,photo,w,flight)},dispose(reset=true){terminado=true;figura=instantanea=null;if(reset)canvas.width=1;base.width=1;ground=null}}
}

// Avioneta de ala alta, cámara de seguimiento. Ejes locales de alabeo y cabeceo.
function aircraft(ctx,W,H,cam){
 const faces=[],white='#faf4df',red='#b04026',blue='#18434a',tau=Math.PI*2;
 function vertex([x,y,z]){
  let cos=Math.cos(cam.bank),sin=Math.sin(cam.bank),a=x*cos+z*sin,b=z*cos-x*sin,t=cam.tilt*.73+cam.climb;
  let v=y*Math.sin(t)+b*Math.cos(t),d=22+y*Math.cos(t)-b*Math.sin(t),f=Math.min(W*.53,H*.88);
  return [W/2+a*f/d,H*.67-v*f/d,d]
 }
 const add=(q,color)=>{let p=q.map(vertex);faces.push([p,color,p.reduce((a,t)=>a+t[2],0)/p.length])};
 function box(x,y,z,w,l,h,col){
  let base=[[x-w/2,y-l/2,z],[x+w/2,y-l/2,z],[x+w/2,y+l/2,z],[x-w/2,y+l/2,z]],top=base.map(([a,b])=>[a,b,z+h]);
  add(top,col);add([base[0],base[1],top[1],top[0]],col===red?'#8f331f':'#9e9682');
  for(let i of [1,3])add([base[i],base[(i+1)%4],top[(i+1)%4],top[i]],col)
 }
 const ring=(y,w,h,z)=>Array.from({length:10},(_,i)=>[Math.cos(tau*i/10)*w,y,z+Math.sin(tau*i/10)*h]);
 let body=[ring(-4,.13,.22,.07),ring(-1.35,.61,.58,0),ring(-.5,.69,.78,0),ring(1,.66,.68,0),ring(2,.52,.45,-.03),ring(2.6,.38,.38,-.04)];
 for(let j=1;j<body.length;j++)for(let k=0;k<10;k++){
  let a=body[j-1],b=body[j],next=(k+1)%10;
  add([a[k],a[next],b[next],b[k]],k===0||k===4?red:k>4?'#a69882':j>1&&j<=4?blue:white)
 }
 box(0,.27,.68,10.8,1.51,.13,white);box(0,-3.23,.1,3.8,.87,.1,white);
 for(let side of [-1,1]){
  let x=side*5;
  box(x,.27,.68,.74,1.54,.15,red);box(side*4.38,.27,.7,.14,1.54,.15,blue);
  box(side*1.7,-3.25,.1,.4,.87,.13,red);
  add([[side*.5,.3,-.56],[side*3,.3,.68],[side*3.1,.3,.68],[side*.61,.3,-.56]],'#3e443c');
  box(side*.95,.3,-1.03,.22,.59,.43,'#38352f');
  add([[0,-3.98,.08],[0,-3.47,1.56],[0,-2.95,1.56],[0,-1.98,.08]].map(([x,y,z])=>[x+side*.05,y,z]),red)
 }
 add([[-.05,-3.47,1.55],[.05,-3.47,1.55],[.05,-3.98,.06],[-.05,-3.98,.06]],'#7d2814');
 for(const [p,col] of faces.sort((a,b)=>b[2]-a[2])){
  ctx.beginPath();for(let i=0;i<p.length;i++)ctx[i?'lineTo':'moveTo'](p[i][0],p[i][1]);ctx.closePath();
  ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#402b1938';ctx.lineWidth=.75;ctx.stroke()
 }
}

// El arbolado es una interpretación de las manchas verdes de la ortofoto. Nunca se usa como inventario.
function grove(surface,src){
 const out=[],pix=surface.pixels;
 // Índice de tramos cercanos para excluir las calzadas del arbolado.
 const cells=new Map(),cell=x=>Math.floor(x/32);
 for(const p of src.roads)for(let k=1;k<p.length;k++){
  const [x,y]=p[k-1],u=p[k][0]-x,v=p[k][1]-y,len=u*u+v*v;
  if(len<.1)continue;
  const segment={x,y,u,v,len};
  for(let ix=cell(Math.min(x,x+u)-4);ix<=cell(Math.max(x,x+u)+4);ix++)
  for(let iy=cell(Math.min(y,y+v)-4);iy<=cell(Math.max(y,y+v)+4);iy++){
   const key=ix+iy*2048;
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(segment)
  }
 }
 function onRoad(X,Y){
  const segs=cells.get(cell(X)+2048*cell(Y));
  return segs?.some(({x,y,u,v,len})=>{
   const t=clamp(((X-x)*u+(Y-y)*v)/len,0,1);
   return (X-x-t*u)**2+(Y-y-t*v)**2<3.6**2
  })
 }
 const isLeaf=v=>{let r=v&255,g=(v>>8)&255,b=(v>>16)&255;return g<133&&g>34&&g-r>2&&g-b>8&&b<r+6};
 let seed=783;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let iy=685;iy<1363;iy+=5)for(let ix=685;ix<1363;ix+=5){
  const u=ix+Math.floor(rand()*3),v=iy+Math.floor(rand()*3),j=v*2048+u;
  if(!isLeaf(pix[j])||isLeaf(pix[j+7])&&isLeaf(pix[j-7])||![1,-1,2048,-2048].some(a=>isLeaf(pix[j+a])))continue;
  const x=(u-1024)*3400/2048,y=(v-1024)*3400/2048;
  if(Math.hypot(x,y)>570||onRoad(x,y))continue;
  out.push({tree:true,x,y,h:3.3+rand()*3.8,r:3,n:Math.floor(rand()*6)})
 }
 return out
}
function crown(s){
 let tile=document.createElement('canvas'),g=tile.getContext('2d');tile.width=144;tile.height=174;
 let seed=s+461;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 g.lineCap='round';g.strokeStyle='#574732';
 for(let j=0;j<7;j++){
  g.lineWidth=j?3:8;g.beginPath();g.moveTo(73,170);g.lineTo(72,113);g.lineTo(35+rand()*75,53+rand()*35);g.stroke()
 }
 for(let j=0;j<160;j++){
  let a=rand()*Math.PI*2,r=Math.sqrt(rand()),x=69+Math.cos(a)*53*r,y=67+Math.sin(a)*48*r;
  let c=18+18*rand()+9*(73-y)/55+5*(78-x)/62;
  g.fillStyle='hsl('+(74+s*3+12*rand())+' 29% '+c+'%)';g.beginPath();g.ellipse(x,y,7+rand()*8,8+rand()*8,rand(),0,Math.PI*2);g.fill()
 }
 return tile
}
function pathDetail(src,x,y){
 const ways=[];
 for(let p of src.roads){
  if(!/urbana|carretera|residential|living_street|pedestrian/.test(p.kind))continue;
  for(let n=1;n<p.length;n++){
   let a=p[n-1],b=p[n],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v);
   if(l<.4||Math.hypot(x-(a[0]+b[0])/2,y-(a[1]+b[1])/2)>l/2+85)continue;
   let w=/carretera/.test(p.kind)?3.35:2.55;
   const point=(d,t)=>[a[0]+(v*d+u*t)/l,a[1]+(-u*d+v*t)/l,0];
   const band=(m,k,start=-.25,end=l+.25)=>[point(m,start),point(k,start),point(k,end),point(m,end)];
   const seams=[],drains=[band(-w+.14,-w+.29),band(w-.29,w-.14)];
   // Juntas de la acera ancladas al eje de calle.
   for(let t=0;t<l;t+=2.2){
    if(Math.abs(x-a[0]-u*t/l)>32||Math.abs(y-a[1]-v*t/l)>32)continue;
    seams.push(band(-w-1.08,-w,t,t+.025),band(w,w+1.08,t,t+.025))
   }
   ways.push({seams,drains,side:band(-w-1.08,w+1.08),lane:band(-w,w),edge:[band(-w,-w+.14),band(w-.14,w)],mark:l>4&&w>3?band(-.07,.07,l*.32,l*.68):null})
  }
 }
 return ways
}
