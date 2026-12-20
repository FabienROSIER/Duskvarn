
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shoalHeight,shoalLandmarks} from '../src/shoal.ts';
import {dist,newWorld,step} from '../src/world.ts';
import type {PatelleSite,PatelleState,PatelleTarget} from '../src/patelle.ts';

import * as patelle from '../src/patelle.ts';
const point=(x:number,z:number)=>({x,z});
const site:PatelleSite={origin:point(0,0),guardHeading:0,relic:point(3.1,-.38)};
const front={target:point(0,3)};
const nearAt=(a:number,r:number)=>point(Math.sin(a)*r,Math.cos(a)*r);
const run=(s:PatelleState,seconds:number,frame:PatelleTarget=front,h=1/60)=>{
  const {advancePatelle}=patelle,events:NonNullable<ReturnType<typeof advancePatelle>['strike']>[]=[];
  for(let elapsed=0;elapsed<seconds-1e-10;){
    const dt=Math.min(h,seconds-elapsed),next=advancePatelle(site,s,dt,frame);
    if(next.strike)events.push(next.strike);
    s=next.state;elapsed+=dt;
  }
  return {state:s,events};
};

test('une patelle neuve est calme, à 54 PV, et chaque création est indépendante',()=>{
  const {initialPatelle}=patelle,a=initialPatelle(),b=initialPatelle();
  assert.deepEqual(a,{phase:'calme',hp:54});
  assert.deepEqual(b,a);assert.notStrictEqual(a,b);
});

test('la crête et le vestige restent déterministes et le poste regarde le plateau',()=>{
  const {createPatelleSite}=patelle;
  for(let seed=0;seed<128;seed++){
    const a=createPatelleSite(seed),l=shoalLandmarks(seed);
    assert.deepEqual(a,createPatelleSite(seed+2**32));
    assert.ok(dist(a.origin,l.ridge)<2.2,'ancre crête '+seed);
    assert.ok(shoalHeight(seed,a.origin.x,a.origin.z)>8,'crête sèche '+seed);
    assert.ok(shoalHeight(seed,a.relic.x,a.relic.z)>8,'vestige sec '+seed);
    assert.ok(dist(a.origin,a.relic)>3&&dist(a.origin,a.relic)<4);
    for(const [a0,b0] of [[l.landing,l.plateau],[l.plateau,l.reserve]]){
      const dx=b0.x-a0.x,dz=b0.z-a0.z;
      const t=Math.max(0,Math.min(1,((a.origin.x-a0.x)*dx+(a.origin.z-a0.z)*dz)/(dx*dx+dz*dz)));
      assert.ok(dist(a.origin,point(a0.x+dx*t,a0.z+dz*t))>patelle.PATELLE_TERRITORY+1,'voie de la réserve '+seed);
    }
    assert.equal(a.guardHeading,Math.atan2(l.plateau.x-a.origin.x,l.plateau.z-a.origin.z));
    const dx=a.relic.x-a.origin.x,dz=a.relic.z-a.origin.z;
    assert.ok(dx*Math.sin(a.guardHeading)+dz*Math.cos(a.guardHeading)<-1.6,'vestige en biais arrière '+seed);
  }
});

