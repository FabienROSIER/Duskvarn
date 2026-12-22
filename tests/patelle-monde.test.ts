import assert from 'node:assert/strict';
import test from 'node:test';
import {act,attack,footInteraction,islandToWorld,newWorld,patelleWatchDanger,place,restore,serialize,step,warmth,type P,type State} from '../src/world.ts';
import {createPatelleSite} from '../src/patelle.ts';

function shore(seed=233){
  const s=newWorld(seed);
  s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;s.t=1040;
  s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};s.shoalReserveSeen=true;
  const site=createPatelleSite(seed),origin=islandToWorld(seed,'shoal',site.origin),relic=islandToWorld(seed,'shoal',site.relic);
  return {s,site,origin,relic};
}
const offset=(p:P,a:number,d:number)=>({x:p.x+d*Math.sin(a),z:p.z+d*Math.cos(a)});
const wait=(s:State,seconds:number)=>{for(let i=0;i<Math.round(60*seconds);i++)step(s,1/60,{x:0,z:0});};
function action(s:State){const r=act(s);return r==='voile'?null:r;}

test('au Goulet, une Patelle qui reste au sol ne frappe qu’après annonce et une fois par souffle',()=>{
  const {s,site,origin}=shore();
  Object.assign(s.player,offset(origin,site.guardHeading,2.4));
  wait(s,1);assert.equal(s.player.hp,100);
  assert.match(s.condition,/Patelle.*se redresse/i);
  wait(s,.25);assert.equal(s.player.hp,86);
  wait(s,.75);assert.equal(s.player.hp,86);
  assert.match(s.condition,/souffle.*Patelle/i);
});

test('la Patelle ne suit pas le joueur hors secteur et ne touche pas à travers une palissade',()=>{
  const {s,site,origin}=shore(),heading=site.guardHeading;
  Object.assign(s.player,offset(origin,heading,2.4));wait(s,.4);
  Object.assign(s.player,offset(origin,heading+Math.PI/2,2.4));wait(s,1);
  assert.equal(s.player.hp,100);
  wait(s,2);
  Object.assign(s.player,offset(origin,heading,2.55));wait(s,.4);
  s.buildings.push({id:'pose-1',kind:'mur',a:-heading,...offset(origin,heading,1.3)});
  wait(s,1);assert.equal(s.player.hp,100);
});

test('lire le vestige sans tuer est possible et résiste à la reprise sans créer de matériel',()=>{
  const {s,relic}=shore();
  Object.assign(s.player,relic);
  assert.equal(footInteraction(s).label,'Étudier');
  assert.match(action(s)?.why??'',/vent/i);
  assert.equal(s.shoalWindKnown,true);
  assert.equal(footInteraction(s).kind,'none');
  const next=restore(serialize(s)); assert.ok(next);
  assert.equal(next.shoalWindKnown,true);
  assert.deepEqual(next.bag,s.bag);
  assert.equal(action(next)?.ok,false);
});

test('la Patelle peut être vaincue sans butin gratuit, reste vaincue après reprise',()=>{
  const {s,origin,site}=shore(77);
  Object.assign(s.player,offset(origin,site.guardHeading+Math.PI/2,2.2));
  s.player.a=Math.atan2(origin.x-s.player.x,origin.z-s.player.z);
  for(let i=0;i<3;i++){assert.equal(attack(s).ok,true);wait(s,.7);}
  assert.equal(s.patelle?.phase,'vaincue');
  assert.equal(restore(serialize(s))?.patelle?.phase,'vaincue');
  assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});
});

test('un carnet repris durant le redressement n’inflige pas un choc sans avertir à nouveau',()=>{
  const {s,origin,site}=shore(317);
  Object.assign(s.player,offset(origin,site.guardHeading,2.4));
  wait(s,1.05);assert.equal(s.patelle?.phase,'redressement');
  const next=restore(serialize(s))!;assert.ok(next);
  wait(next,.4);assert.equal(next.player.hp,100);
  assert.match(next.condition,/Patelle.*se redresse/i);
  wait(next,.85);assert.equal(next.player.hp,86);
});

test('le brise-vent ralentit le froid seul, sans réchauffer, abriter ni allumer le foyer',()=>{
  const {s}=shore(42);
  s.t=1550;s.shoalWindKnown=true;
  const p={x:s.shoal.plateau.x+10,z:s.shoal.plateau.z};
  Object.assign(s.player,p,{temp:65});
  const exposed=structuredClone(s),protectedCamp=structuredClone(s);
  for(const item of [exposed,protectedCamp])item.buildings.push({id:'pose-1',kind:'feu',...p,a:0});
  protectedCamp.buildings.push({id:'pose-2',kind:'mur',x:p.x,z:p.z-1.6,a:0});
  assert.deepEqual(warmth(protectedCamp),{covered:false,fire:false});
  wait(exposed,5);wait(protectedCamp,5);
  assert.ok(protectedCamp.player.temp-exposed.player.temp>=5);
  assert.ok(protectedCamp.player.temp<65);
});

