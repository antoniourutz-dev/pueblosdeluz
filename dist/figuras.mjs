import {ajustarMarcha} from './paso.mjs';
import {vehiculo} from './garaje.mjs';
import * as T from './vendor/three/three.module.min.js';
import {GLTFLoader} from './vendor/three/GLTFLoader.js';

// Una misma geometría para GPU y rasterización local. Eje X hacia estribor, Y arriba y -Z hacia el morro.
export function avion(){
 const marfil=0xfff1cf,coral=0xba462c,verde=0x164047,azul=0x315e69,banda=0xe0a44c,goma=0x312c29;
 const group=new T.Group(),pos=[],cols=[],tri=[];
 function pieza(g,color,x=0,y=0,z=0,rot=null){
  if(rot)g.applyQuaternion(rot);
  g.translate(x,y,z);
  const c=new T.Color(color),v=g.attributes.position.array,k=pos.length/3;
  for(let i=0;i<v.length;i+=3){pos.push(v[i],v[i+1],v[i+2]);cols.push(c.r,c.g,c.b)}
  if(g.index)for(const j of g.index.array)tri.push(k+j);
  else for(let j=0;j<v.length/3;j++)tri.push(k+j)
  g.dispose()
 }
 function cara(points,color){
  const c=new T.Color(color),k=pos.length/3;
  for(const p of points){pos.push(...p);cols.push(c.r,c.g,c.b)}
  for(let j=2;j<points.length;j++)tri.push(k,k+j-1,k+j)
 }
 function barra(a,b,r,color){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());
  pieza(new T.CylinderGeometry(r,r,dir.length(),7),color,...u.lerp(v,.5).toArray(),q)
 }
 const secciones=[[-3.16,.018,.019,-.05],[-3.1,.135,.13,-.05],[-2.85,.218,.2,-.05],[-2.8,.426,.39,-.05],[-2.53,.506,.46,-.05],[-1.42,.596,.54,0],[-.83,.651,.746,.055],[.31,.653,.76,.06],[1.02,.58,.68,.045],[1.54,.456,.485,.057],[3.77,.122,.162,.137],[4.12,.044,.068,.138]];
 const seccion=([z,w,h,y],k)=>[w*Math.cos(k*Math.PI/12),y+h*Math.sin(k*Math.PI/12),z];
 for(let i=1;i<secciones.length;i++)for(let j=0;j<24;j++){
  const a=secciones[i-1],b=secciones[i],cristal=i>=6&&i<=9&&j>0&&j<11;
  const tono=i<3?verde:i===3||j===0||j===11?coral:cristal?j===2||j===9?azul:verde:j===23||j===12?banda:marfil;
  cara([seccion(a,j),seccion(a,j+1),seccion(b,j+1),seccion(b,j)],tono)
 }
 for(const lado of [-1,1]){
  // Borde de ataque curvo, diedro, franja de identificación y bisagra del alerón.
  const perfiles=[[0,1.58,.78,-.34],[.71,1.58,.785,-.34],[3.42,1.57,.899,-.34],[4.33,1.41,.94,-.35],[4.46,1.39,.948,-.35],[4.58,1.37,.952,-.35],[5.16,1.25,.982,-.36],[5.37,1.15,.995,-.36],[5.5,.87,1.01,-.36],[5.54,.52,1.012,-.36]];
  const perfil=([x,chord,y,z])=>[[0,0],[.04,.061],[.26,.099],[.73,.048],[.745,.042],[1,.009],[1,-.016],[.3,-.036],[.036,-.034]].map(([r,v])=>[x*lado,y+v*chord,z+(r-.5)*chord]);
  for(let j=1;j<perfiles.length;j++){
   const a=perfil(perfiles[j-1]),b=perfil(perfiles[j]);
   a.forEach((v,k)=>{
    const l=(k+1)%a.length;
    const c=j>6?coral:j===4?verde:j===5?banda:k===3&&j>1?0x8c9283:k===4&&j>2?0xe6dbbd:marfil;
    cara([v,b[k],b[l],a[l]],c)
   })
  }
  cara(perfil(perfiles.at(-1)),coral);
  pieza(new T.SphereGeometry(.068,8,6),lado<0?0xfd382c:0x50c18b,lado*5.53,1.015,-.4);
  barra([lado*.49,-.28,-.38],[lado*3.06,.87,-.56],.038,marfil);
  barra([lado*.38,-.27,.13],[lado*1.03,-.94,.37],.058,verde);
  barra([lado*.49,.14,1.66],[lado*.36,.6,1.14],.031,marfil);
  barra([lado*.38,.59,1.14],[0,.72,1.14],.022,marfil);
  barra([lado*.64,.22,.33],[lado*.42,.63,.33],.035,marfil);
  const cola=(x,z1,z2,h)=>[[0,.165,z1],[0,.165,z2],[x*lado,h,z2-.12],[x*lado,h,z1+.41]];
  cara(cola(1.91,2.52,3.98,.24),coral);
  cara(cola(1.58,2.52,3.98,.265),marfil);
  barreCola(lado);
  function barreCola(lado){
   barra([0,.164,2.55],[lado*1.91,.236,2.93],.044,marfil);
   barra([0,.194,3.56],[lado*1.78,.26,3.48],.012,verde)
  }
  const perfilTim=[[2.09,.22],[3.17,1.56],[3.87,1.59],[4.01,.18]];
  cara(perfilTim.map(([z,y])=>[lado*.049,y,z]),coral);
  cara([[2.33,.33],[2.99,1.13],[3.9,.59],[3.94,.32]].map(([z,y])=>[lado*.055,y,z]),marfil);
  barra([lado*.051,1.55,3.63],[lado*.058,.25,3.78],.012,verde)
 }
 barra([0,.2,4.01],[0,1.59,3.87],.048,coral);
 barra([0,-.38,-2.16],[0,-.99,-2.37],.048,verde);
 for(const [x,z,r] of [[-1.03,.37,.229],[1.03,.37,.229],[0,-2.37,.18]]){
  const rot=new T.Quaternion().setFromEuler(new T.Euler(0,0,Math.PI/2));
  pieza(new T.CylinderGeometry(r,r,.156,16),goma,x,-1.15+r,z,rot);
  pieza(new T.CylinderGeometry(r*.57,r*.57,.166,12),marfil,x,-1.15+r,z,rot)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 geo.setIndex(tri);geo.computeVertexNormals();
 const fuselaje=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48,metalness:.1}));
 fuselaje.name='Avioneta';group.add(fuselaje);
 const helice=new T.Mesh(new T.SphereGeometry(1,10,8).scale(.073,.989,.034),new T.MeshStandardMaterial({color:verde}));
 helice.name='Hélice';helice.position.set(0,-.05,-2.97);group.add(helice);
 group.animar=a=>{helice.rotation.z=a||0};
 return group
}

