// Las escenas de época explican el crecimiento de los dos núcleos. No se asigna
// una fecha de construcción a cada parcela contemporánea.
const cortesPueblo={
 14:[
  ['Antes de 1952','La finca entre dos ríos','El decreto de expropiación de 1952 permite situar las fincas. El relieve procede de datos actuales. El secano y la vegetación son una interpretación.',0],
  ['1956–57','Las primeras hileras','El vuelo americano permite distinguir la ocupación hacia el norte y el este. Se usan las huellas actuales de esas zonas para sugerir las casas. Los dos edificios públicos siguen los proyectos de los cincuenta.',1],
  ['Actual','La plaza de España','La ortofoto y los retornos LiDAR describen la plaza actual. La fachada del consistorio se ha ajustado a una fotografía de 2010.',2]],
 44:[
  ['Antes de 1954','La dehesa de Melladas','El lugar de la futura plaza pertenecía a un paisaje de encinar. Se conserva el relieve actual. Las posiciones de los árboles son aproximadas.',0],
  ['1959','El núcleo de Fernández del Amo','El proyecto separaba carros y peatones. Se recrea una parte de las manzanas con patios a partir del trazado, las fotografías y las huellas actuales. Las alturas y el reparto de casas son orientativos.',1],
  ['Actual','La plaza de Fernández del Amo','La fachada del consistorio, los campanarios y el mural de la iglesia incorporan fotografías de 2022. Los elementos ocultos se interpretan con geometría.',2]]
};
function contextoVisita(i,flight,hash=typeof location==='undefined'?'':location.hash){
 const partes=hash.split('/'),hay=!!cortesPueblo[i];
 const epoca=hay&&partes.includes('finca')?0:hay&&partes.includes('nucleo')?1:2;
 const vehiculo=!flight&&epoca>0&&i<63&&partes.find(v=>['turismo','camioneta','tractor'].includes(v))||'';
 const sufijo=['/finca','/nucleo',''][epoca];
 return {epoca,vehiculo,sufijo,hay}
}
function panelVida(i,flight,contexto){
 const {epoca,vehiculo,hay}=contexto;
 if(!hay)return '';
 const [fecha,titulo,explicacion,k]=cortesPueblo[i][epoca];
 const ruta=(flight?'vuelo/':'visita/')+i;
 const franjas=['Mañana','Mediodía','Tarde'];
 const dest=epoca===0?0:1;
 return `<section class="escenas" aria-label="El pueblo en el tiempo">
 <div class="epocas" role="group" aria-label="Reconstrucciones en 3D"><span>Época</span>${cortesPueblo[i].map(([label],j)=>`<a data-cambio href="#${ruta}${['/finca','/nucleo',''][j]}${vehiculo&&j?'/'+vehiculo:''}" ${j===epoca?'aria-current="true"':''}>${label}</a>`).join('')}</div>
 ${!flight&&epoca?`<div class="jornada"><label for="momento">Vida en la calle</label><select id="momento">${franjas.map((name,j)=>`<option value="${j}">${name}</option>`).join('')}<option value="3">Sin habitantes</option></select><button id="pausaVida" aria-pressed="false">Pausar</button></div>`:''}
 <details class="criterio"><summary>${epoca<2?'Recreación · ':''}${titulo}</summary>
 <p>${explicacion}</p><p>${epoca===0?'Se han retirado caminos urbanos, fotografías, redes modernas y construcciones. La visita permite observar el lugar de la futura plaza.':epoca===1?'Se representan el espacio central y varios grupos de viviendas. El terreno y los caminos de tierra son interpretativos. La ausencia de una casa en la maqueta no permite fecharla.':'Las tomas se proyectan sobre partes visibles de la fachada. Las fotografías originales y sus licencias se consultan en la ficha del pueblo.'}</p>
 ${i===44?'<p>La forma de las copas se inspira en la dehesa, con encinas, alcornoques y olivos. Las alturas medidas provienen de la malla actual. Las especies, la forma de las ramas y el matorral son interpretaciones.</p>':''}
 ${epoca&& !flight?'<p>La gente, las pausas de trabajo y los vehículos son recreaciones. Los recorridos siguen caminos del modelo. Los personajes son anónimos y sus horarios ilustrativos.</p>':''}
 <p>${href(fasesLugar[i][dest].url,fasesLugar[i][dest].fuente)} · ${btn('cronica/'+(i===14?18:19),'Leer el capítulo','book','bare')} ${btn('pueblo/'+i,'Documentación','pic','bare')}</p>
 </details></section>`
}
const actividades=[
 ['Camino del trabajo','Pasar por la plaza','Regreso del campo'],
 ['Recados de la mañana','Vuelta a casa','Paseo por la plaza'],
 ['Apertura del comercio','Descanso','Cerrar la tienda'],
 ['Hacia la parcela','Regreso para comer','Encuentro al atardecer']
];
// Movimiento en metros a lo largo de los tramos revisados, con paradas y giro en los extremos.
function habitantes(i,hora,tiempo,blocked){
 if(!paseos[i]||hora===3)return [];
 const grupo=[];
 const tintes=[[3.4,.74,.34],[.54,.79,1.32],[2.65,1.68,1.36],[1.14,.91,.32]];
 for(let id=0;id<8;id++){
  const k=id<4?0:id-3;
  const r=trazarPaseo(i,k),perfil=id%4;
  const escala=[.98,.93,1.018,.91][perfil];
  const marcha=[1.28,1.05,1.17,1.36][(id+hora)%4];
  const min=r.largo*(.03+.046*perfil),max=r.largo*(.97-.031*perfil);
  const duracion=(max-min)/marcha,espera=[7,18,11][hora]+perfil,mitad=duracion+espera;
  const reloj=(tiempo+mitad*([.24,1.36,1.81,.77][perfil]+hora*.71))%(2*mitad);
  const ida=reloj<mitad,t=reloj%mitad,signo=ida?1:-1;
  const s=ida?min+Math.min(t,duracion)*marcha:max-Math.min(t,duracion)*marcha;
  const p=r.pose(s),borde=[.92,-.98,1.77,-1.78][perfil];
  const x=p.x+Math.cos(p.yaw)*borde,y=p.y+Math.sin(p.yaw)*borde;
  const libre=!blocked(x,y)&&!blocked(x-.17,y)&&!blocked(x+.17,y);
  const girar=clamp((t-mitad+.95)/.95,0,1);
  const stride=clamp(Math.min(t,duracion-t)*4,0,1);
  grupo.push({id,x:libre?x:p.x,y:libre?y:p.y,yaw:p.yaw+(ida?0:Math.PI)+Math.PI*girar*girar*(3-2*girar),
   stride,tiempo,escala,tinte:tintes[perfil],sinSombrero:id%3!==0,ciclo:1.26,
   phase:signo*s*2*Math.PI/(1.26*escala),actividad:actividades[perfil][hora]})
 }
 return grupo
}
function visibles(gente,vista,blocked,limite){
 const {x,y,yaw}=vista;
 return gente.map(a=>({...a,d:Math.hypot(a.x-x,a.y-y)})).filter(a=>{
  const dx=a.x-x,dy=a.y-y;
  if(a.d>65||a.d<1.6||dx*Math.sin(yaw)-dy*Math.cos(yaw)<.45*a.d)return false;
  for(let d=.6;d<a.d-.2;d+=.65)if(blocked(x+dx*d/a.d,y+dy*d/a.d))return false;
  return true
 }).sort((a,b)=>a.d-b.d).slice(0,limite).reverse()
}

