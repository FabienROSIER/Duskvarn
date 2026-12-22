import {test} from 'node:test';
import assert from 'node:assert/strict';
import {massifIsland} from '../src/massif-terrain.ts';
import {roofGeometry,fireGeometry} from '../src/massif-camp.ts';
const f=massifIsland(317,'bifurque'),origin=f.at(-60,-84),a=Math.PI/4;
const p=(x:number,z:number)=>({x:origin.x+x*Math.cos(a)+z*Math.sin(a),z:origin.z-x*Math.sin(a)+z*Math.cos(a)});
async function api(){const m=await import('../src/assises-pente.ts').catch(()=>undefined);assert.ok(m,'assise native absente');return m;}
test('vrai site pente : assise quatre appuis + raccord, extension accolée au même niveau et marche réelle',async()=>{
 const m=await api(),first=m.previewAssise(f,[],{...p(-1.1,0),a,kind:'bois',entry:'north'});
 assert.ok(first.ok,JSON.stringify(first));const one=first.assise;
 const second=m.previewAssise(f,[one],{...p(1.1,0),a,kind:'bois',join:one.id});
 assert.ok(second.ok,JSON.stringify(second));const all=[one,second.assise],site=m.withAssises(f,all);
 assert.ok(m.validateAssises(f,all));
 assert.ok(first.geometry.feet.length===4&&first.geometry.braces.length>0&&first.geometry.ramp);
 for(const foot of [...first.geometry.feet,...second.geometry.feet]){assert.equal(foot.y,f.height(foot));assert.ok(foot.length>=.035&&foot.length<=2.8);}
 assert.equal(site.height(p(-1.1,0)),site.height(p(1.1,0)));
 assert.ok(site.height(origin)>f.height(origin)+.5);
 assert.equal(roofGeometry(f,{...origin,a}).ok,false);
 assert.equal(f.height(origin),massifIsland(317,'bifurque').height(origin));
 const ground=first.geometry.ramp!.approach;
 let prev=ground;for(const to of [p(-1.1,.85),p(-1.1,0),p(1.1,0)]){const d=Math.hypot(to.x-prev.x,to.z-prev.z),n=Math.ceil(d/.04),from=prev;for(let i=1;i<=n;i++){const q={x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n};assert.ok(site.walkable(prev,q),JSON.stringify({prev,q,from,to}));prev=q;}}
 assert.ok(site.standable(p(1.1,0)));
 const highEdge=p(1.1,-.84),below=p(1.1,-.95);
 assert.equal(site.walkable(highEdge,below),false);
});
test('recouvrement, eau, obstacle, poteaux trop longs et rampe flottante refusés ; prix réel varie avec appuis',async()=>{
 const m=await api(),first=m.previewAssise(f,[],{...p(-1.1,0),a,kind:'bois',entry:'north'});assert.ok(first.ok);
 const one=first.assise;
 assert.equal(m.previewAssise(f,[one],{...p(-1.1,0),a,kind:'bois',entry:'north'}).ok,false);
 assert.equal(m.previewAssise(f,[],{...f.at(0,141),a:0,kind:'bois',entry:'north'}).ok,false);
 assert.equal(m.previewAssise(f,[],{...f.rocks[0]&&f.at(f.rocks[0].x,f.rocks[0].z),a:0,kind:'bois'}).ok,false);
 const absurd={...one,top:one.top+5};assert.equal(m.assiseGeometry(f,absurd).ok,false);
 const second=m.previewAssise(f,[one],{...p(1.1,0),a,kind:'bois',join:one.id});
 assert.ok(second.ok);assert.ok(second.geometry.cost.bois>first.geometry.cost.bois-first.geometry.ramp!.cost.bois);
 assert.equal(m.validateAssises(f,[{...second.assise,top:second.assise.top+1,entry:undefined}]),null);
});
