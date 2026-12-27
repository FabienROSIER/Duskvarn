import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {readClochesSession,saveClochesSession,futureClochesSession} from '../src/cloches-session.ts';
import {readFileSync} from 'node:fs';
import {snapCanopySocket} from '../src/auvent-display.ts';
function camp(seed:number){const s=g.newWorld(seed);s.atelier={...g.stock(s),bench2:true};s.bag={bois:100,pierre:100,fibre:100,baies:0};return s;}
const questPose=(s:g.State)=>({x:s.shelter.x-3.5,z:s.shelter.z-1.9});
test('Le futur emplacement de la voile gratuite reste réservé sans bloquer le choix treuil',()=>{
 const s=camp(1),p=questPose(s);Object.assign(s.player,{x:p.x,z:p.z+2.7});
 const raw=g.serialize(s);
 assert.deepEqual(g.canPlace(s,'auvent',p,0),{ok:false,why:'Laisse libre la future voile du refuge.'});
 assert.equal(g.place(s,'auvent',p,0).ok,false);assert.equal(g.serialize(s),raw);
 Object.assign(s.player,s.rack);assert.equal(g.choose(s,'treuil').ok,true);
 Object.assign(s.player,{x:p.x,z:p.z+2.7});assert.equal(g.place(s,'auvent',p,0).ok,true);
 assert.equal(g.serialize(g.restore(g.serialize(s))!),g.serialize(s));
});
test('Ancien auvent avant choix voile : carnet lisible, choix gratuit et démontage sans remboursement',()=>{
 const s=camp(1),p=questPose(s);Object.assign(s.player,{x:p.x,z:p.z+2.7});
 // Exact paid outcome accepted by a4cf1ba6 before the prospective mission guard.
 s.seen=['refuge'];s.bag.bois-=g.costs.auvent.bois;s.bag.fibre-=g.costs.auvent.fibre;s.buildings.push({id:'pose-'+ ++s.serial,kind:'auvent',...p,a:0});
 const raw=g.serialize(s),r=g.restore(raw)!;assert.ok(r);assert.equal(g.serialize(r),raw);
 Object.assign(r.player,r.rack);const bag={...r.bag};assert.equal(chooseAndInstallSailFixture(r).ok,true);assert.deepEqual(r.bag,bag);
 const withRoof=g.serialize(r);assert.equal(g.serialize(g.restore(withRoof)!),withRoof);
 Object.assign(r.player,r.shelter);assert.equal(g.manage(r,r.buildings[1].id,'remove').ok,true);assert.deepEqual(r.bag,bag);
 assert.equal(g.serialize(g.restore(g.serialize(r))!),g.serialize(r));
});
function combined(){
 const s=camp(118);Object.assign(s.player,{x:-9,z:19.7});
 assert.ok(g.place(s,'auvent',{x:-9,z:17},0).ok);
 const saw=snapCanopySocket(s,'scierie',{x:-9.1,z:16.7},.2)!;
 assert.equal(saw.canopySocket,'pose-1');assert.ok(g.place(s,'scierie',saw,saw.a).ok);
 const floor={x:-20,z:21.5};Object.assign(s.player,{x:-17.6,z:23.9});
 assert.ok(g.place(s,'caillebotis',floor,0).ok);
 assert.ok(g.place(s,'casier',floor,0,false,false,{kind:'floor',ids:['pose-3']}).ok);
 assert.deepEqual(s.bag,{bois:82,pierre:95,fibre:93,baies:0});
 return s;
}
test('Caillebotis porteur, casier et auvent : coût, sauvegarde et collision conservés ensemble',()=>{
 const s=combined(),raw=g.serialize(s);
 assert.deepEqual(JSON.parse(raw).requires,[g.CONSTRUCTION_FLOOR_CAPABILITY,g.CONSTRUCTION_CANOPY_CAPABILITY]);
 assert.equal(g.serialize(g.restore(raw)!),raw);
 for(const token of JSON.parse(raw).requires){const j=JSON.parse(raw);j.requires=j.requires.filter((t:string)=>t!==token);assert.equal(g.restore(JSON.stringify(j)),null);}
 const j=JSON.parse(raw);j.requires.reverse();assert.equal(g.restore(JSON.stringify(j)),null);
 Object.assign(s.player,{x:-9,z:19.7});
 const before=g.serialize(s);assert.equal(g.place(s,'caillebotis',{x:-9,z:18},0).ok,false);assert.equal(g.serialize(s),before);
});
test('Voile d’abord : le même ouvrage incompatible reste refusé avant dépense',()=>{
 const s=camp(1);Object.assign(s.player,s.rack);assert.ok(chooseAndInstallSailFixture(s).ok);
 const p=questPose(s);Object.assign(s.player,{x:p.x,z:p.z+2.7});const raw=g.serialize(s);
 assert.equal(g.place(s,'auvent',p,0).ok,false);assert.equal(g.serialize(s),raw);
});
test('Déplacement d’établi ne traverse pas le toit de travail et conserve le carnet porté',()=>{
 const s=combined();Object.assign(s.player,{x:-12,z:19.7});
 assert.ok(g.place(s,'etabli',{x:-13,z:18},0).ok);
 const raw=g.serialize(s),before={...s.bag},serial=s.serial;
 assert.equal(g.previewBuildingMove(s,'pose-5',{x:-10.5,z:18},0,false).ok,false);
 assert.equal(g.serialize(s),raw);
 const move=g.previewBuildingMove(s,'pose-5',{x:-13,z:20.8},0,false);
 assert.ok(move.plan);assert.equal(g.serialize(s),raw);assert.ok(g.commitBuildingMove(s,move.plan).ok);
 assert.deepEqual(s.bag,before);assert.equal(s.serial,serial);assert.equal(s.buildings[4].id,'pose-5');
 assert.equal(g.serialize(g.restore(g.serialize(s))!),g.serialize(s));
});
import {floorSurface} from '../src/construction-support.ts';
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('Enveloppe '+version+' : deux capacités ensemble, ordre canonique et refus strict',()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;
 assert.equal(saveClochesSession(session),old);
 const s=session.world,past=camp(s.seed);s.atelier={...g.stock(s),bench2:true};Object.assign(past.player,{x:-15,z:6});
 assert.ok(g.place(past,'auvent',{x:-15,z:3},0).ok);s.buildings.push({...past.buildings[0],id:'pose-'+ ++s.serial});
 let found=false;
 outer:for(let x=-25;x<=25;x+=.5)for(let z=-25;z<=25;z+=.5){
  const f={id:'pose-'+(s.serial+1),kind:'caillebotis' as const,x,z,a:0,floorBearing:true as const};
  if(!floorSurface(f,(x,z)=>g.constructionGround(s,x,z))||s.buildings.some(b=>g.dist(b,f)<5))continue;
  s.serial++;s.buildings.push(f);s.buildings.push({id:'pose-'+ ++s.serial,kind:'casier',x,z,a:0,support:{floors:[f.id]}});found=true;break outer;
 }
 assert.ok(found);const raw=saveClochesSession(session),j=JSON.parse(raw);assert.equal(j.version,version);
 assert.deepEqual(j.requires.slice(-2),[g.CONSTRUCTION_FLOOR_CAPABILITY,g.CONSTRUCTION_CANOPY_CAPABILITY]);
 assert.equal(futureClochesSession(raw),false);assert.equal(saveClochesSession(readClochesSession(raw)!),raw);
 for(const t of j.requires.slice(-2)){const bad={...j,requires:j.requires.filter((v:string)=>v!==t)};assert.equal(readClochesSession(JSON.stringify(bad)),null);}
 const wrong={...j,requires:[...j.requires.slice(0,-2),...j.requires.slice(-2).reverse()]};assert.equal(readClochesSession(JSON.stringify(wrong)),null);
});
test('Un seul poteau de l’auvent ferme la dernière approche du casier porté : refus, retrait d’un mur et vraie récupération',()=>{
 const x=-21,z=6.5,s=camp(42),floor={x,z};Object.assign(s.player,{x:x+2.4,z:z+2.4});
 assert.ok(g.place(s,'caillebotis',floor,0).ok);
 assert.ok(g.place(s,'casier',floor,0,false,false,{kind:'floor',ids:['pose-1']}).ok);
 for(const w of [{x:x-1.3,z:z-.4,a:Math.PI/2},{x,z:z-1.7,a:0},{x:x+1.3,z:z-.4,a:Math.PI/2}])assert.ok(g.place(s,'mur',w,w.a).ok);
 assert.ok(g.transferCrate(s,'pose-2','bois','deposit').ok);
 const p={x:-19.3,z:9.4};Object.assign(s.player,{x:p.x,z:p.z+2.7});const raw=g.serialize(s);
 assert.deepEqual(g.canPlace(s,'auvent',p,0),{ok:false,why:'Laisse un accès praticable au casier.'});
 assert.equal(g.place(s,'auvent',p,0).ok,false);assert.equal(g.serialize(s),raw);
 Object.assign(s.player,{x:x-2.4,z:z+1.6});assert.ok(g.manage(s,'pose-3','remove').ok);
 Object.assign(s.player,{x:p.x,z:p.z+2.7});const bag={...s.bag};assert.ok(g.place(s,'auvent',p,0).ok);
 assert.deepEqual(s.bag,{...bag,bois:bag.bois-6,fibre:bag.fibre-4});
 Object.assign(s.player,{x:x-2,z});assert.ok(g.withdrawCrate(s,'pose-2').ok);
 assert.equal(s.bag.bois,bag.bois-5);assert.equal(g.serialize(g.restore(g.serialize(s))!),g.serialize(s));
});
test('Triangle, plancher porteur et auvent dans le même carnet canonique',()=>{
 const s=combined();Object.assign(s.player,{x:-12.6,z:14.4});
 assert.ok(g.place(s,'caillebotis',{x:-15,z:12,angleSol:90},0).ok);
 const raw=g.serialize(s),j=JSON.parse(raw);assert.deepEqual(j.requires,[g.CONSTRUCTION_ANGLE_CAPABILITY,g.CONSTRUCTION_FLOOR_CAPABILITY,g.CONSTRUCTION_CANOPY_CAPABILITY]);
 assert.equal(g.serialize(g.restore(raw)!),raw);
 for(const t of j.requires){const bad={...j,requires:j.requires.filter((v:string)=>v!==t)};assert.equal(g.restore(JSON.stringify(bad)),null);}
});
