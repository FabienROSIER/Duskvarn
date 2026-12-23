import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {dentIsland} from '../src/dent-terrain.ts';
import {readNativeDentSave,readExpeditionSave,readNativeDentVoletSave,deriveDentVoletCopy,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {presentationNativeDent,interactNativeDent,poseNativeDent} from '../src/expedition-dent.ts';
import {dentVoletSite,dentVoletWind,voletLeeward,voletReach,interactDentVolet,dentVoletBarrier} from '../src/dent-volet.ts';
import {makeDentVoletBlender,selectDentVolet} from '../src/dent-volet-blender.ts';
import {isNight,isWet} from '../src/world.ts';
const glb=readFileSync(new URL('../art/dent-volet/dent-volet.glb',import.meta.url)),fixtures=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'));
const idle={steer:0,throttle:0};
function old(raw:string){const r=readNativeDentSave(raw);assert.ok(r.kind==='composite');return r.session;}
function neu(raw:string){const r=readNativeDentVoletSave(raw);assert.ok(r.kind==='composite');return r.session;}
function move(s:ExpeditionSession,q:{x:number;z:number},status?:any){
 for(let i=0;i<8000;i++){const p=presentationNativeDent(s)!.player,dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.06)return;stepExpeditionSession(s,1/60,idle,{x:dx/L,z:dz/L},false,status);}
 assert.fail('native approach blocked');
}
function atHandle(seed:number,phase:'quay'|'refugeNight'='quay'){
 const f=fixtures.find((x:any)=>x.seed===seed),s=old(f[phase]),d=dentIsland(seed);
 if(phase==='refugeNight')for(const p of [...d.west].reverse().slice(1))move(s,p);
 const wind=dentVoletWind(s.cloches.world),sign=wind==='east'?-1:1,p=d.at(sign*2.3,1.9);move(s,p);
 assert.equal(s.cloches.world.died,0);assert.ok(voletReach(s));return s;
}
test('vrai GLB du volet: units exacts, chaque sommet dans obstacle natif aux deux seeds',async()=>{
 assert.equal(createHash('sha256').update(glb).digest('hex'),'586ca5da0d6f3427c71f64d15c9139a4fae89ea79953883494b6101a99220047');
 const g=globalThis as any,old={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};g.self=g;g.createImageBitmap=async()=>({width:512,height:256});g.ProgressEvent??=class extends Event{constructor(t:string,i?:object){super(t);Object.assign(this,i);}};
 try{
 const a=await makeDentVoletBlender('data:model/gltf-binary;base64,'+glb.toString('base64'));
 assert.equal(selectDentVolet(a.scene)?.tendu,a.parts.tendu);
 // Original GLB (ee19f961, proof 4ea87594) expanded index-order POSITION+NORMAL hashes.
 // The art revision may change UV splits, never physical geometry.
 const oldGeometry={cadre:'c2c8927e2bbba7d874ec05b62b29e09945b3a07a8b8a83314fb6c17c4b3a6519',tendu:'80664773de1d51254c8b155b8d9bd38fd2691d622cda470b32f3877a013b0bae',replie:'72f49aa29fa18541de8b77ade2b9e9fc807feb4639b67191959ecb88510003bc',liaison:'77b7f67c961fd8e1e9e634f56c0ce02cfff671dba7aa8df4a1e479adcfcc8051',poignee:'f81128350f8624702036deb31f884e79f125f1d51ea58a4d4aa1b89a7d795a33'};
 for(const key of Object.keys(oldGeometry) as (keyof typeof oldGeometry)[]){
  const geo=a.parts[key].geometry,p=geo.getAttribute('position'),n=geo.getAttribute('normal'),i=geo.index!;
  const digest=createHash('sha256'),buf=Buffer.alloc(24);
  for(let j=0;j<i.count;j++){const k=i.getX(j);[p.getX(k),p.getY(k),p.getZ(k),n.getX(k),n.getY(k),n.getZ(k)].forEach((v,t)=>buf.writeFloatLE(v,t*4));digest.update(buf);}
  assert.equal(digest.digest('hex'),oldGeometry[key],key);
 }

 for(const seed of [42,317]){
  const d=dentIsland(seed),site=dentVoletSite(d);
  for(const key of ['cadre','tendu','replie','liaison','poignee'] as const){
   const p=a.parts[key].geometry.getAttribute('position');
   for(let i=0;i<p.count;i++)for(const dx of key==='poignee'?[-1.25,1.25]:[0]){
    const x=p.getX(i)+dx,z=1.9+p.getZ(i);assert.ok(Math.hypot(x,z)<2.4);assert.equal(d.standable(d.at(x,z)),false);
    if(key==='tendu'){const base=d.height(d.at(x,z)),y=base+(site.top-base)*p.getY(i);assert.ok(y<=site.top+1e-6);}
   }
  }
 }
 a.dispose();
 }finally{for(const [k,v] of Object.entries(old))if(v===undefined)delete g[k];else g[k]=v;}
});

