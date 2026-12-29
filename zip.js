// Stored ZIP entries: JPEG and PNG are already compressed.
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);return n>>>0
});
function crc32(bytes){
 let c=0xffffffff;
 for(let i=0;i<bytes.length;i++)c=crcTable[(c^bytes[i])&255]^(c>>>8);
 return (c^0xffffffff)>>>0
}
function header(...values){
 const buf=new Uint8Array(values.reduce((sum,v)=>sum+(Array.isArray(v)?4:2),0)),dv=new DataView(buf.buffer);
 let pos=0;for(const v of values)if(Array.isArray(v)){dv.setUint32(pos,v[0],true);pos+=4}else{dv.setUint16(pos,v,true);pos+=2}
 return buf
}
class Archive{
 constructor(){this.parts=[];this.directory=[];this.offset=0;this.count=0;this.enc=new TextEncoder()}
 async add(name,data){
  const path=this.enc.encode(name),bytes=typeof data==='string'?this.enc.encode(data):new Uint8Array(await data.arrayBuffer());
  const size=bytes.length,common=[20,2048,0,0,33,[crc32(bytes)],[size],[size],path.length,0];
  const head=header([0x04034b50],...common);
  this.parts.push(head,path,new Blob([bytes]));
  this.directory.push(header([0x02014b50],20,...common,0,0,0,[0],[this.offset]),path);
  this.offset+=head.length+path.length+size;this.count++
 }
 finish(){
  const len=this.directory.reduce((s,b)=>s+b.length,0);
  return new Blob([...this.parts,...this.directory,header([0x06054b50],0,0,this.count,this.count,[len],[this.offset],0)],{type:'application/zip'})
 }
}
function encImage(canvas,format){
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('图像编码失败')),format==='PNG'?'image/png':'image/jpeg',.94))
}
function saveFile(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
