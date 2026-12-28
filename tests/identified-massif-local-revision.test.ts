import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matinSansHache} from './cap-camp-fixture.ts';
import {marcher,bouche,avancer} from './premiere-nuit-fixture.ts';
import {gather,reach,assemble,stock,choosePassage,act,atSea,boatPose,voyageStatus,dist,step} from '../src/world.ts';
import {clochesSession,interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent} from '../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../src/expedition-massif.ts';
import {deriveDentCopy,deriveMassifChantierCopy,saveExpedition,readNativeMassifChantierSave} from '../src/expedition-save.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {nativeChantierGeometry,combeGeometry,gatherNativeCombe,repairNativeChantier,placeNativeMassifCamp} from '../src/expedition-massif-camp.ts';
import {craftNativeChantierCape} from '../src/expedition-massif-craft.ts';
import {encodeIdentityEnvelope,proofOfOrdinary,proofOfSealed,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {identityOf} from '../src/adventure-codec.ts';
import * as P from '../src/adventure-pair-store.ts';
import {U,PairBoundary} from './identified-dent-mount-fixture.ts';
const idle={steer:0,throttle:0};
function take(w:ReturnType<typeof matinSansHache>,id:string,count:number){
 const n=w.nodes.find(n=>n.id===id)!;marcher(w,n,.65);
 for(let i=0;i<count;i++){assert.equal(reach(w)?.id,id);assert.ok(gather(w).ok);avancer(w,.1);}
}
function native(raw:string){const r=readNativeMassifChantierSave(raw);assert.equal(r.kind,'composite');if(r.kind!=='composite')throw Error('native');return r.session;}
async function genuineRoute() {
 const seed=42,w0=matinSansHache(seed);marcher(w0,bouche(w0),.52);take(w0,'start-6',3);take(w0,'start-5',3);
 assert.ok(assemble(w0,'corde').ok&&assemble(w0,'corde').ok);assert.equal(stock(w0).corde,2);assert.equal(w0.bag.fibre,2);
 marcher(w0,{x:w0.shelter.x+10,z:w0.shelter.z+12},1);marcher(w0,{x:22,z:-9},1);marcher(w0,w0.chart.docks.home.land,1.3);
 assert.ok(choosePassage(w0,'chenal').ok);assert.notEqual(act(w0),'voile');let landed=false;
 for(let i=0;i<4600;i++){const v=voyageStatus(w0),b=boatPose(w0);if(v.action==='dock'){const r=act(w0);assert.ok(r!=='voile'&&typeof r!=='string'&&r.ok);landed=true;break;}
 const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);step(w0,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});}
 assert.ok(landed&&!atSea(w0));assert.equal(w0.region,'shoal');assert.equal(w0.died,0);
 let s=expeditionSession(clochesSession(w0)),steps=0;const w=()=>s.cloches.world;
 const tick=(dt:number,h=idle,dir={x:0,z:0})=>{const t=w().t;stepExpeditionSession(s,dt,h,dir);assert.ok(Math.abs(w().t-t-dt)<1e-8);assert.equal(w().died,0);steps++;};
 const walk=(q:{x:number;z:number},pose:()=>{x:number;z:number},gap=.045)=>{let stagnant=0;for(let i=0;i<10000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;const a=Math.min(1,L/(4.7/60));tick(1/60,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const pp=pose();if(Math.hypot(pp.x-p.x,pp.z-p.z)<.000001)assert.ok(++stagnant<=60,'blocked '+JSON.stringify(q));else stagnant=0;}assert.fail('walk endpoint');};
 const warm=(pose:()=>{x:number;z:number},sh?:{approach:{x:number;z:number};center:{x:number;z:number}})=>{if(sh){walk(sh.approach,pose);walk(sh.center,pose);}for(let i=0;w().player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);if(sh)walk(sh.approach,pose);};
 const rowTo=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number})=>{for(let i=0;i<22000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('row endpoint');};
 const d=dentIsland(seed),dock=w().chart.docks.shoal;walk(dock.land,()=>w().player,1.3);assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])rowTo(q,()=>poseClochesSession(s.cloches));
 assert.ok(nativeDentPassage(s));const ordinary=saveExpedition(s),dd=deriveDentCopy(ordinary,true);assert.ok(dd.ok);s=dd.session;
 rowTo(d.dock.berth,()=>poseNativeDent(s));assert.ok(interactNativeDent(s).ok);for(const q of d.west.slice(1))walk(q,()=>presentationNativeDent(s)!.player);warm(()=>presentationNativeDent(s)!.player);
 for(const q of d.east)walk(q,()=>presentationNativeDent(s)!.player);assert.ok(interactNativeDent(s).ok);
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])rowTo(q,()=>poseNativeDent(s));assert.ok(nativeMassifPassage(s));
 const uuid=U[0],dentIdentity:Identity={adventureId:uuid,stage:'dent',stageId:stageIdFor(uuid,'dent'),parent:{relation:'dent',adventureId:uuid,stageId:stageIdFor(uuid,'ordinary'),evidence:await proofOfOrdinary({raw:ordinary,backup:ordinary},'primary')}};
 const dentRaw=saveExpedition(s),historical=await P.prepareIdentifiedDentGenesis(encodeIdentityEnvelope(dentIdentity,dentRaw),'production');assert.ok(historical);
 const identity:Identity={adventureId:uuid,stage:'massif',stageId:stageIdFor(uuid,'massif'),parent:{relation:'massif',adventureId:uuid,stageId:dentIdentity.stageId,evidence:await proofOfSealed(historical,'primary')}};
 const mm=deriveMassifChantierCopy(dentRaw,true);assert.ok(mm.ok);s=mm.session;
 const raw=encodeIdentityEnvelope(identity,saveExpedition(s)),seal=await P.computeIdentifiedPairSeal('production','massif',identity.stageId,'avent-'+uuid,1,null,raw);
 const row:P.SealedPair={schema:1,id:identity.stageId,origin:'avent-'+uuid,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 const site=massifIsland(seed,s.massif!.profile),g=nativeChantierGeometry(s)!,r=g.full.ramp!,pose=()=>presentationNativeMassif(s)!.player;
 rowTo(site.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);assert.deepEqual(s.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);
 warm(pose,site.shelters[2]);const c=combeGeometry(site);for(const q of [site.at(0,122),...site.west.slice(4).reverse(),c.approaches[0],c.center])walk(q,pose);
 for(let i=0;i<4;i++){const n=s.massifCamp!.nodes![i];walk(c.center,pose);walk(i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6},pose,.04);let acts=0;
 while(n.left){if(!gatherNativeCombe(s,n.id).ok)tick(.25);assert.ok(++acts<150);}}
 assert.deepEqual(w().bag,{bois:11,pierre:5,fibre:5,baies:0});assert.equal(stock(w()).corde,2);
 // The camper has paid for nothing yet. All four commands use real native quotes.
 walk(c.center,pose);walk(c.approaches[0],pose);walk(site.west[4],pose);
 const target=site.west[4],stand={x:target.x+2.7,z:target.z};walk(stand,pose);
 return {get:()=>s,replace:(next:ExpeditionSession)=>s=next,w,walk,warm,pose,r,site,g,target,stand,row,identity,historical,steps:()=>steps};
}
type Cmd={kind:'repair-chantier'}|{kind:'craft-cape'}|{kind:'place-toit';point:{x:number;z:number};angle:number}|{kind:'place-feu';point:{x:number;z:number}};
test('four local actions replay exact paid native successor, preserve historical identity and clock; candidate cannot write',async()=>{
 const f=await genuineRoute();let row=f.row;const {identity,historical}=f;
 const m=await import('../src/adventure-massif-local-native.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('adventure-massif-local-native.ts'))return null;throw e;});
 assert.ok(m,'local native pure replay and revision candidate required');
 const wrap=(s:ExpeditionSession,i=identity)=>encodeIdentityEnvelope(i,saveExpedition(s));
 const commit=async(command:Cmd,act:(s:ExpeditionSession)=>{ok:boolean},expected:{bois:number;pierre:number;fibre:number;corde:number})=>{
  const s=f.get(),before=wrap(s),clock=f.w().t,oldBag={...f.w().bag},oldRope=stock(f.w()).corde,
     previous=JSON.stringify(row),history=JSON.stringify(historical),next=native(saveExpedition(s));
  assert.equal(identityOf(next),null);assert.ok(act(next).ok);assert.equal(next.cloches.world.t,clock);
  const target=wrap(next);assert.notEqual(before,target);assert.equal(m.replayIdentifiedMassifLocal(before,command),target);
  const prepared=await m.prepareIdentifiedMassifLocalRevision(row,before,target,command,'production');assert.ok(prepared&&!prepared.unchanged,command.kind);
  assert.equal(prepared.row.revision,row.revision+1);assert.equal(prepared.row.primary,target);assert.equal(prepared.row.backup,row.primary);assert.deepEqual(prepared.row.backupSeal,row.primarySeal);assert.equal(prepared.row.primarySeal.parent,row.primarySeal.digest);
  assert.equal(JSON.stringify(row),previous);assert.equal(JSON.stringify(historical),history);assert.equal(wrap(s),before);
  const bag=next.cloches.world.bag;for(const k of ['bois','pierre','fibre'] as const)assert.equal(oldBag[k]-bag[k],expected[k]);
  assert.equal(oldRope-stock(next.cloches.world).corde,expected.corde);
  const bogus=native(saveExpedition(next));bogus.cloches.world.bag.bois++;
  assert.equal(await m.prepareIdentifiedMassifLocalRevision(row,before,wrap(bogus),command,'production'),null);
  assert.equal(await m.prepareIdentifiedMassifLocalRevision(row,before,before,command,'production'),null);
  const wrong:Cmd=command.kind==='repair-chantier'?{kind:'craft-cape'}:{kind:'repair-chantier'};
  assert.equal(await m.prepareIdentifiedMassifLocalRevision(row,before,target,wrong,'production'),null);
  const extended={...command,free:true};assert.equal(m.replayIdentifiedMassifLocal(before,extended),null);
  assert.equal(await m.prepareIdentifiedMassifLocalRevision(row,before,target,extended,'production'),null);
  const changedTime=native(saveExpedition(next));stepExpeditionSession(changedTime,1/60,idle);assert.equal(await m.prepareIdentifiedMassifLocalRevision(row,before,wrap(changedTime),command,'production'),null);
  assert.equal(await m.prepareIdentifiedMassifLocalRevision({...row,primarySeal:{...row.primarySeal,digest:'c'.repeat(64)}},before,target,command,'production'),null);
  if('point'in command){
    const mutable={...command,point:{...command.point}};const job=m.prepareIdentifiedMassifLocalRevision(row,before,target,mutable,'production');mutable.point.x+=99;
    assert.equal((await job)?.row.primary,target,'point detached before first asynchronous operation');
    const invalid={...command,point:{...command.point,x:NaN}};assert.equal(m.replayIdentifiedMassifLocal(before,invalid),null);
    const getter={...command,point:{get x(){throw Error('must not invoke point accessor');},z:command.point.z}};
    assert.equal(await m.prepareIdentifiedMassifLocalRevision(row,before,target,getter,'production'),null);
  }
  const altered={...identity,parent:{...identity.parent!,evidence:{...identity.parent!.evidence,digest:'b'.repeat(64)}}};
  assert.equal(await m.prepareIdentifiedMassifLocalRevision(row,before,wrap(next,altered),command,'production'),null);
  const db=new PairBoundary(),repo=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(db.factory,'production','massif'));
  assert.equal((await repo.reviseMounted(prepared)).kind,'refused');assert.equal(db.calls.length,0);
  assert.equal(m.replayIdentifiedMassifLocal(target,command),null,'paid action cannot replay on completed successor');
  row=prepared.row;f.replace(next);
 };
 f.walk(f.site.west[4],f.pose);
 for(const q of [f.site.west[5],f.site.west[6],f.site.at(0,122)])f.walk(q,f.pose);f.warm(f.pose,f.site.shelters[2]);
 for(const q of [f.site.at(0,122),...f.site.west.slice(4).reverse()])f.walk(q,f.pose);
 const detour=[{x:f.r.approach.x+3,z:f.r.approach.z+5},{x:f.r.approach.x+3,z:f.r.approach.z},f.r.approach,{x:f.r.inner.x,z:f.r.inner.z-.45}];for(const q of detour)f.walk(q,f.pose,.035);
 await commit({kind:'repair-chantier'},s=>repairNativeChantier(s,true),{bois:3,pierre:0,fibre:0,corde:0});
 f.walk({x:f.g.full.assise.x,z:f.g.full.assise.z-.5},f.pose,.025);
 await commit({kind:'craft-cape'},s=>craftNativeChantierCape(s,true),{bois:0,pierre:0,fibre:2,corde:2});
 f.walk(detour[3],f.pose,.035);for(const q of detour.slice(0,3).reverse())f.walk(q,f.pose,.035);
 for(const q of [f.site.west[4],f.site.west[5],f.site.west[6],f.site.at(0,122)])f.walk(q,f.pose);
 f.warm(f.pose,f.site.shelters[2]);for(const q of [f.site.at(0,122),...f.site.west.slice(4).reverse()])f.walk(q,f.pose);f.walk(f.stand,f.pose);
 await commit({kind:'place-toit',point:f.target,angle:Math.PI/4},s=>placeNativeMassifCamp(s,'toit',f.target,Math.PI/4),{bois:4,pierre:0,fibre:3,corde:0});
 await commit({kind:'place-feu',point:f.target},s=>placeNativeMassifCamp(s,'feu',f.target),{bois:3,pierre:3,fibre:0,corde:0});
 assert.equal(stock(f.w()).cape,true);assert.deepEqual(f.w().bag,{bois:1,pierre:2,fibre:0,baies:0});assert.equal(row.revision,5);assert.equal((await P.readIdentifiedMassifPair(row,'production')).kind,'stable');
 console.log('actual local native paid route',JSON.stringify({steps:f.steps(),revision:row.revision,bag:f.w().bag,stock:stock(f.w()),died:f.w().died,hp:f.w().player.hp}));
});
