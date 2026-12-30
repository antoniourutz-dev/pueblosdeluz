# Pueblos de Luz

Atlas histórico independiente de los pueblos de colonización de Extremadura. Sigue las obras del Plan Badajoz y otros programas de regadío en Badajoz y Cáceres a través de la historia de sus habitantes, los documentos y el territorio.

## Visita 3D

El atlas incluye 63 pueblos y 118 fichas de obras. De estas, 48 cuentan con un punto de referencia en el visor. Las 13 rutas del agua reúnen 101 paradas. Cada lugar se puede recorrer a pie o en avioneta dentro de su entorno local. Los trayectos entre paradas se realizan mediante el selector de ruta.

La visita arranca en tercera persona. Los dos botones de cámara conservan la posición al cambiar de perspectiva. Los recorridos a pie y los vuelos sobre el presente de [Entrerríos](dist/index.html#visita/14), [Vegaviana](dist/index.html#visita/44) y [Cíjara](dist/index.html#vuelo/63) cuentan con geometría específica y una ortofoto local del PNOA de 425 m de lado. El comparador histórico oculta los edificios y las obras actuales.

Hay 111 entornos descargables, uno para cada pueblo y 48 para las referencias geográficas de las obras. Algunos comparten coordenadas. El terreno del entorno puede estar disponible aunque falte la reconstrucción individual de una obra. El botón **Descargar 3D · GLB** genera en el navegador una maqueta a escala en metros con terreno, edificación y trazados, sin ortofotografía ni personaje. Los 30.553 volúmenes cartográficos de los pueblos pueden incluir varias partes del mismo inmueble. Las fachadas, cubiertas, alturas y árboles son aproximaciones. El visor distingue los lugares de referencia del inventario de obras de los modelos propios.

La fototeca contiene 165 fichas, 103 con imagen en el visor. Las imágenes de referencia contemporáneas de las dos plazas se presentan aparte, con autor y licencia. La ficha de cada lugar distingue documentos locales y referencias a una zona o serie. Los 187 relatos reúnen 119 historias de pueblos, dos de Cíjara, diez sobre las dos plazas y 56 sobre la gestión y la construcción de 49 obras. El catálogo permanece abierto.

## Fotogrametría, fachadas e historia del agua

* En la ficha de cada lugar, **Relieve y vuelos** permite desplazar un perfil sobre el modelo del terreno derivado de LiDAR. El archivo relaciona 656 fotogramas distintos con sus lugares, con 949 coincidencias por solape. Los identificadores sirven para localizar cada toma en la Fototeca del CNIG.
* En Entrerríos, Vegaviana y Cíjara, **LiDAR y fotogrametría** añade dos fotogramas rectificados del PNOA de 2022. Elige Comparar, Alternar o Anaglifo. Al tocar un detalle se señala el punto emparejado más cercano. La profundidad fotográfica es relativa. Las cotas del perfil proceden del MDT02.
* En los dos pueblos, **Ayuntamiento** dirige la cámara a la fachada documentada. La iglesia y el ayuntamiento tienen geometría propia. En tercera persona se han revisado el paso, los hombros y la ropa del visitante. El personaje es una creación artística.
* En **Vivir del agua** se pueden buscar palabras, filtrar por tipo de obra y abrir la fuente de cada relato. Las fechas distinguen el proyecto original y sus modificaciones posteriores.

Consulta [la decisión técnica y las mediciones del visor](TECNOLOGIA-3D.md) para conocer los límites de la reconstrucción y repetir las pruebas de rendimiento.

## Desarrollo

Web estática en castellano, sin proceso de compilación. Three.js 0.180.0 y su exportador están incluidos en `dist/vendor/three` con licencia MIT. Desde la raíz del repositorio se puede ejecutar `python3 -m http.server 8000 --directory dist`. Abrir http://localhost:8000 y ejecutar `node scripts/check.mjs` para comprobar los datos y las vistas.

Para generar y comprobar las 111 maquetas desde una terminal con Node.js 22, ejecutar `mkdir -p glb && node scripts/modelos.mjs glb`. Si se omite el directorio, el programa comprueba cada archivo en memoria. Los modelos en lote solo son productos de trabajo, la distribución usa paquetes comprimidos por destino. Las escenas de los tres pilotos también se comprueban con su detalle de fachadas.

Para el despliegue en Vercel, importar el repositorio con la raíz por defecto y el ajuste Other. El directorio de salida es `dist`. El mapa y el comparador solicitan cartografía directamente al IGN. La vista actual de edificios prioriza la Base Topográfica Nacional del IGN y emplea OpenStreetMap mediante OpenFreeMap si falla la cobertura. Los servicios externos requieren conexión y su cobertura varía por zona y fecha.

## Fondos y criterios

* Las fichas de localidades y obras distinguen la provincia actual, la zona histórica y, cuando se conoce, la fecha y el estado de cada intervención. El inventario sigue abierto. La red de regadío actual incluye ampliaciones posteriores a la ley de 1952.
* Las maquetas de interpretación se mantienen separadas de los edificios de cartografía contemporánea. Los dibujos editoriales son recreaciones contemporáneas. Las fuentes y créditos de fotografías, cartografía y documentos figuran en el archivo y en cada ficha. Cada recurso conserva sus propias condiciones de uso.
* Los materiales públicos de mayor tamaño se podrán servir desde el espacio específico de Pueblos de Luz en Supabase (proyecto Lexikoa). La configuración y el formato están en `dist/materiales.js`. Los documentos privados de trabajo, archivos familiares sin autorización y claves de servicio quedan fuera de la web y de Git. La versión inicial puede utilizarse sin crear recursos en Supabase.

* Derivados de BTN, MDT02, MDT05, MDT25 y PNOA © Instituto Geográfico Nacional de España, CC BY 4.0, [scne.es](https://www.ign.es/web/ign/portal/politica-datos). La malla ha sido interpolada, cuantificada y ajustada localmente a la presa.
* Las reproducciones del [Ministerio de Agricultura](https://www.mapa.gob.es/es/ministerio/publicaciones-archivo-biblioteca/mediateca/colonizacion) y la [Confederación Hidrográfica del Guadiana](https://www.chguadiana.es/comunicacion/fototeca) conservan la procedencia de la pieza. En `dist/fondos.js` se registran fechas, archivo, fuentes y enlaces de consulta. Los originales cuyo acceso es exclusivamente externo se consultan en sus respectivos portales.
