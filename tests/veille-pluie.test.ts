import assert from 'node:assert/strict';
import test from 'node:test';
import { WATCH_MULTIPLIER, watchAvailability, watchSnapshot, watchStop } from '../src/veille.ts';
import { costs, isWet, newWorld, place, serialize, step, warmth, type State } from '../src/world.ts';

const dt=1/60,idle={x:0,z:0};
function camp(t:number,region:'home'|'shoal',equipped:'nu'|'feu'|'toit'|'complet'='complet'){
  const s=newWorld(42);
  Object.assign(s,{t,region,axe:true,dawn:true,enemySeen:true,shoalVisited:region==='shoal',nav:{version:1,dock:region,mode:'moored'}});
  s.visits.ruins=true;
  Object.assign(s.player,region==='shoal'?s.shoal.plateau:s.shelter,{temp:24});
  for(const kind of ['feu','toit'] as const)if(equipped==='complet'||equipped===kind){
    for(const k of ['bois','pierre','fibre','baies'] as const)s.bag[k]+=costs[kind][k];
    assert.ok(place(s,kind,s.player,0).ok);
  }
  return s;
}
function frame(s:State,mode:'pluie'|'veille'){
  for(let i=0;i<WATCH_MULTIPLIER;i++){
    const before=watchSnapshot(s);step(s,dt,idle);
    const reason=watchStop(s,before,{mode});if(reason)return reason;
  }
  return null;
}

test('la pluie permet une halte au Goulet et ne change pas la veille au Rivage avant de l’avoir visité',()=>{
  assert.match(watchAvailability(camp(1755,'shoal')).why,/fin de la pluie/i);
  for(const [t,island] of [[1755,'home'],[1774,'shoal'],[1774,'home']] as const){
    const result=watchAvailability(camp(t,island));
    assert.ok(result.ok);assert.match(result.why,/Veiller près du feu/);
    assert.equal(result.mode,'veille');
  }
  assert.equal(watchAvailability(camp(1100,'shoal')).ok,false);
});

test('le versant sous le vent n’est jamais un toit gratuit ou un foyer qui brûle sous l’averse',()=>{
  for(const kit of ['nu','feu','toit'] as const){
    const s=camp(1755,'shoal',kit);
    assert.equal(isWet(s.t),true);
    assert.deepEqual(warmth(s),{covered:kit==='toit',fire:false});
    const available=watchAvailability(s);assert.equal(available.ok,false);
    if(!available.ok)assert.equal(available.code,kit==='toit'?'foyer':'couverture');
    assert.equal(watchStop(s,undefined,{mode:'pluie'})?.code,kit==='toit'?'foyer':'couverture');
  }
});

test('le premier pas sec sauve du temps sans pas accélérés en plus ni fin du vent annoncée',()=>{
  const s=camp(1755,'shoal');const available=watchAvailability(s);
  assert.ok(available.ok);
  let cause=null;
  while(s.t<1773+4*dt&&!cause)cause=frame(s,'pluie');
  assert.equal(cause?.code,'pluie-fin');assert.equal(cause?.why,'La pluie s’arrête.');
  assert.equal(available.mode,'pluie');
  assert.ok(s.t>=1773&&s.t<1773+dt,`pas arrêté à la sortie de pluie : ${s.t}`);
  assert.equal(s.player.hp,100);assert.equal(warmth(s).covered,true);
  assert.match(watchAvailability(s).why,/Veiller près du feu/);
});

test('une veille ordinaire ne change pas à la sortie de pluie et s’arrête bien à l’aube',()=>{
  for(const region of ['home','shoal'] as const){
    const s=camp(1772.999,region);
    assert.equal(frame(s,'veille'),null);assert.ok(!isWet(s.t));
    s.t=1799.999;
    assert.equal(frame(s,'veille')?.code,'aube');assert.ok(s.t>=1800&&s.t<1800+dt);
  }
});

test('la pluie ne prend pas le pas sur mouvement, attaque, pause, masquage ni perte de toit ou de feu',()=>{
  const s=camp(1772.995,'shoal');const before=watchSnapshot(s);step(s,dt,idle);
  for(const [command,code] of [[{move:true},'mouvement'],[{attack:true},'attaque'],[{paused:true},'pause'],[{hidden:true},'masque']] as const){
    const raw=serialize(s);
    assert.equal(watchStop(s,before,{mode:'pluie',...command})?.code,code);
    assert.equal(serialize(s),raw);
  }
  const original=s.buildings;
  for(const [lost,code] of [['toit','couverture'],['feu','foyer']] as const){
    s.buildings=original.filter(b=>b.kind!==lost);
    assert.equal(watchStop(s,before,{mode:'pluie'})?.code,code);
  }
  s.buildings=original;
  s.cargo='livre';
  assert.equal(watchStop(s,{...before,cargo:'enRoute'},{mode:'pluie'})?.code,'caisse');
});

test('après découverte du Goulet, une halte au Rivage ouvre une fenêtre de départ sans écraser la veille ordinaire',()=>{
  const s=camp(1772.995,'home');s.shoalVisited=true;
  const before=watchAvailability(s);assert.ok(before.ok);assert.equal(before.mode,'pluie');
  assert.equal(frame(s,'pluie')?.code,'pluie-fin');
  assert.ok(s.t>=1773&&s.t<1773+dt);
  const after=watchAvailability(s);assert.ok(after.ok);assert.equal(after.mode,'veille');
});
