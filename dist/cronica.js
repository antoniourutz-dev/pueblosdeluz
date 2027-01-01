// Fuentes de lectura pública. La lámina que acompaña a cada capítulo lleva su propia fecha y procedencia.
const archivoCronica={
 pobE:['Time Builds · ETSAM, Entrerríos, acceso a las casas y crecimiento del núcleo','https://timebuilds.org/entrerrios'],
 pobV:['Time Builds · ETSAM, Vegaviana, análisis del parcelario y de sus transformaciones','https://timebuilds.org/poblado-de-colonizacion-de-vegaviana'],
 vueloE:['SITEX · Vuelo americano de Entrerríos, 1956–1957, reproducido por Time Builds','https://timebuilds.org/wp-content/uploads/2021/04/1956-1957-Vuelo-americano.png'],
 dotacion:['BOE · Ampliaciones y nuevas obras, 26 de agosto de 1959, p. 11383','https://www.boe.es/gazeta/dias/1959/08/26/pdfs/BOE-1959-204.pdf#page=23'],
 aulas:['BOE · Escuelas-capilla, anexo de la resolución de 9 de octubre de 2014','https://www.boe.es/diario_boe/txt.php?id=BOE-A-2014-13492'],
 tractor:['MAPA · Álbum del XXV aniversario del INC en Cáceres, fotografía del tractor cooperativo','https://www.mapa.gob.es/dam/mapa/contenido/ministerio/archivos--bibliotecas-y-mediateca/mediateca/colonizacion/albumes-fotos/caceres.zip'],
 albumV:['MAPA · Los álbumes provinciales de Cáceres, presentación de 2017, p. 6','https://www.mapa.gob.es/dam/mapa/contenido/ministerio/archivos--bibliotecas-y-mediateca/mediateca/documentos/presentacion_caceres-2017.pdf#page=6'],
 cuenca:['CHG · Historia de la Confederación','https://www.chguadiana.es/el-organismo/historia/historia-de-chg'],
 gaceta:['Gaceta de Madrid · 5 de octubre de 1932, pp. 66–67','https://www.boe.es/gazeta/dias/1932/10/05/pdfs/GMD-1932-279.pdf#page=2'],
 colonia:['Diputación de Badajoz · Colonias penitenciarias, diciembre','https://www.dip-badajoz.es/memoria/documentos/20251110112250_f.pdf#page=26'],
 chaves:['Candela Chaves Rodríguez · Consejos de guerra en Badajoz, p. 376, nota 21','https://todoslosnombres.org/wp-content/uploads/2022/01/investigacion165_1.pdf#page=24'],
 plan:['Archivo de la Diputación de Badajoz · Así se diseñó el Plan Badajoz, 2018','https://www.dip-badajoz.es/documentos/archivo/20180502112755_f.pdf'],
 casimiro:['Valdelacalzada ayer · Casimiro Fructuoso, entrevista publicada en 2018','https://valdelacalzadaayer.wordpress.com/2018/04/24/casimiro-fructuoso-testimonio-de-un-colono/'],
 viaje:['Canal Extremadura · Recuerdos de Jacoba, Antonia y Carmen','https://www.canalextremadura.es/noticias/provinciadebadajoz/valdelacalzada-homenajea-los-colonos-que-dieron-vida-al-pueblo'],
 entrada:['La Casa de la Arquitectura · Entrerríos','https://lacasadelaarquitectura.es/recurso/pueblo-de-colonizacion-de-entrerrios/1f9ae2e6-d1ce-4812-a9f7-2d767ea36c28'],
 colona:['El Salto Extremadura · Las colonas y la memoria del trabajo','https://www.elsaltodiario.com/extremadura-/colonas-plan-badajoz-recuerdo-reconocimiento-huelga-feminista-extremadura-memoria-historica'],
 encinas:['Fernández del Amo Arquitectos · Vegaviana, 1954','https://www.fernandezdelamo.com/portfolio-item/vegaviana-caceres-1954/'],
 eugenia:['Stepien y Barno · Primera y tercera generación en Vegaviana, 2014','https://stepienybarno.es/blog/2014/01/08/vivir-en-vegaviana-reflexiones-de-la-primera-y-tercera-generacion/'],
 expropiacion:['MITECO · Historia de Granadilla','https://www.miteco.gob.es/es/parques-nacionales-oapn/centros-fincas/granadilla/pgranadilla-historia.html'],
 traslado:['Universidad de Extremadura · La economía de los poblados del norte de Cáceres, p. 4 del PDF','https://dehesa.unex.es/server/api/core/bitstreams/90591539-a0c9-4804-8bca-ec655e910d72/content#page=4'],
 prorroga:['BOE · Decreto-ley 2/1966, preámbulo y artículos 1 a 3','https://www.boe.es/diario_boe/txt.php?id=BOE-A-1966-5369'],
 segundo:['BOE · Ley 1/1969, II Plan de Desarrollo','https://boe.es/buscar/doc.php?id=BOE-A-1969-177'],
 tercero:['BOE · III Plan de Desarrollo, 11 de mayo de 1972, p. 8243','https://www.boe.es/boe/dias/1972/05/11/pdfs/R08239-08525.pdf#page=5'],
 industrias:['José Antonio Pérez Rubio · La ideología de la industrialización, pp. 266–268, cuadro 1','https://dehesa.unex.es/bitstreams/b89640ac-e12f-4e4c-943f-67eb8c67dfc9/download#page=9'],
 municipio:['BOE · Segregación de Valdelacalzada, 13 de octubre de 1993, p. 28992','https://www.boe.es/boe/dias/1993/10/13/pdfs/A28992-28992.pdf'],
 reforma:['BOE · Cambios en la valoración de tierras, Ley 15/1962','https://www.boe.es/buscar/doc.php?id=BOE-A-1962-6705'],
 guadiana:['BOE · Acuerdo de 28 de enero de 2020, denominación de Guadiana','https://www.boe.es/diario_boe/txt.php?id=BOE-A-2020-3329'],
 historiaBic:['BOE · Vegaviana y las escuelas-capilla, resolución de 10 de octubre de 2018','https://www.boe.es/diario_boe/txt.php?id=BOE-A-2018-16204'],
 visitaVeg:['Junta de Extremadura · Jornadas Europeas de Patrimonio, septiembre de 2025','https://www.juntaex.es/w/actividades-jornadas-europeas-patrimonio?inheritRedirect=true'],
 obraActual:['Ministerio de Agricultura · Entrega de las obras del Canal de Orellana, 29 de septiembre de 2026','https://www.mapa.gob.es/ca/prensa/ultimas-noticias/detalle_noticias/espa-a-trabaja-para-lograr-una-pac-flexible-que-se-adapte-a-la-realidad-de-cada-estado-miembro-/a5fce251-f756-427c-9ace-4f663e80714b'],
 ley:fuentes.ley,presas:fuentes.presas,canales:fuentes.canales,tierra:fuentes.tierra,voces:fuentes.voces,reparto:fuentes.reparto
};
// Periodo, tema, título, emplazamiento, fotografía, relato, lectura del documento y referencias.
const cronica=[
 ['1902–1932','Obras','Un estrechamiento del Guadiana',63,95,
 'Antes de que hubiera una presa, los ingenieros ya habían escogido dónde cerrar el río. En abril de 1902 la División Hidrológica del Guadiana presentó un anteproyecto para el portillo de Cíjara. Desde allí imaginaba dos canales, uno por cada margen, para regar unas 120.000 hectáreas.',
 'Treinta años después, el 3 de octubre de 1932, el presidente de la República Niceto Alcalá-Zamora firmó en Priego de Córdoba el decreto para que el Estado ejecutara el proyecto. Lo refrendó Indalecio Prieto, ministro de Obras Públicas. Cuando la dictadura incorporó Cíjara al Plan Badajoz, el expediente tenía ya una historia política y técnica propia.',
 'El artículo único empieza en la página 66 de la Gaceta y acaba en la 67. La fecha corresponde a la decisión de ejecutar la obra. La fotografía pertenece a una fase posterior.', 'cuenca gaceta'],
 ['Posguerra','Trabajo','Un expediente en el canal de Montijo',71,11,
 'El canal que llevó el riego por la margen derecha del Guadiana se excavó en parte con trabajo forzado. En Montijo estuvo la Segunda Agrupación de Colonias Penitenciarias Militarizadas. También hubo barracones en Torremayor, Talavera la Real y La Garrovilla. En las obras coincidieron presos y trabajadores libres.',
 'Una de las personas que pasó por allí fue Pablo Linares Lobato, carabinero destinado en Valencia de Mombuey. Un consejo de guerra lo condenó en Mérida en septiembre de 1938. Candela Chaves Rodríguez siguió su caso hasta el archivo penitenciario de Badajoz. El expediente sitúa su redención de pena en dos obras, el canal de Montijo y la presa del Alberche.',
 'La fotografía enseña un camino del sector de riego. La identificación de Pablo procede del estudio de expedientes. La imagen no permite localizar su tajo concreto.', 'colonia chaves canales'],
 ['1948–1951','Decisiones','El libro que precedió a la ley',69,6,
 'En 1948 el Gobierno Civil, la Diputación y las delegaciones provinciales reunieron en seis tomos un diagnóstico económico y social de Badajoz. Joaquín López Tienda, gobernador civil, coordinó aquel trabajo. Una copia se conserva en el archivo provincial.',
 'El 11 de septiembre de 1951 la Presidencia del Gobierno creó una comisión de técnicos presidida por Juan Bautista Beltrá Navarro, ingeniero de caminos. Su tarea era coordinar las obras y el poblamiento de las vegas con la energía y las industrias necesarias. La memoria que dejó la comisión ocupa 120 hojas. Para sus redactores era un primer esbozo.',
 'El Archivo de la Diputación identifica el libro de 1951 con la signatura ES.06015.ADPBA/SGPBA01.01.01 /L00341. La imagen pertenece al álbum posterior del Instituto Nacional de Colonización.', 'plan ley'],
 ['1949–1962','Decisiones','Las lindes del regadío',71,5,
 'En un plano de parcelación, dos fincas vecinas podían recibir agua de la misma acequia y tener un destino muy distinto. La ley de 1949 permitía distinguir entre tierras exceptuadas, las que el propietario podía reservarse y las consideradas en exceso. De estas últimas podía salir tierra para instalar a nuevas familias.',
 'La tasación también tenía consecuencias. En 1962 se ordenó tener en cuenta el valor catastral, las rentas de los cinco años anteriores y cuánto se pagaba por fincas semejantes en la comarca, fuera de la zona regable. Importaba dónde se trazaba el límite de la obra pública.',
 'Sergio Riesco Roche y Francisco Rodríguez Jiménez estudiaron el archivo del Instituto Nacional de Colonización. En el Plan Badajoz observaron que la superficie asignada a colonos fue perdiendo peso. Para saber quién recibió una finca concreta hay que seguir su expediente.', 'reparto reforma tierra'],
 ['1951','Familias','La primera noche en la calle Montijo',0,42,
 'Antes de cultivar tomates, pimientos, maíz y algodón en Valdelacalzada, Casimiro Fructuoso López vendía cal por los pueblos cercanos a Almendral. Aquel oficio le permitió reconocer a algunos de los vecinos que fueron llegando después.',
 'En 1951 viajó con María Isabel Martín Menacho y sus dos hijos pequeños. Casimiro recordaba que el grupo de Almendral pasó la primera noche en casa de Alonso Martínez, en la calle Montijo. A la mañana siguiente se repartieron las viviendas. Hasta la cosecha compraban con vales. Los paisanos construyeron un horno en casa de Joaquín Vega y allí cocían el pan para todos.',
 'Casimiro contó su experiencia décadas después. Otra expedición llegó en 1955 desde La Parra. Jacoba recuerda que al bajar del camión su madre quería volver. Las llegadas se escalonaron durante años.', 'casimiro viaje'],
 ['1952','Decisiones','Qué tenían que ver los puertos con el regadío',72,17,
 'Para vender la cosecha fuera de la vega había que sacarla de la finca. En las cuentas del Plan aparecen, junto a las acequias, los caminos, el ferrocarril y hasta los puertos de Huelva y Sevilla. El alcance del proyecto se entiende mejor siguiendo el viaje de una mercancía desde la parcela.',
 'La ley de 7 de abril de 1952, firmada por Francisco Franco, autorizó inversiones de hasta 5.374.620.000 pesetas. De ese límite, 842.400.000 correspondían a ferrocarriles y 42 millones a ambos puertos. Catorce años después el Gobierno sacó al director general de Puertos de la comisión del Plan porque declaró terminados los trabajos de su competencia.',
 'Los importes son autorizaciones presupuestarias de la ley. El decreto de 1966 da cuenta de las obras portuarias. Para conocer el gasto efectivo de cada contrato hace falta su liquidación.', 'ley prorroga'],
 ['1952–1953','Pueblos','La calle que atraviesa el ayuntamiento',14,18,
 'Entre el Zújar y el Guadiana, la plaza de Entrerríos ocupa una elevación del terreno. Alejandro de la Sota dibujó en 1953 una plaza de contorno elíptico que aprovechaba aquella forma. Las alineaciones de los soportales guían al caminante por la curva.',
 'Al llegar al ayuntamiento conviene mirar primero arriba y luego a ras de calle. Por encima de las tres plantas se alza un reloj en un pequeño torreón rematado con cerámica. Abajo, una calle atraviesa el propio edificio. La Casa de la Arquitectura atribuye proyectos posteriores a Manuel Rosado. El pueblo fue tomando forma en sucesivas intervenciones.',
 'La vista aérea permite leer la curva de la plaza. La fecha de proyecto se refiere al diseño inicial. En la visita 3D se representa el entorno contemporáneo y el paso bajo el edificio puede quedar simplificado.', 'entrada'],
 ['1953 en adelante','Obras','La electricidad al pie de Cíjara',63,98,
 'Sobre el mapa, Cíjara parece una línea que cruza el río. En un extremo del muro está Alía, en Cáceres. En el otro, Herrera del Duque, en Badajoz. La coronación que une las dos orillas mide 295 metros. La Confederación Hidrográfica del Guadiana se creó en febrero de 1953, cuando ya se trabajaba en la presa.',
 'Desde aguas abajo se distinguen los dos emplazamientos de producción eléctrica. El agua que pasa por las turbinas mueve los generadores antes de volver al río. Las centrales están a pie de presa, una en cada margen. El aliviadero cumple otra función y permite evacuar agua cuando se necesita.',
 'La Confederación cifra la potencia instalada conjunta en 102,3 MW. Esa cifra describe las instalaciones de su ficha técnica. La producción de energía varía según el agua disponible y el funcionamiento de los grupos.', 'cuenca presas'],
 ['1954–1955','Pueblos','La encina y la puerta del carro',44,46,
 'En el encinar de Vegaviana había jaras, retamas y tomillo. En 1954 José Luis Fernández del Amo proyectó un poblado donde los carros y animales tendrían sus propias calles. A la vivienda se accedería por el interior de las manzanas. Así pudo conservar parte del arbolado entre las casas.',
 'La familia de Eugenia Malpartida y Pedro Abujeta dejó Brozas en 1955, según el relato de su nieta Esther. Eugenia contaba que los hijos combinaron como pudieron la escuela y el campo. Recordaba también los bailes, los concursos y el cine. Los vecinos inventaron las fiestas del nuevo pueblo.',
 'Vegaviana pertenece al regadío de Borbollón, en la cuenca del Tajo. Aquí se compara con los poblados del Guadiana porque compartieron la intervención del Instituto Nacional de Colonización.', 'encinas eugenia'],
 ['Años cincuenta y sesenta','Trabajo','Después de recoger el algodón',14,21,
 'Los expedientes agrícolas siguen la producción por parcela. La jornada de Dolores Ramos, en Entrerríos, seguía en casa. Después del campo quedaban los niños, la ropa y la cena. Las vecinas que participaron en los testimonios de las Vegas Altas describen también el ordeño, la alimentación del ganado y la administración del dinero de la familia.',
 'En 2008 la Federación de Mujeres La Amistad reunió historias de Entrerríos, El Torviscal, Valdivia y Zurbarán en Tierra prometida. Leerlas juntas devuelve a la explotación familiar el trabajo de varias generaciones. Algunas hijas salieron a servir en otras casas y otras buscaron empleo en Madrid o Barcelona.',
 'La estación de elevación fotografiada hacía llegar agua a la finca. Para conocer el reparto del trabajo dentro de las casas hay que acudir a los testimonios. Los recuerdos de Dolores se distinguen aquí de los de otras familias.', 'voces colona'],
 ['Hasta 1965','Familias','Salir de Granadilla',45,66,
 'La construcción del embalse de Gabriel y Galán obligó a expropiar casi todo el término de Granadilla, incluido el casco urbano. El agua afectó a las tierras de las que vivía el pueblo. La villa amurallada aún se conserva. Los últimos habitantes salieron en 1964 y el municipio se disolvió en 1965.',
 'Parte de los vecinos de Granadilla y de la alquería hurdana de Martinebrón fue realojada en el poblado que hoy se llama Alagón del Río. Al llegar, las casas definitivas aún estaban por terminar. Durante la espera, la vida familiar se organizó en alojamientos provisionales.',
 'La imagen de la cosecha pertenece al lugar de destino. El Ministerio documenta el desalojo y la disolución de Granadilla. El estudio de la Universidad de Extremadura sigue el traslado en la cuenca del Tajo.', 'expropiacion traslado'],
 ['1961–1966','Decisiones','La cuenta de las hectáreas',66,28,
 'El primer reformado del Plan, aprobado el 1 de diciembre de 1961, actualizó salarios y precios de materiales. Además añadió 33.995 hectáreas a la superficie que se quería transformar y colonizar, para aprovechar mejor los recursos del Guadiana y del Zújar.',
 'En abril de 1966, cuando se cumplían los catorce años previstos, el Gobierno declaró que se habían transformado 57.309 hectáreas en el conjunto del Plan. Todavía faltaban obras y asentamientos. El decreto-ley de ese mes prorrogó la vigencia de la ley hasta el último día de 1967.',
 'Las dos cifras responden a preguntas distintas. La primera mide cuánto creció el objetivo. La segunda es el balance acumulado de transformación que declaró el Gobierno en 1966. Sumarlas contaría dos cosas diferentes.', 'prorroga'],
 ['Balance de 1969','Trabajo','De la alfalfa a la fábrica',71,30,
 'En la zona de Montijo el fotógrafo del Instituto retrató una planta de deshidratación. Al quitar agua a la alfalfa recién cortada se podía conservar el forraje para alimentar al ganado. La fábrica necesitaba recibir suficiente materia prima justo cuando se recogía.',
 'José Antonio Pérez Rubio reconstruyó el balance industrial a partir de un documento de la Secretaría Gestora de 1972. Para 1969, de las 18 actividades previstas para transformar productos de las zonas regables, 14 figuraban como instaladas y cuatro seguían pendientes. En seis de las catorce, la capacidad de tratamiento quedaba corta.',
 'El cuadro 1 cuenta clases de actividad, no fábricas individuales. Una actividad podía tener varios establecimientos. Los porcentajes de producción requerirían además series por producto y campaña.', 'industrias'],
 ['1969–1977','Decisiones','Cuándo terminó el Plan',69,10,
 'En 1969 el II Plan de Desarrollo extendió la vigencia de la ley de Badajoz hasta el 31 de diciembre de 1971. El III Plan de Desarrollo volvió a prolongarla hasta el 31 de diciembre de 1975. Las dos disposiciones mencionan también el plan de Jaén.',
 'Los papeles siguieron llegando al archivo. El inventario de la Secretaría Gestora que publicó la Diputación abarca de 1952 a 1977 y describe 224 cajas y 102 libros. Entre sus materiales especiales figuran 3.883 fotografías y dos películas. Son pistas para reconstruir las obras y sus protagonistas.',
 '1975 marca el límite fijado por aquella prórroga. 1977 es la fecha extrema del fondo descrito. El número de fotografías corresponde al inventario del archivo provincial, del que este atlas solo muestra referencias.', 'segundo tercero plan'],
 ['1993','Pueblos','Un ayuntamiento propio',0,41,
 'Para las familias de Valdelacalzada, construir el pueblo y gobernarlo fueron procesos distintos. Las personas que llegaron en los años cincuenta dependían administrativamente de Badajoz. Con el tiempo Valdelacalzada pasó a ser entidad local menor y contó con órganos propios.',
 'En 1993 la Junta de Extremadura aprobó la segregación de Valdelacalzada para constituir un municipio independiente. El decreto remitía al expediente acordado por ambas entidades para resolver las condiciones económicas y jurídicas de la separación. La fecha que aparece en el BOE es el 13 de octubre.',
 'La fotografía de la fiesta pertenece a un álbum anterior a la segregación. Entre el comienzo de la vida colectiva y el reconocimiento del municipio transcurrieron décadas.', 'municipio viaje'],
 ['2019–2020','Pueblos','Un pueblo con dos nombres en los archivos',1,92,
 'Para seguir el rastro documental de Guadiana hay que buscar dos nombres. Muchos expedientes se clasificaron bajo Guadiana del Caudillo. El 23 de julio de 2019 el pleno municipal abrió el procedimiento para retirar la referencia al dictador en cumplimiento de la ley de memoria histórica de 2007.',
 'El Consejo de Gobierno de Extremadura aprobó el cambio a Guadiana el 28 de enero de 2020. El acuerdo apareció en el Boletín Oficial del Estado el 9 de marzo. Inicio del expediente, aprobación y publicación son tres fechas diferentes para un mismo cambio.',
 'La fecha de la imagen de las aguadoras se transcribe del pie del catálogo. La mantenemos como atribución del archivo, pendiente de verificar con el negativo original. Para buscar imágenes antiguas conviene conservar también el topónimo de época.', 'guadiana'],
 ['2018–2025','Pueblos','Cuando la escuela se vuelve patrimonio',44,68,
 'La cámara del Instituto Nacional de Colonización retrató a los escolares de Vegaviana junto a las ventanas de la escuela. Décadas después, la pregunta era qué partes de aquel paisaje escolar, residencial y agrícola debían protegerse juntas. Un expediente incluyó al poblado y a las escuelas-capilla de tres términos municipales, Vegaviana, Cilleros y Moraleja.',
 'En octubre de 2018 la administración declaró la caducidad de ese procedimiento. El interés por el lugar siguió vivo. En septiembre de 2025, la Junta anunció para las Jornadas Europeas de Patrimonio un recorrido entre las casas, la iglesia, el ayuntamiento, la escuela y el dispensario médico, con paneles para interpretar las calles.',
 'La resolución de 2018 se refiere a un expediente concreto. El anuncio de una visita cultural en 2025 tampoco permite deducir por sí solo el régimen de protección que tiene hoy el conjunto.', 'historiaBic visitaVeg'],
 ['Septiembre de 2026','Obras','Del canal de hormigón al riego a distancia',69,1,
 'En los álbumes del Instituto, la zona de Orellana aparece dividida en parcelas por la red de riego. El agua sigue cruzando el límite provincial. La modernización entregada en septiembre de 2026 benefició a regantes de seis municipios de Cáceres y once de Badajoz, desde Miajadas hasta Villanueva de la Serena.',
 'La actuación sustituyó conducciones e incorporó sistemas de medición y control a distancia. El Ministerio de Agricultura cifró la inversión en 25,6 millones de euros y el alcance en 53.764 hectáreas cultivadas por 6.139 profesionales. La ejecutó SEIASA con cofinanciación europea.',
 'La cifra corresponde a esta intervención reciente. Para comparar el consumo anterior y posterior harían falta datos de las campañas de riego. La inversión por sí sola no acredita un volumen de ahorro.', 'obraActual canales'],
 ['1953–1957','Pueblos','El cine al aire libre de los planos',14,18,
 'En el primer programa de Entrerríos había espacio para cuatro tiendas. Cada comerciante tendría su casa junto al negocio y las cuatro viviendas darían a una pequeña plaza. Entre los proyectos de ocio figuraban una tasca y un cine al aire libre.',
 'En la fotografía del vuelo americano se distinguen los patios de labranza. Las casas se agrupaban en hileras y el camino hasta la plaza se podía hacer a pie. Para llevar los aperos al almacén se entraba por el portón del corral. Al mirar el pueblo desde arriba se entiende por qué dos personas que salieran de la misma casa podían tomar calles distintas.',
 'El estudio de los planos describe lo que se proyectó. Ni el vuelo ni la lámina del álbum permiten fechar la apertura del cine o asegurar que llegó a funcionar.', 'pobE vueloE entrada'],
 ['1954–2000','Pueblos','Cuando el coche entró en el patio',44,46,
 'El catálogo del estudio de Fernández del Amo enumera 232 casas de colonos y otras 60 para obreros en el programa de Vegaviana. El equipo de Time Builds distingue las previstas de las que finalmente se levantaron y da para estas últimas las cifras de 176 y 36.',
 'El corral permitía separar el paso del carro de la entrada de la casa. Con el tiempo llegaron otros vehículos. En las plantas comparadas aparecen cubiertas para guardar el coche y ampliaciones en altura. Las hileras siguieron siendo blancas, pero en algunas de las nuevas construcciones se encaló ladrillo donde antes se había usado pizarra.',
 'La comparación describe cambios en varias tipologías. Los planos no identifican a la primera familia que aparcó un automóvil ni permiten fechar cada reforma por separado.', 'pobV encinas albumV'],
 ['Agosto de 1959','Obras','Lo que costaba ampliar un pueblo',14,21,
 'En el BOE del 26 de agosto se puede leer cuánto se presupuestó para ampliar Entrerríos y a quién se encargó hacerlo. La obra salió a concurso por 9.003.485,52 pesetas. La Dirección General de Colonización la adjudicó el día 7 a Joaquín Pérez y Pérez, S. A., por 7.810.523,69 pesetas.',
 'Además de catorce casas para colonos de patrimonio familiar y otras diecisiete de parcela complementaria, el encargo incluía portones, talleres, edificios oficiales y un cementerio. Bajo las calles habría que distribuir agua y evacuar las aguas usadas. La ampliación exigía rehacer servicios que también utilizarían los vecinos que ya vivían allí.',
 'La adjudicación reúne las partidas en una sola cifra. Dividir ese importe entre las 31 casas atribuiría a cada vivienda parte de las redes y del equipamiento público. La estación de la imagen ilustra la elevación para riego, una función distinta del saneamiento urbano.', 'dotacion'],
 ['Álbum de 1964','Trabajo','El hombre que vuelve la cabeza',44,85,
 'El fotógrafo se colocó detrás del tractor. La reja del arado queda cerca del objetivo y la tierra, levantada en terrones, ocupa todo el borde inferior. El conductor mira hacia atrás desde un asiento sin cabina. En los guardabarros se distinguen dos barandillas.',
 'El pie que puso el Instituto en el álbum identifica la máquina con el centro cooperativo de Vegaviana. Se conoce el destino del tractor, pero el conductor quedó sin nombre en la lámina. La propia elección de la fotografía da una pista de lo que se quiso mostrar al cumplirse veinticinco años de la creación del Instituto.',
 'La fecha corresponde al álbum. La vista trasera no basta para identificar el modelo ni el color del tractor. El vehículo de la visita es una interpretación que se conduce sin arado.', 'tractor albumV'],
 ['1966','Familias','Escuelas entre las parcelas',44,68,
 'La distancia hasta el pueblo planteaba un problema a las familias que vivían en las parcelas. En 1966 Manuel Jiménez Varea redactó un proyecto de escuelas-capilla para que los niños de las casas dispersas pudieran asistir a clase cerca de casa.',
 'La escuela, la capilla y la casa del maestro se reunían alrededor de un patio. Los seis conjuntos se conocen como Mata Baja, La Morra, La Quinta, Las Porciones, Mata Alta y Rozacordero. Para seguir su historia hay que buscar también en los archivos de Cilleros y Moraleja. En 2014 el informe patrimonial ya documentaba que una de aquellas aulas, en Las Porciones, servía para guardar alpacas.',
 'La escena del álbum corresponde a la escuela del pueblo. La fecha del proyecto de las escuelas rurales es posterior. Las observaciones de conservación son las del informe de 2014.', 'aulas historiaBic']
].map(([fecha,tema,titulo,lugar,lamina,entrada,relato,nota,refs])=>({fecha,tema,titulo,lugar,lamina,entrada,relato,nota,fuentes:refs.split(' ')}));

