import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {contour,conflit,joindre} from '../src/jonctions.ts';
import {constructionEnvelope} from '../src/construction-auvent.ts';
import {worldPoint} from '../src/construction-elevation.ts';

// Prospective I contract. This is the only future-type boundary; every call below
// uses an API already exported on 93b023cf. The base must refuse the unknown plan.
const WINDOW='fenetre' as g.Build;
const PRICE={bois:4,pierre:0,fibre:1,baies:0};
const idle={x:0,z:0};
function camp(bench=true){
 const s=g.newWorld(42);
 s.bag={bois:60,pierre:30,fibre:20,baies:0};
 const p={x:s.spawn.x,z:s.spawn.z+2.2};
 if(bench) assert.ok(g.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok,'existing door fixture workbench');
 return {s,p};
}
function stand(s:g.State,p:g.P){Object.assign(s.player,p);g.discover(s);}
function addFixture(s:g.State,kind:g.Build,p:g.P,a=0){
 const b={id:'pose-'+ ++s.serial,kind,x:p.x,z:p.z,a};
 s.buildings.push(b);return b;
}
function paid(s:g.State,p:g.P,a=0,doorWhy?:string){
 const control=g.canPlace(s,'porte',p,a);
 if(doorWhy===undefined)assert.ok(control.ok,'native door reference must permit this ground: '+control.why);
 else assert.deepEqual(control,{ok:false,why:doorWhy},'Une fenêtre sans battant conserve son propre contrôle de pose.');
 const check=g.canPlace(s,WINDOW,p,a);
 assert.ok(check.ok,check.why);
 const result=g.place(s,WINDOW,p,a);
 assert.ok(result.ok,result.why);
 return s.buildings.at(-1)!;
}
function rejects(s:g.State,p:g.P,a:number,why:string,allowCrate=false,metalFeet=false){
 const before=g.serialize(s);
 assert.deepEqual(g.canPlace(s,WINDOW,p,a,allowCrate,metalFeet),{ok:false,why});
 assert.equal(g.place(s,WINDOW,p,a,allowCrate,metalFeet).ok,false);
 assert.equal(g.serialize(s),before,'neither preview nor refusal may debit or modify the carnet');
}
function axis(p:g.P,a:number,u:number,v:number):g.P{
 return {x:p.x+Math.cos(a)*u-Math.sin(a)*v,z:p.z+Math.sin(a)*u+Math.cos(a)*v};
}
function local(p:g.P,a:number,b:g.P){
 return {u:(b.x-p.x)*Math.cos(a)+(b.z-p.z)*Math.sin(a),v:(b.z-p.z)*Math.cos(a)-(b.x-p.x)*Math.sin(a)};
}
function run(s:g.State,dir:g.P,n=35,dt=1/60){for(let i=0;i<n;i++)g.step(s,dt,dir,true);}

