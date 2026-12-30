# Pueblos de Luz · Realismo y fluidez

## Actualización del 30 de diciembre de 2026

Los 111 destinos se apoyan en 104 centros distintos. La visita local y la descarga de la maqueta comparten terreno y cartografía. Una referencia de obra sitúa su entorno y a veces representa solo una captación o un punto del trazado. Los perfiles de canales, acequias y desagües se dibujan sobre los ejes disponibles de BTN. Las secciones son ilustrativas. La geometría específica de Cíjara es interpretativa.

### Terreno

* [WCS del IGN](https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCapabilities), cobertura Elevacion4258_2. Se han interpolado los GeoTIFF del MDT02 en una cuadrícula local de paso 2 m. El bloque m2 contiene cotas diferenciales en decímetros, con 257 × 257 muestras o 513 × 513 en los tres pilotos. La cuantificación de almacenamiento no indica precisión altimétrica. Los sectores exteriores se enlazan con el MDT05 o MDT25.
* El perfil se calcula sobre el terreno, con escala vertical ampliada. Las superficies de agua representan la fecha del levantamiento. El conjunto no incorpora retornos láser LAS o LAZ, ni permite obtener alturas de cornisas por diferencia con los tejados.

### Pares de fotogramas

Se han consultado las huellas en la [Fototeca del CNIG](https://wms-fototeca.idee.es/fototeca?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities) mediante GetFeatureInfo para americano_1956_57 y vuelo_pnoa_2022. De los 656 identificadores, 323 pertenecen al vuelo americano y 333 al PNOA. Se incluyen seis recortes digitales de originales de 2022, con fechas e identificadores en dist/territorio.js.

| Lugar | Tomas consecutivas | Puntos comunes | Mediana de la diferencia vertical |
| --- | --- | ---: | ---: |
| Entrerríos | 04647 y 04648 | 954 | 0,10 px |
| Vegaviana | 52686 y 52687 | 2.077 | 0,15 px |
| Cíjara | 54477 y 54478 | 1.219 | 0,11 px |

Se aplicaron RootSIFT, emparejamiento FLANN con umbral de razón 0,73 y estimación robusta de la matriz fundamental. La rectificación es proyectiva en los pueblos y afín en Cíjara. Los recortes finales de 1.540 × 1.540 píxeles conservan 4.250 correspondencias. La mediana se calculó antes del redondeo a décimas de píxel. Estas diferencias verticales miden alineación en imagen. Para obtener alturas métricas y mallas densas harían falta una restitución calibrada y controles independientes en tierra.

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