// Los últimos 18 anillos de 56 vértices del modelo local forman el sombrero.
// Se varía el vestuario sin alterar el tono de piel.
export function vestirVecino(obj,a){
 obj.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const g=o.geometry,{position,color}=g.attributes;
  if(a.sinSombrero)g.setDrawRange(0,g.index.count-17*56*6);
  for(let k=0;k<position.count;k++){
   const h=position.getY(k);
   if(h>.956&&h<1.53&&color.getX(k)<color.getY(k)){
    color.setXYZ(k,Math.min(1,color.getX(k)*a.tinte[0]),Math.min(1,color.getY(k)*a.tinte[1]),Math.min(1,color.getZ(k)*a.tinte[2]))
   }
  }
  color.needsUpdate=true;o.castShadow=false
 })
}
export async function viajero(){
 const gltf=await new GLTFLoader().loadAsync(new URL('./actor/caminante.glb',import.meta.url).href);
 const model=gltf.scene,mixer=new T.AnimationMixer(model);
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
 const animar=ajustarMarcha(model);
 const walk=mixer.clipAction(gltf.animations.find(c=>c.name==='Caminar')).play();
 const idle=mixer.clipAction(gltf.animations.find(c=>c.name==='Reposo')).play();
 model.updatePose=(a,floor)=>{
  const t=a.phase/(2*Math.PI)+73/127;
  walk.time=(t-Math.floor(t))*walk.getClip().duration;
  walk.weight=a.stride;idle.weight=1-a.stride;idle.time=(a.tiempo||0)%idle.getClip().duration;
  mixer.update(0);animar(a);model.position.set(a.x,floor+.003,a.y);
  model.rotation.set(0,Math.PI-a.yaw,a.lean||0,'YXZ')
 };
 model.liberar=()=>{mixer.stopAllAction();mixer.uncacheRoot(model)};
 return model
}