test('fenêtre I : plan de paroi native, atelier de proximité, prix exact, identité et remboursement unique',()=>{
 const {s,p}=camp(false);
 assert.equal(g.canPlace(s,'porte',p,0).why,'Établi à proximité requis.');
 rejects(s,p,0,'Établi à proximité requis.');
 assert.ok(g.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);
 assert.deepEqual(g.costs[WINDOW],PRICE);
 s.bag={bois:3,pierre:2,fibre:1,baies:0};rejects(s,p,0,'Il faut '+g.costText(PRICE));
 s.bag={bois:4,pierre:2,fibre:1,baies:0};
 const before={...s.bag},atelier={...g.stock(s)},id='pose-'+(s.serial+1);
 const b=paid(s,p);
 assert.deepEqual(b,{id,kind:WINDOW,...p,a:0});
 assert.deepEqual(s.bag,{bois:0,pierre:2,fibre:0,baies:0});
 assert.deepEqual(g.stock(s),atelier);
 const owned=g.serialize(s);assert.equal(g.place(s,WINDOW,p,0).ok,false);assert.equal(g.serialize(s),owned);
 // Not a door, reinforced wall or production machine.
 for(const action of ['brace','improve','sciage','collect'] as const){
  assert.equal(g.manage(s,id,action).ok,false);assert.equal(g.serialize(s),owned);
 }
 stand(s,{x:p.x,z:p.z-4});const far=g.serialize(s);
 assert.equal(g.manage(s,id,'remove').ok,false);assert.equal(g.serialize(s),far);
 stand(s,{x:p.x,z:p.z-1.6});s.bag.bois=1_000_000;
 const full=g.serialize(s);assert.equal(g.manage(s,id,'remove').ok,false);assert.equal(g.serialize(s),full);
 s.bag.bois=0;assert.ok(g.manage(s,id,'remove').ok);assert.deepEqual(s.bag,before);
 const refund=g.serialize(s);assert.equal(g.manage(s,id,'remove').ok,false);assert.equal(g.serialize(s),refund);
});
test('fenêtre I : appoint seulement explicite au casier, débit partagé et restitution complète au sac',()=>{
 const {s,p}=camp();
 const box=addFixture(s,'casier',{x:p.x+2.5,z:p.z-1}) as g.Building;
 box.crate={bois:2,pierre:2,fibre:1};s.bag={bois:2,pierre:0,fibre:0,baies:0};
 rejects(s,p,0,'Il faut '+g.costText(PRICE));
 assert.ok(g.canPlace(s,'porte',p,0,true).ok,'native crate geometry and explicit payment control');
 assert.ok(g.place(s,WINDOW,p,0,true).ok);
 const b=s.buildings.at(-1)!;
 assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});assert.deepEqual(box.crate,{bois:0,pierre:2,fibre:0});
 assert.ok(g.manage(s,b.id,'remove').ok);
 assert.deepEqual(s.bag,PRICE);assert.deepEqual(box.crate,{bois:0,pierre:2,fibre:0});
});
test('fenêtre I : compte pour une part du plafond historique, sans autoriser une 101e part',()=>{
 const {s,p}=camp();
 // Existing paid-count fixture only; no fake new kind inserted to pass the count.
 for(let i=1;i<99;i++)addFixture(s,'feu',{x:100+i%7,z:100+Math.floor(i/7)});
 assert.equal(s.buildings.length,99);
 paid(s,p);assert.equal(s.buildings.length,100);
 s.bag.bois=20;s.bag.fibre=20;rejects(s,p,0,'Limite de construction atteinte');
});
test('fenêtre I : empreinte orientée de mur, pas celle de meuble, ni débattement de porte sous auvent',()=>{
 for(const a of [0,Math.PI/4,Math.PI/2]){
  const pose={x:-9,z:17,a};
  const reference={...pose,kind:'mur' as const},piece={...pose,kind:WINDOW};
  assert.deepEqual(contour(piece),contour(reference));
  assert.deepEqual(constructionEnvelope(piece),constructionEnvelope(reference));
  assert.notDeepEqual(constructionEnvelope(piece),constructionEnvelope({...pose,kind:'porte'}));
 }
});
test('fenêtre I : jonction aiguë mixte partage une extrémité, croisement et overlap refusés',()=>{
 // Real 45° junction from jonctions.test.ts. Existing wall is the fixture;
 // only the new candidate is placed after preview.
 const s=g.newWorld(118);s.bag={bois:20,pierre:20,fibre:20,baies:0};
 stand(s,{x:-9,z:14.2});
 const wall=addFixture(s,'mur',{x:-8.7,z:16});
 addFixture(s,'etabli',{x:-11,z:15});
 const a=Math.PI/4,res=g.resolveWallJoint(s,{x:-9,z:17},a);
 assert.deepEqual(res.anchor?.ids,[wall.id]);
 assert.ok(Math.abs(res.pose.x+10-1.3*Math.cos(a))<1e-6);
 assert.ok(g.canPlace(s,'mur',res.pose,a).ok);
 assert.equal(conflit({...res.pose,kind:WINDOW},wall),false);
 assert.ok(g.canPlace(s,WINDOW,res.pose,a).ok);
 const crossed={x:res.pose.x+.2,z:res.pose.z};
 assert.equal(g.canPlace(s,'mur',crossed,a).why,'Emplacement occupé');
 rejects(s,crossed,a,'Emplacement occupé');
 assert.ok(g.place(s,WINDOW,res.pose,a).ok);
 const b=s.buildings.at(-1)!;
 assert.deepEqual({x:b.x,z:b.z,a:b.a},res.pose);
 const end=axis(b,b.a,2.6,0),joined=g.resolveWallJoint(s,{x:end.x+.12,z:end.z},b.a);
 assert.deepEqual(joined.anchor?.ids,[b.id]);assert.ok(g.dist(joined.pose,end)<1e-6);
});
test('fenêtre I : meuble adossé des deux faces par le solveur natif, sans recouvrir la baie',()=>{
 const {s,p}=camp();
 const b=paid(s,p,Math.PI/4);
 const control=structuredClone(s);control.buildings.at(-1)!.kind='mur';
 for(const side of [-1,1]){
  const q=axis(p,b.a,0,side*.6);
  const reference=joindre(control,'casier',q,0);
  assert.deepEqual(joindre(s,'casier',q,0),reference);
  assert.equal(conflit({...reference,kind:'casier'},b),false);
  assert.equal(conflit({...p,a:reference.a,kind:'casier'},b),true);
 }
});
for(const a of [0,Math.PI/4,Math.PI/2])test('fenêtre I : balayage du joueur, détour libre, créature bloquée mais aucun bouclier à '+a,()=>{
 for(const offset of [0,1.36,-1.36])for(const side of [-1,1]){
  const {s,p}=camp();paid(s,p,a);
  stand(s,axis(p,a,offset,side*1.6));
  run(s,{x:side*Math.sin(a),z:-side*Math.cos(a)});
  const n=side*local(p,a,s.player).v;
  assert.ok(n>(side>0?.49:.42)&&n<.69,'native player contact '+JSON.stringify({a,offset,side,n}));
 }
 const {s,p}=camp();const w=paid(s,p,a);
 stand(s,axis(p,a,1.82,1.6));run(s,{x:Math.sin(a),z:-Math.cos(a)});
 assert.ok(local(p,a,s.player).v<-1,'same free detour as solid wall');
 s.t=720;s.enemySeen=true;stand(s,axis(p,a,0,-.49));
 s.enemy={...axis(p,a,0,1.77),a:Math.PI-a,hp:42,phase:'charge',timer:.67,spent:false};
 const wallControl=structuredClone(s);wallControl.buildings.find(b=>b.id===w.id)!.kind='mur';
 assert.equal(g.chargeWallCover(wallControl),true);
 assert.equal(g.chargeWallCover(s),false);
 run(s,idle,3,.25);
 assert.ok(s.enemy&&local(p,a,s.enemy).v>.18,'creature cannot cross the sill');
 assert.ok(s.player.hp<100,'no fictitious charge shield');
 run(wallControl,idle,3,.25);assert.equal(wallControl.player.hp,100,'old wall still intercepts');
});
test('fenêtre I : garde du joueur sur un bout, absence de surface porteuse et de ferrage',()=>{
 const {s,p}=camp(),a=Math.PI/4;
 stand(s,axis(p,a,1.31,.10));
 // The reference door and future window need an atelier near this displaced
 // player, beyond the initial bench's reach; keep it outside the wall footprint.
 addFixture(s,'etabli',axis(p,a,3.8,.10));
 assert.equal(g.canPlace(s,'porte',p,a).why,'Tu te tiens sur l’emplacement');
 assert.equal(g.canPlace(s,'mur',p,a).why,'Tu te tiens sur l’emplacement');
 rejects(s,p,a,'Tu te tiens sur l’emplacement');
 stand(s,axis(p,a,0,1.3));
 addFixture(s,'etabli',axis(p,a,0,3.8));
 rejects(s,p,a,'Les sabots de cette tranche sont réservés au mur.',false,true);
});
test('fenêtre I : sol véritable mais pas de pose sur caillebotis porteur',()=>{
 const s=g.newWorld(42),p={x:-16.5,z:3.5};
 s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...g.stock(s),bench2:true};
 stand(s,{x:p.x,z:p.z-2});assert.ok(g.place(s,'caillebotis',p,0).ok);
 const floor=s.buildings.at(-1)!;assert.ok(g.setFloorBearing(s,floor.id,true).ok);
 addFixture(s,'etabli',{x:s.player.x-2.8,z:s.player.z});
 const before=g.serialize(s),surface={kind:'floor' as const,ids:[floor.id]};
 assert.equal(g.canPlace(s,WINDOW,p,0,false,false,surface).ok,false);
 assert.equal(g.place(s,WINDOW,p,0,false,false,surface).ok,false);assert.equal(g.serialize(s),before);
});
test('fenêtre I : aucune couverture ou chaleur fictive, toit réel et roche conservent leurs effets',()=>{
 const s=g.newWorld(118),p={x:-9,z:17};
 s.bag={bois:60,pierre:30,fibre:20,baies:0};stand(s,{x:-9,z:14.5});
 addFixture(s,'etabli',{x:-11,z:15});const b=paid(s,p,0,'Laisse libre le battant de la porte.');
 stand(s,axis(p,0,0,-1.2));
 assert.ok(g.dist(s.shelter,s.player)>g.REFUGE_FIRE_RADIUS,'dry-site control is not natural shelter');
 const fire=addFixture(s,'feu',s.player);
 const noWall=structuredClone(s);noWall.buildings=noWall.buildings.filter(x=>x.id!==b.id);
 for(const t of [300,650]){
  for(const trial of [s,noWall])trial.t=t;
  assert.deepEqual(g.warmth(s),g.warmth(noWall));assert.equal(g.hearthBurns(s,fire),g.hearthBurns(noWall,fire));
  assert.equal(g.warmth(s).covered,false);assert.equal(g.warmth(s).fire,t===300);
 }
 for(const trial of [s,noWall]){trial.t=650;addFixture(trial,'toit',fire);}
 assert.deepEqual(g.warmth(s),{covered:true,fire:true});assert.deepEqual(g.warmth(s),g.warmth(noWall));
 for(const trial of [s,noWall])stand(trial,trial.shelter);
 assert.deepEqual(g.warmth(s),g.warmth(noWall));assert.equal(g.warmth(s).covered,true);
});

