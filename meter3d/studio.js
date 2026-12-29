'use strict';
const stage=$('stage');
let renderer;
try{
 renderer=new T.WebGLRenderer({canvas:stage,antialias:true,preserveDrawingBuffer:true})
}catch(e){
 stage.parentElement.textContent='无法启动 WebGL，请尝试开启浏览器硬件加速。';throw e
}
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.VSMShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const camera=new T.PerspectiveCamera(32,1,.5,1800);
const plain=new T.Color(0x272d32);
const table=mesh(new T.PlaneGeometry(3000,3000),finish(0x363c42,.89,0,.055),0,0,-26.85,world);
table.castShadow=false;
const shadow=bitmap(768,1024);
shadow.filter='blur(32px)';shadow.fillStyle='#000d';
shadow.beginPath();shadow.roundRect(175,94,418,836,70);shadow.fill();
const ao=mesh(new T.PlaneGeometry(160,214),new T.MeshBasicMaterial({map:texture(shadow),transparent:true,depthWrite:false}),0,0,-26.78,world);
ao.castShadow=ao.receiveShadow=false;
const room=bitmap(1024,512);
room.fillStyle='#363a41';room.fillRect(0,0,1024,512);
room.fillStyle='#171e25';room.fillRect(0,260,1024,260);
for(const [x,y,w,h] of [[40,100,220,130],[555,70,110,210],[728,163,165,84],[780,300,80,90],[335,80,55,230]]){
 room.fillStyle='#fcfdff';room.fillRect(x,y,w,h);
 room.fillStyle='#262e36';room.fillRect(x+w*.45,y,5,h);room.fillRect(x,y+h*.6,w,4)
}
const env=texture(room);env.mapping=T.EquirectangularReflectionMapping;world.environment=env;
const sun=new T.DirectionalLight(0xfff6e8,2.55);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-145,right:145,top:145,bottom:-145,near:4,far:700});
sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=7;sun.shadow.blurSamples=12;sun.shadow.bias=-.00016;sun.shadow.normalBias=.095;
const sky=new T.HemisphereLight(0xe9f1ff,0xc9d1df,.82);
const fill=new T.DirectionalLight(0xc5deff,1.18);fill.position.set(100,-15,-95);
world.add(sun,sky,fill);
const pivot=new T.Vector3(),q=new T.Quaternion();
let scheduled=false;
let lastShadow='';
renderer.shadowMap.autoUpdate=false;
function render(){
 scheduled=false;
 const az=+$('light').value*Math.PI/180,g=+$('glass').value/100;
 sun.position.set(Math.sin(az)*210,Math.cos(az)*210,249);
 reflection.value=g;lensMat.opacity=.015+g*.29;lensMat.envMapIntensity=.5+g*2.9;
 const dist=Math.max(408,252/camera.aspect)*100/+$('zoom').value;
 const offset=new T.Vector3(0,0,dist).applyQuaternion(q);
 camera.position.copy(pivot).add(offset);camera.quaternion.copy(q);
 ao.visible=table.visible=offset.z>dist*.075;
 const id=$('location').value;
 for(const [k,o] of Object.entries(props))o.visible=table.visible&&k===id;
 world.background=rooms[locations[id][1]]||plain;
 world.backgroundBlurriness=.36;
 world.backgroundIntensity=.7;
 aging.value.set(+$('wear').value/100,+$('prints').value/100,+$('dust').value/100);
 const shadowKey=[id,current,az,leads.visible,table.visible].join();
 if(lastShadow!==shadowKey){renderer.shadowMap.needsUpdate=true;lastShadow=shadowKey}
 renderer.render(world,camera);
}
function frame(){
 if(!scheduled){scheduled=true;requestAnimationFrame(render)}
}
function resize(){
 const {clientWidth:w,clientHeight:h}=stage;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();frame()
}
new ResizeObserver(resize).observe(stage);
function controls(){
 for(const k of ['zoom','light','glass','wear','prints','dust'])$(k).previousElementSibling.textContent=$(k).value+(k==='light'?'°':'%');
 frame()
}
function view(which){
 const d=devices[current];
 const [x,y,z,zoom,cy]={
  hero:current==='field'?[.36,.48,-.29,d.zoom,0]:[.49,.39,-.19,d.zoom,0],front:[0,0,0,d.zoom+5,0],close:[-.21,-.18,.12,Math.min(253,Math.max(184,290*camera.aspect))*69/d.width,d.y],back:[-.22,Math.PI-.42,.18,98,0]
 }[which];
 q.setFromEuler(new T.Euler(x,y,z,'YXZ'));
 pivot.set(cy?d.x:0,cy,cy?d.z:0);$('zoom').value=zoom;controls()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>view(b.dataset.view);
$('reading').oninput=e=>{
 const s=e.target.value;
 const ok=/^-?(?:\d+|\d*\.\d+)$/.test(s)&&s.replace(/\D/g,'').length<=4;
 e.target.setCustomValidity(ok?'':'请输入 1–4 位数字，可带负号和小数点');
 $('save').disabled=!ok;
 if(ok){devices[current].read=s;drawLCD(s,current,devices[current].unit);frame()}
};
for(const k of ['zoom','light','glass','wear','prints','dust'])$(k).oninput=controls;
$('leads').onclick=()=>{leads.visible=!leads.visible;$('leads').textContent=leads.visible?'收起表线':'装上表线';frame()};
$('reset').onclick=()=>{
 $('device').value='field';devices.field.read='12.86';selectDevice('field');
 $('location').value='mat';environment('mat');$('finish').value='daily';finishPreset();makeMasks(51);
 if(!leads.visible)$('leads').click();
 $('light').value=-72;$('glass').value=42;view('hero')
};
const pointers=new Map();
function spacing(){
 const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)
}
stage.onpointerdown=e=>{
 stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
};
stage.onlostpointercapture=e=>pointers.delete(e.pointerId);
stage.onpointermove=e=>{
 const last=pointers.get(e.pointerId);if(!last)return;
 const old=pointers.size===2?spacing():0;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(old){$('zoom').value=+$('zoom').value*spacing()/old;controls();return}
 const dx=e.clientX-last.x,dy=e.clientY-last.y;
 const axis=new T.Vector3(-dy,-dx,0).normalize();
 q.multiply(new T.Quaternion().setFromAxisAngle(axis,Math.hypot(dx,dy)*3.6/stage.clientHeight)).normalize();frame()
};
stage.onwheel=e=>{e.preventDefault();$('zoom').value=+$('zoom').value*Math.exp(-.001*e.deltaY);controls()};
stage.ondblclick=()=>view('hero');
$('save').onclick=()=>{
 render();stage.toBlob(blob=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=devices[current].name+'-'+$('location').value+'-'+$('reading').value+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
};
function finishPreset(){
 const levels={new:[0,0,0],daily:[33,58,28],shop:[58,79,76],old:[98,93,87]};
 const v=levels[$('finish').value];
 ['wear','prints','dust'].forEach((k,i)=>$(k).value=v[i]);controls()
}
$('finish').onchange=finishPreset;
$('shuffle').onclick=()=>{makeMasks(Math.floor(Math.random()*4294967296));frame()};
for(const k of ['wear','prints','dust'])$(k).oninput=()=>{$('finish').value='custom';controls()};
$('device').onchange=()=>selectDevice($('device').value);
$('location').onchange=()=>environment($('location').value);
resize();selectDevice('field');finishPreset();environment('mat');
