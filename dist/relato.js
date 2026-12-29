const fuentes={
ley:['BOE · Ley de 7 de abril de 1952, pp. 1587–1590','https://www.boe.es/buscar/doc.php?id=BOE-A-1952-4014'],
reparto:['BOE · Ley de 21 de abril de 1949','https://www.boe.es/buscar/doc.php?id=BOE-A-1949-4120'],
seleccion:['BOE · Decreto 1617/1969 sobre las tierras del INC','https://boe.es/buscar/doc.php?id=BOE-A-1969-947'],
presas:['Confederación Hidrográfica del Guadiana · Presas de la cuenca media','https://www.chguadiana.es/cuenca-hidrografica/infraestructuras/infraestructuras-de-regulacion/presas-de-embalse-de-la-cuenca-media'],
canales:['Confederación Hidrográfica del Guadiana · Canales principales','https://www.chguadiana.es/cuenca-hidrografica/infraestructuras/infraestructuras-de-conduccion'],
junta:['Junta de Extremadura · Pueblos de Luz, 2023','https://www.juntaex.es/documents/77055/1674073/29%2Bjunio%2Bdossier%2BTurismo.pdf/534e1215-dc43-b394-0a6e-195e2aecf8ec?t=1688036569474'],
censo:['Eduardo Abujeta · Los pueblos de colonización de Extremadura, MAPA','https://www.mapa.gob.es/dam/mapa/contenido/ministerio/archivos--bibliotecas-y-mediateca/mediateca/colonizacion/documentos/coloniz-extremadura-abujeta.pdf'],
tierra:['Riesco Roche y Rodríguez Jiménez · El Estado y la gran propiedad, 2026','https://revistaselectronicas.ujaen.es/index.php/atma/article/view/8863'],
voces:['María Ayete Gil · Voces de un paisaje inventado, 2026, pp. 45–59','https://dialnet.unirioja.es/descarga/articulo/10573809.pdf'],
inc:['Ministerio de Agricultura · Imagen y memoria, 1939–1973','https://www.mapa.gob.es/dam/mapa/contenido/ministerio/archivos--bibliotecas-y-mediateca/mediateca/colonizacion/documentos/resumen-orusco.pdf'],
antes:['Revista de Estudios Extremeños · Montijo y Lobón, 2017, p. 1407','https://www.dip-badajoz.es/cultura/ceex/reex_digital/reex_LXXIII/2017/T.%20LXXIII%20n.%202%202017%20mayo-ag/91317.pdf#page=607'],
fiesta:['Foto Pepe · Valdelacalzada en fiestas, SGPBA//0022.035','https://www.dip-badajoz.es/documentos/archivo/20181130141817_f.pdf'],
nodo:['Filmoteca Española y RTVE · Nueva conquista, 1957','https://www.rtve.es/play/videos/revista-imagenes/nueva-conquista-plan-badajoz/2870056/'],
plano:['Time Builds · Entrerríos, plantas y alzados de 1953','https://timebuilds.org/entrerrios'],
docomomo:['Fundación Docomomo Ibérico · Entrerríos','https://docomomoiberico.com/edificios/pueblo-de-colonizacion-de-entrerrios/'],
toponimo:['BOE · Cambio de nombre de Guadiana, 2020','https://www.boe.es/diario_boe/txt.php?id=BOE-A-2020-3329'],
ign:['IGN y CNIG · Vuelos históricos y ortofotos PNOA','https://pnoa.ign.es/pnoa-imagen/visualizadores-y-servicios-web'],
alagon:['Universidad de Extremadura · El valle del Alagón, pp. 134–141','https://dehesa.unex.es/server/api/core/bitstreams/2e1cc70d-61ba-46a2-8414-4a0c0de3297b/content#page=134'],
norba:['Abujeta, Bazán y Centellas · Planos del valle del Alagón, Norba','https://dehesa.unex.es/bitstreams/9aae41bc-d3d6-46cf-8d97-7816d7effa45/download#page=9'],
granadilla:['Universidad de Extremadura · Granadilla y el embalse','https://dehesa.unex.es/bitstreams/eae55b6f-1c05-4b34-91ce-637e8f9aff74/download#page=3'],
olavide:['Fuero de las Nuevas Poblaciones, 1767','https://www.fuero250.org/fuero250-resena-cronologica'],
familias:['Ayuntamiento de Balboa · Colonos y obreros fundadores','https://ayuntamientodebalboa.es/colonosfundadoreshtm.htm'],
ramos:['Emilia Ramos Silva · De Barcarrota a las Vegas Bajas','https://archivodigitalbarcarrota.es/download/altozano-49-de-barcarrota-a-las-vegas-bajas-emilia-ramos-silva/']
};
const etapas=[
['1767','Fundar pueblos por decreto','El fuero de las Nuevas Poblaciones de Sierra Morena y Andalucía ya vinculaba la fundación de pueblos al reparto de tierra entre familias. Es un antecedente español de esa forma de poblamiento. El regadío del Guadiana tiene una historia propia.','olavide'],
['1933','Un canal antes del Plan','Durante la Segunda República, Indalecio Prieto impulsó la planificación hidráulica de Manuel Lorenzo Pardo. El ingeniero Manuel Díaz-Marta preparó el proyecto de riego de las Vegas Bajas y del canal de Montijo. La Guerra Civil interrumpió los trabajos.','antes'],
['1939','El Estado crea el INC','Tras la guerra, la dictadura de Franco creó el Instituto Nacional de Colonización. Sus técnicos intervendrían en la compra y distribución de tierras, el diseño de los pueblos y la supervisión del trabajo agrícola.','inc'],
['1948','Un pueblo sin nombre','En octubre llegaron unas cuarenta familias a las fincas de La Vara y El Condado. Encontraron barracones. El decreto con el nombre de Valdelacalzada llegaría en diciembre de 1949.','fiesta ramos',0],
['1949','Quién conserva la tierra','La ley de abril distinguió tierras exceptuadas, reservadas a los propietarios y en exceso, susceptibles de expropiación. Así podían coexistir grandes fincas que se beneficiaban del riego y pequeñas explotaciones adjudicadas por el Instituto.','reparto tierra'],
['1952','El Plan se convierte en ley','El 7 de abril Franco sancionó la ley y el día 8 se publicó en el BOE. Una Comisión Técnica Mixta designada en septiembre de 1951 había preparado el programa. Ya se trabajaba en la zona del canal de Montijo.','ley'],
['1953','Una plaza curva en Entrerríos','Alejandro de la Sota situó la iglesia y el ayuntamiento frente a frente. Las calles convergen en una gran plaza, mientras los portones agrícolas permiten llegar hasta los patios de labor.','docomomo plano',14],
['1954','El agua se reparte en Montijo','En el Guadiana, aguas abajo de Mérida, el azud de Montijo elevó la lámina de agua para alimentar el canal de Montijo por la derecha y el de Lobón por la izquierda.','presas canales'],
['1957','La cámara del régimen','El noticiario presentó las obras como una conquista. Sus imágenes permiten examinar la maquinaria y las calles. Para saber quién trabajaba en las casas y a qué coste se cultivaba la tierra hacen falta también los testimonios de las familias.','nodo voces'],
['1962','Puerto Peña entra en el sistema','Termina la presa de García de Sola, conocida también como Puerto Peña. Junto con Cíjara regula el caudal que recibe Orellana. El embalse de Orellana depende de esas aportaciones por su reducida cuenca propia.','presas'],
['1969','Cambian las reglas de acceso','El Decreto 1617/1969 reguló las tierras adquiridas por el INC. Los requisitos y los plazos de amortización cambiaron a lo largo del tiempo. La Junta los explica para Valdehornillos.','seleccion junta',26],
['1971','De poblado a entidad local','Vecinos de diferentes pueblos reclamaban servicios y representación. Ese año Valdelacalzada y Guadiana consiguieron la condición de entidad local menor. Sus municipios independientes llegarían en 1993 y 2012.','junta fiesta',1],
['Años 80','Una obra prevista décadas antes','Alange figuraba en la ley de 1952. La presa sobre el Matachel se levantó en la segunda mitad de los ochenta. La obra muestra la distancia entre el plazo previsto y la configuración final de la cuenca.','ley presas'],
['2020','El nombre de Guadiana','El acuerdo autonómico de enero, publicado en marzo, aprobó el paso de Guadiana del Caudillo a Guadiana. Buscar los dos nombres permite encontrar documentos de épocas distintas.','toponimo',1]
];
const capitulos=[
['El agua y las obras','Presas, canales, acequias, caminos, industrias y centrales.','infraestructuras',0],
['La vida de los colonos','Los viajes, la tierra y el trabajo que sostuvo a las familias.','colonos',1],
['Pueblo a pueblo','Las plazas, las viviendas y la historia local de 63 núcleos.','pueblos',2],
['Los pueblos en 3D','Recorre las calles a pie o sobrevuela los regadíos en avioneta.','visita/44',3]
];
const testimonios=[
[20,'Eladia Prieto','Una casa por terminar','En Zurbarán aceptó alojarse con su familia en una dependencia agrícola de una vivienda ya acabada. Durante la espera compartieron el espacio con una vaca y los cerdos.','36'],
[14,'Dolores Ramos','La jornada después de la parcela','Al volver del campo le quedaban la colada, los niños y la cena. Recordaba que mientras los demás dormían la siesta ella seguía trabajando, antes de regresar a la parcela.','56–57'],
[21,'Sabina Martín','Las cuentas de la casa','La crianza de cuatro hijos limitó su trabajo en el campo. Se encargaba de ordeñar, alimentar el ganado, limpiar las cuadras y llevar las compras y ventas de la explotación.','57'],
[14,'José Donoso','La autoridad del mayoral','Recordaba que un mayoral le exigió varias tareas simultáneas. Le contestó que, si tuviera que hacerlas él mismo, pediría menos. Según su relato, la protesta le costó trescientas pesetas.','49'],
[14,'José Gallego y Francisco Casatejada','Quién obtuvo una parcela','El primero había sido sindicalista y el segundo había combatido en el ejército republicano. Los dos consiguieron parcela. Sus casos matizan la afirmación del mayoral Nicasio Gómez de que se excluía a los contrarios al régimen.','63–65'],
[20,'Isidro Díaz','Vecinos con ideas distintas','Recordaba que convivían familias con posiciones políticas diferentes. Su testimonio permite contrastar la diversidad que observaba en el pueblo con el relato de quienes supervisaban la selección.','67']
];
const obras=[
['Cíjara','Guadiana','1.505 hm³','El gran depósito de cabecera retiene agua en los meses de caudal abundante. Al salir por las turbinas puede generar electricidad y seguir viajando río abajo.'],
['García de Sola','Guadiana','554 hm³','También llamada Puerto Peña. Recibe agua de Cíjara y regula los caudales que llegan a Orellana. De su estribo derecho parte el posterior canal de las Dehesas.'],
['Orellana','Guadiana','808 hm³','Alimenta el canal de la margen derecha de las Vegas Altas. Una parte del embalse está protegida como humedal Ramsar desde 1992.'],
['Zújar','Río Zújar','302 hm³','Su capacidad original era de 725 hm³. La construcción posterior de La Serena dentro de su vaso redujo el volumen propio del Zújar. Un túnel conecta este embalse con Orellana.'],
['Montijo','Guadiana','11,17 hm³','Su función principal es desviar agua. El azud eleva el nivel del río para que los dos canales de las Vegas Bajas puedan recibir caudal por gravedad.'],
['Alange','Matachel','Años 80','El artículo 2 de la ley ya lo incluía en 1952. La construcción llegó décadas después. Es una pieza de la regulación del Matachel, afluente del Guadiana.']
];
const canales=[['Orellana','112,780','61','57.258','Vegas Altas · margen derecha',14],['Zújar','95,291','25','20.870','Vegas Altas · margen izquierda',null],['Montijo','62,850','26,22','27.500','Vegas Bajas · margen derecha',1],['Lobón','47,830','16,80','14.998','Vegas Bajas · margen izquierda',10]];
const presupuesto=[['Presas, canales y acequias',2412795000],['Transformación agrícola y colonización',1800000000],['Ferrocarriles',842400000],['Repoblación forestal',163500000],['Caminos',113925000],['Puertos de Huelva y Sevilla',42000000]];
const regiones={'Vegas Bajas':'El azud de Montijo abastece dos grandes canales en el tramo del Guadiana entre Mérida y Badajoz. Aquí comenzaron algunos de los asentamientos anteriores a la ley.','Vegas Altas':'El regadío se organiza en torno a Orellana y el Zújar. La zona abarca localidades de Badajoz y de Cáceres.','La Serena':'Caso singular del inventario de colonización del sur de La Serena. Se presenta separado de las dos Vegas.','Ardila':'La zona regable del Ardila reúne tres núcleos de Jerez de los Caballeros. Es otra actuación del INC en el sur de Badajoz.','Piedra Aguda':'La zona de Piedra Aguda permite comparar dos poblados de Olivenza, al suroeste de las Vegas Bajas.','Borbollón':'En la provincia de Cáceres, el regadío de Borbollón pertenece al sistema del Árrago, en la cuenca del Tajo.','Gabriel y Galán':'En el valle del Alagón, el embalse de Gabriel y Galán y su zona regable transformaron campos y poblaciones de la cuenca del Tajo.','Salor':'Este ámbito de la provincia de Cáceres pertenece a la cuenca del Tajo y se incluye para comparar la colonización extremeña.','Tiétar':'En la cuenca del Tajo, la zona regable de Rosarito cuenta con un plan general aprobado en 1954. Su historia es distinta a la de las Vegas del Guadiana.'};