test('fenêtre I : porte voisine réellement posée, se ferme et se traverse seule après ouverture',()=>{
 const {s,p}=camp(),a=Math.PI/4,w=paid(s,p,a);
 // Native pose reference selects actual adjacent dry ground, not a mock door.
 const adjacent=[axis(p,a,2.6,0),axis(p,a,-2.6,0)].find(q=>g.canPlace(s,'porte',q,a).ok);
 assert.ok(adjacent,'known dry adjacent native door placement');
 const joint=g.resolveWallJoint(s,adjacent,a);
 assert.deepEqual(joint.anchor?.ids,[w.id]);assert.ok(g.dist(joint.pose,adjacent)<1e-6);
 assert.ok(g.place(s,'porte',joint.pose,a).ok);const door=s.buildings.at(-1)!;
 stand(s,axis(door,a,0,-1.1));run(s,{x:-Math.sin(a),z:Math.cos(a)},35);
 assert.ok(local(door,a,s.player).v<-.3);
 stand(s,axis(door,a,0,-1.1));assert.equal(g.footInteraction(s).kind,'porte');
 const opened=g.act(s);assert.ok(opened!=='voile'&&opened.ok);assert.equal(door.doorOpen,true);
 run(s,{x:-Math.sin(a),z:Math.cos(a)},35);
 assert.ok(local(door,a,s.player).v>1);
 assert.equal(w.kind,WINDOW);assert.equal(w.doorOpen,undefined);
});

