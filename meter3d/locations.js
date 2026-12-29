'use strict';
// Decode the bundled 1k RGBE scanlines without fetching anything over file://.
function panorama(key){
 const raw=atob(assets[key]),header='-Y 512 +X 1024\n';
 let p=raw.indexOf(header)+header.length;
 const data=new Float32Array(1024*512*4),row=new Uint8Array(4096);
 for(let y=0;y<512;y++){
  p+=4;
  for(let j=0;j<4096;){
   const n=raw.charCodeAt(p++);
   if(n>128){row.fill(raw.charCodeAt(p++),j,j+n-128);j+=n-128}
   else for(let k=0;k<n;k++)row[j++]=raw.charCodeAt(p++)
  }
  for(let x=0;x<1024;x++){
   const k=(1024*y+x)*4,f=Math.pow(2,row[3072+x]-136);
   for(let c=0;c<3;c++)data[k+c]=row[x+1024*c]*f;
   data[k+3]=1
  }
 }
 const t=new T.DataTexture(data,1024,512,T.RGBAFormat,T.FloatType);
 t.flipY=true;t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}
function cuttingMat(){
 const c=bitmap(2048,2048);c.fillStyle='#18675e';c.fillRect(0,0,2048,2048);
 for(let i=0;i<64;i++){
  const v=i*32;c.fillStyle=i%5?'#bde1c68a':'#cef0d7df';
  c.fillRect(v,0,i%5?1.35:3,2048);c.fillRect(0,v,2048,i%5?1.35:3);
  if(i%5===0)for(let j=0;j<64;j+=5)print(c,String(i),v+15,j*32+13,16,'#e8f6d9')
 }
 const r=seedStream(200);
 for(let i=0;i<800;i++){
  c.strokeStyle=r()>.5?'#0821254d':'#f1ffd92e';const x=r()*2048,y=r()*2048;
  c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*390-195,y+r()*300-150);c.stroke()
 }
 return texture(c)
}
const locations={
 wood:['wood_table_001','artist_workshop',0xffdbac,2.26,1.06,6],
 steel:['metal_plate','industrial_workshop_foundry',0xcde2ff,2.05,.96,7],
 mat:['mat','artist_workshop',0xebf6ff,1.85,1.08,4.6875],
 floor:['concrete_floor_02','industrial_workshop_foundry',0xffebcc,3.25,.91,4],
 studio:[null,null,0xfff6e8,2.55,1.12,1]
};
const surfaces={},rooms={},props={};
function accessories(key){
 const group=new T.Group();world.add(group);group.position.z=-26.8;
 if(key==='mat'||key==='steel'){
  for(const [x,y] of [[-79,45],[-90,40],[-84,57],[100,-36],[94,-44]]){
   cyl(x,y,1.45,3.4,2.9,steel,group,3.03);
   for(const a of [x,x+Math.PI/2])box(x,y,2.96,4.1,.76,.13,.2,black,.05,group).rotation.z=a
  }
  for(let j=0;j<3;j++){
   const resistor=new T.Group();resistor.position.set(86+j*9,59+j*6,1.65);
   resistor.rotation.z=.42+j*.18;group.add(resistor);
   function part(x,d,r,m){cyl(x,0,0,r,d,m,resistor).rotation.y=Math.PI/2}
   part(0,37,.28,steel);part(0,10,1.54,blue);
   [-3.7,-2.2,-.8,2.9].forEach((x,i)=>part(x,.68,1.59,[red,red,rubber,yellow][i]))
  }
 }
 if(key==='wood'){
  const pencil=new T.Group();group.add(pencil);pencil.position.set(-117,36,3.5);pencil.rotation.z=-.38;
  mesh(new T.CylinderGeometry(3.7,3.7,150,6),yellow,0,0,0,pencil);
  mesh(new T.CylinderGeometry(3.7,.48,14,12),finish(0xd6a678),0,-82,0,pencil);
  mesh(new T.CylinderGeometry(.85,.1,3,12),dark,0,-90,0,pencil);
  mesh(new T.CylinderGeometry(3.9,3.9,10,24),steel,0,78,0,pencil);
  mesh(new T.CylinderGeometry(3.5,3.5,6,24),red,0,86,0,pencil)
 }
 return group
}
function environment(key){
 const [base,hdr,color,power,exposure,repeat]=locations[key];
 if(hdr&&!rooms[hdr])rooms[hdr]=panorama(hdr);
 world.environment=rooms[hdr]||env;
 if(base&&!surfaces[base]){
  const t=base==='mat'?cuttingMat():new T.TextureLoader().load('data:image/jpeg;base64,'+assets[base],frame);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=8;
  surfaces[base]=t
 }
 const mat=table.material;
 mat.map=surfaces[base]||null;mat.color.set(base?0xffffff:0x363c42);
 mat.bumpMap=mat.map||noise;mat.bumpScale=base==='mat'?.004:.073;
 mat.metalness=key==='steel'?.57:0;mat.roughness=key==='steel'?.5:.86;mat.needsUpdate=true;
 sun.color.set(color);sun.intensity=power;renderer.toneMappingExposure=exposure;
 if(!props[key])props[key]=accessories(key);
 for(const [id,o] of Object.entries(props))o.visible=id===key;
 frame()
}
