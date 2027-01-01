# Pueblos de Luz · Realismo y fluidez

## Décima versión · 1 de enero de 2027

### Marcha, conductor y cámaras

`scripts/capturas.py` genera `dist/huellas.mjs` con tres tomas de [HOLD](https://github.com/rai-opensource/hold) de RAI Institute y Boston Dynamics, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Para regenerar los datos hacen falta NumPy, SciPy y los BVH originales a escala del 100 %. Guarda los tres archivos en un directorio y ejecuta `python scripts/capturas.py DIRECTORIO_BVH`. Se adaptan los ejes, se alinean los contactos izquierdos y se remuestrea un ciclo por toma en 48 puntos.

| Toma | Fotogramas desde cero | Longitud de referencia |
| --- | --- | --- |
| S0_slow_walk_0 | 592–747 | 1,08 m |
| S0_normal_walk_0 | 480–605 | 1,34 m |
| S0_fast_walk_0 | 319–418 | 1,68 m |

`paso.mjs` interpola las capturas según la longitud de zancada y usa la distancia recorrida para avanzar la fase. Durante el apoyo ajusta la pierna para que el pie permanezca fijo sobre el suelo. En `node scripts/figuras.mjs` el desplazamiento máximo longitudinal entre muestras en pleno apoyo fue de 0,037 mm en una marcha recta simulada sobre terreno plano. La prueba cubre 363 poses. El conductor sentado se anima por cinemática inversa y orientación de la cabeza. Se comprueba la posición de las dos muñecas respecto al aro en cinco posiciones de dirección. Esta postura y las rutinas vecinales son interpretaciones.

`movimiento.js` guarda la dirección de la mirada separada del rumbo del vehículo. Después de soltar la cámara, la vista regresa suavemente al avanzar. El avión conserva el alabeo en vuelo circular. La cámara amortigua sus cambios de rumbo. `node scripts/check.mjs` comprueba el movimiento a 15, 30, 60 y 120 Hz, el giro de mirada interior y exterior, el radio del viraje en ambos sentidos y la lectura del medidor. En la prueba manual se mantuvo el rumbo del tractor en 316° al arrastrar la vista desde atrás hasta el lateral.

### Viviendas y vegetación

La [fotografía de Estevoaei del 2 de junio de 2022](https://commons.wikimedia.org/wiki/File:Vegaviana_19.jpg) documenta un panel local. La vista antigua reproducida en él carece aquí de fecha exacta comprobada. `alzados.js` y `parcelas.js` adaptan la proyección a doce superficies de seis casas distintas. Se conserva la licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) para la proyección. Los números de casa del visor identifican posiciones en la imagen. El volumen, la calle y la ubicación en la recreación de 1959 son orientativos. No se asignan domicilios ni familias. Las descargas GLB siguen correspondiendo al presente.

Hay seis variantes de arbolado, sotobosque y pastos. Las copas usan planos texturizados en WebGL y siluetas reutilizables en la vista ligera. Las especies y el detalle fino son interpretativos, incluso en los centros donde se aprovechan posiciones y alturas del levantamiento LiDAR. El recorte por sectores reduce el trabajo en la malla urbana, el relieve y la vegetación. La calidad automática reduce detalle por debajo de 52 fps y lo recupera tras dos intervalos de al menos 57 fps. La escala de renderizado se restablece al detenerse.

### Rendimiento reproducible

El objetivo es presentar un fotograma cada 16,7 ms. En la visita, **Medir fluidez** toma intervalos de `requestAnimationFrame` durante diez segundos de movimiento. Descarta las pausas y muestra la media de fps y el percentil 95 del tiempo entre fotogramas. No transmite telemetría.

| Prueba en Chrome remoto sin WebGL 2 | Fotogramas | Duración | fps | p95 |
| --- | ---: | ---: | ---: | ---: |
| Vegaviana · calle la Jara · Recorrer | 104 | 10,1 s | 10,3 | 116,7 ms |
| Entrerríos · avioneta · Dar una vuelta | 107 | 10,1 s | 10,6 | 116,7 ms |

Con un servidor estático en la raíz, `scripts/prueba-mallas.html#corto` permite medir por separado el coste de la llamada de dibujo y los intervalos reales. En la última muestra de las dos plazas, las medianas de dibujo fueron de 9,2 a 12,5 ms. La presentación completa quedó entre 9,0 y 11,3 fps. Como control, `#referencia` alcanzó unos 10,4 fps al mover una ortofoto sola en un lienzo de 656 × 332 píxeles. La prueba sin escena sí llegó a 60 fps. Los tiempos de dibujo por sí solos no garantizan la fluidez. Quedan pendientes las mediciones en GPU con WebGL 2 y en dispositivos móviles físicos.

## Novena versión · 1 de enero de 2027

### Imágenes, geometría y procedencia

En Entrerríos se ajustó el consistorio a la fotografía de Lorenzo Vallés de 2010 (CC BY-SA 3.0). En Vegaviana se usaron tres vistas de Estevoaei de 2022 (CC BY-SA 4.0) para el ayuntamiento y la iglesia. Las nueve zonas de proyección se definieron a mano en `parcelas.js`. Las partes ocultas y las restantes fachadas conservan geometría y materiales interpretados. `alzados.js` reúne las imágenes y sus fichas. La visita actual y las descargas GLB usan los mismos puntos de control. Cada proyección conserva la licencia de su fotografía.

Para reproducir la exportación, ejecutar `mkdir -p glb && node scripts/modelos.mjs glb --plazas` desde la raíz. Los dos archivos de la prueba ocuparon 21.666.316 y 22.811.388 bytes respectivamente. El validador de Khronos devolvió cero errores y cero avisos para ambos. Las descargas reproducen la maqueta contemporánea, sin tráfico, peatones ni escenas de época.

### Épocas y habitantes

`vida.js` delimita los primeros grupos de viviendas a partir de cartografía e imágenes históricas y usa las huellas modernas como aproximación. Se mantienen las cotas actuales y se retiran la ortofoto, las cubiertas medidas recientemente y las redes modernas. Una casa ausente en la recreación no demuestra que se construyera después. El comparador de ortofotos sigue disponible como fuente independiente.

Ocho personajes por pueblo piloto siguen los cinco recorridos locales, con paradas y cambios de sentido. La hora elegida modifica la marcha y la duración de las pausas. Los horarios son ilustrativos. Se limita la cantidad de figuras visibles según distancia, obstáculos y capacidad de renderizado. En la vista ligera se reutiliza el fondo con la cámara quieta.

### Desplazamiento y pruebas

`paso.mjs` ajusta muslos y pantorrillas por cinemática inversa y calcula el contacto de talón, planta y punta con la distancia recorrida. Se combina con la animación del torso. `movimiento.js` separa el rumbo y la posición del avión del seguimiento de cámara. El giro responde al alabeo. Los cambios de dirección y la altura del terreno se suavizan. Los tres vehículos de `garaje.mjs` tienen perfiles propios de aceleración, frenada y giro. El tractor toma como referencia la imagen 85 del álbum. Su color, la mecánica y el puesto de conducción son aproximados.

- `node scripts/figuras.mjs` comprueba 363 poses, la estabilidad del pie en pleno apoyo en una marcha recta, 27 vistas de vehículos y 36 fotogramas de las figuras.
- `node scripts/check.mjs` comprueba 189 salidas en vehículo, 7.786 posiciones en los recorridos, las escenas históricas, las proyecciones y la respuesta a los mandos. Los ensayos a 15, 30, 60 y 120 Hz evalúan la simulación.
- Los últimos valores puntuales del indicador en la vista ligera de Chrome remoto fueron 10 fps en el tractor y 11 fps al girar en avión sobre Vegaviana. En una prueba anterior se observó 1 fps. Las capturas con tres anchos de pantalla comprueban la disposición de controles. Queda por medir el rendimiento sostenido de WebGL 2 en GPU y móviles físicos.

## Octava versión · 1 de enero de 2027

### Personaje, cámara y avión

El paseo emplea una respuesta progresiva en segundos, con frenado más corto que la aceleración. Se normalizan las diagonales. El avance se divide en pasos de hasta 8,5 cm para comprobar obstáculos y permitir deslizarse junto a los muros. Los ritmos máximos hacia delante son 1,05, 1,48 y 2,08 m/s. La cámara en tercera persona admite seguimiento trasero, lateral y frontal con ajuste de distancia ante obstáculos.

La avioneta tiene 2.022 triángulos, hélice móvil y alas con perfil. Las velocidades de referencia del vuelo libre son 20, 33 y 49 m/s. El viraje combina el alabeo con la velocidad de avance. Se permite parar para observar el terreno. La órbita se adapta al punto de inicio. Es un modo de exploración del paisaje.

La vista ligera proyecta el modelo articulado del visitante y la avioneta con una memoria de profundidad y luz local. Se conserva una representación de reserva. Para probar las figuras por separado con Node.js 22, ejecutar `node scripts/figuras.mjs`. La prueba dibuja 36 fotogramas. `node scripts/check.mjs` verifica la crónica, las rutas y la respuesta a los mandos con pasos de simulación de 15, 30, 60 y 120 Hz. Estas frecuencias corresponden a pruebas de movimiento.

### Medición de la vista ligera

Servir la raíz con `python3 -m http.server 8000`. Ejecutar por separado y en primer plano la [prueba de las dos plazas](http://localhost:8000/scripts/prueba-mallas.html#corto) y la [referencia con una imagen](http://localhost:8000/scripts/prueba-mallas.html#referencia). En el navegador remoto sin WebGL 2, la prueba corta en Canvas con ahorro forzado midió 24 fotogramas por modo tras el calentamiento.

| Lugar | Modo | FPS | Mediana de dibujo (ms) | Percentil 95 (ms) |
| --- | --- | ---: | ---: | ---: |
| Entrerríos | Paseo | 1,0 | 10,1 | 20,2 |
| Entrerríos | Vuelo | 1,0 | 11,8 | 15,9 |
| Vegaviana | Paseo | 1,0 | 11,7 | 25,6 |
| Vegaviana | Vuelo | 1,4 | 9,1 | 18,0 |

La referencia a 656 × 332 píxeles internos y 1.172 × 592 píxeles CSS registró 60 FPS sin dibujo y unos 0,98 FPS al redibujar una única ortofoto fija o desplazada con lectura sincronizada. Los tiempos de dibujo solo cubren el trabajo medido dentro de cada llamada. La cadencia observada es insuficiente. La referencia limita la interpretación del resultado y queda pendiente la medición sobre GPU y móviles físicos.

## Séptima versión · 30 de diciembre de 2026

### Dos núcleos transitables

| Zona de 425 × 425 m | Cubiertas con alturas de las dos nubes | Triángulos de cubierta | Copas estimadas | Bytes comprimidos de geometría adicional |
| --- | ---: | ---: | ---: | ---: |
| Entrerríos | 258 | 49.422 | 280 | 421.602 |
| Vegaviana | 189 | 34.114 | 366 | 321.981 |

El suelo reúne 385 × 385 vértices por zona, espaciados unos 1,11 m. El MDT02 aporta la base. Se admiten retornos de suelo de clase 2 a menos de 70 cm de esa base y puntos fotogramétricos a menos de 38 cm, con un peso inferior. Se suavizan las diferencias y se enlaza el borde con la malla exterior. El visitante consulta la cota interpolada sobre cada triángulo. Los escalones y bordillos pequeños pueden quedar suavizados.

En cada huella BTN se exigen al menos cinco retornos de edificio y ocho puntos fotogramétricos. Se descartan discrepancias de mediana superiores a dos metros, se densifica el perímetro y se interpola la altura tomando vecinos cercanos de ambos levantamientos. Se recorta la triangulación al contorno. Cada huella puede ser parte de un mismo edificio. Se mantienen los hitos ya modelados y una geometría simplificada donde faltan observaciones fiables. La vegetación se deduce de máximos locales de clase 5. Las posiciones de los troncos son aproximadas.

Se usa la ortofoto central de 1.600 × 1.600 píxeles para el terreno y las cubiertas, también en los GLB. Los alzados se interpretan con detalle geométrico y materiales. La captura aérea no permite deducir todas las puertas y ventanas. Se aplican las limitaciones de calibración y fechas de la sexta versión, incluida la focal estimada de Entrerríos. Derivados de BTN, MDT02 y PNOA © IGN, CC BY 4.0 [scne.es](https://www.ign.es/web/ign/portal/politica-datos).

### Reproducción y validación

* Para regenerar `dist/mallas`, instalar NumPy, SciPy, shapely ≥ 2.1, pyproj, laspy y lazrs y ejecutar `python3 scripts/mallar.py /ruta/laz`. El directorio debe contener los cuatro LAZ de las nubes centrales con prefijos `Entrerrios-` y `Vegaviana-` seguidos de `LiDAR.laz` o `Fotogrametria-2022.laz`. Los datos comprimidos ya se incluyen para usar el visor sin los LAZ.
* `node scripts/check.mjs` comprueba las vistas y 7.786 posiciones a intervalos de hasta 20 cm en los diez trazados. Comprueba los edificios y los centros de los árboles de la escena, junto con la correspondencia entre ida y vuelta. Es una prueba del modelo virtual.
* `mkdir -p glb && node scripts/modelos.mjs glb --plazas` exporta las dos escenas. Ambas han pasado glTF Validator de Khronos sin errores ni avisos. La ejecución sin filtro comprobó la estructura de los 111 GLB.
* WebGL 2 alterna entre 8.192, 32.768 y 294.912 triángulos para el terreno central. La vista ligera dibuja terreno simplificado y aplica una proyección afín de la ortofoto sobre las cubiertas en vuelo. El modo automático ajusta la calidad durante el desplazamiento y recupera detalle al parar.

### Rendimiento observado

Servir la raíz del repositorio con `python3 -m http.server 8000`. Abrir la [prueba sincronizada corta](http://localhost:8000/scripts/prueba-mallas.html#corto) en primer plano. Se ejecuta en Canvas, con ahorro forzado y una ventana de 1.172 × 592 píxeles CSS. La prueba mide 24 imágenes por modo después de cuatro de calentamiento. En el navegador remoto se observaron 60 fps sin escena y los siguientes resultados en las plazas.

| Plaza | A pie | En vuelo | Mediana de la llamada de dibujo a pie / vuelo |
| --- | ---: | ---: | ---: |
| España | 1,4 fps | 3,1 fps | 11,1 / 13,4 ms |
| José Luis Fernández del Amo | 1,0 fps | 1,1 fps | 12,8 / 11,7 ms |

La [prueba por lotes](http://localhost:8000/scripts/prueba-mallas.html#coste) toma 75 muestras tras 15 de calentamiento, sin sincronizar la presentación, en la plaza y primera calle de cada pueblo. Con detalle medio a pie y bajo en vuelo, las medianas de dibujo variaron entre 8,8 y 18,8 ms y el percentil 95 entre 169,6 y 451,3 ms. Medir solo la llamada de dibujo excluye esperas entre imágenes y trabajo diferido del navegador. La cadencia observada es insuficiente. La causa de las pausas sigue pendiente de aislar. El entorno de prueba carecía de WebGL 2. Faltan pruebas de fluidez con GPU física y en móviles reales.

## Sexta versión · 30 de diciembre de 2026

### Qué se mide

El visor **Nube 3D** conserva las capas por separado. Los retornos se han recortado desde teselas COPC de Open LiDAR Data (Flai) de la [segunda cobertura PNOA](https://pnoa.ign.es/pnoa-lidar/segunda-cobertura). Cada ficha enlaza sus teselas. Los lotes de los pilotos indican 2018, aunque los tiempos GPS de Vegaviana sitúan la toma en febrero de 2019. Se emplean datos derivados de PNOA y MDT02 © IGN, CC BY 4.0 scne.es.

| Lugar | Retornos en 600 × 600 m | Puntos estéreo de 2022 | Diferencia vertical mediana absoluta en suelo |
| --- | ---: | ---: | ---: |
| Entrerríos | 317.176 | 2.247.893 | 0,16 m |
| Vegaviana | 1.687.912 | 2.169.054 | 0,19 m |
| Cíjara | 1.472.064 | 1.421.613 | 0,25 m |

Las diferencias indican el ajuste interno frente al LiDAR empleado en la restitución. No miden la precisión independiente de las alturas. Se utilizaron los centros y ángulos del [vuelo ejecutado](https://pnoa.ign.es/pnoa-imagen/productos-disponibles), correspondencias visuales, rectificación sobre plano, disparidad semiglobal en ambos sentidos y ajuste local. En Entrerríos la focal de 79,8 mm y el píxel de 5,2 µm se han supuesto por la referencia f80 de la pasada. El certificado del lote corresponde a otro equipo. El agua, las sombras, la vegetación y las paredes verticales pueden dejar huecos o errores.

En el resto de centros se toman los tres primeros niveles COPC de un entorno de 510 m. Se sirven hasta 34.900 puntos de un recorte central de 404 m. La muestra web excluye el ruido de clase 7. El lector carga solo el bloque requerido al abrir el visor. Cada registro ocupa diez bytes, con tres enteros de 16 bits en centímetros en orden de menor a mayor peso, tres canales RGB y una clase. X apunta al este, Y al norte y Z suma la cota base indicada por destino. El PLY expresa las cotas en metros y conserva la escala original con cualquier exageración vertical del visor.

Para cada huella BTN se resta el MDT02 a los retornos de edificio (clase 6) situados dentro. Se requieren siete observaciones entre 1,8 y 45 m. Se descartan los grupos con percentil 24 inferior a 2,1 m o con más de 8 m entre los percentiles 24 y 89. Se almacenan los dos percentiles en decímetros y el número de retornos. En las cubiertas sencillas sirven para aproximar alero y cumbrera. Una captación aérea por sí sola no determina la distribución de las puertas y ventanas.

El catálogo de los pueblos guarda 18.745 estimaciones. El filtro de geometría admite 18.680 huellas con estimación y los modelos singulares sustituyen tres de ellas. Se aplican 18.677 alturas estimadas en las maquetas finales.

### Personas, arquitectura y memoria

La malla de visitante deriva de [Man Base Character de Grab3D](https://grab3d.com/models/characters/man-base-character/), CC0. Se adaptaron la ropa, los colores y el esqueleto. Caminar y Reposo adaptan las secuencias 407–534 y 16–164 de S0_normal_walk_0 del conjunto [HOLD de RAI Institute y Boston Dynamics](https://github.com/rai-opensource/hold), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El GLB se carga bajo demanda en la visita a pie. El visor ligero interpola las posturas.

Los detalles de las dos plazas se interpretan a partir de las fotos y referencias enlazadas. Para la presa se contrastaron la [fotografía de la CHG](https://www.chguadiana.es/sites/default/files/2018-03/Cijara.jpg), el [anuario del CEDEX](https://ceh.cedex.es/anuarioaforos/fichas/GUADIANA/Embalses/4002.pdf#page=1) y el [perfil publicado por Andalucía Rústica](https://andaluciarustica.com/wp-content/uploads/2016/01/presa-del-embalse-de-cijara-perfil.jpg). La disposición de las piezas y las naves es una interpretación para la visita.

El comparador cubre 850 m de lado por lugar. Combina el MTN50 de primera edición, el vuelo americano B, el interministerial y PNOA de máxima actualidad. Cada relato cita su documento y fecha. El mapa de 1936 de Cíjara es posterior al arranque de las obras. La cronología no traslada las construcciones actuales a los vuelos históricos.

El control de 1.496 vistas y componentes incluye decodificar todas las nubes, comprobar los tres pares de sensores, validar los doce recortes temporales y revisar las secuencias del visitante. El exportador verifica las siete compuertas y los cuerpos de la presa. Las pruebas de navegación se realizaron con el renderizado ligero. Queda medir el rendimiento en GPU física y en móvil.

## Base de terreno y pares de la quinta versión

Los 111 destinos se apoyan en 104 centros distintos. La visita local y la descarga de la maqueta comparten terreno y cartografía. Una referencia de obra sitúa su entorno y a veces representa solo una captación o un punto del trazado. Los perfiles de canales, acequias y desagües se dibujan sobre los ejes disponibles de BTN. Las secciones son ilustrativas. La geometría específica de Cíjara es interpretativa.

### Terreno

* [WCS del IGN](https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCapabilities), cobertura Elevacion4258_2. Se han interpolado los GeoTIFF del MDT02 en una cuadrícula local de paso 2 m. El bloque m2 contiene cotas diferenciales en decímetros, con 257 × 257 muestras o 513 × 513 en los tres pilotos. La cuantificación de almacenamiento no indica precisión altimétrica. Los sectores exteriores se enlazan con el MDT05 o MDT25.
* El perfil se calcula sobre el terreno, con escala vertical ampliada. Las superficies de agua representan la fecha del levantamiento. La quinta versión utilizaba únicamente el modelo del terreno. La sexta añade los retornos descritos arriba.

### Pares de fotogramas

Se han consultado las huellas en la [Fototeca del CNIG](https://wms-fototeca.idee.es/fototeca?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities) mediante GetFeatureInfo para americano_1956_57 y vuelo_pnoa_2022. De los 656 identificadores, 323 pertenecen al vuelo americano y 333 al PNOA. Se incluyen seis recortes digitales de originales de 2022, con fechas e identificadores en dist/territorio.js.

| Lugar | Tomas consecutivas | Puntos comunes | Mediana de la diferencia vertical |
| --- | --- | ---: | ---: |
| Entrerríos | 04647 y 04648 | 954 | 0,10 px |
| Vegaviana | 52686 y 52687 | 2.077 | 0,15 px |
| Cíjara | 54477 y 54478 | 1.219 | 0,11 px |

Se aplicaron RootSIFT, emparejamiento FLANN con umbral de razón 0,73 y estimación robusta de la matriz fundamental. La rectificación es proyectiva en los pueblos y afín en Cíjara. Los recortes finales de 1.540 × 1.540 píxeles conservan 4.250 correspondencias. La mediana se calculó antes del redondeo a décimas de píxel. Estas diferencias verticales miden alineación en imagen. La restitución densa de la sexta versión se procesa aparte. La validación métrica independiente requeriría puntos de control en tierra.

### Reconstrucciones y comprobaciones

Se han interpretado individualmente las fachadas de las iglesias y los ayuntamientos de las dos plazas a partir de documentación y fotos enlazadas en cada ficha. El resto de los alzados sigue siendo aproximado. Las referencias gráficas tienen fecha propia. El personaje animado es una representación artística y no retrata a una persona histórica concreta.

Se comprobaron 1.385 vistas y componentes y se exportaron 111 archivos GLB. Khronos glTF Validator los procesó sin errores ni advertencias. La geometría de descarga y la vista interactiva pueden diferir en detalles de renderizado. Las pruebas manuales en navegador utilizaron la vista ligera. Las cifras de rendimiento más abajo corresponden a versiones anteriores.

## Arquitectura del piloto inicial de diciembre de 2026

La primera versión del piloto utilizaba Three.js sobre WebGL 2 para los 63 pueblos y Cíjara en equipos compatibles. La vía ligera de Canvas se conserva para navegadores sin aceleración, para los vuelos históricos y para el resto de destinos. La carga es local por destino y se limita a una caché de uno o tres entornos. La transición entre paradas sigue siendo discreta. La transmisión continua de 3D Tiles continúa en estudio.

* `modelos/{id}.bin` contiene JSON comprimido con gzip. Los polígonos y ejes usan decímetros locales. Las cotas del MDT están codificadas en diferencias de decímetros. La cuadrícula remuestreada cubre 3,4 km de lado con 257 × 257 cotas en los pilotos y 129 × 129 en las demás localidades, unos 13,3 y 26,6 m entre muestras. Los nombres MDT05 y MDT25 indican el producto de origen.
* El modelo se genera a partir de las huellas y trazados de BTN. Los pilotos añaden geometría interpretada sobre la ortofoto para Begoña, Fátima y el Portillo. Las imágenes de los vuelos antiguos cubren su propia fecha y se presentan en plano. Los recorridos con edificios corresponden al presente.
* La escena acelerada usa materiales con relieve, sombras, arbolado instanciado, detalle de huecos por distancia y resolución adaptativa. El personaje articulado sigue el desplazamiento. Si se acerca a un obstáculo, la cámara reduce su distancia hasta pasar a primera persona al quedar sin espacio.
* `node scripts/modelos.mjs` verifica identificación, geometría y estructura glTF. El GLB conserva coordenadas del origen y atribución en los metadatos. Los ejes son X este, Y arriba y Z sur. Los ficheros no son levantamientos topográficos ni escaneos fotogramétricos.
* Las pruebas funcionales en navegador se han realizado con la vista ligera. Falta medir el renderizado acelerado en GPU física y en dispositivos móviles. El banco siguiente es histórico y no mide la nueva versión.

## Decisión de arquitectura previa al piloto

Mantener la visita ligera en los 63 núcleos y probar **Three.js con 3D Tiles** en un corredor piloto. El objetivo es descender desde la avioneta hasta una calle sin cambiar de visor. La cámara, la posición, el periodo y la ficha histórica deben sobrevivir al cambio de escala. El piloto propuesto empieza en la plaza de Entrerríos, continúa en el entorno de Vegaviana y usa la presa de Cíjara para comprobar pendientes, láminas de agua y visibilidad.

La versión anterior dibujaba la escena en Canvas 2D con proyección 3D en JavaScript. Procesa entornos locales y cambia de lugar por paradas. Las rutas todavía requieren saltos entre escenas. Esta decisión sobre el futuro motor es una recomendación de ingeniería. En el navegador de las pruebas no se pudo obtener un contexto WebGL 2 ni un adaptador WebGPU. Los resultados siguientes corresponden exclusivamente a la vía por CPU.

## Qué se ha medido

Tres pasadas por versión en Chrome remoto con lienzo de 1172 × 592 píxeles CSS. Cada escena comienza con diez fotogramas de calentamiento y registra sesenta intervalos de requestAnimationFrame. En vuelo la cámara recorre un arco a 235 m de altura relativa y 360 m del centro, con la mirada hacia el pueblo. En tierra gira desde una vía cercana al centro a 1,68 m. Se usa la misma secuencia angular y el mismo número de volúmenes en cada comparación.

| Escena | Volúmenes | FPS iniciales, tres pasadas | FPS automáticos, tres pasadas | Medianas de FPS | Dibujo p95 en ms, antes y después |
|---|---:|---|---|---|---|
| Vegaviana en vuelo | 673 | 27,5 / 18,8 / 16,8 | 30,0 / 25,9 / 35,3 | 18,8 → 30,0 | 47,6 → 24,2 |
| Entrerríos en vuelo | 543 | 25,9 / 21,2 / 25,5 | 34,6 / 31,9 / 36,0 | 25,5 → 34,6 | 36,1 → 24,8 |
| Cíjara en vuelo | 30 | 39,1 / 36,4 / 37,9 | 46,8 / 56,3 / 55,4 | 37,9 → 55,4 | 25,7 → 13,6 |
| Vegaviana a pie | 673 | 55,4 / 31,3 / 37,9 | 41,4 / 49,3 / 37,9 | 37,9 → 41,4 | 14,1 → 12,3 |
| Entrerríos a pie | 543 | 43,4 / 35,3 / 36,4 | 40,0 / 37,9 / 40,0 | 36,4 → 40,0 | 10,8 → 9,3 |

Cada cifra de p95 es la mediana de los tres percentiles 95 del tiempo síncrono de dibujo. El tiempo total entre fotogramas incluye otros costes del navegador. La prueba aísla el motor y deja fuera la descarga inicial, los instrumentos, la interacción y las colisiones. El navegador tuvo carga variable. En particular una pasada de Vegaviana quedó por debajo de 30 fps. No hay medición en terminales móviles físicos, Safari o equipos con GPU ni una comparación cronometrada de los motores propuestos. En la visita completa el indicador local permite comprobar la fluidez real al desplazarse, sin enviar mediciones.

### Repetir el ensayo

Desde la raíz, ejecutar `node scripts/check.mjs` y `python3 -m http.server 8000`. Abrir [la prueba](http://localhost:8000/scripts/prueba-3d.html) en primer plano y revisar las tres pasadas con las imágenes del PNOA cargadas. Para comparar con detalle fijo, abrir [la misma prueba con detalle máximo](http://localhost:8000/scripts/prueba-3d.html#alta) y recargar. Los datos se consultan en vivo y pueden cambiar. El punto de referencia inicial era el motor local anterior al ajuste de calidad con el relieve incorporado. El modo de detalle fijo del código actual conserva las otras mejoras y no replica esa versión.

## Qué cambia en el visor

- Regula el muestreo del terreno y la distancia a la que se dibujan las ventanas. Al detenerse se recupera el detalle. El visitante puede elegir **Automática**, **Priorizar fluidez** o **Máximo detalle**.
- El vuelo usa una malla de 49 × 49 vértices en movimiento con los perfiles ligeros a partir de 105 m. En reposo, a baja altura y en detalle máximo usa 97 × 97. La malla procede de curvas de nivel de la BTN donde se dispone de suficientes cotas. En las zonas sin ellas se indica la base plana.
- Las ventanas de medición duran unos 900 ms. El visor reduce un nivel si baja de 29 fps y sube después de dos ventanas consecutivas por encima de 48 fps. La carta del minimapa se conserva al girar y la vegetación se comprueba con un índice de tramos viarios.
- La vista de calle incorpora sombras, juntas de acera, detalles de puertas y cambios de luz sobre las fachadas. Son interpretaciones. Las ortofotos históricas se muestran sin el relieve, las fachadas ni las redes actuales.

## Elección del siguiente motor

| Opción | Qué aporta en este proyecto | Qué comprobar antes de ampliarla |
|---|---|---|
| Three.js + 3DTilesRendererJS | Un mismo espacio para vuelo, paseo, casas singulares y carga por zonas. Materiales físicos, instancias y modelos glTF. | Transformar las coordenadas al origen local, cambiarlo sin saltos, mantener colisiones y compatibilidad gráfica. Primera opción para el piloto. |
| CesiumJS | Gestión geográfica de terreno y grandes conjuntos de teselas con control de memoria y error visual en pantalla. | Compararlo en un corredor completo si prima el vuelo regional. Medir también la experiencia a la altura de una persona. |
| MapLibre GL JS | Relieve y capas del atlas temático. | Útil en el mapa de regadíos. El paseo exige trabajo adicional de cámara, colisiones y detalle arquitectónico. |
| Canvas actual | Acceso inmediato en equipos sin aceleración y continuidad del contenido ya disponible. | Conservarlo como alternativa ligera durante la migración. La proyección por CPU limita las escenas extensas. |

Probar primero WebGL 2 en GPU y habilitar WebGPU de forma progresiva únicamente si inicializa el adaptador y supera las pruebas con los mismos modelos. El navegador de ensayo exponía la API WebGPU pero devolvía un adaptador nulo. Evitar cargar dos motores completos a la vez. Ante un fallo de inicialización o pérdida del contexto, conservar la localización, el rumbo y la fecha para volver al modo ligero.

## Cómo conseguir fidelidad

1. **Territorio.** Preparar teselas de relieve con MDT02 de CNIG donde exista cobertura. Guardar la resolución, referencia vertical y fecha de cada hoja. Comprobar las cotas de los embalses con datos de las confederaciones. Una interpolación sobre agua no determina el nivel histórico. Proyectar el PNOA y las redes según su fecha y distinguir canal, acequia, drenaje y tramo enterrado.
2. **Pueblo actual.** Contrastar las huellas BTN con las partes del edificio de Catastro INSPIRE y las alturas LiDAR. Revisar patios, medianeras y torres con fuentes de campo. Modelar aparte iglesias, escuelas, cooperativas, azudes y esclusas. A distancia, usar geometría simplificada y vegetación por instancias.
3. **Calle histórica.** Enlazar cada elemento con plano, fotografía o testimonio, fecha y grado de certeza. Separar lo construido de lo proyectado. Probar las texturas de cal, teja, granito y madera con iluminación física sobre modelos glTF/GLB. Conservar mallas sencillas para colisiones y texturas comprimidas KTX2. Reservar la fotogrametría para lugares con capturas autorizadas, incluyendo fachadas y laterales.
4. **Distribución.** Empaquetar por zona, escala y periodo en 3D Tiles. Precargar en la dirección del vuelo, cancelar peticiones obsoletas, reutilizar la última tesela completa y liberar los modelos lejanos. Servir desde Vercel la interfaz y desde un espacio exclusivo de Lexikoa las copias autorizadas que necesiten almacenamiento. Esta versión no añade objetos ni modifica permisos en Supabase.

## Criterios propuestos para ampliar el piloto

- Medir en Safari de iPhone, Chrome de Android de gama media y escritorio con gráfica integrada, con y sin caché, tanto al volar como al descender y caminar. Registrar tiempos hasta la primera escena, consumo de memoria, caídas de calidad y pausas durante cinco minutos por recorrido.
- Buscar una mediana de 60 fps en escritorio y de 30 fps en móvil. Comprobar que el percentil 95 del intervalo completo no supere 25 y 50 ms respectivamente. Probar conexión limitada, pérdida de red, giro de pantalla y recuperación del contexto.
- Revisar el mismo plano con referencias históricas y actuales. No extender el piloto si las casas cambian de posición entre niveles, si los embalses presentan pendientes artificiales o si aparecen elementos anacrónicos.

## Documentación técnica

- [Three.js y sus alternativas de renderizado](https://threejs.org/docs/pages/WebGPURenderer.html), [compatibilidad WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API), [instancias](https://threejs.org/docs/pages/InstancedMesh.html), [glTF](https://threejs.org/docs/pages/GLTFLoader.html), [KTX2](https://threejs.org/docs/pages/KTX2Loader.html) y [materiales físicos](https://threejs.org/docs/pages/MeshStandardMaterial.html).
- [Estándar 3D Tiles de OGC](https://www.ogc.org/standards/3DTiles/), [3DTilesRendererJS de NASA-AMMOS](https://github.com/NASA-AMMOS/3DTilesRendererJS), [Cesium3DTileset](https://cesium.com/learn/cesiumjs/ref-doc/Cesium3DTileset.html) y [relieve en MapLibre](https://maplibre.org/maplibre-gl-js/docs/examples/3d-terrain/).
- [Modelos digitales de elevaciones del CNIG](https://centrodedescargas.cnig.es/CentroDescargas/modelos-digitales-elevaciones) y [cartografía de edificios de Catastro INSPIRE](https://www.catastro.hacienda.gob.es/webinspire/).