test('les parages sans ligne de tir ne bloquent pas la veille',()=>{
  const {s,site,origin}=shore(),heading=site.guardHeading;
  Object.assign(s.player,offset(origin,heading+Math.PI,4));
  assert.equal(patelleWatchDanger(s),false);
  Object.assign(s.player,offset(origin,heading,2.4));
  assert.equal(patelleWatchDanger(s),true);
  s.buildings.push({id:'pose-1',kind:'mur',a:-heading,...offset(origin,heading,1.3)});
  assert.equal(patelleWatchDanger(s),false);
});

test('la coquille bloque la marche sans effacer un ancien carnet posé à l’intérieur',()=>{
  const {s,site,origin}=shore();
  Object.assign(s.player,offset(origin,site.guardHeading,2));
  const d=offset({x:0,z:0},site.guardHeading+Math.PI,1);
  for(let i=0;i<60;i++)step(s,1/60,d);
  assert.ok(Math.hypot(s.player.x-origin.x,s.player.z-origin.z)>.94);
  Object.assign(s.player,origin);
  const old=restore(serialize(s));assert.ok(old);
  for(let i=0;i<40;i++)step(old,1/60,d);
  assert.ok(Math.hypot(old.player.x-origin.x,old.player.z-origin.z)>1.3);
});

test('la reprise rejette une lecture ou une vie modifiée hors des limites',()=>{
  const {s,relic}=shore();
  Object.assign(s.player,relic);
  const raw=JSON.parse(serialize(s));
  for(const part of [{patelleHp:55},{patelleHp:-1},{patelleHp:1.2},{briseVent:'oui'},{shoalVisited:false,briseVent:true}]){
    assert.equal(restore(JSON.stringify({...raw,voyage:{...raw.voyage,...part}})),null);
  }
  assert.ok(restore(JSON.stringify(raw)));
});

test('un vrai mur coupe le vent avant toute lecture, seulement du côté protégé',()=>{
  const results=[
    [42,135.25,-2.6080699015874416],
    [233,135,5.774238306097686],
    [317,135,1.7039953651838005],
  ];
  for(const [seed,x,z] of results){
    const sample=(read:boolean, angle:number|null,back:boolean=false)=>{
      const {s}=shore(seed);
      s.t=1560;Object.assign(s.player,{x,z:back?z-3.90:z,a:Math.PI,temp:18,hp:80});
      s.bag.bois=3;s.bag.fibre=1;
      if(read)s.shoalWindKnown=true;
      if(angle!==null){
        const result=place(s,'mur',{x,z:z-1.95},angle);
        assert.equal(result.ok,true,seed+': '+result.why);
        assert.equal(s.bag.bois+s.bag.fibre,0);
      }
      const raw=serialize(s),again=restore(raw);assert.ok(again);
      assert.deepEqual(JSON.parse(serialize(again)),JSON.parse(raw));
      assert.equal(again.shoalWindKnown,read?true:undefined);
      assert.deepEqual(warmth(again),{covered:false,fire:false});
      wait(again,4);
      return again.player;
    };
    const without=sample(false,null),right=sample(true,0),unread=sample(false,0),wrong=sample(false,Math.PI/2);
    assert.ok(right.temp>without.temp+7);
    assert.ok(Math.abs(unread.temp-right.temp)<1e-8,seed+' : l’ouvrage physique ne dépend pas du savoir');
    assert.equal(unread.hp,80);assert.ok(wrong.hp<80);
    assert.equal(wrong.temp,without.temp);
    const exposedBack=sample(false,null,true),windward=sample(false,0,true);
    assert.equal(windward.temp,exposedBack.temp);
  }
});

test('la défaite de la Patelle est explicite et sa coquille reste reconnaissable après reprise',()=>{
  for(const heading of [Math.PI/2,-Math.PI/2]){
    const {s,origin,site}=shore(77);
    Object.assign(s.player,offset(origin,site.guardHeading+heading,2.2));
    s.player.a=Math.atan2(origin.x-s.player.x,origin.z-s.player.z);
    for(let i=0;i<2;i++){assert.equal(attack(s).ok,true);wait(s,.7);}
    assert.deepEqual(attack(s),{ok:true,why:'La Patelle est vaincue.'});
    const next=restore(serialize(s))!;
    const before=next.player.stamina;
    assert.deepEqual(attack(next),{ok:false,why:'La Patelle est déjà vaincue.'});
    assert.equal(next.player.stamina,before);
  }
});
