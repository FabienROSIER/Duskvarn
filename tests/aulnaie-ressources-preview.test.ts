import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,serialize,restore,islandToWorld,act,atSea,boatPose,choosePassage,dist,step,voyageStatus,place,footInteraction} from '../src/world.ts';
import {PONTON_AULNAIE,VEILLEMER_CORDAGE} from '../src/aulnaie.ts';
import {premierAccostage} from './defile-fixture.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';
import {AULNAIE_FIBRE_ID} from '../src/aulnaie-ressources-codec.ts';
import {MeshStandardMaterial} from 'three';
const attempted=await import('../src/aulnaie-ressources-preview.ts').catch(e=>{
 if(e?.code!=='ERR_MODULE_NOT_FOUND'||!String(e.message).includes('aulnaie-ressources-preview.ts'))throw e;
 return null;
});
function api(){assert.ok(attempted,'Le banc de modèle Aulnaie B est absent');return attempted;}
const bytes=readFileSync(new URL('../src/assets/ressources-rivage.glb',import.meta.url));
const seeds=[42,233,...Array.from({length:30},(_,i)=>i)];
const family={id:AULNAIE_FIBRE_ID,left:3};
const site={x:-15,z:31.55};
async function asset(){
 const a=api();const w=globalThis as any,previous={self:w.self,createImageBitmap:w.createImageBitmap,ProgressEvent:w.ProgressEvent};
 w.self=w;w.ProgressEvent??=class extends Event{constructor(t,init={}){super(t);Object.assign(this,init)}};
 // CPU GLTFLoader: actual geometry bytes; the browser JPEG decoding is NOT emulated here.
 w.createImageBitmap=async()=>({width:768,height:384,close(){}});
 try{return await a.loadAulnaieReedsLab(Uint8Array.from(bytes).buffer);}
 finally{for(const k of Object.keys(previous))if(previous[k]===undefined)delete w[k];else w[k]=previous[k];}
}
function actualFirstDock(seed:number){
 if(seed!==2)return premierAccostage(seed);
 // The usual direct waypoint crosses an obstacle on seed2. Follow the actual
 // alternate walk to the SAME historic harbor; no position/time/stock setter.
 const s=matinSansHache(seed);marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
 marcher(s,{x:22,z:-9},1);for(const [x,z] of [[22,-5],[30,-5],[42,0]])marcher(s,{x,z},.9);
 marcher(s,s.chart.docks.home.land,1.3);assert(choosePassage(s,'chenal').ok);assert(act(s).ok&&atSea(s));
 for(let i=0;i<4600;i++){
  const v=voyageStatus(s),b=boatPose(s);if(v.action==='dock'){assert(act(s).ok);break;}
  const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=dist(b,v.target);
  step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});
 }
 assert.equal(s.region,'shoal');assert(!atSea(s));return s;
}
function go(s,x,z,r=.14){marcher(s,islandToWorld(s.seed,'shoal',{x,z}),r);}
function arrive(seed){
 const s=actualFirstDock(seed);
 for(const q of [[0,11],[-1,17],[-1,24],[1,30],[1,33]])go(s,q[0],q[1]);
 assert.equal(footInteraction(s).kind,'digue-aulnaie');return s;
}
function viaDigue(seed){
 const s=arrive(seed);assert(act(s).ok);assert.equal(s.aulnaieDigue,'oseraie');
 go(s,1,34);go(s,-15,34);go(s,site.x,site.z+1.1);return s;
}
function exact(s){const raw=serialize(s);assert.equal(serialize(restore(raw)),raw);return raw;}
test('Aulnaie B : vrai GLB intact, pas de faux modèle, preview monochamp avec owner, pivot, stock et aucune activation',async()=>{
 const a=api(),m=await asset();assert(m);
 try{
  const s=viaDigue(42),before=exact(s),slot=a.prepareAulnaiePreview(s,family,m);
  assert.equal(slot.status,'preview');assert.equal(slot.ready,false);assert.equal(slot.canHarvest,false);assert.equal(slot.id,AULNAIE_FIBRE_ID);
  assert.equal(slot.left,3);assert.equal(slot.owner,s);assert.equal(slot.mesh.parent,null);
  assert.equal(slot.mesh.geometry.getAttribute('position').count,435);
  assert.equal(slot.mesh.geometry.index.count/3,476);assert.equal(slot.mesh.material.map.image.width,768);
  const p=islandToWorld(42,'shoal',site);assert.deepEqual(slot.mesh.position.toArray(),[p.x,.93,p.z]);
  assert.equal(a.validateAulnaiePreview(s,family,slot,m),true);assert.equal(serialize(s),before);
  assert.equal(a.prepareAulnaiePreview(s,family,{}).status,'unavailable');
  const corrupt=Uint8Array.from(bytes);corrupt[corrupt.length-1]^=1;assert.equal(await a.loadAulnaieReedsLab(corrupt.buffer),null);
 }finally{m.dispose();}
});
test('Aulnaie B : 32 graines, 435 sommets et 289 points sous enveloppe, position initiale et miroirs refusés si hors marges',async()=>{
 const a=api(),m=await asset();assert(m);
 try{for(const seed of seeds){const s=newWorld(seed),raw=serialize(s);
  const original=a.probeAulnaieTerrain(s,m,{x:-15,z:32});
  assert.equal(original.ok,false);assert.match(original.reason,/digue/);
  const unsafe=a.probeAulnaieTerrain(s,m,{x:-16.05,z:32});
  assert.equal(unsafe.ok,false);assert.ok(unsafe.minEnvelope<.36);
  const mirror=a.probeAulnaieTerrain(s,m,{x:16.05,z:32});
  assert.equal(mirror.ok,false);assert.ok(mirror.minEnvelope<.36);
  const good=a.probeAulnaieTerrain(s,m,site);
  assert.equal(good.ok,true,JSON.stringify(good));assert.equal(good.samples,435);assert.equal(good.envelopeSamples,289);
  assert.ok(good.minEnvelope>.52&&good.minVertex>.61);assert.ok(good.deckMargin>=.29);assert.ok(good.pontonMargin>4.1);
  assert.ok(good.rootMax<.05&&good.rootMin>-.08);
  const east=a.probeAulnaieTerrain(s,m,{x:15,z:31.55});assert.equal(east.ok,false);assert.ok(east.rootMax>.05);
  assert.equal(serialize(s),raw);
 }}finally{m.dispose();}
});
test('Aulnaie B : 32 vrais trajets aube-quai-digue-site-retour, sans blessure ni écriture, slot lié au vrai état',async()=>{
 const a=api(),m=await asset();assert(m);
 try{for(const seed of seeds){const s=viaDigue(seed),before=exact(s);
  const slot=a.prepareAulnaiePreview(s,family,m);assert.equal(slot.status,'preview',seed+' '+JSON.stringify(slot.reason));
  assert.equal(a.validateAulnaiePreview(s,family,slot,m),true);assert.equal(serialize(s),before);
  go(s,site.x,site.z);go(s,-15,34);go(s,1,34);
  assert.equal(s.player.hp,100);assert.equal(s.died,0);assert(exact(s));
  assert.equal(a.validateAulnaiePreview(s,family,slot,m),false);
 }}finally{m.dispose();}
});
function row(s,dest){
 for(let i=0;i<3200;i++){
  const h=boatPose(s),dx=dest.x-h.x,dz=dest.z-h.z,length=Math.hypot(dx,dz);
  if(length<.95&&Math.abs(h.speed)<.35)return;
  const d0=Math.atan2(dx,dz)-h.heading,d=Math.atan2(Math.sin(d0),Math.cos(d0));
  step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&length>.8?Math.min(.75,length*.48):0});
 }assert.fail('sea blocked');
}
test('Aulnaie B : vraie claie et vrai ponton, approche sur terre et retour mer, 42/233',async()=>{
 const a=api(),m=await asset();assert(m);
 try{for(const seed of [42,233]){
  const initial=arrive(seed),raw=exact(initial),s=restore(raw)!;
  go(s,0,36.4);assert.equal(footInteraction(s).kind,'veillemer');assert(act(s).ok&&s.veillemerPassage);
  go(s,-15,36.4);go(s,site.x,site.z+1.1);let before=exact(s);
  assert.equal(a.prepareAulnaiePreview(s,family,m).status,'preview');assert.equal(serialize(s),before);
  go(s,site.x,site.z);go(s,-15,36.4);go(s,0,36.4);assert.equal(s.died,0);
  const pont=restore(raw)!;go(pont,VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z,.12);assert(act(pont).ok&&pont.veillemerPonton);
  for(const q of [[1,30],[-1,24],[-1,17],[0,11]])go(pont,q[0],q[1]);
  marcher(pont,pont.chart.docks.shoal.land,.65);assert(act(pont).ok&&atSea(pont));
  const w=(x,z)=>islandToWorld(seed,'shoal',{x,z});
  for(const p of [w(-38,1),w(-38,40),w(PONTON_AULNAIE.berth.x,PONTON_AULNAIE.berth.z)])row(pont,p);
  assert.equal(voyageStatus(pont).action,'dock');assert(act(pont).ok&&pont.aulnaieDocked);go(pont,site.x,site.z+1.1);
  before=exact(pont);assert.equal(a.prepareAulnaiePreview(pont,family,m).status,'preview');assert.equal(serialize(pont),before);
  go(pont,site.x,site.z);go(pont,-15,36.4);assert(act(pont).ok&&atSea(pont));
  assert.equal(a.prepareAulnaiePreview(pont,family,m).status,'blocked');
  for(const p of [w(-38,40),w(-38,1),pont.chart.docks.shoal.berth])row(pont,p);
  assert(act(pont).ok&&!pont.aulnaieDocked);assert.equal(pont.player.hp,100);assert.equal(pont.died,0);assert(exact(pont));
 }}finally{m.dispose();}
});
test('Aulnaie B : vrai atelier posé dans un ancien carnet, aucune suppression ou relocalisation du slot ni du camp',async()=>{
 const a=api(),m=await asset();assert(m);
 try{
  // Financing in this old-camp fixture alone is synthetic; old placement is the native operation.
  const s=arrive(42);s.bag={bois:100,pierre:100,fibre:100,baies:100};s.axe=true;
  assert(act(s).ok);go(s,1,34);go(s,-15,34);
  assert(place(s,'scierie',islandToWorld(42,'shoal',{x:-14.75,z:32.75}),Math.PI/4).ok);
  const old=exact(s),prior=restore(old)!;const found=a.prepareAulnaiePreview(prior,family,m);
  assert.equal(found.status,'blocked');assert.match(found.reason,/ouvrage|emprise/);
  assert.equal(serialize(prior),old);assert.equal(prior.buildings.filter(b=>b.kind==='scierie').length,1);
 }finally{m.dispose();}
});
test('Aulnaie B : autre owner, autre stock, pose décalée, autre matériau, modèle détruit et chemin sec impossible ne valident pas',async()=>{
 const a=api(),m=await asset();assert(m);
 try{
  const s=viaDigue(42),old=exact(s),slot=a.prepareAulnaiePreview(s,family,m);assert.equal(slot.status,'preview');
  assert.equal(a.validateAulnaiePreview(restore(old),family,slot,m),false);
  assert.equal(a.validateAulnaiePreview(s,{...family,left:2},slot,m),false);
  assert.equal(a.prepareAulnaiePreview(s,{...family,left:0,regrowAt:s.t+900},m).status,'empty');
  const x=slot.mesh.position.x;slot.mesh.position.x+=.1;assert.equal(a.validateAulnaiePreview(s,family,slot,m),false);slot.mesh.position.x=x;
  const mat=slot.mesh.material;slot.mesh.material=new MeshStandardMaterial();assert.equal(a.validateAulnaiePreview(s,family,slot,m),false);slot.mesh.material.dispose();slot.mesh.material=mat;
  const image=mat.map.image;mat.map.image={width:768,height:384};assert.equal(a.validateAulnaiePreview(s,family,slot,m),false);mat.map.image=image;
  const attr=slot.mesh.geometry.getAttribute('position'),oldX=attr.getX(0);attr.setX(0,oldX+.01);assert.equal(a.validateAulnaiePreview(s,family,slot,m),false);attr.setX(0,oldX);
  assert.equal(a.validateAulnaiePreview(s,family,slot,m),true);assert.equal(serialize(s),old);
  const remote=newWorld(42);assert.equal(a.prepareAulnaiePreview(remote,family,m).status,'blocked');
  // A deliberately disconnected/wet in-memory pose is a negative geometry fixture only.
  const wet=restore(old)!;Object.assign(wet.player,islandToWorld(42,'shoal',{x:-15,z:29.25}));
  assert.equal(a.prepareAulnaiePreview(wet,family,m).status,'blocked');
  m.dispose();assert.equal(a.validateAulnaiePreview(s,family,slot,m),false);
 }finally{m.dispose();}
});
