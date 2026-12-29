'use strict';
function annotation(target){
 const {screen,unit}=devices[current],{width,height}=stage;
 const v=new T.Vector3(),scale=screen.geometry.parameters.width/69;
 const center=screen.getWorldPosition(new T.Vector3());
 const normal=new T.Vector3(0,0,1).transformDirection(screen.matrixWorld);
 const facing=normal.dot(camera.position.clone().sub(center).normalize());
 if(facing<.3)throw Error('请将仪表转向正面，避免侧面或背面。');
 function project([x,y]){
  v.set((x-34.5)*scale,(17-y)*scale,0).applyMatrix4(screen.matrixWorld).project(camera);
  if(![v.x,v.y,v.z].every(a=>Math.abs(a)<=1))throw Error('读数超出画面，请缩小或调整视角。');
  return [(1+v.x)*width/2,(1-v.y)*height/2]
 }
 const chars=layout.chars.map(({char,quad})=>({char,quad:quad.map(project)}));
 const dot=layout.dot&&project(layout.dot);
 const review=facing<.55||+$('glass').value>75||+$('dust').value>70||+$('prints').value>80;
 return {target,expected:review?null:target,status:review?'review':'synthetic',width,height,
  display:['panel','bench'].includes(current)?'LED':'LCD',unit,chars,dot,
  settings:{device:current,location:$('location').value,light:+$('light').value,glass:+$('glass').value,
   zoom:+$('zoom').value,leads:current==='field'&&leads.visible,maskSeed,aging:aging.value.toArray(),
   camera:camera.position.toArray(),quaternion:q.toArray(),fov:camera.fov}}
}
let stopped=false;
$('cancel').onclick=()=>{stopped=true};
$('busy').oncancel=e=>{e.preventDefault();stopped=true};
$('export').onclick=async()=>{
 for(const key of ['reading','count','seed'])if(!$(key).reportValidity())return;
 const d=devices[current],light=$('light').value;
 const config={version:'3D-02',count:+$('count').value,seed:+$('seed').value,
  numbers:$('numbers').checked,lighting:$('lighting').checked};
 const zip=new Archive(),rows=[],csv=['file,target,expected,status,seed,display,unit,dot_x,dot_y'];
 const message=s=>$('progress').textContent=s;
 stopped=false;message('');pointers.clear();
 $('busy').showModal();
 try{
  $('done').textContent='准备渲染…';
  const surface=table.material.map?.image;
  if(surface?.decode)await surface.decode();
  const w=stage.width,h=stage.height;
  for(let i=0;i<config.count;i++){
   if(stopped)break;
   $('done').textContent='正在生成 '+(i+1)+' / '+config.count;
   await new Promise(resolve=>setTimeout(resolve,10));
   if(stopped)break;
   if(stage.width!==w||stage.height!==h)throw Error('画布大小已改变，请重新导出。');
   const seed=(config.seed+i)>>>0,r=seedStream(seed);
   // Mix adjacent seeds before sampling the first digit.
   for(let j=0;j<6;j++)r();
   const target=i&&config.numbers?d.read.replace(/[0-9]/g,()=>Math.floor(r()*10)):d.read;
   if(i&&config.lighting)$('light').value=Math.floor(r()*361)-180;
   drawLCD(target,current,d.unit);render();
   if(renderer.getContext().isContextLost())throw Error('WebGL 已中断，请刷新页面。');
   const file='images/'+String(i).padStart(6,'0')+'.jpg';
   const row={file,seed,...annotation(target)};
   await zip.add(file,await encImage(stage,'JPEG'));
   rows.push(JSON.stringify(row));
   csv.push([file,target,row.expected,row.status,seed,row.display,d.unit,...(row.dot||['',''])].join(','))
  }
  if(stopped){message('已取消，未下载');return}
  await zip.add('labels.jsonl',rows.join('\n')+'\n');
  await zip.add('labels.csv','\ufeff'+csv.join('\r\n')+'\r\n');
  await zip.add('config.json',JSON.stringify(config,null,2));
  saveFile(zip.finish(),'SevenSegLab-'+current+'-'+config.seed+'-'+rows.length+'.zip');
  message('已生成 '+rows.length+' 张')
 }catch(e){message(e.message)}
 finally{
  $('light').value=light;drawLCD(d.read,current,d.unit);controls();$('busy').close()
 }
};
