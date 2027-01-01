let cambioEscena=null,franjaVida=0;
function visitPage(i,flight,ruta=null){
 const ctx=contextoVisita(i,flight),{epoca,vehiculo:tipo,sufijo}=ctx;
 const pasado=epoca!==2;
 const vehiculo=tipo==='tractor'?'Tractor':tipo==='turismo'?'Turismo':tipo?'Camioneta':'';
 const calle=paseos[i]&&!tipo&&!pasado;
 const suffix=(ruta?'/r'+ruta.id:'')+sufijo;
 const d=lugares[i],r=d.tipo?'obra/'+red.indexOf(d):'pueblo/'+i;
 const herramientas=`<div class="escala">${flight||tipo?'':'<div class="camaras" role="group" aria-label="Cámara a pie"><button data-persona="1">Primera persona</button><button data-persona="3">Tercera persona</button></div>'}
 ${pilotos[i]&&epoca&&!tipo?'<button id="mirador" class="btn outline">'+pilotos[i].nombre+'</button>':''}
 ${i===63&&flight?'<button id="compuertas" class="btn outline">Aliviadero y centrales</button>':''}${pilotos[i]?.plaza&&epoca&&!tipo?'<button id="plaza" class="btn outline">Ayuntamiento</button>':''}${i===44&&epoca&&!tipo?btn('visita/44/nucleo/casas','Seis viviendas','people'):''}${leerPaisaje(i)}${pasado?'':descargaModelo(i)}<small id="renderer">Vista ligera</small></div>`;
 return wrap(`<div class="sectionhead compact vhead"><h1>${d.name}</h1>${btn(r,'Abrir ficha','book','bare')}</div>
 <div class="toolbar tripnav"><select id="where" aria-label="Destino de la visita">${destino(i)}</select>
 <div class="formasViaje">${btn('visita/'+i+suffix,'A pie','people',flight||tipo?'outline':'solid')}${i<63&&epoca?btn('visita/'+i+suffix+'/turismo','Turismo','',tipo==='turismo'?'solid':'outline')+btn('visita/'+i+suffix+'/camioneta','Camioneta','',tipo==='camioneta'?'solid':'outline')+btn('visita/'+i+suffix+'/tractor','Tractor','',tipo==='tractor'?'solid':'outline'):''}${btn('vuelo/'+i+suffix,'Avioneta','cube',flight?'solid':'outline')}</div>
 <select id="modoMovil" aria-label="Forma de desplazarse">${[['','A pie'],...(i<63&&epoca?[['turismo','Turismo'],['camioneta','Camioneta'],['tractor','Tractor']]:[]),['vuelo','Avioneta']].map(([key,label])=>`<option value="#${key==='vuelo'?'vuelo':'visita'}/${i}${suffix}${key&&key!=='vuelo'?'/'+key:''}" ${key===(flight?'vuelo':tipo)?'selected':''}>${label}</option>`).join('')}</select>
 ${btn('atlas/'+i,'Mapa','map','bare')}${btn('vuelos/'+i,'Ortofotos','layers','bare')}${d.tipo?'':btn('3d/'+i,modelos[i]?'Maqueta':'Vista orbital','cube','bare')}${btn('rutas','Rutas','map','bare')}</div>
 ${guia(i,ruta,flight)}
 ${panelVida(i,flight,ctx)}${calle?barraPaseo(i,flight):ctx.hay?'':herramientas}
 ${flight&&!pasado?`<div class="flytime" aria-label="Ortofotos históricas"><span>Ortofotos</span><button data-era="-1" aria-pressed="true">Actual</button>${series.map(([year,name],n)=>`<button data-era="${n}" title="${name}" aria-pressed="false">${year}</button>`).join('')}</div>`:''}
 <div id="explore" class="explore"><canvas id="gpu" hidden aria-hidden="true"></canvas><canvas id="pov" tabindex="0" aria-label="${flight?'Vuelo con avioneta':tipo?'Conducción':'Paseo en primera o tercera persona'}. Usa las flechas o los mandos de pantalla."></canvas>
 <div class="hud"><b id="callout">${flight?'Avioneta':vehiculo||'A pie'} · ${d.name}</b><span id="instrument"></span></div>
 <button id="enlarge" title="Ampliar la visita" aria-label="Alternar pantalla completa">⛶</button>
 <button id="minimap" aria-label="Cambiar de posición en el plano"><canvas id="radar" width="320" height="320"></canvas><span>N</span></button>
 <div class="deck timon" aria-label="Mando direccional" role="group"><button data-key="ArrowLeft" aria-label="Girar a la izquierda">‹</button><button data-key="ArrowUp" aria-label="${flight?'Ganar altura':'Avanzar'}">⌃</button><button data-key="ArrowRight" aria-label="Girar a la derecha">›</button><button data-key="ArrowDown" aria-label="${flight?'Perder altura':'Retroceder'}">⌄</button><i aria-hidden="true"></i></div>
 ${tipo?`<div class="ritmos"><div class="velocidades" role="group" aria-label="Velocidad del vehículo">${['Despacio','Normal','Rápido'].map((t,j)=>`<button data-ritmo="${j}" aria-pressed="${ritmoVisita.pie===j}">${t}</button>`).join('')}</div><button id="interior">Vista del conductor</button></div>`:mandosVisita(flight)}
 <div class="pilot">${flight?'<button id="start">Volar</button><button id="orbit">Dar una vuelta</button>':tipo?'<button id="walk">Frenar</button>':'<button id="walk">Caminar</button>'}<button id="alinear" title="Centrar la cámara sin cambiar de posición (C)">Centrar cámara</button><button id="origin" title="Volver a la posición inicial">Inicio</button></div>
 <div id="busy" role="status">Cargando edificios y vías…</div>
 <div class="flightcredit">© IGN · BTN, MDT y PNOA · CC BY 4.0 scne.es</div></div>
 ${ctx.hay?herramientas:''}
 ${i===44&&epoca===1?`<section class="hilera"><div><b>Viviendas de colonos</b> <span>· Vegaviana</span>
 <p>La fotografía del panel muestra seis fachadas distintas. Hemos ajustado cada una a su propia puerta, balcón y tejado. Su posición en este tramo es orientativa. La fecha de la fotografía antigua se desconoce.</p>
 ${!flight&&!tipo?'<div class="elegirCasa" role="group" aria-label="Visitar una vivienda">'+casasVegaviana.map((_,j)=>'<button data-casa="'+j+'" class="btn outline">Casa '+(j+1)+'</button>').join('')+'</div>':''}
 <small>Foto del panel de Estevoaei · 2022 · ${href('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')} · Proyección adaptada · ${href('https://commons.wikimedia.org/wiki/File:Vegaviana_19.jpg','Fuente')} · <a href="#cronica/25">Las paredes de cal</a></small></div>
 <button data-lamina="177" aria-label="Ampliar la fotografía de las seis casas"><img loading="lazy" src="fachadas/vegaviana-19.jpg" alt="Casas de dos plantas junto al agua"></button></section>`:''}
 ${ctx.hay&&!flight&&epoca?'<div class="vecindad" id="vecindad"></div>':''}
 <div class="tripinfo">${flight?'<label id="heightControl" hidden><input id="terrain" type="checkbox" checked> Relieve</label>':''}<label><input id="showwater" type="checkbox" checked> Resaltar el agua</label><label class="perfil">Calidad <select id="fidelity" aria-label="Calidad de imagen"><option value="auto">Automática</option><option value="fast">Priorizar fluidez</option><option value="fine">Máximo detalle</option></select></label><button id="medir" class="btn outline" type="button">Medir fluidez</button><span id="report" role="status"></span><span id="meter" aria-live="off" title="Fotogramas por segundo mientras te mueves"></span></div>
 <output id="resultadoMedida" hidden></output>
 ${calle?'<details id="origenMalla" class="metodoNube" hidden></details>':''}
 ${tipo==='tractor'?`<aside class="ecos"><b>La fotografía que inspiró el tractor</b>${btn('cronica/21','El centro cooperativo de Vegaviana','pic','bare')}<small>Modelo interpretativo sin arado. El color y las medidas son aproximados.</small></aside>`:''}
 ${vinculosCronica(i)}${pilotos[i]?panelPiloto(i):''}
 <div class="columns"><div><h2>${flight?'Pilota la avioneta':tipo?'Conduce por el pueblo':'Pasea por las calles'}</h2><p>${tipo?'Usa W o ↑ para acelerar, S o ↓ para frenar y retroceder y A o D para girar. Con la barra espaciadora o Frenar detienes el vehículo. El mando táctil permite combinar giro y aceleración. Cambia a Vista del conductor para ver la calle desde el asiento.':flight?'Elige una fecha para ver la misma zona en distintos vuelos del IGN. Pulsa Volar para avanzar. Gira a izquierda o derecha con las flechas y cambia la altura con ↑ y ↓. Ajusta la velocidad con + y − o elige un ritmo. Dar una vuelta traza una órbita con la avioneta a la vista. Ocultar avioneta despeja la vista.':'Usa ↑ y ↓ para caminar y ← y → para girar. En tercera persona usa W, A, S y D para caminar en la dirección que elijas respecto a la cámara. Mantén Mayús para acelerar. En tercera persona, pulsa Ver de lado para cambiar el encuadre sin cambiar el rumbo del paseo. Si pulsas Caminar, avanzarás hasta que pares o encuentres una fachada.'} Arrastra el paisaje o usa Q y E para mirar alrededor mientras te mueves. Pulsa C o Centrar cámara para recuperar la vista sin volver al inicio. Usa la rueda sobre la vista exterior activa para acercarte. Toca el plano para cambiar de posición. Con calidad automática recuperas el detalle al detenerte.</p><div id="stops" class="actions"></div></div>
 <div><h2>${d.zona}</h2><p>${d.texto||d.arquitectura}</p><small>${pasado?'Recreación interpretativa sobre el relieve moderno. Los modelos y vuelos descargables describen el paisaje actual.':flight?'El relieve usa el modelo digital del terreno del IGN donde está disponible y curvas de nivel como alternativa. Las imágenes históricas se muestran sobre un plano.':paseos[i]?'El paseo sigue el relieve medido. El vuelo histórico conserva la imagen de su época.':'La cámara acelerada sigue el terreno. La vista ligera a pie usa un plano salvo en la coronación de Cíjara.'} Fachadas, cubiertas, alturas y vegetación aproximadas. ${pasado?'':'El azul destaca trazados de agua de la cartografía actual, que incluye obras de distintas épocas.'}</small>
 ${refs('ign',d.tipo?refObra(d):d.fuentes.slice(0,1))}</div></div>
 ${!flight?`<details class="metodoNube"><summary>El visitante y su movimiento</summary><p>El personaje representa a un visitante. La versión WebGL usa una malla con 24 huesos, ropa y sombrero. El paso combina tres capturas humanas. Cadera, brazos y pies cambian de ritmo con la velocidad. Los apoyos se ajustan a la distancia recorrida. La vista ligera utiliza el mismo modelo cuando termina de cargar. Si el dispositivo no lo admite, se dibuja una figura simplificada.</p><small>Marcha adaptada de ${href('https://github.com/rai-opensource/hold','HOLD · RAI Institute y Boston Dynamics')}, S0_slow_walk_0 (592–747), S0_normal_walk_0 (480–605, 407–534 y 16–164) y S0_fast_walk_0 (319–418), ${href('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}. Malla adaptada de ${href('https://grab3d.com/models/characters/man-base-character/','Man Base Character · Grab3D')}, CC0.</small></details>`:''}
 ${obrasDe(d)}`)
}
// La calidad se mantiene durante la sesión. Las medidas permanecen en el dispositivo.
let perfilVisita='auto';
function controlCalidad(mode,flight){
 let level=flight?0:1,elapsed=0,frames=0,good=0,scale=1;
 const choose=moving=>mode==='fine'||!moving?2:mode==='fast'?0:level;
 function sample(ms){
  if(!(ms>0)||ms>2500){elapsed=frames=good=0;return null}
  elapsed+=ms;frames++;
  if(elapsed<740)return null;
  let fps=1000*frames/elapsed;elapsed=frames=0;
  if(mode==='auto'){
   // Presupuesto de 16,67 ms. Dejar margen para la composición del navegador.
   if(fps<52){
    if(level>0)level--;else scale=Math.max(.74,scale-.13);
    good=0
   }else if(fps>=57){
    if(++good>=2){
     if(scale<.999)scale=Math.min(1,scale+.13);else level=Math.min(2,level+1);
     good=0
    }
   }else good=0
  }
  return Math.round(fps)
 }
 return {choose,sample,escala:moving=>moving&&mode==='auto'?scale:1}
}
// Tiempo entre presentaciones de la escena. No cuenta pausas, pestañas ocultas
// ni repintados ocasionales con la cámara fija.
function cronometroVisita(duracion=10000){
 let puntos=[],total=0,activo=false;
 return function medir(ms,moviendo){
  if(!moviendo||!(ms>0)){activo=false;return null}
  if(!activo){activo=true;return null}
  puntos.push(ms);total+=ms;
  if(total<duracion)return {segundos:Math.floor(total/1000)};
  puntos.sort((a,b)=>a-b);
  return {fps:puntos.length*1000/total,p95:puntos[Math.ceil(.95*puntos.length)-1],frames:puntos.length,ms:total}
 }
}
const cacheViajes=new Map();
async function terrain(i,signal){
 if(cacheViajes.has(i))return cacheViajes.get(i);
 const d=lugares[i],w=3400/Math.cos(d.lat*Math.PI/180);
 const detail=pilotos[i]?new Promise(ok=>{
  const img=new Image();img.onload=()=>ok(img);img.onerror=()=>ok(null);img.src='img/pnoa'+i+'.jpg'
 }):null;
 const aerial=new Promise(ok=>{
  const img=new Image();img.crossOrigin='anonymous';
  const cancel=()=>{img.onload=null;img.src='';ok(null)};
  const local=[14,44].includes(i)?setTimeout(cancel,2400):null;
  img.onload=()=>{clearTimeout(local);signal.removeEventListener('abort',cancel);ok(img)};img.onerror=()=>{clearTimeout(local);signal.removeEventListener('abort',cancel);ok(null)};
  signal.addEventListener('abort',cancel,{once:true});
  img.src=wms(false,...coords(d),w,w,2020,2020)
 });
 let map;
 if(i<lugares.length)try{map=await abrirEntorno(i,signal)}catch(e){if(signal.aborted)throw e}
 if(!map){map=await actuales(i,signal,950,true);map.ign=true}
 if(!map.dem&&(!map.tiles||!map.polys.length&&!d.tipo)){let alternative=await actuales(i,signal,950);if(alternative.polys.length>map.polys.length||!map.tiles)map=alternative}
 if([14,44].includes(i)&&map.laser)try{await abrirMalla(map,signal)}catch(e){if(signal.aborted)throw e;console.warn('Se usa el relieve general',e)}
 const data={src:map,photo:await aerial};
 if(detail)map.detail=await detail;
 if(!signal.aborted&&!map.partial&&map.tiles&&(data.photo||map.malla&&map.detail)){if(cacheViajes.size>=(matchMedia('(max-width: 720px)').matches?1:3))cacheViajes.delete(cacheViajes.keys().next().value);cacheViajes.set(i,data)}
 return data
}
let epocaRuta=null,tercera=true,retornoPaseo=null;
function setupVisit(i,flight){
 const routeInfo=rutaActual(i);
 const {vehiculo:tipo,epoca,hay}=contextoVisita(i,flight);
 const origen=cambioEscena?.hash===location.hash?cambioEscena:null;
 cambioEscena=null;
 const momento=$('#momento'),pausaVida=$('#pausaVida');
 let detener=false,interior=false,quietud=false,tiempo=0,gente=[],proxima=0,altura=()=>0;
 const pausado=()=>!momento||franjaVida===3||quietud;
 const peatonCerca=(x,y)=>gente.some(a=>Math.abs(a.x-x)<.49&&Math.abs(a.y-y)<.49);
 const obstaculo=(x,y)=>blocked(x,y)||peatonCerca(x,y);
 const nombreTipo=tipo==='tractor'?'Tractor':tipo==='turismo'?'Turismo':tipo?'Camioneta':'';
 if(tipo)$('#interior').onclick=e=>{
  interior=!interior;alinear(motion);e.currentTarget.textContent=interior?'Ver desde atrás':'Vista del conductor';refresh()
 };
 let phase=0,stride=0,gpu=null,gl=null,sinGPU=false;
 const layer=$('#gpu'),status=$('#renderer'),reducido=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const perspectiva=$('#perspectiva');
 if(momento){
  quietud=reducido;
  function jornada(){
   momento.value=String(franjaVida);$('#explore').dataset.hora=String(franjaVida);
   pausaVida.setAttribute('aria-pressed',String(quietud));
   pausaVida.textContent=quietud?'Reanudar':'Pausar';pausaVida.hidden=franjaVida===3;
   $('#vecindad').textContent=franjaVida===3?'':('Escena recreada · '+actividades.map(p=>p[franjaVida]).join(' · '))
  }
  jornada();
  momento.onchange=e=>{franjaVida=+e.target.value;tiempo=0;jornada();refresh()};
  pausaVida.onclick=()=>{quietud=!quietud;jornada();refresh()}
 }
 $('#modoMovil').onchange=e=>{
  const a=$$('.formasViaje a').find(a=>a.hash===e.target.value);
  if(a)a.click()
 };
 for(const a of $$('[data-cambio],.tripnav a[href^="#visita/"],.tripnav a[href^="#vuelo/"]')){
  a.addEventListener('click',()=>{
   if(!cam||!engine)return;
   const vueloNuevo=a.hash.startsWith('#vuelo/');
   if(vueloNuevo===flight&&!historic)cambioEscena={hash:a.hash,cam:{...cam},epoca,tipo,tiempo}
  })
 }
 let posicion=0;
 function syncCamera(){
  $$('[data-persona]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.persona===(tercera?3:1)));
  if(perspectiva){
   perspectiva.hidden=!tercera;
   perspectiva.textContent=['Ver de lado','Ver de frente','Seguir detrás'][posicion]
  }
 }
 if(perspectiva)perspectiva.onclick=()=>{
  alinear(motion);posicion=(posicion+1)%3;syncCamera();refresh()
 };
 syncCamera();for(let b of $$('[data-persona]'))b.onclick=()=>{tercera=b.dataset.persona==='3';alinear(motion);syncCamera();refresh()};
 if(!routeInfo||epocaRuta?.ruta!==routeInfo.id)epocaRuta=null;
 if($('#stages'))$('#stages').onchange=e=>location.hash=e.target.value;
 const site=lugares[i],canvas=$('#pov'),panel=$('#explore'),busy=$('#busy'),report=$('#report'),keys=new Set(),radar=$('#radar'),ctl=new AbortController();
 let alive=true,engine=null,task=0,raf=0,prev=0,src,bodies,drag,auto=false,orbit=false,vel=33,ring=0,cam,home,dirty=true,lastRead=0,angle=0;
 const rutas=$('#paseo'),sel=$('#tramo'),slider=$('#posRuta'),recorrer=$('#sigueRuta');
 let trayecto=null,seguir=false,metros=0,reves=false,anclado=false;
 let baja=false,estable=0;
 const modalidad=flight?'aire':'pie',modos=flight?modosVuelo:modosMarcha;
 let motion=nuevaInercia(),stickX=0,stickY=0,ocultar=false,ritmo=ritmoVisita[modalidad],limite=false;
 if(flight)vel=modos[ritmo][1];
 function ajustarRitmo(j){
  ritmo=ritmoVisita[modalidad]=j;
  if(flight)vel=modos[j][1];
  $$('[data-ritmo]').forEach((a,k)=>a.setAttribute('aria-pressed',String(k===j)));
  refresh()
 }
 $$('[data-ritmo]').forEach((b,j)=>b.onclick=()=>ajustarRitmo(j));
 if(flight)$('#sinAvion').onclick=e=>{
  ocultar=!ocultar;alinear(motion);e.currentTarget.textContent=ocultar?'Ver avioneta':'Ocultar avioneta';
  e.currentTarget.setAttribute('aria-pressed',String(ocultar));refresh()
 };
 const pasoRuta=()=>flight?vel*.55:modos[ritmo][1];
 let historic=false,changeId=0,currentScene=null;
 const water=$('#showwater'),speed=flight?$('#start'):$('#walk');
 const fidelity=$('#fidelity'),meter=$('#meter');
 let quality=controlCalidad(perfilVisita,flight),medicion=null,anteriorMovil=false;
 const medir=$('#medir'),resultado=$('#resultadoMedida');
 function comenzarMedida(){
  medicion=medicion?null:cronometroVisita();
  resultado.hidden=!medicion;
  resultado.textContent='Muévete durante 10 segundos. El contador se detiene si paras.';
  medir.textContent=medicion?'Cancelar medición':'Medir fluidez';
  canvas.focus({preventScroll:true})
 }
 medir.onclick=comenzarMedida;
 fidelity.value=perfilVisita;
 fidelity.onchange=()=>{
  if(medicion)comenzarMedida();perfilVisita=fidelity.value;quality=controlCalidad(perfilVisita,flight);
  meter.textContent='';refresh()
 };
 const go=(x,y)=>{let way=nearWay(src.roads,x,y,true);if(way.dist>120)way=nearWay(src.roads,x,y);return way.dist<200?way:{x,y,yaw:0,title:''}};
 // Una consulta de colisión solo recorre los edificios de la celda de 16 metros.
 const index=new Map(),cell=x=>Math.floor(x/16);
 function indexar(){
  if(src.malla||src.bosque)for(const {x,y} of src.bosque||src.malla.trees){
   const b={x,y,r:.48,p:Array.from({length:8},(_,k)=>[x+.48*Math.cos(k*Math.PI/4),y+.48*Math.sin(k*Math.PI/4)])};
   for(let j=cell(x-.48);j<=cell(x+.48);j++)for(let k=cell(y-.48);k<=cell(y+.48);k++){
    const key=j+k*4096;if(!index.has(key))index.set(key,[]);
    index.get(key).push(b)
   }
  }
  for(const b of bodies){
   if(b.collide===false)continue;
   for(let x=cell(b.x-b.r);x<=cell(b.x+b.r);x++)for(let y=cell(b.y-b.r);y<=cell(b.y+b.r);y++){
    const key=x+y*4096;if(!index.has(key))index.set(key,[]);
    index.get(key).push(b)
   }
  }
 }
 function blocked(x,y){
  if(i===63&&src.dem&&Math.abs(.875*x+.484*(y-3))<144){
   const off=Math.abs(.875*(y-3)-.484*x);
   if(off>3.74&&off<4.96)return true
  }
  const arr=index.get(cell(x)+cell(y)*4096);
  if(arr)for(const b of arr)if(Math.abs(x-b.x)<b.r+.2&&Math.abs(y-b.y)<b.r+.2&&inShape(b.p,x,y))return true;
  return false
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
 function mostrarRuta(){
  if(!trayecto)return;
  slider.value=Math.round(1000*metros/trayecto.largo);
  const pos=Math.round(metros)+' / '+Math.round(trayecto.largo)+' m';
  $('#distRuta').textContent=pos;slider.setAttribute('aria-valuetext',pos);
  const texto=seguir?'Pausa':metros>=trayecto.largo?'Repetir':metros>0?'Continuar':flight?'Sobrevolar':'Recorrer';
  if(recorrer.textContent!==texto)recorrer.textContent=texto
 }
 function salirRuta(){
  if(!seguir&&!anclado)return;
  lastTile=null;anclado=seguir=false;stride=0;mostrarRuta()
 }
 function situar(s,mover=false){
  const ant=metros;metros=clamp(s,0,trayecto.largo);
  const pose=trayecto.pose(metros,flight);
  const old=cam.yaw,b=cam.bank,dt=Math.abs(metros-ant)/pasoRuta();
  Object.assign(cam,pose,{bank:0,climb:0});
  if(mover){
   const dif=giroCorto(pose.yaw-old);
   cam.yaw=old+dif*(-Math.expm1(-dt/(flight?.34:.07)));
   if(flight){
    const tasa=dif/.34;
    cam.bank=suavizar(b,clamp(Math.atan(pasoRuta()*tasa/9.81),-.57,.57),dt,.27)
   }
  }else{motion.turn=motion.subida=motion.rumbo=motion.lado=motion.paso=motion.vuelo=0;limite=false}
  angle=0;if(!anclado)lastTile=null;anclado=true;
  if(mover&&!flight)phase=fasePaso(motion,phase,metros-ant,dt);
  if(metros>=trayecto.largo){seguir=false;cam.bank=0}
  stride=motion.postura=+seguir;
  if(!mover||!seguir){mostrarRuta();lastRead=-500;refresh()}
 }
 function activar(k,fraccion=0,invertir=false){
  if(!engine||historic)return;
  pilot(false);keys.clear();sel.value=String(k);reves=invertir;
  trayecto=trazarPaseo(i,k,reves);
  $('#sentido').setAttribute('aria-pressed',String(reves));
  situar(fraccion*trayecto.largo);
  lastTile=null
 }
 function cambiarMarcha(){
  if(!trayecto||historic)return;
  if(!seguir){pilot(false);keys.clear();seguir=true;situar(metros>=trayecto.largo?0:metros)}
  else{seguir=false;stride=0;cam.bank=0}
  mostrarRuta();refresh();canvas.focus({preventScroll:true})
 }
 function iniciarRutas(){
  if(!rutas)return;
  rutas.hidden=false;
  const info=$('#origenMalla');
  if(src.malla){info.innerHTML=datosMalla(src);info.hidden=false}
  const deep=location.hash.split('/').find(v=>/^p[0-4]$/.test(v));
  const ret=retornoPaseo;retornoPaseo=null;
  if(ret&&ret.hash===location.hash)activar(ret.k,ret.f,ret.reves);
  else if(deep)activar(+deep[1]);
  else {trayecto=trazarPaseo(i,0);mostrarRuta()}
  sel.onchange=()=>activar(+sel.value);
  $('#sentido').onclick=()=>activar(+sel.value,anclado&&metros>0&&metros<trayecto.largo?1-metros/trayecto.largo:0,!reves);
  slider.oninput=()=>activar(+sel.value,+slider.value/1000,reves);
  recorrer.onclick=cambiarMarcha;
  for(const a of $$('.tripnav a'))if(a.hash.startsWith(flight?'#visita/':'#vuelo/')){
   a.onclick=()=>{retornoPaseo=anclado?{hash:a.hash,k:+sel.value,f:metros/trayecto.largo,reves}:null}
  }
 }
 function pilot(on,circle=false){
  salirRuta();
  auto=on;orbit=circle;limite=false;
  if(!on)motion.vuelo=0;
  if(on&&circle)ring=orbitaLocal(cam,motion,vel);
  if(!circle&&!on){motion.vista=undefined;motion.horizonte=undefined}
  speed.textContent=tipo?'Frenar':on?(flight?'Pausa':'Parar'):(flight?'Volar':'Caminar');
  if(flight){$('#orbit').setAttribute('aria-pressed',orbit);$('#orbit').textContent=orbit?'Vuelo libre':'Dar una vuelta'}
  refresh()
 }
 function reset(){
  if(!engine)return;
  if(tipo){interior=false;$('#interior').textContent='Vista del conductor'}
  posicion=0;syncCamera();
  home=openPosition(0,0);
  if(pilotos[i]&&src.dem){
   let [x,y,yaw]=pilotos[i].pie;
   if(!blocked(x,y))home={x,y,yaw}
  }
  cam={x:flight?0:home.x,y:flight?350:home.y,z:flight?235:1.68,yaw:flight?0:home.yaw,tilt:flight?.58:i===44?-.08:pilotos[i]?-.025:.035,bank:0,climb:0};
  if(flight&&pilotos[i]&&src.dem)[cam.x,cam.y,cam.z,cam.yaw,cam.tilt]=pilotos[i].aire;
  if(tipo){
   const punto=paseos[i]?trazarPaseo(i,1).pose(i===14?6:15):home;
   const pos=aparcar(src,punto.x,punto.y,blocked,punto.yaw);
   if(pos)Object.assign(cam,pos)
  }
  motion=nuevaInercia();stride=phase=0;angle=ring=0;keys.clear();pilot(false);lastRead=-500
 }
 function relocate(x,y){
  if(!engine)return;
  pilot(false);motion=nuevaInercia();x=clamp(x,-830,830);y=clamp(y,-830,830);
  if(flight){cam.x=x;cam.y=y;cam.yaw=Math.atan2(-x,y)||0;cam.tilt=clamp(Math.atan2(cam.z,Math.hypot(x,y)),.22,1.3)}
  else {let point=tipo?aparcar(src,x,y,blocked):openPosition(x,y);if(!point)return;cam.x=point.x;cam.y=point.y;cam.yaw=point.yaw}
  angle=0;lastRead=-500;refresh()
 }
 function refresh(){clearTimeout(proxima);dirty=true;if(alive&&engine&&!raf)raf=requestAnimationFrame(tick)}
 // Conserva una carta más grande que la ventana a pie. En vuelo solo cambia el indicador.
 const chart=document.createElement('canvas'),chartCtx=chart.getContext('2d');
 chart.width=chart.height=flight?320:512;
 let lastTile=null,cx=0,cy=0;
 function instruments(){
  const m=radar.getContext('2d'),size=flight?(trayecto&&!historic&&anclado?590:2020):450,scale=320/size,mx=flight?0:cam.x,my=flight?0:cam.y;
  const tile=engine.ground(),half=chart.width/2;
  if(lastTile!==tile||Math.max(Math.abs(mx-cx),Math.abs(my-cy))*scale>half-160){
   cx=mx;cy=my;lastTile=tile;
   const g=chartCtx;
   g.save();g.clearRect(0,0,chart.width,chart.height);
   g.translate(half,half);g.scale(scale,scale);g.translate(-cx,-cy);
   g.drawImage(tile,-1700,-1700,3400,3400);
   if(!historic&&src.malla&&src.detail)g.drawImage(src.detail,-212.5,-212.5,425,425);
   g.strokeStyle='#fffae7bc';g.lineWidth=1.5/scale;
   if(!historic)for(const p of src.roads){g.beginPath();p.forEach(([a,b],j)=>g[j?'lineTo':'moveTo'](a,b));g.stroke()}
   if(!historic&&water.checked)for(const w of src.water)if(w.line&&!w.buried){g.lineWidth=3.8/scale;g.strokeStyle=w.kind.includes('presa')?'#ffd788':'#53e5ff';g.beginPath();w.p.forEach(([a,b],j)=>g[j?'lineTo':'moveTo'](a,b));g.stroke()}
   g.restore()
  }
  m.save();m.clearRect(0,0,320,320);
  m.drawImage(chart,160-half+(cx-mx)*scale,160-half+(cy-my)*scale);
  m.translate(160,160);m.scale(scale,scale);m.translate(-mx,-my);
  if(trayecto&&!historic){
   m.lineJoin=m.lineCap='round';m.beginPath();
   trayecto.p.forEach(([x,y],j)=>m[j?'lineTo':'moveTo'](x,y));
   m.strokeStyle='#163a37';m.lineWidth=7/scale;m.stroke();
   m.strokeStyle='#ffdc7f';m.lineWidth=3.6/scale;m.stroke();
   if(anclado){
    m.beginPath();m.arc(...trayecto.punto(metros),8/scale,0,Math.PI*2);m.fillStyle='#ffdc7f';m.fill()
   }
  }
  m.translate(cam.x,cam.y);m.scale(1/scale,1/scale);m.rotate(cam.yaw+angle);
  m.fillStyle='#ffefb266';m.beginPath();m.moveTo(0,0);m.lineTo(-56,-90);m.lineTo(56,-90);m.fill();
  m.beginPath();m.moveTo(0,-21);m.lineTo(15,14);m.lineTo(0,9);m.lineTo(-15,14);m.closePath();m.fillStyle='#c13e19';m.fill();m.lineWidth=4;m.strokeStyle='#fffbe7';m.stroke();m.restore();
  let label=flight?(historic?historic+' · ':'')+site.name:nearWay(src.roads,cam.x,cam.y);
  $('#callout').textContent=flight?label:(label.dist<18&&label.title?label.title:site.name);
  if(anclado&&trayecto){
   $('#callout').textContent=trayecto.nombre;mostrarRuta()
  }
  if(tipo)$('#callout').textContent=nombreTipo+(label.title&&label.dist<16?' · '+label.title:'');
  if(epoca!==2)$('#callout').textContent=cortesPueblo[i][epoca][0]+' · Recreación';
  let bearing=(Math.round((cam.yaw+angle)*180/Math.PI)%360+360)%360;
  $('#instrument').textContent=(tipo?(motion.choque?'Paso bloqueado':(motion.coche<-.01?'R · ':'')+Math.round(Math.abs(motion.coche||0)*3.6)+' km/h'):flight?Math.round(cam.z)+' m  ·  '+(seguir?Math.round(pasoRuta()*3.6):auto?Math.round((motion.vuelo)*3.6):0)+' km/h':anclado?Math.round(metros)+' m de recorrido':Math.round(Math.hypot(cam.x-home.x,cam.y-home.y))+' m del inicio')+'  ·  '+String(bearing).padStart(3,'0')+'°'+(flight&&Math.abs(cam.bank)>.024?' · '+(cam.bank<0?'↶ ':'↷ ')+Math.round(Math.abs(cam.bank)*180/Math.PI)+'°':'')+(limite?' · Límite del mapa':'');
 }
 function tick(t){
  raf=0;if(!engine||!alive)return;
  const delta=prev?t-prev:0;
  const dt=prev?clamp((t-prev)/1e3,0,.25):.016;prev=t;
  if(momento){
   if(!pausado())tiempo+=dt;
   gente=habitantes(i,franjaVida,tiempo,blocked)
  }
  const key=(...codes)=>codes.some(k=>keys.has(k))?1:0;
  let turn=key('ArrowRight')-key('ArrowLeft')+stickX,rise=clamp(key('ArrowUp','w')-key('ArrowDown','s')+stickY,-1,1),step=key('d')-key('a');
  turn=clamp(turn+(flight||tipo?step:0),-1,1);
  const enRuta=seguir;
  const m=motion;
  m.tiempo+=dt;
  if(enRuta)situar(metros+dt*pasoRuta(),true);
  if(orbit){
   if(turn){angle=0;pilot(true)}
   else if(!girarEnCirculo(cam,m,dt,vel,rise)){pilot(false);limite=true}
  }
  const mirarTecla=key('e')-key('q');
  if(mirarTecla)mirar(m,mirarTecla*dt*2.15,0,interior);
  const orientando=actualizarVista(m,dt,drag||mirarTecla,flight?auto||seguir:tipo&&Math.abs(m.coche||0)>.35,reducido);
  if(!orbit&&!enRuta&&!anclado){
   // La física sigue pasos pequeños incluso si tarda en llegar la siguiente imagen.
   const pasos=Math.max(1,Math.ceil(dt*60));
   for(let j=0;j<pasos;j++){
    const paso=dt/pasos;
   if(flight){
    if(!actualizarVuelo(m,cam,paso,vel,turn,rise,auto)){pilot(false);limite=true;dirty=true}
   }else{
    if(tipo){
     m.batalla=tipo==='tractor'?2.30:2.48;
     conducir(cam,m,paso,rise,turn,detener||key(' '),perfilesCoche[tipo][ritmo],obstaculo);
     if(!m.coche&&detener){detener=false;break}
    }else{
    const andar=actualizarPaso(m,cam,paso,rise||+auto,step,turn,key('shift')?2.45:modos[ritmo][1],blocked,tercera);
    phase=fasePaso(m,phase,andar.dist,paso,andar.signo);
    stride=m.postura;
    if(auto&&andar.detenido)pilot(false)
    }
   }
  }
  }
  if(flight&&(auto||enRuta))m.rotor=(m.rotor+dt*(18+vel*.33))%(Math.PI*2);
  const inercia=!anclado&&(Math.abs(m.turn)>.008||Math.abs(m.subida)>.04||Math.abs(m.paso)+Math.abs(m.lado)+m.postura>.018||Math.abs(cam.bank)>.005||Math.abs(cam.climb)>.005);
  const objetivo=tercera&&!flight?[0,Math.PI*.5,Math.PI][posicion]:0;
  let rotando=false;
  if(!flight&&!tipo){
   const diff=giroCorto(objetivo-m.angulo);
   rotando=Math.abs(diff)>.002&&tercera&&!reducido;
   m.angulo=rotando?m.angulo+diff*(-Math.expm1(-dt/.145)):objetivo;
  }
  const continuar=!!(tipo&&(m.coche||Math.abs(m.volante)>.005||Math.abs(m.cabeceo)>.002||Math.abs(m.balanceo)>.002)||seguir||auto||keys.size||stickX||stickY||inercia||rotando||orientando);
  if(dirty||enRuta||delta||continuar){
   const moving=continuar||!!drag,pararUI=anteriorMovil&&!moving;
   const fps=quality.sample(moving&&anteriorMovil?delta:0),level=quality.choose(moving);anteriorMovil=moving;
   if(fps!=null){
    meter.textContent=fps+' fps';
    if(fps<22){baja=true;estable=0}
    else if(fps>36&&++estable>1)baja=false
   }
   if(!moving&&meter.textContent)meter.textContent='';
   let view={...cam,yaw:cam.yaw+angle,orbit:ocultar,rotor:m.rotor,moviendo:moving,escala:quality.escala(moving),quality:level,sueloReal:!!(src.malla||src.historica),relief:!flight?!!(src.malla||src.historica):$('#terrain').checked};
   if(flight&&!view.orbit)view=camaraAerea(view,m,dt,view.relief&&!historic?altura:()=>0,reducido);
   if(flight&&ocultar||!flight&&!tipo&&!tercera){view.yaw+=m.mirada;view.tilt+=m.elevar}
   if(tipo)view=seguirCoche(view,m,tipo,blocked,view.relief||gpu?altura:()=>0,dt,interior);
   if(!flight&&!tipo&&tercera){
    view=seguirPersona(view,phase,stride,blocked,m,dt);
    const titulo=!view.avatar&&!rotando&&posicion?'La cámara se ha acercado por un obstáculo':'Cambiar la posición de la cámara';
    if(perspectiva.title!==titulo)perspectiva.title=titulo
   }
   if(momento){
    view.franja=franjaVida;
    view.gente=visibles(gente,view,blocked,gpu?7:baja?2:3);
    if(tipo)view.gente=view.gente.filter(a=>Math.hypot(a.x-cam.x,a.y-cam.y)>2.25)
   }
   let accelerated=!!(gpu&&!historic&&(!flight||view.relief));
   if(accelerated)try{layer.hidden=false;gpu.draw(view,water.checked)}catch{dropGPU();accelerated=false}
   if(!accelerated){
    if(historic||gpu||sinGPU)engine.cargarPersona(refresh);
    view.ahorro=!!((src.malla||src.historica)&&moving&&level===0&&(baja||perfilVisita==='fast')&&!historic);
    view.enReposo=!!momento&&!moving&&!pausado();
    engine.draw(view)
   }
   layer.hidden=!accelerated;canvas.style.opacity=accelerated?'0':'1';
   let text=accelerated?'Three.js · WebGL 2':historic?'Vuelo histórico':'Vista ligera';
   if(status.textContent!==text)status.textContent=text;
   if(medicion){
    const r=medicion(delta,moving);
    if(r?.frames){
     resultado.textContent=text+' · '+r.fps.toFixed(1)+' fps · '+r.frames+' fotogramas en '+(r.ms/1000).toFixed(1)+' s de movimiento. El 95 % tardó como máximo '+r.p95.toFixed(1)+' ms. Objetivo de 60 fps, 16,7 ms por fotograma.';
     medicion=null;medir.textContent='Volver a medir'
    }else if(r&&resultado.dataset.s!==String(r.segundos)){
     resultado.dataset.s=String(r.segundos);resultado.textContent='Midiendo · '+r.segundos+' de 10 s en movimiento'
    }
   }
   if(dirty||t-lastRead>140||pararUI){instruments();lastRead=t}dirty=false;
   if(continuar&&!raf&&!document.hidden)raf=requestAnimationFrame(tick);
   else if(!pausado()&&!raf&&document.visibilityState!=='hidden'){
    proxima=setTimeout(refresh,view.gente?.length?(gpu?38:86):275)
   }
  }
  if(!raf&&pausado())prev=0
 }
 const arrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 function keydown(e){
  if(e.key==='Escape')panel.classList.remove('expanded');if(!engine||e.target.matches('input,select,textarea')||e.target.matches('button')&&e.key===' '||$('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
  let k=e.key.length===1?e.key.toLowerCase():e.key;
  if(k==='c'){centrarVista();e.preventDefault();return}
  if(k==='q'||k==='e'){e.preventDefault();keys.add(k);refresh();return}
  if([...arrows,'w','a','s','d','Shift',' ','+','=','-'].includes(k)){
   e.preventDefault();if(k===' '&&tipo){detener=true;keys.add(' ');refresh();return}if(k===' '){if(!e.repeat){if(anclado)cambiarMarcha();else pilot(!auto)}return}
   if(k==='+'||k==='='||k==='-'){
    if(flight){vel=clamp(vel+(k==='-'?-5:5),15,68);$$('[data-ritmo]').forEach((a,j)=>a.setAttribute('aria-pressed',String(vel===modos[j][1])));refresh()}
    else ajustarRitmo(clamp(ritmo+(k==='-'?-1:1),0,2));
    return
   }
   if(seguir&&flight){motion.vuelo=pasoRuta();pilot(true)}salirRuta();limite=false;keys.add(k==='Shift'?'shift':k);refresh()
  }
 }
 function keyup(e){keys.delete(e.key.length===1||e.key==='Shift'?e.key.toLowerCase():e.key);refresh()}
 function pause(){medicion?.(0,false);anteriorMovil=false;drag=null;keys.clear();prev=0;liberarMando();motion=nuevaInercia();if(seguir){seguir=false;stride=0;mostrarRuta();refresh()}else if(engine&&!anclado)pilot(false)}
 function visibilidad(){if(document.hidden){clearTimeout(proxima);pause()}else if(alive){prev=0;refresh()}}
 document.addEventListener('visibilitychange',visibilidad);
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',pause);
 $('#where').onchange=e=>location.hash=(flight?'vuelo/':'visita/')+e.target.value+(tipo&&+e.target.value<63?'/'+tipo:'');
 $('#origin').onclick=()=>{reset();canvas.focus({preventScroll:true})};
 speed.onclick=()=>{if(engine){if(tipo){detener=true;refresh()}else pilot(!auto);canvas.focus({preventScroll:true})}};
 if(flight)$('#orbit').onclick=()=>{if(!engine)return;angle=0;pilot(true,!orbit);canvas.focus({preventScroll:true})};
 const liberarMando=activarMando($('.timon'),(x,y)=>{
  if(!alive||!engine)return;
  if(x||y){if(seguir&&flight){motion.vuelo=pasoRuta();pilot(true)}salirRuta();limite=false}
  stickX=x;stickY=y;refresh()
 });
 function centrarVista(){
  alinear(motion);posicion=0;syncCamera();
  canvas.focus({preventScroll:true});refresh()
 }
 $('#alinear').onclick=centrarVista;
 // El mando de movimiento y el visor retienen punteros distintos en una pantalla táctil.
 canvas.onpointerdown=e=>{
  if(!engine||drag||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};
  canvas.focus({preventScroll:true})
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  drag=null;motion.espera=2.15;refresh()
 };
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
  const sensibilidad=clamp(5.5/canvas.clientWidth,.0048,.012);
  if(!flight&&!tipo&&!tercera&&!anclado){
   cam.yaw-=dx*sensibilidad;cam.tilt=clamp(cam.tilt-dy*.004,-.78,.85)
  }else mirar(motion,-dx*sensibilidad,-dy*.004,interior);
  refresh()
 };
 canvas.ondblclick=centrarVista;
 canvas.onwheel=e=>{
  if(document.activeElement!==canvas||interior||flight&&ocultar||!tipo&&!flight&&!tercera||e.ctrlKey)return;
  e.preventDefault();motion.zoom=clamp(motion.zoom*Math.exp(clamp(e.deltaY,-170,170)*.0015),.72,1.52);refresh()
 };
 $('#minimap').onclick=e=>{if(!engine)return;let r=radar.getBoundingClientRect(),size=flight?(trayecto&&!historic&&anclado?590:2020):450;relocate((flight?0:cam.x)+((e.clientX-r.left)/r.width-.5)*size,(flight?0:cam.y)+((e.clientY-r.top)/r.height-.5)*size)};
 water.onchange=()=>{if(engine){engine.update(water.checked);refresh()}};
 $('#enlarge').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();return}if(panel.classList.contains('expanded')){panel.classList.remove('expanded');return}
  try{await panel.requestFullscreen()}catch{panel.classList.add('expanded')}};
 function dropGPU(){
  const old=gpu;gpu=null;sinGPU=true;layer.hidden=true;canvas.style.opacity='1';if(old)old.close()
 }
 async function startGPU(){
  if(!src.dem)return;
  try{
   gl=layer.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
   if(!gl)return;
   const {iniciarGPU}=await import('./luz.mjs');
   if(!alive||gl.isContextLost())return;
   gpu=iniciarGPU(layer,gl,src,bodies,terrenoIGN(src),currentScene,flight,refresh);
   layer.addEventListener('webglcontextlost',()=>{if(alive){dropGPU();currentScene?.cargarPersona(refresh);refresh()}},{once:true});
   refresh()
  }catch{dropGPU();refresh()}
 }
 let obs=new ResizeObserver(refresh);obs.observe(panel);
 async function load(){
  const t=++task,timer=setTimeout(()=>ctl.abort(),16000);
  try{
   const [data,laminas,hilera]=await Promise.all([terrain(i,ctl.signal),hay&&epoca===2?fotosPlaza(i):null,i===44&&epoca===1?fotoHilera():null]);clearTimeout(timer);if(!alive||t!==task)return;
   src=epoca===2?{...data.src,laminas,vehiculo:tipo}:{...escenaEpoca(data.src,epoca),vehiculo:tipo,hilera};
   if(src.dem)altura=terrenoIGN(src).height;
   if(!src.tiles&&!src.dem&&!data.photo)throw Error('datos');
   const originals=meshTown(src);bodies=epoca?hitos(src,originals):[];indexar();engine=createScene(canvas,src,bodies,epoca<2?null:data.photo,water.checked,flight);
   let count=src.water.filter(w=>/ACEQUIA/.test(w.sub)&&!w.buried&&w.p.some(([u,v])=>Math.max(Math.abs(u),Math.abs(v))<950)).length;
   report.textContent=originals.length+' volúmenes · '+originals.filter(o=>o.medida).length+' alturas LiDAR · '+count+' tramos de acequia'+(src.detail?' · PNOA alta resolución':data.photo?' · PNOA':' · Sin ortofoto')+(src.laser?' · LiDAR · MDT02':src.dem?' · MDT'+String(src.step).padStart(2,'0'):'')+(src.partial?' · Cobertura parcial':'')+(bodies.length?'':' · Sin huellas de edificios');
   if(!src.ign)$('.flightcredit').innerHTML='© OpenStreetMap · OpenFreeMap · PNOA © IGN';
   if(src.malla)report.textContent='Malla de 425 × 425 m · '+src.malla.roofs.size+' cubiertas reconstruidas · '+(src.detail?'Ortofoto PNOA':'Textura no disponible');
   if(epoca<2){
    water.parentElement.hidden=true;
    report.textContent='Interpretación del paisaje · '+cortesPueblo[i][epoca][1]+' · Relieve contemporáneo';
    $('.flightcredit').textContent=hilera?'© IGN · CC BY 4.0 · Estevoaei · CC BY-SA 4.0':'Recreación · Relieve y huellas © IGN · CC BY 4.0'
   }else if(hay&&laminas?.some(Boolean)){
    const autor=i===14?'L. Vallés · CC BY-SA 3.0':'Estevoaei · CC BY-SA 4.0';
    $('.flightcredit').textContent='© IGN · CC BY 4.0 · Fotos de '+autor;
    report.textContent+=' · '+laminas.filter(Boolean).length+' '+(i===14?'foto de fachada':'fotos de fachadas')
   }
   const marks=[],seen=new Set();
   function mark(label,x,y){
    if(!label||seen.has(label)||Math.max(Math.abs(x),Math.abs(y))>820)return;
    seen.add(label);marks.push({label,x,y})
   }
   for(let b of src.polys)if(b.title&&b.kind.includes('edi_rel'))mark(b.title,...centerOf(b.p));
   for(let w of src.water.filter(w=>w.title&&!w.buried))mark(w.title,...w.p[Math.floor(w.p.length/2)]);
   for(let p of src.roads.filter(p=>p.title&&p.kind.includes('urbana')).sort((a,b)=>Math.hypot(...centerOf(a))-Math.hypot(...centerOf(b))))mark(p.title,...p[Math.floor(p.length/2)]);
   for(let m of marks.slice(0,5)){let a=document.createElement('button');a.className='btn outline';a.textContent=m.label;a.onclick=()=>{relocate(m.x,m.y);if(flight){cam.x=m.x;cam.y=m.y+(m.y>580?-220:220);cam.tilt=Math.atan2(cam.z,220);cam.yaw=m.y>580?Math.PI:0}panel.scrollIntoView({block:'center'});canvas.focus({preventScroll:true})};$('#stops').appendChild(a)}
   busy.hidden=true;reset();iniciarRutas();
   if(origen){
    const q=origen.cam;tiempo=origen.tiempo;
    if(flight)Object.assign(cam,q,{climb:0,bank:0});
    else if(tipo)Object.assign(cam,aparcar(src,q.x,q.y,blocked,q.yaw)||{});
    else if(!blocked(q.x,q.y))Object.assign(cam,{x:q.x,y:q.y,yaw:q.yaw,tilt:q.tilt});
    refresh()
   }
   if(flight){
    $('#heightControl').hidden=!engine.relief;
    $('#terrain').onchange=refresh;
    if(!engine.relief)report.textContent+=' · Terreno plano por falta de cotas';
   }
   currentScene=engine;
   if($('#mirador'))$('#mirador').onclick=()=>{reset();panel.scrollIntoView({block:'center'})};
   if($('#compuertas'))$('#compuertas').onclick=()=>{
    reset();Object.assign(cam,{x:-125,y:232,z:126,yaw:.49,tilt:.43});
    panel.scrollIntoView({block:'center'});refresh()
   };
   if($('#plaza'))$('#plaza').onclick=()=>{
    reset();
    let [x,y,yaw]=pilotos[i].plaza;
    if(flight){cam.x=x+25;cam.y=y+14;cam.z=48;cam.yaw=yaw;cam.tilt=.61}
    else {cam.x=x;cam.y=y;cam.yaw=yaw;cam.tilt=i===14?-.19:-.124}
    panel.scrollIntoView({block:'center'});refresh()
   };
   if(i===44&&epoca===1&&!flight&&!tipo){
    function casa(n){
     reset();Object.assign(cam,paradaCasas(n));home={...cam};
     for(const a of $$('[data-casa]'))a.setAttribute('aria-pressed',String(+a.dataset.casa===n));
     panel.scrollIntoView({block:'center'});canvas.focus({preventScroll:true});refresh()
    }
    for(const a of $$('[data-casa]'))a.onclick=()=>casa(+a.dataset.casa);
    if(location.hash.endsWith('/casas'))casa(2);
    if(!hilera)report.textContent+=' · Fotografía de las casas no disponible'
   }
   startGPU().then(()=>{if(alive&&!gpu){sinGPU=true;currentScene.cargarPersona(refresh)}});
   const today=report.textContent,past=new Map(),initial=engine,credit=$('.flightcredit'),nowCredit=credit.textContent;
   function selectEra(n,img){
    const was=engine;
    if(rutas){salirRuta();rutas.hidden=n!==-1;$('#origenMalla').hidden=n!==-1||!src.malla}
    if(n===-1)engine=initial;
    else if(historic===series[n][0])engine=was;
    else engine=createScene(canvas,{roads:[],land:[],water:[],archive:true},[],img,false,true);
    if(n>=0)engine.cargarPersona(refresh);
    if(was!==initial&&was!==engine)was.dispose(false);
    historic=n>=0?series[n][0]:false;if(routeInfo)epocaRuta={ruta:routeInfo.id,era:n};
    water.parentElement.hidden=!!historic;
    if($('#compuertas'))$('#compuertas').hidden=!!historic;
    if($('#mirador'))$('#mirador').hidden=!!historic;
    if($('#plaza'))$('#plaza').hidden=!!historic;
    if($('.descarga3d'))$('.descarga3d').hidden=!!historic;$('#heightControl').hidden=!!historic||!engine.relief;
    $('#stops').hidden=!!historic;
    credit.textContent=historic?series[n][1]+' · © IGN · CC BY 4.0 scne.es':nowCredit;
    report.textContent=historic?'Ortofoto histórica · Se han ocultado los edificios y las redes actuales.':today;
    $$('[data-era]').forEach(a=>a.setAttribute('aria-pressed',+a.dataset.era===n));
    busy.hidden=true;lastRead=-500;refresh()
   }
   for(let a of $$('[data-era]'))a.onclick=()=>{
    const n=+a.dataset.era,id=++changeId;
    if(n===-1||past.has(n)){selectEra(n,past.get(n));return}
    const img=new Image(),w=3400/Math.cos(site.lat*Math.PI/180);
    busy.textContent='Consultando el vuelo de '+series[n][0]+'…';busy.hidden=false;
    const failure=()=>{if(alive&&id===changeId){changeId++;busy.hidden=true;report.textContent='Este vuelo no ha respondido. Se mantiene la imagen anterior. Prueba otra fecha.'}};
    const until=setTimeout(failure,14500);
    img.onload=()=>{
     clearTimeout(until);if(!alive||id!==changeId)return;
     try{past.set(n,img);selectEra(n,img)}catch{past.delete(n);failure()}
    };
    img.onerror=()=>{clearTimeout(until);failure()};img.crossOrigin='anonymous';
    img.src=wms(true,...coords(site),w,w,1750,1750).replace('AMS_1956-1957',series[n][2])
   }
   if(epoca===2&&flight&&routeInfo&&epocaRuta?.era>=0)$('[data-era="'+epocaRuta.era+'"]').click();
  }catch(e){if(!alive)return;console.error('No se pudo iniciar el entorno',e);busy.innerHTML='No se ha podido abrir este entorno. <button id="again" class="btn outline">Reintentar</button>';$('#again').onclick=route}
  finally{clearTimeout(timer)}
 }
 load();cleanup=()=>{alive=false;clearTimeout(proxima);liberarMando();dropGPU();ctl.abort();cancelAnimationFrame(raf);obs.disconnect();engine?.dispose();if(currentScene&&currentScene!==engine)currentScene.dispose(false);currentScene=engine=null;document.removeEventListener('visibilitychange',visibilidad);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',pause)}
}
