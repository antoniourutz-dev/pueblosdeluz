const merc=(lon,lat)=>[lon*111319.49079,6378137*Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))];
const coords=d=>merc(d.lon,d.lat);
const wms=(old,x,y,w,h,px,py)=>'https://www.ign.es/'+(old?'wms/pnoa-historico':'wms-inspire/pnoa-ma')+'?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS='+(old?'AMS_1956-1957':'OI.OrthoimageCoverage')+'&STYLES=&CRS=EPSG:3857&BBOX='+[x-w/2,y-h/2,x+w/2,y+h/2].map(n=>n.toFixed(2)).join(',')+'&WIDTH='+px+'&HEIGHT='+py+'&FORMAT=image/jpeg';
const mapaIGN=url=>url.replace('wms-inspire/pnoa-ma','wms-inspire/mapa-raster').replace('OI.OrthoimageCoverage','mtn_rasterizado').replace('image/jpeg','image/png');
const series=[['1956–1957','Vuelo Americano B','AMS_1956-1957'],['1973–1986','Vuelo Interministerial','Interministerial_1973-1986'],['1981–1986','Vuelo Nacional','Nacional_1981-1986']];
function mapPage(i){return wrap(`<div class="sectionhead compact"><h1>Atlas de Extremadura</h1>${btn('pueblos','Ver directorio','town','bare')}</div>
<div class="toolbar"><select id="where" aria-label="Centrar en un lugar">${destino(i)}</select><select id="which" aria-label="Elegir ámbito"><option>Todo el atlas</option><option>Todos los núcleos</option><option>Badajoz</option><option>Cáceres</option><option>Infraestructuras</option><option>Las dos Vegas</option>${zonaObras.map(z=>`<option>${z}</option>`).join('')}</select><select id="aerial" aria-label="Fondo del mapa"><option>Topográfico IGN</option><option>Ortofoto actual</option><option>Esquema de los ríos</option></select><button class="btn outline" id="hydro" aria-pressed="false">Red de agua</button></div>
<div class="maplayout"><div id="geo" tabindex="0" aria-label="Mapa. Usa más y menos para ampliar y las flechas para desplazar."><div id="draw"></div><div class="zoom"><button id="zi" aria-label="Acercar">+</button><button id="zo" aria-label="Alejar">−</button><button id="resetMap" aria-label="Reencuadrar">${ic('map')}</button></div><div id="scale"></div><small id="status"></small></div><div id="sel"></div></div>
<div class="legend"><span>Vegas Bajas</span><span>Vegas Altas</span><span>Otros ámbitos del INC</span><span>Infraestructuras</span>${btn("infraestructuras","Ver inventario","book","bare")}</div><p class="muted">Los círculos señalan pueblos y los cuadrados, obras con una localización de referencia. Activa «Red de agua» para consultar los cauces cartografiados por el IGN cerca de la selección. Las acequias aparecen en verde, otros cauces artificiales en azul oscuro y los ríos en azul claro. La capa es local y actual. El dibujo de los ríos está simplificado. Selecciona un pueblo para consultar sus documentos y comparar los vuelos.</p><small>Coordenadas de Mapcarta, GeoNames, Wikipedia y © colaboradores de OpenStreetMap. Cartografía y PNOA © IGN · CC BY 4.0 scne.es. <a href="#fuentes">Créditos</a></small>`)}
function setupMap(i,specific,soloObras=false){
 const box=$('#geo'),draw=$('#draw'),sel=$('#sel'),reg=$('#which'),where=$('#where'),all=lugares.map((d,k)=>k);
 let center=coords(lugares[i]),m=120,zones=[],air=1,timer,seq=0,drag=null;
 let showNet=false,hydroJob,net=null;
 function layer(){
  if(!showNet||!net||net.id!==i)return;
  const cnv=document.createElement('canvas'),W=box.clientWidth,H=box.clientHeight;
  cnv.className='hydromap';cnv.width=2*W;cnv.height=2*H;const ctx=cnv.getContext('2d');
  const [X,Y]=coords(lugares[i]),scale=m*Math.cos(lugares[i].lat*Math.PI/180);
  ctx.scale(2,2);ctx.translate(W/2+(X-center[0])/m,H/2-(Y-center[1])/m);
  const items=net.data.water.filter(d=>!d.buried);
  for(let w of items.sort((a,b)=>a.line-b.line)){
   ctx.beginPath();w.p.forEach(([x,y],j)=>ctx[j?'lineTo':'moveTo'](x/scale,y/scale));
   if(!w.line){ctx.fillStyle='#007ca84a';ctx.fill();continue}
   let acequia=/ACEQUIA/.test(w.sub),canal=w.kind.includes('cau_art');
   ctx.strokeStyle='#fffc';ctx.lineWidth=acequia?2.75:4;ctx.stroke();
   ctx.strokeStyle=acequia?'#00796c':canal?'#143d9f':w.kind.includes('presa')?'#8a401b':'#208cb8';ctx.lineWidth=acequia?1.4:2.5;ctx.stroke()
  }
  draw.querySelector('svg').after(cnv)
 }
 async function requestNet(){
  hydroJob?.abort();net=null;const b=$('#hydro');b.setAttribute('aria-pressed',showNet);
  if(!showNet){b.textContent='Red de agua';render();return}
  b.textContent='Cargando red…';let ctl=hydroJob=new AbortController(),id=i;
  let data=await actuales(id,ctl.signal,1200,true);if(ctl.signal.aborted||id!==i)return;
  net={id,data};b.textContent=data.tiles?'Ocultar red':'Sin datos del IGN';render()
 }
 $('#hydro').onclick=()=>{showNet=!showNet;if(showNet){center=coords(lugares[i]);m=Math.min(3.2,2500/box.clientWidth);m=Math.max(2,m)}requestNet();render()};
 const rivers=[
 [[-4.9,39.36],[-5.03,39.28],[-5.16,39.14],[-5.25,39.08],[-5.46,39.01],[-5.53,39.05],[-5.6,39.02],[-5.7,39.011],[-5.78,39.005],[-5.85,38.986],[-5.96,38.966],[-6.06,38.949],[-6.17,38.932],[-6.25,38.86],[-6.33,38.91],[-6.40,38.884],[-6.47,38.85],[-6.57,38.85],[-6.62,38.898],[-6.745,38.91],[-6.79,38.897],[-6.88,38.91],[-6.95,38.889],[-7.02,38.887],[-7.11,38.81],[-7.11,38.67],[-7.29,38.44],[-7.31,38.2]],
 [[-5.0,38.82],[-5.3,38.94],[-5.48,38.94],[-5.58,38.961],[-5.71,38.974],[-5.78,39.005]],
 [[-5.0,39.78],[-5.43,39.86],[-5.67,39.79],[-5.85,39.82],[-6.11,39.74],[-6.36,39.7],[-6.63,39.76],[-6.87,39.72],[-7.08,39.65],[-7.5,39.67]],
 [[-5.08,40.06],[-5.37,40.002],[-5.56,39.963],[-5.9,39.89],[-6.11,39.74]],
 [[-6.1,40.4],[-6.22,40.21],[-6.2,40.07],[-6.31,39.99],[-6.48,39.96],[-6.58,39.93],[-6.79,39.86],[-6.87,39.72]]];
 const cities=[['Mérida',-6.344,38.917],['Badajoz',-6.971,38.877],['Don Benito',-5.861,38.956],['Cáceres',-6.37,39.47],['Plasencia',-6.09,40.03],['Jerez de los Caballeros',-6.772,38.322],['Guadiana',-6.14,38.922,1],['Tajo',-6.34,39.699,1],['Zújar',-5.5,38.94,1],['Tiétar',-5.66,39.93,1],['Alagón',-6.57,39.93,1]];
 function select(k){i=k;if(showNet)requestNet();where.value=i;let d=lugares[i],same=all.filter(j=>j!==i&&lugares[j].lat===d.lat&&lugares[j].lon===d.lon);
 if(d.tipo){sel.innerHTML=`${tag(d.tipo+' · '+d.prov)}<h2>${d.name}</h2><p>${d.texto}</p><small>${d.nota||d.fecha}</small><div class="actions">${btn('obra/'+red.indexOf(d),'Abrir ficha','book','solid')}${btn('vuelos/'+i,'Ortofotos','layers')}${btn('vuelo/'+i,'Sobrevolar','cube')}</div>${same.length?'<strong>En este punto</strong>'+same.map(k=>btn('atlas/'+k,lugares[k].name,'','bare')).join(''):''}`;return}
 sel.innerHTML=`${tag(d.zona+' · '+d.prov)}<h2>${d.name}</h2><p>${d.resumen||d.arquitectura}</p><small>Proyecto · ${d.proyecto}</small><div class="actions">${btn('pueblo/'+i,'Abrir ficha','book','solid')}${btn('vuelos/'+i,'Ortofotos','layers') }${btn('visita/'+i,'Visita 3D','cube','bare')}</div>`}
 function fit(focused=false){zones=all.filter(k=>reg.selectedIndex===0||reg.selectedIndex===1&&k<pueblos.length||reg.selectedIndex===4&&k>=pueblos.length||reg.selectedIndex===5&&['Vegas Altas','Vegas Bajas'].includes(lugares[k].zona)||provincias.includes(reg.value)&&lugares[k].prov.includes(reg.value)||reg.value===lugares[k].zona);let pts=zones.map(k=>coords(lugares[k])),x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),dx=Math.max(...x)-Math.min(...x),dy=Math.max(...y)-Math.min(...y);center=focused?coords(lugares[i]):[Math.min(...x)+dx/2,Math.min(...y)+dy/2];m=focused?(showNet?3:14):Math.max(28,dx/(box.clientWidth-95),dy/(box.clientHeight-100));if(!zones.includes(i))select(zones[0]);render()}
 function render(){
  const W=box.clientWidth,H=box.clientHeight,pr=([x,y])=>[(x-center[0])/m+W/2,(center[1]-y)/m+H/2];
  let v=`<svg viewBox="0 0 ${W} ${H}" class="rivers">`;
  if(m>16)for(let [n,line] of rivers.entries()){let p=line.map(q=>pr(merc(...q)));v+=`<polyline points="${p.join(' ')}" fill="none" stroke="#90bcc0" stroke-linejoin="round" stroke-width="${n==0?4:2.5}"/>`}
  v+='</svg>';let reserved=[],pins='';
  const sorted=[i,...zones.filter(k=>k!==i)];for(let k of sorted){let d=lugares[k],[x,y]=pr(coords(d));if(x<0||y<0||x>W||y>H)continue;let name=d.name,width=Math.min(W-16,name.length*7+18),rx=Math.max(2,Math.min(x-width/2,W-width)),ry=y<50?y+12:y-34;
   const overlap=(x1,y1,w,h)=>reserved.some(([X,Y,U,V])=>x1<X+U&&x1+w>X&&y1<Y+V&&y1+h>Y);
   let label=k===i||(!overlap(rx,ry,width,24)&&!zones.some(j=>{let [a,b]=pr(coords(lugares[j]));return j!==k&&a>rx-5&&a<rx+width+5&&b>ry-5&&b<ry+28}));
   if(label){reserved.push([rx,ry,width,24]);pins+=`<button class="mlab ${k===i?'on':''}" data-k="${k}" style="max-width:${W-16}px;left:${rx}px;top:${ry}px" tabindex="-1">${name}</button>`}
   reserved.push([x-9,y-9,18,18]);pins+=`<button class="pin g${k<14?0:k<37?1:k<pueblos.length?2:3} ${k===i?'on':''}" data-k="${k}" style="left:${x}px;top:${y}px" title="${name}" aria-label="${name}"></button>`}
  if(m>16)for(let [s,a,b,r] of cities){let [x,y]=pr(merc(a,b));if(!reserved.some(([X,Y,U,V])=>x-36<X+U&&x+36>X&&y-10<Y+V&&y+10>Y))v+=`<div class="city ${r?'river':''}" style="left:${x}px;top:${y}px">${s}</div>`}
  draw.innerHTML=v+pins;layer();let sc=[.1,.2,.5,1,2,5,10,20,50,100].filter(n=>n*1000/(m*.78)<98).at(-1)||.1;
  $('#scale').innerHTML=`<span style="width:${sc*1000/(m*.78)}px">≈ ${sc>=1?sc+' km':sc*1000+' m'}</span>`;
  $('#status').textContent=zones.length+' lugares · Esquema';clearTimeout(timer);let ticket=++seq;
  if(air){$('#status').textContent='Consultando el IGN…';timer=setTimeout(()=>{let img=new Image();img.onload=()=>{if(ticket===seq){draw.prepend(img);draw.querySelector('svg').style.visibility='hidden';if(air===1)draw.querySelectorAll('.city').forEach(el=>el.hidden=true);$('#status').textContent=air===1?'© IGN · Mapa raster':'© IGN · PNOA'}};img.onerror=()=>{if(ticket===seq)$('#status').textContent='Sin conexión al IGN · Esquema local'};let url=wms(false,...center,W*m,H*m,Math.round(W*1.35),Math.round(H*1.35));img.src=air===1?mapaIGN(url):url},210)}}
 function zoom(f){m=Math.min(1700,Math.max(2,m*f));render()}
 $('#zi').onclick=()=>zoom(.6);$('#zo').onclick=()=>zoom(1/.6);$('#resetMap').onclick=()=>fit();reg.onchange=()=>fit();where.onchange=()=>{select(+where.value);reg.value=lugares[i].zona;fit(true)};
 $('#aerial').onchange=e=>{air=[1,2,0][e.target.selectedIndex];render()};
 draw.onclick=e=>{let a=e.target.closest('[data-k]');if(!a||moved)return;select(+a.dataset.k);center=coords(lugares[i]);if(m>110)m=76;render()};
 let moved=false;draw.onpointerdown=e=>{drag=[e.clientX,e.clientY];moved=false};
 draw.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.abs(dx)+Math.abs(dy)>4){moved=true;draw.setPointerCapture(e.pointerId);draw.style.transform=`translate(${dx}px,${dy}px)`}};
 draw.onpointerup=draw.onpointercancel=e=>{if(!drag)return;if(moved){center[0]-=(e.clientX-drag[0])*m;center[1]+=(e.clientY-drag[1])*m;draw.style.transform='';render()}drag=null};
 box.onkeydown=e=>{if(e.key=='+'||e.key=='-')zoom(e.key=='+'?.65:1.55);if(e.key.startsWith('Arrow')){e.preventDefault();center[0]+=m*65*((e.key=='ArrowRight')-(e.key=='ArrowLeft'));center[1]+=m*65*((e.key=='ArrowUp')-(e.key=='ArrowDown'));render()}};
 box.onwheel=e=>{if(e.ctrlKey||box.matches(':focus-within')){e.preventDefault();zoom(e.deltaY<0?.85:1.18)}};
 if(specific)reg.value=lugares[i].zona;if(soloObras)reg.selectedIndex=4;select(i);fit(specific);let obs=new ResizeObserver(()=>render());obs.observe(box);cleanup=()=>{obs.disconnect();hydroJob?.abort();clearTimeout(timer);seq++}
}
function orthoPage(i){return wrap(`<div class="sectionhead compact"><h1>El paisaje desde el aire</h1>${leerPaisaje(i)}${btn('atlas/'+i,'Mapa','map','bare')}</div>
<div class="toolbar"><select id="where" aria-label="Lugar de las ortofotos">${destino(i)}</select><select id="when" aria-label="Vuelo de referencia">${series.map(([year,name],i)=>`<option value="${i}">${name} · ${year}</option>`).join('')}</select>${btn(lugares[i].tipo?'obra/'+red.indexOf(lugares[i]):'pueblo/'+i,'Ver ficha','book')}${btn('vuelo/'+i,'Avioneta','cube')}</div>
<div id="compare"><div id="under"></div><div id="over"></div><div id="divider"></div><div class="badges"><span id="then">1956–1957</span><span>PNOA actual</span></div><span class="credit">© IGN · CC BY 4.0 scne.es</span><div id="loading" role="status"></div><div class="zoom"><button id="zi" aria-label="Acercar">+</button><button id="zo" aria-label="Alejar">−</button><button id="resetMap" aria-label="Centrar">${ic('pin')}</button></div></div>
<label class="slider"><b id="year">1956</b><input type="range" min="0" max="100" value="50" id="curtain" aria-label="Deslizar el límite entre las dos ortofotos"><b>Hoy</b></label><div id="requests" class="refs"></div>
<div class="columns"><div><h2>${lugares[i].name}</h2><p>${lugares[i].arquitectura||lugares[i].texto}</p>${refs('',lugares[i].tipo?refObra(lugares[i]):lugares[i].fuentes.slice(0,2))}</div><div><h3>Cómo leer el vuelo</h3><p>Mueve la barra para comparar la misma superficie. Arrastra la imagen para recorrer el entorno. En los pueblos construidos después de 1957, busca los caminos y parcelas que había antes.</p><small>Vuelo Americano B, Interministerial, Nacional y PNOA de máxima actualidad © IGN, vía WMS. La fecha más reciente varía según la cobertura. Las dos imágenes se solicitan en la misma proyección y escala.</small>${refs('ign')}</div></div>`)}
function setupOrtho(i){
 $('#where').onchange=e=>location.hash='vuelos/'+e.target.value;
 let d=lugares[i],C=coords(d),span=2400,n=0,delay,timeout,box=$('#compare'),status=$('#loading'),drag;
 const change=()=>box.style.setProperty('--pos',$('#curtain').value+'%');$('#curtain').oninput=change;change();
 function fetchPair(){
  let idx=++n,T=series[+$('#when').value],W=box.clientWidth,H=box.clientHeight,px=Math.min(1700,Math.round(W*1.65)),py=Math.round(px*H/W),urls=[true,false].map(t=>wms(t,...C,span,span*H/W,px,py).replace('AMS_1956-1957',T[2]));let good=0,bad=0;$('#year').textContent=T[0].slice(0,4);$('#then').textContent=T[0];
  clearTimeout(timeout);$('#over').innerHTML=$('#under').innerHTML='';status.hidden=false;status.textContent='Consultando los dos vuelos del IGN…';$('#requests').innerHTML=href(urls[0],'Abrir vuelo histórico')+href(urls[1],'Abrir ortofoto actual')+href('https://fototeca.cnig.es/fototeca/','Fototeca del CNIG');
  function report(){if(idx!==n)return;let one=good===1;status.hidden=good===2;if(!status.hidden)status.innerHTML=(one?'Solo ha respondido un vuelo. Mueve la barra para verlo.':'El IGN no ha enviado las ortofotos. Consulta las imágenes en los enlaces inferiores.')+' <button id="retry">Reintentar</button>';if($('#retry'))$('#retry').onclick=fetchPair}
  timeout=setTimeout(report,10000);
  urls.forEach((url,j)=>{let img=new Image();img.alt=j?'Ortofoto actual de '+d.name:T[1]+' de '+d.name;img.onload=()=>{if(idx!==n)return;$(j?'#under':'#over').append(img);good++;if(good+bad===2)report()};img.onerror=()=>{bad++;if(good+bad===2)report()};img.src=url});
 }
 function zoom(f){span=Math.max(330,Math.min(24000,span*f));fetchPair()}
 $('#when').onchange=fetchPair;$('#zi').onclick=()=>zoom(.6);$('#zo').onclick=()=>zoom(1.65);$('#resetMap').onclick=()=>{C=coords(d);span=2400;fetchPair()};
 let splitting=false;
 box.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX,e.clientY];splitting=Math.abs(e.clientX-$('#divider').getBoundingClientRect().left)<35;box.setPointerCapture(e.pointerId)};
 box.onpointermove=e=>{if(!drag||!splitting)return;$('#curtain').value=(e.clientX-box.getBoundingClientRect().left)/box.clientWidth*100;change()};
 box.onpointerup=e=>{if(!drag)return;if(splitting){drag=null;return}let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=null;if(Math.abs(dx)+Math.abs(dy)>6){C[0]-=dx*span/box.clientWidth;C[1]+=dy*span/box.clientWidth;fetchPair()}};
 box.onpointercancel=()=>drag=null;let obs=new ResizeObserver(()=>{clearTimeout(delay);delay=setTimeout(fetchPair,150)});obs.observe(box);cleanup=()=>{obs.disconnect();clearTimeout(delay);clearTimeout(timeout);n++}
}
