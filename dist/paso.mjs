import {Vector3,Quaternion} from './vendor/three/three.module.min.js';

// Un ciclo empieza con el contacto del talón izquierdo. El eje +Z de la malla mira adelante.
// Durante el apoyo, la velocidad de la suela cancela la del centro de la figura.
const ciclo=t=>t-Math.floor(t);
const curva=(a,b,t)=>{
 const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return x*x*(3-2*x)
};
const v=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const giro=(x,y,z,a)=>new Quaternion().setFromAxisAngle(v(x,y,z),a);
const apunta=(eje,dir)=>new Quaternion().setFromUnitVectors(eje.clone().normalize(),dir.normalize());
const tau=2*Math.PI;
export function apoyo(f,longitud,altura){
 const t=ciclo(f),fin=.566,u=Math.max(0,(t-fin)/(1-fin));
 // Llegada con el talón, planta entera, despegue de la punta y recuperación.
 const flexion=-.205*(1-curva(.005,.115,t))+.79*curva(.36,.594,t)
  -.995*curva(.63,.927,t);
 const pivote=flexion<0?-.098:.187;
 const oscilacion=curva(0,1,u);
 const avance=(.226-t+oscilacion)*longitud;
 const z=avance+pivote*(1-Math.cos(flexion))+altura*Math.sin(flexion);
 const y=altura*Math.cos(flexion)+pivote*Math.sin(flexion)+.09*Math.sin(Math.PI*u)**2;
 return {z,y,flexion}
}
export function ajustarMarcha(model){
 const pelvis=model.getObjectByName('Hips');
 const piernas=['Left','Right'].map((lado,k)=>{
  const hueso=n=>model.getObjectByName(lado+n);
  const muslo=hueso('UpLeg'),pierna=hueso('Leg'),pie=hueso('Foot');
  const alto=pelvis.position.y+muslo.position.y+pierna.position.y+pie.position.y-.005;
  return {muslo,pierna,pie,alto,k,signo:k?-1:1,brazo:hueso('Arm'),codo:hueso('ForeArm'),
   l:pierna.position.length(),r:pie.position.length()}
 });
 return a=>{
  const w=Math.min(1,Math.max(0,a.stride)),t=ciclo(a.phase/tau),longitud=a.ciclo||1.35;
  // Se conservan las rotaciones de la columna y el balanceo capturados. Los apoyos se
  // resuelven con las longitudes del visitante para evitar deslizamientos y saltos.
  let altura=.98-.032*w+.018*w*Math.cos(2*tau*(t-.25));
  pelvis.position.x=-.006+.026*Math.sin(t*tau)*w;
  pelvis.position.z=-.014;
  for(const p of piernas){
   const f=ciclo(t+p.k*.5),h=apoyo(f,longitud,p.alto);
   const raiz=p.muslo.position.clone().applyQuaternion(pelvis.quaternion);
   const dest=v(p.signo*(.114-.023*w)-.006,p.alto+(h.y-p.alto)*w,(h.z*w-.037*(1-w)));
   const delta=dest.clone().sub(raiz);
   const ext=p.l+p.r-.003;
   altura=Math.min(altura,delta.y+Math.sqrt(Math.max(0,ext*ext-(delta.x-pelvis.position.x)**2-(delta.z-pelvis.position.z)**2)));
   p.raiz=raiz;p.dest=dest;p.flexion=h.flexion*w;
   // El brazo contrario acompaña el avance, sin abrir el codo hacia fuera.
   const swing=Math.cos(f*tau)*w*Math.min(1,longitud/1.36);
   const brazo=apunta(p.codo.position,v(p.signo*.145,-1,-swing*.32-.095));
   const antebrazo=apunta(p.codo.children[0].position,v(-p.signo*.025,-1,-swing*.44+.28+.12*w));
   const tronco=p.brazo.parent;
   let q=new Quaternion();
   for(let b=tronco;b&&b.isBone;b=b.parent)q.premultiply(b.quaternion);
   p.brazo.quaternion.copy(q.invert().multiply(brazo));
   p.codo.quaternion.copy(brazo.clone().invert().multiply(antebrazo))
  }
  pelvis.position.y=altura;
  for(const p of piernas){
   const eje=p.dest.sub(p.raiz).sub(pelvis.position),d=eje.length();
   eje.normalize();
   const h=(p.l*p.l-p.r*p.r+d*d)/(2*d);
   const dir=v(p.signo*.065,0,1);
   dir.addScaledVector(eje,-dir.dot(eje)).normalize();
   const superior=eje.clone().multiplyScalar(h).addScaledVector(dir,Math.sqrt(Math.max(0,p.l*p.l-h*h)));
   const inferior=eje.multiplyScalar(d).sub(superior);
   const q1=apunta(p.pierna.position,superior),q2=apunta(p.pie.position,inferior);
   p.muslo.quaternion.copy(pelvis.quaternion).invert().multiply(q1);
   p.pierna.quaternion.copy(q1.invert().multiply(q2));
   p.pie.quaternion.copy(q2.invert().multiply(giro(0,1,0,-.035*p.signo)).multiply(giro(1,0,0,p.flexion)))
  }
 }
}
