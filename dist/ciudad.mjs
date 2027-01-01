import * as T from './vendor/three/three.module.min.js';
const clamp=T.MathUtils.clamp;
const colors=new Map();
function tint(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
// Convención glTF en metros. +X este, +Y arriba y -Z norte.
// La geometría está separada del visor para poder exportarla sin conexión a la GPU.
export function construir(src,bodies,dem,detalle=true){
 const root=new T.Group(),blocks=new Map(),assets=new Map();
 root.name=src.name||'Pueblos de Luz';
 root.userData={centro:[src.lon,src.lat],cotaOrigen:dem.avg,unidad:'m',ejes:'X este, Y arriba, Z sur',
  fuente:'Huellas BTN, '+(src.laser?'MDT02 derivado de LiDAR y ':'')+'MDT'+src.step+' © IGN · CC BY 4.0 scne.es',tipo:'Modelo interpretativo. Alturas estimadas con retornos de clase 6 o tipología. Huecos y cubiertas interpretados.',alturasPorRetornos:bodies.filter(o=>o.medida).length};
 function add(label,q,c,offset=0,zone=''){
  const key=label+zone;
  if(!blocks.has(key))blocks.set(key,{label,v:[],color:[],uv:[],zone});
  const m=blocks.get(key),col=tint(c);
  const tris=q.length===3?[[0,1,2]]:q.length===4?[[0,1,2],[0,2,3]]:T.ShapeUtils.triangulateShape(q.map(([x,y])=>new T.Vector2(x,y)),[]);
  const upright=Math.abs(q[0][2]-q.at(-1)[2])>.01&&label!=='Cubiertas';
  for(let f of tris)for(let k of f){
   const [x,y,z]=q[k];m.v.push(x,z+offset,y);m.color.push(col.r,col.g,col.b);
   m.uv.push(upright?Math.hypot(x-q[0][0],y-q[0][1]):x,upright?z:y)
  }
 }
 function openings(wall,alt,zone,rich){
  const [a,b]=wall.q,l=wall.l,h=wall.h;
  if(l<1.6||wall.ind)return;
  const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;
  const at=(d,z,r)=>[a[0]+u*d+v*r,a[1]+v*d-u*r,z];
  const pane=(x,y,w,h,r,c)=>add('Huecos',[at(x,y,r),at(x+w,y,r),at(x+w,y+h,r),at(x,y+h,r)],c,alt,zone);
  const n=clamp(Math.round(l/3.6),1,14),levels=wall.church?1:clamp(Math.round(h/3.25),1,4);
  // Dinteles y vierteaguas con profundidad en los dos recortes centrales.
  const relieve=(x,z,w,h,d,c)=>{
   const a=at(x,z,d),b=at(x+w,z,d),e=at(x,z+h,d),f=at(x+w,z+h,d);
   const p=at(x,z,.02),q=at(x+w,z,.02),r=at(x,z+h,.02),s=at(x+w,z+h,.02);
   for(const face of [[a,b,f,e],[e,f,s,r],[p,q,b,a],[a,e,r,p],[b,q,s,f]])add('Huecos',face,c,alt,zone)
  };
  if(src.malla&&rich&&detalle!=='archivo')relieve(0,h-.14,l,.14,.245,'#965438')
  if(rich){pane(0,-.04,l,.39,.032,'#998773');pane(0,h-.23,l,.21,.08,'#7c5039')}
  for(let j=0;j<n;j++)for(let f=0;f<levels;f++){
   const door=f===0&&j===wall.s%n,w=Math.min(l/n*.65,door?1.32:1.04);
   const cx=(j+.5)*l/n,x=cx-w*.5,y=f*h/levels+(door?0:wall.church?4.7:1.03),h2=Math.min(door?2.36:1.34,h/levels*.91-(door?0:1.03));
   if(h2<.24)continue;
   if(rich)pane(x-.09,y-.075,w+.18,h2+.17,.045,'#c7b394');
   pane(x,y,w,h2,.065,door?(wall.s%2?'#623b2a':'#2e5045'):'#233b40');
   if(!rich)continue;
   pane(cx-.025,y,.05,h2,.09,door?'#321e18':'#e4d7b6');
   if(door){
    pane(x+w-.23,y+.96,.13,.055,.12,'#e0b370');
    for(let k=0;k<2;k++)pane(x+.09+k*w*.5,y+.21,w*.5-.18,h2-.45,.083,wall.s%2?'#774834':'#385f52')
   }else{
    pane(x,y+h2*.67,w,.06,.085,'#dbcaac');
    if(src.malla&&detalle!=='archivo'){
     relieve(x-.12,y-.085,w+.24,.098,.195,'#ae805e');
     relieve(x-.12,y+h2,w+.24,.10,.118,'#e0cba6');
     for(let k=1;k<6;k++)pane(x+k*w/6-.011,y,.022,h2,.109,'#42392e')
    }else pane(x-.12,y-.08,w+.24,.095,.15,'#976345');
    if(wall.s%3&&l/n>2.6){pane(x-.37,y,.3,h2,.057,'#486857');pane(x+w+.07,y,.3,h2,.057,'#486857')}
   }
  }
 }
 for(const b of bodies){
  const alt=b.anchor?(src.id===63?0:dem.height(...b.anchor)):dem.height(b.x,b.y);
  const center=Math.hypot(b.x,b.y),zone=' '+Math.floor(b.x/110)+' '+Math.floor(b.y/110);
  let minZ=0;
  if(!b.special)for(const p of b.p)minZ=Math.min(minZ,dem.height(...p)-alt);
  for(const s of b.faces){
   if(s.photo||s.soloFoto)continue;
   const label=b.special?'Monumento':s.wall||s.side?'Fachadas':'Cubiertas';
   let q=s.q;
   if(s.wall)q=q.map(([x,y,z])=>[x,y,z===0?minZ-.15:z]);
   const sector=detalle==='visor'&&!b.special?' '+Math.floor(b.x/250)+' '+Math.floor(b.y/250):'';
   add(label,q,s.albedo||s.col,alt,b.pieza?' · '+b.pieza:sector);
   if(detalle&&s.wall&&center<590)openings(s,alt,zone,center<(src.malla&&detalle!=='archivo'?275:145))
  }
 }
 // Ejes de calle y de riego muestreados sobre el MDT.
 function ribbon(p,w,col,label,h){
  for(let k=1;k<p.length;k++){
   const a=p[k-1],b=p[k],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);
   if(l<.2||Math.max(Math.abs(a[0]+b[0]),Math.abs(a[1]+b[1]))>2900+l)continue;
   const m=Math.ceil(l/(src.malla?2.5:8)),point=(t,s)=>{
    let X=a[0]+t*x+s*w*y/l,Y=a[1]+t*y-s*w*x/l;
    return [X,Y,dem.height(X,Y)+h]
   };
   for(let j=0;j<m;j++){
    // En el recorte central se conservan los colores y los anchos visibles en la ortofoto.
    const t=(j+.5)/m;
    if(src.malla&&Math.max(Math.abs(a[0]+t*x),Math.abs(a[1]+t*y))<212.5)continue;
    add(label,[point(j/m,-1),point(j/m,1),point((j+1)/m,1),point((j+1)/m,-1)],col)
   }
  }
 }
 for(const p of src.roads){
  if(!/urbana|carretera/.test(p.kind))continue;
  const w=p.kind.includes('carretera')?3.2:2.55;
  ribbon(p,w+.87,'#d3bf9e','Aceras',.055);ribbon(p,w,'#999288','Vías',.09)
 }
 // Sección orientativa sobre cada eje cartográfico. No se asigna a una obra la anchura de otra.
 for(const w of src.water){
  if(!w.line||w.buried)continue;
  const dam=w.kind.includes('presa');
  if((dam&&src.id===63)||(!dam&&!/ACEQUIA|CANAL|DRENAJE/.test(w.sub)))continue;
  const canal=w.sub.includes('CANAL'),round=canal&&/Zújar|Dehesas/i.test(w.title);
  const width=dam?3.5:canal?2.9:.67;
  const mat=dam?'Coronaciones':'Cauce';
  for(let j=1;j<w.p.length;j++){
   const [x,y]=w.p[j-1],dx=w.p[j][0]-x,dy=w.p[j][1]-y,len=Math.hypot(dx,dy);
   if(len<.1)continue;
   const steps=Math.ceil(len/5);
   const section=(k)=>{
    const a=x+dx*k/steps,b=y+dy*k/steps;
    if(Math.max(Math.abs(a),Math.abs(b))>1180)return null;
    const h=dem.height(a,b);
    const pt=(d,z)=>[a+dy/len*d,b-dx/len*d,h+z];
    return {pt,h}
   };
   let prev=section(0);
   for(let k=1;k<=steps;k++){
    const cur=section(k);
    if(prev&&cur){
     const surface=(a,z,b,t,c,label=mat)=>add(label,[prev.pt(a,z),cur.pt(a,z),cur.pt(b,t),prev.pt(b,t)],c);
     surface(-width,.19,width,.19,dam?'#90877b':'#438087',dam?mat:'Riego');
     for(let side of [-1,1]){
      const r=width*side,e=side*(width+(dam?.04:canal?.62:.18)),edge=e+side*(dam?.34:canal?.32:.12),high=dam?1.06:canal?.85:.46;
      if(round){
       surface(r,.19,.5*(e+r),.36,'#c7bdac');
       surface(.5*(e+r),.36,e,high,'#b7b2a1')
      }else surface(r,.19,e,high,'#bfb5a5');
      surface(e,high,edge,high,'#e1d7bc');surface(edge,high,edge,dam?-2:-.26,'#9b9383')
     }
    }
    prev=cur
   }
  }
 }
 for(const [key,m] of blocks){
  if(!m.v.length)continue;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(m.v,3));geo.setAttribute('color',new T.Float32BufferAttribute(m.color,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(m.uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
  if(!assets.has(m.label))assets.set(m.label,new T.MeshStandardMaterial({name:m.label,vertexColors:true,side:T.DoubleSide,roughness:m.label==='Riego'?.28:.89}));
  const mesh=new T.Mesh(geo,assets.get(m.label));mesh.name=key;
  mesh.castShadow=['Fachadas','Monumento','Cubiertas'].includes(m.label);mesh.receiveShadow=true;
  root.add(mesh)
 }
 const axis=dem.axis,n=axis.length-1;
 const land=new T.PlaneGeometry(3400,3400,n,n);land.rotateX(-Math.PI/2);
 const pos=land.attributes.position,cols=new Float32Array(pos.count*3);
 for(let k=0;k<pos.count;k++){
  const x=axis[k%(n+1)],y=axis[Math.floor(k/(n+1))],z=dem.height(x,y);
  pos.setXYZ(k,x,z,y);land.attributes.uv.setXY(k,x/3400+.5,.5-y/3400);
  const col=tint(src.id===63&&Math.abs(z+1.5)<.2&&y*.875-x*.484<0?'#377584':'#b8b68c');col.toArray(cols,k*3)
 }
 if(src.malla){
  // Recortar el hueco del terreno interior. El perímetro empata cada seis muestras.
  const ind=land.index.array,outer=[];
  for(let k=0;k<ind.length;k+=3){
   const a=ind[k],b=ind[k+1],c=ind[k+2];
   if([a,b,c].some(j=>Math.max(Math.abs(pos.getX(j)),Math.abs(pos.getZ(j)))>212.5001))outer.push(a,b,c)
  }
  land.setIndex(outer);
  insertarMalla(root,src,bodies,dem)
 }
 land.setAttribute('color',new T.BufferAttribute(cols,3));land.computeVertexNormals();
 const landMesh=new T.Mesh(land,new T.MeshStandardMaterial({name:'MDT',vertexColors:true,roughness:.96}));
 landMesh.name='Terreno';landMesh.receiveShadow=true;root.add(landMesh);
 return root
}
export function dispose(root){
 const materials=new Set(),textures=new Set();
 root.traverse(m=>{m.geometry?.dispose();if(m.material)materials.add(m.material)});
 for(const m of materials){if(m.map)textures.add(m.map);if(m.bumpMap)textures.add(m.bumpMap);m.dispose()}
 textures.forEach(t=>t.dispose());root.clear()
}
// Mantener las fotografías originales separadas y proyectarlas mediante UV, sin hornear
// o mezclar imágenes con licencias de procedencia distintas.
function incluirFotografias(root,bodies,dem){
 const fotos=[],grupos=new Map();
 for(const b of bodies)if(b.special)for(const lado of b.faces)if(lado.lamina?.imagen?.bytes){
  const img=lado.lamina.imagen;
  if(!grupos.has(img)){
   const nombre='Alzado · '+img.nombre;
   grupos.set(img,{nombre,vertices:[],uv:[],caras:[]});
   fotos.push(img)
  }
  const m=grupos.get(img),k=m.vertices.length/3,alt=dem.height(...b.anchor);
  const {nodos,piezas}=rejillaAlzado(lado),[a,c]=lado.q;
  const x=c[1]-a[1],y=a[0]-c[0],dist=(lado.soloFoto?.017:.009)/Math.hypot(x,y);
  for(const {p,f} of nodos){
   m.vertices.push(p[0]+x*dist,p[2]+alt,p[1]+y*dist);
   m.uv.push(f[0]/960,f[1]/640)
  }
  for(const [a,b,c] of piezas)m.caras.push(k+a,k+c,k+b)
 }
 for(const [img,m] of grupos){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(m.vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(m.uv,2));
  g.setIndex(m.caras);g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({name:m.nombre,side:T.DoubleSide,roughness:.96});
  const obj=new T.Mesh(g,mat);obj.name=m.nombre;
  const {bytes,...datos}=img;obj.userData=datos;root.add(obj)
 }
 return fotos
}
export async function exportar(src,bodies,dem,foto){
 const {GLTFExporter}=await import('./vendor/three/GLTFExporter.js');
 const root=construir(src,bodies,dem,src.malla?'archivo':false);
 if(src.malla)root.traverse(o=>{
  if(o.geometry&&!o.name.endsWith(' PNOA'))o.geometry.deleteAttribute('uv')
 });
 try{
  const alzados=incluirFotografias(root,bodies,dem);
  const bytes=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:false});
  if(src.malla&&!foto)throw Error('Falta la ortofoto de la malla');
  return foto?incrustarPNOA(bytes,foto,alzados):bytes
 }finally{dispose(root)}
}

