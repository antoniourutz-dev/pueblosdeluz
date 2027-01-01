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
 return {paso:0,lado:0,turn:0,subida:0,rumbo:0,vuelo:0,postura:0,rotor:0,tiempo:0,camara:4.2,angulo:0,radio:0,ox:0,oy:0,mirada:0,elevar:0,azimut:0,alzar:0,espera:0,zoom:1,distancia:1}
}
// El eje de la cámara es independiente de la dirección del vehículo.
// Las transiciones se miden en segundos, incluso en la vista ligera.
function mirar(m,dx,dy,cabina=false){
 m.azimut=cabina?clamp(m.azimut+dx,-1.98,1.98):giroCorto(m.azimut+dx);
 m.alzar=clamp(m.alzar+dy,-.34,.66);
 m.espera=2.15
}
function alinear(m){m.azimut=m.alzar=0;m.zoom=1;m.espera=0}
function actualizarVista(m,dt,arrastre,avanza,reducido){
 if(!arrastre&&avanza){
  m.espera=Math.max(0,m.espera-dt);
  if(!m.espera)m.azimut=m.alzar=0
 }
 const t=reducido?0:m.espera?.046:.33;
 const corregir=(v,d)=>!t||Math.abs(d)<.001?v+d:v+d*(-Math.expm1(-dt/t));
 m.mirada=giroCorto(corregir(m.mirada,giroCorto(m.azimut-m.mirada)));
 m.elevar=corregir(m.elevar,m.alzar-m.elevar);
 m.distancia=corregir(m.distancia,m.zoom-m.distancia);
 return Math.abs(giroCorto(m.azimut-m.mirada))+Math.abs(m.alzar-m.elevar)+Math.abs(m.distancia-m.zoom)>.0001
}
function orbitaLocal(cam,m,vel=33){
 // Entrar por la tangente para que la nariz de la avioneta siga la trayectoria.
 const d=clamp(vel*vel/(9.81*Math.tan(.55)),105,355);
 const signo=cam.x*Math.cos(cam.yaw)+cam.y*Math.sin(cam.yaw)>0?-1:1;
 m.radio=d;m.sentido=-signo;
 m.ox=cam.x+signo*d*Math.cos(cam.yaw);m.oy=cam.y+signo*d*Math.sin(cam.yaw);
 return Math.atan2(cam.x-m.ox,cam.y-m.oy)
}
function girarEnCirculo(cam,m,dt,vel,subir){
 m.vuelo=suavizar(m.vuelo,vel,dt,.52);
 const angulo=-m.sentido*m.vuelo*dt/m.radio;
 const a=cam.yaw+angulo/2;
 const avance=m.vuelo*dt*(Math.abs(angulo)<1e-6?1:Math.sin(angulo/2)/(angulo/2));
 const x=cam.x+avance*Math.sin(a),y=cam.y-avance*Math.cos(a);
 if(Math.max(Math.abs(x),Math.abs(y))>882)return false;
 cam.x=x;cam.y=y;cam.yaw+=angulo;
 const bank=-m.sentido*Math.atan2(m.vuelo*m.vuelo,9.81*m.radio);
 cam.bank=suavizar(cam.bank,clamp(bank,-.79,.79),dt,.26);
 m.subida=suavizar(m.subida,subir*13,dt,.25);
 cam.z=clamp(cam.z+m.subida*dt,36,560);
 cam.climb=suavizar(cam.climb,Math.atan2(m.subida,Math.max(m.vuelo,25))*.81,dt,.21);
 return true
}
function actualizarPaso(m,cam,dt,frente,lado,girar,velocidad,blocked,libre=false){
 const norma=Math.max(1,Math.hypot(frente,lado));
 const previo=cam.yaw;
 m.turn=suavizar(m.turn,girar*1.67,dt,.085);
 cam.yaw+=dt*m.turn;
 m.paso=suavizar(m.paso,frente*velocidad*(frente<0&&!libre?.69:1)/norma,dt,frente?.125:.072);
 m.lado=suavizar(m.lado,lado*velocidad*(libre?1:.82)/norma,dt,lado?.115:.075);
 const a=(cam.yaw+previo)/2+(libre?m.mirada:0);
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
 if(libre){
  // La persona encara el movimiento real incluso al volver hacia la cámara.
  const rumbo=marcha>.07?Math.atan2(cam.x-x,y-cam.y):cam.yaw+m.rumbo;
  const dif=giroCorto(rumbo-cam.yaw-m.rumbo);
  m.rumbo=giroCorto(m.rumbo+clamp(dif*(-Math.expm1(-dt/.067)),-dt*11,dt*11))
 }else m.rumbo=0;
 m.postura=suavizar(m.postura,Math.min(1,marcha/.75),dt,.078);
 return {dist,signo:!libre&&m.paso<-.05?-1:1,ritmo:marcha,detenido:dist<.00005&&Math.hypot(dx,dy)>.0005}
}
function actualizarVuelo(m,cam,dt,vel,giro,altura,volar){
 // El viraje coordinado depende de la velocidad y el alabeo. La visita permite detenerse en el aire.
 m.vuelo=volar?suavizar(m.vuelo,vel,dt,.54):0;
 const a=cam.yaw;
 cam.bank=suavizar(cam.bank,giro*(volar?.67:.41),dt,giro?.14:.30);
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
 const ciclo=clamp(.53+v*.56,.76,1.69);
 m.ciclo=suavizar(m.ciclo??ciclo,ciclo,dt,.13);
 return (phase+signo*(dist/m.ciclo)*Math.PI*2)%(Math.PI*2)
}
function camaraAerea(cam,m,dt,altura,reducido){
 // El avión ocupa su posición en el mundo. La cámara persigue el rumbo desde atrás.
 const retraso=giroCorto(cam.yaw-(m.vista??cam.yaw));
 const eje=m.vista=cam.yaw-(reducido?0:clamp(retraso*Math.exp(-dt/.22),-.145,.145));
 const yaw=eje+m.mirada;
 const inclinacion=clamp(cam.tilt+m.elevar-(reducido?0:cam.climb*.46),.045,1.26);
 const d=(23+Math.min(4,m.vuelo*.075))*m.distancia,a=inclinacion+.128;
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
 const cotaCoche=(l,c)=>altura(p.x+u*l+v*c,p.y-v*l+u*c);
 const pitch=clamp(Math.atan2(cotaCoche(1.24,0)-cotaCoche(-1.24,0),2.48),-.24,.24);
 const roll=clamp(Math.atan2(cotaCoche(0,.82)-cotaCoche(0,-.82),1.64),-.16,.16);
 const auto={tipo,x:p.x,y:p.y,yaw:p.yaw,pitch:pitch+(m.cabeceo||0),roll:roll+(m.balanceo||0),volante:m.volante,giro:m.rueda};
 const eje=m.vista=interior?p.yaw:p.yaw-clamp(giroCorto(p.yaw-(m.vista??p.yaw))*Math.exp(-dt/.17),-.25,.25);
 const yaw=eje+(interior?clamp(m.mirada,-1.98,1.98):m.mirada);
 const sx=Math.sin(yaw),sy=Math.cos(yaw);
 let d=0;
 const distancia=(tipo==='tractor'?7.95:7.55)*m.distancia+Math.min(1.45,Math.abs(m.coche||0)*.103);
 for(let k=1.6;k<distancia+.16;k+=.16){
  const x=p.x-sx*k,y=p.y+sy*k;
  if(blocked(x,y)||blocked(x+sy*.19,y+sx*.19)||blocked(x-sy*.19,y-sx*.19))break;
  d=Math.min(k,distancia)
 }
 d=m.retro=Math.min(d,suavizar(m.retro??d,d,dt,.26));
 if(interior||d<3.15){
  const lado=tipo==='tractor'?0:-.3;
  return {...p,yaw,x:p.x+lado*v,y:p.y+lado*u,z:tipo==='tractor'?1.99:tipo==='camioneta'?1.54:1.32,tilt:clamp(.105-pitch+m.elevar,-.36,.74)}
 }
 const t=clamp(.233+m.elevar,-.07,.91);
 const x=p.x-sx*d,y=p.y+sy*d,base=altura(x,y);
 const z=Math.max(.82,h-base+1.04+d*Math.tan(t+.072));
 return {...p,x,y,yaw,z,tilt:Math.atan2(z+base-h-1.04,d)-.072,auto}
}
