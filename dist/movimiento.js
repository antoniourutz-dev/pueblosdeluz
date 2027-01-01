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

// El paso se mide en metros recorridos. Al girar quieto no se reproduce una zancada completa.
function fasePaso(m,phase,dist,dt,signo=1){
 const v=dist/Math.max(.001,dt);
 const ciclo=clamp(.65+v*.49,.78,1.51);
 m.ciclo=suavizar(m.ciclo??ciclo,ciclo,dt,.13);
 return (phase+signo*(dist/m.ciclo+Math.abs(m.turn)*dt*.21)*Math.PI*2)%(Math.PI*2)
}
function camaraAerea(cam,m,dt,altura,reducido){
 // El avión ocupa su posición en el mundo. La cámara persigue el rumbo desde atrás.
 const retraso=giroCorto(cam.yaw-(m.vista??cam.yaw));
 const yaw=m.vista=cam.yaw-(reducido?0:clamp(retraso*Math.exp(-dt/.22),-.145,.145));
 const inclinacion=clamp(cam.tilt-(reducido?0:cam.climb*.39),.11,1.32);
 const d=25+Math.min(4,m.vuelo*.065),a=inclinacion+.158;
 const x=cam.x-d*Math.sin(yaw)*Math.cos(a),y=cam.y+d*Math.cos(yaw)*Math.cos(a);
 // Amortiguar las oscilaciones del MDT. Mantener separación al remontar una ladera.
 const fondo=altura(cam.x,cam.y);
 m.horizonte=Math.max(fondo-6,suavizar(m.horizonte??fondo,fondo,dt,1.05));
 const h=m.horizonte+cam.z;
 return {...cam,x,y,yaw,tilt:inclinacion,z:h+d*Math.sin(a)-altura(x,y),nave:{x:cam.x,y:cam.y,yaw:cam.yaw,h}}
}
const perfilesCoche={tractor:[1.35,3.15,5.1],turismo:[3.8,7.8,13.8],camioneta:[3,6.1,10]};
function cabeCoche(p,blocked){
 const u=Math.sin(p.yaw),v=Math.cos(p.yaw);
 if(Math.max(Math.abs(p.x),Math.abs(p.y))>879)return false;
 for(let a=-4;a<=4;a++)for(let b=-2;b<=2;b++){
  const x=p.x+a*.53*u+b*.49*v,y=p.y-a*.53*v+b*.49*u;
  if(blocked(x,y))return false
 }
 return true
}
function conducir(p,m,dt,gas,giro,freno,velocidad,blocked){
 const inicial=m.coche||0;
 const objetivo=freno?0:gas*(gas<0?3.2:velocidad);
 const acel=freno?9:inicial*gas<0?6.6:!gas?2.45:gas<0?2.1:3.2;
 m.coche=inicial+clamp(objetivo-inicial,-dt*acel,dt*acel);
 const tope=.58/(1+Math.pow(Math.abs(m.coche)/8,2));
 m.volante=suavizar(m.volante||0,giro*tope,dt,giro?.153:.099);
 const ds=(inicial+m.coche)*dt/2,n=Math.max(1,Math.ceil(Math.abs(ds)/.095)),d=ds/n;
 const delta=d*Math.tan(m.volante)/(m.batalla||2.48);
 m.choque=false;
 for(let j=0;j<n;j++){
  const a=p.yaw+delta/2;
  const paso={x:p.x+d*Math.sin(a)+delta*1.24*Math.cos(a),y:p.y-d*Math.cos(a)+delta*1.24*Math.sin(a),yaw:p.yaw+delta};
  if(!cabeCoche(paso,blocked)){m.choque=true;m.coche=0;break}
  Object.assign(p,paso);m.rueda=((m.rueda||0)+d/.35)%(2*Math.PI)
 }
 m.balanceo=suavizar(m.balanceo||0,clamp(m.coche**2*Math.tan(m.volante)*.004,-.055,.055),dt,.21);
 m.cabeceo=suavizar(m.cabeceo||0,clamp((m.coche-inicial)/Math.max(.001,dt)*.004,-.038,.017),dt,.16)
}
function seguirCoche(p,m,tipo,blocked,altura,dt,interior){
 const u=Math.sin(p.yaw),v=Math.cos(p.yaw),h=altura(p.x,p.y);
 const z=(l,c)=>altura(p.x+u*l+v*c,p.y-v*l+u*c);
 const pitch=clamp(Math.atan2(z(1.24,0)-z(-1.24,0),2.48),-.24,.24);
 const roll=clamp(Math.atan2(z(0,.82)-z(0,-.82),1.64),-.16,.16);
 const auto={tipo,x:p.x,y:p.y,yaw:p.yaw,pitch:pitch+(m.cabeceo||0),roll:roll+(m.balanceo||0),volante:m.volante,giro:m.rueda};
 const yaw=m.vista=interior?p.yaw:p.yaw-clamp(giroCorto(p.yaw-(m.vista??p.yaw))*Math.exp(-dt/.17),-.25,.25);
 const sx=Math.sin(yaw),sy=Math.cos(yaw);
 let d=0;
 for(let k=2.2;k<8.5;k+=.2){
  if(blocked(p.x-sx*k,p.y+sy*k))break;
  d=k
 }
 d=m.retro=Math.min(d,suavizar(m.retro??d,d,dt,.26));
 if(interior||d<3.5)return {...p,x:p.x-.3*v,y:p.y-.3*u,z:tipo==='tractor'?1.99:tipo==='camioneta'?1.54:1.32,tilt:clamp(.105-pitch,-.09,.34)};
 const x=p.x-sx*d,y=p.y+sy*d;
 return {...p,x,y,yaw,z:Math.max(1.85,h-altura(x,y)+1.4+d*.218),tilt:.224,auto}
}
