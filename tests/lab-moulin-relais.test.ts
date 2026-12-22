import test from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,place,canPlace,manage,dist,islandToWorld,constructionGround,serialize,restore,futureCarnet,transferCrate,production,type State,type P} from '../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession,futureClochesSession} from '../src/cloches-session.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {moulinSession,installMoulin,setMoulinEnabled,chargeMoulin,stepMoulinSession,moulinView,moulinExposure,moulinWind,moulinLinkClear,takeMoulinPlanks,assembleFromMoulin,manageMoulinSession,uninstallMoulin,saveMoulinSession,readMoulinSession,MOULIN_COST,MOULIN_TOKEN,MOULIN_SAVE_VERSION} from '../src/lab-moulin-relais.ts';
const idle={steer:0,throttle:0},still={x:0,z:0};
function fixture(seed=42,shade=false,improved=true){
 const s=newWorld(seed);s.t=1120;s.dawn=s.shoalVisited=s.axe=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...stock(s),planche:20,corde:20,cape:true};Object.assign(s.player,s.chart.docks.shoal.land,{temp:100});
 if(shade&&seed===42)Object.assign(s.player,islandToWorld(seed,'shoal',{x:-21,z:0}));
 const p={...s.player},candidates:P[]=[];for(let dx=-3.3;dx<=3.3;dx+=.4)for(let dz=-3.3;dz<=3.3;dz+=.4)if(Math.hypot(dx,dz)<=3.3)candidates.push({x:p.x+dx,z:p.z+dz});
 const saw=shade?islandToWorld(seed,'shoal',seed===42?{x:-21,z:-2}:{x:-22.5,z:-.5}):{x:p.x-.1,z:p.z-.9};
 assert.ok(place(s,'scierie',saw,0).ok);const b=s.buildings.at(-1)!;
 const box=candidates.find(q=>dist(q,saw)<=3.5&&moulinLinkClear(s,saw,q)&&canPlace(s,'casier',q,0).ok)!;assert.ok(box&&place(s,'casier',box,0).ok);const c=s.buildings.at(-1)!;
 const bench=candidates.find(q=>dist(q,saw)<=3.5&&canPlace(s,'etabli',q,0).ok&&Math.abs((q.x-saw.x)*(box.z-saw.z)-(q.z-saw.z)*(box.x-saw.x))/dist(saw,box)>1.05)!;assert.ok(bench&&place(s,'etabli',bench,0).ok);
 if(improved)assert.ok(manage(s,b.id,'improve').ok);return {world:s,session:moulinSession(clochesSession(s)),saw:b.id,crate:c.id,sawPos:saw,boxPos:box,benchPos:bench};
}
function elapsed(s:ReturnType<typeof moulinSession>,seconds:number){for(let left=seconds;left>1e-8;left-=.25)stepMoulinSession(s,Math.min(.25,left),idle,still);}
const accepted=(r:{ok:boolean;why:string})=>assert.ok(r.ok,r.why);
function mount(f:ReturnType<typeof fixture>){accepted(installMoulin(f.session,f.saw,f.crate));return f;}
test('vent vrai sur terrain Goulet : exposition mesurée, relief nord ombre totale, météo sans surdébit',()=>{
 for(const seed of [42,233]){const e=fixture(seed),a=fixture(seed,true);assert.equal(moulinExposure(e.world,e.sawPos).rotorY,constructionGround(e.world,e.sawPos.x,e.sawPos.z)+2.55);assert.equal(moulinExposure(e.world,e.sawPos).clearFraction,1);assert.equal(moulinExposure(a.world,a.sawPos).clearFraction,0);assert.equal(moulinWind(e.world,e.sawPos,1120).power,1);assert.equal(moulinWind(e.world,e.sawPos,1570).wind,.78);assert.equal(moulinWind(e.world,e.sawPos,1570).power,1);assert.equal(moulinWind(a.world,a.sawPos,1570).power,0);}
});
test('module payé sur vrai site et refus atomique : coût, portée, casier et scierie non partagés',()=>{
 const f=fixture(),s=f.world,raw=serialize(s);assert.equal(installMoulin(f.session,f.crate,f.saw).ok,false);assert.equal(serialize(s),raw);
 const bag={...s.bag},a={...stock(s)};accepted(installMoulin(f.session,f.saw,f.crate));assert.equal(s.bag.bois,bag.bois-MOULIN_COST.bois);assert.equal(s.bag.pierre,bag.pierre-MOULIN_COST.pierre);assert.equal(stock(s).planche,a.planche-MOULIN_COST.planche);assert.equal(stock(s).corde,a.corde-MOULIN_COST.corde);
 const paid=serialize(s);assert.equal(installMoulin(f.session,f.saw,f.crate).ok,false);assert.equal(serialize(s),paid);
});
test('charge groupée native et capacité partagée 12 : quatre lots autonomes sans surdébit',()=>{
 const f=mount(fixture()),s=f.world,b=s.bag.bois;accepted(chargeMoulin(f.session,12));assert.equal(s.bag.bois,b-12);
 const raw=serialize(s);assert.equal(chargeMoulin(f.session,1).ok,false);assert.equal(serialize(s),raw);
 accepted(setMoulinEnabled(f.session,true));elapsed(f.session,22.49);assert.equal(moulinView(f.session)!.rack,0);assert.equal(moulinView(f.session)!.debited,3);
 elapsed(f.session,.01);assert.equal(moulinView(f.session)!.rack,3);elapsed(f.session,67.5);assert.equal(moulinView(f.session)!.rack,12);assert.equal(moulinView(f.session)!.debited,12);assert.equal(moulinView(f.session)!.completed,4);
 assert.equal(moulinView(f.session)!.energy,90);assert.equal(s.buildings.find(o=>o.id===f.saw)!.batch,undefined);
 accepted(chargeMoulin(f.session,4));const full=serialize(s);elapsed(f.session,30);assert.equal(moulinView(f.session)!.debited,12);assert.equal(moulinView(f.session)!.source,4);assert.equal(moulinView(f.session)!.rack,12);assert.equal(moulinView(f.session)!.status,'rack-plein');
});
test('ombre réelle arrête scierie malgré stock et météo ; arrêt volontaire garde le lot payé',()=>{
 const f=mount(fixture(42,true));accepted(chargeMoulin(f.session,6));accepted(setMoulinEnabled(f.session,true));elapsed(f.session,70);assert.equal(moulinView(f.session)!.rack,0);assert.equal(moulinView(f.session)!.source,6);assert.equal(moulinView(f.session)!.debited,0);assert.equal(moulinView(f.session)!.status,'sans-vent');
 const g=mount(fixture());accepted(chargeMoulin(g.session,6));accepted(setMoulinEnabled(g.session,true));elapsed(g.session,10);const part=moulinView(g.session)!;assert.equal(part.debited,3);assert.equal(part.dose,10);accepted(setMoulinEnabled(g.session,false));elapsed(g.session,45);assert.equal(moulinView(g.session)!.dose,part.dose);assert.equal(moulinView(g.session)!.debited,3);accepted(setMoulinEnabled(g.session,true));elapsed(g.session,12.5);assert.equal(moulinView(g.session)!.rack,3);assert.equal(moulinView(g.session)!.completed,1);
});
test('casier natif partagé : pierre dans casier et quantité invalide refusées sans mutation',()=>{
 const f=mount(fixture()),s=f.world;accepted(transferCrate(s,f.crate,'pierre','deposit'));const raw=serialize(s);assert.equal(chargeMoulin(f.session,12).ok,false);assert.equal(chargeMoulin(f.session,NaN).ok,false);assert.equal(chargeMoulin(f.session,1.3).ok,false);assert.equal(serialize(s),raw);
 accepted(chargeMoulin(f.session,11));assert.equal(moulinView(f.session)!.source,11);assert.equal(s.buildings.find(b=>b.id===f.crate)!.crate!.pierre,1);
});
test('moulin travail natif non amélioré nécessite 45 unités, aucun réenclenchement doublé',()=>{
 const f=mount(fixture(233,false,false));accepted(chargeMoulin(f.session,6));accepted(setMoulinEnabled(f.session,true));elapsed(f.session,44.99);assert.equal(moulinView(f.session)!.rack,0);elapsed(f.session,.01);assert.equal(moulinView(f.session)!.rack,3);elapsed(f.session,45);assert.equal(moulinView(f.session)!.rack,6);assert.equal(moulinView(f.session)!.energy,90);assert.equal(moulinView(f.session)!.debited,6);
});
test('rack n’est pas stock portable : retrait local capacité99, prise distante/mer et recette refusée sans débit',()=>{
 const f=mount(fixture()),s=f.world;accepted(chargeMoulin(f.session,6));accepted(setMoulinEnabled(f.session,true));elapsed(f.session,45);const a=stock(s).planche;assert.equal(moulinView(f.session)!.rack,6);assert.equal(stock(s).planche,a);
 const p={...s.player};Object.assign(s.player,{x:p.x+25,z:p.z});const raw=serialize(s);assert.equal(takeMoulinPlanks(f.session,1).ok,false);assert.equal(assembleFromMoulin(f.session,'pic').ok,false);assert.equal(serialize(s),raw);assert.equal(moulinView(f.session)!.rack,6);Object.assign(s.player,p);
 s.atelier={...stock(s),planche:98};assert.equal(takeMoulinPlanks(f.session,2).ok,false);accepted(takeMoulinPlanks(f.session,1));assert.equal(stock(s).planche,99);assert.equal(moulinView(f.session)!.rack,5);
});
test('vrai établi consomme directement rack : pic natif coût normal, rollback de refus et aucune planche portable offerte',()=>{
 const f=mount(fixture()),s=f.world;accepted(chargeMoulin(f.session,6));accepted(setMoulinEnabled(f.session,true));elapsed(f.session,45);s.atelier={...stock(s),planche:0,pic:false};const before={...s.bag},rope=stock(s).corde;
 accepted(assembleFromMoulin(f.session,'pic'));assert.equal(stock(s).pic,true);assert.equal(stock(s).planche,0);assert.equal(stock(s).corde,rope-1);assert.equal(s.bag.pierre,before.pierre-3);assert.equal(moulinView(f.session)!.rack,5);assert.equal(moulinView(f.session)!.issued,1);
 const raw=serialize(s);assert.equal(assembleFromMoulin(f.session,'pic').ok,false);assert.equal(serialize(s),raw);assert.equal(moulinView(f.session)!.rack,5);
});
test('démontage et réaffectation : refus lot/rack, pas de seconde commande scierie liée, remboursement unique après vidage',()=>{
 const f=mount(fixture()),s=f.world;accepted(chargeMoulin(f.session,3));accepted(setMoulinEnabled(f.session,true));elapsed(f.session,5);const raw=serialize(s);
 assert.equal(manageMoulinSession(f.session,f.saw,'sciage').ok,false);assert.equal(manageMoulinSession(f.session,f.saw,'improve').ok,false);assert.equal(manageMoulinSession(f.session,f.crate,'remove').ok,false);assert.equal(uninstallMoulin(f.session).ok,false);assert.equal(serialize(s),raw);
 elapsed(f.session,17.5);assert.equal(moulinView(f.session)!.rack,3);accepted(setMoulinEnabled(f.session,false));assert.equal(uninstallMoulin(f.session).ok,false);accepted(takeMoulinPlanks(f.session,3));const b={...s.bag},a={...stock(s)};accepted(uninstallMoulin(f.session));assert.equal(s.bag.bois,b.bois+MOULIN_COST.bois);assert.equal(s.bag.pierre,b.pierre+MOULIN_COST.pierre);assert.equal(stock(s).planche,a.planche+MOULIN_COST.planche);assert.equal(stock(s).corde,a.corde+MOULIN_COST.corde);assert.equal(moulinView(f.session),null);
 const paid=serialize(s);assert.equal(uninstallMoulin(f.session).ok,false);assert.equal(serialize(s),paid);accepted(installMoulin(f.session,f.saw,f.crate));assert.equal(moulinView(f.session)!.rack,0);
});
test('LAB token protège ancien principal/secours, reprise milieu lot exacte sans débit et données incohérentes refusées',()=>{
 const f=fixture(233);const legacy=saveClochesSession(f.session.cloches);assert.equal(saveMoulinSession(f.session),legacy);assert.equal(saveMoulinSession(readMoulinSession(legacy)!),legacy);
 mount(f);accepted(chargeMoulin(f.session,6));accepted(setMoulinEnabled(f.session,true));elapsed(f.session,8.75);
 const raw=saveMoulinSession(f.session),parsed=JSON.parse(raw);assert.equal(parsed.version,MOULIN_SAVE_VERSION);assert.deepEqual(parsed.requires,[MOULIN_TOKEN]);assert.equal(restore(raw),null);assert.equal(readClochesSession(raw),null);assert.equal(futureCarnet(raw),true);assert.equal(futureClochesSession(raw),true);
 const g=globalThis as any,previous=g.localStorage;for(const [primary,backup] of [[raw,legacy],[legacy,raw]]){
  const mem=new Map([['duskvarn-v1-1',primary],['duskvarn-v1-1-backup',backup]]);Object.defineProperty(g,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null,setItem:(k:string,v:string)=>mem.set(k,v)}});
  try{const r=readCarnet('1',true);assert.equal(r.future,true);assert.equal(r.state,null);assert.equal(r.selectedRaw,null);assert.equal(r.canRotate(primary),false);assert.equal(mem.get('duskvarn-v1-1'),primary);assert.equal(mem.get('duskvarn-v1-1-backup'),backup);}finally{if(previous===undefined)delete g.localStorage;else Object.defineProperty(g,'localStorage',{configurable:true,value:previous});}
 }
 const resumed=readMoulinSession(raw)!;assert.ok(resumed);assert.equal(saveMoulinSession(resumed),raw);assert.equal(moulinView(resumed)!.debited,3);assert.equal(moulinView(resumed)!.dose,8.75);
 elapsed(resumed,13.75);assert.equal(moulinView(resumed)!.rack,3);assert.equal(moulinView(resumed)!.completed,1);
 for(const mutate of [(j:any)=>j.requires.push(MOULIN_TOKEN),(j:any)=>j.moulin.rack=12,(j:any)=>j.moulin.sawId='pose-999',(j:any)=>j.moulin.job.dose=100,(j:any)=>j.moulin.completed=-1,(j:any)=>{j.moulin.completed=1000000;j.moulin.issued=3000000;j.moulin.rack=0;}]){
  const j=JSON.parse(raw);mutate(j);assert.equal(readMoulinSession(JSON.stringify(j)),null);
 }
});
test('réaffectation à une seconde scierie native : même casier, aucune ancienne dose ni planche dupliquée',()=>{
 const f=mount(fixture(233)),s=f.world;accepted(chargeMoulin(f.session,3));accepted(setMoulinEnabled(f.session,true));elapsed(f.session,22.5);accepted(setMoulinEnabled(f.session,false));accepted(takeMoulinPlanks(f.session,3));accepted(uninstallMoulin(f.session));
 const after=saveMoulinSession(f.session);assert.equal(JSON.parse(after).moulin,null);assert.equal(futureClochesSession(after),true);assert.equal(saveMoulinSession(readMoulinSession(after)!),after);
 const old=s.buildings.find(o=>o.id===f.saw)!,start={...s.player},candidates:P[]=[];for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.4)candidates.push({x:start.x+dx,z:start.z+dz});
 const second=candidates.find(p=>dist(p,f.boxPos)<=3.5&&moulinLinkClear(s,p,f.boxPos)&&dist(p,f.benchPos)<=3.5&&canPlace(s,'scierie',p,0).ok);assert.ok(second);accepted(place(s,'scierie',second,0));const id=s.buildings.at(-1)!.id;
 const held=stock(s).planche;accepted(installMoulin(f.session,id,f.crate));assert.equal(moulinView(f.session)!.rack,0);assert.equal(moulinView(f.session)!.dose,0);assert.equal(moulinView(f.session)!.debited,0);assert.equal(old.batch,undefined);assert.equal(stock(s).planche,held-MOULIN_COST.planche);
 const raw=serialize(s);Object.assign(s.player,{x:start.x+20,z:start.z});const remote=serialize(s);assert.equal(chargeMoulin(f.session,2).ok,false);assert.equal(setMoulinEnabled(f.session,true).ok,false);assert.equal(serialize(s),remote);Object.assign(s.player,start);assert.equal(serialize(s),raw);
});

