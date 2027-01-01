const provincias=['Badajoz','Cáceres'];
function selectorProv(id,s='',extra=false){
 return `<select id="${id}" aria-label="Provincia"><option value="">Todas las provincias</option>${[...provincias,...(extra?['Otras provincias']:[])].map(p=>`<option ${s===p?'selected':''}>${p}</option>`).join('')}</select>`
}
function destino(i){
 return [...provincias.map(pr=>[pr,pueblos.filter(d=>d.prov===pr)]),['Infraestructuras',lugares.slice(pueblos.length)]].map(([label,arr])=>`<optgroup label="${label}">${arr.sort((a,b)=>a.name.localeCompare(b.name,'es')).map(d=>`<option value="${lugares.indexOf(d)}" ${d===lugares[i]?'selected':''}>${d.name}</option>`).join('')}</optgroup>`).join('')
}
function refObra(d){return [[d.fuente,d.url],...(d.loc?[['Localización · Inventario de presas',d.loc]]:[])]}
function obraCard(d){return `<a class="towncard" href="#obra/${red.indexOf(d)}">${tag(d.tipo+' · '+d.prov)}<h3>${d.name}</h3><p>${d.texto}</p><small>${d.fecha} · ${d.zona} ${d.lat?' · '+ic('pin'):''}</small></a>`}
const zonaObras=Array.from(new Set(red.map(d=>d.zona))).sort();
const tipos=Array.from(new Set(red.map(d=>d.tipo))).sort();
let buscaObra={q:'',tipo:'',prov:'',zona:''};
function infraestructura(){
 const sel=(id,desc,arr)=>`<select id="${id}" aria-label="${desc}"><option value="">${desc}</option>${arr.map(n=>`<option ${n===buscaObra[id]?'selected':''}>${n}</option>`).join('')}</select>`;
 return wrap(intro('Guadiana y Tajo · Inventario abierto','Infraestructuras','De la presa a la acequia y de la parcela a la fábrica. Sigue el recorrido del agua, descubre cómo se llevaba la luz a las casas y qué caminos conectaban los nuevos núcleos.')+
 `<div class="actions">${btn('agua','El camino del agua','book','solid')}${btn('regantes','Vivir del agua','book')}${btn('atlas/obras','Mapa de obras','map')}${btn('rutas','Rutas del agua','cube')}</div>
 <div class="toolbar"><input id="obq" aria-label="Buscar obra" type="search" value="${esc(buscaObra.q)}" placeholder="Acequia, presa, fábrica…">${sel('tipo','Todos los tipos',tipos)}${selectorProv('prov',buscaObra.prov,true)}${sel('zona','Todas las zonas',zonaObras)}</div>
 <p class="muted">El inventario incluye proyectos pendientes o inconclusos y ampliaciones posteriores. Las fechas indican el hecho documentado en cada ficha. Las obras compartidas pueden aparecer en dos provincias.</p><div id="nresults" aria-live="polite"></div><div class="catalog" id="oblist"></div>`)
}
function setupInfra(){
 const run=()=>{
 const {q,prov,tipo,zona}=buscaObra={q:$('#obq').value,prov:$('#prov').value,tipo:$('#tipo').value,zona:$('#zona').value};
 let items=red.filter(d=>(!prov||(prov==='Otras provincias'?!provincias.some(p=>d.prov.includes(p)):d.prov.includes(prov)))&&(!tipo||tipo===d.tipo)&&(!zona||d.zona===zona)&&norm([historiasObras.filter(h=>red[h.i]===d).map(h=>h.titulo+' '+h.texto).join(' '),d.tipo,d.name,d.zona,d.prov,d.fecha,d.texto,d.fuente,d.tipo==='Presa'?'embalse':''].join(' ')).includes(norm(q.trim())));
 $('#nresults').innerHTML=`${items.length} de ${red.length} fichas · ${items.filter(d=>d.lat).length} con ubicación <button class="reset">Limpiar filtros</button>`;
 $('#oblist').innerHTML=items.map(obraCard).join('')||'<p>Sin resultados. Prueba otra combinación de filtros.</p>';
 $('.reset').onclick=()=>{$('#obq').value=$('#prov').value=$('#tipo').value=$('#zona').value='';run()}
 };
 $('#obq').oninput=$('#prov').onchange=$('#tipo').onchange=$('#zona').onchange=run;run()
}
function obrasDe(d){
 let arr=red.filter(x=>x.zona===d.zona&&x!==d).sort((a,b)=>+norm(b.texto+b.name).includes(norm(d.name)) - +norm(a.texto+a.name).includes(norm(d.name)));
 if(!arr.length)return '';
 return sect('Infraestructuras de la zona',`<p>${d.zona} · ${arr.length} ${d.tipo?'fichas relacionadas':'fichas'}. La agrupación es territorial. Una obra puede abastecer a varios pueblos o solo a parte de las parcelas.</p><div class="catalog">${arr.slice(0,3).map(obraCard).join('')}</div><div class="actions">${btn('infraestructuras/z'+zonaObras.indexOf(d.zona),'Ver la zona de '+d.zona,'map','bare')}</div>`)
}
function obra(i){
 const d=red[i],k=lugares.indexOf(d),cerca=pueblos.filter(p=>p.zona===d.zona),same=red.filter(o=>d!==o&&d.lat&&o.lat===d.lat&&o.lon===d.lon);
 return wrap(`<div class="crumb">${btn('infraestructuras','Infraestructuras','map','bare')} / ${d.zona}</div>${intro(d.tipo+' · '+d.prov,d.name,d.texto)}
 <div class="note"><strong>${d.fecha}</strong><p>${d.nota||(d.lat?'Localización aproximada de la obra.':'Esta ficha carece de localización puntual verificada.')}</p>${refs('',refObra(d))}</div>
 <div class="actions">${k>=0?btn('atlas/'+k,'Mapa','pin','solid')+btn('vuelos/'+k,'Comparar vuelos','layers')+btn('vuelo/'+k,'Sobrevolar','cube'):''}${btn('agua','El camino del agua','book')}</div>
 ${k>=63?'<div class="actions">'+btn('visita/'+k,k===63?'Pasear por la presa':'Recorrer el entorno','people')+leerPaisaje(k)+descargaModelo(k)+'</div>'+historiasDe(k):''}
 ${vinculosCronica(k)}${historiasDelAgua(i,true)}${k>=0?fondosLugar(k):''}
 ${same.length?sect('En el mismo punto de referencia','<div class="actions">'+same.map(o=>btn('obra/'+red.indexOf(o),o.name)).join('')+'</div>'):''}
 ${cerca.length?sect('Pueblos de '+d.zona,'<div class="actions">'+cerca.map(p=>btn('pueblo/'+pueblos.indexOf(p),p.name)).join('')+'</div>'):''}${obrasDe(d)}`)
}
