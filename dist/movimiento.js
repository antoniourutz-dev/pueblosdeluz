// Coordenadas en metros. Las constantes de respuesta se expresan en segundos.
const ritmoVisita={pie:1,aire:1};
const modosMarcha=[['Paseo',1.05],['Andar',1.48],['Paso vivo',2.08]];
const modosVuelo=[['Observar',20],['Crucero',33],['Rápido',49]];
const suavizar=(a,b,dt,t)=>a+(b-a)*(-Math.expm1(-dt/t));
const giroCorto=a=>Math.atan2(Math.sin(a),Math.cos(a));
function mandoCircular(dx,dy){
 const radio=Math.hypot(dx,dy);
 if(radio<.11)return [0,0];
 const k=Math.pow(Math.min(1,(radio-.11)/.89),1.25)/radio;
 return [dx*k,dy*k]
}
function nuevaInercia(){
 return {paso:0,lado:0,turn:0,subida:0,rumbo:0,vuelo:0,postura:0,rotor:0,tiempo:0,camara:4.2,angulo:0,radio:0,ox:0,oy:0}
}
function orbitaLocal(cam,m){
 // Al pasar cerca del centro, desplazar el centro de giro manteniendo posición y tangente.
 const r=Math.hypot(cam.x,cam.y);
 if(r>=105&&r<=815){
  m.ox=m.oy=0;m.radio=r
 }else{
  m.radio=180;
  const signo=cam.x*Math.cos(cam.yaw)+cam.y*Math.sin(cam.yaw)>0?-1:1;
  m.ox=cam.x+signo*m.radio*Math.cos(cam.yaw);m.oy=cam.y+signo*m.radio*Math.sin(cam.yaw);
  if(Math.max(Math.abs(m.ox),Math.abs(m.oy))>700){
   m.ox=cam.x*(1-180/r);m.oy=cam.y*(1-180/r)
  }
 }
 const a=Math.atan2(cam.x-m.ox,cam.y-m.oy);
 m.sentido=Math.cos(a+cam.yaw-Math.PI/2)>=0?1:-1;
 return a
}
function actualizarPaso(m,cam,dt,frente,lado,girar,velocidad,blocked){
 const norma=Math.max(1,Math.hypot(frente,lado));
 const previo=cam.yaw;
 m.turn=suavizar(m.turn,girar*1.67,dt,.085);
 cam.yaw+=dt*m.turn;
 m.paso=suavizar(m.paso,frente*velocidad*(frente<0?.69:1)/norma,dt,frente?.125:.072);
 m.lado=suavizar(m.lado,lado*velocidad*.82/norma,dt,lado?.115:.075);
 const a=(cam.yaw+previo)/2;
 const dx=dt*(m.paso*Math.sin(a)+m.lado*Math.cos(a)),dy=dt*(-m.paso*Math.cos(a)+m.lado*Math.sin(a));
 // Pasos cortos y deslizamiento tangencial incluso fuera de los dos pilotos.
 const x=cam.x,y=cam.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.085));
 for(let k=0;k<n;k++){
  const u=cam.x+dx/n,v=cam.y+dy/n;
  if(dx&&Math.abs(u)<882&&!blocked(u,cam.y))cam.x=u;
  if(dy&&Math.abs(v)<882&&!blocked(cam.x,v))cam.y=v
 }
 const dist=Math.hypot(cam.x-x,cam.y-y);
 const marcha=dist/Math.max(.001,dt);
 const desvio=Math.atan2(m.lado,Math.abs(m.paso)+.01)*(m.paso<-.05?-1:1);
 m.rumbo=suavizar(m.rumbo,marcha>.1?desvio:0,dt,.115);
 m.postura=suavizar(m.postura,Math.min(1,marcha/1.03+Math.abs(m.turn)*.26),dt,.075);
 return {dist,signo:m.paso<-.05?-1:1,ritmo:marcha,detenido:dist<.00005&&Math.hypot(dx,dy)>.0005}
}
function actualizarVuelo(m,cam,dt,vel,giro,altura,volar){
 // El viraje coordinado depende de la velocidad y el alabeo. La visita permite detenerse en el aire.
 m.vuelo=volar?suavizar(m.vuelo,vel,dt,.54):0;
 const a=cam.yaw;
 cam.bank=suavizar(cam.bank,volar?giro*.67:0,dt,.22);
 m.turn=suavizar(m.turn,volar?9.81*Math.tan(cam.bank)/Math.max(14,m.vuelo):giro*.92,dt,.095);
 cam.yaw+=m.turn*dt;
 m.subida=suavizar(m.subida,altura*(volar?Math.min(14,vel*.36):18),dt,.25);
 cam.z=clamp(cam.z+m.subida*dt,36,560);
 if(cam.z===36&&m.subida<0||cam.z===560&&m.subida>0)m.subida=0;
 cam.climb=suavizar(cam.climb,Math.atan2(m.subida,Math.max(25,m.vuelo))*.81,dt,.18);
 const x=cam.x+dt*m.vuelo*Math.sin((a+cam.yaw)/2),y=cam.y-dt*m.vuelo*Math.cos((a+cam.yaw)/2);
 if(Math.max(Math.abs(x),Math.abs(y))>882){m.vuelo=m.turn=0;return false}
 cam.x=x;cam.y=y;return true
}
function mandosVisita(flight){
 const modos=flight?modosVuelo:modosMarcha;
 return `<div class="ritmos"><div class="velocidades" role="group" aria-label="Ritmo de la visita">${modos.map(([n,v],j)=>`<button data-ritmo="${j}" aria-pressed="${ritmoVisita[flight?'aire':'pie']===j}">${n}</button>`).join('')}</div>
 ${flight?'<button id="sinAvion" aria-pressed="false">Ocultar avioneta</button>':'<button id="perspectiva" title="Cambiar la posición de la cámara">Ver de lado</button>'}</div>`
}
function activarMando(el,actualizar){
 let id=null,fecha=0,espera;
 const thumb=el.querySelector('i');
 function aplicar(x,y){
  const [a,b]=mandoCircular(x,y);
  thumb.style.transform='translate('+a*88+'%,'+b*88+'%)';
  actualizar(a,-b)
 }
 function posicion(e){
  const r=el.getBoundingClientRect();
  aplicar((e.clientX-r.left-r.width/2)/(.39*r.width),(e.clientY-r.top-r.height/2)/(.39*r.height))
 }
 function soltar(){
  clearTimeout(espera);id=null;el.classList.remove('dirigiendo');aplicar(0,0)
 }
 el.onpointerdown=e=>{
  if(id!==null||e.button!==0)return;
  clearTimeout(espera);e.preventDefault();id=e.pointerId;fecha=performance.now();el.setPointerCapture(id);el.classList.add('dirigiendo');posicion(e)
 };
 el.onpointermove=e=>{if(e.pointerId===id)posicion(e)};
 el.onpointerup=e=>{
  if(e.pointerId!==id)return;
  id=null;espera=setTimeout(soltar,Math.max(0,145-(performance.now()-fecha)))
 };
 el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===id)soltar()};
 for(const a of el.querySelectorAll('button'))a.onclick=e=>{
  if(e.detail||id!==null)return;
  clearTimeout(espera);
  const k=a.dataset.key;aplicar(+(k==='ArrowRight')-(k==='ArrowLeft'),+(k==='ArrowDown')-(k==='ArrowUp'));
  espera=setTimeout(soltar,190)
 };
 return soltar
}
