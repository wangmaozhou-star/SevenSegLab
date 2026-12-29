'use strict';
const T=THREE, pi=Math.PI, $=id=>document.getElementById(id);
const world=new T.Scene(),meter=new T.Group(),leads=new T.Group();
world.add(meter);meter.add(leads);
function bitmap(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 return el.getContext('2d')
}
function texture(c){
 const t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
function grain(){
 const c=bitmap(512,512),p=c.createImageData(512,512);let s=329;
 for(let i=0;i<p.data.length;i+=4){
  s=(Math.imul(1664525,s)+1013904223)>>>0;
  p.data[i]=p.data[i+1]=p.data[i+2]=s>>>24;p.data[i+3]=255
 }
 c.putImageData(p,0,0);const t=new T.CanvasTexture(c.canvas);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,3);return t
}
const noise=grain();
function finish(color,roughness=.55,metalness=0,bumpScale=.035){
 const m=new T.MeshStandardMaterial({color,roughness,metalness,bumpMap:bumpScale?noise:null,bumpScale});
 if(bumpScale)m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st=vBumpMapUv;
   float n=texture2D(bumpMap,st*.42).r-.5;
   float wear=texture2D(bumpMap,st*.026).r-.5;
   diffuseColor.rgb*=1.+.22*n+.045*wear;
  `)
 };
 return m
}
const yellow=finish(0xf6ab12,.64),dark=finish(0x21252a,.64),abs=finish(0x373b40,.51),
 rubber=finish(0x141618,.78),black=finish(0x060709,.8),steel=finish(0xbfc1b9,.29,.86,0),
 red=finish(0xbd221a,.47),ivory=finish(0xe9e7db),blue=finish(0x348abc);
function mesh(g,m,x,y,z,parent=meter){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
// Rounded rectangular cross sections in millimetres, wound counterclockwise.
function loft(x,y,z,profiles,mat,parent=meter,ring=false){
 const pos=[],uv=[],index=[],n=36;
 const [W,H]=profiles[0];
 profiles.forEach(([w,h,r,d],k)=>{
  for(let i=0;i<n;i++){
   const q=Math.floor(i/9),a=(q+i%9/8)*pi/2;
   const X=(q===0||q===3?1:-1)*(w/2-r)+r*Math.cos(a);
   const Y=(q<2?1:-1)*(h/2-r)+r*Math.sin(a);
   pos.push(X,Y,d);uv.push(X/W+.5,Y/H+.5);
   if(k){const a=(k-1)*n+i,b=(k-1)*n+(i+1)%n;index.push(a,b,b+n,a,b+n,a+n)}
  }
 });
 if(!ring){
  for(const k of [0,profiles.length-1]){
   const start=pos.length/3;
   for(let i=0;i<n;i++){
    pos.push(...pos.slice((k*n+i)*3,(k*n+i)*3+3));uv.push(...uv.slice((k*n+i)*2,(k*n+i)*2+2))
   }
   for(let i=1;i<n-1;i++)index.push(start,start+i+(k?0:1),start+i+(k?1:0))
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();return mesh(g,mat,x,y,z,parent)
}
function box(x,y,z,w,h,d,r,m,b=.55,parent=meter){
 b=Math.min(d*.48,b,r*.95);
 return loft(x,y,z,[[w-2*b,h-2*b,r-b,-d/2],[w,h,r,b-d/2],[w,h,r,d/2-b],[w-.5*b,h-.5*b,r-.25*b,d/2-.32*b],[w-2*b,h-2*b,r-b,d/2]],m,parent)
}
function cyl(x,y,z,r,d,m,parent=meter,rt=r){
 const o=mesh(new T.CylinderGeometry(rt,r,d,80),m,x,y,z,parent);o.rotation.x=pi/2;return o
}
function torus(x,y,z,r,t,m,parent=meter){
 return mesh(new T.TorusGeometry(r,t,12,80),m,x,y,z,parent)
}
function decal(x,y,z,w,h,c,parent=meter){
 const material=new T.MeshStandardMaterial({map:texture(c),transparent:true,roughness:.75,depthWrite:false});
 const o=mesh(new T.PlaneGeometry(w,h),material,x,y,z,parent);o.castShadow=false;return o
}
function print(c,s,x,y,size,color='#eee',weight=600){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+size+'px Arial';c.fillText(s,x,y)
}
function legend(x,y,z,w,h,s,size,color,parent=meter){
 const c=bitmap(Math.ceil(w*14),Math.ceil(h*14));c.scale(14,14);print(c,s,w/2,h/2,size,color);
 return decal(x,y,z,w,h,c,parent)
}
function screw(x,y,z){
 cyl(x,y,z,2.35,.5,black);cyl(x,y,z+.25,1.85,.5,steel);
 for(const a of [.5,.5+pi/2])box(x,y,z+.51,2.7,.42,.08,.14,black).rotation.z=a
}
// Protective boot, split mould line and recessed instrument fascia.
box(0,0,-5,93,181,30,13,yellow,4);
box(0,0,4,93.4,181.3,1.05,13,rubber,.2);
loft(0,0,0,[[93,181,13,4.4],[94,182,13,7],[94,182,13,14],[93,181,13,17],[89,177,12,20],[86,174,11,20.6]],yellow);
box(0,0,20,83,171,4,10,rubber,1.4);
box(0,0,21,81,169,3.4,9,abs,1);
for(const sign of [-1,1]){
 for(const y of [-63,62])box(sign*45.5,y,0,5.5,30,36,2.5,yellow,2);
 for(let i=0;i<12;i++)box(sign*46.4,36-6.6*i,0,2.6,3.8,29,1.25,yellow,1);
}
legend(-22,77.4,22.77,31,6,'SL–62   /   DMM',3.6,'#ffc439');
legend(21,77.4,22.77,30,5,'TRUE RMS',3.05);
// Recessed lens, gasket, liquid crystal layer.
loft(0,51,22.6,[[79,44,5,0],[78,43,4.6,2.7],[76,41,4,3.6],[72,37,2.8,3.6],[69,34,1.6,1],[69,34,1.6,0]],dark,meter,true);
box(0,51,23.1,71,36,1,2,black);
const lcd=bitmap(1380,680),lcdMap=texture(lcd);
const display=mesh(new T.PlaneGeometry(69,34),new T.MeshStandardMaterial({map:lcdMap,roughness:.89}),0,51,23.68);
display.castShadow=false;
const lensMat=new T.MeshPhysicalMaterial({transparent:true,opacity:.19,color:0xbcd7db,roughness:.09,metalness:.75,depthWrite:false,clearcoat:1,clearcoatRoughness:.055});
// Reflected softbox projected onto a virtual studio wall.
const reflection={value:.42};
lensMat.onBeforeCompile=shader=>{
 shader.uniforms.strength=reflection;
 shader.fragmentShader='uniform float strength;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  vec3 pt=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
  vec2 wall=pt.xy+ray.xy*(108.-pt.z)/max(.01,ray.z);
  vec2 uv=(wall-vec2(-12.,69.))/vec2(48.,28.);
  uv.x+=.27*uv.y;
  vec2 edges=1.-smoothstep(vec2(.86),vec2(1.13),abs(uv));
  vec2 bars=smoothstep(vec2(.005),vec2(.1),abs(uv));
  float glare=edges.x*edges.y*(.42+.58*bars.x*bars.y);
  outgoingLight+=vec3(.74,.89,1.)*glare*strength*2.;
  diffuseColor.a+=glare*strength*.29;
  #include <opaque_fragment>
 `)
};
const lens=box(0,51,25.54,71.4,36.4,.68,2.35,lensMat,.22);lens.castShadow=false;lens.renderOrder=4;
let layout;
function drawLCD(value,kind='field',unit='V'){
 const led=kind==='bench'||kind==='panel',dc=led||kind==='field';
 const c=lcd;c.setTransform(20,0,0,20,0,0);
 const bg=c.createLinearGradient(0,0,5,34);
 bg.addColorStop(0,'#8e967e');bg.addColorStop(.15,'#bcc3a6');bg.addColorStop(1,'#cbd0b3');
 c.fillStyle=led?'#11171b':kind==='climate'?'#afdae0':kind==='scale'?'#acd2ba':bg;c.fillRect(0,0,69,34);
 const ink=led?(kind==='bench'?'#67ffc0':'#ff5039'):'#17201b';
 print(c,dc?'AUTO':kind==='scale'?'NET':'ROOM',8,3.8,2.35,ink);print(c,unit,64,22,4.1,ink);
 if(dc){print(c,'DC',63.4,4,2.5,ink);
 c.fillStyle=ink;c.fillRect(60.8,6.4,5.4,.35);
 for(let j=0;j<3;j++)c.fillRect(60.8+1.95*j,7.3,1.48,.35);}
 const code=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd'];
 const digits=value.replace(/[-.]/g,'').padStart(4,' ');
 const dot=value.includes('.')?4-value.split('.')[1].length:-1;
 layout={chars:[],dot:null};
 const point=(x,y)=>[x+1.2-.082*y,y];
 function slot(char,x,w,h){
  layout.chars.push({char,quad:[point(x-w,16-h),point(x+w,16-h),point(x+w,16+h),point(x-w,16+h)]})
 }
 c.save();c.transform(1,0,-.082,1,1.2,0);
 function bar(x,y,a,on){
  c.save();c.translate(x,y);c.rotate(a);c.beginPath();
  [[-4.45,0],[-3.38,-1.08],[3.38,-1.08],[4.45,0],[3.38,1.08],[-3.38,1.08]].forEach(q=>c.lineTo(...q));
  c.closePath();c.fillStyle=on?ink:'#34433212';
  if(led&&on){c.shadowBlur=29;c.shadowColor=ink;c.fill();c.shadowBlur=10}
  else if(on){c.shadowOffsetX=4;c.shadowOffsetY=5;c.shadowBlur=5;c.shadowColor='#24291966'}
  c.fill();c.restore()
 }
 if(value.startsWith('-')){slot('-',5,3.56,1.08);c.save();c.translate(5,16);c.scale(.8,1);bar(0,0,0,true);c.restore()}
 for(let i=0;i<4;i++){
  const x=15.6+12.8*i,lit=code[digits[i]]||'';
  [[0,-9.45],[4.68,-4.73],[4.68,4.73],[0,9.45],[-4.68,4.73],[-4.68,-4.73],[0,0]].forEach(([u,v],j)=>bar(x+u,16+v,u?pi/2:0,lit.includes('abcdefg'[j])));
  if(lit)slot(digits[i],x,5.76,10.53);
  if(dot===i){layout.dot=point(x-6.4,25.6);c.fillStyle=ink;c.beginPath();c.arc(x-6.4,25.6,1.02,0,2*pi);c.fill()}
 }
 c.restore();c.fillStyle=ink;
 if(kind==='field')for(let i=0;i<=60;i++){
  c.fillRect(4+i,29,.19,i%10?.65:1.5);
  if(i%10===0)print(c,String(i/10),4+i,31.8,1.9,ink)
 }
 lcdMap.needsUpdate=true
}
drawLCD('12.86');