// Delimitación visual del vuelo americano de Entrerríos y de los bloques del proyecto
// de Vegaviana. Se conserva el espacio central, sin trasladar la expansión periférica.
const contornos={
 14:[[[-260,-70],[-257,-140],[-213,-213],[-145,-264],[-60,-295],[25,-279],[70,-243],[14,-116],[-70,-136],[-109,-65]],
 [[6,-144],[78,-254],[176,-190],[235,-78],[99,26],[69,-3],[143,-95],[92,-135],[43,-80]],
 [[-108,-123],[-5,-79],[34,-25],[-118,-57]]],
 44:[[[-310,-119],[-251,-222],[-25,-115],[-79,-8]],[[-278,-75],[-89,10],[-127,91],[-170,75],[-213,151],[-255,132],[-209,38],[-299,-12]],
 [[-69,-108],[-5,-173],[70,-143],[23,-27]],[[91,-108],[143,-85],[40,146],[-12,120]],
 [[-75,0],[-46,-68],[45,-35],[-9,86],[-66,75]],[[4,120],[-45,210],[-98,197],[-65,98]],
 [[143,-81],[278,-10],[231,119],[96,56]]]
};
function escenaEpoca(base,epoca){
 const i=base.id,zonas=contornos[i];
 const dentro=(x,y)=>zonas.some(poly=>inShape(poly,x,y));
 const polys=epoca?base.polys.filter(b=>{
  const [x,y]=centerOf(b.p);
  return dentro(x,y)&&!b.kind.includes('ins_ind')
 }).map(b=>({...b,h:i===44&&Math.round(centerOf(b.p)[1]/16)%3===0?6.2:3.38})):[];
 const roads=[];
 if(epoca){
  for(const p of base.roads){
   let linea=[];
   const guardar=()=>{if(linea.length>1)roads.push(Object.assign(linea,{kind:'camino',title:''}));linea=[]};
   for(const q of p){
    if(dentro(...q)||Math.hypot(...q)<85)linea.push(q);
    else guardar()
   }
   guardar()
  }
  roads.push(Object.assign(paseos[i][0][1].slice(),{kind:'senda',title:''}))
 }
 const bosque=(base.malla?.trees||[]).filter((t,k)=>i===44?k%3===0:k%9===0).map(t=>({...t,h:t.h*(epoca?.73:.9)}));
 let seed=i*874;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<(i===14?115:440);j++){
  const x=rnd()*1180-590,y=rnd()*1180-590;
  if(Math.max(Math.abs(x),Math.abs(y))<220&&epoca||Math.hypot(x,y)<15)continue;
  bosque.push({x,y,h:3+rnd()*4,n:j%6,r:3,tree:true})
 }
 return {...base,epoca,historica:true,polys,roads,bosque,groundModel:null,land:[],water:[],malla:null,detail:null,laminas:null}
}
function tierraDeLabor(src){
 const c=document.createElement('canvas');c.width=c.height=2048;
 const g=c.getContext('2d');let seed=src.id;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 g.fillStyle=src.id===14?'#bfac70':'#a8a163';g.fillRect(0,0,2048,2048);
 g.save();g.translate(1024,1024);g.rotate(src.id===14?-.6:.43);
 for(let x=-1600;x<1600;x+=95)for(let y=-1600;y<1600;y+=68){
  g.fillStyle=['#a4773742','#5e661b36','#99865535','#c2ad8841'][Math.floor(rnd()*4)];
  g.fillRect(x,y,95,68)
 }
 g.restore();
 for(let j=0;j<60000;j++){
  g.fillStyle=j%2?'#53311c13':'#fff3c918';
  g.fillRect(rnd()*2048,rnd()*2048,1+rnd()*6,1+rnd()*4)
 }
 return c
}

