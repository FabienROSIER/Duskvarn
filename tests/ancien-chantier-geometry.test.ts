import {test} from 'node:test';
import assert from 'node:assert/strict';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {benchGeometry} from '../src/massif-assises.ts';
import {furnitureBody} from '../src/solides-usage.ts';
import {frame,occupied} from '../src/solides.ts';
async function api(){
 const m=await import('../src/ancien-chantier-geometry.ts').catch(()=>undefined);
 assert.ok(m,'Géométrie ancien chantier absente');return m;
}
for(const seed of [42,233,317])test('vestige '+seed+' sur pente réelle et deux approches visibles, moitié arrière seule portée',async()=>{
 const {ancienChantierGeometry,ancienChantierSite,chantierFloorAt,chantierMayUseBench}=await api();
 const f=massifIsland(seed,initialMassifProfile(seed)),g=ancienChantierGeometry(f)!;
 assert.ok(g,'vestige non supporté');const a=g.full.assise;
 assert.equal(a.a,0);assert.equal(a.entry,'south');assert.equal(g.full.feet.length,4);assert.ok(g.full.braces.length>=2);
 for(const p of g.full.feet){assert.equal(p.y,f.height(p));assert.ok(p.length>=.035&&p.length<=2.8);}
 assert.ok(g.full.ramp);assert.ok(g.sight.every(o=>o.distance<=8&&o.visible));
 assert.equal(benchGeometry(f,{x:a.x,z:a.z,a:0}).ok,false);
 assert.equal(g.full.cost.bois,13);assert.equal(g.repairCost,3);
 assert.equal(g.retainedPlanks.length,2);assert.equal(g.missingPlanks.length,3);
 const old=ancienChantierSite(f,g,'ruine'),done=ancienChantierSite(f,g,'restaure');
 const missing={x:a.x,z:a.z-.43},retained={x:a.x,z:a.z+.43};
 assert.equal(chantierFloorAt(g,'ruine',missing),null,'pas de plancher fantôme dans la bande');
 assert.equal(old.height(missing),f.height(missing));assert.equal(done.height(missing),a.top);
 assert.equal(chantierFloorAt(g,'ruine',retained),a.top);
 assert.equal(old.height(retained),a.top);assert.equal(done.height(retained),a.top);
 assert.ok(benchGeometry(old,g.bench).ok,'toute empreinte table porte sur moitié arrière');
 const p={x:a.x,z:a.z-.43};
 assert.ok(done.standable(p),'passage de travail effectivement marchable après réparation');
 assert.equal(chantierMayUseBench(done,g,p),true);
 assert.equal(chantierMayUseBench(done,g,{x:a.x+10,z:a.z}),false);
 assert.equal(done.snowAt?.(p),false);
 const body=furnitureBody('etabli')!;
 assert.ok(occupied(body,frame(g.bench,0).local(retained),.29),'table occupe réellement sa bande');
});
test('les anciennes planches/rampe et nouveaux apports ne modifient jamais le relief de base',async()=>{
 const {ancienChantierGeometry,ancienChantierSite,chantierFloorAt}=await api(),f=massifIsland(317,initialMassifProfile(317)),g=ancienChantierGeometry(f)!;
 const a=g.full.assise,r=g.full.ramp!,q={x:a.x,z:a.z-.4};
 const before=f.height(q);
 assert.equal(chantierFloorAt(g,'ruine',q),null);assert.ok(chantierFloorAt(g,'ruine',r.inner)!==null);
 assert.equal(ancienChantierSite(f,g,'restaure').height(q),a.top);assert.equal(f.height(q),before);
 // The near edge of a missing strip isn't a new platform. Its natural terrain remains if it exists.
 assert.ok(ancienChantierSite(f,g,'ruine').height(q)<a.top-.035);
});
test('rampe restaurée réellement franchissable : pieds sous son seuil ne bloquent pas un pas de .18m',async()=>{
 const {ancienChantierGeometry,ancienChantierSite}=await api();
 const f=massifIsland(317,initialMassifProfile(317)),g=ancienChantierGeometry(f)!,a=g.full.assise;
 const site=ancienChantierSite(f,g,'restaure'),target={x:a.x,z:a.z-.43};
 const start=g.full.ramp!.approach,n=60;let p=start;
 for(let i=1;i<=n;i++){const q={x:start.x+(target.x-start.x)*i/n,z:start.z+(target.z-start.z)*i/n};assert.ok(site.walkable(p,q),'rampe bloquée à '+JSON.stringify(q));p=q;}
});
test('absence de drapeau de quête : même atelier non réparé utilisable si un appui naturel est réellement accessible',async()=>{
 const {ancienChantierGeometry,ancienChantierSite,chantierMayUseBench}=await api();
 const f=massifIsland(317,initialMassifProfile(317)),g=ancienChantierGeometry(f)!,a=g.full.assise;
 const p={x:a.x,z:a.z-.43};
 assert.equal(chantierMayUseBench(ancienChantierSite(f,g,'ruine'),g,p),false);
 // Counterfactual pure support: if the underlying terrain were level enough,
 // the missing boards would not artificially lock the same workshop.
 const flat={...f,height:()=>a.top-.14,standable:()=>true,walkable:()=>true};
 const alternative=ancienChantierSite(flat,g,'ruine');
 assert.ok(alternative.standable(p));
 assert.equal(chantierMayUseBench(alternative,g,p),true);
});