const fotos=[["v117.jpg","La vega y el caserío","Tiu Fraili","2006",0,"https://commons.wikimedia.org/wiki/File%3AValdelacalzada_I.jpg","Dominio público"],["ent.jpg","La plaza de Entrerríos","Lorenzo Vallés","2010",14,"https://commons.wikimedia.org/wiki/File%3AEntrerrios_-_panoramio.jpg","CC BY-SA 3.0"],["or.jpg","Embarcadero del embalse de Orellana","Adolfobrigido","2017",-1,"https://commons.wikimedia.org/wiki/File%3ABA-Orellana_la_Vieja_13.jpg","CC BY-SA 4.0"],["v105.png","Casa de colono","Valviense","2010",0,"https://commons.wikimedia.org/wiki/File%3ACASA_DE_COLONO.jpg","CC BY-SA 4.0"],["v110.png","Ayuntamiento de Valdelacalzada","Valviense","2010",0,"https://commons.wikimedia.org/wiki/File%3AFACHADA_DEL_AYUNTAMIENTO.jpg","CC BY-SA 4.0"],["v112.png","Parroquia de la Sagrada Familia","Valviense","2005",0,"https://commons.wikimedia.org/wiki/File%3AIGLESIA_PARROQUIAL_SAGRADA_FAMILIA.jpg","CC BY-SA 4.0"],["v113.jpg","Interior de la parroquia","Valviense","2009",0,"https://commons.wikimedia.org/wiki/File%3AINTERIOR_IGLESIA_PARROQUIAL_SAGRADA_FAMILIA.jpg","CC BY-SA 4.0"],["v109.png","Estatua del colono","Valviense","2014",0,"https://commons.wikimedia.org/wiki/File%3AESTATUA_DEL_COLONO.jpg","CC BY-SA 4.0"],["v106.png","Homenaje a los colonos","Tiu Fraili","",0,"https://commons.wikimedia.org/wiki/File%3AColonu.JPG","Dominio público"],["v108.png","Iglesia de Valdelacalzada","Tiu Fraili","2006",0,"https://commons.wikimedia.org/wiki/File%3AEl%C3%A9sia_Valdelacar%C3%A7%C3%A1.JPG","Dominio público"],["v116.jpg","MTN25 · Talavera la Real, hoja 0776c3","Instituto Geográfico Nacional","2010",0,"https://commons.wikimedia.org/wiki/File%3AMTN25-0776c3-2010-Talavera_la_Real.jpg","CC BY 4.0"]];
function housePlan(){return `<div class="columns planstudy">
<svg role="img" aria-label="Esquema de circulación de la vivienda. El zaguán lleva a la cocina y los dormitorios. Un portón separado da al patio y al almacén de aperos." viewBox="0 0 380 436">
<path fill="#fffdf4" stroke="#30483c" stroke-width="3" d="M25 42H355V392H25Z"/>
<path fill="#f3cfad" d="M27 44H353V169H27Z"/><path fill="#c6d6c3" d="M27 245H196V390H27Z"/>
<g fill="none" stroke="#30483c" stroke-width="3"><path d="M25 170H80 M118 170H355 M140 42V77 M140 102V170 M25 108H80 M118 108H140 M236 42V120 M236 146V170 M25 244H196V280 M196 326V392"/><path d="M228 170V223H354" stroke-dasharray="4 4"/><path d="M26 170V217H75V170"/></g>
<path d="M79 42h40M250 392h60" stroke="#fffdf4" stroke-width="6"/>
<text x="191" y="24">Calle peatonal</text><text x="82" y="80">Zaguán</text><text x="187" y="84">Cocina</text><text x="187" y="105">comedor</text><text x="295" y="91">Dormitorios</text>
<text x="50" y="201" style="font-size:13px">Retrete</text><text x="290" y="203">Porche</text>
<text x="110" y="294">Almacén</text><text x="110" y="317">de aperos</text><text x="276" y="265">Patio de labor</text><text x="280" y="379">Portón</text>
<text x="190" y="421">Camino de carros</text>
<path class="trail family" d="M99 24V52 M99 88V143H180V121 M99 143V202H200" />
<path class="trail work" d="M280 411V389 M280 358V304H166" opacity=".14"/></svg>
<article>${tag('Entrerríos · Esquema sin escala')}<h3>Dos accesos para una misma casa</h3><div class="actions"><button data-path="0" aria-pressed="true">Vida doméstica</button><button data-path="1" aria-pressed="false">Trabajo agrícola</button></div><p id="plantext">La familia entraba por el zaguán. La cocina y el comedor compartían espacio. El número de dormitorios distinguía los cinco tipos de vivienda proyectados.</p><small>Lectura gráfica de la tipología de 1953. Los recorridos y las paredes son ilustrativos. Las medidas y la disposición exacta se consultan en el plano original.</small>${refs('plano docomomo')}</article></div>`}

