import assert from 'node:assert/strict';
import {arriveMassif,climbMassif,descendMassif,returnMassif,rowMassif,walkMassif} from './massif-recovery-fixture.ts';
import {prepareAnchorAtHome,warmAtHome} from './frein-ancrage-fixture.ts';
import {installAnchor,removeAnchor} from '../src/massif-frein.ts';
import {massifBaseSite,massifActiveSite,saveMassifSession,readMassifSession,presentationMassif,mountMassifSled,dismountMassifSled,stepMassifSession,interactMassifSession,massifPassageDisponible,type MassifSession} from '../src/massif.ts';
import {anchorContact,type AnchorMethod} from '../src/massif-frein-geometry.ts';
import {sledGrade,previewMount,stepSled} from '../src/massif-sled.ts';
import {stock,dist} from '../src/world.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {interactDentSession} from '../src/dent.ts';
import {row} from './arpenteur-fixture.ts';
type P={x:number;z:number};const idle={steer:0,throttle:0},dt=1/60;
const metrics=(s:MassifSession)=>({t:s.core.world.t,hp:s.core.world.player.hp,temp:s.core.world.player.temp,bag:{...s.core.world.bag},stock:{...stock(s.core.world)},player:{...presentationMassif(s)?.player},speed:s.sled?.mode==='riding'?s.sled.pose.speed:0});
const spot=(s:MassifSession,second=false)=>{const f=massifBaseSite(s),seed=s.core.world.seed;return seed===42?{p:f.at(second?30:26,-84),heading:Math.PI*5/6}:{p:f.at(second?18:14,-100),heading:Math.PI};};
export function approachAnchorSlope(s:MassifSession,second=false){
 const f=massifBaseSite(s),q=spot(s,second);
 // Existing free route (not a marker or autopilot): warm and climb as before,
 // dismount at the ridge, then walk to a naturally selected snow slope.
 climbMassif(s,'east');assert.ok(dismountMassifSled(s).ok);
 walkMassif(s,q.p,.03);assert.ok(previewMount(massifActiveSite(s),presentationMassif(s)!.player,q.heading).ok);
 return q;
}
function tick(s:MassifSession,brake:boolean,anchor=false){
 return stepMassifSession(s,dt,idle,{x:0,z:0},{steer:0,brake,anchor});
}
export function reachAndBrake(s:MassifSession,second=false){
 const q=approachAnchorSlope(s,second),at=saveMassifSession(s),start=metrics(s),method=s.anchor!.method;
 assert.ok(mountMassifSled(s,q.heading).ok);const mounted=saveMassifSession(s);
 const f=massifActiveSite(s),p=presentationMassif(s)!.player,startGrade=sledGrade(f,p,q.heading);
 assert.ok(startGrade<-.55&&anchorContact(f,p,q.heading,method).engaged);
 const comparison=readMassifSession(mounted)!;
 // No griffe pressed: the same equipped sled retains original behaviour.
 for(let i=0;i<60;i++){assert.equal(tick(comparison,true).impact,0);}
 const drift=metrics(comparison);assert.ok(drift.speed>.1&&dist(p,drift.player as P)>.05);assert.equal(dismountMassifSled(comparison).ok,false);
 for(let i=0;i<60;i++){assert.equal(tick(s,true,true).impact,0);}
 const held=metrics(s);assert.ok(presentationMassif(s)?.anchor?.contact?.engaged);assert.equal(held.speed,0);assert.equal(dist(p,held.player as P),0);
 const moveStart=metrics(s);let releaseTicks=0;
 while(s.sled?.mode==='riding'&&s.sled.pose.speed<1.5&&releaseTicks<60){assert.equal(tick(s,false).impact,0);releaseTicks++;}
 assert.ok(s.sled?.mode==='riding'&&s.sled.pose.speed>=1.5);
 const beforeBrake=metrics(s);assert.equal(presentationMassif(s)?.anchor?.contact,null);let braking=0,distance=0,mid='';
 while(s.sled?.mode==='riding'&&s.sled.pose.speed>.01&&braking<240){
   const before=presentationMassif(s)!.player,old=metrics(s).speed;assert.equal(tick(s,true,true).impact,0);braking++;
   const after=presentationMassif(s)!.player;distance+=dist(before,after);
   if(braking===1)assert.ok(metrics(s).speed>0&&metrics(s).speed<old);
   if(braking===30){
    mid=saveMassifSession(s);const reload=readMassifSession(mid)!;assert.equal(saveMassifSession(reload),mid);assert.equal(reload.anchor?.method,method);assert.equal(presentationMassif(reload)?.anchor?.contact,null);
    const v=reload.sled;assert.ok(v?.mode==='riding');
    const without=stepSled(massifActiveSite(reload),v.pose,dt,{steer:0,brake:true});
    const control=readMassifSession(mid)!;tick(control,true,false);
    assert.deepEqual(control.sled?.mode==='riding'&&control.sled.pose,without.pose,'reload without explicit brake anchor keeps native kernel');
    Object.assign(s,reload); // resume same canonical loaded state, explicitly press again next tick.
   }
 }
 assert.ok(mid&&s.sled?.mode==='riding'&&s.sled.pose.speed<=.01&&braking>30&&distance>.4);
 const stopped=metrics(s);assert.ok(dismountMassifSled(s).ok);
 assert.equal(presentationMassif(s)?.anchor?.contact,null);
 const after=metrics(s),stoppedRaw=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(stoppedRaw)!),stoppedRaw);
 return {at,mounted,start,startGrade,held,drift,moveStart,beforeBrake,braking,distance,releaseTicks,mid,stopped,after,stoppedRaw};
}
function leg(f:ReturnType<typeof massifActiveSite>,a:P,b:P){
 const len=dist(a,b),n=Math.max(1,Math.ceil(len/.05));let p=a;if(!f.standable(p))return false;
 for(let i=1;i<=n;i++){const q={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};if(!f.walkable(p,q))return false;p=q;}
 return true;
}
export function gentlerComparator(raw:string,target:P){
 const direct=readMassifSession(raw)!,base=metrics(direct);assert.ok(leg(massifActiveSite(direct),presentationMassif(direct)!.player,target));
 walkMassif(direct,target,.04);const directEnd=metrics(direct);
 let best:{heading:number;grade:number;seconds:number;glideDistance:number;walkDistance:number;end:ReturnType<typeof metrics>}|undefined;
 let valid=0;
 for(let i=0;i<24;i++){
  const heading=i*Math.PI/12,s=readMassifSession(raw)!,p=presentationMassif(s)!.player,f=massifActiveSite(s),g=sledGrade(f,p,heading);
  if(g<-.50||g>-.08||!previewMount(f,p,heading).ok)continue;
  if(!mountMassifSled(s,heading).ok)continue;
  let bad=false;for(let j=0;j<21;j++)if(tick(s,false).impact||s.sled?.mode!=='riding'){bad=true;break;}
  if(bad)continue;
  for(let j=0;j<240&&s.sled?.mode==='riding'&&s.sled.pose.speed>.01;j++)if(tick(s,true).impact||s.sled?.mode!=='riding'){bad=true;break;}
  if(bad||!dismountMassifSled(s).ok)continue;
  const stop=presentationMassif(s)!.player;
  if(!leg(f,stop,target))continue;
  walkMassif(s,target,.04);const end=metrics(s),candidate={heading,grade:g,seconds:end.t-base.t,glideDistance:dist(p,stop),walkDistance:dist(stop,target),end};
  valid++;
  if(!best||candidate.seconds<best.seconds)best=candidate;
 }
 assert.ok(best,'aucune ligne douce réussie sans griffe');
 return {base,direct:{seconds:directEnd.t-base.t,end:directEnd},gentler:best,successfulHeadings:valid};
}
export function arriveAnchored(seed:number,method:AnchorMethod){
 let preparation:unknown;
 const {s,quai}=arriveMassif(seed,true,true,ss=>{
  const begin=ss.core.world.t, before=prepareAnchorAtHome(ss,method),preInstall=ss.core.world.t;
  assert.ok(installAnchor(ss,method).ok);warmAtHome(ss);
  preparation={begin,preInstall,after:ss.core.world.t,before,afterPrice:{bag:{...ss.core.world.bag},stock:{...stock(ss.core.world)},kits:ss.core.ferrage?.kits??0}};
 });
 assert.ok(s.anchor?.method===method);
 return {s,quai,preparation};
}
export function returnAndRevisitAnchor(s:MassifSession){
 const f=massifBaseSite(s),route=f.east;
 walkMassif(s,route[0]);const p=presentationMassif(s)!.player,h=Math.atan2(route[1].x-p.x,route[1].z-p.z);
 assert.ok(mountMassifSled(s,h).ok);const c=readMassifSession(saveMassifSession(s))!;
 // Physics-only controlled counterpart: remove equipment from an otherwise identical
 // state, keep any reserved iron canonically free. No gameplay grant or new recipe.
 if(c.anchor?.method==='fer')c.core.ferrage!.kits++;
 delete c.anchor;
 const control=descendMassif(c,'east'),oldDescend=descendMassif(s,'east'); // ordinary brake, anchor never pressed
 assert.deepEqual({distance:oldDescend.distance,seconds:oldDescend.seconds,drop:oldDescend.drop},{distance:control.distance,seconds:control.seconds,drop:control.drop});
 assert.deepEqual(presentationMassif(s)!.player,presentationMassif(c)!.player);assert.equal(s.core.world.player.temp,c.core.world.player.temp);assert.equal(s.core.world.player.hp,c.core.world.player.hp);
 const out=returnMassif(s),next=readMassifSession(out)!;assert.equal(next.anchor?.method,s.anchor?.method);
 const d=dentIsland(next.core.world.seed);assert.ok(interactDentSession(next.core).ok);
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])row(next.core,q);
 assert.ok(massifPassageDisponible(next));assert.ok(interactMassifSession(next).ok);
 rowMassif(next,massifBaseSite(next).dock.berth);assert.ok(interactMassifSession(next).ok);
 const second=reachAndBrake(next,true);assert.equal(next.anchor?.method,s.anchor?.method);
 return {out,next,second,oldDescend};
}
export function anchorJourney(seed:number,method:AnchorMethod){
 const a=arriveAnchored(seed,method),r=reachAndBrake(a.s),compare=gentlerComparator(r.at,r.after.player as P),ret=returnAndRevisitAnchor(a.s);
 return {a,r,compare,ret};
}
