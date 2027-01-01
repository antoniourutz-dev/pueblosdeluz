const enLugar=(f,i)=>f.i===i||f.relacionados?.includes(i);
const conImagen=f=>!!(f.local||f.imagen);
const tiposFondo={foto:'Fotografía',serie:'Serie',plano:'Plano',documento:'Documento'};
const nombreLugar=i=>lugares[i]?.name||'Colección regional';
const fichaLugar=i=>i<0?'archivo':i<63?'pueblo/'+i:'obra/'+red.indexOf(lugares[i]);
function descargaModelo(i){
 return `<button type="button" class="btn outline descarga3d" data-glb="${i}" title="${[14,44].includes(i)?'Malla con ortofoto en suelo y tejados y fotografías de fachadas con créditos.':'Modelo volumétrico actual con relieve.'} Formato GLB en metros.">${ic('cube')} Descargar 3D · GLB</button>`
}
async function generarGLB(button){
 const i=+button.dataset.glb;
 if(!Number.isInteger(i)||i<0||i>=lugares.length||button.disabled)return;
 const html=button.innerHTML;button.disabled=true;button.textContent='Creando modelo…';
 try{
  const [src,lib]=await Promise.all([abrirEntorno(i),import('./ciudad.mjs')]);
  let foto;
  if([14,44].includes(i)){
   const [r,laminas]=await Promise.all([fetch('img/pnoa'+i+'.jpg'),alzadosGLB(i),abrirMalla(src)]);
   src.laminas=laminas;
   if(!r.ok||!src.malla)throw Error('Datos insuficientes para la descarga');
   foto=new Uint8Array(await r.arrayBuffer())
  }
  const data=await lib.exportar(src,hitos(src,meshTown(src)),terrenoIGN(src),foto);
  if(!button.isConnected)return;
  const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'})),a=document.createElement('a');
  a.download='Pueblos-de-Luz-'+norm(src.name).replace(/[^a-z0-9]+/g,'-')+'.glb';a.href=url;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);
  button.textContent='Modelo creado · GLB'
 }catch{button.textContent='Reintentar descarga'}
 finally{button.disabled=false;setTimeout(()=>button.innerHTML=html,4500)}
}
function historiasDe(i){
 const list=historiasLocales.filter(h=>h.i===i);
 if(!list.length)return '';
 return `<section class="relatos"><h2>${i===63?'Historia de la presa':'Historias de '+nombreLugar(i)}</h2>
 ${list.map((h,k)=>`<details ${k===0?'open':''}><summary>${esc(h.titulo)}</summary><p>${esc(h.texto)}</p><small>${href(h.url,h.fuente)}</small></details>`).join('')}</section>`
}
function panelPiloto(i){
 const p=pilotos[i],f=fichasArchivo.findIndex(x=>x.i===i&&conImagen(x));
 return `<section class="piloto">${f<0?'':botonImagen(f)}<div>${tag('El lugar y su historia')}<h2>${p.nombre}</h2><p>${p.texto}</p>
 <small>${href(p.url,p.ref)}</small><div class="actions">${btn(fichaLugar(i),'Leer las historias','book','bare')}${btn('fototeca/'+i,'Fotografías y planos','pic','bare')}</div></div></section>`
}
function botonImagen(k){
 const f=fichasArchivo[k];
 return `<button class="lamina" data-lamina="${k}"><img loading="lazy" decoding="async" src="${esc(f.local||f.imagen)}" alt=""><span>${esc(f.titulo)}</span><small>${esc(f.fecha)} · ${esc(f.fondo)}</small></button>`
}
function tarjetaFondo(k){
 const f=fichasArchivo[k];
 return conImagen(f)?botonImagen(k):`<article class="tarjetafondo">${tag(tiposFondo[f.tipo]+' · '+esc(f.fecha))}<h3>${esc(f.titulo)}</h3><p>${esc(f.fondo)}</p>${href(f.url,'Consultar en origen','textlink')}</article>`
}
function fondosLugar(i){
 const visible=fichasArchivo.map((f,k)=>k).filter(k=>enLugar(fichasArchivo[k],i));
 if(!visible.length)return '';
 const local=visible.filter(k=>fichasArchivo[k].i===i),other=visible.filter(k=>fichasArchivo[k].i!==i);
 const preview=[...local,...other].slice(0,3);
 return sect('Archivo de '+nombreLugar(i),`<p>${local.length?local.length+' fichas propias. ':''}${other.length?other.length+' referencias de conjunto que incluyen este lugar. ':''}La fecha de un álbum puede ser posterior a la toma.</p><div class="muestrario albumgrid">${preview.map(tarjetaFondo).join('')}</div>
 <div class="actions">${btn('fototeca/'+i,'Abrir archivo de este lugar','pic')}</div>`)
}
function portada3D(){
 const escalas=[[14,'La nave circular de ladrillo de Alejandro de la Sota.'],[44,'La plaza y las dos torres de Fernández del Amo.'],[63,'El muro que cruza la garganta del Guadiana.']];
 return `<section class="features miradores">${tag('Visita en 3D · El territorio en el tiempo')}<div class="sectionhead"><h2>De la calle al aire</h2>${btn('regantes','Vivir del agua','book','bare')}</div>
 <div class="albumgrid">${escalas.map(([i,desc])=>`<article>
 <a href="#visita/${i}"><img loading="lazy" decoding="async" src="img/pnoa${i}.jpg" alt=""><h3>${nombreLugar(i)}</h3></a><p>${desc}</p>
 <div class="actions">${btn('visita/'+i,'A pie','people','solid')}${i===63?'':btn('visita/'+i+(i===14?'/camioneta':'/tractor'),i===14?'Camioneta':'Tractor')+btn('visita/'+i+'/nucleo',i===14?'1956–57':'1959')}${btn('vuelo/'+i,'Avioneta','cube')}${verNube(i)}${btn('terreno/'+i,'Par estéreo','layers','bare')}</div></article>`).join('')}</div>
 <small>Ortofotos del PNOA © IGN · CC BY 4.0 scne.es. Los años cincuenta se muestran como recreaciones parciales. Las escenas actuales combinan mediciones, fotografías y geometría interpretada.</small></section>`
}
function portadaArchivo(){
 return `<section class="features">${tag('Álbumes del Instituto Nacional de Colonización')}<div class="sectionhead"><h2>Antes de que crecieran los árboles</h2>${btn('fototeca','Explorar la fototeca','pic','bare')}</div><div class="albumgrid">${[18,68,94].map(botonImagen).join('')}</div></section>`
}
function fototeca(i){
 const ids=lugares.map((d,k)=>k).filter(k=>fichasArchivo.some(f=>enLugar(f,k))).sort((a,b)=>nombreLugar(a).localeCompare(nombreLugar(b),'es'));
 return wrap(intro('Archivo visual · Fondo documental','Fototeca de la colonización','Los álbumes de 1964 muestran viviendas, cooperativas, escuelas y acequias. En las imágenes de Cíjara se puede seguir la obra antes de la inauguración. Cada pieza conserva su procedencia y la fecha conocida.')+
 `<div class="toolbar filafondo"><input id="buscafondo" type="search" aria-label="Buscar en la fototeca" placeholder="Escuelas, presas, familias…">
 <select id="selfondo" aria-label="Lugar del archivo"><option value="">Todos los lugares</option>${ids.map(k=>`<option value="${k}" ${k===i?'selected':''}>${nombreLugar(k)}</option>`).join('')}</select>
 <select id="tipofondo" aria-label="Tipo de documento"><option value="">Todos los tipos</option>${Object.entries(tiposFondo).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select>
 <label><input id="interno" type="checkbox"> Solo con imagen</label></div>
 <div class="resultadofondo"><span role="status" id="cuentafondo"></span><span id="verentorno"></span></div>
 <div class="albumgrid" id="archivogrid"></div>
 <div class="actions"><button id="siguientelote" class="btn outline">Mostrar más</button></div>
 <section class="prose"><h2>Procedencia de las imágenes</h2><p>Las láminas de los dos álbumes del XXV aniversario del INC se conservan con sus metadatos de origen. Cuando figura «s. f.», desconocemos la fecha de la toma. Las descripciones del atlas identifican los motivos representados. Los fondos que solo ofrecen consulta en su archivo se enlazan a su ficha.</p>
 ${refs('',[['Ministerio de Agricultura · Mediateca del INC','https://www.mapa.gob.es/es/ministerio/publicaciones-archivo-biblioteca/mediateca/colonizacion'],['Confederación Hidrográfica del Guadiana · Fototeca','https://www.chguadiana.es/comunicacion/fototeca'],['MAPA · Condiciones de uso','https://www.mapa.gob.es/es/atencion-al-ciudadano/aviso-legal'],['CHG · Condiciones de uso','https://www.chguadiana.es/servicio-al-ciudadano/aviso-legal']])}</section>`)
}
let fotosVisibles=[],posicionLamina=0;
function activarFototeca(){
 const input=$('#buscafondo'),lugar=$('#selfondo'),tipo=$('#tipofondo'),interno=$('#interno'),next=$('#siguientelote');
 let limit=18;
 function render(){
  const place=lugar.value===''?null:+lugar.value,q=norm(input.value.trim());
  const ids=fichasArchivo.map((f,k)=>k).filter(k=>{
   const f=fichasArchivo[k];
   return (!interno.checked||conImagen(f))&&(!tipo.value||f.tipo===tipo.value)&&(place===null||enLugar(f,place))&&norm([nombreLugar(f.i),...(f.relacionados||[]).map(nombreLugar),f.titulo,f.fecha,f.fondo,f.archivo].join(' ')).includes(q)
  });
  if(place!==null)ids.sort((a,b)=>Number(fichasArchivo[b].i===place)-Number(fichasArchivo[a].i===place));
  fotosVisibles=ids.filter(k=>conImagen(fichasArchivo[k]));
  $('#cuentafondo').textContent=ids.length+' fichas · '+fotosVisibles.length+' con imagen en el visor';
  $('#verentorno').innerHTML=place===null?'':btn(fichaLugar(place),'Ficha de '+nombreLugar(place),'book','bare');
  $('#archivogrid').innerHTML=ids.slice(0,limit).map(k=>(place!==null&&place!==fichasArchivo[k].i?'<div>'+tag('Referencia de conjunto')+tarjetaFondo(k)+'</div>':tarjetaFondo(k))).join('')||'<p>No hay resultados para este filtro.</p>';
  next.hidden=limit>=ids.length
 }
 lugar.onchange=tipo.onchange=input.oninput=interno.onchange=()=>{limit=18;render()};
 next.onclick=()=>{limit+=18;render()};render()
}
function lamina(k){
 const f=fichasArchivo[k];if(!f||!conImagen(f))return;
 let dlg=$('#light');
 if(!$('#archivogrid')){
  const lugar=location.hash.match(/^#(?:pueblo|visita|vuelo)\/(\d+)/);
  fotosVisibles=fichasArchivo.map((_,j)=>j).filter(j=>conImagen(fichasArchivo[j])&&(!lugar||enLugar(fichasArchivo[j],+lugar[1])))
 }
 if(!fotosVisibles.includes(k))fotosVisibles=[k];
 posicionLamina=fotosVisibles.indexOf(k);dlg.dataset.lamina='si';
 $('.frame').classList.remove('wide');$('#larger').textContent='Ampliar';
 $('.frame').innerHTML=`<img src="${esc(f.local||f.imagen)}" alt="${esc(f.titulo)}">`;
 $('.desc').innerHTML=`<b>${esc(f.titulo)}</b> · ${esc(f.fecha)}<br>${esc(f.fondo)} · ${href(f.url,f.archivo?'Álbum original · ZIP':'Ficha original')} ${f.i>=0?' · '+btn(fichaLugar(f.i),nombreLugar(f.i),'','textlink'):''}<small>${posicionLamina+1} de ${fotosVisibles.length}${f.archivo?' · '+esc(f.archivo):''}</small>`;
 if(!dlg.open)dlg.showModal()
}
function navegarImagen(paso){
 if($('#light').dataset.lamina==='si'&&fotosVisibles.length)lamina(fotosVisibles[(posicionLamina+paso+fotosVisibles.length)%fotosVisibles.length]);
 else photo(slide+paso)
}
document.addEventListener('click',e=>{
 const glb=e.target.closest('[data-glb]'),foto=e.target.closest('[data-lamina]');
 if(glb)generarGLB(glb);if(foto)lamina(+foto.dataset.lamina)
});
