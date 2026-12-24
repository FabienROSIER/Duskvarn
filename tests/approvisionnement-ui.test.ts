import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {newWorld,place,transferCrate,serialize,stock,type State} from '../src/world.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {createLocalSupplyInteraction,localSupplySources,localSupplyText,createLocalSupplyFooter} from '../src/approvisionnement-ui.ts';
import {mountedSupplyPart} from '../src/approvisionnement-visual.ts';
import {mountAtelierPart} from '../src/ateliers-display.ts';
function camp(){const s=newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};assert(place(s,'etabli',{x:-9,z:17},0).ok);assert(place(s,'casier',{x:-7,z:18},0).ok);const [bench,crate]=s.buildings;for(let i=0;i<3;i++)assert(transferCrate(s,crate.id,'bois','deposit').ok);s.bag.bois=1;s.bag.fibre=0;return {s,bench,crate,session:clochesSession(s)};}
const ready={bench:true,crate:true,floor:true};
test('UI appoint : aucun choix automatique, source réelle locale, aperçu et confirmation séparés et à usage unique',()=>{
 const {s,bench,crate,session}=camp(),ui=createLocalSupplyInteraction(),raw=serialize(s);
 assert.deepEqual(localSupplySources(s).benches.map(x=>x.id),[bench.id]);assert.deepEqual(localSupplySources(s).crates.map(x=>x.id),[crate.id]);
 assert.equal(ui.prepare(session,'planche','','',ready).ok,false);assert.equal(ui.plan(),null);assert.equal(ui.confirm(session,ready).ok,false);assert.equal(serialize(s),raw);
 const q=ui.prepare(session,'planche',bench.id,crate.id,ready);assert.ok(q.plan,q.why);assert.equal(ui.plan(),q.plan);assert.equal(serialize(s),raw);assert.match(localSupplyText(q.plan),/1 bois du sac.*1 bois du Casier n°2.*1 planche/);
 assert.ok(ui.confirm(session,ready).ok);assert.equal(ui.plan(),null);assert.equal(stock(s).planche,1);assert.equal(crate.crate?.bois,2);const after=serialize(s);assert.equal(ui.confirm(session,ready).ok,false);assert.equal(serialize(s),after);
});
test('UI : annulation, changement de recette et modèles indisponibles brûlent le ticket sans paiement',()=>{
 const {s,bench,crate,session}=camp(),ui=createLocalSupplyInteraction(),raw=serialize(s);
 const p=ui.prepare(session,'planche',bench.id,crate.id,ready);assert.ok(p.plan);ui.clear();assert.equal(ui.confirm(session,ready).ok,false);
 assert.ok(ui.prepare(session,'planche',bench.id,crate.id,ready).ok);assert.equal(ui.prepare(session,'corde',bench.id,crate.id,ready).ok,false);assert.equal(ui.confirm(session,ready).ok,false);
 assert.ok(ui.prepare(session,'planche',bench.id,crate.id,ready).ok);assert.equal(ui.confirm(session,{...ready,crate:false}).ok,false);assert.equal(ui.confirm(session,ready).ok,false);assert.equal(serialize(s),raw);
});
test('UI : candidate sur autre rive ou hors portée jamais proposée ; modèle lié au vrai propriétaire/pose/maillage',()=>{
 const {s,bench,crate}=camp();s.buildings.push({...crate,id:'pose-999',x:200,z:0});assert.deepEqual(localSupplySources(s).crates.map(x=>x.id),[crate.id]);
 // Read actual GLB vertex data; CPU material represents the loaded slot identity.
 const raw=readFileSync(new URL('../art/da-public-2212/ateliers/Ateliers.glb',import.meta.url)),len=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+len)),bin=28+len,node=j.nodes.find((n:{name:string})=>n.name==='WorkbenchII'),p=j.meshes[node.mesh].primitives[0],a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView];
 const g=new T.BufferGeometry(),positions=Float32Array.from({length:a.count*3},(_,i)=>raw.readFloatLE(bin+(v.byteOffset??0)+(a.byteOffset??0)+i*4));g.setAttribute('position',new T.BufferAttribute(positions,3));const part={geometry:g,material:new T.MeshStandardMaterial({map:new T.Texture()})};
 const stage=new T.Group(),root=new T.Group();stage.add(root);root.position.set(bench.x,2,bench.z);root.rotation.y=bench.a;const mesh=mountAtelierPart(root,undefined,part)!;const mounted={b:bench,root,atelier:mesh};
 assert(mountedSupplyPart(stage,mounted,bench,2,part));assert(!mountedSupplyPart(stage,mounted,{...bench},2,part));assert(!mountedSupplyPart(stage,mounted,bench,3,part));assert(!mountedSupplyPart(stage,mounted,bench,2,undefined));
 mesh.visible=false;assert(!mountedSupplyPart(stage,mounted,bench,2,part));mesh.visible=true;mesh.material=new T.MeshStandardMaterial();assert(!mountedSupplyPart(stage,mounted,bench,2,part));mesh.material=part.material;root.rotation.y+=.1;assert(!mountedSupplyPart(stage,mounted,bench,2,part));root.rotation.y=bench.a;mesh.scale.x=2;assert(!mountedSupplyPart(stage,mounted,bench,2,part));mesh.scale.x=1;assert(mountedSupplyPart(stage,mounted,bench,2,part));
});

test('UI : stock modifié puis revenu à l’identique n’autorise pas un ancien aperçu',()=>{const {s,bench,crate,session}=camp(),ui=createLocalSupplyInteraction(),raw=serialize(s);assert.ok(ui.prepare(session,'planche',bench.id,crate.id,ready).ok);assert.ok(transferCrate(s,crate.id,'bois','withdraw').ok);assert.ok(transferCrate(s,crate.id,'bois','deposit').ok);assert.equal(serialize(s),raw);assert.equal(ui.confirm(session,ready).ok,false);assert.equal(ui.plan(),null);assert.equal(serialize(s),raw);});

test('UI : un seul pied de carnet, texte historique préservé et annonces sans doublon',()=>{
 let note='Note historique',writes:string[]=[];const status=createLocalSupplyFooter(()=>note,value=>{note=value;writes.push(value);});
 status('Choisis les deux sources');status('Choisis les deux sources');status('Aucun accès court libre au casier');assert.deepEqual(writes,['Choisis les deux sources','Aucun accès court libre au casier']);assert.equal(note,'Aucun accès court libre au casier');
 status(null);assert.equal(note,'Note historique');status(null);assert.equal(writes.length,3);
 status('Aperçu prêt');note='Fabrication normale';status(null);assert.equal(note,'Fabrication normale');
 status('Refus du modèle');status(null);assert.equal(note,'Fabrication normale');
});