test('vrai relief : trois graines permettent de contourner le corps jusqu’au vestige',()=>{
  const {createPatelleSite}=patelle;
  for(const seed of [42,233,317]){
    const s=newWorld(seed),r=shoalLandmarks(seed).ridge,local=createPatelleSite(seed),center=s.chart.centers.shoal;
    const translate=(x:number,z:number)=>point(x+center.x,z+center.z);
    const origin=translate(local.origin.x,local.origin.z),relic=translate(local.relic.x,local.relic.z);
    const yOnRidge=(x:number)=>r.z+Math.tan(r.bearing)*(x-r.x);
    const mark=(dx:number,dz:number)=>{
      const x=local.origin.x+dx;
      return translate(x,yOnRidge(x)+dz);
    };
    s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};s.shoalVisited=true;
    Object.assign(s.player,s.chart.docks.shoal.land);
    let minimum=Infinity;
    for(const goal of [s.shoal.lee,mark(-3.1,0),mark(-2,-1.75),mark(.7,-1.75),mark(2.6,-1.2),relic]){
      let reached=false;
      for(let j=0;j<800;j++){
        minimum=Math.min(minimum,dist(s.player,origin));
        const gap=dist(s.player,goal);
        if(gap<.24){reached=true;break;}
        step(s,1/60,{x:(goal.x-s.player.x)/gap,z:(goal.z-s.player.z)/gap});
      }
      assert.equal(reached,true,'marche '+seed+' jusqu’à '+JSON.stringify(goal));
    }
    assert.ok(minimum>=1.55,'contournement 1,55 m minimum '+seed);
    assert.ok(dist(s.player,relic)<.24);
    assert.equal(s.bag.pierre,0);
    assert.equal(s.cable,undefined);
    assert.equal(s.shoal.reserve.left,4);
  }
});

test('un passage lointain, de dos ou masqué ne déclenche pas la veilleuse',()=>{
  const {initialPatelle,advancePatelle,PATELLE_TRIGGER_RANGE,PATELLE_TERRITORY}=patelle;
  assert.ok(PATELLE_TRIGGER_RANGE<PATELLE_TERRITORY);
  const a=initialPatelle();
  for(const frame of [
    {target:point(0,PATELLE_TERRITORY+.1)},
    {target:point(0,PATELLE_TRIGGER_RANGE+.1)},
    {target:point(0,-2)},
    {target:point(2,0)},
    {target:point(0,2),blocked:true},
    {target:null},
    {target:point(0,0)},
    {target:point(NaN,2)},
  ]) assert.deepEqual(advancePatelle(site,a,1/60,frame),{state:a,strike:null});
});

test('1,15 s de redressement au cap affiché, puis un seul souffle',()=>{
  const {initialPatelle,advancePatelle,PATELLE_WINDUP}=patelle,aim=.47;
  const start=advancePatelle(site,initialPatelle(),1/60,{target:nearAt(aim,3)});
  assert.equal(PATELLE_WINDUP,1.15);
  assert.equal(start.state.phase,'redressement');
  assert.equal(start.strike,null);
  assert.ok('heading' in start.state&&Math.abs(start.state.heading-aim)<1e-9);
  const tick=1/60;
  const before=run(start.state,68*tick, {target:nearAt(-.35,3)});
  assert.equal(before.state.phase,'redressement');
  assert.deepEqual(before.events,[]);
  const at=advancePatelle(site,before.state,tick,{target:nearAt(aim,3.3)});
  assert.equal(at.state.phase,'souffle');
  assert.ok(at.strike?.hit);
  assert.ok(at.strike&&Math.abs(at.strike.heading-aim)<1e-9);
  assert.deepEqual(run(at.state,.16,{target:nearAt(aim,2.4)}).events,[]);
});

test('sortir sur le flanc, hors des 3,3 m, ou derrière un vrai écran évite le souffle',()=>{
  const {initialPatelle,advancePatelle,PATELLE_WINDUP,PATELLE_STRIKE_RANGE,PATELLE_STRIKE_HALF_ANGLE}=patelle;
  assert.equal(PATELLE_STRIKE_RANGE,3.3);
  const began=advancePatelle(site,initialPatelle(),.05,front).state;
  for(const frame of [
    {target:nearAt(PATELLE_STRIKE_HALF_ANGLE+.05,2)},
    {target:nearAt(-PATELLE_STRIKE_HALF_ANGLE-.05,2)},
    {target:point(0,-1)},
    {target:point(0,PATELLE_STRIKE_RANGE+.01)},
    {target:point(0,2),blocked:true},
  ]) assert.deepEqual(run(began,PATELLE_WINDUP,frame).events,[{heading:0,hit:false}]);
});