// Se intenta salir en una vía con espacio para arrancar y sin invadir una fachada.
function aparcar(src,x,y,blocked,yaw=null){
 const apto=p=>cabeCoche(p,blocked)&&cabeCoche({...p,x:p.x+4*Math.sin(p.yaw),y:p.y-4*Math.cos(p.yaw)},blocked);
 if(yaw!=null&&apto({x,y,yaw}))return {x,y,yaw};
 const opciones=[];
 for(const p of src.roads){
  if(/ferro|senda|escalera|peaton/.test(p.kind))continue;
  for(let j=1;j<p.length;j++){
   const [u,v]=p[j-1],a=p[j][0]-u,b=p[j][1]-v,l=Math.hypot(a,b);
   if(l<1)continue;
   const f=clamp(((x-u)*a+(y-v)*b)/(l*l),0,1);
   const cx=u+a*f,cy=v+b*f;
   opciones.push({x:cx,y:cy,yaw:Math.atan2(a,-b)+(f>.5?Math.PI:0),d:Math.hypot(x-cx,y-cy)})
  }
 }
 for(const p of opciones.sort((a,b)=>a.d-b.d)){
  if(apto(p))return p;
  p.yaw+=Math.PI;if(apto(p))return p
 }
 for(let r=0;r<=60;r+=3)for(let k=0;k<16;k++){
  const a=k*Math.PI/8,p={x:x+r*Math.sin(a),y:y-r*Math.cos(a),yaw:a};
  if(apto(p))return p
 }
 return null
}
