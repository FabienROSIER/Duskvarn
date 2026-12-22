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
test('assemblage partage réellement les deux pieds de la jonction et la face contreventée, prix calculé sur l’union',async()=>{
 const m=await api(),a1=m.previewAssise(f,[],{...p(-1.1,0),a,kind:'bois',entry:'north'});assert.ok(a1.ok);
 const a2=m.previewAssise(f,[a1.assise],{...p(1.1,0),a,kind:'bois',join:a1.assise.id});assert.ok(a2.ok);
 assert.equal(typeof m.assemblyMaterials,'function','facture de supports communs absente');
 const both=m.validateAssises(f,[a1.assise,a2.assise])!;
 const total=m.assemblyMaterials(both),separate=m.assemblyMaterials([both[0]]),other=m.assemblyMaterials([both[1]]);
 const shared=both[0].feet.filter(x=>both[1].feet.some(y=>Math.hypot(x.x-y.x,x.z-y.z)<1e-6&&Math.abs(x.y-y.y)<1e-6));
 assert.equal(shared.length,2);
 assert.ok(total.bois<separate.bois+other.bois);
 assert.ok(total.pierre<separate.pierre+other.pierre);
 assert.deepEqual(m.assemblyMaterials([...both].reverse()),total);
});
import {premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
import {constructionGround,canPlace,dist,serialize} from '../src/world.ts';
for(const [seed,dx,dz] of [[42,4,5],[317,6,4]])test('préflight géométrie générique sur vrai terrain Goulet (pas un raccord moteur) '+seed,async()=>{
 const m=await api(),w=premierAccostage(seed),q={x:w.player.x+dx,z:w.player.z+dz};
 // Host de géométrie seul, sur relief natif et roches connues; aucune marche ni construction de la version historique redirigée.
 const height=(p:{x:number;z:number})=>constructionGround(w,p.x,p.z);
 const standable=(p:{x:number;z:number})=>[[0,0],[.29,0],[-.29,0],[0,.29],[0,-.29]].every(([x,z])=>height({x:p.x+x,z:p.z+z})>=.35)&&
  !w.shoal.nodes.some(n=>n.left>0&&n.max>=5&&dist(n,p)<(n.kind==='pierre'?1.15:.64)+.29);
 const terrain={height,standable,walkable:(a:{x:number;z:number},b:{x:number;z:number})=>standable(b)&&Math.abs(height(b)-height(a))<=.18,dock:w.chart.docks.shoal};
 marcher(w,q,2);
 assert.equal(canPlace(w,'etabli',q,Math.PI/4).why,'Terrain trop incliné');
 const before=serialize(w),g=m.previewAssise(terrain,[],{...q,a:Math.PI/4,kind:'bois'});
 assert.ok(g.ok,JSON.stringify(g));assert.ok(g.geometry.feet.every(x=>x.y===height(x)));
 assert.equal(serialize(w),before); // aucun ouvrage ni save altéré dans le vrai Goulet.
});