test('v11 Dent remains exact; new capability explicit and local only, old reader fails closed, strict state',()=>{
 for(const seed of [42,317]){
  const s=atHandle(seed),raw=saveExpedition(s),ready={seed,model:'blender' as const};assert.equal(readNativeDentSave(raw).kind,'composite');assert.equal(saveExpedition(old(raw)),raw);
  assert.equal(deriveDentVoletCopy(raw,false,ready).ok,false);assert.equal(deriveDentVoletCopy(raw,true,{...ready,model:'indisponible'}).ok,false);assert.equal(deriveDentVoletCopy(raw,true,{...ready,seed:seed+1}).ok,false);
  const source=fixtures.find((x:any)=>x.seed===seed).quay;assert.equal(deriveDentVoletCopy(source,true,ready).ok,false);
  const copy=deriveDentVoletCopy(raw,true,ready);assert.ok(copy.ok);assert.equal(copy.session.dentVolet?.orientation,'replie');assert.equal(saveExpedition(s),raw);
  const encoded=saveExpedition(copy.session);assert.equal(readNativeDentSave(encoded).kind,'future');assert.equal(readExpeditionSave(encoded).kind,'future');assert.equal(saveExpedition(neu(encoded)),encoded);assert.ok(JSON.parse(encoded).requires.includes('dent-volet.v1'));
  const j=JSON.parse(encoded);j.modules.volet.data.orientation='hack';assert.equal(readNativeDentVoletSave(JSON.stringify(j)).kind,'invalid');
  const x=JSON.parse(encoded);delete x.modules.dent;x.requires=x.requires.filter((t:string)=>t!=='dent-nav.v1');assert.equal(readNativeDentVoletSave(JSON.stringify(x)).kind,'invalid');
 }
});

test('local true wind and reached handle decide leeward; no remote/assetless gain, no new collider or cost',()=>{
 for(const seed of [42,317]){
 const d=dentIsland(seed),base=atHandle(seed),ready={seed,model:'blender' as const},c=deriveDentVoletCopy(saveExpedition(base),true,ready);assert.ok(c.ok);const s=c.session,w=s.cloches.world,wind=dentVoletWind(w);
 const before=saveExpedition(s),bag=JSON.stringify(w.bag),t=w.t;
 assert.equal(interactDentVolet(s,wind,{...ready,model:'indisponible'}).ok,false);assert.equal(saveExpedition(s),before);
 assert.ok(interactDentVolet(s,wind,ready).ok);assert.equal(w.t,t);assert.equal(JSON.stringify(w.bag),bag);
 const p=s.dent!.trip!.foot!,opp=wind==='east'?'west':'east';
 assert.ok(voletLeeward(d,p,wind,s.dentVolet!.orientation));assert.equal(voletLeeward(d,p,opp,s.dentVolet!.orientation),false);assert.equal(voletLeeward(d,d.dock.land,wind,s.dentVolet!.orientation),false);
 assert.equal(voletLeeward(d,p,wind,'replie'),false);assert.equal(d.exposure(p,wind).leeward,false);
 assert.equal(presentationNativeDent(s,ready)!.exposure.leeward,true);
 assert.equal(presentationNativeDent(s)!.exposure.leeward,false);
 const raw=saveExpedition(s);assert.ok(dentVoletBarrier(s,{...ready,model:'indisponible'}));stepExpeditionSession(s,.25,idle,{x:0,z:0},false,{...ready,model:'indisponible'});assert.equal(saveExpedition(s),raw);
 assert.equal(neu(raw).dentVolet!.orientation,wind);
 }
});

test('same genuine night ticks yield tangible native thermal difference, no arbitrary weather/clock/loot',()=>{
 for(const seed of [42,317]){
  const base=atHandle(seed,'refugeNight'),ready={seed,model:'blender' as const},c=deriveDentVoletCopy(saveExpedition(base),true,ready);assert.ok(c.ok);const a=c.session,b=neu(saveExpedition(a)),wind=dentVoletWind(a.cloches.world);assert.ok(isNight(a.cloches.world.t)||isWet(a.cloches.world.t));
  assert.ok(interactDentVolet(a,wind,ready).ok);const t=a.cloches.world.t,temp=a.cloches.world.player.temp,bag=JSON.stringify(a.cloches.world.bag);
  for(let i=0;i<40;i++){stepExpeditionSession(a,.25,idle,{x:0,z:0},false,ready);stepExpeditionSession(b,.25,idle,{x:0,z:0},false,ready);}
  assert.equal(a.cloches.world.t,b.cloches.world.t);assert.ok(Math.abs(a.cloches.world.t-t-10)<1e-8);
  const gain=a.cloches.world.player.temp-b.cloches.world.player.temp;console.log('real volet thermal',seed,wind,temp,a.cloches.world.player.temp,b.cloches.world.player.temp,gain);
  assert.ok(gain>5);assert.equal(JSON.stringify(a.cloches.world.bag),bag);assert.equal(JSON.stringify(b.cloches.world.bag),bag);
  assert.equal(a.cloches.world.died,b.cloches.world.died);assert.equal(neu(saveExpedition(a)).dentVolet!.orientation,wind);
 }
});

