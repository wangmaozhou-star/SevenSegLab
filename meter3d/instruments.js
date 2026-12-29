'use strict';
const devices={
 field:{screen:display,group:meter,name:'SL–62',unit:'V',read:'12.86',x:0,y:51,z:25,width:69,zoom:93},
 bench:{name:'BX–410',unit:'V',read:'5.032',x:-18,y:5,z:30,width:94,zoom:89},
 panel:{name:'PX–48',unit:'A',read:'0.873',x:0,y:1,z:22,width:95,zoom:106},
 climate:{name:'TH–20',unit:'°C',read:'23.6',x:0,y:15,z:9,width:74,zoom:126},
 scale:{name:'WS–15',unit:'kg',read:'1.250',x:0,y:10,z:18,width:96,zoom:101}
};
const mint=finish(0x177c82),shellWhite=finish(0xeee9dc,.43),metallic=finish(0x9da4a9,.41,.45);
for(const m of [mint,shellWhite,metallic])applyPatina(m,false);
function createInstrument(kind){
 const d=devices[kind],g=d.group=new T.Group();world.add(g);
 const {x,y,z,width:w}=d,h=w*34/69;
 function slab(X,Y,Z,W,H,D,R,m,b){return box(X,Y,Z,W,H,D,R,m,b,g)}
 function mark(X,Y,Z,W,s,size,col){legend(X,Y,Z,W,6,s,size,col,g)}
 function key(X,Y,W,text,m,ink){
  slab(X,Y,z+.25,W+1.5,10.5,1,3,rubber,.4);
  slab(X,Y,z+1.7,W,9.3,3.3,3,m,1);
  mark(X,Y,z+3.42,W,text,2.65,ink)
 }
 function screwAt(X,Y,Z){
  cyl(X,Y,Z,2.9,.7,rubber,g);cyl(X,Y,Z+.42,2.35,.62,steel,g);
  for(const a of [X,X+Math.PI/2])slab(X,Y,Z+.76,3.5,.62,.13,.21,dark,.05).rotation.z=a
 }
 function chassis(W,H,R,coat,front){
  const rear=-26.8;
  slab(0,0,(z+rear-6)/2,W-3,H-3,z-rear-6,R,coat,2);
  slab(0,0,z-6,W-2,H-2,1.6,R,rubber,.4);
  slab(0,0,z-3,W,H,6,R,front,1.45);
  for(const X of [-1,1]){
   for(const Y of [-1,1])cyl(X*(W/2-12),Y*(H/2-11),rear-.02,4,.5,rubber,g);
   for(let i=-4;i<=4;i++)slab(X*(W/2-1.5),i*4,(rear+z)/2-4,.48,1.9,(z-rear)*.44,.21,dark,.12);
  }
  slab(0,0,rear-.18,54,25,.65,2,dark,.2);
  const label=new T.Group();g.add(label);label.rotation.y=Math.PI;
  legend(0,3,-rear+.56,48,7,d.name,4.5,'#eee',label);
  legend(0,-5,-rear+.56,48,6,'SEVENSEG   /   LAB',2.4,'#ddd',label)
 }
 if(kind==='bench'){
  chassis(166,92,7,abs,metallic);
  mark(-42,37,z+.08,74,'BX–410    DIGITAL METER',4,'#15212c');
  mark(55,37,z+.08,42,'S E V E N   /   L A B',2.7,'#15212c');
  slab(54,0,z+.5,42,61,1.5,4,dark,.6);
  cyl(54,5,z+4,14,6,rubber,g);
  cyl(54,5,z+9,13,7,steel,g,12);
  cyl(54,5,z+12.6,10.7,.45,abs,g);
  for(let i=0;i<40;i++){
   const a=i*Math.PI/20;
   slab(54+12.4*Math.sin(a),5+12.4*Math.cos(a),z+8.6,1.25,1,5.4,.4,metallic,.25).rotation.z=-a
  }
  slab(54,13,z+12.95,1.3,5,.4,.4,ivory);
  key(54,-19,27,'POWER',blue);
  ['DC V','AC V','Ω','Hz','HOLD'].forEach((s,i)=>key(-58+i*20,-32,16,s,i?abs:yellow,i?'white':'black'))
 }else if(kind==='panel'){
  chassis(138,67,4,abs,dark);
  for(const X of [-61,61])for(const Y of [-25,25])screwAt(X,Y,z+.47);
  for(let i=-1;i<=1;i++){
   cyl(60,i*10,z+.45,1.38,1,i?rubber:red,g);
   mark(-60,i*10,z+.1,13,['LO','RUN','HI'][i+1],2.6)
  }
  mark(0,-29.5,z+.1,75,'PX–48    /    DIGITAL AMMETER',2.45)
 }else if(kind==='climate'){
  chassis(103,111,14,ivory,shellWhite);
  mark(0,44,z+.12,78,'T H E R M O    /    20',3.45,'#535c63');
  for(let i=-1;i<=1;i++)key(i*27,-23,21,['−','MODE','+'][i+1],ivory,'#35404c');
  for(let i=-6;i<=6;i++)slab(5*i,-41,z+.08,2,6,.3,.92,abs,.1)
 }else{
  chassis(143,92,10,mint,mint);
  slab(0,0,z+.04,134,85,.55,8,dark,.2);
  ['ZERO','TARE','UNIT','ON/OFF'].forEach((s,i)=>key(-42+i*28,-28,23,s,i===3?red:mint));
  mark(0,39,z+.4,92,'WS–15      /      WEIGHING INDICATOR',2.65);
  for(const X of [-61,61])for(const Y of [-34,34])screwAt(X,Y,z+.7)
 }
 slab(x,y,z+.98,w+6,h+6,2.1,3.1,rubber,.8);
 slab(x,y,z+2.1,w+3,h+3,1.1,1.7,black,.44);
 const led=kind==='bench'||kind==='panel';
 const screen=mesh(new T.PlaneGeometry(w,h),led?new T.MeshBasicMaterial({map:lcdMap,toneMapped:false}):display.material,x,y,z+2.73,g);
 d.screen=screen;screen.castShadow=false;
 const glass=slab(x,y,z+4.16,w+1.3,h+1.3,.75,1.46,lensMat,.22);
 glass.castShadow=false;glass.renderOrder=4;
}
for(const k of ['bench','panel','climate','scale'])createInstrument(k);
let current='field';
function selectDevice(kind){
 current=kind;
 for(const [id,d] of Object.entries(devices))d.group.visible=id===kind;
 const d=devices[kind];
 $('unit').textContent=d.name+'   ·   '+d.unit;
 $('reading').value=d.read;$('reading').dispatchEvent(new Event('input'));
 $('leads').hidden=kind!=='field';
 const [w,h]={field:[86,175],bench:[166,92],panel:[138,67],climate:[103,111],scale:[143,92]}[kind];
 ao.scale.set(w/87,h/175,1);
 view('hero')
}