function portadaCronica(){
 const f=fichasArchivo[94];
 return `<section class="entradaCron"><a href="#cronica" class="fotoCron"><img src="${f.local}" alt="${esc(f.titulo)}"><span>Obras de Cíjara · 1948–1952 · CHG</span></a>
 <div>${tag('Crónica ilustrada · 1902–2026')}<h2>La vida detrás del Plan</h2><p>¿Quién abrió el canal de Montijo? ¿Por qué una calle atraviesa el ayuntamiento de Entrerríos? Sigue la historia de las obras y de las familias que llegaron a los nuevos pueblos.</p>${btn('cronica','Leer la crónica','book','solid')}</div></section>`
}
const anioCapitulo=c=>+(c.fecha.match(/\d{4}/)?.[0]??(c.fecha==='Posguerra'?1940:1955));
const ordenCronica=cronica.map((v,j)=>j).sort((a,b)=>anioCapitulo(cronica[a])-anioCapitulo(cronica[b]));
const temasCron=['Todos',...new Set(cronica.map(c=>c.tema))];
function vinculosCronica(i){
 const links=cronica.map((c,k)=>c.lugar===i?`<a href="#cronica/${k}"><b>${c.fecha}</b>${c.titulo}</a>`:'').join('');
 return links?`<aside class="ecos">${tag('Este lugar en la crónica')}<div>${links}</div></aside>`:''
}
function paginaCronica(k){
 const c=cronica[k],foto=fichasArchivo[c.lamina],pos=ordenCronica.indexOf(k),siguiente=ordenCronica[pos+1];
 const lugar=nombreLugar(c.lugar),suffix=paseos[c.lugar]?'/p0':'';
 return wrap(`<div class="cabCron">${btn('historia','Historia del Plan','book','bare')}<label>Ir al capítulo <select id="indiceCron">${ordenCronica.map(j=>`<option value="${j}" ${j===k?'selected':''}>${cronica[j].fecha} · ${cronica[j].titulo}</option>`).join('')}</select></label></div>
 <article class="cron">
 <div class="archivoCron"><figure><button data-lamina="${c.lamina}" aria-label="Ampliar la imagen del archivo"><img src="${foto.local}" alt="${esc(foto.titulo)}"><span>${ic('search')} Ampliar</span></button>
 <figcaption>${esc(foto.titulo)}<small>${esc(foto.fecha)} · ${esc(foto.fondo)}</small></figcaption></figure>
 <div class="accionesCron">${btn('visita/'+c.lugar+suffix,'A pie','people','outline')}${btn('vuelo/'+c.lugar+suffix,'En avioneta','cube','outline')}${k>=18?btn('visita/'+c.lugar+(k===21?'/tractor':'/nucleo'),k===21?'Conducir el tractor':'Ver el núcleo inicial','cube','outline'):''}${btn(fichaLugar(c.lugar),esc(lugar),'pin','bare')}</div></div>
 <div class="textoCron">${tag(c.fecha+' · '+c.tema)}<h1>${c.titulo}</h1>
 <p>${c.entrada}</p><p>${c.relato}</p><aside><b>Al leer las fuentes</b><p>${c.nota}</p></aside>
 ${refs('',c.fuentes.map(a=>archivoCronica[a]))}
 <div class="pasoCron">${pos?btn('cronica/'+ordenCronica[pos-1],'Anterior','','outline'):''}<span>${pos+1} de ${cronica.length}</span>${siguiente!=null?btn('cronica/'+siguiente,'Siguiente','','solid'):btn('historia','Volver a Historia','book','solid')}</div>
 </div></article>
 <section class="listaCron"><h2>La vida detrás del Plan</h2><div class="buscaCron"><input id="preguntaCron" type="search" placeholder="Busca un nombre, lugar o año" aria-label="Buscar en la crónica"><div role="group" aria-label="Tema">${temasCron.map((v,j)=>`<button data-tema="${j}" aria-pressed="${!j}">${v}</button>`).join('')}</div></div>
 <div id="resultCron" role="status"></div>
 <div class="listaCap">${ordenCronica.map(j=>[cronica[j],j]).map(([v,j])=>`<a href="#cronica/${j}" data-cap="${j}" ${k===j?'aria-current="page"':''}><img loading="lazy" src="${fichasArchivo[v.lamina].local}" alt=""><div><small>${v.fecha} · ${v.tema}</small><h3>${v.titulo}</h3></div></a>`).join('')}</div></section>`)
}
function activarCronica(){
 let tema=0;
 const q=$('#preguntaCron'),filtro=$$('[data-tema]'),entradas=$$('[data-cap]');
 $('#indiceCron').onchange=e=>location.hash='cronica/'+e.target.value;
 function buscar(){
  let total=0;
  const term=norm(q.value.trim());
  for(const a of entradas){
   const c=cronica[+a.dataset.cap];
   a.hidden=!!(tema&&c.tema!==temasCron[tema])||!norm([c.titulo,c.entrada,c.relato,c.nota,c.fecha,c.tema,nombreLugar(c.lugar),...c.fuentes.map(f=>archivoCronica[f][0])].join(' ')).includes(term);
   if(!a.hidden)total++
  }
  $('#resultCron').textContent=total?total+(total===1?' capítulo':' capítulos'):'Sin coincidencias. Prueba otro término o cambia de tema.'
 }
 q.oninput=buscar;
 filtro.forEach((b,j)=>b.onclick=()=>{tema=j;filtro.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));buscar()});
 buscar()
}
