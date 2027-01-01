// Laboratorio geográfico. La imagen se mantiene separada de las mediciones de altitud.
const paresVuelo={
 14:['27 de junio de 2022','P-0225_0779_050_04647','P-0225_0779_050_04648','Observa la planta circular de la iglesia y los caminos que cruzan el jardín. La plaza ocupa el centro de la retícula radial.'],
 44:['7 de julio de 2022','P-0224_0596_013_52686','P-0224_0596_013_52687','Busca las copas de las encinas entre los grupos de viviendas. Al sur de la plaza, las escuelas se curvan alrededor del patio.'],
 63:['9 de julio de 2022','P-0224_0708_083_54477','P-0224_0708_083_54478','Compara la coronación de la presa con la central y la carretera del fondo del valle. La diferencia de altura desplaza esos elementos entre las dos tomas.']
};
const compararFuente='https://fototeca.cnig.es/fototeca/';
const notaLaser='https://pnoa.ign.es/pnoa-lidar/segunda-cobertura';
function leerPaisaje(i){
 return verNube(i)+btn('terreno/'+i,paresVuelo[i]?'Par estéreo':'Relieve y vuelos','layers')
}
function referenciaArquitectura(i){
 if(![14,44].includes(i))return '';
 const v=i===44,name=v?'Vegaviana':'Entrerríos',url='https://commons.wikimedia.org/wiki/File:';
 const imagenes=v?[['vegaviana-24.jpg','Ayuntamiento','Vegaviana_24.jpg'],['vegaviana-07.jpg','Iglesia de Nuestra Señora del Rosario de Fátima','Vegaviana_07.jpg'],['vegaviana-11.jpg','Costado de la iglesia','Vegaviana_11.jpg']]:[['entrerrios-ayuntamiento-2010.jpg','Fachada del Ayuntamiento','Entrerrios_-_panoramio.jpg']];
 const by=v?'Estevoaei · 2 de junio de 2022':'Lorenzo Vallés · 14 de agosto de 2010',lic=v?'4.0':'3.0';
 return `<section class="relatos"><h2>Fachadas de ${name}</h2><p>${v?'Los huecos de los campanarios y el pórtico se reconocen en estas fotografías de 2022. El visor proyecta las partes visibles del mural, los campanarios y el consistorio sobre la geometría.':'El visor proyecta la fotografía de 2010 sobre el cuerpo superior del ayuntamiento. El plano de 1954 permite comparar el proyecto y la obra construida. Los pilares del soportal se separan 4,50 m entre ejes.'}</p>
 <div class="galeriaObra">${imagenes.map(([f,t,u])=>`<figure><a href="${url+u}" target="_blank" rel="noopener"><img src="fachadas/${f}" loading="lazy" alt="${t} de ${name}"><figcaption>${t} ↗</figcaption></a></figure>`).join('')}</div>
 <small>${by} · Wikimedia Commons · ${href('https://creativecommons.org/licenses/by-sa/'+lic+'/','CC BY-SA '+lic)}</small>
 ${historiasFachadas.filter(x=>x.i===i).map(h=>entrada(h)).join('')}
 <div class="actions">${btn('visita/'+i,'Visitar la plaza','people','solid')}${leerPaisaje(i)}</div></section>`
}
function entrada(h,link=''){
 return `<details><summary>${esc(h.titulo)}</summary><p>${esc(h.texto)}</p><small>${href(h.url,h.fuente)}</small>${link?'<div class="actions">'+link+'</div>':''}</details>`
}
function historiasDelAgua(i,obra=false){
 const list=historiasObras.filter(h=>obra?h.i===i:h.pueblos?.includes(i));if(!list.length)return '';
 return `<section class="relatos"><h2>${obra?'Historias de la obra':'El agua en la vida del pueblo'}</h2>${list.map(h=>entrada(h,obra?(h.pueblos||[]).map(k=>btn('pueblo/'+k,pueblos[k].name,'pin','bare')).join(''):btn('obra/'+h.i,red[h.i].name,'map','bare'))).join('')}</section>`
}
function fondoAgua(){
 return wrap(intro('Guadiana y Tajo · Historia local','Vivir del agua','El primer riego, los turnos, los caminos cortados por los pantanos y los oficios que aparecieron alrededor de cada obra.')+
 `<div class="toolbar filtrosNotas"><input id="buscarNota" type="search" aria-label="Buscar en los relatos" placeholder="Acequia, barca, expropiación…">${selectorProv('provNota')}<select id="tipoNota" aria-label="Tipo de obra"><option value="">Todas las obras</option>${[...new Set(historiasObras.map(h=>red[h.i].tipo))].sort().map(t=>'<option>'+esc(t)+'</option>').join('')}</select></div>
 <p id="nNotas" role="status"></p><div class="lecturas" id="notas"></div>`)
}
function activarAgua(){
 const display=()=>{
  const q=norm($('#buscarNota').value),pr=$('#provNota').value,tipo=$('#tipoNota').value;
  const items=historiasObras.filter(h=>{
   const d=red[h.i];return (!pr||d.prov.includes(pr))&&(!tipo||tipo===d.tipo)&&norm([h.texto,h.titulo,d.name,d.tipo,d.zona,h.fuente,...(h.pueblos||[]).map(j=>pueblos[j].name)].join(' ')).includes(q)
  }).sort((a,b)=>a.i-b.i);
  $('#nNotas').textContent=items.length+' relatos de '+new Set(items.map(h=>h.i)).size+' obras';
  $('#notas').innerHTML=items.map(h=>`<article>${tag(red[h.i].name)}<h2>${esc(h.titulo)}</h2><p>${esc(h.texto)}</p><small>${href(h.url,h.fuente)}</small><div class="actions">${btn('obra/'+h.i,'Ficha de la obra','map','bare')}${(h.pueblos||[]).map(k=>btn('pueblo/'+k,pueblos[k].name,'pin','bare')).join('')}</div></article>`).join('')||'<p>Prueba con otro término o cambia los filtros.</p>'
 };
 $('#buscarNota').oninput=$('#provNota').onchange=$('#tipoNota').onchange=display;display()
}
function estereo(i){
 const p=paresVuelo[i];if(!p)return '';
 return `<section class="analisis"><div class="estereo" id="doble">
 <div class="marcoPar"><canvas id="par" width="1540" height="1540" aria-label="Fotogramas rectificados. Toca la imagen para localizar el par más cercano."></canvas><output id="marcaPar">Preparando el par…</output></div>
 <div>${tag('Fotogrametría · '+p[0])}<h2>Dos miradas sobre ${i===63?'la presa de Cíjara':nombreLugar(i)}</h2>
 <p>${p[3]}</p>
 <div class="camaras" id="opcionesPar">${['Comparar','Alternar','Anaglifo'].map((t,j)=>`<button data-estereo="${j}" aria-pressed="${!j}">${t}</button>`).join('')}</div>
 <label id="mezclaPar">Desliza para comparar<input type="range" min="0" max="100" value="50" id="franja"></label>
 <div class="pareja"><label>Ampliación<select id="zoomPar"><option value="1">1 ×</option><option value="2">2 ×</option><option value="4">4 ×</option></select></label>
 <label><input id="verPuntos" type="checkbox"> Puntos comunes</label></div>
 <p id="infoPar" role="status"></p><div class="actions"><button id="siguientePar" class="btn outline">Otro punto</button><button id="centroPar" class="btn bare">Centrar</button></div>
 <small id="notaPar">Toca un detalle para localizarlo en las dos tomas. El anaglifo se observa con gafas rojo y cian.</small>
 <details><summary>Datos de la restitución</summary><p>Se han rectificado dos recortes de fotogramas PNOA consecutivos y emparejado rasgos visuales. Se descartan coincidencias con más de 1,1 píxeles de separación vertical. La disparidad horizontal permite ver profundidad relativa. Para calcular cotas absolutas haría falta calibración adicional.</p>
 <p>${p[1]}<br>${p[2]}</p><small>PNOA © IGN · Recortes y rectificación de Pueblos de Luz · CC BY 4.0 scne.es · ${href(compararFuente,'Fototeca del CNIG')}</small></details>
 </div></div></section>`
}
function terrenoPage(i){
 const d=lugares[i],p=paresVuelo[i],all=vuelosArchivo[i]||[];
 return wrap(`<div class="sectionhead compact vhead"><h1>${d.name}</h1>${btn(fichaLugar(i),'Abrir ficha','book','bare')}</div>
 <div class="toolbar tripnav"><select id="whereRelieve" aria-label="Lugar del estudio">${destino(i)}</select>${verNube(i)}${btn('visita/'+i,'A pie','people','solid')}${btn('vuelo/'+i,'Avioneta','cube')}${btn('vuelos/'+i,'Ortofotos','layers','bare')}${descargaModelo(i)}</div>
 <div class="accionesPares">${Object.keys(paresVuelo).map(k=>`<a href="#terreno/${k}" ${+k===i?'aria-current="page"':''}>${nombreLugar(+k)}</a>`).join('')}</div>
 ${estereo(i)}
 <section class="analisis">${tag('Perfil del terreno · PNOA LiDAR')}<h2>Una sección de ${d.name}</h2>
 <div class="lineaTerreno"><div class="topo"><canvas id="mapaCota" width="520" height="520" aria-label="Relieve sombreado orientado al norte con línea del perfil"></canvas><span>N ↑</span></div>
 <div><div class="camaras"><button id="oeste" aria-pressed="true">Oeste a este</button><button id="norte" aria-pressed="false">Norte a sur</button></div>
 <label class="barraCota"><span id="corteTexto">Posición del corte</span><input id="corte" type="range" aria-label="Posición del corte" min="0" max="256" value="128"></label>
 <canvas id="lineaCota" width="1040" height="320" aria-label="Perfil de elevaciones, escala vertical ampliada"></canvas><p id="leyendaCota" role="status">Cargando altitudes…</p>
 <small>Malla local de paso 2 m derivada del MDT02 del IGN. El sombreado muestra el terreno, no la altura de los tejados. Las cotas del agua corresponden al levantamiento. El eje vertical se amplía para apreciar los desniveles. ${href(notaLaser,'Origen y cobertura')}</small></div></div></section>
 <section class="analisis">${tag('Archivo de vuelos · CNIG')}<h2>Los negativos y los vuelos digitales</h2><p>Fotogramas cuya huella contiene el centro del lugar. Las fechas son las de toma de cada imagen.</p>
 <div class="serieVuelos">${['A','P'].map((t,j)=>`<article><h3>${j?'PNOA 2022':'Vuelo Americano B'}</h3>${all.filter(([a])=>a.startsWith(t)).map(([a,b])=>`<p>${a}<br><small>${b}</small></p>`).join('')||'<p>Sin identificación individual en esta consulta.</p>'}</article>`).join('')}</div>
 <div class="actions">${btn('vuelos/'+i,'Comparar las ortofotos','layers','solid')}${href(compararFuente,'Consultar la Fototeca del CNIG')}</div><small>© IGN · BTN, MDT02 y Fototeca Digital · CC BY 4.0 scne.es</small></section>`)
}
function activarTerreno(i){
 const ctl=new AbortController();let alive=true;
 cleanup=()=>{alive=false;ctl.abort()};
 $('#whereRelieve').onchange=e=>location.hash='terreno/'+e.target.value;
 if(paresVuelo[i])abrirPar(i,ctl.signal).catch(()=>{if(alive)$('#marcaPar').textContent='No se ha podido abrir este par.'});
 abrirEntorno(i,ctl.signal).then(src=>{
  if(!alive)return;
  const a=src.laser,n=Math.sqrt(a.length),map=$('#mapaCota'),ctx=map.getContext('2d'),profile=$('#lineaCota').getContext('2d');
  const img=document.createElement('canvas');img.width=img.height=n;
  const g=img.getContext('2d'),pixels=g.createImageData(n,n);
  let min=Infinity,max=-Infinity,vertical=false;
  for(let v of a){min=Math.min(v,min);max=Math.max(v,max)}
  for(let j=0;j<a.length;j++){
   const h=(a[j]-min)/Math.max(1,max-min),light=clamp(.65+.09*((a[j+1]??a[j])-(a[j-1]??a[j])+(a[j+n]??a[j])-(a[j-n]??a[j])),.24,1);
   const v=h<.55?h/.55:1,u=Math.max(0,h-.55)/.45;
   const rgb=[34+v*126+u*89,96+v*81+u*35,97+v*19+u*56];
   for(let c=0;c<3;c++)pixels.data[4*j+c]=rgb[c]*light+18;
   pixels.data[4*j+3]=255
  }
  g.putImageData(pixels,0,0);
  const slider=$('#corte');slider.max=n-1;slider.value=(n-1)/2;
  function paint(){
   const row=+slider.value,dx=row*2-(n-1),screen=row*520/(n-1);
   $('#corteTexto').textContent=dx===0?'Corte por el centro':Math.abs(dx)+' m al '+(vertical?dx>0?'este':'oeste':dx>0?'sur':'norte')+' del centro';
   $('#oeste').setAttribute('aria-pressed',!vertical);$('#norte').setAttribute('aria-pressed',vertical);
   ctx.drawImage(img,0,0,520,520);
   ctx.beginPath();ctx.moveTo(vertical?screen:0,vertical?0:screen);ctx.lineTo(vertical?screen:520,vertical?520:screen);
   ctx.lineWidth=7;ctx.strokeStyle='#193932';ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='#ffcb74';ctx.stroke();
   const values=Array.from({length:n},(_,k)=>a[vertical?k*n+row:row*n+k]),lo=Math.min(...values),hi=Math.max(...values);
   const low=Math.floor(lo)-1,high=Math.ceil(hi)+1;
   profile.clearRect(0,0,1040,320);profile.font='24px Arial';profile.fillStyle='#314842';
   for(let k=0;k<4;k++){
    const y=29+k*78;profile.fillText(Math.round(high-(high-low)*k/3)+' m',4,y+7);
    profile.fillRect(94,y,931,1)
   }
   profile.beginPath();profile.moveTo(94,264);
   values.forEach((v,k)=>profile.lineTo(94+930*k/(n-1),29+234*(high-v)/(high-low)));
   profile.lineTo(1024,264);profile.fillStyle='#518773';profile.fill();
   profile.fillStyle='#314842';profile.fillText((vertical?'N':'O')+' · 0 m',94,304);profile.fillText((n-1)*2+' m · '+(vertical?'S':'E'),882,304);
   $('#leyendaCota').textContent='Mínima '+Math.round(lo)+' m · Máxima '+Math.round(hi)+' m · Desnivel '+Math.round(hi-lo)+' m'
  }
  $('#oeste').onclick=()=>{vertical=false;paint()};$('#norte').onclick=()=>{vertical=true;paint()};
  map.onclick=e=>{const r=map.getBoundingClientRect();slider.value=Math.round((n-1)*(vertical?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height));paint()};
  slider.oninput=paint;paint()
 }).catch(()=>{if(alive)$('#leyendaCota').textContent='El relieve de este lugar no se ha podido cargar.'})
}

