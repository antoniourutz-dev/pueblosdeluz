# Pueblos de Luz

Atlas histórico independiente de los pueblos de colonización de Extremadura. Sigue las obras del Plan Badajoz y otros programas de regadío en Badajoz y Cáceres a través de la historia de sus habitantes, los documentos y el territorio.

## Visita 3D

El atlas incluye 63 pueblos y 118 fichas de obras. De estas, 48 cuentan con un punto de referencia en el visor. Las 13 rutas del agua reúnen 101 paradas. Cada lugar se puede recorrer a pie o en avioneta dentro de su entorno local. Los trayectos entre paradas se realizan mediante el selector de ruta.

Consulta [la decisión técnica y las mediciones del visor](TECNOLOGIA-3D.md) para conocer los límites de la reconstrucción y repetir las pruebas de rendimiento.

## Desarrollo

Web estática en castellano, sin proceso de compilación ni dependencias de ejecución. Desde la raíz del repositorio se puede ejecutar `python3 -m http.server 8000 --directory dist`. Abrir http://localhost:8000 y ejecutar `node scripts/check.mjs` para comprobar los datos y las vistas.

Para el despliegue en Vercel, importar el repositorio con la raíz por defecto y el ajuste Other. El directorio de salida es `dist`. El mapa y el comparador solicitan cartografía directamente al IGN. La vista actual de edificios prioriza la Base Topográfica Nacional del IGN y emplea OpenStreetMap mediante OpenFreeMap si falla la cobertura. Los servicios externos requieren conexión y su cobertura varía por zona y fecha.

## Fondos y criterios

* Las fichas de localidades y obras distinguen la provincia actual, la zona histórica y, cuando se conoce, la fecha y el estado de cada intervención. El inventario sigue abierto. La red de regadío actual incluye ampliaciones posteriores a la ley de 1952.
* Las maquetas de interpretación se mantienen separadas de los edificios de cartografía contemporánea. Los dibujos editoriales son recreaciones contemporáneas. Las fuentes y créditos de fotografías, cartografía y documentos figuran en el archivo y en cada ficha. Cada recurso conserva sus propias condiciones de uso.
* Los materiales públicos de mayor tamaño se podrán servir desde el espacio específico de Pueblos de Luz en Supabase (proyecto Lexikoa). La configuración y el formato están en `dist/materiales.js`. Los documentos privados de trabajo, archivos familiares sin autorización y claves de servicio quedan fuera de la web y de Git. La versión inicial puede utilizarse sin crear recursos en Supabase.
