// Run with node test-geometry.cjs. No browser or third-party dependencies.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {camera,orientation,orbit}=require('node:vm').runInNewContext(
 readFileSync(join(__dirname,'orbit.js'),'utf8')+'\n;({camera,orientation,orbit})'
);
const base=orientation({yaw:0,pitch:0,roll:0});
assert(orbit([0,0,-1],[.6,0,-.8],base).yaw<0);
assert(orbit([0,0,-1],[0,.6,-.8],base).pitch>0);
let count=0;
for(const [w,h,d] of [[236,276,32],[668,392,196],[856,449,112],[1600,390,90]]){
 for(const yaw of [-75,-32,0,52,75])for(const pitch of [-65,0,43,65])
 for(const roll of [-175,-44,0,90])for(const depth of [0,100,150]){
  const cam=camera(w,h,{yaw,pitch,roll,depth,wave:60},800,420,d);
  const {point,shift,ax,ay,bx,by,dx,dy,scale,fx,fy,fz}=cam;
  for(const x of [0,w/2,w])for(const y of [0,h/2,h])for(const z of [0,d/2,d]){
   const [i,j]=point(x,y,z);
   assert(i>0&&i<800&&j>0&&j<420);
   if(x===w/2&&y===h/2&&z===d/2)assert(Math.hypot(i-400,j-210-shift(i))<1e-6);
   if(z!==0)continue;
   const X=(i-400)/scale,Y=(j-210-shift(i))/scale,U=X*fz-fx,V=Y*fz-fy;
   const A=ax-dx*X,B=bx-dy*X,C=ay-dx*Y,D=by-dy*Y,det=A*D-B*C;
   assert(det>0);
   assert(Math.hypot((U*D-B*V)/det+w/2-x,(A*V-U*C)/det+h/2-y)<1e-6);
   count++
  }
 }
}
console.log(count+' projection round trips passed');
