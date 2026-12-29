// Paradas temáticas. El orden permite comparar lugares y no representa un itinerario de navegación.
const rutasAgua=[
 ['Guadiana','Del Portillo a Orellana','En la cabecera del Plan, el agua retenida en una presa reaparece a los pies de la siguiente. Busca el poblado donde vivían los trabajadores y las carreteras que llegaban hasta la obra.',[63,109,64,65,19,23,15,14]],
 ['Guadiana','El Zújar y La Serena','Compara las dos presas del Zújar con el paisaje del vuelo americano. Después, recorre los núcleos de su entorno y descubre el caso de San Cristóbal de Zalamea.',[75,66,36,14,20,37]],
 ['Guadiana','Las Vegas Altas','Desde la salida del canal de Orellana, sigue la cuadrícula de los nuevos campos. Observa cómo cambian la orientación de las calles, el lugar de la iglesia y la forma de la plaza.',[69,16,18,21,17,25,26,27,22,33,28,29,30]],
 ['Guadiana','La frontera invisible','El límite entre Cáceres y Badajoz atraviesa una misma zona de riego. Encuentra los cinco núcleos cacereños de las Vegas Altas y compara el tamaño de sus manzanas.',[69,35,34,24,31,32]],
 ['Guadiana','De Montijo a la vega baja','Desde el azud de Montijo, compara los dos lados del Guadiana. En Valdelacalzada ya vivían familias antes de que se aprobara la ley de 1952.',[67,3,13,1,0,2,12,4,8,6,5]],
 ['Guadiana','El último kilómetro del riego','Una acequia lleva el agua a la parcela y un desagüe evacua el sobrante. Busca los caminos de servicio que permiten al personal llegar a la red. Cada punto indica el inicio de una obra.',[72,11,7,9,10,88,89,92,90,91]],
 ['Guadiana','Las Dehesas y la Zona Centro','Aquí se ve cómo creció la red después del Plan. Compara los cauces naturales con el canal. El enlace entre Sierra Brava, Alcollarín y Búrdalo aparece como proyecto en el balance de 2025.',[79,82,83,80,81,84,85,86,87]],
 ['Guadiana','Cinco pueblos del sur','Las presas de Brovales y Valuengo abastecen la zona regable de Jerez. Después, viaja al oeste hasta las dos poblaciones de Olivenza, vinculadas al embalse de Piedra Aguda.',[76,38,77,39,40,78,41,42]],
 ['Tajo','El agua entre las encinas','En el Árrago, el contraembalse ajusta el caudal que sale de Borbollón. En Vegaviana compara el encinar de la fotografía de 1956–1957 con los patios y las plazas que hay hoy.',[97,98,100,43,44]],
 ['Tajo','La memoria del Alagón','En esta ruta coinciden la historia de los trabajadores de la presa y la de las familias desplazadas de Granadilla. Compara el emplazamiento de los pueblos antes y después de las obras.',[101,108,104,102,45,46,54,49]],
 ['Tajo','Escuelas, plazas y cooperativas','Recorre los núcleos del valle del Alagón, identifica la calle principal y localiza los espacios de trabajo y encuentro. Busca los cambios en el perímetro de cada pueblo desde los años setenta.',[50,51,53,48,47,52]],
 ['Tajo','Los pequeños regadíos del Salor','En Valdesalor se proyectaron estaciones elevadoras para llevar el agua a los campos. Compara su trazado con el de Rincón de Ballesteros, al sur de Cáceres.',[105,55,56]],
 ['Tajo','Rosarito y el Tiétar','Desde la presa situada entre Toledo y Ávila, sigue los campos del Tiétar. En Rosalejo, la memoria de Talavera la Vieja ayuda a entender el coste que tuvo la construcción de otro embalse, Valdecañas.',[106,58,60,57,59,61,62,110]]
].map(([cuenca,nombre,texto,paradas],id)=>({id,cuenca,nombre,texto,paradas}));
function rutaDe(i){return rutasAgua.find(x=>x.paradas.includes(i))}
function linkEtapa(r,k,aire=true){
 return (aire?'vuelo/':'visita/')+r.paradas[k]+'/r'+r.id
}
function tarjetaRuta(r){
 return `<article class="towncard ruta-card">${tag(r.cuenca+' · '+r.paradas.length+' paradas')}<h3>${r.nombre}</h3>
 <p>${r.texto}</p><details><summary>Ver paradas</summary><ol>${r.paradas.map((i,j)=>`<li><a href="#${linkEtapa(r,j)}">${lugares[i].name}</a></li>`).join('')}</ol></details>
 <div class="actions">${btn(linkEtapa(r,0),'Empezar en avioneta','cube','solid')}</div></article>`
}
function rutasPage(){
 return wrap(intro('Itinerarios por Extremadura','Rutas del agua','Elige un recorrido para viajar de una presa a una acequia, una calle o un poblado. Puedes cambiar de época durante el vuelo o bajar a pie en cada parada. Las rutas agrupan lugares relacionados y el salto entre ellos es directo.')+
 `<div class="toolbar"><select id="basin" aria-label="Cuenca de las rutas"><option value="">Ambas cuencas</option><option>Guadiana</option><option>Tajo</option></select><input id="routefilter" type="search" aria-label="Buscar una parada" placeholder="Pueblo, presa o canal…"></div><div id="nresults" aria-live="polite"></div><div class="catalog" id="rutas">${rutasAgua.map(tarjetaRuta).join('')}</div>`)
}
function setupRutas(){
 const filter=()=>{
  const q=norm($('#routefilter').value.trim()),cuenca=$('#basin').value;
  const list=rutasAgua.filter(r=>(!cuenca||r.cuenca===cuenca)&&norm([r.nombre,r.texto,r.cuenca,...r.paradas.map(i=>lugares[i].name+' '+lugares[i].prov)].join(' ')).includes(q));
  $('#nresults').textContent=list.length+' de '+rutasAgua.length+' rutas';
  $('#rutas').innerHTML=list.map(tarjetaRuta).join('')||'<p>Sin coincidencias. Cambia la cuenca o busca otro nombre.</p>'
 };
 $('#routefilter').oninput=$('#basin').onchange=filter;filter()
}
function guia(i,r,aire){
 if(!r)return '';
 let k=r.paradas.indexOf(i),n=r.paradas.length;
 return `<section class="guia" aria-label="Itinerario"><div><a href="#rutas" class="eyebrow">${r.cuenca} · Ruta ${r.id+1}</a><b>${r.nombre}</b></div>
 <div class="giro">${k?btn(linkEtapa(r,k-1,aire),'← Anterior','','outline'):btn('rutas','Ver rutas','','outline')}
 <select id="stages" aria-label="Parada de la ruta">${r.paradas.map((x,j)=>`<option value="${linkEtapa(r,j,aire)}" ${j===k?'selected':''}>${j+1}/${n} · ${lugares[x].name}</option>`).join('')}</select>
 ${k<n-1?btn(linkEtapa(r,k+1,aire),'Siguiente →','','solid'):btn('rutas','Más rutas','','solid')}</div>
 <p>${r.texto}</p></section>`
}
function rutaActual(i){
 const part=location.hash.split('/')[2]||'';
 const r=/^r\d+$/.test(part)?rutasAgua[+part.slice(1)]:null;
 return r?.paradas.includes(i)?r:null
}
