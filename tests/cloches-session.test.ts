import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readCarnet} from '../src/carnets-accueil.ts';
import {slotWriter} from '../src/carnet-ecriture.ts';
import {newWorld,restore,serialize,futureCarnet,step} from '../src/world.ts';
import {clochesSession,readClochesSession,saveClochesSession,poseClochesSession,clochesPassageDisponible,stepClochesSession,interactClochesSession,whereClochesSession,clochesAllowsConstruction,clochesLocalStock,futureClochesSession,harvestClochesSession,placeClochesSession} from '../src/cloches-session.ts';
import {nomsExcursion} from '../src/cloches-session.ts';
import {atlasCloches,clochesLabelY,positionAtlasCloches} from '../src/cloches-atlas.ts';
import {archipelagoSheet,atlasPoint} from '../src/carnet.ts';
for(const seed of [42,233])test('Cloches : de l’ancien quai au nouveau et retour par l’eau '+seed,()=>{
 const s=newWorld(seed);
 const init=serialize(s);assert.equal(saveClochesSession(readClochesSession(init)!),init);
 s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 const dock=s.chart.docks.shoal;Object.assign(s.player,dock.land);
 s.bag.bois=8;s.bag.pierre=6;
 const firstAtlas=atlasCloches(clochesSession(s))!;assert.match(firstAtlas.explorationHint??'',/sud du Goulet.*passe.*nord/);const {explorationHint,...unchangedAtlas}=firstAtlas;assert.deepEqual(unchangedAtlas,archipelagoSheet(s));assert.equal(s.cite,undefined);
 const five=serialize(s);assert.equal(JSON.parse(five).version,5);assert.equal(saveClochesSession(readClochesSession(five)!),five);
 if(seed===233)s.buildings.push({id:'pose-1',kind:'porte',x:s.spawn.x,z:s.spawn.z,a:0,doorOpen:true});
 const old=serialize(s);assert.equal(JSON.parse(old).version,seed===233?6:5);
 assert.equal(saveClochesSession(readClochesSession(old)!),old);
 const direct=restore(old)!, wrapped=clochesSession(restore(old)!);
 for(let i=0;i<60;i++){
   step(direct,1/60,{x:0,z:0});
   stepClochesSession(wrapped,1/60,{throttle:0,steer:0});
 }
 assert.equal(saveClochesSession(wrapped),serialize(direct));
 let session=clochesSession(restore(old)!);
 assert.equal(interactClochesSession(session).ok,true);
 const f=()=>poseClochesSession(session);
 function row(p:{x:number;z:number}){
  for(let i=0;i<8000;i++){
   const h=f(),dx=p.x-h.x,dz=p.z-h.z,L=Math.hypot(dx,dz);
   if(L<.87&&Math.abs(h.speed)<.35)return;
   const a=Math.atan2(dx,dz)-h.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
   session=stepClochesSession(session,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
  }
  assert.fail('trajet bloqué vers '+JSON.stringify(p)+' depuis '+JSON.stringify(f()));
 }
 const x=110+(seed%2===0?0:4),bypass={x:dock.berth.x-12,z:dock.berth.z},south={x:bypass.x,z:40};
 const gate={x,z:46};
 const side=seed===42?-1:1,cap={x:x+side*3.1,z:54.9},berth={x,z:57.3};
 [bypass,south,{x,z:40}].forEach(row);
 assert.equal(clochesPassageDisponible(session),false);
 row(gate);
 assert.equal(whereClochesSession(session).kind,'legacy-sea');
 assert.equal(clochesPassageDisponible(session),true);
 const beforePass=poseClochesSession(session),historiqueEnMer=serialize(session.world);
 assert.equal(saveClochesSession(session),historiqueEnMer);
 const sansAgir=readClochesSession(historiqueEnMer)!;
 assert.equal(clochesPassageDisponible(sansAgir),true);
 assert.equal(whereClochesSession(sansAgir).kind,'legacy-sea');
 assert.equal(interactClochesSession(session).why,'Tu prends la passe.');
 assert.deepEqual(poseClochesSession(session),beforePass);
 assert.equal(serialize(session.world),historiqueEnMer);
 assert.equal(whereClochesSession(session).kind,'cloches-sea');
 assert.deepEqual(nomsExcursion(session),{marker:'En mer · au large du Goulet',modeles:'Relief du large et canot'});
 assert.equal(JSON.parse(saveClochesSession(session)).version,7);
 assert.deepEqual(nomsExcursion(readClochesSession(saveClochesSession(session))!),nomsExcursion(session));
 assert.equal(atlasCloches(session)?.coasts.some(c=>c.id==='cloches'),false);
 assert.equal(atlasCloches(session)?.marks.some(m=>m.id==='cloches-quai'||m.id==='joueur'),false);
 assert.equal(positionAtlasCloches(session,'shoal'),null);
 assert.ok(poseClochesSession(session).z<49,'jonction avant le premier relief');
 assert.equal(clochesAllowsConstruction(session),false);assert.equal(clochesLocalStock(session),null);
 const fibre=session.world.nodes.find(n=>n.kind==='fibre')!;
 fibre.left=0;fibre.regrowAt=session.world.t+.1;
 const time=session.world.t;
 const raw=saveClochesSession(session);assert.deepEqual(JSON.parse(raw).requires,['cloches-nav.v1']);
 const wind=seed===42?'east':'west';
 assert.equal(JSON.parse(raw).cloches.excursion.wind,wind,'conditions opposées choisies au départ');
 const inactive=readClochesSession(raw)!;inactive.world.t+=900;
 assert.equal(JSON.parse(saveClochesSession(inactive)).cloches.excursion.wind,wind,'pas de bascule sur le canot engagé');
 const unknown=JSON.parse(raw);unknown.cloches.excursion.wind='inconnu';
 assert.equal(readClochesSession(JSON.stringify(unknown)),null);
 assert.equal(futureCarnet(raw),true);assert.equal(restore(raw),null);
 const key='duskvarn-v1-1',bytes=new Map([[key,old],[key+'-backup',five]]);
 const store={getItem:(k:string)=>bytes.get(k)??null,setItem:(k:string,v:string)=>{bytes.set(k,v);}};
 const stale=slotWriter(key,{raw:old,backup:five});
 store.setItem(key,raw);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
 try{
   assert.equal(readCarnet('1').future,true);assert.equal(readCarnet('1').state,null);
   assert.equal(stale.write(store,old,r=>!!restore(r),r=>!!restore(r)),false);
   assert.equal(store.getItem(key),raw);assert.equal(store.getItem(key+'-backup'),five);
 }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 session=readClochesSession(raw)!;assert.ok(session);assert.equal(saveClochesSession(session),raw);
 // Les deux grains empruntent des côtés opposés autour de l’aiguille.
 [{x:x+side*4.1,z:48.2},cap,berth].forEach(row);
 assert.ok(session.world.t>time);assert.equal(session.world.nodes.find(n=>n.id===fibre.id)?.left,fibre.max);
 assert.equal(interactClochesSession(session).ok,true);
 assert.deepEqual(whereClochesSession(session),{kind:'land',region:'cloches',dock:'cloches-anse'});
 assert.deepEqual(nomsExcursion(session),{marker:'Cloches creuses · exploration',modeles:'Cloches creuses · relief calcaire et canot'});
 const atlas=atlasCloches(session)!;
 assert.equal(atlas.coasts.filter(c=>c.id==='cloches').length,1);
 assert.equal(atlas.marks.find(m=>m.id==='cloches')?.label,'Cloches creuses');
 const island=atlas.marks.find(m=>m.id==='cloches')!;
 const toi=atlasPoint(session.excursion!.foot!);
 assert.ok(clochesLabelY(island.y)-11>toi.y+8,'la boîte du titre reste sous la flèche et le cercle');
 assert.ok(clochesLabelY(island.y)-11>island.y+13+8,'marge sous la côte et la flèche');
 assert.ok(atlas.height>clochesLabelY(island.y));
 assert.equal(atlas.marks.find(m=>m.id==='cloches-quai')?.label,'Quai des Cloches');
 assert.deepEqual(atlas.marks.find(m=>m.id==='joueur'),{id:'joueur',label:'Toi',...atlasPoint(session.excursion!.foot!)});
 assert.equal(positionAtlasCloches(session,'rivage'),null);
 assert.equal(positionAtlasCloches(session,'shoal'),null);
 assert.equal(positionAtlasCloches(session,'archipelago')?.atSea,false);
 assert.equal(harvestClochesSession(session).ok,false);
 assert.equal(placeClochesSession(session,'mur',f()).ok,false);
 assert.equal(session.world.bag.bois,8);
 const shore=saveClochesSession(session);
 assert.equal(JSON.parse(shore).cloches.excursion.dock,'cloches-anse');
 assert.equal(JSON.parse(shore).cloches.excursion.wind,wind);
 const invalid=JSON.parse(shore);invalid.cloches.excursion.dock='goulet-ouest';
 assert.equal(readClochesSession(JSON.stringify(invalid)),null);
 const future=JSON.parse(shore);future.requires=['futur.v2'];
 assert.equal(futureClochesSession(JSON.stringify(future)),true);
 assert.equal(readClochesSession(JSON.stringify(future)),null);
 session=readClochesSession(shore)!;
 assert.equal(saveClochesSession(session),shore);
 assert.equal(nomsExcursion(session)?.marker,'Cloches creuses · exploration');
 assert.deepEqual(atlasCloches(session),atlas);
 assert.equal(interactClochesSession(session).ok,true);
 assert.equal(nomsExcursion(session)?.marker,'En mer · Cloches creuses');
 [cap,{x:x+side*4.1,z:52.35},{x,z:40},south,bypass,dock.berth].forEach(row);
 assert.equal(interactClochesSession(session).ok,true);
 assert.deepEqual(whereClochesSession(session),{kind:'land',region:'shoal',dock:'goulet-ouest'});
 assert.equal(nomsExcursion(session),null);
 const back=atlasCloches(readClochesSession(saveClochesSession(session))!)!;
 assert.deepEqual(back.coasts,atlas.coasts);
 assert.equal(back.route.path,archipelagoSheet(session.world)?.route.path);
 assert.equal(back.alternative.path,archipelagoSheet(session.world)?.alternative.path);
 assert.equal(positionAtlasCloches(session,'shoal')?.atSea,false);
 assert.deepEqual(back.marks.find(m=>m.id==='joueur'),{id:'joueur',label:'Toi',...atlasPoint(session.world.player)});
 assert.equal(session.world.bag.bois,8);assert.equal(session.world.buildings[0]?.doorOpen,seed===233?true:undefined);
});

test('une découverte Cloches utilise une enveloppe que les lecteurs historiques ne peuvent pas normaliser',()=>{
  const world=newWorld(42);
  world.t=1040;world.dawn=world.shoalVisited=true;world.region='shoal';
  world.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(world.player,world.chart.docks.shoal.land);
  for(const withDoor of [false,true]){
    if(withDoor){world.buildings.push({id:'pose-1',kind:'porte',x:world.spawn.x,z:world.spawn.z,a:0,doorOpen:true});world.serial=1;}
    const plain=serialize(world),session=clochesSession(world);
    assert.equal(saveClochesSession(session),plain);
    session.seen=true;
    const raw=saveClochesSession(session),written=JSON.parse(raw);
    assert.equal(written.version,7);
    assert.equal(written.cloches.prior,withDoor?6:5);
    assert.equal(written.baseVersion,withDoor?5:undefined);
    assert.equal(futureCarnet(raw),true);assert.equal(restore(raw),null);
    const saved=readClochesSession(raw);
    assert.ok(saved);assert.equal(saved.seen,true);assert.equal(serialize(saved.world),plain);
    assert.equal(saveClochesSession(saved),raw);
    for(const tampered of [{...written,version:6},{...written,requires:[]},
      {...written,cloches:{...written.cloches,prior:7}},
      {...written,baseVersion:withDoor?undefined:5}]){
      assert.equal(readClochesSession(JSON.stringify(tampered)),null);
    }
    if(withDoor){
      const emptyRequirements=JSON.stringify({...JSON.parse(plain),requires:[]});
      assert.ok(readClochesSession(emptyRequirements),'un v6 ordinaire sans exigence doit rester lisible');
    }
  }
});

test('le seul secours Cloches prévaut et survit à un échec d’écriture du principal',()=>{
  const world=newWorld(42);
  world.t=1040;world.dawn=world.shoalVisited=true;world.region='shoal';
  world.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(world.player,world.chart.docks.shoal.land);
  const old=serialize(world),session=clochesSession(world);session.seen=true;
  const fresh=saveClochesSession(session),key='duskvarn-v1-1';
  const values=new Map([[key,old],[key+'-backup',fresh]]);
  let outOfSpace=true;
  const store={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{
    if(k===key&&outOfSpace)throw new Error('stockage saturé');
    values.set(k,v);
  }};
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
  try{
    const before=readCarnet('1',true);
    assert.equal(before.session?.seen,true);
    assert.equal(before.selectedRaw,fresh);
    const writer=slotWriter(key,before.bytes);
    const after=saveClochesSession(before.session!);
    assert.throws(()=>writer.write(store,after,before.canRotate,r=>!!readClochesSession(r)),/stockage saturé/);
    assert.equal(values.get(key),old);
    assert.equal(values.get(key+'-backup'),fresh);
    outOfSpace=false;
    assert.equal(writer.write(store,after,before.canRotate,r=>!!readClochesSession(r)),true);
    assert.equal(values.get(key),fresh);
    assert.equal(values.get(key+'-backup'),fresh);
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
});
