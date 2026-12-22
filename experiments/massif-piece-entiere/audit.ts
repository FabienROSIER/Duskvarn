/** Pré-audit reproductible : ne modifie pas les moteurs, aucune nouvelle action jouable. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dentIsland} from '../../src/dent-terrain.ts';
import {type Dock,type NavPoint,type NavigationMap,type NavigationPorts,type NavigationState,stepNavigation,tryDock,launch,navigationPose} from '../../src/navigation.ts';
import {seaWeather,stepOffshoreClock,stepSeaThermalVitals,applyLandThermalVitals,dist,stock,assemble} from '../../src/world.ts';
import {arriveMassif,paidSled,walkMassif,returnMassif,climbMassif,descendMassif} from '../../tests/massif-recovery-fixture.ts';
import {walkDent} from '../../tests/dent-recovery-fixture.ts';
import {presentationDent} from '../../src/dent.ts';
import {presentationMassif,massifLeg,readMassifSession,saveMassifSession,interactMassifSession,stepMassifSession,type MassifSession} from '../../src/massif.ts';
const idle={steer:0,throttle:0};
const add=(p:NavPoint,h:NavPoint,d:number)=>({x:p.x+d*h.x,z:p.z+d*h.z});
const rad=(deg:number)=>deg*Math.PI/180;
const panel={length:1.18,width:.64,thickness:.08,legMax:.35,legMin:.04,footAlong:.5,footAcross:.26};
const boat=readFileSync(new URL('../../src/assets/canot.glb',import.meta.url));
const jsonSize=boat.readUInt32LE(12),j=JSON.parse(boat.toString('utf8',20,20+jsonSize)),bin=28+jsonSize;
const a=j.accessors[j.meshes.find((m:any)=>m.name==='hull').primitives[0].attributes.POSITION],bv=j.bufferViews[a.bufferView];
const hull=Array.from({length:a.count},(_,i)=>{const p=bin+(bv.byteOffset??0)+(a.byteOffset??0)+i*(bv.byteStride??12);return [boat.readFloatLE(p),boat.readFloatLE(p+4),boat.readFloatLE(p+8)] as const;});
const minZ=Math.min(...hull.map(p=>p[2])),maxZ=Math.max(...hull.map(p=>p[2])),maxX=Math.max(...hull.map(p=>Math.abs(p[0])));
function sample(seed:number){
 const site=dentIsland(seed),out=[],tilted=[],diagnostics={total:0,feet:0,legs:0,level:0,connect:0,afloat:0,feetLegs:0,stable:0,stableAfloat:0};const misses=[];
 for(let deg=-105;deg<=-5;deg+=2.5){
  const t=rad(deg),shore=site.at(site.rx*Math.cos(t),site.rz*Math.sin(t)),nx=Math.cos(t)/site.rx,nz=Math.sin(t)/site.rz,L=Math.hypot(nx,nz),normal={x:nx/L,z:nz/L},side={x:normal.z,z:-normal.x};
  for(let inset=.25;inset<=2.1;inset+=.05){
   const center=add(shore,normal,-inset),feet=[-.5,.5].flatMap(l=>[-.26,.26].map(c=>add(add(center,normal,l),side,c))),hs=feet.map(site.height);
   const max=Math.max(...hs),min=Math.min(...hs),deck=max+panel.legMin+panel.thickness;
   const inner=add(center,normal,-panel.length/2-.31),edge=add(center,normal,panel.length/2),land=add(center,normal,-.15);
   const clearance=site.height(inner),connect=site.standable(inner)&&Math.abs(deck-clearance)<=.25;
   const solid=min>=.06&&max-min+panel.legMin<=panel.legMax&&deck>=.35&&connect;
   // Berth with outward proue, entire authored hull dry-check in plan.
   const berth=add(shore,normal,-minZ+.12);
   const afloat=hull.every(([x,y,z])=>site.height(add(add(berth,normal,z),side,x))<=0);
   const stern=add(berth,normal,minZ),gap=dist(stern,edge);
   const sternTop=Math.max(...hull.filter(p=>p[2]<minZ+.12).map(p=>p[1]))+.12;
   const reachable=solid&&afloat&&gap<=.45&&Math.abs(deck-sternTop)<=.30;
   // Must be valuable beyond an unmodified native standing point: lower dock land now is not naturally standable.
   const without=site.standable(land);
   const dock:Dock={island:'home',land,berth,departHeading:Math.atan2(normal.x,normal.z),shoreArc:[shore]};
   diagnostics.total++;if(min>=.06)diagnostics.feet++;if(max-min+panel.legMin<=panel.legMax)diagnostics.legs++;if(deck>=.35)diagnostics.level++;if(connect)diagnostics.connect++;if(afloat)diagnostics.afloat++;if(min>=.06&&max-min+panel.legMin<=panel.legMax)diagnostics.feetLegs++;if(solid)diagnostics.stable++;if(solid&&afloat)diagnostics.stableAfloat++;
   if(afloat&&min>=.06&&deck>=.35&&site.standable(inner))misses.push({deg,inset,legNeed:max-min+panel.legMin,step:Math.abs(deck-clearance),gap,vertical:Math.abs(deck-sternTop),without});
   // Inclined ramp: preserve actual 1.18m length; solve all supports and both approaches.
   for(let grade=0;grade<=.80001;grade+=.025){
    const l=panel.length/(2*Math.sqrt(1+grade*grade)),fl=panel.footAlong/Math.sqrt(1+grade*grade),tFeet=[-fl,fl].flatMap(a=>[-panel.footAcross,panel.footAcross].map(c=>({a,p:add(add(center,normal,a),side,c)}))),fHeights=tFeet.map(p=>site.height(p.p));
    if(fHeights.some(h=>h<.06)||!afloat)continue;
    const innerRamp=add(center,normal,-l-.31),edgeRamp=add(center,normal,l),gapRamp=dist(stern,edgeRamp);
    if(!site.standable(innerRamp)||gapRamp>.45)continue;
    const hc=site.height(innerRamp);
    let lo=Math.max(...tFeet.map((p,i)=>fHeights[i]+panel.legMin+panel.thickness+grade*p.a),.35+grade*l,sternTop-.30+grade*l,hc-.25-grade*l);
    const hi=Math.min(...tFeet.map((p,i)=>fHeights[i]+panel.legMax+panel.thickness+grade*p.a),sternTop+.30+grade*l,hc+.25-grade*l);
    // No collision through terrain or floating diagonal corners between feet.
    for(let i=0;i<9;i++)for(let k=0;k<5;k++){const a=-l+i*l/4,c=-panel.width/2+k*panel.width/4;
      lo=Math.max(lo,site.height(add(add(center,normal,a),side,c))+panel.thickness+grade*a);
    }
    if(lo>hi+1e-8)continue;
    const Y=(lo+hi)/2,legs=tFeet.map((p,i)=>Y-grade*p.a-panel.thickness-fHeights[i]);
    const d:Dock={...dock,land:add(center,normal,.05),berth};
    tilted.push({deg,inset,grade,innerY:Y+grade*l,outerY:Y-grade*l,legs,gap:gapRamp,sternTop,without:site.standable(d.land),inner:innerRamp,edge:edgeRamp,shore,center,normal,dock:d});
   }
   if(solid&&afloat)out.push({deg,inset,deck,legs:hs.map(h=>deck-panel.thickness-h),gap,sternTop,without,inner,edge,shore,center,normal,dock,reachable});
  }
 }
 const possible=out.filter(c=>c.reachable&&!c.without).sort((a,b)=>dist(a.dock.berth,{x:site.center.x+26,z:-126})-dist(b.dock.berth,{x:site.center.x+26,z:-126}));
 const all=out.filter(c=>c.reachable).sort((a,b)=>a.gap-b.gap);
 return {all,out,possible,site,diagnostics,tilted,misses:misses.sort((a,b)=>Math.max(0,a.legNeed-panel.legMax)+Math.max(0,a.step-.25)+Math.max(0,a.gap-.45)+Math.max(0,a.vertical-.3)-(Math.max(0,b.legNeed-panel.legMax)+Math.max(0,b.step-.25)+Math.max(0,b.gap-.45)+Math.max(0,b.vertical-.3))).slice(0,6)};
}
type Measure={seconds:number;distance:number;temp:number;hp:number;arrived:boolean;pose:NavPoint;minTemp:number;docked?:NavigationState};
function steerNav(s:MassifSession,map:NavigationMap,ports:NavigationPorts,start:NavigationState,points:NavPoint[]):Measure{
 let nav=start,time=0,distTotal=0,minTemp=s.core.world.player.temp;
 for(const q of points){let arrived=false;for(let i=0;i<18000;i++){
  const p=navigationPose(map,nav),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);
  if(L<.87&&Math.abs(p.speed)<.35){arrived=true;break;}
  if(nav.mode!=='sailing')break;
  const a=Math.atan2(dx,dz)-p.heading,d=Math.atan2(Math.sin(a),Math.cos(a));stepOffshoreClock(s.core.world,1/60);
  nav=stepNavigation(map,ports,nav,1/60,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&L>.74?Math.min(.75,L*.48):0},seaWeather(s.core.world.t),map.side);
  const p2=navigationPose(map,nav);stepSeaThermalVitals(s.core.world,1/60,map,p2);distTotal+=dist(p,p2);time+=1/60;minTemp=Math.min(minTemp,s.core.world.player.temp);
 }
 if(!arrived)return {seconds:time,distance:distTotal,temp:s.core.world.player.temp,hp:s.core.world.player.hp,arrived:false,pose:navigationPose(map,nav),minTemp};}
 const d=tryDock(map,ports,nav);
 return {seconds:time,distance:distTotal,temp:s.core.world.player.temp,hp:s.core.world.player.hp,arrived:d.ok,pose:navigationPose(map,nav),minTemp,...(d.ok?{docked:d.state}:{})};
}
for(const seed of [42,317]){
 const {all,out,possible,diagnostics,misses,tilted}=sample(seed);
 assert.equal(out.length,0);assert.ok(tilted.length>0);
 console.log(JSON.stringify({seed,panel,hull:{minZ,maxZ,maxX},diagnostics,misses,tiltedCount:tilted.length,tiltedExamples:tilted.slice(0,2),solidAndAfloat:out.length,possible:possible.length,reachable:all.length,best:all.slice(0,2),novel:possible.slice(0,2)}));
}

/** Préflight contre-factuel, jamais introduit dans l'APP : une cale nature peut-elle obtenir le même service sans panneau ? */
for(const seed of [42,317]){
 const sampled=sample(seed),d=sampled.site;
 const gate={x:d.center.x+26,z:-126};
 const best=sampled.tilted.filter(c=>!c.without&&c.grade<=.70).sort((a,b)=>
   dist(a.dock.berth,gate)+dist(a.inner,d.shelter.approach)-dist(b.dock.berth,gate)-dist(b.inner,d.shelter.approach))[0];
 if(!best){console.log(JSON.stringify({seed,counterfactual:'aucune rampe inclinée'}));continue;}
 assert.equal(d.standable(best.dock.land),false);assert.equal(d.standable(best.inner),true);
 // Le moteur marin historique n'impose pas de passerelle physique entre terre et berth.
 // Si l'appui sec naturel fonctionne déjà, le panneau ne crée aucune capacité native.
 const natural:Dock={...best.dock,land:best.inner};
 const {s}=arriveMassif(seed,true,true);
 const initial=saveMassifSession(s);
 const base=massifLeg(s.core.world,s.massif!.profile);
 function realLaunch(raw:string){
  const c=readMassifSession(raw)!;const view=presentationMassif(c)!,abri=view.site.shelters[2];
  walkMassif(c,abri.approach);walkMassif(c,abri.center);
  while(c.core.world.player.temp<99.99)stepMassifSession(c,.25,idle);
  walkMassif(c,abri.approach);walkMassif(c,view.site.dock.land);
  assert.ok(interactMassifSession(c).ok);const nav=c.massif!.trip!.nav;assert.equal(nav.mode,'sailing');
  return c;
 }
 const source=realLaunch(initial),nav=source.massif!.trip!.nav,launchRaw=saveMassifSession(source);
 const altMap:NavigationMap={...base.chart,docks:{...base.chart.docks,home:natural}};
 assert.ok(base.ports.canDock(natural));
 const northS=readMassifSession(launchRaw)!;
 const north=steerNav(northS,altMap,base.ports,nav,[natural.berth]);
 assert.ok(north.arrived&&north.docked);
 // East/west approaches without artificial detour. The faster successful path is used.
 const southPath=(sign:number)=>[{x:d.center.x+sign*(d.rx+4),z:d.center.z-9},{x:d.center.x+sign*(d.rx+4),z:d.dock.berth.z},d.dock.berth];
 const souths=[1,-1].map(sign=>steerNav(readMassifSession(launchRaw)!,base.chart,base.ports,nav,southPath(sign)));
 const south=souths.filter(v=>v.arrived).sort((a,b)=>a.seconds-b.seconds)[0];
 // Validate the natural dock can launch with its own genuinely standable land approach too.
 const ready=launch(altMap,base.ports,north.docked,natural.land);
 assert.ok(ready.ok);
 const back=steerNav(northS,altMap,base.ports,ready.state,[base.site.dock.berth]);assert.ok(back.arrived);
 // Native walk from known old dock refuge via actual steps, not invented new need.
 const older=readMassifSession(initial)!,oldRaw=returnMassif(older);
 const oldTime=older.core.world.t;
 for(const p of d.west.slice(1))walkDent(older.core,p);
 const oldRefuge={seconds:older.core.world.t-oldTime,temp:older.core.world.player.temp,hp:older.core.world.player.hp,covered:presentationDent(older.core)!.exposure.covered};
 // Replay independent of return trip; no arbitrary stock or heat assignments. Use native step-sized ground and thermal functions
 // from the exact position of the validated alternate docking, without pretending to have a usable alternate-save schema.
 const northWalker=readMassifSession(launchRaw)!;
 const replay=steerNav(northWalker,altMap,base.ports,nav,[natural.berth]);assert.deepEqual(replay,north);
 const wind=source.massif!.trip!.wind;
 function walkFootAudit(c:MassifSession,first:NavPoint,targets:NavPoint[]){
  let p=first,footTime=0,footDistance=0;
  for(const target of targets){
   for(let i=0;i<8000;i++){
    const L=dist(p,target);if(L<.11)break;
    const dt=1/60,len=Math.min(L,4.7*dt),q={x:p.x+(target.x-p.x)*len/L,z:p.z+(target.z-p.z)*len/L};
    assert.ok(d.walkable(p,q),'approche piétonne bloquée '+JSON.stringify({seed,p,q,target}));
    p=q;footDistance+=len;footTime+=dt;stepOffshoreClock(c.core.world,dt);
    applyLandThermalVitals(c.core.world,dt,{...d.exposure(p,wind),away:true,fire:false,deck:false});
   }
   assert.ok(dist(p,target)<.11);
  }
  const r={seconds:footTime,distance:footDistance,temp:c.core.world.player.temp,hp:c.core.world.player.hp,covered:d.exposure(p,wind).covered};assert.ok(r.covered);return r;
 }
 const northRefuge=walkFootAudit(northWalker,natural.land,[d.at(8,-11),d.at(7,-3),d.shelter.approach,d.shelter.center]);
 const southWalker=readMassifSession(launchRaw)!;const fastestSign=south===souths[0]?1:-1;
 assert.deepEqual(steerNav(southWalker,base.chart,base.ports,nav,southPath(fastestSign)),south);
 const matchedOldRefuge=walkFootAudit(southWalker,d.dock.land,[...d.west.slice(1)]);
 // Vrai effort nécessaire depuis le premier quai jusqu'au sommet, puis vraie descente, aucun objet ni coût attribué.
 const ridge=readMassifSession(initial)!,ridgeStart=ridge.core.world.t;
 climbMassif(ridge,seed===42?'west':'east');const toSummit=ridge.core.world.t-ridgeStart;
 const sled=descendMassif(ridge,seed===42?'west':'east');const downhill=ridge.core.world.t-ridgeStart-toSummit;
 // La préparation classique peut utiliser les constituants natifs du même prix conservateur que le traîneau.
 // Aucun panneau n'est créé : débit réel de 2 planches et 1 corde fabriquées, non d'une recette imaginaire.
 const prep=paidSled(seed,true,true),w=prep.core.world,before={bag:{...w.bag},stock:{...stock(w)},t:w.t};
 assert.ok(assemble(w,'planche').ok);assert.ok(assemble(w,'planche').ok);assert.ok(assemble(w,'corde').ok);
 assert.equal(w.bag.bois,before.bag.bois-4);assert.equal(w.bag.fibre,before.bag.fibre-2);
 const components={actions:3,elapsed:w.t-before.t,before,after:{bag:{...w.bag},stock:{...stock(w)}}};
 assert.ok(south?.arrived&&north.seconds<south.seconds);

 console.log(JSON.stringify({seed,boardHypothesis:{deg:best.deg,grade:best.grade,inset:best.inset,land:best.dock.land,inner:best.inner,berth:best.dock.berth,legs:best.legs,outerY:best.outerY,innerY:best.innerY,gap:best.gap,landNative:false,innerNative:true},noBoardApproach:north,oldApproach:south,allSouth:souths,noBoardLaunch:ready.ok,noBoardReturn:back,northRefuge,oldRefuge,matchedOldRefuge,actualOldSave:oldRaw.length,initialStock:{...s.core.world.bag},summit:{toSummit,downhill,total:toSummit+downhill,glide:sled.distance,drop:sled.drop},components}));
}
