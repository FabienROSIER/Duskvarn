import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
const src=resolve(process.argv[2]);
const imp=f=>import(pathToFileURL(resolve(src,f)).href);
const {createAutonomousDatum}=await imp('construction-mezzanine-autonomous.ts');
const {planAssembly}=await imp('construction-mezzanine-assembly.ts');
const {J6}=await imp('construction-mezzanine.ts');
const {J6Wide}=await imp('construction-mezzanine-u-wide.ts');
const {FND,foundationLengths}=await imp('construction-foundation-stack.ts');
const G=3,terrain=()=>({dry:true,y:G}),ref=createAutonomousDatum('bh-board',{x:0,z:0,a:0},'fixed',terrain);
assert(ref.ok);
const n=v=>+v.toFixed(8),rel=v=>n(v-G),states={};
for(const members of [[],['D'],['L'],['D','L'],['L','B'],['D','L','B'],['D','L','H'],['D','L','B','H']]){
 const r=planAssembly(ref.reference,members,terrain,members.includes('L')?{perimeter:'left'}:{}); assert(r.ok);
 const p=r.plan,parts=new Set(p.stacks.flatMap(s=>s.parts.map(v=>v.id)));
 const solids=p.volumes.filter(v=>!parts.has(v.id)).map(v=>({id:v.id,x0:n(v.bounds.xMin),x1:n(v.bounds.xMax),z0:n(v.bounds.zMin),z1:n(v.bounds.zMax),y0:rel(v.yMin),y1:rel(v.yMax)}));
 const stacks=p.stacks.map(s=>({id:s.request.id,owner:s.request.owner,x:n(s.request.x),z:n(s.request.z),socket:rel(s.socketY),tip:rel(s.tipY),family:s.request.family,length:s.length,parts:s.parts.map(v=>({variant:v.variant,y0:rel(v.yMin),y1:rel(v.yMax)}))}));
 const seats=p.seats.map(s=>({...s,yMin:rel(s.yMin),yMax:rel(s.yMax)}));
 const portals=p.portals.map(s=>({...s,fromY:rel(s.fromY),toY:rel(s.toY)}));
 states[members.join('')]={solids,stacks,seats,portals};
 console.log(members.join(''),solids.length+' owned volumes',stacks.length+' foundations',JSON.stringify(seats),'caps='+solids.filter(v=>v.id.endsWith('-cap')).map(v=>v.id).join(','));
}
const full=states.DLBH;
for(const [prefix,count] of [['low',10],['high',11]]){
 const v=full.solids.filter(s=>s.id.startsWith(prefix+':')); assert.equal(v.length,3*count);
 const t=v.filter(s=>!s.id.endsWith('-l')&&!s.id.endsWith('-r'));assert(t.every(s=>n(s.x1-s.x0)===2&&n(s.z1-s.z0)===.32&&n(s.y1-s.y0)===.1));
 const feet=full.stacks.filter(s=>s.owner.startsWith(prefix+':'));
 assert.equal(feet.length,prefix==='low'?4:6);assert(feet.every(s=>s.family==='P18'));
 for(const f of feet)console.log(JSON.stringify(f));
}
assert.deepEqual(full.seats.map(s=>[s.dependent,s.support,n(s.z),n(s.xMax-s.xMin),n(s.yMax-s.yMin)]),[['low:10','landing:low-slab',-5.42,2,.1],['high:11','deck-slab',-1.5,2,.1]]);
const portal=full.portals.find(s=>s.from==='landing:high'&&s.to==='high:1');assert(portal&&n(portal.toY-portal.fromY)===.15);
assert.equal(n(full.solids.find(s=>s.id==='high:1').y0-full.solids.find(s=>s.id==='landing:high-slab').y1),.05);
assert.equal(foundationLengths().length,64); console.log('portal L.high/H1',JSON.stringify(portal)); console.log('PASS exact P0c dimensions and legal states; no movement/art claims');
writeFileSync(process.argv[3],JSON.stringify({J6,J6Wide,FND,states},null,2)+'\n');