// Se sienta la misma malla del paseo. Las manos se orientan al aro y la cabeza
// anticipa el giro. Esta postura es cinemática, independiente de la marcha grabada.
export function sentarEnTractor(tractor,persona){
 if(!persona?.updatePose||tractor.conducir)return;
 const reserva=tractor.getObjectByName('Conductor provisional');
 if(reserva)reserva.visible=false;
 const v=(...p)=>new T.Vector3(...p);
 const orientar=(eje,dir)=>new T.Quaternion().setFromUnitVectors(eje.clone().normalize(),dir.normalize());
 const articulacion=k=>persona.getObjectByName(k);
 const pelvis=articulacion('Hips');
 pelvis.position.set(0,1.304,-.966);
 pelvis.quaternion.identity();persona.rotation.set(0,Math.PI,0);persona.position.set(0,0,0);
 articulacion('Spine02').rotation.x=.174;
 const cuello=articulacion('neck'),manos=[];
 for(const [lado,s] of [['Left',1],['Right',-1]]){
  const hueso=k=>articulacion(lado+k),muslo=hueso('UpLeg'),rodilla=hueso('Leg'),pie=hueso('Foot');
  const q=orientar(rodilla.position,v(.44*s,-.22,.91)),r=orientar(pie.position,v(.18*s,-.92,.31));
  muslo.quaternion.copy(q);rodilla.quaternion.copy(q).invert().multiply(r);
  pie.quaternion.copy(r).invert();
  const brazo=hueso('Arm'),codo=hueso('ForeArm'),mano=hueso('Hand');
  // Cinemática inversa de dos segmentos. El aro inclinado está en el espacio del tractor.
  persona.updateMatrixWorld(true);
  const origen=brazo.getWorldPosition(v()).applyMatrix4(persona.matrixWorld.clone().invert());
  const superior=codo.position.length(),inferior=mano.position.length();
  const inv=brazo.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(persona.quaternion);
  manos.push(volante=>{
   const a=.12+s*volante*.86,y=.23*Math.sin(a);
   // La muñeca queda detrás del aro. El centro de la palma completa el agarre.
   const dir=v(s*(.23*Math.cos(a)+.012),1.513+y*Math.cos(.91)+.029,-.522+y*Math.sin(.91)-.074).sub(origen);
   const d=Math.min(dir.length(),superior+inferior-.001);
   dir.normalize();
   const c=(superior**2+d*d-inferior**2)/(2*d);
   const flex=v(s*.57,-1,0);
   flex.addScaledVector(dir,-flex.dot(dir)).setLength(Math.sqrt(Math.max(0,superior**2-c*c)));
   const q=orientar(codo.position,dir.clone().multiplyScalar(c).add(flex));
   const r=orientar(mano.position,dir.clone().multiplyScalar(d-c).sub(flex));
   brazo.quaternion.copy(inv).multiply(q);
   codo.quaternion.copy(q).invert().multiply(r);
   mano.rotation.y=-s*.18
  })
 }
 tractor.add(persona);persona.visible=true;
 tractor.conducir=volante=>{
  cuello.rotation.set(-.12,-volante*.52,0);
  for(const colocar of manos)colocar(volante)
 };
 tractor.conducir(0)
}