// Proyección ortográfica en metros locales. V crece hacia el sur, también en el GLB.
function insertarMalla(root,src,bodies,dem){
 const {n,cm,apoyo}=src.malla;
 const v=[],uv=[],tri=[],lados=[],paredes=[];
 function mesh(nombre,geo,c,shadow){
  const mat=new T.MeshStandardMaterial({name:nombre,color:c,side:T.DoubleSide,roughness:.94});
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new T.Mesh(geo,mat);o.name=nombre;o.castShadow=shadow;o.receiveShadow=true;root.add(o);return o
 }
 const ground=new T.PlaneGeometry(425,425,n,n);
 const {position,uv:coord}=ground.attributes;
 for(let j=0;j<cm.length;j++){
  const u=(j%(n+1))/n,w=Math.floor(j/(n+1))/n;
  position.setXYZ(j,(u-.5)*425,cm[j]*.01,(w-.5)*425);coord.setXY(j,u,w)
 }
 mesh('Suelo PNOA',ground,0xffffff,false);
 for(const b of bodies){
  if(!b.tin)continue;
  const {m,xyz,ind}=b.tin,base=v.length/3,low=dem.height(b.x,b.y)+b.h;
  for(let j=0;j<xyz.length;j+=3){
   const x=xyz[j]*.01,y=xyz[j+1]*.01,z=xyz[j+2]*.01;
   v.push(x,z,y);uv.push(x/425+.5,y/425+.5);
   if(j<m*3){
    const t=(j+3)%(3*m),X=xyz[t]*.01,Y=xyz[t+1]*.01,Z=xyz[t+2]*.01,o=lados.length/3;
    lados.push(x,low-.035,y,X,low-.035,Y,X,Z,Y,x,z,y);paredes.push(o,o+2,o+1,o,o+3,o+2)
   }
  }
  for(let k=0;k<ind.length;k+=3)tri.push(base+ind[k],base+ind[k+2],base+ind[k+1])
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);
 mesh('Tejados PNOA',geo,0xffffff,true);
 const laterales=new T.BufferGeometry();
 laterales.setAttribute('position',new T.Float32BufferAttribute(lados,3));laterales.setIndex(paredes);
 mesh('Remates de cubierta',laterales,0xeee0c7,true);
 Object.assign(root.userData,{cubiertasReconstruidas:bodies.filter(b=>b.tin).length,
  superficie:'LiDAR PNOA, fotogrametría de 2022 y ortofoto PNOA © IGN · CC BY 4.0 scne.es',
  pasoEnMetros:425/n,triangulosCubierta:tri.length/3,apoyoSuelo:apoyo.slice(0,2),
  tipo:'Suelo y cubiertas ajustados a nubes de puntos. Las demás cubiertas, fachadas y monumentos son interpretaciones.'})
}

