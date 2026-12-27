import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,place,canPlace,choose,manage,restore,serialize,stock,step,production,warmth,type State} from '../src/world.ts';
import {frame} from '../src/solides.ts';
import {saveClochesSession,readClochesSession} from '../src/cloches-session.ts';

const canopy={x:-9,z:17},token='construction-work-canopy.v1';
const local=(a:number,x:number,z:number)=>{const d=frame(canopy,-a).normal(x,z);return {x:canopy.x+d.x,z:canopy.z+d.z};};
function fixture(a=0){
 const s=newWorld(118);s.t=650;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};
 s.atelier={...stock(s),planche:20,corde:20,bench2:true};
 if(a!==0){
  // À 45°, l'emprise rencontre la future voile : résoudre d'abord le choix natif, sans dépense.
  const aim={x:-9,z:17},bag={...s.bag};Object.assign(s.player,{x:aim.x,z:aim.z+2.7});
  assert.equal(canPlace(s,'auvent',aim,a).why,'Laisse libre la future voile du refuge.');
  Object.assign(s.player,s.rack);assert.ok(choose(s,'treuil').ok);assert.deepEqual(s.bag,bag);
 }
 Object.assign(s.player,local(a,0,2.7));return s;
}
function walk(s:State,p:{x:number;z:number}){
 for(let i=0;i<600;i++){
  const dx=p.x-s.player.x,dz=p.z-s.player.z,d=Math.hypot(dx,dz);if(d<.08)return;
  step(s,1/60,{x:dx/d,z:dz/d});
 }
 assert.fail('Le vrai couloir de travail reste impraticable : '+JSON.stringify(s.player));
}
for(const a of [0,Math.PI/4])for(const canopyFirst of [true,false])test('Auvent et scierie native I/II au vrai socket, ordre '+canopyFirst+' rotation '+a,()=>{
 const s=fixture(a),saw=local(a,0,-.45);
 const before={...s.bag};
 for(const [kind,p] of canopyFirst?[['auvent',canopy],['scierie',saw]] as const:[['scierie',saw],['auvent',canopy]] as const)
  assert.equal(place(s,kind,p,a).ok,true,kind);
 assert.deepEqual(s.bag,{bois:before.bois-12,pierre:before.pierre-4,fibre:before.fibre-6,baies:before.baies});
 // Actual movement down the front corridor; no teleport.
 walk(s,local(a,0,.39));const b=s.buildings.find(o=>o.kind==='scierie')!;
 assert.equal(manage(s,b.id,'sciage').ok,true);assert.equal(production(b,s.t)?.remaining,40.5);
 s.t+=45;assert.equal(manage(s,b.id,'collect').ok,true);
 assert.equal(manage(s,b.id,'improve').ok,true);
 assert.equal(manage(s,b.id,'sciage').ok,true);assert.equal(production(b,s.t)?.remaining,20.25);
 const raw=serialize(s);assert.ok(JSON.parse(raw).requires.includes(token));assert.equal(serialize(restore(raw)!),raw);
 const bad=JSON.parse(raw);delete bad.requires;assert.equal(restore(JSON.stringify(bad)),null);
});
test('Auvent : angle, côté et autres ouvrages incompatibles refusés sans dépense, pieds authentiques libres',()=>{
 const s=fixture();assert.equal(place(s,'auvent',canopy,0).ok,true);
 const raw=serialize(s);
 for(const [kind,p,a] of [['scierie',local(0,0,.45),0],['scierie',local(0,0,-.45),Math.PI],['casier',local(0,0,1.4),0],['toit',canopy,0],['mur',local(0,1.85,1.6),0]] as const){
  assert.equal(place(s,kind,p,a).ok,false,kind);assert.equal(serialize(s),raw);
 }
 const b=s.buildings[0];assert.equal(manage(s,b.id,'remove').ok,true);
 assert.equal(s.bag.bois,100);assert.equal(s.bag.fibre,100);assert.equal(manage(s,b.id,'remove').ok,false);
 assert.equal(JSON.parse(serialize(s)).requires?.includes(token)??false,false);
});
test('Auvent : plan Établi II, sol sec et pieds libres exigés avant paiement',()=>{
 const s=fixture();delete s.atelier!.bench2;const raw=serialize(s);assert.equal(place(s,'auvent',canopy,0).ok,false);assert.equal(serialize(s),raw);
 s.atelier!.bench2=true;Object.assign(s.player,local(0,1.85,1.6));assert.equal(canPlace(s,'auvent',canopy,0).ok,false);
});
test('Auvent : les quatre pieds sont solides, le couloir est traversable, protection sous la toile sans chaleur',()=>{
 const s=fixture();assert.equal(place(s,'auvent',canopy,0).ok,true);
 walk(s,local(0,0,.4));assert.deepEqual(warmth(s),{covered:true,fire:false});walk(s,local(0,1.85,0));
 for(let i=0;i<80;i++)step(s,1/60,{x:0,z:1});
 assert.ok(s.player.z<canopy.z+1.6-.15-.29+.02);
 // Walk around the posts to the same open central corridor.
 walk(s,local(0,0,0));walk(s,local(0,0,2.4));assert.deepEqual(warmth(s),{covered:false,fire:false});
});
test('Auvent : aucun support sur un tablier mobile, aucune dépense et aucun déplacement',()=>{
 const s=fixture();s.dawn=s.shoalVisited=true;s.t=1200;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};s.aiguillesServiceOpen=true;
 const port=islandToWorld(s.seed,'shoal',{x:21,z:3});
 Object.assign(s.player,port);
 const before=serialize(s);assert.equal(place(s,'auvent',islandToWorld(s.seed,'shoal',{x:28.5,z:3}),0).ok,false);assert.equal(serialize(s),before);
});
import {readFileSync} from 'node:fs';
import {islandToWorld,futureCarnet} from '../src/world.ts';
import {futureClochesSession} from '../src/cloches-session.ts';
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('Auvent : ancienne enveloppe intacte et nouvelle capacité v'+version,()=>{
 const before=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(before)!;
 assert.equal(saveClochesSession(session),before);
 const past=newWorld(session.world.seed);past.atelier={...stock(past),bench2:true};past.bag={bois:100,pierre:100,fibre:100,baies:100};
 Object.assign(past.player,{x:-15,z:6});assert.equal(place(past,'auvent',{x:-15,z:3},0).ok,true);
 // The validated earlier dry-Rivage building is present in the wrapper fixture.
 session.world.buildings.push({...past.buildings[0],id:'pose-'+ ++session.world.serial});session.world.atelier={...stock(session.world),bench2:true};
 const raw=saveClochesSession(session),j=JSON.parse(raw);
 assert.equal(j.version,version);assert.equal(j.requires.at(-1),token);assert.equal(futureClochesSession(raw),false);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);
 const missing={...j,requires:j.requires.filter((t:string)=>t!==token)};assert.equal(readClochesSession(JSON.stringify(missing)),null);
 const dup={...j,requires:[...j.requires,token]};assert.equal(readClochesSession(JSON.stringify(dup)),null);
});
