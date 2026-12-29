'use strict';
const palette={
 LCD:[['橄榄绿','#bcca9f','#17211c'],['银灰','#cbc9bd','#222329'],['琥珀','#ffc269','#3d2210'],['冰蓝','#a2daeb','#1b2936'],['薄荷','#94cfbc','#142624']],
 LED:[['红色','#ff4535'],['青色','#39edff'],['绿色','#6af890'],['橙色','#ffad3c'],['蓝色','#538fff']]
};
function rng(seed){
 let s=seed>>>0;
 return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
}
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
const codes=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
function rect(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function lines(c,pts,fill){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()
}
function circle(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
function face(p){
 const chars=p.text.replace('.',''),led=p.mode==='LED',tone=palette[p.mode][p.color],
 t=p.thick,w=p.width,h=148,y=63,step=w+t+p.spacing,sl=p.slant/100,
 first=82+(p.text[0]==='.'?24:0),W=first+step*(chars.length-1)+w+100,H=276;
 const src=canvas(W,H),c=src.getContext('2d',{willReadFrequently:true});
 const bg=led?'#0c1116':tone[1],ink=led?tone[1]:tone[2],cells=[];
 let dot=null;
 c.fillStyle='#22262a';c.fillRect(0,0,W,H);
 const edge=c.createLinearGradient(0,0,0,H);
 ['#666a69','#2c3032','#24262a','#16191e','#424548'].forEach((v,i)=>edge.addColorStop([0,.04,.43,.97,1][i],v));
 rect(c,0,0,W,H,21,edge);rect(c,7,7,W-14,H-14,16,'#111418');
 rect(c,11,12,W-22,H-23,12,'#4a4d50');rect(c,13,12,W-26,H-27,11,'#111416');
 rect(c,18,18,W-36,H-36,8,bg);
 c.save();c.beginPath();c.roundRect(18,18,W-36,H-36,8);c.clip();
 const shade=c.createLinearGradient(0,18,0,H-18);
 shade.addColorStop(0,'#0007');shade.addColorStop(.09,'#0001');shade.addColorStop(.52,'#ffffff09');shade.addColorStop(.96,'#0001');shade.addColorStop(1,'#0004');
 c.fillStyle=shade;c.fillRect(0,0,W,H);
 const loc=(x,v)=>[x+(y+h/2-v)*sl,v];
 function stroke(a,b){
  const [x1,y1]=a,[x2,y2]=b,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),u=t*.40+1.2,bv=t*.43;
  return [[u,0],[u+bv,-t/2],[L-u-bv,-t/2],[L-u,0],[L-u-bv,t/2],[u+bv,t/2]].map(([x,v])=>loc(x1+(x*dx-v*dy)/L,y1+(x*dy+v*dx)/L))
 }
 const parts=[];
 for(let i=0;i<chars.length;i++){
  const x=first+i*step,ch=chars[i],lit=ch==='-'?'g':codes[+ch];
  const pts=[[x,y],[x+w,y],[x+w,y+h/2],[x+w,y+h],[x,y+h],[x,y+h/2]];
  [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[5,2]].forEach(([a,b],j)=>{
   if(ch==='-'&&j!==6)return;
   parts.push({pts:stroke(pts[a],pts[b]),on:lit.includes('abcdefg'[j])})
  });
  cells.push({char:ch,quad:[loc(x-t/2,y-t/2),loc(x+w+t/2,y-t/2),loc(x+w+t/2,y+h+t/2),loc(x-t/2,y+h+t/2)]});
 }
 const pi=p.text.indexOf('.');
 if(pi!==-1) dot=loc(first+step*pi-(step-w)/2,y+h);
 const rd=Math.min(p.dot,(step-w)/2-1);
 function draw(active,col){
  for(const piece of parts)if(piece.on===active)lines(c,piece.pts,col);
  if(active&&dot)circle(c,...dot,rd,col);
  if(!active)for(let i=1;i<chars.length;i++)if(pi!==i)circle(c,...loc(first+step*i-(step-w)/2,y+h),rd,col)
 }
 c.globalAlpha=p.ghost/100;draw(false,ink);c.globalAlpha=1;
 if(led){
  c.shadowColor=ink;c.shadowBlur=26;draw(true,ink);c.shadowBlur=8;draw(true,ink);c.shadowBlur=0;
  c.globalAlpha=.24;draw(true,'white');c.globalAlpha=1
 }else{
  c.shadowColor='#12181055';c.shadowBlur=3;c.shadowOffsetX=1.7;c.shadowOffsetY=2;draw(true,ink);c.shadowColor='transparent';c.shadowOffsetX=c.shadowOffsetY=0;c.shadowBlur=0
 }
 c.fillStyle=ink;c.globalAlpha=.9;c.font='bold 23px Arial';c.textAlign='right';c.fillText(p.unit,W-31,208);
 if(!led){
  c.textAlign='left';c.font='bold 14px Arial';c.fillText(({climate:'ROOM',scale:'NET'})[p.body]||'AUTO',37,48);
  if(['V','A','mV','mA'].includes(p.unit))c.fillText('DC',32,91);
  c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(W-72,33,30,12);c.fillRect(W-41,36,3,6);
  for(let j=0;j<3;j++)c.fillRect(W-69+j*7,36,5,6);
  if(!['scale','climate'].includes(p.body))for(let j=0;j<=50;j++)c.fillRect(37+j*(W-74)/50,244,1.4,j%5? -4:-10)
 }
 c.restore();
 return {src,cells,dot}
}
function defects(src,p){
 const c=src.getContext('2d'),w=src.width,h=src.height;
 c.save();c.beginPath();c.roundRect(18,18,w-36,h-36,8);c.clip();
 if(p.bleed){
  let rand=rng(p.seed+9);c.save();c.translate(w*(.25+rand()*.5),h*.48);c.scale(p.bleed/100,p.bleed/100);
  let pts=Array.from({length:90},(_,i)=>{let a=i*2*Math.PI/90,r=1+.09*Math.sin(a*9)+rand()*.11;return [r*132*Math.cos(a),r*92*Math.sin(a)]});
  c.shadowColor='#602680';c.shadowBlur=9;lines(c,pts,'#140d20');c.restore()
 }
 if(p.crack){
  let rand=rng(p.seed+5);c.save();c.translate(w*(.25+.5*rand()),h*(.25+.5*rand()));
  for(let i=0;i<Math.ceil(17*p.crack/100);i++){
   let a=i*2.4+rand()*.4,x=0,y=0;c.beginPath();c.moveTo(0,0);
   for(let j=0;j<26;j++){
    a+=rand()*.5-.25;x+=Math.cos(a)*(6+rand()*11);y+=Math.sin(a)*(6+rand()*11);c.lineTo(x,y);
    if(rand()<.22){c.lineTo(x+30*Math.cos(a+.7),y+30*Math.sin(a+.7));c.moveTo(x,y)}
   }
   c.strokeStyle='#ffffffaa';c.lineWidth=1;c.shadowColor='#000';c.shadowOffsetY=1.4;c.stroke()
  }c.restore()
 }
 if(p.wet){
  const rand=rng(p.seed+3),base=canvas(w,h);base.getContext('2d').drawImage(src,0,0);
  for(let i=0;i<p.wet*1.3;i++){
   const x=rand()*w,y=rand()*h,r=2+rand()**4*20;
   c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();
   c.drawImage(base,x-r*.65,y-r*.65,r*1.3,r*1.3,x-r,y-r,2*r,2*r);
   const g=c.createRadialGradient(x,y,r*.2,x,y,r);
   g.addColorStop(0,'#ffffff00');g.addColorStop(.85,'#0006');g.addColorStop(1,'#fff6');
   circle(c,x,y,r,g);circle(c,x-.29*r,y-.52*r,.17*r,'#fffd');circle(c,x+.28*r,y+.6*r,.1*r,'#fff9');c.restore()
  }
 }
 if(p.window){
  c.save();c.translate(p.lightX*w/100,h*.45);c.transform(1,-.12,-.35,1,0,0);
  const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#f5fdff');g.addColorStop(1,'#bcd8f666');
  c.globalAlpha=p.window/100;c.filter='blur(4px)';c.fillStyle=g;
  for(let i of [-1,0])for(let j of [-1,0])c.fillRect(i*w*.34+8,j*h*.66+8,w*.34-16,h*.66-16);c.restore()
 }
 if(p.flare){
  const x=w*p.lightX/100,y=h*.45,r=h*(.25+p.flare*.006);
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fff');g.addColorStop(.24,'#fffbe9ee');g.addColorStop(.58,'#ffe3ba4d');g.addColorStop(1,'#fffff500');
  c.globalCompositeOperation='lighter';c.globalAlpha=p.flare/100;circle(c,x,y,r,g);
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  if(p.flare>90){c.fillStyle='rgba(255,255,255,'+((p.flare-90)/10)+')';c.fillRect(0,0,w,h)}
 }
 c.restore();
 if(p.wire){
  const rand=rng(p.seed+4);let x=w*(.25+rand()*.5),dx=(rand()-.5)*w*.6;
  for(let i=0;i<2;i++){
   c.save();c.translate(x+i*28,0);c.transform(1,0,dx/h,1,0,0);
   const r=p.wire*.19+3,g=c.createLinearGradient(-r,0,r,0);
   [0,.32,.67,1].forEach((s,j)=>g.addColorStop(s,(i?['#540d0d','#e34b38','#ab221c','#41080a']:['#0c0a0a','#515154','#212226','#050609'])[j]));
   c.shadowBlur=10;c.shadowColor='#000a';c.shadowOffsetX=8;c.fillStyle=g;c.fillRect(-r,0,r*2,h);c.restore()
  }
 }
}

function render(p,clean=false){
 if(clean)p={...p,yaw:0,pitch:0,roll:0,noise:0,blur:0,ghost:0,window:0,flare:0,wet:0,wire:0,crack:0,bleed:0,wave:0,shake:0,rolling:0};
 const {src:screen,cells,dot}=face(p),W=800,H=420;
 defects(screen,p);
 const body=housing(screen,p,clean),{src,radius}=body,w=src.width,h=src.height;
 const input=src.getContext('2d').getImageData(0,0,w,h).data;
 const out=canvas(W,H),ctx=out.getContext('2d'),frame=ctx.createImageData(W,H),pixels=frame.data;
 const cam=camera(w,h,p,W,H,body.depth);
 const {ax,ay,bx,by,dx,dy,scale,fx,fy,fz,shift}=cam;
 const map=([x,y])=>cam.map([x+body.left,y+body.top]);
 const back=canvas(W,H),bc=back.getContext('2d');
 bc.fillStyle=ramp(bc,0,0,0,H,'#353a40','#161a1d');bc.fillRect(0,0,W,H);
 shell(bc,body,cam);
 const background=bc.getImageData(0,0,W,H).data;
 let random=rng(p.seed+7);
 const shiftY=Float32Array.from({length:W},(_,i)=>shift(i));
 for(let j=0,k=0;j<H;j++){
  const scan=1-(p.rolling/100)*Math.min(1,Math.max(0,Math.sin(j*.065)*7+.5));
  for(let i=0;i<W;i++,k+=4){
   const X=(i-W/2)/scale,Y=(j-H/2-shiftY[i])/scale, U=X*fz-fx,V=Y*fz-fy,
    A=ax-dx*X,B=bx-dy*X,C=ay-dx*Y,D=by-dy*Y,det=A*D-B*C,
    x=(U*D-B*V)/det+w/2,y=(A*V-U*C)/det+h/2;
   const noise=(random()+random()-1)*(2+p.noise*.62);
   const rx=Math.max(0,Math.abs(x-w/2)-w/2+radius),ry=Math.max(0,Math.abs(y-h/2)-h/2+radius);
   if(x>=0&&x<w-1&&y>=0&&y<h-1&&rx*rx+ry*ry<=radius*radius){
    const l=x|0,t=y|0,u=x-l,v=y-t,n=(l+w*t)*4,m=n+w*4;
    for(let b=0;b<3;b++)pixels[k+b]=((input[n+b]*(1-u)+input[n+4+b]*u)*(1-v)+(input[m+b]*(1-u)+input[m+4+b]*u)*v)*scan+noise
   }else{
    for(let b=0;b<3;b++)pixels[k+b]=background[k+b]+noise
   }
   pixels[k+3]=255
  }
 }
 ctx.putImageData(frame,0,0);
 if(p.blur||p.shake){
  const tmp=canvas(W,H);tmp.getContext('2d').drawImage(out,0,0);
  ctx.save();ctx.filter='blur('+(p.blur*.045)+'px)';ctx.drawImage(tmp,0,0);
  if(p.shake)for(let i=1;i<=8;i++){ctx.globalAlpha=1/(i+1);ctx.drawImage(tmp,i*p.shake*.04,i*p.shake*.014)}
  ctx.restore()
 }
 const status=p.flare===100?'reject':(p.flare>42||p.ghost>28||p.wire||p.bleed||p.wet>30||p.crack>36||p.shake>32||p.rolling>55||p.blur>53||Math.abs(p.yaw)>56||Math.abs(p.pitch)>50||Math.abs(p.roll)>40||p.window>65||p.wave>40||p.noise>65)?'review':'synthetic';
 const meta={target:p.text,expected:status==='synthetic'?p.text:null,status,width:W,height:H,display:p.mode,unit:p.unit,seed:p.seed,
 chars:cells.map(d=>({char:d.char,quad:d.quad.map(map)})),dot:dot?map(dot):null,settings:{...p}};
 return {image:out,meta}
}
function annotate(ctx,d){
 ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#18ffbe';ctx.shadowColor='black';ctx.shadowBlur=2;
 for(let {quad} of d.chars){ctx.beginPath();quad.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.stroke()}
 if(d.dot){ctx.beginPath();ctx.strokeStyle='#ff4cba';ctx.arc(...d.dot,11,0,Math.PI*2);ctx.stroke()}
 ctx.restore()
}
