// Cada toma mantiene su encuadre y sus créditos. Los puntos de control están en parcelas.js.
const archivosAlzado=['entrerrios-ayuntamiento-2010.jpg','vegaviana-07.jpg','vegaviana-11.jpg','vegaviana-24.jpg'];
const clavesPlaza=i=>i===14?[0]:i===44?[1,2,3]:[];
function fichaAlzado(j,bytes){
 const nombre=['Entrerrios_-_panoramio.jpg','Vegaviana_07.jpg','Vegaviana_11.jpg','Vegaviana_24.jpg'][j];
 const autor=j?'Estevoaei':'Lorenzo Vallés',version=j?'4.0':'3.0';
 return {bytes,nombre,autor,fuente:'https://commons.wikimedia.org/wiki/File:'+nombre,
  licencia:'CC BY-SA '+version,url:'https://creativecommons.org/licenses/by-sa/'+version+'/',
  uso:'Fotografía original con coordenadas de textura adaptadas por Pueblos de Luz. Esta proyección conserva la licencia de la toma.'}
}
async function alzadosGLB(i){
 const fotos=[];
 await Promise.all(clavesPlaza(i).map(async j=>{
  const r=await fetch('fachadas/'+archivosAlzado[j]);
  if(!r.ok)throw Error('Falta la fotografía de fachada');
  fotos[j]=fichaAlzado(j,new Uint8Array(await r.arrayBuffer()))
 }));
 return fotos
}
async function fotosPlaza(i){
 const fotos=[];
 await Promise.all(clavesPlaza(i).map(async j=>{
  const img=new Image();img.src='fachadas/'+archivosAlzado[j];
  try{await img.decode();fotos[j]=img}catch{/* Mantener los huecos interpretados. */}
 }));
 return fotos
}
// La cuadrícula divide cada trapecio en pequeños triángulos. Se comparte entre ambos motores.
function rejillaAlzado(lado,n=5){
 const {q,lamina}=lado;
 const mezclar=(a,u,v)=>a[0].map((x,j)=>((1-u)*x+u*a[1][j])*(1-v)+v*((1-u)*a[3][j]+u*a[2][j]));
 const piezas=[],fila=n+1,nodos=[];
 for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){
  const u=x/n,v=y/n,j=nodos.length;
  nodos.push({p:mezclar(q,u,v),f:mezclar(lamina.uv,u,v)});
  if(x&&y)piezas.push([j-fila-1,j-fila,j],[j,j-1,j-fila-1])
 }
 return {piezas,nodos}
}
function pintarAlzado(ctx,lado,view,screen,n){
 const {nodos,piezas}=lado['uv'+n]??=rejillaAlzado(lado,n);
 const puntos=nodos.map(({p})=>{const t=view(p);return t[2]>.14?screen(t):null});
 for(const [i,j,k] of piezas){
  if(!(puntos[i]&&puntos[j]&&puntos[k]))continue;
  const [x,y]=puntos[i],[r,s]=puntos[j],[z,w]=puntos[k];
  const [u,v]=nodos[i].f,[u1,v1]=nodos[j].f,[u2,v2]=nodos[k].f;
  const det=(u1-u)*(v2-v)-(u2-u)*(v1-v);
  if(!det)continue;
  const a=((r-x)*(v2-v)-(z-x)*(v1-v))/det,b=((s-y)*(v2-v)-(w-y)*(v1-v))/det;
  const c=((z-x)*(u1-u)-(r-x)*(u2-u))/det,d=((w-y)*(u1-u)-(s-y)*(u2-u))/det;
  const cx=(x+r+z)/3,cy=(y+s+w)/3;
  ctx.save();ctx.beginPath();
  for(const [px,py] of [puntos[i],puntos[j],puntos[k]]){
   const f=.64/Math.max(1,Math.hypot(px-cx,py-cy));
   ctx.lineTo(px+(px-cx)*f,py+(py-cy)*f)
  }
  ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,x-a*u-c*v,y-b*u-d*v);
  ctx.drawImage(lado.lamina.imagen,0,0);ctx.restore()
 }
}

async function fotoHilera(){
 const foto=new Image();foto.src='fachadas/vegaviana-19.jpg';
 try{await foto.decode();return foto}catch{return null}
}
// Puntos de control del panel de Vegaviana, foto 19 de Estevoaei (CC BY-SA 4.0).
// Abscisas de la pared alta, alero y puerta, referidas a un origen local de la toma.
const casasVegaviana=[
 [110,271,353,76,102,155,249],[355,528,614,70,95,150,247],
 [616,797,890,58,87,146,246],[894,1076,1179,50,80,155,244],
 [1181,1370,1481,44,74,151,241],[1488,1674,1733,33,68,155,236]
];
function paradaCasas(n){
 const a=Math.atan2(29.3,58.5),x=10.91*n+5.45;
 return {x:-13.8+Math.cos(a)*x-11.6*Math.sin(a),y:-147.8+Math.sin(a)*x+11.6*Math.cos(a),yaw:a,tilt:-.187}
}
