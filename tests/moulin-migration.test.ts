import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {premierAccostage} from './defile-fixture.ts';
import {canPlace,dist,place,stock,type P} from '../src/world.ts';
import {clochesSession,readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {moulinLinkClear,readMoulinSession,saveMoulinSession,uninstallMoulin} from '../src/lab-moulin-relais.ts';
import * as migration from '../src/moulin-migration.ts';

function fixture(){
 const w=premierAccostage(42);w.t=1120;w.bag={bois:40,pierre:35,fibre:26,baies:0};
 w.axe=true;w.atelier={...stock(w),planche:12,corde:9,cape:true};
 const o={...w.player},grid:P[]=[];
 for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:o.x+dx,z:o.z+dz});
 const build=(kind:Parameters<typeof place>[1],point:P)=>{
  assert.equal(place(w,kind,point,0).ok,true);return w.buildings.at(-1)!;
 };
 const saw=build('scierie',{x:o.x-.1,z:o.z-.9});
 const box=build('casier',grid.find(p=>dist(p,saw)<=3.5&&moulinLinkClear(w,saw,p)&&canPlace(w,'casier',p,0).ok)!);
 build('etabli',{x:o.x,z:o.z-3.3});
 const s=clochesSession(w);s.seen=true;s.arpentage={traits:[]};s.ferrage={latteTaken:true,rawLeft:3,work:null,kits:0,shelterInstalled:false,hearthLit:false,walls:[]};
 return {s,saw:saw.id,box:box.id};
}

test('inspection et refus ne convertissent ni ne paient le carnet historique',()=>{
 const {s,saw,box}=fixture(),before=saveClochesSession(s);
 assert.equal(JSON.parse(before).version,9);
 assert.deepEqual(migration.inspectStableMoulin(before),{kind:'legacy'});
 assert.equal(migration.prepareMoulinDerivation(s,saw,box,false).ok,false);
 assert.equal(migration.prepareMoulinDerivation(s,saw,'casier-absent',true).ok,false);
 assert.equal(saveClochesSession(s),before);
});

test('la copie payée est v10 distincte de LAB120 ; le démontage ne rétrograde pas',()=>{
 const {s,saw,box}=fixture(),before=saveClochesSession(s);
 const candidate=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(candidate.ok,true);
 if(!candidate.ok)return;
 assert.equal(saveClochesSession(s),before);
 assert.equal(JSON.parse(candidate.raw).version,10);
 assert.deepEqual(JSON.parse(candidate.raw).requires,['moulin-relais.v1']);
 assert.equal(readClochesSession(candidate.raw),null);
 assert.equal(readMoulinSession(candidate.raw),null);
 assert.deepEqual(migration.inspectStableMoulin(saveMoulinSession(candidate.session)),{kind:'lab120'});
 const reloaded=migration.inspectStableMoulin(candidate.raw);assert.equal(reloaded.kind,'stable');
 if(reloaded.kind!=='stable')return;
 assert.deepEqual(reloaded.session.cloches.ferrage,s.ferrage);
 assert.deepEqual(reloaded.session.cloches.arpentage,s.arpentage);
 assert.equal(reloaded.session.cloches.world.bag.bois,s.world.bag.bois-2);
 assert.equal(reloaded.session.cloches.world.bag.pierre,s.world.bag.pierre-2);
 assert.equal(stock(reloaded.session.cloches.world).planche,stock(s.world).planche-2);
 assert.equal(stock(reloaded.session.cloches.world).corde,stock(s.world).corde-1);
 assert.equal(uninstallMoulin(reloaded.session).ok,true);
 const next=migration.saveStableMoulin(reloaded.session);
 assert.equal(JSON.parse(next).moulin,null);
 assert.equal(JSON.parse(next).version,10);
 assert.equal(readClochesSession(next),null);
 assert.equal(uninstallMoulin(reloaded.session).ok,false);
});

test('un futur v10 n’est jamais confondu avec une corruption ni un ancien carnet',()=>{
 const {s,saw,box}=fixture(),candidate=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(candidate.ok,true);
 if(!candidate.ok)return;
 for(const [edit,kind] of [
  [(j:any)=>{j.requires=['moulin-relais.v1','quai-prochain.v1'];},'future'],
  [(j:any)=>{j.requires=['moulin-relais.v1','moulin-relais.v1'];},'invalid'],
  [(j:any)=>{j.requires=['moulin-relais.v1','???'];},'invalid'],
  [(j:any)=>{delete j.moulin;},'invalid'],
  [(j:any)=>{j.moulin.rack=12;},'invalid'],
  [(j:any)=>{j.prior=structuredClone(j);},'invalid'],
  [(j:any)=>{j.extra=true;},'invalid']
 ] as const){const j=JSON.parse(candidate.raw);edit(j);assert.equal(migration.inspectStableMoulin(JSON.stringify(j)).kind,kind);}
});

test('l’activation attend le commit durable ; échec et double validation ne débitent jamais l’original',async()=>{
 const {s,saw,box}=fixture(),before=saveClochesSession(s);
 const activation=migration.createMoulinActivation();
 let attempts=0,fail:(reason:Error)=>void=()=>{};
 const pending=activation.run(s,saw,box,true,async raw=>{
  attempts++;assert.equal(JSON.parse(raw).version,10);
  return new Promise<never>((_,reject)=>{fail=reject;});
 });
 const duplicate=await activation.run(s,saw,box,true,async()=>{attempts++;return 'bad';});
 assert.equal(duplicate.ok,false);assert.equal(attempts,1);
 assert.equal(saveClochesSession(s),before);
 fail(Error('quota'));assert.equal((await pending).ok,false);
 assert.equal(saveClochesSession(s),before);
 const persisted=await activation.run(s,saw,box,true,async()=>{attempts++;return 'carnet-derive';});
 assert.equal(persisted.ok,true);assert.equal(attempts,2);assert.equal(saveClochesSession(s),before);
});