const orígenes=[['Talavera la Real',14],['Fregenal de la Sierra',13],['Villar del Rey',10],['San Vicente de Alcántara',7],['Aceuchal',6],['Alburquerque',6],['Cordobilla de Lácara',6],['Esparragosa de Lares',5],['Puebla de Sancho Pérez',3],['Azuaga',2],['Badajoz',2],['Carmonita',2],['Trasierra',2],['Malcocinado',1],['Santa Marta',1]];
const personas=[
[0,'Victoriano Ramos Rivero y Servanda Silva Hermosell','1955 · Barcarrota','Emilia Ramos Silva reconstruye el traslado de sus padres a la nueva población. La familia llegó en una oleada posterior a la de los barracones.',3],
[1,'Vicente Rubio y Josefa Lavado','1950 · Mirandilla','La historia de su llegada desde Mirandilla se recordó con ocasión del aniversario de Guadiana.',5],
[2,'Tomás Llera y la familia Llera Ramos','Barcarrota · La Cocosa','Tomás había trabajado más de quince años en la finca La Cocosa. La marcha de las familias está ligada al cambio de manos de la explotación.',-1],
[5,'Gabriel López Tortosa y Dolores Jiménez Bazán','La escuela','La historia local los recuerda como los primeros maestros de Valdebótoa. Su presencia muestra cómo se incorporaron otros oficios al poblado.',2],
[10,'Domingo Camello Soto, Manuel Lobo Escudero y Francisco Cano Palacino','11 de noviembre de 1958 · Balboa','La relación municipal de colonos fundadores los señala como los primeros en llegar al pueblo. Otras fechas conmemorativas se refieren a los primeros alojamientos en la finca.',0],
[10,'Pablo Ruiz Carrasco','1958 · Balboa','Figura en la memoria municipal como presidente de los colonos durante el primer año.',0],
[10,'Juan García Rabazo y Manuel Lobo Escudero','1969 · Balboa','Presidente y secretario de la cooperativa Nuestra Señora de las Nieves, fundada el 28 de noviembre. Manuel Lobo aparece también entre los primeros pobladores.',1],
[11,'La familia de José Manuel Jerez Linde','Granada · Puebla de la Calzada · Lobón','El cronista reconstruye los desplazamientos de sus abuelos maternos y sus ocho hijos antes de conseguir casa y parcela.',0],
[13,'Eugenio Bernal Gamero','1967 · Carmonita','El guarda del INC se trasladó con su familia desde El Pajonal. Según Aquilino Noriega, residían allí años antes de la llegada de los colonos.',1],
[44,'Los primeros albañiles de Vegaviana','1955 · Trabajo y vivienda',pueblos[44].familias,pueblos[44].fuentes.length-1],
[45,'Las familias de las estancias','Granadilla · Alagón del Río',pueblos[45].familias,pueblos[45].fuentes.length-1],
[60,'Indalecio','Talavera la Vieja · Rosalejo',pueblos[60].familias,pueblos[60].fuentes.length-2],
...testimonios.map(([i,n,t,p])=>[i,n,t,p,-2])];
function listaPersonas(q=''){
 let matches=personas.filter(([i,n,t,p])=>norm([pueblos[i].name,n,t,p].join(' ')).includes(norm(q.trim())));
 return '<small>'+matches.length+(matches.length===1?' relato de ':' relatos de ')+personas.length+'</small>'+matches.map(([i,n,t,p,s])=>`<article class="person"><div>${tag(pueblos[i].name)}<h3>${n}</h3>${jump(i,'Ficha local')}</div><div><b>${t}</b><p>${p}</p>${s<0?refs(s===-1?'ramos':'voces'):refs('',[pueblos[i].fuentes[s]])}</div></article>`).join('')+(matches.length?'':'<p>Sin coincidencias en las fuentes incorporadas. Prueba con un solo apellido.</p>')
}
function padron(){return `<div class="columns"><div><h3>Quince lugares de procedencia</h3><p>La relación del Ayuntamiento de Balboa permite distinguir a quienes llegaron de poblaciones cercanas de los que recorrieron la provincia. Talavera la Real y Fregenal de la Sierra encabezan el recuento.</p><p>El texto municipal habla de 78 familias y sitúa a 64 en el poblado. El resto siguió viviendo en Talavera la Real. La tabla municipal por origen suma 80 colonos. Sin conocer los criterios del registro no podemos equiparar personas y hogares.</p><p>Durante la tutela, entre 1958 y 1962, el representante del Instituto decidía qué se sembraba y en qué fechas. La familia elegía libremente los cultivos de una pequeña parte del lote.</p>${refs('familias')}${jump(10,'Historia de Balboa')}</div><div class="barchart">${orígenes.map(([n,v])=>`<div><span>${n}</span><b style="width:${100*v/14}%"></b><strong>${v}</strong></div>`).join('')}<small>Colonos según procedencia. Fuente única municipal.</small></div></div>`}

