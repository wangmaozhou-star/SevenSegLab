'use strict';
const rad=Math.PI/180;
function orientation({yaw,pitch,roll}){
 const a=yaw*rad,b=pitch*rad,z=roll*rad,C=Math.cos,S=Math.sin;
 return [
  [C(a)*C(z)-S(b)*S(a)*S(z),-C(b)*S(z),S(a)*C(z)+S(b)*C(a)*S(z)],
  [C(a)*S(z)+S(b)*S(a)*C(z), C(b)*C(z),S(a)*S(z)-S(b)*C(a)*C(z)],
  [-C(b)*S(a),S(b),C(b)*C(a)]
 ]
}
function trackball(e,box){
 const r=Math.min(box.width*.45,box.height*.68);
 const x=(e.clientX-box.left-box.width/2)/r,y=(e.clientY-box.top-box.height/2)/r;
 const d=x*x+y*y,z=d<.5?Math.sqrt(1-d):.5/Math.sqrt(d);
 const len=Math.hypot(x,y,z);
 return [x/len,y/len,-z/len]
}
function orbit(start,end,initial){
 // Shortest rotation between two points on the virtual trackball.
 const [a,b,c]=start,[x,y,z]=end;
 const u=b*z-c*y,v=c*x-a*z,w=a*y-b*x,t=1/(1+a*x+b*y+c*z);
 const delta=[
  [1-t*(v*v+w*w),t*u*v-w,t*u*w+v],
  [t*v*u+w,1-t*(u*u+w*w),t*v*w-u],
  [t*w*u-v,t*w*v+u,1-t*(u*u+v*v)]
 ];
 const m=delta.map(row=>[0,1,2].map(i=>row.reduce((s,k,j)=>s+k*initial[j][i],0)));
 const yaw=Math.atan2(-m[2][0],m[2][2])/rad;
 const pitch=Math.asin(Math.min(1,Math.max(-1,m[2][1])))/rad;
 const roll=Math.atan2(-m[0][1],m[1][1])/rad;
 return {yaw,pitch,roll}
}
function camera(w,h,p,W,H,depth){
 const [[ax,bx,cx],[ay,by,cy],[az,bz,cz]]=orientation(p);
 const dz=depth/2;
 // Keep the lens in front of the display plane at compound grazing angles.
 const k=Math.min(p.depth/100/(Math.max(w,h)*1.65),.82*cz/dz);
 const wave=p.wave/100*H*.12,shift=x=>wave*Math.sin(x*7/W);
 // A fixed pivot and nominal distance. Only back off to avoid clipping.
 let scale=Math.min((W-66)/w,(H-56-2*wave)/h);
 function project(x,y,z){
  const f=1/(1+k*(az*x+bz*y+cz*z));
  return [(ax*x+bx*y+cx*z)*f,(ay*x+by*y+cy*z)*f]
 }
 for(const x of [-w/2,w/2])for(const y of [-h/2,h/2])for(const z of [-dz,dz]){
  const [X,Y]=project(x,y,z);
  scale=Math.min(scale,(W/2-14)/Math.abs(X),(H/2-14-wave)/Math.abs(Y))
 }
 function point(x,y,z){
  const [X,Y]=project(x-w/2,y-h/2,z-dz),sx=W/2+X*scale;
  return [sx,H/2+Y*scale+shift(sx)]
 }
 const map=([x,y])=>point(x,y,0).map(v=>Math.round(v*100)/100);
 return {map,point,ax,ay,bx,by,dx:k*az,dy:k*bz,scale,shift,
  side:Math.abs(az)>k*w/2?-Math.sign(az):0,fx:-cx*dz,fy:-cy*dz,fz:1-k*cz*dz}
}
// Project rounded cross-sections of the case, including the rear lip and seam.
function shell(ctx,body,cam){
 const {src:{width:w,height:h},depth,radius,color}=body;
 const rim=[];
 for(let i=0;i<4;i++){
  const x=i===0||i===3?w-radius:radius,y=i<2?h-radius:radius;
  for(let j=0;j<=8;j++){
   const angle=(i+j/8)*Math.PI/2;
   rim.push([x+radius*Math.cos(angle),y+radius*Math.sin(angle)])
  }
 }
 const points=[];
 rim.forEach(([x,y],i)=>{
  const [u,v]=rim[(i+1)%rim.length],steps=Math.ceil(Math.hypot(u-x,v-y)/28);
  for(let j=0;j<steps;j++)points.push([x+(u-x)*j/steps,y+(v-y)*j/steps])
 });
 const paint=(z,fill)=>{
  ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(...cam.point(x,y,z));
  ctx.closePath();ctx.fillStyle=fill;ctx.fill()
 };
 const [r,g,b]=color.slice(1).match(/../g).map(s=>parseInt(s,16));
 const tone=n=>'rgb('+[r,g,b].map(x=>Math.round(x*n)).join(',')+')';
 ctx.save();ctx.shadowColor='#000b';ctx.shadowBlur=19;ctx.shadowOffsetY=9;
 paint(depth,'#131619');ctx.restore();
 const gradient=ramp(ctx,0,50,150,420,tone(.93),tone(.64),tone(.35));
 for(let z=depth;z>=0;z-=Math.max(2,depth/42)){
  const t=z/depth;
  paint(z,t>.95||t>.38&&t<.415?'#17191c':t>.41&&t<.44?tone(.9):gradient)
 }
 if(cam.side){
  const x=cam.side>0?w:0;
  const sidePoint=(y,t)=>cam.point(x,y,depth*t);
  const rib=(y,h,t,u,ink)=>lines(ctx,[sidePoint(y,t),sidePoint(y+h,t),sidePoint(y+h,u),sidePoint(y,u)],ink);
  const grip=body.kind==='field';
  const count=grip?13:body.kind==='bench'?16:body.kind==='climate'?9:0;
  for(let i=0;i<count;i++){
   const y=h*(.18+i*.64/count);
   rib(y,grip?10:7,.46,.88,'#ffffff50');
   rib(y-2,grip?10:7,.46,.88,grip?'#39190099':'#121519d9')
  }
 }
 paint(0,tone(.8))
}
