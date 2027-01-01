// Modelo local aproximado de elevaciones, anclado a las curvas BTN 0201 del IGN.
// Solo se aplica a la escena contemporánea. Las ortofotos históricas no se deforman con la topografía de hoy.
function generarRelieve(src){
 const N=97,half=1700,step=2*half/(N-1),len=N*N,fix=new Float32Array(len),hits=new Uint16Array(len);
 let samples=new Set(),a=new Float32Array(len),b=new Float32Array(len),sum=0,n=0;
 for(const {p,attr} of src.relief||[]){
  const h=Number(attr.cota_0201);if(!Number.isFinite(h)||h<10||h>2600)continue;
  for(let k=1;k<p.length;k++){
   let [x,y]=p[k-1],du=p[k][0]-x,dv=p[k][1]-y,steps=Math.max(1,Math.ceil(Math.hypot(du,dv)/19));
   for(let j=0;j<=steps;j++){
    let u=Math.round((x+du*j/steps+half)/step),v=Math.round((y+dv*j/steps+half)/step);if(u<0||u>=N||v<0||v>=N)continue;
    let pos=u+N*v;fix[pos]+=h;hits[pos]++;samples.add(h)
   }
  }
 }
 if(samples.size<2)return null;
 for(let j=0;j<len;j++)if(hits[j]){fix[j]/=hits[j];sum+=fix[j];n++}
 if(n<15)return null;
 // Extensión desde las celdas que tienen cota, seguida de una relajación laplaciana con anclaje.
 let queue=new Int32Array(len),last=0;
 for(let j=0;j<len;j++)if(hits[j]){a[j]=fix[j];queue[last++]=j}
 for(let k=0;k<last;k++){
  const t=queue[k],x=t%N;
  for(const z of [x?t-1:-1,x<N-1?t+1:-1,t-N,t+N])if(z>=0&&z<len&&!a[z]){a[z]=a[t];queue[last++]=z}
 }
 for(let turn=0;turn<90;turn++){
  for(let j=0;j<len;j++){
   let u=j%N,val=(a[u?j-1:j]+a[u<N-1?j+1:j]+a[j<N?j:j-N]+a[j>=len-N?j:j+N])*.25;
   b[j]=hits[j]?(val+fix[j]*3)*.25:val
  }
  let tmp=a;a=b;b=tmp
 }
 // Las superficies de agua extensas se aplanan para que la interpolación de las orillas no genere lomas sobre el embalse.
 const lakes=src.water.filter(w=>!w.line&&w.kind.includes('embalse'));
 if(lakes.length){
  let levels=[],inside=[];
  for(let j=0;j<len;j++){
   let x=(j%N)*step-half,y=Math.floor(j/N)*step-half;
   if(lakes.some(lake=>inShape(lake.p,x,y))){inside.push(j);levels.push(a[j])}
  }
  levels.sort((a,b)=>a-b);for(let j of inside)a[j]=levels[Math.floor(levels.length*.35)]
 }
 const avg=sum/n;
 for(let j=0;j<len;j++)a[j]-=avg;
 const height=(x,y)=>{
  let u=clamp((x+half)/step,0,N-1.00001),v=clamp((y+half)/step,0,N-1.00001),idx=Math.floor(u)+Math.floor(v)*N;
  u-=Math.floor(u);v-=Math.floor(v);
  return (a[idx]*(1-u)+a[idx+1]*u)*(1-v)+(a[idx+N]*(1-u)+a[idx+N+1]*u)*v
 };
 let points=[];
 for(let j=0;j<len;j++){
  const v=(j/N)|0,u=j%N;
  points.push([u*step-half,v*step-half,a[j],u*2047/(N-1),v*2047/(N-1)])
 }
 // Las dos mallas comparten vértices. La ligera es para el movimiento.
 const light=points.filter((_,k)=>k%N%2===0&&Math.floor(k/N)%2===0);
 return {height,points,N,avg,light:{points:light,N:1+(N-1)/2}}
}
// Rasterización de la malla con textura corregida en perspectiva y búfer de profundidad.
function pintarTerreno(model,buf,tex,view,screen,W,H,zbuf,tilt,focal,fine=null){
 const w=buf.width,h=buf.height,px=new Uint32Array(buf.data.buffer),kx=w/W,ky=h/H;
 const near=model.cerca?.12:1;
 const pavimento=model.cerca&&fine?(model.rural?granoCampo():granoPiedra()):null;
 const rapido=model.cerca&&model.level<2;
 const projected=model.projected??=model.points.map(()=>new Float64Array(10));
 for(let k=0;k<projected.length;k++){
  const p=model.points[k],q=view(p),s=screen(q),d=q[2],r=projected[k];
  r[0]=s[0]*kx;r[1]=s[1]*ky;r[2]=d;r[3]=1/d;r[4]=p[3]/d;r[5]=p[4]/d;r[6]=q[0];r[7]=q[1];r[8]=p[3];r[9]=p[4]
 }
 zbuf.fill(0);
 let start=clamp(Math.round(h/2-focal*Math.tan(tilt)*ky),0,h);
 px.fill(0xffc7e0e2,start*w);px.fill(0,0,start*w);
 function triangle(A,B,C){
  if(A[2]<near||B[2]<near||C[2]<near){
   // La cámara al nivel de la coronación corta varias celdas del MDT.
   // Recortar en 3D antes de dividir por la profundidad evita huecos junto al muro.
   if(A[2]<near&&B[2]<near&&C[2]<near)return;
   const poly=[A,B,C],cut=[];
   for(let j=0;j<3;j++){
    const a=poly[j],b=poly[(j+1)%3];
    if(a[2]>=near)cut.push(a);
    if((a[2]<near)===(b[2]<near))continue;
    const t=(near-a[2])/(b[2]-a[2]),at=k=>a[k]+(b[k]-a[k])*t;
    const p=screen([at(6),at(7),near]);
    cut.push([p[0]*kx,p[1]*ky,near,1/near,at(8)/near,at(9)/near])
   }
   for(let k=2;k<cut.length;k++)triangle(cut[0],cut[k-1],cut[k]);
   return
  }
  let left=Math.max(0,Math.ceil(Math.min(A[0],B[0],C[0]))),right=Math.min(w-1,Math.floor(Math.max(A[0],B[0],C[0])));
  let top=Math.max(0,Math.ceil(Math.min(A[1],B[1],C[1]))),bot=Math.min(h-1,Math.floor(Math.max(A[1],B[1],C[1])));
  if(right<left||bot<top)return;
  let den=cross2(A,B,C);if(Math.abs(den)<.002)return;
  let dx=(B[1]-C[1])/den,dy=(C[1]-A[1])/den;
  for(let y=top;y<=bot;y++){
   let u=((B[1]-C[1])*(left-C[0])+(C[0]-B[0])*(y-C[1]))/den;
   let v=((C[1]-A[1])*(left-C[0])+(A[0]-C[0])*(y-C[1]))/den;
   for(let x=left,j=left+y*w;x<=right;x++,j++,u+=dx,v+=dy){
    const t=1-u-v;if(u<-.00001||v<-.00001||t<-.00001)continue;
    const inv=A[3]*u+B[3]*v+C[3]*t;if(inv<=zbuf[j])continue;
    const z=1/inv;
    let tx=(A[4]*u+B[4]*v+C[4]*t)*z,ty=(A[5]*u+B[5]*v+C[5]*t)*z;
    let val=tex[((ty|0)<<11)+(tx|0)];
    if(fine&&tx>=896&&ty>=896&&tx<1152&&ty<1152)val=fine[Math.floor((ty-896)*6.25)*1600+Math.floor((tx-896)*6.25)];
    if(rapido&&pavimento&&z<24&&tx>896&&ty>896&&tx<1152&&ty<1152){
     const u=(tx-896)*106.25,v=(ty-896)*106.25;
     const r=val&255,g=(val>>8)&255,b=(val>>16)&255;
     const ratio=(24-z)*.035;
     const k=model.rural?0:r+4>g?ratio:ratio*.08;
     const noise=pavimento[((v&255)<<8)+(u&255)]*ratio;
     val=0xff000000|Math.max(0,Math.min(255,r+(175-r)*k+noise))|
      (Math.max(0,Math.min(255,g+(163-g)*k+noise))<<8)|(Math.max(0,Math.min(255,b+(146-b)*k+noise))<<16)
    }else if(pavimento&&!rapido&&z<26&&tx>896&&ty>896&&tx<1151.84&&ty<1151.84){
     const u=(tx-896)*6.25,v=(ty-896)*6.25,i=(u|0)+1600*(v|0);
     const p=u%1,q=v%1,du=1-p,dv=1-q;
     const a=fine[i],b=fine[i+1],c=fine[i+1600],d=fine[i+1601];
     const red=(((a&255)*du+(b&255)*p)*dv+((c&255)*du+(d&255)*p)*q);
     const green=(((a>>8&255)*du+(b>>8&255)*p)*dv+((c>>8&255)*du+(d>>8&255)*p)*q);
     const blue=(((a>>16&255)*du+(b>>16&255)*p)*dv+((c>>16&255)*du+(d>>16&255)*p)*q);
     const factor=Math.min(1,(26-z)*.060);
     const texel=pavimento[(((v*17)|0)&255)*256+(((u*17)|0)&255)];
     const k=model.rural?0:factor*Math.min(.75,Math.max(0,(6+red-green)*.095));
     const g=texel*factor*(model.rural?.91:k+.12);
     val=0xff000000|Math.max(0,Math.min(255,red+(177-red)*k+g))|(Math.max(0,Math.min(255,green+(163-green)*k+g))<<8)|(Math.max(0,Math.min(255,blue+(143-blue)*k+g))<<16)
    }
    if(z>610){let fade=Math.min(1,(z-610)/1050),l=1-fade;val=0xff000000|((val&255)*l+226*fade)|(((val>>8&255)*l+224*fade)<<8)|(((val>>16&255)*l+199*fade)<<16)}
    px[j]=val;zbuf[j]=inv
   }
  }
 }
 const N=model.N;
 for(let j=0;j<N*(N-1);j++)if(j%N<N-1){
  const A=projected[j],B=projected[j+1],C=projected[j+N],D=projected[j+N+1];
  if(A[2]<near&&B[2]<near&&C[2]<near&&D[2]<near)continue;
  triangle(A,B,C);triangle(B,D,C)
 }
}

let baldosa;
function granoPiedra(){
 if(baldosa)return baldosa;
 baldosa=new Int8Array(65536);
 let seed=2131;
 for(let v=0;v<256;v++)for(let u=0;u<256;u++){
  const y=v>>4,x=(u+(y%2)*16)&255;
  seed=seed*16807%2147483647;
  const tono=(Math.sin(y*17+(x>>5)*.8)*9+Math.cos((x>>5)*4+2*y)*3);
  const junta=v%16===0||x%32===0?-33:v%16===1||x%32===1?10:0;
  baldosa[v*256+u]=tono+junta+seed/2147483647*23-12
 }
 return baldosa
}

let hierba;
function granoCampo(){
 if(hierba)return hierba;
 let s=14547;const rnd=()=>((s=s*16807%2147483647)/2147483647);
 hierba=new Int8Array(65536);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const u=x*Math.PI/128,v=y*Math.PI/128;
  hierba[x+256*y]=(rnd()-.5)*43+5*Math.sin(3*u+4*v)+7*Math.cos(9*u-5*v)+4*Math.cos(19*v+8*u)
 }
 return hierba
}
