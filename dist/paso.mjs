import {huellas} from './huellas.mjs';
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
// Las tres capturas comparten contacto izquierdo en fase cero. Mezclar la misma
// fase evita el salto de pie al cambiar de marcha en mitad de una zancada.
export function leerPaso(fase,largo,out=new Float32Array(29)){
 const i=largo<1.34?0:1;
 const m=Math.min(1,Math.max(0,i?(largo-1.34)/.34:(largo-1.08)/.26));
 const x=ciclo(fase)*48,j=Math.floor(x)%48,k=(j+1)%48,t=x-Math.floor(x);
 const a=huellas[i][j],b=huellas[i][k],c=huellas[i+1][j],d=huellas[i+1][k];
 for(let q=0;q<29;q++)out[q]=((a[q]+(b[q]-a[q])*t)*(1-m)+(c[q]+(d[q]-c[q])*t)*m)*.0001;
 return out
}
export function apoyo(f,longitud,altura,muestra=leerPaso(f,longitud),i=7){
 const t=ciclo(f),plantado=curva(.052,.126,t)*(1-curva(.355,.57,t));
 const flexion=muestra[i+2]*(1-plantado);
 const pivote=flexion<0?-.086:.158;
 const libre=Math.max(0,muestra[i+3]-.016)*(1-plantado);
 const y=altura*Math.cos(flexion)+pivote*Math.sin(flexion)+libre;
 // Se fija en el mundo únicamente durante el apoyo. La fase aérea sigue el talón real.
 const z=(muestra[i+1]*(1-plantado)+(.237-t)*plantado)*longitud;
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
 const leer=new Float32Array(29);
 const torso=model.getObjectByName('Spine');
 return a=>{
  const w=Math.min(1,Math.max(0,a.stride)),t=ciclo(a.phase/tau),longitud=a.ciclo||1.35;
  const r=leerPaso(t,longitud,leer);
  const cadera=giro(0,1,0,r[3]).multiply(giro(0,0,1,r[4]));
  pelvis.quaternion.slerp(cadera,w);
  torso.quaternion.multiply(giro(0,1,0,(r[5]-r[3])*.32*w));
  let altura=.983-.024*w+r[1]*w;
  pelvis.position.x=-.006+r[0]*w;
  pelvis.position.z=-.014+r[2]*w;
  for(const p of piernas){
   const f=ciclo(t+p.k*.5),i=7+p.k*11,h=apoyo(f,longitud,p.alto,r,i);
   const raiz=p.muslo.position.clone().applyQuaternion(pelvis.quaternion);
   const ancho=p.signo*.114*(1-w)+(r[i]+p.signo*.017)*w;
   const dest=v(ancho-.006,p.alto+(h.y-p.alto)*w,(h.z*w-.037*(1-w)));
   const delta=dest.clone().sub(raiz);
   const ext=p.l+p.r-.002;
   altura=Math.min(altura,delta.y+Math.sqrt(Math.max(0,ext*ext-(delta.x-pelvis.position.x)**2-(delta.z-pelvis.position.z)**2)));
   p.raiz=raiz;p.dest=dest;p.flexion=h.flexion*w;
   p.rodilla=r[i+4]-r[i];
   // Las direcciones del húmero y del antebrazo proceden de la misma toma.
   const dirBrazo=v(p.signo*.15,-1,-.078).lerp(v(r[i+5]*.73,r[i+6],r[i+7]),w);
   const dirCodo=v(-p.signo*.06,-1,.21).lerp(v(r[i+8]*.8,r[i+9],r[i+10]),w);
   const brazo=apunta(p.codo.position,dirBrazo);
   const antebrazo=apunta(p.codo.children[0].position,dirCodo);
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
   const dir=v(p.signo*.044+p.rodilla*.74*w,0,1);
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
