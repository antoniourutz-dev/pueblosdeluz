// Esqueleto local de la persona que hace la visita. No representa a ningún colono concreto.
function postura(a){
 const parts=[],t=a.phase,w=a.stride,up=.019*(1-Math.cos(t*2))*w;
 const point=(x,y,z)=>[x,y,z],seg=(p,q,rx,ry,c,r=1)=>parts.push({p,q,rx,ry,c,r});
 const body=(lo,hi,x,y,z,c,r=1)=>seg([0,0,lo],[0,z,hi],x,y,c,r);
 const shirt='#45757c',cloth='#315861',skin='#c5845e',leg='#564537',boot='#382820';
 body(.78+up,.98+up,.162,.116,0,leg,.93);
 body(.94+up,1.05+up,.157,.117,0,shirt,1.09);
 body(1.05+up,1.39+up,.168,.126,.024,shirt,1.25);
 body(1.39+up,1.5+up,.215,.144,.012,shirt,.51);
 body(.937+up,.978+up,.165,.122,0,'#5a331e');
 body(1.478+up,1.532+up,.106,.097,.012,cloth,1.09);
 body(1.67+up,1.693+up,.213,.212,.005,'#967041',.95);
 body(1.46+up,1.57+up,.071,.074,.025,skin);
 body(1.53+up,1.67+up,.082,.092,.032,skin,1.22);
 body(1.65+up,1.77+up,.103,.112,.02,'#49362d',.87);
 body(1.69+up,1.709+up,.205,.211,.005,'#ba9057',1.05);
 body(1.704+up,1.814+up,.124,.135,.015,'#d7ad6e',.76);
 body(1.713+up,1.742+up,.126,.133,.008,'#62432c',.97);
 for(const side of [-1,1]){
  const swing=side*Math.sin(t)*w,lift=Math.max(0,side*Math.cos(t))*w;
  const hip=point(side*.087,0,.865+up),ankle=point(side*.093,.275*swing,.092+.135*lift);
  const reach=ankle[1],drop=hip[2]-ankle[2],d=Math.hypot(reach,drop),flex=Math.sqrt(Math.max(0,.413**2-(d/2)**2));
  const knee=point(side*.095,reach*.5+flex*drop/d,(hip[2]+ankle[2])*.5+flex*reach/d);
  seg(hip,knee,.081,.099,leg,.74);seg(knee,ankle,.064,.071,'#594938',.78);
  seg([ankle[0],ankle[1]-.06,ankle[2]-.033],[ankle[0],ankle[1]+.171,ankle[2]-.044],.061,.056,boot,.87);
  const shoulder=point(side*.197,.026-.045*swing,1.416+up),elbow=point(side*.242,-.161*swing,1.138+up+.035*swing*swing),hand=point(side*.212,.086-.29*swing,.88+up+.105*swing*swing);
  const mid=(b,c,k)=>b.map((v,j)=>v+(c[j]-v)*k);
  // Manga remangada y pliegues que siguen las articulaciones.
  seg(shoulder,mid(shoulder,elbow,.91),.082,.088,cloth,.79);
  seg(mid(shoulder,elbow,.82),elbow,.071,.075,'#527d7e',.94);
  seg(mid(elbow,shoulder,.05),mid(elbow,hand,.11),.056,.059,skin,.94);
  seg(mid(hip,knee,.87),mid(knee,ankle,.095),.065,.077,'#503e32',.98);
  seg(mid(knee,ankle,.83),mid(knee,ankle,.96),.059,.063,'#48382e');
  seg([ankle[0],ankle[1]-.06,ankle[2]-.07],[ankle[0],ankle[1]+.171,ankle[2]-.076],.063,.028,'#201e1a',.91);
  seg([side*.099,.018,1.56+up],[side*.1,.024,1.625+up],.022,.028,skin,.85);
  seg([side*.133,-.082,.944+up],[side*.133,-.089,.985+up],.016,.016,'#946d42');
  seg([side*.084,-.116,1.024+up],[side*.095,-.121,1.372+up],.009,.008,'#355d62');
  seg([side*.05,-.077,1.43+up],[side*.187,-.065,1.393+up],.016,.015,shirt);

  seg(elbow,hand,.055,.057,skin,.6);
  seg(hand,[hand[0],hand[1]+.025,hand[2]-.104],.039,.044,skin,.88)
 }
 return parts
}
function pintarPersona(a,view,face,level){
 const c=Math.cos(a.yaw),s=Math.sin(a.yaw),world=([x,y,z])=>[a.x+x*c+y*s,a.y+x*s-y*c,z];
 const parts=postura(a);
 const ground=p=>{let [x,y,z]=world(p);return [x+.72*z,y+.44*z,.015]};
 for(const {p,q,rx} of parts){
  if(rx<.045)continue;
  const A=ground(p),B=ground(q),d=Math.hypot(B[0]-A[0],B[1]-A[1])||1;
  const dx=(B[1]-A[1])*rx/d,dy=-(B[0]-A[0])*rx/d;
  face([[A[0]-dx,A[1]-dy,0],[A[0]+dx,A[1]+dy,0],[B[0]+dx,B[1]+dy,0],[B[0]-dx,B[1]-dy,0]],'#241f183c')
 }
 const faces=[],steps=level===0?5:level===1?7:12,step=Math.PI*2/steps;
 for(let {p,q,rx,ry,c:col,r} of parts){
  if(level===0&&rx<.04)continue;
  let y=q[1]-p[1],z=q[2]-p[2],n=Math.hypot(y,z)||1;y/=n;z/=n;
  const ring=(pt,m)=>Array.from({length:steps},(_,k)=>{
   const u=Math.cos(k*step)*rx*m,v=Math.sin(k*step)*ry*m;
   return world([pt[0]+u,pt[1]+v*z,pt[2]-v*y])
  });
  const A=ring(p,1),B=ring(q,r);
  function polygon(poly,l){
   const f='#'+col.slice(1).match(/../g).map(t=>Math.round(parseInt(t,16)*l).toString(16).padStart(2,'0')).join('');
   faces.push([poly,f,poly.reduce((d,v)=>d+view(v)[2]/poly.length,0)])
  }
  polygon(B,1.08);polygon(A,.67);
  for(let k=0;k<steps;k++){
   let j=(k+1)%steps;polygon([A[k],A[j],B[j],B[k]],.84+.21*Math.cos(k*step+a.yaw+2.6))
  }
 }
 for(const [p,col] of faces.sort((x,y)=>y[2]-x[2]))face(p,col)
}
function seguirPersona(cam,phase,stride,blocked){
 const u=Math.sin(cam.yaw),v=-Math.cos(cam.yaw);
 let d=0;
 for(let a=.1;a<=4.21;a+=.15){
  const x=cam.x-u*a,y=cam.y-v*a;
  if(blocked(x,y)||blocked(x+v*.2,y-u*.2)||blocked(x-v*.2,y+u*.2))break;
  d=a
 }
 // Al arrimarse a una pared se acerca la cámara y se oculta la figura si ya no hay espacio.
 d=Math.max(0,d-.12);
 if(d<1.38)return cam;
 return {...cam,x:cam.x-u*d,y:cam.y-v*d,z:1.55+d*.18,tilt:clamp(cam.tilt+.15,-.055,.44),avatar:{x:cam.x,y:cam.y,yaw:cam.yaw,phase,stride}}
}
