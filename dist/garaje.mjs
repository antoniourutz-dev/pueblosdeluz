import * as T from './vendor/three/three.module.min.js';

// Metros, eje delantero hacia -Z. Carrocería en un lote y cuatro ruedas independientes.
export function vehiculo(tipo){
 const pickup=tipo==='camioneta',auto=new T.Group(),ruedas=[];
 const pintura=pickup?0x35655c:0xb04e2f,claro=pickup?0x498376:0xd36842;
 const negro=0x202327,crema=0xf2e5c4,cromo=0xb4bbb7,cristal=0x20404b,metal=0x515e5c;
 let posiciones=[],colores=[],indices=[];
 function pieza(g,c,x,y,z,rot=0){
  g.rotateX(rot);g.translate(x,y,z);
  const a=g.attributes.position.array,k=posiciones.length/3,color=new T.Color(c);
  posiciones.push(...a);
  for(let n=0;n<a.length;n+=3)colores.push(color.r,color.g,color.b);
  for(let j of g.index.array)indices.push(k+j);
  g.dispose()
 }
 const caja=(x,y,z,w,h,d,c,rot)=>pieza(new T.BoxGeometry(w,h,d),c,x,y,z,rot);
 function casco(x,y,z,w,h,d,c){
  const g=new T.SphereGeometry(1,20,10),p=g.attributes.position;
  const red=t=>Math.sign(t)*Math.pow(Math.abs(t),.27);
  for(let j=0;j<p.count;j++)p.setXYZ(j,.5*w*red(p.getX(j)),.5*h*red(p.getY(j)),.5*d*red(p.getZ(j)));
  pieza(g,c,x,y,z)
 }
 function unir(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(posiciones,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colores,3));
  g.setIndex(indices);g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.48}));
  o.castShadow=o.receiveShadow=true;auto.add(o);
  posiciones=[];colores=[];indices=[];return o
 }
 if(tipo==='tractor'){
  // Tractor agrícola sin cabina. Proporciones aproximadas del álbum del INC.
  const rojo=0xa63826,ocre=0xc25a32,goma=0x302d28,acero=0x49493e;
  const tubo=(a,b,r,c)=>{
   const u=new T.Vector3(...a),d=new T.Vector3(...b).sub(u);
   const g=new T.CylinderGeometry(r,r,d.length(),8);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   const centro=a.map((t,j)=>(t+b[j])/2);pieza(g,c,...centro)
  };
  caja(0,.64,0,.61,.32,3.37,acero);
  casco(0,.94,-.77,.88,.86,2.01,rojo);
  casco(0,1.34,-.77,.93,.21,2.04,ocre);
  caja(0,1,-1.78,.74,.57,.06,negro);
  for(let j=-5;j<=5;j++)caja(.06*j,1,-1.816,.031,.51,.025,cromo);
  for(let j=0;j<2;j++)caja(0,.92+j*.37,-1.82,.74,.022,.02,acero);
  caja(0,.64,1.05,1.78,.21,.23,metal);caja(0,.4,-1.25,1.6,.15,.17,metal);
  caja(0,.75,.91,.89,.21,1.55,rojo);
  for(const s of [-1,1]){
   caja(s*.478,1.12,-.8,.032,.066,1.75,crema);
   pieza(new T.CylinderGeometry(.104,.104,.18,12),metal,s*.516,1.18,-1.53,Math.PI/2);
   pieza(new T.CylinderGeometry(.089,.089,.02,12),crema,s*.516,1.18,-1.63,Math.PI/2);
   caja(s*.48,.6,.51,.31,.05,.79,acero);
   caja(s*.54,.47,.59,.22,.038,.29,negro);
   caja(s*.55,1.168,1.049,.056,.73,1.19,rojo);
   casco(s*.76,1.48,1.07,.502,.105,1.17,ocre);
   for(const z of [.62,1.51])tubo([s*.91,1.49,z],[s*.91,1.66,z],.017,acero);
   tubo([s*.91,1.66,.62],[s*.91,1.66,1.51],.017,acero);
   caja(s*.782,1.48,1.65,.18,.096,.033,0x821f11);
   tubo([s*.21,.65,1.27],[s*.32,.46,1.895],.034,acero);
   tubo([s*.27,.79,1.38],[s*.3,.48,1.77],.023,cromo)
  }
  tubo([-.282,1.42,-.9],[-.282,2.32,-.9],.041,acero);
  tubo([-.282,1.53,-.9],[-.282,2.06,-.9],.072,negro);
  tubo([-.282,2.3,-.9],[-.282,2.34,-.98],.044,negro);
  tubo([0,1.13,.14],[0,1.513,.522],.038,metal);
  pieza(new T.TorusGeometry(.23,.021,7,24),negro,0,1.513,.522,-.91);
  casco(0,1.083,1.045,.52,.136,.48,negro);casco(0,1.216,1.262,.51,.29,.09,goma);
  unir().name='Tractor cooperativo · recreación';
  // Figura de reserva mientras llega la malla articulada.
  const piel=0xbb7d55,tela=0x315756;
  casco(0,1.205,1.033,.39,.189,.29,0x68513e);
  casco(0,1.51,.986,.428,.562,.287,tela);
  casco(0,1.786,.937,.456,.15,.239,tela);
  tubo([0,1.792,.929],[0,1.904,.925],.071,piel);
  casco(0,1.98,.914,.19,.243,.208,piel);casco(0,2.045,.931,.208,.184,.21,0x453123);
  casco(0,2.1,.891,.246,.097,.293,0x635444);caja(0,2.06,.782,.2,.022,.144,0x483e30);
  for(const s of [-1,1]){
   tubo([s*.12,1.215,1.028],[s*.267,1.086,.599],.092,0x68513e);
   tubo([s*.267,1.086,.599],[s*.328,.718,.497],.069,0x584638);
   casco(s*.328,.694,.46,.14,.12,.27,negro);
   tubo([s*.184,1.748,.923],[s*.293,1.535,.718],.072,tela);
   tubo([s*.293,1.535,.718],[s*.206,1.497,.465],.048,piel);
   casco(s*.206,1.497,.465,.104,.093,.132,piel)
  }
  unir().name='Conductor provisional';
  for(let s of [-1,1])for(let delante of [true,false]){
   const r=delante?.419:.691,w=delante?.19:.374;
   for(const [d,a,c] of [[w,r-.026,goma],[w+.02,r*.61,crema],[w+.036,r*.462,rojo],[w+.059,r*.165,acero]]){
    pieza(new T.CylinderGeometry(a,a,d,32).rotateZ(Math.PI/2),c,0,0,0)
   }
   for(let j=0;j<22;j++){
    const a=2*Math.PI*j/22;
    for(const signo of [-1,1]){
     const g=new T.BoxGeometry(w*.58,.058,.081).rotateY(signo*.39);
     pieza(g,negro,signo*w*.21,(r-.028)*Math.cos(a),(r-.028)*Math.sin(a),a)
    }
   }
   const rueda=unir();rueda.position.set(s*.767,r,delante?-1.25:1.05);rueda.userData.radio=r;ruedas.push(rueda)
  }
 }else{
 const fin=pickup?.31:1.55,techo=pickup?1.77:1.58;
 caja(0,.43,0,1.43,.22,3.98,negro);
 casco(0,.74,0,1.74,.65,4.14,pintura);
 casco(0,1,-1.47,1.58,.22,1.15,claro);
 casco(0,(techo+1.01)/2,(fin-.9)/2,1.54,techo-1.01,fin+.88,cristal);
 casco(0,techo,(fin-.85)/2,1.66,.14,fin+.87,crema);
 caja(0,1.07,(fin-.9)/2,1.58,.046,fin+.94,cromo);
 for(const s of [-1,1]){
  caja(s*.738,(1+techo)/2,-.81,.074,techo-1,.098,pintura,.13);
  caja(s*.738,(1+techo)/2,fin-.07,.095,techo-1,.15,pintura,-.1);
  caja(s*.872,.9,0,.03,.046,3.78,crema);
  caja(s*.87,.96,.08,.04,.047,.19,cromo);
  caja(s*.873,.75,.22,.022,.47,.02,negro);
  caja(s*.92,1.24,-.67,.27,.03,.05,metal);
  casco(s*1.034,1.28,-.67,.15,.13,.09,cromo);
  if(!pickup)caja(s*.771,1.31,.24,.055,.52,.082,pintura);
  for(const z of [-1.24,1.24]){
   casco(s*.773,.77,z,.36,.33,1.04,pintura);
   caja(s*.87,.395,z+.39,.17,.24,.047,negro)
  }
  caja(0,.532,s*2.06,1.87,.12,.15,cromo);
  caja(s*.71,.79,2.037,.19,.23,.069,0xb51e15);
  caja(s*.71,.89,2.074,.17,.059,.022,0xfca33b);
  pieza(new T.CylinderGeometry(.131,.131,.079,16),cromo,s*.631,.82,-2.022,Math.PI/2);
  pieza(new T.CylinderGeometry(.102,.102,.081,16),0xffefbb,s*.631,.82,-2.034,Math.PI/2)
 }
 caja(0,.805,-2.068,.94,.33,.035,negro);
 for(let i=0;i<5;i++)caja(0,.683+i*.063,-2.091,.93,.019,.02,cromo);
 caja(0,.728,2.069,.49,.136,.025,crema);
 for(let k=0;k<6;k++)caja((k-2.5)*.064,.724,2.085,.029,.074,.018,negro);
 if(pickup){
  caja(0,1.396,.29,1.53,.56,.091,pintura);caja(0,1.405,.345,1.19,.385,.034,cristal);
  for(let k=-5;k<=5;k++)caja(.137*k,1.072,1.184,.13,.051,1.66,0x885735);
  for(const s of [-1,1]){
   caja(s*.807,1.159,1.186,.099,.31,1.78,pintura);
   caja(s*.804,1.325,1.182,.126,.052,1.78,claro);
   for(let j=0;j<3;j++)caja(s*.804,1.389,.42+j*.774,.064,.42,.071,metal);
   for(let j=0;j<2;j++)caja(s*.804,1.387+j*.119,1.188,.045,.089,1.71,0xab7248)
  }
  caja(0,1.16,2.027,1.58,.31,.095,pintura);
  caja(0,1.21,2.082,.27,.035,.029,cromo)
 }else{
  casco(0,1,1.77,1.59,.18,.61,claro);
  caja(0,1.06,2.056,.29,.039,.025,cromo)
 }
 unir().name=pickup?'Camioneta de labor':'Turismo';
 for(let lado of [-1,1])for(let z of [-1.24,1.24]){
  for(const [ancho,r,c] of [[.217,.35,negro],[.222,.215,crema],[.237,.151,cromo],[.25,.071,metal]]){
   pieza(new T.CylinderGeometry(r,r,ancho,20).rotateZ(Math.PI/2),c,0,0,0)
  }
  for(let j=0;j<6;j++)caja(lado*.12,.114*Math.sin(j*Math.PI/3),.114*Math.cos(j*Math.PI/3),.016,.031,.031,negro);
  const rueda=unir();rueda.position.set(lado*.823,.352,z);ruedas.push(rueda)
 }
 }
 auto.actualizar=(a,piso=0)=>{
  auto.position.set(a.x,piso,a.y);
  auto.conducir?.(a.volante||0);
  auto.rotation.set(a.pitch||0,-a.yaw,a.roll||0,'YXZ');
  for(const rueda of ruedas)rueda.rotation.set(-(a.giro||0)*.35/(rueda.userData.radio||.35),rueda.position.z<0?-(a.volante||0):0,0,'YXZ')
 };
 return auto
}