// Proyección con profundidad por píxel para dispositivos sin WebGL 2.
// El búfer abarca sólo la figura. Posiciones, normales y colores se reutilizan.
const lut=new Uint8ClampedArray(1025);
for(let i=0;i<lut.length;i++)lut[i]=255*Math.pow(i/1024,1/2.2);
function raster(g,screen,zbuf,pix,w,h,sinSombrero){
 const index=g.index.array;
 const total=index.length-(sinSombrero?17*56*6:0);
 for(let j=0;j<total;j+=3){
  const a=index[j]*6,b=index[j+1]*6,c=index[j+2]*6;
  const x=screen[a],y=screen[a+1],x1=screen[b],y1=screen[b+1],x2=screen[c],y2=screen[c+1];
  const bx=x1-x,by=y1-y,cx=x2-x,cy=y2-y,det=bx*cy-cx*by;
  if(Math.abs(det)<.013)continue;
  const l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),r=Math.min(w-1,Math.floor(Math.max(x,x1,x2)));
  const top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bot=Math.min(h-1,Math.floor(Math.max(y,y1,y2)));
  if(l>r||top>bot)continue;
  const du=cy/det,dv=-by/det,fu=-cx/det,fv=bx/det;
  for(let row=top;row<=bot;row++){
   let u=(l-x)*du+(row-y)*fu,v=(l-x)*dv+(row-y)*fv;
   for(let q=row*w+l,end=row*w+r;q<=end;q++,u+=du,v+=dv){
    if(u<-.001||v<-.001||u+v>1.001)continue;
    const t=1-u-v,z=t*screen[a+2]+u*screen[b+2]+v*screen[c+2];
    if(z>=zbuf[q])continue;
    zbuf[q]=z;
    const k=q*4;
    for(let d=0;d<3;d++)pix[k+d]=t*screen[a+3+d]+u*screen[b+3+d]+v*screen[c+3+d];
    pix[k+3]=255
   }
  }
 }
}
function vertices(mesh){
 const g=mesh.geometry,{position,normal,color,skinWeight,skinIndex}=g.attributes;
 const s=new Float32Array(position.count*6);
 const p=position.array,n=normal.array,js=skinIndex?.array,ws=skinWeight?.array;
 const col=new Float32Array(p.length),m=new Float32Array(16);
 for(let i=0;i<position.count;i++){
  const c=mesh.material.color;
  col[3*i]=color?color.getX(i):c.r;col[3*i+1]=color?color.getY(i):c.g;col[3*i+2]=color?color.getZ(i):c.b
 }
 const factor=ws instanceof Uint8Array?1/255:1;
 return (ox,oy,focus,base,tilt,yaw,zbuf,pix,w,h,tinte,sinSombrero)=>{
  const st=Math.sin(tilt),ct=Math.cos(tilt),cs=Math.cos(yaw),sn=Math.sin(yaw);
  const lx=-.55*cs-.33*sn,lz=-.55*sn+.33*cs;
  if(js)mesh.skeleton.update();else m.set(mesh.matrixWorld.elements);
  const bones=mesh.skeleton?.boneMatrices;
  for(let i=0,k=0;i<p.length;i+=3,k+=6){
   if(js){
    m.fill(0);const first=i/3*4;
    for(let j=first;j<first+4;j++){
     if(ws[j]===0)continue;
     const a=js[j]*16,weight=ws[j]*factor;
     for(let q=0;q<15;q++)m[q]+=bones[a+q]*weight
    }
   }
   const x=p[i],y=p[i+1],z=p[i+2];
   const dx=m[0]*x+m[4]*y+m[8]*z+m[12],dy=m[1]*x+m[5]*y+m[9]*z+m[13],dz=m[2]*x+m[6]*y+m[10]*z+m[14];
   const depth=base[2]-dz*ct-dy*st;
   s[k]=ox+(base[0]+dx)*focus/depth;s[k+1]=oy+(base[1]-dy*ct+dz*st)*focus/depth;s[k+2]=depth;
   const a=n[i],b=n[i+1],c=n[i+2];
   const nx=m[0]*a+m[4]*b+m[8]*c,ny=m[1]*a+m[5]*b+m[9]*c,nz=m[2]*a+m[6]*b+m[10]*c;
   let light=nx*lx+ny*.77+nz*lz;
   if(!js&&nz<0)light=-light;
   const lum=(js?.61:.72)+.87*Math.max(0,light)+.12*ny;
   const camisa=tinte&&y>.956&&y<1.53&&col[i]<col[i+1];
   for(let j=0;j<3;j++)s[k+3+j]=lut[Math.max(0,Math.min(1024,Math.round(col[i+j]*lum*(camisa?tinte[j]:1)*1024)))]
  }
  raster(g,s,zbuf,pix,w,h,sinSombrero)
 }
}
export async function figuraLigera(flight,tipo=''){
 const model=flight?avion():tipo?vehiculo(tipo):await viajero(),draw=[];
 if(tipo==='tractor'){
  try{sentarEnTractor(model,await viajero())}catch{/* Se mantiene la figura de reserva. */}
 }
 model.traverseVisible(o=>{if(o.isMesh)draw.push(vertices(o))});
 const tile=document.createElement('canvas'),out=tile.getContext('2d',{willReadFrequently:true});
 const memorias=[];let zbuf,image;
 return (ctx,W,H,cam,base,f)=>{
  const a=tipo?cam.auto:cam.avatar,tilt=flight&&!cam.nave?0:cam.tilt,level=cam.quality??2;
  const w=(flight||tipo?[304,480,720]:[124,168,278])[level],h=Math.round(w*(flight?.77:tipo?.81:2));
  if(!image||w!==tile.width){
   tile.width=w;tile.height=h;
   [image,zbuf]=memorias[level]??=[out.createImageData(w,h),new Float32Array(w*h)]
  }
  zbuf.fill(Infinity);image.data.fill(0);
  let foco,ox=w*.5,oy=h*.5,dx,dy,scale;
  if(tipo||flight&&cam.nave){
   if(tipo)model.actualizar({...a,x:0,y:0,yaw:a.yaw-cam.yaw});
   else{
    model.animar(cam.rotor);model.rotation.set(cam.climb,cam.yaw-cam.nave.yaw,-cam.bank,'YXZ')
   }
   const centro=base[2];
   if(centro<.8)return;
   foco=centro*w/(tipo?6.3:12.9);scale=f/foco;
   const x=base[0]/centro,y=(base[1]-(tipo?.84:0))/centro;
   ox-=x*foco;oy-=y*foco;dx=W*.5+x*f;dy=H*.5+y*f
  }else if(flight){
   model.animar(cam.rotor);model.rotation.set(.68*cam.tilt+cam.climb,0,-cam.bank,'XYZ');
   base=[0,0,22];foco=w*1.65;scale=Math.min(W*.55,H*.88)/foco;dx=W*.5;dy=H*.662
  }else{
   model.updatePose({...a,x:0,y:0,yaw:a.yaw-cam.yaw},0);
   const centro=base[2]-.92*Math.sin(tilt);
   if(centro<.5)return;
   foco=centro*w*.68;scale=f/foco;
   const x=base[0]/centro,y=(base[1]-.92*Math.cos(tilt))/centro;
   ox-=x*foco;oy-=y*foco;dx=W*.5+x*f;dy=H*.5+y*f
  }
  model.scale.setScalar(a?.escala||1);model.updateMatrixWorld(true);
  for(const paint of draw)paint(ox,oy,foco,base,tilt,cam.yaw,zbuf,image.data,w,h,a?.tinte,a?.sinSombrero);
  out.putImageData(image,0,0);
  ctx.drawImage(tile,dx-w*scale*.5,dy-h*scale*.5,w*scale,h*scale)
 }
}
