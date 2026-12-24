import test from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/world.ts';
import {floorSurface} from '../src/construction-support.ts';
import {readFileSync} from 'node:fs';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {frame} from '../src/solides.ts';
function camp(seed:number,a:number){
 const s=game.newWorld(seed);s.atelier={bench2:true,corde:0,planche:0,pic:false,cape:false,lame:false};s.bag={bois:40,pierre:20,fibre:20,baies:0};
 for(let x=-25;x<=25;x+=.5)for(let z=-25;z<=25;z+=.5){
  const floor={id:'pose-1',kind:'caillebotis',x,z,a};
  if(!floorSurface(floor,(x,z)=>game.constructionGround(s,x,z)))continue;
  if(game.dist(floor,s.shelter)<6||game.dist(floor,s.ruins)<5||game.dist(floor,s.rack)<5||s.nodes.some(n=>n.left&&n.max>=5&&game.dist(n,floor)<3))continue;
  const off=frame(floor,-a).normal(0,-2);Object.assign(s.player,{x:x+off.x,z:z+off.z});
  if(game.place(s,'caillebotis',floor,a).ok)return {s,f:s.buildings[0]};
 }
 throw Error('Aucun terrain réel compatible '+seed);
}
test('pose explicite et vraie marche native montante/descendante, deux graines',()=>{
 for(const seed of [42,233])for(const a of [0,Math.PI/4]){
  const {s,f}=camp(seed,a),h=game.constructionGround(s,f.x,f.z),mode={kind:'floor' as const,ids:[f.id]};
  assert.equal(game.walkingHeight(s,f.x,f.z),h);
  const old=game.serialize(s),bag={...s.bag};
  assert.equal(game.canPlace(s,'casier',f,a).ok,false);
  assert.equal(game.canPlace(s,'casier',{x:f.x+1,z:f.z},a,false,false,mode).ok,false);
  assert.equal(game.serialize(s),old);
  assert.equal(game.place(s,'casier',f,a,false,false,mode).ok,true);
  assert.deepEqual(s.bag,{...bag,bois:bag.bois-3,fibre:bag.fibre-1});
  assert.equal(f.floorBearing,true);const b=s.buildings[1];assert.deepEqual(b.support,{floors:[f.id]});
  assert.equal(game.walkingHeight(s,f.x,f.z),h+.1124);assert.equal(game.buildingBaseHeight(s,b),h+.1124);
  const raw=game.serialize(s);assert.deepEqual(JSON.parse(raw).requires,['construction-floor-support.v1']);
  assert.equal(game.serialize(game.restore(raw)!),raw);
  assert.equal(game.manage(s,f.id,'remove').ok,false);
  assert.equal(game.manage(s,b.id,'remove').ok,true);
  const d=frame(f,-a).normal(0,1);
  let on=false;for(let i=0;i<43;i++){game.step(s,1/60,d,i%2===0);if(game.walkingHeight(s,s.player.x,s.player.z)===h+.1124){on=true;assert.equal(game.manage(s,f.id,'remove').ok,false);}}
  assert.equal(on,true);assert.ok(game.dist(s.player,f)>1);assert.equal(game.manage(s,f.id,'remove').ok,true);
 }
});
test('activation volontaire, transactions et collision du casier porté',()=>{
 const {s,f}=camp(42,0),mode={kind:'floor' as const,ids:[f.id]},before=game.serialize(s),initial={...s.bag};
 for(const ids of [[],['pose-999'],[f.id,f.id]])assert.equal(game.place(s,'casier',f,0,false,false,{kind:'floor',ids}).ok,false);
 assert.equal(game.serialize(s),before);
 s.bag.fibre=0;const poor=game.serialize(s);
 assert.equal(game.place(s,'casier',f,0,false,false,mode).ok,false);
 assert.equal(game.serialize(s),poor);s.bag.fibre=initial.fibre;
 assert.equal(game.setFloorBearing(s,f.id,true).ok,true);assert.equal(game.setFloorBearing(s,f.id,false).ok,true);assert.equal(game.serialize(s),before);
 assert.equal(game.place(s,'casier',f,0,false,false,mode).ok,true);
 const b=s.buildings[1];const paid={...s.bag};
 for(let i=0;i<12;i++)assert.equal(game.transferCrate(s,b.id,'bois','deposit').ok,true);
 const full=game.serialize(s);
 assert.equal(game.transferCrate(s,b.id,'bois','deposit').ok,false);
 assert.equal(game.manage(s,b.id,'remove').ok,false);assert.equal(game.manage(s,f.id,'remove').ok,false);
 assert.equal(game.setFloorBearing(s,f.id,false).ok,false);assert.equal(game.serialize(s),full);
 assert.equal(game.withdrawCrate(s,b.id).ok,true);assert.deepEqual(s.bag,paid);
 for(let i=0;i<60;i++)game.step(s,1/60,{x:0,z:1});
 assert.ok(s.player.z<f.z-.60,'le casier empêche un passage au centre');
 assert.equal(game.walkingHeight(s,s.player.x,s.player.z),game.buildingBaseHeight(s,b));
 assert.equal(game.manage(s,b.id,'remove').ok,true);assert.equal(game.manage(s,f.id,'remove').ok,false);
 for(let i=0;i<20;i++)game.step(s,1/60,{x:0,z:-1},true);
 assert.equal(game.manage(s,f.id,'remove').ok,true);
 assert.deepEqual(s.bag,{bois:initial.bois+3,pierre:initial.pierre+1,fibre:initial.fibre,baies:0});
 assert.equal(JSON.parse(game.serialize(s)).requires,undefined);
});
test('carnets nouveaux stricts et ancienne dalle inchangée',()=>{
 const {s,f}=camp(233,Math.PI/4),old=game.serialize(s);
 assert.equal(game.serialize(game.restore(old)!),old);
 assert.equal(game.place(s,'casier',f,f.a,false,false,{kind:'floor',ids:[f.id]}).ok,true);
 const raw=game.serialize(s),bad=(mutate:(j:any)=>void)=>{const j=JSON.parse(raw);mutate(j);assert.equal(game.restore(JSON.stringify(j)),null);};
 bad(j=>delete j.requires);bad(j=>j.requires.push(j.requires[0]));bad(j=>delete j.buildings[0].floorBearing);bad(j=>j.buildings[0].angleSol=90);
 bad(j=>j.buildings[1].support.floors=['pose-99']);bad(j=>j.buildings[1].support.floors=[j.buildings[1].id]);bad(j=>j.buildings[1].y=10);
 bad(j=>j.buildings[1].support.level=10);bad(j=>j.buildings[1].kind='etabli');bad(j=>j.buildings[1].x+=.8);
 bad(j=>j.buildings[0].floorBearing=false);bad(j=>j.buildings[0].support={floors:[j.buildings[1].id]});
 assert.equal(game.serialize(game.restore(raw)!),raw);
});

for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const){
 test('carnet Cloches v'+version+' transmet la capacité du plancher porteur',()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;
 assert.equal(saveClochesSession(session),old);
 const s=session.world;s.atelier={...game.stock(s),bench2:true};
 let found=false;
 outer:for(let x=-25;x<=25;x+=.5)for(let z=-25;z<=25;z+=.5){
 const f={id:'pose-'+(s.serial+1),kind:'caillebotis' as const,x,z,a:0,floorBearing:true as const};
 if(!floorSurface(f,(x,z)=>game.constructionGround(s,x,z))||s.buildings.some(b=>game.dist(b,f)<4))continue;
 s.serial++;s.buildings.push(f);s.buildings.push({id:'pose-'+ ++s.serial,kind:'casier',x,z,a:0,support:{floors:[f.id]}});found=true;break outer;
 }
 assert.equal(found,true);const raw=saveClochesSession(session),j=JSON.parse(raw);
 assert.equal(j.version,version);assert.equal(j.requires.at(-1),'construction-floor-support.v1');
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);
 j.requires.pop();assert.equal(readClochesSession(JSON.stringify(j)),null);
 });
}
