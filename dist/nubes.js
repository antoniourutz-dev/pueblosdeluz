// Coordenadas métricas locales ENU. Las dos campañas conservan sus propios puntos.
const cifra=n=>Number(n).toLocaleString('es-ES');
const verNube=i=>capturasReales[i]?btn('nube/'+i,'Nube 3D','cube'):'';
const fechasMapa={14:'1940',44:'1944',63:'1936'};
const guiasNube={
 14:['La plaza y sus radios','La iglesia circular y la plaza se distinguen en medio de dos tramas de calles. Compara los tejados con las copas de los árboles.'],
 44:['Encinas entre las casas','Selecciona «Por clase» en la vista LiDAR para separar las encinas de las hileras de casas. Busca la plaza entre el ayuntamiento y la iglesia.'],
 63:['El salto del Guadiana','Gira la presa para reconocer la coronación y el cauce inferior. Las zonas de agua sin retornos quedan vacías.']
};
function nubePage(i){
 if(!capturasReales[i])i=14;
 if(i===73)i=63;
 const d=capturasReales[i],f=paresVuelo[i],dam=i===63,full=!!f,guia=guiasNube[i]||['El relieve de '+nombreLugar(i),'Cambia el color a «Por clase» para distinguir edificios, vegetación y suelo. La nube sitúa la zona de referencia de la ficha.'];
 return wrap(`<section class="campo">
 <div class="sectionhead compact vhead"><div>${tag('El territorio en tres dimensiones')}<h1>${nombreLugar(i)}</h1></div>
 <div class="actions">${btn('visita/'+i,'A pie','people')}${btn('vuelo/'+i,'Avioneta','cube')}${btn('terreno/'+i,full?'Perfil y par estéreo':'Perfil y vuelos','layers','bare')}</div></div>
 <div class="accionesPares"><select id="seleccionNube" aria-label="Cambiar de lugar">${destino(i)}</select>${[14,44,63].map(k=>`<a href="#nube/${k}" ${k===i?'aria-current="page"':''}>${nombreLugar(k)}</a>`).join('')}</div>
 <div class="banco">
  <div class="nubeMarco"><canvas tabindex="0" id="lienzoNube" aria-label="Nube de puntos de ${nombreLugar(i)}. Flechas para girar, más y menos para acercar, tecla Inicio para restablecer."></canvas>
   <div class="rotulo"><b id="nombreToma"></b><span id="puntos" role="status">Cargando puntos…</span></div>
   <div class="zoomNube"><button id="masNube" aria-label="Acercar">+</button><button id="menosNube" aria-label="Alejar">−</button><button id="reponer" aria-label="Restablecer vista" title="Restablecer vista">⟲</button></div>
   <span id="escalaNube"></span><span class="marcaIGN">PNOA © IGN · CC BY 4.0 scne.es</span>
  </div>
  <div class="controlesNube">
   <h2>${guia[0]}</h2><p>${guia[1]}</p>
   <div class="camaras" role="group" aria-label="Origen de los puntos"><button ${full?"":"hidden"} data-sensor="foto" aria-pressed="true">Fotogrametría</button><button data-sensor="laser" aria-pressed="false">LiDAR</button></div>
   <label>Color<select id="colorNube"><option value="rgb">Fotográfico</option><option value="alto">Por cota</option><option value="clase" disabled>Por clase · LiDAR</option></select></label>
   <div id="leyendaNube" hidden></div>
   <label>Vista<select id="vistaNube"><option>Perspectiva general</option><option>Desde arriba</option><option>De perfil</option><option>${dam?'Aliviadero':full?'Plaza':'Centro'}</option></select></label>
   <label><span>Relieve <output id="factor">1 ×</output></span><input id="exagerar" type="range" min="1" max="4" step=".25" value="1"></label>
   <div id="sonda" aria-live="polite">Pulsa sobre un punto para leer su cota.</div>
   <small>Arrastra para girar. Usa la rueda o los botones para ampliar y Mayús + arrastre para desplazar. Con dos dedos puedes ampliar y desplazar.</small>
   <button id="guardarPly" class="btn outline" disabled>Descargar muestra PLY</button>
  </div>
 </div>
 <p class="resumenAlturas">${Object.keys(alturasLaser[i]||{}).length?cifra(Object.keys(alturasLaser[i]).length)+" huellas de edificio con alturas estimadas a partir de retornos LiDAR en el entorno.":""}</p>
 <details class="metodoNube"><summary>Procedencia y precisión de los puntos</summary>
 <p><b>LiDAR · ${cifra(d.laser)} retornos.</b> Segunda cobertura del PNOA, ${i===106?'lotes de 2018 y 2019':i===107?'lote de 2019':'lote de 2018'}${i===44?' con marcas de tiempo de febrero de 2019':''}. ${full?'Se han recortado 600 m de lado.':'El recorte de 510 m procede de los tres primeros niveles de detalle de las teselas COPC.'} El visor usa ${cifra(d.laserWeb)} puntos de la zona central y omite la clase de ruido. La clase de cada retorno procede de los ficheros de origen.</p>
 ${full?`<p><b>Fotogrametría · ${cifra(d.foto)} puntos calculados.</b> Dos fotogramas del ${f[0]}, ${f[1]} y ${f[2]}. Se han estimado profundidades por coincidencia estéreo y ajustado el resultado al terreno local. El visor muestra ${cifra(d.fotoWeb)} puntos de la restitución. ${i===14?'La focal de 79,8 mm es estimada. El certificado del lote sur corresponde a otra cámara.':''}</p>
 <p>En los sectores de terreno usados para comprobar el ajuste, la diferencia vertical absoluta mediana fue de ${d.dif.toFixed(2).replace('.',',')} m. Es una comparación interna con el LiDAR usado como referencia. Las cubiertas, los árboles, el agua y las paredes verticales tienen mayor incertidumbre. No deduzcas cambios constructivos solo por las diferencias entre campañas.</p>`:''}
 <small>La muestra PLY utiliza X este e Y norte respecto al centro (${lugares[i].lat}, ${lugares[i].lon}) y Z en metros de cota. El control de relieve modifica solo la visualización.</small>
 <div class="refs">${href('https://pnoa.ign.es/pnoa-imagen/productos-disponibles','IGN · Datos de vuelo y calibración')}${href(notaLaser,'IGN · PNOA LiDAR')}${d.fuentes.map((s,k)=>href(s,'Open LiDAR Data · Flai · Tesela COPC '+(k+1))).join('')}</div></details>
 </section>${full?epocasPage(i):`<div class="actions">${btn("vuelos/"+i,"Comparar vuelos históricos","layers")}${btn(fichaLugar(i),"Historia del lugar","book")}</div>`}`)
}
function epocasPage(i){
 const fechas=[fechasMapa[i],'1956–1957','1973–1986','Actualidad'];
 return `<section class="epocas" id="historico">${tag('Historia del paisaje')}<h2>${i===63?'Del portillo al embalse':'Antes y después de la colonización'}</h2>
 <div class="corteTiempo"><div>
 <div class="camaras">${fechas.map((f,k)=>`<button data-corte="${k}" aria-pressed="${k===1}">${f}</button>`).join('')}</div>
 <div class="fotoTiempo"><img src="levantamientos/${i}-etapa-3.jpg" alt="Ortofoto actual de ${nombreLugar(i)}"><img id="fotoCorte" src="levantamientos/${i}-etapa-1.jpg" alt="Vuelo Americano B"><div id="bordeCorte"></div></div>
 <label id="mezclaTiempo"><span>Comparar con la actualidad</span><input id="deslizaTiempo" type="range" min="0" max="100" value="65" aria-label="Porción de la imagen histórica"></label>
 <small id="pieCorte"></small></div>
 <div class="hitosTiempo">${fasesLugar[i].map((h,k)=>`<article data-fase="${k}">${tag(h.fecha)}<h3>${esc(h.titulo)}</h3><p>${esc(h.texto)}</p><small>${href(h.url,h.fuente)}</small></article>`).join('')}
 <p class="muted">Cada imagen cubre 850 m de lado. La fecha del documento puede diferir de la del vuelo. Los mapas antiguos tienen pequeñas diferencias de posición.</p></div></div></section>`
}
function vincularEpocas(i){
 const desliza=$('#deslizaTiempo'),visor=$('#fotoCorte'),rotulos=['Primera edición del MTN50 · '+fechasMapa[i],'Vuelo Americano B · 1956–1957','Vuelo Interministerial · 1973–1986','PNOA · Máxima actualidad'];
 let actual=1;
 function mostrar(){
  const v=actual===3?0:+desliza.value;
  visor.style.clipPath='inset(0 '+(100-v)+'% 0 0)';$('#bordeCorte').style.left=v+'%';
  $('#bordeCorte').hidden=actual===3;$('#mezclaTiempo').hidden=actual===3
 }
 desliza.oninput=mostrar;
 function cambiar(k){
  actual=k;visor.src='levantamientos/'+i+'-etapa-'+k+'.jpg';visor.alt=rotulos[k];
  $('#pieCorte').textContent=rotulos[k]+' · © IGN · CC BY 4.0 scne.es';
  $$('[data-corte]').forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
  $$('[data-fase]').forEach((h,j)=>h.classList.toggle('destacada',j===Math.min(2,k)));
  mostrar()
 }
 $$('[data-corte]').forEach((b,j)=>b.onclick=()=>cambiar(j));cambiar(1)
}

