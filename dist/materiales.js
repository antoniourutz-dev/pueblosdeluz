// Solo copias de difusión con autorización expresa. Los originales permanecen privados.
// Cada entrada declara { pueblo: índice, titulo: texto, credito: texto, ruta: 'coleccion/fichero.ext' }.
const materiales=[];
const baseMaterial='https://awdajwrzxceqazmaorxc.supabase.co/storage/v1/object/public/pueblosdeluz-publico/';
function archivosExtra(i){
 const list=materiales.filter(m=>(i==null||i===m.pueblo)&&m.ruta.split('/').every(n=>/^[\w-][\w.-]*$/.test(n)));
 if(!list.length)return '';
 return sect('Colección digital',list.map(m=>`<p>${href(baseMaterial+m.ruta,m.titulo)}<small>${esc(m.credito)}</small></p>`).join(''))
}
