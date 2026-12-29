function visitPage(i,flight){
 const d=lugares[i],r=d.tipo?'obra/'+red.indexOf(d):'pueblo/'+i;
 return wrap(`<div class="sectionhead compact vhead"><h1>${d.name}</h1>${btn(r,'Abrir ficha','book','bare')}</div>
 <div class="toolbar tripnav"><select id="where" aria-label="Destino de la visita">${destino(i)}</select>
 ${btn('visita/'+i,'A pie','people',flight?'outline':'solid')}${btn('vuelo/'+i,'Avioneta','cube',flight?'solid':'outline')}
 ${btn('atlas/'+i,'Mapa','map','bare')}${btn('vuelos/'+i,'Ortofotos','layers','bare')}${d.tipo?'':btn('3d/'+i,modelos[i]?'Maqueta':'Vista orbital','cube','bare')}</div>
 <div id="explore" class="explore"><canvas id="pov" tabindex="0" aria-label="${flight?'Vuelo con avioneta':'Recorrido en primera persona'}. Usa las flechas o los mandos de pantalla."></canvas>
 <div class="hud"><b id="callout">${flight?'Avioneta':'A pie'} · ${d.name}</b><span id="instrument"></span></div>
 <button id="enlarge" title="Ampliar la visita" aria-label="Alternar pantalla completa">⛶</button>
 <button id="minimap" aria-label="Cambiar de posición en el plano"><canvas id="radar" width="320" height="320"></canvas><span>N</span></button>
 <div class="deck"><button data-key="ArrowLeft" aria-label="Girar a la izquierda">←</button><button data-key="ArrowUp" aria-label="${flight?'Ganar altura':'Avanzar'}">↑</button><button data-key="ArrowRight" aria-label="Girar a la derecha">→</button><button data-key="ArrowDown" aria-label="${flight?'Perder altura':'Retroceder'}">↓</button></div>
 <div class="pilot">${flight?'<button id="start">Volar</button><button id="orbit">Dar una vuelta</button>':'<button id="walk">Caminar</button>'}<button id="origin">Centrar</button></div>
 <div id="busy" role="status">Cargando edificios y vías…</div>
 <div class="flightcredit">© IGN · BTN y PNOA · CC BY 4.0 scne.es</div></div>
 <div class="tripinfo"><label><input id="showwater" type="checkbox" checked> Resaltar el agua</label><span id="report" role="status"></span></div>
 <div class="columns"><div><h2>${flight?'Pilota la avioneta':'Pasea por las calles'}</h2><p>${flight?'Pulsa Volar para avanzar. Gira a izquierda o derecha con las flechas y cambia la altura con ↑ y ↓. Con + y − regulas la velocidad. Dar una vuelta activa el vuelo circular con la cámara dirigida al centro.':'Usa ↑ y ↓ para caminar y ← y → para girar. Con W, A, S y D puedes avanzar, desplazarte de lado y retroceder. Si pulsas Caminar, avanzarás hasta que pares o encuentres una fachada.'} Arrastra para mirar. Toca el plano para cambiar de posición.</p><div id="stops" class="actions"></div></div>
 <div><h2>${d.zona}</h2><p>${d.texto||d.arquitectura}</p><small>Vista del entorno actual sobre una base plana. Fachadas, cubiertas, alturas y vegetación aproximadas. El color azul destaca trazados de agua de la cartografía actual, que incluye obras de distintas épocas.</small>
 ${refs('ign',d.tipo?refObra(d):d.fuentes.slice(0,1))}</div></div>
 ${obrasDe(d)}`)
}
const cacheViajes=new Map();
async function terrain(i,signal){
 if(cacheViajes.has(i))return cacheViajes.get(i);
 const d=lugares[i],w=3400/Math.cos(d.lat*Math.PI/180);
 const aerial=new Promise(ok=>{
  const img=new Image();img.crossOrigin='anonymous';
  const cancel=()=>{img.onload=null;img.src='';ok(null)};
  img.onload=()=>{signal.removeEventListener('abort',cancel);ok(img)};img.onerror=()=>{signal.removeEventListener('abort',cancel);ok(null)};
  signal.addEventListener('abort',cancel,{once:true});
  img.src=wms(false,...coords(d),w,w,2020,2020)
 });
 let map=await actuales(i,signal,950,true);map.ign=true;
 if(!map.tiles||!map.polys.length&&!d.tipo){let alternative=await actuales(i,signal,950);if(alternative.polys.length>map.polys.length||!map.tiles)map=alternative}
 const data={src:map,photo:await aerial};
 if(!signal.aborted&&!map.partial&&map.tiles&&data.photo){if(cacheViajes.size>=3)cacheViajes.delete(cacheViajes.keys().next().value);cacheViajes.set(i,data)}
 return data
}
function setupVisit(i,flight){
 const site=lugares[i],canvas=$('#pov'),panel=$('#explore'),busy=$('#busy'),report=$('#report'),keys=new Set(),radar=$('#radar'),ctl=new AbortController();
 let alive=true,engine=null,task=0,raf=0,prev=0,src,bodies,drag,auto=false,orbit=false,vel=33,ring=0,cam,home,dirty=true,lastRead=0,angle=0;
 const water=$('#showwater'),speed=flight?$('#start'):$('#walk');
 const go=(x,y)=>{let way=nearWay(src.roads,x,y,true);if(way.dist>120)way=nearWay(src.roads,x,y);return way.dist<200?way:{x,y,yaw:0,title:''}};
 function blocked(x,y){
  return bodies.some(b=>Math.abs(x-b.x)<b.r+.2&&Math.abs(y-b.y)<b.r+.2&&inShape(b.p,x,y))
 }
 function openPosition(x,y){
  let road=go(x,y);
  if(!blocked(road.x,road.y))return road;
  for(let k=1;k<=15;k++)for(let a of [0,Math.PI,Math.PI/2,-Math.PI/2]){
   let X=road.x+k*Math.cos(a),Y=road.y+k*Math.sin(a);
   if(!blocked(X,Y))return {...road,x:X,y:Y}
  }
  return road
 }
 function pilot(on,circle=false){
  auto=on;orbit=circle;speed.textContent=on?(flight?'Pausa':'Parar'):(flight?'Volar':'Caminar');
  if(flight){$('#orbit').setAttribute('aria-pressed',orbit);$('#orbit').textContent=orbit?'Vuelo libre':'Dar una vuelta'}
  refresh()
 }
 function reset(){
  if(!engine)return;
  home=openPosition(0,0);
  cam={x:flight?0:home.x,y:flight?350:home.y,z:flight?235:1.68,yaw:flight?0:home.yaw,tilt:flight?.58:.035,bank:0,climb:0};
  vel=33;angle=ring=0;keys.clear();pilot(false);lastRead=-500
 }
 function relocate(x,y){
  if(!engine)return;
  pilot(false);x=clamp(x,-830,830);y=clamp(y,-830,830);
  if(flight){cam.x=x;cam.y=y;cam.yaw=Math.atan2(-x,y)||0;cam.tilt=clamp(Math.atan2(cam.z,Math.hypot(x,y)),.22,1.3)}
  else {let point=openPosition(x,y);cam.x=point.x;cam.y=point.y;cam.yaw=point.yaw}
  angle=0;lastRead=-500;refresh()
 }
 function refresh(){dirty=true;if(alive&&engine&&!raf)raf=requestAnimationFrame(tick)}
 function instruments(){
  const m=radar.getContext('2d'),size=flight?2020:450,scale=320/size,mx=flight?0:cam.x,my=flight?0:cam.y;
  m.save();m.clearRect(0,0,320,320);m.translate(160,160);m.scale(scale,scale);m.translate(-mx,-my);
  m.drawImage(engine.ground(),-1700,-1700,3400,3400);
  m.strokeStyle='#fffae7bc';m.lineWidth=1.5/scale;
  for(const p of src.roads){m.beginPath();p.forEach(([a,b],j)=>m[j?'lineTo':'moveTo'](a,b));m.stroke()}
  if(water.checked)for(const w of src.water)if(w.line&&!w.buried){m.lineWidth=3.8/scale;m.strokeStyle=w.kind.includes('presa')?'#ffd788':'#53e5ff';m.beginPath();w.p.forEach(([a,b],j)=>m[j?'lineTo':'moveTo'](a,b));m.stroke()}
  m.translate(cam.x,cam.y);m.scale(1/scale,1/scale);m.rotate(cam.yaw+angle);
  m.fillStyle='#ffefb266';m.beginPath();m.moveTo(0,0);m.lineTo(-56,-90);m.lineTo(56,-90);m.fill();
  m.beginPath();m.moveTo(0,-21);m.lineTo(15,14);m.lineTo(0,9);m.lineTo(-15,14);m.closePath();m.fillStyle='#c13e19';m.fill();m.lineWidth=4;m.strokeStyle='#fffbe7';m.stroke();m.restore();
  let label=flight?site.name:nearWay(src.roads,cam.x,cam.y);
  $('#callout').textContent=flight?label:(label.dist<18&&label.title?label.title:site.name);
  let bearing=(Math.round((cam.yaw+angle)*180/Math.PI)%360+360)%360;
  $('#instrument').textContent=(flight?Math.round(cam.z)+' m  ·  '+(auto?Math.round(vel*3.6):0)+' km/h':Math.round(Math.hypot(cam.x-home.x,cam.y-home.y))+' m del inicio')+'  ·  '+String(bearing).padStart(3,'0')+'°';
 }
 function tick(t){
  raf=0;if(!engine||!alive)return;
  let dt=prev?Math.min(.12,(t-prev)/1e3):.025;prev=t;
  const key=(...codes)=>codes.some(k=>keys.has(k))?1:0;
  let turn=key('ArrowRight')-key('ArrowLeft'),rise=key('ArrowUp','w')-key('ArrowDown','s'),step=key('d')-key('a');
  if(flight)turn+=step;
  if(orbit){
   if(turn){cam.yaw+=angle;angle=0;pilot(true)}
   else{
    ring+=dt*vel/360;cam.x=Math.sin(ring)*360;cam.y=Math.cos(ring)*360;
    cam.yaw=-ring;angle=0;cam.tilt=Math.atan2(cam.z,360);cam.bank=0;
   }
  }
  if(!orbit){
   cam.yaw+=turn*dt*(flight?.77:1.56);
   cam.bank+=(turn*.41-cam.bank)*Math.min(1,dt*6);
   let dist=flight?(auto?vel:0):(rise||+auto)*(key('shift')?6.6:3.85),lat=flight?0:step*3.3;
   let dx=dt*(dist*Math.sin(cam.yaw)+lat*Math.cos(cam.yaw)),dy=dt*(-dist*Math.cos(cam.yaw)+lat*Math.sin(cam.yaw));
   if(Math.max(Math.abs(cam.x+dx),Math.abs(cam.y+dy))>882){
    pilot(false);cam.yaw=Math.atan2(-cam.x,cam.y);angle=0
   }else if(flight){cam.x+=dx;cam.y+=dy}
   else {
    let oldX=cam.x,oldY=cam.y;
    if(!blocked(cam.x+dx,cam.y))cam.x+=dx;
    if(!blocked(cam.x,cam.y+dy))cam.y+=dy;
    if(auto&&oldX===cam.x&&oldY===cam.y)pilot(false)
   }
  }
  if(flight){cam.z=clamp(cam.z+dt*rise*52,36,560);cam.climb+=(rise*.24-cam.climb)*Math.min(1,dt*5)}
  if(dirty||keys.size||auto||Math.abs(cam.bank)>.005||Math.abs(cam.climb)>.005){
   engine.draw({...cam,yaw:cam.yaw+angle,orbit});
   if(dirty||t-lastRead>140){instruments();lastRead=t}dirty=false;
   if(auto||keys.size||Math.abs(cam.bank)>.005||Math.abs(cam.climb)>.005)raf=requestAnimationFrame(tick)
  }
  if(!raf)prev=0
 }
 const arrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 function keydown(e){
  if(e.key==='Escape')panel.classList.remove('expanded');if(!engine||e.target.matches('input,select,button,textarea')||$('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
  let k=e.key.length===1?e.key.toLowerCase():e.key;
  if([...arrows,'w','a','s','d','Shift',' ','+','=','-'].includes(k)){
   e.preventDefault();if(k===' '){if(!e.repeat)pilot(!auto);return}
   if(k==='+'||k==='='||k==='-'){vel=clamp(vel+(k==='-'?-5:5),15,68);refresh();return}
   keys.add(k==='Shift'?'shift':k);refresh()
  }
 }
 function keyup(e){keys.delete(e.key.length===1||e.key==='Shift'?e.key.toLowerCase():e.key);refresh()}
 function pause(){keys.clear();if(engine)pilot(false)}
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',pause);
 $('#where').onchange=e=>location.hash=(flight?'vuelo/':'visita/')+e.target.value;
 $('#origin').onclick=()=>{reset();canvas.focus({preventScroll:true})};
 speed.onclick=()=>{if(engine){pilot(!auto);canvas.focus({preventScroll:true})}};
 if(flight)$('#orbit').onclick=()=>{if(!engine)return;ring=Math.atan2(cam.x,cam.y);angle=0;pilot(true,!orbit);canvas.focus({preventScroll:true})};
 for(let a of $$('[data-key]')){
  a.onpointerdown=e=>{if(!engine)return;e.preventDefault();a.setPointerCapture(e.pointerId);keys.add(a.dataset.key);refresh()};
  a.onlostpointercapture=a.onpointerup=a.onpointercancel=()=>{keys.delete(a.dataset.key);refresh()};
  a.onclick=e=>{if(e.detail||!engine)return;keys.add(a.dataset.key);refresh();setTimeout(()=>{keys.delete(a.dataset.key);refresh()},160)}
 }
 canvas.onpointerdown=e=>{if(!engine)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];canvas.focus({preventScroll:true})};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.onpointermove=e=>{if(!drag)return;if(orbit)pilot(false);let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];cam.yaw-=dx*.006;cam.tilt=clamp(cam.tilt-dy*.004,flight?.09:-.78,flight?1.39:.85);refresh()};
 $('#minimap').onclick=e=>{if(!engine)return;let r=radar.getBoundingClientRect(),size=flight?2020:450;relocate((flight?0:cam.x)+((e.clientX-r.left)/r.width-.5)*size,(flight?0:cam.y)+((e.clientY-r.top)/r.height-.5)*size)};
 water.onchange=()=>{if(engine){engine.update(water.checked);refresh()}};
 $('#enlarge').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();return}if(panel.classList.contains('expanded')){panel.classList.remove('expanded');return}
  try{await panel.requestFullscreen()}catch{panel.classList.add('expanded')}};
 let obs=new ResizeObserver(refresh);obs.observe(panel);
 async function load(){
  const t=++task,timer=setTimeout(()=>ctl.abort(),16000);
  try{
   let data=await terrain(i,ctl.signal);clearTimeout(timer);if(!alive||t!==task)return;
   src=data.src;
   if(!src.tiles&&!data.photo)throw Error('datos');
   bodies=meshTown(src);engine=createScene(canvas,src,bodies,data.photo,water.checked,flight);
   let count=src.water.filter(w=>/ACEQUIA/.test(w.sub)&&!w.buried&&w.p.some(([u,v])=>Math.max(Math.abs(u),Math.abs(v))<950)).length;
   report.textContent=bodies.length+' volúmenes · '+count+' tramos de acequia'+(data.photo?' · PNOA':' · Sin ortofoto')+(src.partial?' · Cobertura parcial':'')+(bodies.length?'':' · Sin huellas de edificios');
   if(!src.ign)$('.flightcredit').innerHTML='© OpenStreetMap · OpenFreeMap · PNOA © IGN';
   const marks=[],seen=new Set();
   function mark(label,x,y){
    if(!label||seen.has(label)||Math.max(Math.abs(x),Math.abs(y))>820)return;
    seen.add(label);marks.push({label,x,y})
   }
   for(let b of src.polys)if(b.title&&b.kind.includes('edi_rel'))mark(b.title,...centerOf(b.p));
   for(let w of src.water.filter(w=>w.title&&!w.buried))mark(w.title,...w.p[Math.floor(w.p.length/2)]);
   for(let p of src.roads.filter(p=>p.title&&p.kind.includes('urbana')).sort((a,b)=>Math.hypot(...centerOf(a))-Math.hypot(...centerOf(b))))mark(p.title,...p[Math.floor(p.length/2)]);
   for(let m of marks.slice(0,5)){let a=document.createElement('button');a.className='btn outline';a.textContent=m.label;a.onclick=()=>{relocate(m.x,m.y);if(flight){cam.x=m.x;cam.y=m.y+(m.y>580?-220:220);cam.tilt=Math.atan2(cam.z,220);cam.yaw=m.y>580?Math.PI:0}panel.scrollIntoView({block:'center'});canvas.focus({preventScroll:true})};$('#stops').appendChild(a)}
   busy.hidden=true;reset()
  }catch(e){if(!alive)return;busy.innerHTML='No se ha podido abrir este entorno. <button id="again" class="btn outline">Reintentar</button>';$('#again').onclick=route}
  finally{clearTimeout(timer)}
 }
 load();cleanup=()=>{alive=false;ctl.abort();cancelAnimationFrame(raf);obs.disconnect();engine?.dispose();engine=null;window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',pause)}
}