// El visor usa un búfer de profundidad también en navegadores sin WebGL.
function decodificarNube(buf,offsetZ=400){
 if(!buf.byteLength||buf.byteLength%10)throw Error('Bloque incompleto');
 const n=buf.byteLength/10,bytes=new Uint8Array(buf),dv=new DataView(buf),xyz=new Float32Array(3*n);
 for(let k=0;k<n;k++){
  xyz[3*k]=dv.getInt16(k*10,true)/100;
  xyz[3*k+1]=dv.getInt16(k*10+2,true)/100;
  xyz[3*k+2]=offsetZ+dv.getInt16(k*10+4,true)/100
 }
 return {n,bytes,xyz}
}
function comoPly(data){
 const head=new TextEncoder().encode('ply\nformat binary_little_endian 1.0\ncomment PNOA IGN CC BY 4.0 scne.es - Pueblos de Luz - x east y north z elevation (m)\nelement vertex '+data.n+'\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nproperty uchar classification\nend_header\n');
 const body=new Uint8Array(16*data.n),dv=new DataView(body.buffer);
 for(let k=0;k<data.n;k++){
  for(let j=0;j<3;j++)dv.setFloat32(16*k+4*j,data.xyz[3*k+j],true);
  body.set(data.bytes.subarray(10*k+6,10*k+10),16*k+12)
 }
 return new Blob([head,body],{type:'application/octet-stream'})
}
function activarNube(i){
 if(!capturasReales[i])i=14;
 if(i===73)i=63;
 $('#seleccionNube').onchange=e=>location.hash='nube/'+e.target.value;
 if(paresVuelo[i])vincularEpocas(i);
 const canvas=$('#lienzoNube'),ctx=canvas.getContext('2d',{alpha:false}),sonda=$('#sonda'),scale=$('#escalaNube'),color=$('#colorNube'),vista=$('#vistaNube'),txt=$('#puntos'),guardar=$('#guardarPly'),rango=$('#exagerar'),leyenda=$('#leyendaNube');
 const cache={},ctl=new AbortController(),dam=i===63,meta=capturasReales[i],base=meta.base??(dam?423:i===44?259:277),cartel=$('#nombreToma');
 const clases=['Sin clasificar','Sin asignar','Terreno','Vegetación baja','Vegetación media','Vegetación alta','Edificación','Ruido',null,'Agua'];
 const tinta=[[168,173,169],[149,156,161],[217,189,147],[182,198,115],[102,176,101],[41,137,102],[226,108,76],[75,75,79],null,[74,153,213]];
 let id='foto',data,yaw,pitch,zoom,sx,sy,cacheZ,indices,frame,seq=0,pixel=1,bg,anchorX,anchorY;
 const fingers=new Map();
 function draw(){
  frame=0;if(!data)return;
  const w=canvas.width,h=canvas.height,total=w*h,mag=+rango.value;
  const cx=w/2+sx*pixel,cy=h/2+sy*pixel,sc=Math.min(w,h*1.12)/440*zoom;
  const co=Math.cos(yaw),si=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch);
  const {bytes,xyz,n}=data;
  cacheZ.fill(-1e8);indices.fill(-1);
  const rgb=color.value==='rgb',cats=color.value==='clase';
  let reach=clamp(Math.round(sc*(n<160000?1.13:.84)),1,6);
  if(n<60000)reach=Math.min(8,Math.max(2,Math.round(sc*1.94)));
  const fast=fingers.size>0&&n>95000,skip=fast?2:1;
  if(fast)reach=Math.min(6,reach+1);
  const spacing=sc*(dam?1.1:.7);
  for(let k=0;k<n;k+=skip){
   const a=3*k,x=xyz[a]-anchorX,y=xyz[a+1]-anchorY,z=(xyz[a+2]-base)*mag;
   const s=x*si-y*co,u=Math.round(cx+sc*(x*co+y*si)),v=Math.round(cy+sc*(s*p-z*q)),d=s*q+z*p;
   if(u<reach||u>=w-reach||v<reach||v>=h-reach)continue;
   for(let dy=-reach;dy<=reach;dy++){
    const row=(v+dy)*w+u;
    const dxmax=reach>1&&Math.abs(dy)===reach?reach-1:reach;
    for(let dx=-dxmax;dx<=dxmax;dx++){
     const l=row+dx;if(d>cacheZ[l]){cacheZ[l]=d;indices[l]=k}
    }
   }
  }
  const pixels=bg.data,offset=Math.max(2,reach+1),lim=dam?110:21;
  for(let n=0;n<total;n++){
   const k=indices[n],a=n*4;
   if(k<0){pixels[a]=19;pixels[a+1]=37;pixels[a+2]=37;pixels[a+3]=255;continue}
   const b=k*10+6;
   let r,g,bl;
   if(rgb){r=bytes[b];g=bytes[b+1];bl=bytes[b+2]}
   else if(cats)[r,g,bl]=tinta[bytes[b+3]]||tinta[0];
   else{
    const t=clamp((xyz[k*3+2]-base+(dam?65:3))/lim,0,1);
    r=38+215*t;g=126+87*Math.sin(t*3);bl=180-114*t
   }
   const shadow=Math.max(0,cacheZ[n-offset]-cacheZ[n],cacheZ[n-offset*w]-cacheZ[n])||0;
   const light=(rgb?1.13:1)*Math.max(.5,1-shadow*.14/(1+spacing*.25));
   pixels[a]=r*light;pixels[a+1]=g*light;pixels[a+2]=bl*light;pixels[a+3]=255
  }
  ctx.putImageData(bg,0,0);
  let length=[100,50,25,10,5,2,1].find(m=>m*sc/pixel<125)||1;
  scale.style.width=length*sc/pixel+'px';scale.textContent=length+' m'
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function resize(){
  let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  pixel=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1000000/(w*h)));
  canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
  const n=canvas.width*canvas.height;
  cacheZ=new Float32Array(n);indices=new Int32Array(n);indices.fill(-1);bg=ctx.createImageData(canvas.width,canvas.height);request()
 }
 function preset(k){
  sx=sy=anchorX=anchorY=0;zoom=k===3?2.45:1;
  pitch=[.79,Math.PI/2,.083,.46][k];yaw=k===1?0:dam?-.505:.32;
  if(k===3&&!dam&&paresVuelo[i]){anchorX=i===14?-58:-10;anchorY=i===14?81:-25}
  if(k===2)zoom=.94;
  vista.selectedIndex=k;request()
 }
 function paintMode(){
  const v=color.value;
  leyenda.hidden=v==='rgb';
  leyenda.textContent=v==='clase'?'Arena · terreno   /   Verde · vegetación   /   Teja · edificios   /   Gris · otros':'Azul · cotas bajas   /   Amarillo · cotas altas';
  request()
 }
 async function load(idNew){
  id=idNew;const current=++seq;data=null;
  ctx.clearRect(0,0,canvas.width,canvas.height);guardar.disabled=true;
  const laser=id==='laser';
  cartel.textContent=laser?'LiDAR · '+(i===44?'2019':i===106?'lotes 2018–2019':i===107?'lote 2019':'lote 2018'):'Fotogrametría · 2022';
  txt.textContent='Cargando puntos…';sonda.textContent='Pulsa sobre un punto para leer su cota.';
  color.options[2].disabled=!laser;if(!laser&&color.value==='clase')color.value='rgb';
  $$('[data-sensor]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sensor===id));
  try{
   if(!cache[idNew]){
    let raw;
    if(meta.part!=null){
     const res=await fetch(`levantamientos/sector-${meta.part}.bin`,{signal:ctl.signal});if(!res.ok)throw Error("Datos");
     raw=(await res.arrayBuffer()).slice(meta.offset,meta.offset+meta.laserWeb*10)
    }else{
    const files=await Promise.all([0,1,2].map(async k=>{
     let res=await fetch('levantamientos/'+i+'-'+idNew+'-'+k+'.bin',{signal:ctl.signal});if(!res.ok)throw Error('Carga');return res.arrayBuffer()
    }));
    if(current!==seq)return;
    raw=await new Blob(files).arrayBuffer()}
    if(current!==seq)return;
    if(raw.byteLength!==meta[idNew+'Web']*10)throw Error('Tamaño');
    cache[idNew]=decodificarNube(raw,meta.base)
   }
   data=cache[idNew];txt.textContent=cifra(data.n)+' puntos en la vista · muestra de '+cifra(meta[id]);
   guardar.disabled=false;paintMode()
  }catch(e){if(current===seq&&!ctl.signal.aborted)txt.textContent='No se ha podido abrir la muestra. Pulsa de nuevo la capa para reintentar.'}
 }
 function magnify(r){zoom=clamp(zoom*r,.55,7);request()}
 function turn(x,y){yaw+=x;pitch=clamp(pitch+y,.025,Math.PI/2);request()}
 function sample(e){
  if(!data)return;
  const box=canvas.getBoundingClientRect(),u=Math.round((e.clientX-box.left)*pixel),v=Math.round((e.clientY-box.top)*pixel);
  const k=indices[u+canvas.width*v];if(!(k>=0)){sonda.textContent='Sin punto aquí. Prueba en otra superficie.';return}
  const cls=data.bytes[10*k+9],z=data.xyz[3*k+2];
  sonda.textContent='Cota '+z.toFixed(1).replace('.',',')+' m · '+(id==='laser'?clases[cls]||'Clase '+cls:'Correspondencia estéreo')
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:false});
  if(fingers.size>1)for(let f of fingers.values())f.moved=true
 };
 canvas.onpointermove=e=>{
  const t=fingers.get(e.pointerId);if(!t)return;
  const dx=e.clientX-t.x,dy=e.clientY-t.y;
  if(!t.moved&&Math.hypot(dx,dy)<3)return;
  t.moved=true;
  if(fingers.size===2){
   const o=Array.from(fingers.values()).find(f=>f!==t);
   magnify(Math.hypot(e.clientX-o.x,e.clientY-o.y)/Math.max(1,Math.hypot(t.x-o.x,t.y-o.y)));
   sx+=dx/2;sy+=dy/2
  }else if(e.shiftKey||e.buttons===2){sx+=dx;sy+=dy;request()}
  else turn(dx*.009,dy*.007);
  t.x=e.clientX;t.y=e.clientY
 };
 canvas.onpointerup=e=>{const f=fingers.get(e.pointerId);if(f&&!f.moved)sample(e);fingers.delete(e.pointerId);request()};
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{fingers.delete(e.pointerId);request()};
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(clamp(-e.deltaY*.0016,-.45,.45)))};
 canvas.onkeydown=e=>{
  const action={ArrowUp:()=>turn(0,.1),ArrowDown:()=>turn(0,-.1),ArrowLeft:()=>turn(-.14,0),ArrowRight:()=>turn(.14,0),'+':()=>magnify(1.2),'-':()=>magnify(.83),Home:()=>preset(0)}[e.key];
  if(typeof action==='function'){e.preventDefault();action()}
 };
 $('#masNube').onclick=()=>magnify(1.33);$('#menosNube').onclick=()=>magnify(.75);
 $('#reponer').onclick=()=>{rango.value='1';rango.oninput();preset(0)};
 vista.onchange=()=>preset(vista.selectedIndex);color.onchange=paintMode;
 rango.oninput=()=>{$('#factor').textContent=rango.value.replace('.',',')+' ×';request()};
 guardar.onclick=()=>{
  if(!data)return;
  const a=document.createElement('a');a.href=URL.createObjectURL(comoPly(data));a.download=nombreLugar(i)+'-'+id+'.ply';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 };
 $$('[data-sensor]').forEach(b=>b.onclick=()=>load(b.dataset.sensor));
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();preset(0);load(meta.foto?'foto':'laser');
 cleanup=()=>{seq++;ctl.abort();ro.disconnect();cancelAnimationFrame(frame)}
}