async function abrirPar(i,signal){
 const [im0,im1,data]=await Promise.all([...[0,1].map(async n=>{
  const im=new Image();im.src='pares/'+i+'-'+n+'.jpg';await im.decode();return im
 }),fetch('pares/'+i+'.json',{signal}).then(r=>r.json())]);
 if(signal.aborted)return;
 const view=$('#par'),ctx=view.getContext('2d'),n=data.n,slider=$('#franja'),zoom=$('#zoomPar'),on=$('#verPuntos');
 let pos=0,mode=0,side=0,cx=n/2,cy=n/2,anaglifo;
 const pairs=data.pares;
 function show(){
  const z=+zoom.value,size=n/z,left=clamp(cx-size/2,0,n-size),top=clamp(cy-size/2,0,n-size),edge=n*+slider.value/100;
  const draw=im=>ctx.drawImage(im,left,top,size,size,0,0,n,n);
  if(mode===0){
   draw(im1);ctx.save();ctx.beginPath();ctx.rect(0,0,edge,n);ctx.clip();draw(im0);ctx.restore();
   ctx.fillStyle='#fffbef';ctx.fillRect(edge-2,0,4,n)
  }else if(mode===1)draw(side?im1:im0);
  else{
   if(!anaglifo){
    anaglifo=document.createElement('canvas');anaglifo.width=anaglifo.height=n;
    const g=anaglifo.getContext('2d',{willReadFrequently:true});
    g.drawImage(i===63?im0:im1,0,0);const a=g.getImageData(0,0,n,n);
    g.drawImage(i===63?im1:im0,0,0);const b=g.getImageData(0,0,n,n);
    for(let k=0;k<a.data.length;k+=4){
     a.data[k]=a.data[k]*.27+a.data[k+1]*.6+a.data[k+2]*.13;
     a.data[k+1]=a.data[k+2]=b.data[k]*.27+b.data[k+1]*.6+b.data[k+2]*.13
    }
    g.putImageData(a,0,0)
   }
   draw(anaglifo)
  }
  const point=(p,j)=>[(p[j]-left)*z,(p[j+1]-top)*z];
  if(on.checked&&mode!==2){
   ctx.fillStyle='#fcda83';ctx.strokeStyle='#213b33';ctx.lineWidth=2;
   for(const p of pairs){
    const j=mode?side*2:(p[0]-left)*z<edge?0:2;
    const [x,y]=point(p,j);
    if(x<0||y<0||x>n||y>n)continue;
    ctx.beginPath();ctx.arc(x,y,4.2,0,Math.PI*2);ctx.fill();ctx.stroke()
   }
   let p=pairs[pos];ctx.lineWidth=6;
   for(let j of [0,2]){
    if(mode===1&&side*2!==j)continue;
    ctx.beginPath();ctx.arc(...point(p,j),j?31:21,0,Math.PI*2);ctx.strokeStyle=j?'#72fdff':'#ffb056';ctx.stroke()
   }
  }
  $('#marcaPar').textContent=mode===2?'Rojo · Cian':mode===1?'Toma '+(side?'B':'A'):'A  /  B';
  $('#infoPar').textContent=pairs.length.toLocaleString('es-ES')+' puntos emparejados · Error vertical mediano '+data.error.toLocaleString('es-ES')+' px';
  if(on.checked&&mode!==2)$('#infoPar').textContent+=' · Punto '+(pos+1)+' · Desplazamiento horizontal '+Math.abs(pairs[pos][0]-pairs[pos][2]).toFixed(1).replace('.',',')+' px';
  $('#mezclaPar').hidden=mode!==0;$('#opcionesPar').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',mode===j));
  $('#siguientePar').disabled=mode===2;on.disabled=mode===2;
  $('#notaPar').textContent=['Toca el encuadre para seleccionar un detalle. Los aros naranja y cian señalan su posición en A y B.','Pulsa Alternar de nuevo para pasar de una toma a otra. El círculo sigue el mismo punto.','Usa gafas de anaglifo con el filtro rojo en el ojo izquierdo. Si notas fatiga, vuelve a Comparar.'][mode]
 }
 const center=()=>{const p=pairs[pos];cx=(p[0]+p[2])/2;cy=(p[1]+p[3])/2};
 function nearest(x,y){
  let d=Infinity;
  pairs.forEach((p,k)=>{let r=(x-p[0])**2+(y-p[1])**2;if(r<d){d=r;pos=k}})
 }
 view.onclick=e=>{
  const rect=view.getBoundingClientRect(),size=n/+zoom.value;
  cx=clamp(cx-size/2,0,n-size)+size*(e.clientX-rect.left)/rect.width;
  cy=clamp(cy-size/2,0,n-size)+size*(e.clientY-rect.top)/rect.height;
  nearest(cx,cy);if(mode!==2)on.checked=true;show()
 };
 $('#siguientePar').onclick=()=>{pos=(pos+1)%pairs.length;center();on.checked=true;show()};
 $('#centroPar').onclick=()=>{cx=cy=n/2;nearest(cx,cy);zoom.value=1;slider.value=50;show()};
 for(let b of $$('[data-estereo]'))b.onclick=()=>{const k=+b.dataset.estereo;if(k===1)side=mode===1?1-side:0;mode=k;show()};
 slider.oninput=on.onchange=zoom.onchange=show;nearest(cx,cy);show()
}
