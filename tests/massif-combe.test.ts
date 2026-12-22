import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {massifBaseSite,massifActiveSite,readMassifSession,saveMassifSession,presentationMassif,stepMassifSession} from '../src/massif.ts';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {dist,stock} from '../src/world.ts';
import {walkMassif} from './massif-recovery-fixture.ts';
const idle={steer:0,throttle:0};
const fixture=(seed=42)=>readMassifSession(readFileSync(new URL('../experiments/massif-frein-ancrage/fixtures/'+(seed===42?'42-quai':'317-quai-fer')+'.json',import.meta.url),'utf8'))!;
async function api(){const m=await import('../src/massif-combe.ts').catch(()=>undefined);assert.ok(m,'Combe native absente');return m;}
test('combe réellement au relief distinct, ressources natives et pin décoratif permanent',async()=>{
 const m=await api();
 for(const seed of [42,233,317]){
  const f=massifIsland(seed,initialMassifProfile(seed)),g=m.combeGeometry(f);
  assert.equal(g.resources.length,4);assert.deepEqual(g.resources.map(n=>[n.kind,n.max]),[['bois',6],['bois',5],['pierre',5],['fibre',3]]);
  assert.equal(g.decorative.length,1);assert.equal(g.decorative[0].radius,.64);
  assert.equal(g.resources.reduce((a,n)=>a+n.max,0),19);
  assert.ok(g.resources.every(n=>f.standable(n)&&f.height(n)>=14));
  assert.ok(g.approaches.every(p=>f.standable(p)&&dist(p,g.center)>=7));
  for(const n of g.resources)assert.equal(m.combeRadius(n),n.kind==='bois'?.64:n.kind==='pierre'?1.15:0);
  assert.ok(g.resources.every(n=>dist(n,g.decorative[0])>2));
 }
});
test('opt-in seulement au vrai quai, sauvegarde105, aucun paiement ni récolte à distance',async()=>{
 const m=await api(),s=fixture(),before=saveMassifSession(s),bag={...s.core.world.bag};
 assert.ok(m.enableCombe(s).ok);assert.deepEqual(s.core.world.bag,bag);assert.equal(JSON.parse(saveMassifSession(s)).version,105);
 const raw=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(raw)!),raw);
 assert.equal(m.enableCombe(s).ok,false);assert.equal(m.gatherCombe(s).ok,false);
 assert.equal(saveMassifSession(s),raw);assert.equal(saveMassifSession(readMassifSession(before)!),before);
});
test('marcher dans la vraie combe : collision pin, récolte à la hache et épuisement réellement compté, déco non récoltable',async()=>{
 const m=await api(),s=fixture(),g=m.combeGeometry(massifBaseSite(s));
 assert.ok(m.enableCombe(s).ok);
 const f=massifBaseSite(s);walkMassif(s,f.at(0,122));for(const p of f.west.slice(4).reverse())walkMassif(s,p);walkMassif(s,g.approaches[0]);
 const pin=m.combeNodes(s)[0];assert.equal(massifActiveSite(s).standable(pin),false);
 walkMassif(s,g.center,.05);const p={x:pin.x+1.6,z:pin.z};walkMassif(s,p,.04);
 assert.equal(m.reachCombe(s)?.id,pin.id);const before=s.core.world.bag.bois,stamina=s.core.world.player.stamina;
 assert.ok(s.core.world.axe);assert.ok(m.gatherCombe(s).ok);assert.equal(s.core.world.bag.bois-before,3);assert.equal(s.core.world.player.stamina,stamina-7);
 assert.equal(m.combeNodes(s)[0].left,3);assert.ok(m.gatherCombe(s).ok);assert.equal(s.core.world.bag.bois-before,6);
 const empty=m.combeNodes(s)[0];assert.equal(empty.left,0);assert.equal(empty.regrowAt,s.core.world.t+1800);assert.equal(massifActiveSite(s).standable(pin),true);
 assert.equal(massifActiveSite(s).standable(g.decorative[0]),false);assert.equal(m.gatherCombe(s,pin.id).ok,false);
 const raw=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(raw)!),raw);
});
import {previewMassifCamp,placeMassifCamp,removeMassifCamp} from '../src/massif-camp.ts';
import {returnMassif} from './massif-recovery-fixture.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {walkDent} from './dent-recovery-fixture.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
async function toCombe(s:ReturnType<typeof fixture>){
 const m=await api(),f=massifBaseSite(s),g=m.combeGeometry(f);
 assert.ok(m.enableCombe(s).ok);walkMassif(s,f.at(0,122));for(const p of f.west.slice(4).reverse())walkMassif(s,p);walkMassif(s,g.approaches[0]);walkMassif(s,g.center,.05);return {m,g,f};
}
test('pas de faux jaune ou récolte pose/stock insuffisant, affleurement bloque construction tant vivant et pin tordu distinct de la récolte',async()=>{
 const s=fixture(),{m,g}=await toCombe(s),pin=m.combeNodes(s)[0],p={x:pin.x+1.6,z:pin.z};
 walkMassif(s,p,.04);const raw=saveMassifSession(s);assert.equal(previewMassifCamp(s,'feu',pin).ok,false);
 assert.equal(saveMassifSession(s),raw);assert.ok(m.combeActionReady(s));
 const old=s.core.world.bag.bois;s.core.world.bag.bois=1e6;
 assert.equal(m.combeActionReady(s),false);const full=saveMassifSession(s);assert.equal(m.gatherCombe(s).ok,false);assert.equal(saveMassifSession(s),full);
 s.core.world.bag.bois=old;s.core.world.player.stamina=0;
 const tired=saveMassifSession(s);assert.equal(m.gatherCombe(s).ok,false);assert.equal(saveMassifSession(s),tired);
 for(let i=0;i<8;i++)stepMassifSession(s,.25,idle);assert.ok(s.core.world.player.stamina>=7);
 assert.ok(m.gatherCombe(s).ok);
 const visual=presentationMassif(s)?.combe;assert.ok(visual?.resources.some(n=>n.id===pin.id&&n.left===3&&n.radius===.64));
 assert.ok(visual?.decorative.some(n=>!('left' in n)&&n.radius===.64));
});
test('canonique LAB105, anciens LAB104 protégés et données nœuds inconnues ou incohérentes refusées',async()=>{
 const s=fixture(),{m}=await toCombe(s),pin=m.combeNodes(s)[0];walkMassif(s,{x:pin.x+1.6,z:pin.z},.04);assert.ok(m.gatherCombe(s).ok);
 const raw=saveMassifSession(s),old=readFileSync(new URL('../experiments/massif-frein-ancrage/fixtures/42-quai.json',import.meta.url),'utf8');
 for(const edit of [(x:any)=>x.combe.unknown={left:0},(x:any)=>x.combe[pin.id].left=9,(x:any)=>x.combe[pin.id].regrowAt=999,(x:any)=>x.combe[pin.id].left=0,(x:any)=>x.combe[pin.id].left=6,(x:any)=>{x.combe[pin.id]={left:0,regrowAt:1}},(x:any)=>{x.requires.pop()},(x:any)=>x.version=104,(x:any)=>{delete x.combe},(x:any)=>{delete x.massif}]){
  const bad=JSON.parse(raw);edit(bad);assert.equal(readMassifSession(JSON.stringify(bad)),null);
 }
 for(const [a,b] of [[old,raw],[raw,old]]){
  const key='duskvarn-v1-1',bytes=new Map([[key,a],[key+'-backup',b]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
  try{const item=readCarnet('1',true);assert.equal(item.future,true);assert.equal(item.selectedRaw,null);assert.equal(item.canRotate(a),false);assert.equal(bytes.get(key),a);assert.equal(bytes.get(key+'-backup'),b);}
  finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});
const measure=(s:ReturnType<typeof fixture>)=>({t:s.core.world.t,bag:{...s.core.world.bag},hp:s.core.world.player.hp,temp:s.core.world.player.temp});
async function gatherAll(s:ReturnType<typeof fixture>,m:Awaited<ReturnType<typeof api>>,g:ReturnType<Awaited<ReturnType<typeof api>>['combeGeometry']>){
 const count:number[]=[];
 for(let i=0;i<4;i++){
  const n=m.combeNodes(s)[i];walkMassif(s,g.center,.05);
  const target=i===0?{x:n.x+1.6,z:n.z}:i===1?{x:n.x-1.6,z:n.z}:{x:g.center.x,z:g.center.z+2.03};
  walkMassif(s,target,.04);let acts=0;
  while(n.left){assert.equal(m.reachCombe(s)?.id,n.id);while(!m.combeActionReady(s))stepMassifSession(s,.25,idle);assert.ok(m.gatherCombe(s,n.id).ok);acts++;}
  count.push(acts);
 }
 return count;
}
test('repousse native en temps joué pendant véritable autre sortie Dent, gisement/fibre/pin, ouvrage à moins de 4m empêche le second',async()=>{
 const s=fixture(),{m,g,f}=await toCombe(s),before=measure(s);
 const acts=await gatherAll(s,m,g);assert.deepEqual(acts.slice(0,2),[2,2]);assert.equal(s.core.world.bag.bois-before.bag.bois,11);assert.equal(s.core.world.bag.pierre-before.bag.pierre,5);assert.equal(s.core.world.bag.fibre-before.bag.fibre,3);
 const [pin,other,stone,fibre]=m.combeNodes(s);assert.ok([pin,other,stone,fibre].every(n=>n.left===0&&n.regrowAt!==undefined));
 assert.equal(massifActiveSite(s).standable(stone),true);
 walkMassif(s,g.center,.05);
 const fire={x:pin.x-2,z:pin.z};assert.ok(dist(fire,pin)<4&&dist(fire,stone)>4);
 assert.ok(placeMassifCamp(s,'feu',fire).ok);
 const exhausted=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(exhausted)!),exhausted);
 walkMassif(s,g.approaches[0]);walkMassif(s,f.west[4]);for(const p of f.west.slice(5))walkMassif(s,p);
 const out=returnMassif(s),next=readMassifSession(out)!;assert.ok(next&&!next.massif?.trip);
 const d=dentIsland(s.core.world.seed);for(const q of d.west.slice(1))walkDent(next.core,q);
 assert.equal(next.core.world.player.hp,100);
 const due=[...m.combeNodes(next)].map(n=>n.regrowAt!);
 function until(t:number){while(next.core.world.t<t)stepMassifSession(next,.25,idle);}
 until(due[3]+1);assert.deepEqual(m.combeNodes(next).map(n=>n.left),[0,0,0,3]);
 until(due[1]+1);assert.deepEqual(m.combeNodes(next).map(n=>n.left),[0,5,0,3]);
 until(due[2]+1);assert.deepEqual(m.combeNodes(next).map(n=>n.left),[0,5,5,3]);
 assert.equal(next.core.world.player.hp,100);
 const regrown=saveMassifSession(next);assert.equal(saveMassifSession(readMassifSession(regrown)!),regrown);
});
test('une structure historique dans la zone empêche activation atomique; carnets sans combe inchangés',async()=>{
 const s=fixture(),m=await api(),f=massifBaseSite(s),g=m.combeGeometry(f);
 walkMassif(s,f.at(0,122));for(const p of f.west.slice(4).reverse())walkMassif(s,p);walkMassif(s,g.approaches[0]);walkMassif(s,g.center,.05);
 assert.ok(placeMassifCamp(s,'feu',g.resources[0]).ok);
 walkMassif(s,g.approaches[0]);walkMassif(s,f.west[4]);for(const p of f.west.slice(5))walkMassif(s,p);walkMassif(s,f.dock.land);
 const raw=saveMassifSession(s);assert.equal(JSON.parse(raw).version,104);assert.equal(m.enableCombe(s).ok,false);assert.equal(saveMassifSession(s),raw);
});
test('repousse ne pousse pas sous les pieds, puis retrait de la vraie construction rétablit le cycle',async()=>{
 const s=fixture(),{m,g}=await toCombe(s),pin=m.combeNodes(s)[0];
 walkMassif(s,{x:pin.x+1.6,z:pin.z},.04);assert.ok(m.gatherCombe(s).ok);assert.ok(m.gatherCombe(s).ok);
 const due=pin.regrowAt!;
 // Contrôle unitaire du seuil horloge : le trajet complet 2700s est testé séparément.
 s.core.world.t=due-.1;stepMassifSession(s,.25,idle);assert.equal(pin.left,0);assert.equal(pin.regrowAt,due);
 walkMassif(s,g.center,.04);assert.ok(dist(presentationMassif(s)!.player,pin)>2);
 for(let i=0;i<5;i++)stepMassifSession(s,.25,idle);assert.equal(pin.left,6);assert.equal(pin.regrowAt,undefined);
 walkMassif(s,{x:pin.x+1.6,z:pin.z},.04);assert.ok(m.gatherCombe(s).ok);assert.ok(m.gatherCombe(s).ok);
 const fire={x:pin.x-2,z:pin.z};walkMassif(s,g.center,.04);assert.ok(placeMassifCamp(s,'feu',fire).ok);
 s.core.world.t=pin.regrowAt!+.01;m.advanceCombe(s);assert.equal(pin.left,0);
 walkMassif(s,{x:pin.x-1,z:pin.z+2.3},.04);assert.ok(removeMassifCamp(s,'feu').ok);assert.ok(dist(presentationMassif(s)!.player,pin)>2);
 for(let i=0;i<5;i++)stepMassifSession(s,.25,idle);assert.equal(pin.left,6);assert.equal(pin.regrowAt,undefined);
});
test('fer réservé LAB104 combine combe105 sans dupliquer le kit ni la restauration',async()=>{
 const s=fixture(317),m=await api(),beforeKit=s.core.ferrage?.kits;assert.ok(m.enableCombe(s).ok);
 const raw=saveMassifSession(s),r=readMassifSession(raw)!;assert.ok(r);assert.equal(JSON.parse(raw).version,105);assert.equal(r.anchor?.method,'fer');assert.equal(r.core.ferrage?.kits,beforeKit);assert.equal(saveMassifSession(r),raw);
});
test('un état ressource runtime incomplet n’est jamais normalisé en stock gratuit lors de l’export',async()=>{
 const s=fixture(),m=await api();assert.ok(m.enableCombe(s).ok);s.combe!.nodes.pop();
 const raw=saveMassifSession(s);assert.equal(JSON.parse(raw).version,105);assert.equal(readMassifSession(raw),null);
});
import {compareCombe,revisitCombe} from './massif-combe-journey-fixture.ts';
for(const seed of [42,317])test('vrai choix de ravitaillement '+seed+' : A combe vs meilleur B de sept chemins, mêmes achats/carnet puis vraie revisite',()=>{
 const r=compareCombe(seed),{a,b,best}=r;
 assert.deepEqual(a.prepStart,b.prepStart);assert.deepEqual(a.prepStart,best.prepStart);
 assert.deepEqual(a.acts,[2,2,2,3]);assert.equal(a.common.bag.bois<4,true);assert.equal(a.common.bag.pierre,2);assert.equal(a.common.bag.fibre,0);
 assert.deepEqual(a.afterHarvest.bag,b.afterHarvest.bag);assert.deepEqual(a.afterHarvest.bag,best.afterHarvest.bag);
 assert.deepEqual(a.work.end.bag,best.work.end.bag);assert.deepEqual(a.work.end.stock,best.work.end.stock);
 assert.equal(a.work.end.hp,100);assert.equal(best.work.end.hp,100);assert.equal(a.work.end.stock.lame,true);assert.equal(best.work.end.stock.lame,true);
 assert.ok(a.work.heatAfter>=a.work.heatBefore&&best.work.heatAfter>=best.work.heatBefore);
 assert.ok(r.variants.some(v=>v.run));assert.ok(best.work.end.t<=b.work.end.t);
 assert.equal(a.s.chantier?.phase,'restaure');assert.equal(best.s.chantier?.phase,'restaure');
 assert.deepEqual(a.s.combe?.nodes.map(n=>n.left),[0,0,0,0]);assert.deepEqual(best.s.combe?.nodes.map(n=>n.left),[6,5,5,3]);
 const v=revisitCombe(a.s);assert.equal(v.end.hp,100);assert.deepEqual(v.nodes.map(n=>n.left),[3,5,0,0]);
 const fixtures=Object.entries({quai:a.quai,harvest:a.harvest,work:a.work.raw,best:best.work.raw,out:v.out,regrown:v.regrown,second:v.second});
 for(const [name,raw] of fixtures){
  assert.equal(saveMassifSession(readMassifSession(raw)!),raw);
  const old=readFileSync(new URL('../experiments/massif-combe/fixtures/'+seed+'-'+name+'.json',import.meta.url),'utf8');assert.equal(raw,old,'carnet vrai '+seed+'-'+name);
 }
});
import {mountMassifSled,dismountMassifSled,interactMassifSession} from '../src/massif.ts';
test('deux lignes de vue et deux approches jouées, pin décoratif sans action même à portée, récolte à pied seulement',async()=>{
 const s=fixture(),{m,g,f}=await toCombe(s);
 for(const p of g.approaches){
  const tree=g.resources[1],a=f.height(p)+1.55,b=f.height(tree)+2.4,L=dist(p,tree),n=Math.ceil(L/.1);
  for(let i=1;i<n;i++){const t=i/n,q={x:p.x+(tree.x-p.x)*t,z:p.z+(tree.z-p.z)*t};assert.ok(f.height(q)<a+(b-a)*t-.1);}
  walkMassif(s,p,.04);assert.ok(dist(p,presentationMassif(s)!.player)<.06);
  walkMassif(s,g.center,.05);
 }
 walkMassif(s,{x:g.center.x,z:g.center.z-1.4},.04);assert.ok(dist(g.decorative[0],presentationMassif(s)!.player)<2.65);
 assert.equal(m.reachCombe(s),undefined);assert.equal(m.combeActionReady(s),false);assert.equal(m.gatherCombe(s).ok,false);
 walkMassif(s,g.center,.05);const pin=m.combeNodes(s)[0];walkMassif(s,{x:pin.x+1.6,z:pin.z},.04);assert.equal(m.reachCombe(s)?.id,pin.id);
 assert.ok(mountMassifSled(s,0).ok);const mounted=saveMassifSession(s);assert.equal(m.gatherCombe(s).ok,false);assert.equal(saveMassifSession(s),mounted);assert.ok(dismountMassifSled(s).ok);
 const boat=fixture();assert.ok(m.enableCombe(boat).ok);assert.ok(interactMassifSession(boat).ok);assert.equal(m.gatherCombe(boat).ok,false);assert.equal(m.combeActionReady(boat),false);
});
test('les géométries natives dérivées sont stables, une vue DA ne modifie pas la ressource future',async()=>{
 const m=await api(),s=fixture(),f=massifBaseSite(s),g=m.combeGeometry(f);
 assert.throws(()=>{g.resources[0].max=100;});
 assert.throws(()=>{g.decorative[0].radius=0;});
 assert.ok(m.enableCombe(s).ok);assert.equal(m.combeNodes(s)[0].max,6);
 const view=presentationMassif(s)!.combe!;view.resources[0].left=0;assert.equal(m.combeNodes(s)[0].left,6);
});
