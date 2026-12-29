'use strict';
// Width allowance, top and bottom rails, radius, depth, finish.
const bodies = {
 module: [0,0,0,20,32,'#40454b'],
 field: [104,69,104,48,112,'#efa91e'],
 bench: [206,56,60,19,196,'#abb2b8'],
 panel: [138,34,34,12,96,'#484f57'],
 climate: [76,54,112,57,74,'#e1ded5'],
 scale: [102,46,94,32,90,'#288290']
};
function ramp(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
 return g
}
function housing(screen,p,clean){
 const kind=p.body||'module', [extra,top,bottom,radius,depth,color]=bodies[kind];
 const sw=screen.width,sh=screen.height;
 const w=extra+Math.max(sw,extra?462:0),h=sh+top+bottom;
 const left=(w-extra-sw)/2+(kind==='bench'?33:extra/2);
 const src=canvas(w,h),c=src.getContext('2d',{willReadFrequently:true});
 const dark='#242930',white='#f4f5ed';
 function label(text,x,y,size,ink=dark,align='left'){
  c.textAlign=align;c.fillStyle=ink;c.font='bold '+size+'px Arial';c.fillText(text,x,y)
 }
 function screw(x,y){
  circle(c,x,y,13,'#ffffff55');circle(c,x,y-1,12,'#141719');
  circle(c,x,y-1,9,ramp(c,x-6,y-6,x+5,y+6,'#f0ede6','#666b71','#b1b5b6'));
  c.save();c.translate(x,y-1);c.rotate(Math.sin(x*y));c.fillStyle='#252725';
  c.fillRect(-6,-1.6,12,3.2);c.fillRect(-1.6,-6,3.2,12);c.restore()
 }
 function key(x,y,width,name,base,ink=white){
  rect(c,x-3,y-3,width+6,49,14,'#0009');rect(c,x,y,width,44,11,'#171c20');
  rect(c,x,y,width,39,10,base);
  rect(c,x+1,y+1,width-2,37,9,ramp(c,0,y,0,y+38,'#fff5','#fff1','#0002'));
  label(name,x+width/2,y+26,16,ink,'center')
 }
 if(extra){
  rect(c,0,0,w,h,radius,color);
  rect(c,0,0,w,h,radius,ramp(c,0,0,0,h,'#fffb','#fff1','#0000','#0002','#0006'));
  rect(c,5,6,w-10,h-15,radius-4,color);
  if(kind==='field'){
   rect(c,27,16,w-54,h-39,32,'#34383b');
   rect(c,31,21,w-62,h-49,28,ramp(c,0,0,w,h,'#555b5f','#22272b','#393e42'));
   label('DMM   /   6000',56,53,21,'#ffbe32');
   label('TRUE RMS',w-54,51,16,white,'right');
   for(let x of [4,w-24])for(let i=0;i<13;i++)rect(c,x,78+i*24,20,11,4,'#60340066');
   ['HOLD','RANGE','MIN MAX','REL'].forEach((s,i)=>key(59+i*(w-118)/4,h-84,(w-156)/4,s,i?'#50565a':'#f7b92f',i?white:dark))
  }else if(kind==='bench'){
   label('LAB   /   804',36,40,23);label('DIGITAL METER',w-34,38,17,dark,'right');
   rect(c,w-153,top,125,sh,10,'#747c83');
   const x=w-91,y=top+102;
   for(let i=0;i<21;i++){
    c.save();c.translate(x,y);c.rotate((i-10)*.24);
    c.fillStyle=white;c.fillRect(-1,-59,2,i%5?6:10);c.restore()
   }
   circle(c,x+3,y+6,47,'#35393e');circle(c,x,y,47,ramp(c,x-44,y-38,x+42,y+36,'#fff','#83898e','#e0e3e4'));
   circle(c,x,y,39,'#343a40');circle(c,x,y,36,'#484e54');
   rect(c,x-3,y-36,6,20,2,'#fcac38');
   key(x-43,top+195,86,'SET','#354354');
   for(let i=0;i<14;i++)rect(c,38+i*15,h-41,8,21,4,'#303539')
  }else if(kind==='panel'){
   rect(c,7,7,w-14,h-14,7,ramp(c,0,0,w,h,'#595e63','#212326','#35393c'));
   for(const x of [34,w-34])for(const y of [36,h-36])screw(x,y);
   for(let i=0;i<8;i++)rect(c,22,102+i*18,24,7,3,'#17191b');
   ['HI','OK','LO'].forEach((s,i)=>{
    circle(c,w-35,98+61*i,7,i===1?'#93e881':'#121715');
    label(s,w-35,124+61*i,13,white,'center')
   })
  }else if(kind==='climate'){
   label('C L I M A T E',w/2,39,18,'#666a69','center');
   ['−','MODE','+'].forEach((s,i)=>key(w/2-164+i*117,h-83,94,s,'#f6f5ee',dark))
  }else{
   rect(c,15,13,w-30,h-30,22,'#16404b');
   label('WEIGH   /   300',49,37,17,white);
   ['ZERO','TARE','UNIT','ON/OFF'].forEach((s,i)=>key(54+i*(w-104)/4,h-74,(w-144)/4,s,i===3?'#be493a':'#368ba2'))
  }
  rect(c,4,4,w-8,h-9,radius-3,ramp(c,0,0,w,h,'#ffffff25','#0000','#0002'));
  rect(c,left-5,top-5,sw+10,sh+11,24,'#fff4');
  rect(c,left-5,top-7,sw+10,sh+11,24,'#101316');
 }
 c.drawImage(screen,left,top);
 if(!clean&&p.flare!==100){
  c.save();c.beginPath();c.roundRect(left+18,top+18,sw-36,sh-36,8);c.clip();
  const u=Math.sin(p.yaw*Math.PI/180),v=Math.sin(p.pitch*Math.PI/180);
  const x=left+sw*(.15+.83*u+.34*v),y=top+sh*.5;
  const g=ramp(c,x-sw*.38,y,x+sw*.38,y+sh*.44,'#fff0','#d9f1ff08','#ffffff38','#ffffff16','#fff0');
  c.globalAlpha=.45+.55*Math.abs(u);c.fillStyle=g;c.fillRect(left,top,sw,sh);
  c.shadowColor='#000c';c.shadowBlur=13;c.shadowOffsetX=-u*17;c.shadowOffsetY=8+v*17;
  c.strokeStyle='#161922';c.lineWidth=22;c.strokeRect(left+6,top+6,sw-12,sh-12);c.restore()
 }
 return {kind,src,left,top,radius,depth,color}
}
