import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize,useCable,useCarrelet,worldCarreletStatus,assemble,stock,stepOffshoreClock,worldCableRoute,worldCableStatus,constructionFromCable,step,type State} from '../src/world.ts';
import {cableCommandBlocked,heavyCableCommandBlocked,cableBuildBlocked,cableTransitBlocked} from '../src/cable-model-guard.ts';
import {makeCableRig} from '../src/cable-visual.ts';
import {cablePose} from '../src/cable.ts';
function shore(){const s=newWorld(42);s.t=1109;s.dawn=s.shoalVisited=s.axe=s.visits.ruins=true;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};Object.assign(s.player,worldCableRoute(s).source);return s;}
function act(s:State,ready:boolean,kind:'rig'|'dispatch'|'collect'){return cableCommandBlocked(s,ready,kind)?false:useCable(s,kind==='dispatch'?{kind,amount:1}:{kind}).ok;}
test('la réparation et le débit natif attendent les stations et le bac visibles : aucun mouvement de stock avant',()=>{const s=shore();const old=serialize(s);assert.equal(act(s,false,'rig'),false);assert.equal(serialize(s),old);assert.equal(act(s,true,'rig'),true);const before=serialize(s);assert.equal(act(s,false,'dispatch'),false);assert.equal(serialize(s),before);assert.equal(act(s,true,'dispatch'),true);assert.equal(worldCableStatus(s).enTrajet,1);assert.equal(cableTransitBlocked(s,false),true);assert.equal(cableTransitBlocked(s,true),false);assert.equal(cableTransitBlocked(s,false,true),false);s.region='home';assert.equal(cableTransitBlocked(s,false),false);const oldMotion=JSON.stringify(s.cable);stepOffshoreClock(s,.1);assert.notEqual(JSON.stringify(s.cable),oldMotion);});
test('une charge reçue ne peut ni être collectée ni financer une pose invisible ; un bac immobile ne gèle pas la rive',()=>{const s=shore();useCable(s,{kind:'rig'});useCable(s,{kind:'dispatch',amount:3});for(let i=0;i<Math.ceil((worldCableRoute(s).downSeconds+.1)*60);i++)step(s,1/60,{x:0,z:0});assert.deepEqual(s.cable,{phase:'reception',load:3});Object.assign(s.player,worldCableRoute(s).receiver);s.bag.bois=3;s.bag.pierre=0;assert.equal(cableTransitBlocked(s,false),false);const before=serialize(s);assert.equal(act(s,false,'collect'),false);assert.equal(serialize(s),before);const p=worldCableRoute(s).receiver;assert.equal(constructionFromCable(s,'feu',p),3);assert.equal(cableBuildBlocked(s,false,'feu',p),true);assert.equal(cableBuildBlocked(s,true,'feu',p),false);assert.equal(act(s,true,'collect'),true);assert.equal(s.bag.pierre,3);});
test('aucun bâti ou bac/fret de remplacement avant modèles : le câble reste absent avant ses pièces Blender',()=>{const r=worldCableRoute(shore()),rig=makeCableRig(r);try{const group=rig.root.getObjectByName('Bac du Goulet')!;rig.update(cablePose(r,{phase:'reception',load:4}));assert.equal(group.children.length,0);assert.equal(group.visible,false);assert.equal(rig.root.children.filter(o=>o.visible).length,0);}finally{rig.dispose();}});

test('la corde du contrepoids reste au sac avant le vrai bac, le transit hors écran conserve son horloge native',()=>{
 const s=shore(),site=worldCarreletStatus(s)!.site,route=worldCableRoute(s);s.bag.fibre=2;assert.ok(assemble(s,'corde').ok);
 Object.assign(s.player,site.block);assert.equal(heavyCableCommandBlocked(s,false,'lift'),false);assert.ok(useCarrelet(s,'lift').ok);
 Object.assign(s.player,route.source);assert.ok(useCable(s,{kind:'rig'}).ok);const old=serialize(s);
 assert.equal(heavyCableCommandBlocked(s,false,'dispatch'),true);assert.equal(serialize(s),old);assert.equal(stock(s).corde,1);
 assert.equal(heavyCableCommandBlocked(s,true,'dispatch'),false);assert.ok(useCarrelet(s,'dispatch').ok);assert.equal(stock(s).corde,0);assert.equal(cableTransitBlocked(s,false),true);
 Object.assign(s.player,route.receiver);assert.equal(heavyCableCommandBlocked(s,false,'brake'),true);assert.ok(useCarrelet(s,'brake').ok);assert.equal(cableTransitBlocked(s,false),false);
 assert.equal(heavyCableCommandBlocked(s,false,'resume'),true);assert.ok(useCarrelet(s,'resume').ok);
 assert.equal(cableTransitBlocked(s,false),true);assert.equal(cableTransitBlocked(s,false,true),false);
});

test('la descente ancienne du contrepoids exige son vrai modèle seulement près de la ligne et hors freinage',()=>{
 const s=shore(),site=worldCarreletStatus(s)!.site,route=worldCableRoute(s);s.bag.fibre=2;assert.ok(assemble(s,'corde').ok);
 Object.assign(s.player,site.block);assert.ok(useCarrelet(s,'lift').ok);Object.assign(s.player,route.source);assert.ok(useCable(s,{kind:'rig'}).ok);assert.ok(useCarrelet(s,'dispatch').ok);
 const before=serialize(s);assert.equal(cableTransitBlocked(s,true,false,false),true);assert.equal(serialize(s),before);assert.equal(cableTransitBlocked(s,true,false,true),false);
 assert.equal(cableTransitBlocked(s,true,true,false),false);s.region='home';assert.equal(cableTransitBlocked(s,true,false,false),false);s.region='shoal';Object.assign(s.player,{x:route.receiver.x+1000,z:route.receiver.z+1000});assert.equal(cableTransitBlocked(s,true,false,false),false);
 Object.assign(s.player,route.receiver);assert.ok(useCarrelet(s,'brake').ok);assert.equal(cableTransitBlocked(s,true,false,false),false);assert.ok(useCarrelet(s,'resume').ok);
 for(let i=0;i<Math.ceil((route.downSeconds+.1)*60);i++)step(s,1/60,{x:0,z:0});assert.equal(worldCarreletStatus(s)!.phase,'received');assert.equal(cableTransitBlocked(s,true,false,false),false);
 assert.ok(useCarrelet(s,'lift').ok);assert.equal(worldCarreletStatus(s)!.returning,true);assert.equal(cableTransitBlocked(s,true,false,false),false);assert.equal(cableTransitBlocked(s,false,false,false),true);
});