test('fenêtre I : vraie dalle à 90° adossée à mur + fenêtre, atelier adossé de l’autre face',()=>{
 const s=g.newWorld(118);s.bag={bois:60,pierre:30,fibre:20,baies:0};s.atelier={...g.stock(s),bench2:true};
 stand(s,{x:-9,z:14.2});
 const wall=addFixture(s,'mur',{x:-8.7,z:16});addFixture(s,'etabli',{x:-11,z:15});
 const a=Math.PI/2,w={x:-10,z:17.3};assert.ok(g.canPlace(s,'mur',w,a).ok);
 assert.ok(g.place(s,WINDOW,w,a).ok);const window=s.buildings.at(-1)!;
 const triangle=joindre(s,'caillebotis',{x:-10+.88*Math.cos(a/2),z:16+.88*Math.sin(a/2)},0);
 assert.equal(triangle.angleSol,90);
 for(const b of [wall,window])assert.equal(conflit({...triangle,kind:'caillebotis'},b),false);
 assert.ok(g.place(s,'caillebotis',triangle,triangle.a).ok);
 const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);
 // Native furniture pose on the exposed outer face of the other fixture.
 const {s:other,p}=camp(),angled=paid(other,p,Math.PI/4);
 const q=axis(p,angled.a,0,1.3);
 const bench=joindre(other,'etabli',q,0);
 assert.equal(conflit({...bench,kind:'etabli'},angled),false);
 assert.ok(g.place(other,'etabli',bench,bench.a).ok);
});
test('fenêtre I : deux parois superposées ou partiellement chevauchées sont refusées sans débit',()=>{
 const {s,p}=camp();paid(s,p);
 for(const k of ['mur','porte',WINDOW] as const)for(const d of [0,1.9,2.4]){
  const other={x:p.x+d,z:p.z},before=g.serialize(s);
  assert.equal(g.canPlace(s,k,other,0).ok,false);
  assert.equal(g.place(s,k,other,0).ok,false);assert.equal(g.serialize(s),before);
 }
 // Exact collinear endpoint remains attachable (the historical two posts).
 const adjacent={x:p.x+2.6,z:p.z};
 assert.ok(g.canPlace(s,'porte',adjacent,0).ok);
 assert.ok(g.place(s,'porte',adjacent,0).ok);
});