test('la récupération dure au moins 1,55 s et n’engage pas à nouveau sur son dernier tick',()=>{
  const {initialPatelle,advancePatelle,PATELLE_WINDUP,PATELLE_RECOVERY,PATELLE_SOUFFLE}=patelle;
  assert.ok(PATELLE_RECOVERY>=1.55);
  const use=advancePatelle(site,initialPatelle(),.05,front);
  const release=run(use.state,PATELLE_WINDUP+PATELLE_SOUFFLE,front);
  assert.equal(release.state.phase,'recuperation');
  assert.deepEqual(release.events,[{heading:0,hit:true}]);
  const almost=run(release.state,PATELLE_RECOVERY-.001,front);
  assert.equal(almost.state.phase,'recuperation');
  assert.deepEqual(almost.events,[]);
  const expired=advancePatelle(site,almost.state,.08,front);
  assert.deepEqual(expired,{state:{phase:'calme',hp:54},strike:null});
  const restart=advancePatelle(site,expired.state,1/60,front);
  assert.equal(restart.state.phase,'redressement');
  assert.equal(restart.strike,null);
});

test('quitter à chaque phase annule sans frappe différée et conserve les PV',()=>{
  const {initialPatelle,advancePatelle,hurtPatelle,PATELLE_WINDUP,PATELLE_SOUFFLE}=patelle;
  const began=advancePatelle(site,hurtPatelle(initialPatelle(),23),.05,front).state;
  const souffle=run(began,PATELLE_WINDUP,front).state;
  const recovery=run(souffle,PATELLE_SOUFFLE,front).state;
  for(const state of [began,souffle,recovery]){
    const leave=advancePatelle(site,state,0,{target:null});
    assert.deepEqual(leave,{state:{phase:'calme',hp:31},strike:null});
    assert.deepEqual(run(leave.state,4,{target:null}).events,[]);
    const returned=advancePatelle(site,leave.state,1/60,front);
    assert.equal(returned.state.phase,'redressement');
    assert.equal(returned.strike,null);
    assert.equal(returned.state.hp,31);
  }
});

test('les dégâts ne réarment pas ; à zéro PV il n’y a plus de frappe ni de retour',()=>{
  const {initialPatelle,hurtPatelle,advancePatelle}=patelle,calm=initialPatelle();
  const tele=advancePatelle(site,calm,.05,front).state;
  const wounded=hurtPatelle(tele,23);
  assert.deepEqual(wounded,{...tele,hp:31});
  assert.equal(tele.hp,54);
  for(const invalid of [-1,0,Infinity,NaN])assert.strictEqual(hurtPatelle(wounded,invalid),wounded);
  const dead=hurtPatelle(wounded,90);
  assert.deepEqual(dead,{phase:'vaincue',hp:0});
  assert.strictEqual(hurtPatelle(dead,34),dead);
  assert.deepEqual(advancePatelle(site,dead,1/60,front),{state:dead,strike:null});
  assert.deepEqual(advancePatelle(site,dead,0,{target:null}),{state:dead,strike:null});
});

test('le souffle est invariant entre temps découpés, et quand le repère est translaté',()=>{
  const {advancePatelle,initialPatelle,PATELLE_WINDUP,PATELLE_SOUFFLE}=patelle;
  const full=(s0:PatelleSite,p:PatelleTarget,h:number)=>{
    let state=advancePatelle(s0,initialPatelle(),h,p).state;
    const once=[];
    const total=PATELLE_WINDUP+PATELLE_SOUFFLE+.73;
    for(let t=0;t<total-1e-10;){
      const dt=Math.min(h,total-t),f=advancePatelle(s0,state,dt,p);
      state=f.state;if(f.strike)once.push(f.strike);
      t+=dt;
    }
    return {state,once};
  };
  const expected=full(site,front,1/60),shifted={...site,origin:point(160,-4),relic:point(163.1,-4.38)};
  const together=full(shifted,{target:point(160,-1)},.23);
  assert.deepEqual(expected.once,together.once);
  assert.equal(expected.state.phase,'recuperation');
  assert.equal(together.state.phase,'recuperation');
  assert.ok('remaining' in expected.state&&'remaining' in together.state&&Math.abs(expected.state.remaining-together.state.remaining)<1e-9);
});

