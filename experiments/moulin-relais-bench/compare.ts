import assert from 'node:assert/strict';
import {premierAccostage} from '../../tests/defile-fixture.ts';
import {stock,place,canPlace,dist,manage,assemble,choosePassage,boatPose,voyageStatus,atSea,production,constructionGround,type State,type P} from '../../src/world.ts';
import {clochesSession,interactClochesSession} from '../../src/cloches-session.ts';
import {moulinSession,moulinLinkClear,moulinExposure,installMoulin,setMoulinEnabled,chargeMoulin,moulinView,stepMoulinSession,takeMoulinPlanks,assembleFromMoulin,saveMoulinSession,readMoulinSession,type MoulinSession} from '../../src/lab-moulin-relais.ts';
const ok=(r:{ok:boolean;why:string})=>assert.ok(r.ok,r.why);
const idle={steer:0,throttle:0};
function grid(p:P){const out:P[]=[];for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)out.push({x:p.x+dx,z:p.z+dz});return out;}
const inventory=(s:State)=>({...s.bag,planche:stock(s).planche,corde:stock(s).corde});
function delta(a:ReturnType<typeof inventory>,b:ReturnType<typeof inventory>){return Object.fromEntries(Object.keys(a).map(k=>[k,a[k as keyof typeof a]-b[k as keyof typeof b]]));}
function run(seed:number,n:number,auto:boolean){
 let lab=moulinSession(clochesSession(premierAccostage(seed)));let s=lab.cloches.world;
 // Same explicit prequalification, not a purported harvested inventory.
 s.bag={bois:120,pierre:100,fibre:80,baies:0};s.axe=true;s.atelier={...stock(s),planche:30,corde:30,cape:true,pic:false};
 const initial=inventory(s),origin={...s.player},points=grid(origin),saws:string[]=[];
 let setup=0;
 const build=(kind:Parameters<typeof place>[1],p:P,a=0)=>{ok(place(s,kind,p,a));setup++;return s.buildings.at(-1)!;};
 const saw=build('scierie',{x:origin.x-.1,z:origin.z-.9});saws.push(saw.id);
 const box=auto?build('casier',points.find(q=>dist(q,saw)<=3.5&&moulinLinkClear(s,saw,q)&&canPlace(s,'casier',q,0).ok)!):undefined;
 const bench=build('etabli',{x:origin.x,z:origin.z-3.3});if(box)assert.ok(moulinLinkClear(s,saw,box));
 for(let i=1;i<n;i++){let p=points.find(q=>canPlace(s,'scierie',q,0).ok);if(!p)throw Error('pas de scierie '+n+' seed '+seed);saws.push(build('scierie',p).id);}
 for(const id of saws){ok(manage(s,id,'improve'));setup++;}
 if(auto){ok(installMoulin(lab,saw.id,box!.id));ok(setMoulinEnabled(lab,true));setup+=2;}
 const capital=delta(initial,inventory(s));
 const geometry=[saw,...(box?[box]:[]),bench].map(b=>({kind:b.kind,x:b.x,z:b.z,a:b.a,y:constructionGround(s,b.x,b.z)}));
 const exposure=moulinExposure(s,saw);
 const cycles=[];let homeFire:P|undefined;
 function tick(sec:number){for(let left=sec;left>1e-8;left-=.25)stepMoulinSession(lab,Math.min(.25,left),idle);}
 function voyage(target:'home'|'shoal'){
  ok(choosePassage(s,'chenal'));ok(interactClochesSession(lab.cloches));assert.equal(atSea(s),true);
  const started=s.t;let saveProof=false,maxStep=0;
  for(let i=0;i<6000;i++){
   const v=voyageStatus(s),b=boatPose(s);
   if(v.action==='dock'){ok(interactClochesSession(lab.cloches));assert.equal(s.region,target);return {seconds:s.t-started,maxStep,saveProof};}
   const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);
   stepMoulinSession(lab,1/60,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
   maxStep=Math.max(maxStep,dist(b,boatPose(s)));assert.ok(maxStep<.19);
   if(i===175){const raw=saveMoulinSession(lab),next=readMoulinSession(raw);assert.ok(next);assert.equal(saveMoulinSession(next),raw);lab=next;s=lab.cloches.world;saveProof=true;}
  }assert.fail('Cale inaccessible '+target);
 }
 for(let cycle=0;cycle<2;cycle++){
  const started=s.t,before=inventory(s),initialHealth=s.player.hp;let acts=0,wait=0,launched=0,alive=0,done=0;
  function launch(){for(const id of saws){if(launched>=4)break;const b=s.buildings.find(o=>o.id===id)!;if(!b.batch){ok(manage(s,id,'sciage'));launched++;acts++;alive++;}}}
  if(auto){ok(chargeMoulin(lab,12));acts++;}else launch();
  const out=voyage('home');
  const awayLedger=moulinView(lab);if(auto){assert.ok(awayLedger!.dose>0);const snapshot=saveMoulinSession(lab);assert.equal(chargeMoulin(lab,1).ok,false);assert.equal(takeMoulinPlanks(lab,1).ok,false);assert.equal(assembleFromMoulin(lab,'pic').ok,false);assert.equal(saveMoulinSession(lab),snapshot);}
  // Same real paid installation on another shore during each production cycle.
  const goal=cycle===0?'feu':'toit';
  const p=cycle===0?grid(s.player).find(q=>canPlace(s,goal,q,0).ok):homeFire&&canPlace(s,goal,homeFire,0).ok?homeFire:grid(s.player).find(q=>canPlace(s,goal,q,0).ok);
  assert.ok(p);ok(place(s,goal,p,0));if(cycle===0)homeFire=p;
  const back=voyage('shoal');const returnLedger=moulinView(lab);if(auto){assert.ok(returnLedger!.rack>=3);assert.ok(returnLedger!.dose>0);}
  if(auto){
   while(moulinView(lab)!.rack<12&&wait<200){tick(.25);wait+=.25;}
   assert.equal(moulinView(lab)!.rack,12);assert.equal(moulinView(lab)!.completed,(cycle+1)*4);assert.equal(moulinView(lab)!.debited,(cycle+1)*12);
  }else{
   while(done<4&&wait<200){
    for(const id of saws){const b=s.buildings.find(o=>o.id===id)!;const batch=production(b,s.t);if(batch&&batch.remaining<=0){ok(manage(s,id,'collect'));acts++;done++;alive--;}}
    launch();
    if(done<4){assert.ok(alive);tick(.25);wait+=.25;}
   }assert.equal(done,4);
  }
  const recipe=cycle===0?'bench2':'pic',cost=cycle===0?4:1;
  if(auto){ok(assembleFromMoulin(lab,recipe));ok(takeMoulinPlanks(lab,12-cost));acts+=2;assert.equal(moulinView(lab)!.rack,0);}else{ok(assemble(s,recipe));acts++;}
  assert.equal(stock(s).planche,before.planche+12-cost);assert.equal(before.bois-s.bag.bois,12+(cycle===0?3:4));assert.ok(s.player.hp>0);
  cycles.push({cycle:cycle+1,goal,recipe,out,back,awayLedger,returnLedger,wait,activeProductionAndUse:acts,gameSeconds:s.t-started,health:[initialHealth,s.player.hp],temp:s.player.temp,inventoryNet:delta(before,inventory(s)),ledger:moulinView(lab)});
 }
 return {seed,mode:auto?'auto-II':'manual-'+n+'xII',setup,capital,geometry,exposure,cycles,final:inventory(s)};
}
for(const seed of [42,233])for(const [n,auto] of [[1,false],[1,true],[2,false],[4,false]] as const)console.log(JSON.stringify(run(seed,n,auto)));
