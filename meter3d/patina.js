'use strict';
// Surface-space masks. The same seed keeps specks stationary while controls change.
const aging={value:new T.Vector3()}, masks={};
function seedStream(seed){
 let n=seed;
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
let maskSeed;
function makeMasks(seed){
 maskSeed=seed;
 const r=seedStream(seed);
 for(const type of ['case','glass']){
  const c=bitmap(1024,1024);
  c.fillStyle='black';c.fillRect(0,0,1024,1024);c.globalCompositeOperation='lighter';
  c.lineCap='round';
  const body=type==='case';
  // Scuffed corners and hairline scratches.
  for(let j=0;j<(body?720:64);j++){
   c.save();c.translate(r()*1024,r()*1024);
   if(body&&j>145){
    c.resetTransform();c.translate(512,512);c.rotate(Math.floor(r()*4)*Math.PI/2);
    c.translate((r()-.5)*1040,-512+95*r()**3)
   }
   c.rotate(r()*Math.PI);
   const length=4+r()**3*(body?96:176);
   for(let i=0;i<(body?4:1);i++){
    c.strokeStyle='rgba(255,0,0,'+(.06+r()*.54)+')';c.lineWidth=.45+r()**4*(body?3:1.1);
    const y=r()*7;c.beginPath();c.moveTo(0,y);
    c.quadraticCurveTo(length*.4,y+r()*3,length*(.4+r()),y+3);c.stroke()
   }
   c.restore()
  }
  if(!body){
   for(let i=0;i<5;i++){
    c.save();c.translate(65+r()*900,r()*1024);c.scale(.65,1.28);c.rotate(r()*2-.9);
    const g=c.createRadialGradient(0,0,2,0,0,167);
    g.addColorStop(0,'#00ff00cc');g.addColorStop(.65,'#00ff007a');g.addColorStop(1,'#00ff0000');
    c.strokeStyle=g;c.fillStyle=g;c.globalAlpha=.24;c.fillRect(-180,-180,360,360);c.globalAlpha=1;
    for(let j=2;j<34;j++){
     c.beginPath();c.lineWidth=1.5+r()*2.3;
     for(let t=0;t<6.31;t+=.07){
      const a=j*5+.85*Math.sin(t*6+j*.12);
      c.lineTo(a*Math.cos(t)+.09*a*Math.sin(2*t),1.31*a*Math.sin(t)+11*Math.cos(2*t))
     }
     c.stroke()
    }
    c.restore()
   }
  }
  for(let i=0;i<(body?5200:2700);i++){
   c.fillStyle='rgba(0,0,255,'+(.16+r()*.84)+')';
   const x=r()*1024,y=r()*1024,d=.45+r()**5*2.35;
   c.beginPath();c.ellipse(x,y,d,d*(.6+r()),r()*3,0,7);c.fill()
  }
  if(!masks[type])masks[type]={value:new T.CanvasTexture(c.canvas)};
  else{masks[type].value.image=c.canvas;masks[type].value.needsUpdate=true}
 }
}
makeMasks(51);
function applyPatina(m,glass){
 const prior=m.onBeforeCompile;
 const key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+(glass?'lens':'shell');
 m.onBeforeCompile=(s,r)=>{
  prior.call(m,s,r);
  s.uniforms.aging=aging;s.uniforms.patina=glass?masks.glass:masks.case;
  s.vertexShader='varying vec2 localUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nlocalUV=uv;');
  s.fragmentShader='varying vec2 localUV;uniform vec3 aging;uniform sampler2D patina;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 residue=texture2D(patina,localUV).rgb*aging;
   roughnessFactor=min(1.,roughnessFactor+dot(residue,vec3(.35,.77,.3)));
  `).replace('#include <opaque_fragment>',(glass?`
   float grime=dot(residue,vec3(.65,.41,.94));
   outgoingLight=mix(outgoingLight,vec3(.72,.69,.57),min(1.,grime*2.));
   diffuseColor.a=min(1.,diffuseColor.a+grime);
  `:`
   outgoingLight=mix(outgoingLight,vec3(.38,.34,.27),min(.89,residue.r*.86));
   outgoingLight=mix(outgoingLight,vec3(.54,.49,.39),min(.95,residue.b));
  `)+'\n#include <opaque_fragment>')
 }
}
applyPatina(lensMat,true);
for(const m of [yellow,dark,abs,rubber,red,ivory,blue])applyPatina(m,false);