// Elastomer keys.
['HOLD','RANGE','REL Δ','Hz %'].forEach((s,i)=>{
 const x=(i-1.5)*18.7;
 box(x,21.2,22.9,16.9,9.25,1.1,3.6,black,.4);
 box(x,21.2,24.27,15.4,7.8,3.5,3.1,[yellow,abs,abs,blue][i],1.1);
 legend(x,21.2,26.06,14,5,s,2.65,i?'#eee':'#25211d')
});
const dialY=-17;
const face=bitmap(1600,1340);face.scale(20,20);face.translate(40,33.5);
const modes=['OFF','V⎓','V~','mV','Ω','▷|','Hz','µA','mA','A','°C'];
modes.forEach((s,i)=>{
 const a=(i-5)*.443;
 const x=Math.sin(a),y=-Math.cos(a);
 print(face,s,30.3*x,30.3*y,3.5,i===1?'#ffcb43':'#f0f0e9');
 face.save();face.rotate(a);face.fillStyle=i===1?'#ffcb43':'#e8eae4';
 face.fillRect(-.32,-27.5,.64,3.5);face.restore()
});
print(face,'AUTO RANGE',0,28,2.2,'#dce0dd');
print(face,'6000 COUNTS',0,31.6,2.1,'#ffcb43');
decal(0,dialY,22.79,80,67,face);
cyl(0,dialY,22.95,23.6,.48,black);torus(0,dialY,23.3,22.6,.68,dark);
cyl(0,dialY,24.5,21.6,3.3,rubber,meter,21.1);
cyl(0,dialY,26.65,20.7,2.2,dark,meter,19.8);
torus(0,dialY,27.56,18.9,.38,abs);
for(let i=0;i<64;i++){
 const a=i*pi/32;
 box(20.58*Math.sin(a),dialY+20.58*Math.cos(a),25.36,1.23,1.8,3.95,.55,dark,.36).rotation.z=-a
}
const handle=new T.Group();handle.position.y=dialY;handle.rotation.z=4*.443;meter.add(handle);
box(0,0,29.2,16,38,5.7,6.4,rubber,1.45,handle);
box(0,0,32,13.7,37,8,5.6,abs,1.9,handle);
for(let i=-4;i<=4;i++)box(0,i*2.28-1.5,36,10,.97,.77,.45,dark,.28,handle);
box(0,13.75,36.08,2.3,5.6,.28,.65,yellow,.12,handle);
// Safety sockets, collars and plugged leads.
box(0,-66,22.78,77,27,.63,5,dark,.22);
['10 A','mA µA','COM','V Ω'].forEach((s,i)=>{
 const x=(i-1.5)*18.5,y=-66,m=i===2?rubber:red;
 legend(x,y+10,23.2,18,4.7,s,3,i===2?'#eee':'#ff8067');
 torus(x,y,23.6,6.75,.82,black);cyl(x,y,23.52,6.32,1.5,m);
 torus(x,y,24.15,5.35,.88,m);cyl(x,y,24.31,4.4,.22,black);
 torus(x,y,24.45,2.32,.36,steel);
 if(i<2)return;
 const boot=i===2?dark:red;
 cyl(x,y,28.9,5.87,9,boot,leads,5.42);
 torus(x,y,26,5.9,.61,boot,leads);
 const path=new T.CatmullRomCurve3([
  [x,y,32],[x,y-2,36],[x,y-9,37],[x,y-28,36],[x-1,y-46,30],
  [x+(i===2?-19:22),y-77,-8],[i===2?-65:95,-146,-24],[i===2?-142:162,-152,-24],[i===2?-300:300,-182,-24]
 ].map(v=>new T.Vector3(...v)));
 mesh(new T.TubeGeometry(path,92,2.04,18,false),boot,0,0,0,leads);
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0,.012,.03,.05,.078].map(t=>path.getPointAt(t))),30,4.9,32,false),boot,0,0,0,leads);
 for(let j=0;j<5;j++){
  const t=.043+j*.007,o=mesh(new T.TorusGeometry(4.79,.54,10,32),boot,0,0,0,leads);
  o.position.copy(path.getPointAt(t));o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),path.getTangentAt(t))
 }
});
legend(-18.5,-76.1,23.23,36,4,'FUSED     /     MAX  10 A',2,'#e0dfd9');
legend(0,-81.5,22.79,48,4,'SL   •   PRECISION INSTRUMENTS',1.95,'#babdc1');
// Back cover, kickstand and fasteners.
const rear=new T.Group();rear.rotation.y=pi;meter.add(rear);
box(0,0,20,74,159,3.2,8,dark,1,rear);
box(0,20,21.65,57,100,1.2,4,black,.36,rear);
box(0,20,22.5,54,97,2.4,4,abs,.85,rear);
box(0,-16,23.91,43,91,2.5,3.7,rubber,.65,rear);
box(0,-17,25,39,86,2.6,3.6,dark,.7,rear);
for(let i=0;i<5;i++)box(0,-50+i*2.4,26.4,24,1,.65,.45,abs,.24,rear);
legend(0,54,23.82,45,9,'SL–62',6,'#e8e7e1',rear);
legend(0,44,23.82,44,6,'BATTERY    2 × AA',3,'#c4c7c5',rear);
for(const x of [-31,31])for(const y of [-69,69]){
 cyl(x,y,21.65,2.46,.38,black,rear);cyl(x,y,21.94,1.81,.23,steel,rear);
 for(const a of [.5,.5+pi/2])box(x,y,22.08,2.6,.5,.1,.2,black,.04,rear).rotation.z=a
}