// Los tres índices comparten posiciones, normales y UV. No se recalculan durante el vuelo.
export function nivelesSuelo(geo,n){
 const niveles=[null,null,geo.index];
 for(const [nivel,paso] of [[0,6],[1,3]]){
  const ids=new Uint32Array(6*(n/paso)**2);let j=0;
  for(let y=0;y<n;y+=paso)for(let x=0;x<n;x+=paso){
   const a=y*(n+1)+x,b=a+paso,c=a+paso*(n+1),d=c+paso;
   ids[j++]=a;ids[j++]=c;ids[j++]=b;ids[j++]=b;ids[j++]=c;ids[j++]=d
  }
  niveles[nivel]=new T.BufferAttribute(ids,1)
 }
 return niveles
}

// Añadir el JPEG original una sola vez. Evita recomprimirlo o depender del DOM al exportar.
function incrustarPNOA(bytes,foto,alzados){
 if(foto[0]!==255||foto[1]!==216)throw Error('Ortofoto inválida');
 const view=new DataView(bytes),size=view.getUint32(12,true);
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
 const bin=new Uint8Array(bytes,28+size,view.getUint32(20+size,true));
 const imagenes=[{bytes:foto,nombre:'Ortofoto PNOA © IGN · CC BY 4.0 scne.es'},...alzados];
 let len=bin.length;
 gltf.images=[];gltf.textures=[];
 gltf.samplers=[{wrapS:33071,wrapT:33071,minFilter:9987,magFilter:9729}];
 for(const [index,{bytes:data,...info}] of imagenes.entries()){
  if(data[0]!==255||data[1]!==216)throw Error('Fotografía inválida');
  const j=gltf.bufferViews.push({buffer:0,byteOffset:len,byteLength:data.length})-1;
  gltf.images.push({name:info.nombre,bufferView:j,mimeType:'image/jpeg',extras:info});
  gltf.textures.push({source:index,sampler:0});
  len=(len+data.length+3)&~3;
  for(const mat of gltf.materials)if(index===0?['Suelo PNOA','Tejados PNOA'].includes(mat.name):mat.name==='Alzado · '+info.nombre){
   mat.pbrMetallicRoughness.baseColorTexture={index}
  }
 }
 gltf.buffers[0].byteLength=len;
 const json=new TextEncoder().encode(JSON.stringify(gltf)),nj=(json.length+3)&~3;
 const out=new Uint8Array(nj+28+len),header=new DataView(out.buffer);
 out.set(new Uint8Array(bytes,0,20));header.setUint32(8,out.length,true);
 header.setUint32(12,nj,true);out.fill(32,20,nj+20);out.set(json,20);
 header.setUint32(20+nj,len,true);header.setUint32(24+nj,0x004e4942,true);
 out.set(bin,nj+28);
 for(const [i,img] of gltf.images.entries())out.set(imagenes[i].bytes,nj+28+gltf.bufferViews[img.bufferView].byteOffset);
 return out.buffer
}
