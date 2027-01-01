import * as T from './vendor/three/three.module.min.js';
import {construir,dispose,nivelesSuelo} from './ciudad.mjs';

// Materiales procedurales a escala local, independientes de la fotografía de las cubiertas.
function textura(roof){
 const n=256,buf=new Uint8Array(n*n*4);let seed=611;
 for(let j=0;j<n*n;j++){
  const x=j%n,y=Math.floor(j/n);seed=seed*16807%2147483647;
  const noise=seed/2147483647;
  let c=roof?180+34*Math.cos(x*Math.PI/8)+20*((y%32)/32)+noise*14:218+noise*36;
  if(roof&&y%32<2)c*=.65;
  buf.set([c,c,c,255],j*4)
 }
 const tex=new T.DataTexture(buf,n,n);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(roof?.36:.74,roof?.38:.74);
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex
}
import {vehiculo} from './garaje.mjs';
import {avion,viajero,vestirVecino} from './figuras.mjs';
function caminante(){
 const group=new T.Group(),up=new T.Vector3(0,1,0),temp=new T.Vector3();
 group.updatePose=(a,level)=>{
  const pieces=postura(a);
  for(let k=0;k<pieces.length;k++){
   let {p,q,rx,ry,c,r}=pieces[k],mesh=group.children[k];
   if(!mesh){
    mesh=new T.Mesh(new T.CylinderGeometry(r,1,1,16),new T.MeshStandardMaterial({color:c,roughness:.9}));
    mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
   }
   mesh.position.set((p[0]+q[0])/2,(p[2]+q[2])/2,-(p[1]+q[1])/2);
   temp.set(q[0]-p[0],q[2]-p[2],p[1]-q[1]);
   mesh.scale.set(rx,temp.length(),ry);mesh.quaternion.setFromUnitVectors(up,temp.normalize())
  }
  group.position.set(a.x,level+.012,a.y);group.rotation.y=-a.yaw
 };
 return group
}
function arboleda(trees,dem){
 if(!trees.length)return null;
 const g=new T.Group(),mat=new T.Matrix4(),vec=new T.Vector3(),rot=new T.Quaternion(),sc=new T.Vector3();
 const crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1,flatShading:true}),trees.length*4);
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.098,.25,1,7),new T.MeshStandardMaterial({color:'#695241'}),trees.length);
 trees.forEach(({x,y,h,n},k)=>{
  const base=dem.height(x,y);
  trunks.setMatrixAt(k,mat.makeScale(1,h*.61,1).setPosition(x,base+h*.245,y));
  for(let j=0;j<4;j++){
   const a=j*2.08+n,d=j?.246:0;
   vec.set(x+h*d*Math.cos(a),base+h*(j?.57:.76),y+h*d*Math.sin(a));
   rot.setFromEuler(new T.Euler(.12,a,.18));sc.set(.32*h,.24*h,.31*h);
   crowns.setMatrixAt(k*4+j,mat.compose(vec,rot,sc));
   crowns.setColorAt(k*4+j,new T.Color().setHSL(.212+n*.006,.25+.016*n,.062+(j?.008:.039)+n*.006))
  }
 });
 crowns.castShadow=trunks.castShadow=true;crowns.receiveShadow=true;g.add(crowns,trunks);return g
}
export function iniciarGPU(canvas,context,src,bodies,dem,base,flight,onReady=()=>{}){
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,5700);
 scene.add(camera);
 const sky=new T.Mesh(new T.SphereGeometry(4000,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray;
  void main(){
   vec3 dir=normalize(ray);float up=max(0.,dir.y);
   vec3 sky=mix(vec3(.84,.80,.69),vec3(.09,.34,.62),pow(up,.45));
   float sun=max(dot(dir,normalize(vec3(-.84,1.,-.51))),0.);
   sky+=vec3(1.,.8,.52)*(.4*pow(sun,15.)+6.*pow(sun,1600.));
   gl_FragColor=vec4(sky,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }));
 scene.add(sky);scene.fog=new T.Fog('#e7dec9',flight?420:190,flight?1670:800);
 const root=construir(src,bodies,dem,true);scene.add(root);
 const alzados=new Map();
 for(const b of bodies)if(b.special)for(const lado of b.faces)if(lado.lamina){
  const img=lado.lamina.imagen;
  if(!alzados.has(img)){
   const map=new T.Texture(img);map.flipY=false;map.colorSpace=T.SRGBColorSpace;
   map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.needsUpdate=true;
   alzados.set(img,new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}))
  }
  const geo=new T.BufferGeometry(),{nodos,piezas}=rejillaAlzado(lado),baseZ=dem.height(...b.anchor);
  geo.setAttribute('position',new T.Float32BufferAttribute(nodos.flatMap(({p})=>[p[0],baseZ+p[2],p[1]]),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(nodos.flatMap(({f})=>[f[0]/960,f[1]/640]),2));
  geo.setIndex(piezas.flat());
  const textura=new T.Mesh(geo,alzados.get(img));textura.renderOrder=lado.soloFoto?2:1;
  scene.add(textura)
 }
 const ground=root.getObjectByName('Terreno');
 ground.material.vertexColors=false;
 let surface=new T.CanvasTexture(base.ground());
 surface.colorSpace=T.SRGBColorSpace;surface.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 ground.material.map=surface;
 let texture;
 const suelo=root.getObjectByName('Suelo PNOA');
 const indices=suelo?nivelesSuelo(suelo.geometry,src.malla.n):null;
 if(suelo){
  if(src.detail){
   texture=new T.CanvasTexture(base.detail());texture.flipY=false;
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=surface.anisotropy;
   suelo.material.map=texture;
   const roofs=root.getObjectByName('Tejados PNOA');
   const map=new T.Texture(src.detail);map.colorSpace=T.SRGBColorSpace;
   map.flipY=false;map.anisotropy=surface.anisotropy;map.needsUpdate=true;
   roofs.material.map=map;
   // El grano a escala humana se desvanece con la distancia a la cámara.
   suelo.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 local=(vMapUv-.5)*425.;
      float nearAmount=1.-smoothstep(3.,26.,length(vViewPosition));
      vec2 cell=local*vec2(2.,3.);
      cell.x+=.5*mod(floor(cell.y),2.);
      vec2 seam=abs(fract(cell)-.5);
      float joint=smoothstep(.472,.5,max(seam.x,seam.y));
      float seed=fract(sin(dot(floor(cell),vec2(77.39,6.37)))*1929.71);
      float paving=1.-smoothstep(.01,.08,diffuseColor.g-diffuseColor.r);
      vec3 mortar=vec3(.46,.395,.32)*(.95+.09*seed-.14*joint);
      diffuseColor.rgb=mix(diffuseColor.rgb,mortar,nearAmount*paving*.60);`)
   }
  }else{
   suelo.material.color.setHex(0xb8b68c);root.getObjectByName('Tejados PNOA').material.color.setHex(0xb96348)
  }
 }else if(src.detail){
  // La ventana de 425 m comparte los mismos vértices del MDT general.
  const n=src.laser?224:(dem.n-1)/8,geo=new T.PlaneGeometry(425,425,n,n);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;
  for(let j=0;j<pos.count;j++)pos.setY(j,dem.height(pos.getX(j),pos.getZ(j)));
  geo.computeVertexNormals();
  texture=new T.CanvasTexture(base.detail());texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;texture.anisotropy=surface.anisotropy;
  const mat=new T.MeshStandardMaterial({map:texture,roughness:.93,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const patch=new T.Mesh(geo,mat);patch.receiveShadow=true;scene.add(patch)
 }
 const tiles=textura(true),plaster=textura(false);
 for(const m of root.children){
  if(m.name==='Cubiertas'||m.name==='Fachadas'||m.name.startsWith('Monumento')){
   const roof=m.name==='Cubiertas',mat=m.material;mat.map=mat.bumpMap=roof?tiles:plaster;
   mat.bumpScale=roof?.047:.012
  }
 }
 const leaves=arboleda(base.trees,dem);if(leaves)scene.add(leaves);
 // Copas recortadas en dos planos cruzados, con un núcleo sólido a vista de pájaro.
 if((src.malla||src.historica)&&leaves){
  const treeMap=new T.CanvasTexture(encina(2,false));treeMap.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map:treeMap,side:T.DoubleSide,roughness:.98,alphaTest:.43});
  const planes=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,base.trees.length*2);
  const matrix=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();
  base.trees.forEach(({x,y,h,n},k)=>{
   for(let j=0;j<2;j++){
    v.set(x,dem.height(x,y)+h*.53,y);
    q.setFromEuler(new T.Euler(0,n*.61+j*Math.PI/2,0));scale.set(1.05*h,1.08*h,1);
    planes.setMatrixAt(2*k+j,matrix.compose(v,q,scale))
   }
  });
  planes.receiveShadow=true;scene.add(planes)
 }
 const garaje=new Map(),vecinos=[];
 let figure=flight?avion():caminante(),closed=false;
 (flight?camera:scene).add(figure);
 // La escena ligera funciona durante la descarga y si el lector glTF no está disponible.
 if(!flight)viajero().then(model=>{
  if(closed){model.liberar();dispose(model);return}
  model.visible=false;scene.remove(figure);dispose(figure);figure=model;scene.add(figure);onReady()
 }).catch(()=>{if(!closed)console.warn('Se mantiene el personaje ligero con marcha capturada.')});
 const light=new T.DirectionalLight('#fff0d3',2.45);
 scene.add(new T.HemisphereLight('#e2efff','#ceb387',1.72),light,light.target);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 light.castShadow=true;light.shadow.bias=-.0002;light.shadow.normalBias=.045;
 const size=canvas.clientWidth<700?1024:2048;
 light.shadow.mapSize.set(size,size);
 const radius=flight?365:84;
 Object.assign(light.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.5,far:2300});light.shadow.camera.updateProjectionMatrix();
 let width,height,ratio,lastCenter=null,active=null,third=null,franja=-1;
 const detail=root.children.filter(m=>m.name.startsWith('Huecos'));
 function draw(cam,water){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const scale=Math.min(devicePixelRatio||1,[.78,1.1,1.75][cam.quality],Math.sqrt(2950000/(w*h)));
  if(w!==width||h!==height||scale!==ratio||third!==!!cam.avatar){
   third=!!cam.avatar;
   width=w;height=h;ratio=scale;
   renderer.setPixelRatio(scale);renderer.setSize(w,h,false);camera.aspect=w/h;
   camera.fov=2*Math.atan2(h/2,Math.min(h*(cam.avatar?.94:1.04),w*.84))*180/Math.PI;camera.updateProjectionMatrix()
  }
  // Mantener los pies y la cámara sobre la coronación, incluso si el MDT interpola el talud.
  const floor=(x,y)=>src.id===63&&Math.abs(.875*x+.484*(y-3))<147.5&&Math.abs(.875*(y-3)-.484*x)<4.4?0:dem.height(x,y);
  const alt=flight?dem.height(cam.x,cam.y):floor(cam.x,cam.y);
  camera.position.set(cam.x,cam.z+alt,cam.y);camera.rotation.set(-cam.tilt,-cam.yaw,0,'YXZ');sky.position.copy(camera.position);
  if(suelo){
   const selected=flight?(cam.z>220?0:Math.min(cam.quality,cam.z>105?1:2)):Math.max(1,cam.quality);
   if(suelo.geometry.index!==indices[selected])suelo.geometry.setIndex(indices[selected])
  }
  if(surface.image!==base.ground()){surface.image=base.ground();surface.needsUpdate=true}
  if(texture&&texture.image!==base.detail()){texture.image=base.detail();texture.needsUpdate=true}
  const irrigation=root.getObjectByName('Riego');
  if(irrigation)irrigation.material.color.set(water?'#aaffff':'#a0b7a3');
  const road=root.getObjectByName('Vías'),walk=root.getObjectByName('Aceras');
  if(road)road.visible=!flight||cam.z<65;if(walk)walk.visible=!flight||cam.z<65;
  for(let m of detail){
   const b=m.geometry.boundingSphere;
   m.visible=b.center.distanceTo(camera.position)-b.radius<[86,148,220][cam.quality]
  }
  if(flight){
   if(cam.nave){
    if(figure.parent!==scene)scene.add(figure);
    figure.visible=true;figure.animar(cam.rotor);
    figure.position.set(cam.nave.x,cam.nave.h,cam.nave.y);
    figure.rotation.set(cam.climb,-cam.nave.yaw,-cam.bank,'YXZ');
    figure.scale.setScalar(1)
   }else{
   if(figure.parent!==camera)camera.add(figure);
   figure.visible=!cam.orbit;figure.animar(cam.rotor);const d=22;
   figure.position.set(0,-d*.32*Math.tan(camera.fov*Math.PI/360),-d);figure.rotation.set(.64*cam.tilt+cam.climb,0,-cam.bank);
   figure.scale.setScalar(Math.min(1,camera.aspect*.72))
   }
  }else{
   for(const obj of garaje.values())obj.visible=false;
   if(cam.auto){
    const t=cam.auto.tipo;
    if(!garaje.has(t)){const coche=vehiculo(t);garaje.set(t,coche);scene.add(coche)}
    const coche=garaje.get(t);coche.visible=true;
    coche.actualizar(cam.auto,floor(cam.auto.x,cam.auto.y)+.07)
   }
   for(const obj of vecinos)if(obj)obj.visible=false;
   for(const a of cam.gente||[]){
    if(vecinos[a.id]===undefined){
     vecinos[a.id]=null;
     viajero().then(obj=>{
      if(closed){obj.liberar();dispose(obj);return}
      obj.scale.setScalar(a.escala);
      vestirVecino(obj,a);
      obj.visible=false;vecinos[a.id]=obj;scene.add(obj);onReady()
     }).catch(()=>{})
    }
    const vecino=vecinos[a.id];
    if(vecino){vecino.visible=true;vecino.updatePose(a,floor(a.x,a.y)+.045)}
   }
   figure.visible=!!cam.avatar;
   if(figure.visible)figure.updatePose(cam.avatar,floor(cam.avatar.x,cam.avatar.y))
  }
  const anchor=flight?new T.Vector3(0,0,0):camera.position;
  if(!lastCenter||lastCenter.distanceTo(anchor)>20||franja!==cam.franja){
   franja=cam.franja;
   light.color.set(franja===2?'#ffdab2':'#fff0d3');
   light.position.copy(anchor).add(franja===1?new T.Vector3(-240,1030,-210):franja===2?new T.Vector3(755,525,-390):new T.Vector3(-640,880,-385));
   light.target.position.copy(anchor);lastCenter=anchor.clone();renderer.shadowMap.needsUpdate=true
  }
  const shadows=cam.quality!==0;
  if(shadows!==active){renderer.shadowMap.enabled=shadows;renderer.shadowMap.needsUpdate=true;active=shadows}
  renderer.shadowMap.autoUpdate=(figure.visible||!!cam.auto)&&!flight&&cam.quality===2;
  renderer.render(scene,camera)
 }
 return {draw,close(){closed=true;for(const o of vecinos)if(o){o.liberar();o.traverse(b=>b.skeleton?.dispose())}figure.liberar?.();figure.traverse(o=>o.skeleton?.dispose());
 if(suelo)suelo.geometry.setIndex(indices[2]);
 light.shadow.dispose();dispose(scene);tiles.dispose();plaster.dispose();renderer.dispose();renderer.forceContextLoss()}}
}