test('real return to Goulet and revisite preserve orientation; opposite wind makes prior canvas slack until turned',()=>{
 const seed=317,d=dentIsland(seed),base=atHandle(seed,'refugeNight'),ready={seed,model:'blender' as const},copy=deriveDentVoletCopy(saveExpedition(base),true,ready);assert.ok(copy.ok);let s=copy.session;
 const first=dentVoletWind(s.cloches.world);assert.ok(interactDentVolet(s,first,ready).ok);
 const raw=saveExpedition(s);(s.dentVolet as any).unexpected=true;assert.throws(()=>saveExpedition(s));delete (s.dentVolet as any).unexpected;assert.equal(saveExpedition(s),raw);
 // Native retreat to actual harbor while device unavailable far away, then leave safely.
 move(s,d.dock.land,ready);assert.equal(dentVoletBarrier(s,{seed,model:'indisponible'}),false);assert.ok(interactNativeDent(s).ok);
 const absent={seed,model:'indisponible' as const},dock=s.cloches.world.chart.docks.shoal;
 function row(q:{x:number;z:number}){for(let i=0;i<18000;i++){const p=poseNativeDent(s),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;const a=Math.atan2(dx,dz)-p.heading,b=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,b*3)),throttle:Math.abs(b)<.3&&L>.74?Math.min(.75,L*.48):0},{x:0,z:0},false,absent);}assert.fail('native return blocked');}
 for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q);
 assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.trip,undefined);s=neu(saveExpedition(s));assert.equal(s.dentVolet!.orientation,first);assert.equal(s.cloches.world.region,'shoal');assert.equal(s.cloches.world.died,0);
 // Revisit same copy from a real initial night fixture, wait only under native shelter until a real wind transition.
 s=neu(raw);move(s,d.dock.land,ready);for(const p of d.west.slice(1))move(s,p,ready);
 assert.ok(presentationNativeDent(s)!.exposure.covered);
 let n=0;while(dentVoletWind(s.cloches.world)===first&&n<3601){stepExpeditionSession(s,.25,idle,{x:0,z:0},false,ready);n++;}
 const second=dentVoletWind(s.cloches.world);assert.notEqual(second,first);assert.equal(s.cloches.world.died,0);
 for(const p of [...d.west].reverse().slice(1))move(s,p,ready);
 const pocket=d.at(second==='east'?-2.3:2.3,1.9);move(s,pocket,ready);assert.ok(voletReach(s));assert.equal(s.dentVolet!.orientation,first);
 assert.equal(presentationNativeDent(s,ready)!.exposure.leeward,false);assert.ok(interactDentVolet(s,second,ready).ok);assert.equal(presentationNativeDent(s,ready)!.exposure.leeward,true);
});

test('compare actual unforced crossing of the protected flank, no claimed warmth from mere detour',()=>{
 for(const seed of [42,317]){
 const d=dentIsland(seed),base=atHandle(seed,'refugeNight'),ready={seed,model:'blender' as const},copy=deriveDentVoletCopy(saveExpedition(base),true,ready);assert.ok(copy.ok);const a=copy.session,b=neu(saveExpedition(a)),wind=dentVoletWind(a.cloches.world),sign=wind==='east'?-1:1;
 assert.ok(interactDentVolet(a,wind,ready).ok);const t=a.cloches.world.t,way=d.at(sign*5.4,1.9),pocket=d.at(sign*2.3,1.9);
 move(a,way,ready);move(b,way,ready);move(a,pocket,ready);move(b,pocket,ready);
 assert.equal(a.cloches.world.t,b.cloches.world.t);assert.deepEqual(a.dent?.trip?.foot,b.dent?.trip?.foot);const gain=a.cloches.world.player.temp-b.cloches.world.player.temp;
 console.log('real volet flank movement',seed,'seconds',a.cloches.world.t-t,'gain',gain);assert.ok(gain>1);assert.ok(a.cloches.world.t-t<2);
 }
});
