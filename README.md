# Pueblos de Luz

Atlas histórico independiente de los pueblos de colonización de Extremadura. Sigue las obras del Plan Badajoz y otros programas de regadío en Badajoz y Cáceres a través de la historia de sus habitantes, los documentos y el territorio.

## Desarrollo

Web estática en castellano, sin proceso de compilación ni dependencias de ejecución. Desde la raíz del repositorio se puede ejecutar `python3 -m http.server 8000 --directory dist`. Abrir http://localhost:8000 y ejecutar `node scripts/check.mjs` para comprobar los datos y las vistas.

Para el despliegue en Vercel, importar el repositorio con la raíz por defecto y el ajuste Other. El directorio de salida es `dist`. El mapa y el comparador solicitan cartografía directamente al IGN. La vista actual de edificios consulta datos públicos de OpenStreetMap mediante OpenFreeMap. Los servicios externos requieren conexión y su cobertura varía por zona y fecha.

## Fondos y criterios

* Las fichas de localidades y obras distinguen la provincia actual, la zona histórica y, cuando se conoce, la fecha y el estado de cada intervención. El inventario sigue abierto. La red de regadío actual incluye ampliaciones posteriores a la ley de 1952.
* Las maquetas de interpretación se mantienen separadas de los edificios de cartografía contemporánea. Los dibujos editoriales son recreaciones contemporáneas. Las fuentes y créditos de fotografías, cartografía y documentos figuran en el archivo y en cada ficha. Cada recurso conserva sus propias condiciones de uso.
* Los materiales públicos de mayor tamaño se podrán servir desde el espacio específico de Pueblos de Luz en Supabase (proyecto Lexikoa). La configuración y el formato están en `dist/materiales.js`. Los documentos privados de trabajo, archivos familiares sin autorización y claves de servicio quedan fuera de la web y de Git. La versión inicial puede utilizarse sin crear recursos en Supabase.