test('la liaison réelle refuse mer, distance et obstacle natif',()=>{const f=fixture(),s=f.world;assert.equal(moulinLinkClear(s,f.sawPos,f.boxPos),true);assert.equal(moulinLinkClear(s,f.sawPos,{x:f.sawPos.x+4,z:f.sawPos.z}),false);assert.equal(moulinLinkClear(s,{x:135,z:0},{x:135,z:0}),false);const b=s.buildings.find(o=>o.kind==='etabli')!;assert.equal(moulinLinkClear(s,{x:b.x,z:b.z-1},{x:b.x,z:b.z+1}),false);});
test('ouvrage interposé réellement payé : bloque un lot payé et sa reprise, sauvegarde intacte, reprise après retrait',()=>{
 const s=newWorld(42);s.t=1120;s.dawn=s.shoalVisited=s.axe=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...stock(s),planche:20,corde:20,cape:true};Object.assign(s.player,s.chart.docks.shoal.land,{temp:100});
 const at=(x:number,z:number)=>({x:s.player.x+x,z:s.player.z+z});
 accepted(place(s,'scierie',at(-.1,-.9),0));const saw=s.buildings.at(-1)!;
 accepted(place(s,'casier',at(-.9,2.4),0));const box=s.buildings.at(-1)!;
 accepted(place(s,'etabli',at(0,-3.3),0));accepted(manage(s,saw.id,'improve'));
 const lab=moulinSession(clochesSession(s));accepted(installMoulin(lab,saw.id,box.id));accepted(chargeMoulin(lab,6));accepted(setMoulinEnabled(lab,true));elapsed(lab,10);
 accepted(place(s,'etabli',at(-.6,.9),0));const blocker=s.buildings.at(-1)!;assert.equal(moulinView(lab)!.status,'liaison-bloquee');
 const raw=saveMoulinSession(lab),reloaded=readMoulinSession(raw)!;assert.equal(saveMoulinSession(reloaded),raw);elapsed(reloaded,40);assert.equal(moulinView(reloaded)!.dose,10);assert.equal(moulinView(reloaded)!.debited,3);assert.equal(moulinView(reloaded)!.source,3);
 accepted(manageMoulinSession(reloaded,blocker.id,'remove'));elapsed(reloaded,35);assert.equal(moulinView(reloaded)!.rack,6);assert.equal(moulinView(reloaded)!.debited,6);
});
