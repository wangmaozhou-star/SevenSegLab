'use strict';
const $=id=>document.getElementById(id);
const icons={help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2.3Q12 12 12 14 M12 17h.01',
box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',focus:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6 M8 8h8v8H8z',
compare:'M12 2v20 M9 5H3v14h6 M15 5h6v14h-6',download:'M4 15v5h16v-5 M12 3v12 M7 10l5 5 5-5',
dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M7.5 7.5h.2 M16 16h.2 M12 12h.2 M7.5 16h.2 M16 7.5h.2',
settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10 M7 4h4v4H7z M13 10h4v4h-4z M7 16h4v4H7z',
reset:'M3 4v6h6 M3 10a9 9 0 1 1 1 7'};
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[b.dataset.icon]+'"/></svg>'));
const groups=[
 [['thick','笔画粗细',8,25,'px',17],['width','单字宽度',54,106,'px',80],['spacing','字符间距',10,55,'px',26],['slant','笔画倾斜',-30,30,'%',10],['dot','小数点半径',2,12,'px',8],['ghost','未亮段可见度',0,55,'%',6]],
 [['yaw','左右偏转',-75,75,'°',0],['pitch','上下俯仰',-65,65,'°',0],['roll','画面旋转',-180,180,'°',0],['depth','透视强度',0,150,'%',100],['wave','波浪畸变',0,100,'%',0],['shake','手抖重影',0,100,'%',0]],
 [['window','窗格倒影',0,100,'%',0],['flare','眩光与过曝',0,100,'%',0],['lightX','反光位置',0,100,'%',56],['noise','感光噪点',0,100,'%',6],['blur','失焦模糊',0,100,'%',0],['rolling','扫描暗带',0,100,'%',0]],
 [['wet','玻璃水滴',0,100,'%',0],['wire','导线遮挡',0,100,'%',0],['crack','玻璃裂纹',0,100,'%',0],['bleed','屏幕黑斑',0,100,'%',0]]
];
const defaults={body:'field',text:'12.86',mode:'LCD',color:0,unit:'V',seed:42};
for(const [key,,,,,v] of groups.flat())defaults[key]=v;
const scenes=[
 ['标准液晶',{body:'module'}],['红色数码',{body:'panel',mode:'LED',color:0,ghost:8,thick:19,slant:6}],
 ['斜拍反光',{yaw:-44,pitch:16,roll:-11,window:69,lightX:47,color:1}],
 ['雨滴玻璃',{body:'bench',mode:'LED',color:1,roll:6,wet:78,pitch:-14,window:21}],
 ['破损屏幕',{color:2,roll:-6,crack:90,bleed:43,wire:34,noise:21}],
 ['银灰窄体',{color:1,width:60,thick:12,spacing:18,slant:0}],
 ['冰蓝背光',{color:3,thick:20,slant:14,ghost:12,window:14}],
 ['琥珀宽屏',{color:2,width:102,spacing:34,slant:3,thick:16}],
 ['薄荷细线',{color:4,thick:9,slant:-8,ghost:3}],
 ['低电量感',{ghost:43,blur:15,noise:30,window:32}],
 ['绿光仪表',{mode:'LED',color:2,thick:14,slant:0,spacing:19}],
 ['蓝色扫描',{mode:'LED',color:4,rolling:52,roll:4,thick:21}],
 ['橙光计数',{mode:'LED',color:3,width:63,spacing:14,slant:0,ghost:13}],
 ['青色广角',{mode:'LED',color:1,yaw:47,pitch:-17,depth:145,roll:8}],
 ['红光长曝',{mode:'LED',color:0,shake:37,blur:23,roll:-6}],
 ['正午强光',{flare:83,window:66,lightX:35,roll:7,yaw:24}],
 ['极限侧拍',{yaw:-71,pitch:9,depth:145,color:3,noise:20}],
 ['波纹折射',{wave:94,wet:52,mode:'LED',color:2,roll:9}],
 ['导线缠绕',{wire:98,crack:36,pitch:24,roll:-10,window:28}],
 ['严重漏液',{bleed:98,crack:84,color:1,ghost:25,pitch:18}],
 ['万用表',{body:'field',unit:'V',yaw:-32,pitch:10,roll:-4}],
 ['台式仪表',{body:'bench',unit:'V',mode:'LED',color:2,yaw:26,pitch:-9,slant:0}],
 ['嵌入面板',{body:'panel',unit:'A',mode:'LED',color:0,yaw:-26,pitch:-10,thick:21}],
 ['温控器',{body:'climate',unit:'°C',color:3,yaw:17,pitch:9,slant:0,thick:13}],
 ['电子秤',{body:'scale',unit:'kg',color:4,yaw:-14,pitch:21,width:68}]
];
const quickSets=[
 {keys:['width','thick','spacing','slant'],items:[
  ['标准',80,17,26,10],['窄体',56,12,16,0],['宽体',104,20,30,0],
  ['左倾',76,15,24,-22],['右倾',76,15,24,25]]},
 {keys:['yaw','pitch','roll','depth'],items:[
  ['正视',0,0,0,100],['左偏',-45,0,0,115],['右偏',45,0,0,115],
  ['俯拍',0,42,0,110],['斜拍',-38,24,-15,135]]}
];
let category=0;
let cfg={...defaults},tab=0,active=0,queued=false,busy=false,cancel=false;
function valid(){
 const ok=/^-?(?:\d+|\d*\.\d+)$/.test(cfg.text)&&cfg.text.replace(/[-.]/g,'').length<=8;
 $('warning').hidden=ok;
 for(let b of ['snap','batch'])$(b).disabled=!ok||busy;
 return ok
}
function preview(){
 queued=false;
 if(!valid())return;
 const clean=$('clean').ariaPressed==='true',r=render(cfg,clean),c=$('view').getContext('2d');
 c.drawImage(r.image,0,0);
 if($('marks').ariaPressed==='true')annotate(c,r.meta);
 $('badge').hidden=!clean;$('dim').textContent='800 × 420';$('type').textContent=cfg.mode;
 $('truth').textContent=cfg.text+' '+cfg.unit;
 $('state').textContent=({reject:'拒读',review:'待核验',synthetic:'合成标注'})[r.meta.status];
 $('state').style.color=r.meta.status==='synthetic'?'':'#ffb56c'
}
function redraw(){
 if(!queued){queued=true;requestAnimationFrame(preview)}
}
function activate(id){
 active=id;Array.from($('scenes').children).forEach((b,i)=>b.classList.toggle('active',category*5+i===id))
}
function edit(){
 activate(-1);$('clean').ariaPressed='false';redraw()
}
function sliders(){
 $('sliders').replaceChildren();
 $('quick').replaceChildren();
 const set=quickSets[tab];
 if(set)for(const [label,...values] of set.items){
  const button=document.createElement('button');
  button.textContent=label;
  button.onclick=()=>{
   set.keys.forEach((key,i)=>cfg[key]=values[i]);
   edit();sliders();
  };
  $('quick').append(button);
 }
 Array.from($('tabs').children).forEach((b,i)=>b.classList.toggle('active',i===tab));
 for(const [key,title,min,max,unit,initial] of groups[tab]){
  const l=document.createElement('div');l.className='slider';
  l.innerHTML='<span class="measure"><input type="number" min="'+min+'" max="'+max+'" aria-label="'+title+'数值">'+unit+'</span>'+title+'<input id="'+key+'" type="range" min="'+min+'" max="'+max+'" value="'+cfg[key]+'" aria-label="'+title+'">';
  const s=l.querySelector('[type=range]'),num=l.querySelector('[type=number]');
  num.oninput=()=>{
   if(num.value && num.validity.valid){s.value=num.value;s.oninput()}
  };
  num.onblur=()=>num.value=s.value;
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()};
  function update(){s.style.setProperty('--p',100*(s.value-min)/(max-min)+'%');if(document.activeElement!==num)num.value=s.value}
  s.refresh=update;s.oninput=()=>{cfg[key]=+s.value;update();edit()};s.ondblclick=()=>{s.value=initial;s.oninput()};update();$('sliders').append(l)
 }
}
function sync(){
 $('bodyStyle').value=cfg.body;
 $('seed').value=cfg.seed;$('text').value=cfg.text;$('unit').value=cfg.unit;
 for(const b of $('modes').children)b.classList.toggle('active',b.textContent===cfg.mode);
 $('colors').replaceChildren();
 palette[cfg.mode].forEach(([name,color],i)=>{
  const b=document.createElement('button');b.style.background=color;b.title=name;b.setAttribute('aria-label',name);
  b.classList.toggle('active',i===cfg.color);b.onclick=()=>{cfg.color=i;edit();sync()};$('colors').append(b)
 });
 sliders();redraw()
}
function choose(i){
 cfg={...defaults,unit:cfg.unit,...scenes[i][1],text:cfg.text,seed:cfg.seed};
 $('clean').ariaPressed='false';activate(i);sync()
}
function gallery(page){
 category=page;
 $('scenes').replaceChildren();
 Array.from($('categories').children).forEach((b,i)=>{
  b.classList.toggle('active',page===i);
  b.onclick=()=>gallery(i)
 });
 scenes.slice(page*5,page*5+5).forEach(([title,p],index)=>{
 const i=page*5+index;
 const b=document.createElement('button'),thumb=canvas(240,126);
 thumb.getContext('2d').drawImage(render({...defaults,...p}).image,0,0,240,126);
 b.append(thumb);b.insertAdjacentHTML('beforeend','<span>'+title+'</span>');b.onclick=()=>choose(i);$('scenes').append(b)
});
 activate(active);
}
$('bodyStyle').onchange=()=>{cfg.body=$('bodyStyle').value;edit()};
gallery(4);
const view=$('view');
let drag=null;
view.onpointerdown=e=>{
 if(e.button!==0||drag||!valid())return;
 view.setPointerCapture(e.pointerId);
 const box=view.getBoundingClientRect();
 drag={id:e.pointerId,box,x:e.clientX,y:e.clientY,start:trackball(e,box),initial:orientation(cfg),roll:cfg.roll,rotate:e.shiftKey};
};
view.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<2)return;
 drag.moved=true;
 if(drag.rotate)cfg.roll=Math.round(((drag.roll+dx*360/drag.box.width+540)%360+360)%360-180);
 else{
  const next=orbit(drag.start,trackball(e,drag.box),drag.initial);
  if(Math.abs(next.yaw)>75||Math.abs(next.pitch)>65){
   // Stop at the last reachable pose even when the pointer jumps past it.
   let lo=0,hi=1;
   for(let i=0;i<10;i++){
    const t=(lo+hi)/2;
    const q=trackball({clientX:drag.x+dx*t,clientY:drag.y+dy*t},drag.box);
    const pose=orbit(drag.start,q,drag.initial);
    if(Math.abs(pose.yaw)<=75&&Math.abs(pose.pitch)<=65){
     lo=t;Object.assign(next,pose)
    }else hi=t
   }
   drag.x=e.clientX;drag.y=e.clientY;
   for(const k of ['yaw','pitch','roll'])cfg[k]=Math.round(next[k]);
   drag.initial=orientation(cfg);drag.start=trackball(e,drag.box)
  }
  for(const k of ['yaw','pitch','roll'])cfg[k]=Math.round(next[k]);
 }
 if(tab!==1){tab=1;sliders()}
 else for(const k of ['yaw','pitch','roll']){
  const slider=$(k);
  if(+slider.value!==cfg[k]){slider.value=cfg[k];slider.refresh()}
 }
 edit();
};
view.onlostpointercapture=()=>drag=null;
view.ondblclick=()=>{tab=1;sliders();$('quick').firstChild.click()};
for(const b of $('modes').children)b.onclick=()=>{cfg.mode=b.textContent;cfg.color=0;edit();sync()};
Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>{tab=i;sliders()});
for(const key of ['marks','clean'])$(key).onclick=()=>{$(key).ariaPressed=$(key).ariaPressed==='true'?'false':'true';redraw()};
$('text').oninput=()=>{cfg.text=$('text').value.trim();valid();redraw()};
$('unit').onchange=()=>{cfg.unit=$('unit').value;redraw()};
$('seed').onchange=()=>{cfg.seed=Number($('seed').value)>>>0;$('seed').value=cfg.seed;redraw()};
$('newseed').onclick=()=>{$('seed').value=Math.floor(Math.random()*4294967296);$('seed').onchange()};
$('reset').onclick=()=>{tab=0;cfg={...defaults};$('marks').ariaPressed='false';gallery(4);choose(20)};
function number(r){
 const len=3+Math.floor(r()*4),point=Math.floor(r()*(len+1));
 let s=Array.from({length:len},()=>Math.floor(r()*10)).join('');
 if(r()<.3)s='0'+s.slice(1);
 if(point)s=s.slice(0,-point)+'.'+s.slice(-point);
 return (r()<.23?'-':'')+s
}
$('dice').onclick=()=>{cfg.text=number(Math.random);sync()};
function variant(base,i,strategy,values,ranges){
 if(!i&&strategy!=='custom')return {...base};
 const seed=(base.seed+i)>>>0,r=rng(seed),p={...base,seed};
 if(strategy==='all'){
  Object.assign(p,defaults,scenes[Math.floor(r()*scenes.length)][1],{unit:base.unit,text:base.text,seed,mode:r()<.5?'LCD':'LED',color:Math.floor(r()*5)});
  p.body=Object.keys(bodies)[Math.floor(r()*6)];
  p.yaw=Math.round(110*r()-55);p.pitch=Math.round(66*r()-33);p.roll=Math.round(50*r()-25);
  if(r()<.65)p[['rolling','wire','flare','window','wave','shake','blur','wet','bleed','crack'][Math.floor(10*r())]]=Math.round(r()*100)
 }
 if(strategy==='custom'){
  for(const [key,[min,max]] of Object.entries(ranges)){
   p[key]=min+Math.floor(r()*(max-min+1))
  }
 }else if(strategy!=='fixed'){
  for(const [k,,min,max] of groups.flat()){
   if(p[k]===0)continue;
   p[k]=Math.max(min,Math.min(max,p[k]+Math.round((r()-.5)*.25*(max-min))))
  }
 }
 if(values==='random')p.text=number(r);
 if(values==='same')p.text=p.text.replace(/\d/g,()=>Math.floor(r()*10));
 return p
}
$('random').onclick=()=>{cfg=variant(cfg,1+Math.floor(Math.random()*65536),'all','random');edit();sync()};
$('help').onclick=()=>$('guide').showModal();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{if(!busy)b.closest('dialog').close()});
const rangeInputs=[];
for(const [key,title,min,max,unit] of groups.flat()){
 const row=document.createElement('div');
 row.innerHTML='<label class="check"><input type="checkbox">'+title+' '+unit+'</label>'+
  ['下限','上限'].map((name,i)=>'<input type="number" aria-label="'+title+name+'" min="'+min+'" max="'+max+'" value="'+(i?max:min)+'" required>').join('');
 const [check,lo,hi]=row.querySelectorAll('input');
 rangeInputs.push({key,check,lo,hi});
 check.onchange=syncRanges;
 lo.oninput=hi.oninput=()=>hi.setCustomValidity(+lo.value>+hi.value?'上限不能小于下限':'');
 $('bounds').append(row)
}
function syncRanges(){
 const custom=$('strategy').value==='custom';
 $('ranges').hidden=!custom;
 $('first').textContent=custom?'从首张起按范围和读数策略随机取样。':'首张沿用当前样本，之后按策略变化。';
 for(const {check,lo,hi} of rangeInputs){
  lo.disabled=hi.disabled=!custom||!check.checked;
 }
}
$('strategy').onchange=syncRanges;
syncRanges();
const dlg=$('export'),bar=document.querySelector('progress');
$('batch').onclick=()=>{bar.value=0;$('status').textContent='';dlg.showModal()};
$('stop').onclick=()=>{if(busy){cancel=true;$('status').textContent='正在停止…'}else dlg.close()};
dlg.oncancel=e=>{if(busy){e.preventDefault();$('stop').click()}};
async function generate(single){
 if(busy||!valid())return;
 busy=true;cancel=false;
 const opts=single?{count:1,format:'JPEG',pairs:false}:{count:+$('count').value,format:$('format').value,strategy:$('strategy').value,values:$('values').value,pairs:$('pairs').checked};
 if(opts.strategy==='custom'){
  opts.ranges=Object.fromEntries(rangeInputs.filter(x=>x.check.checked).map(({key,lo,hi})=>[key,[+lo.value,+hi.value]]));
 }
 const base={...cfg},ext=opts.format==='JPEG'?'jpg':'png';
 for(let b of dlg.querySelectorAll('select,input,#go,[data-close]'))b.disabled=true;
 $('snap').disabled=$('batch').disabled=true;
 const z=new Archive(),labels=[],csv=['file,target,expected,status,seed,display,unit,dot_x,dot_y'];
 try{
  bar.value=0;
  for(let i=0;i<opts.count;i++){
   if(cancel)break;
   const p=variant(base,i,opts.strategy,opts.values,opts.ranges);
   const {image,meta}=render(p),name=String(i).padStart(6,'0')+'.'+ext;
   meta.file='images/'+name;
   await z.add(meta.file,await encImage(image,opts.format));
   if(opts.pairs){
    const ref=render(p,true);meta.clean={file:'clean/'+name,chars:ref.meta.chars,dot:ref.meta.dot};
    await z.add(meta.clean.file,await encImage(ref.image,opts.format))
   }
   labels.push(JSON.stringify(meta));
   csv.push([meta.file,meta.target,meta.expected,meta.status,p.seed,p.mode,p.unit,...(meta.dot||['',''])].join(','));
   bar.value=(i+1)*100/opts.count;$('status').textContent=(i+1)+' / '+opts.count;
   if(!single)await new Promise(resolve=>setTimeout(resolve,0))
  }
  if(cancel){$('status').textContent='已取消';bar.value=0;return}
  await z.add('labels.jsonl',labels.join('\n')+'\n');await z.add('labels.csv','\ufeff'+csv.join('\r\n')+'\r\n');
  await z.add('config.json',JSON.stringify({version:'0.3',base,...opts},null,2));
  saveFile(z.finish(),'SevenSegLab-'+base.seed+'-'+opts.count+'.zip');
  $('status').textContent='已生成 '+opts.count+' 张'
 }catch(e){if(single)alert(e.message);else $('status').textContent='导出失败，请减少数量';console.error(e)}
 finally{busy=false;for(let b of dlg.querySelectorAll('select,input,#go,[data-close]'))b.disabled=false;syncRanges();valid()}
}
$('snap').onclick=()=>generate(true);
$('job').onsubmit=e=>{e.preventDefault();generate(false)};
choose(20);
