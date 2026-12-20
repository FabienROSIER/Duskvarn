import assert from 'node:assert/strict';
import {test} from 'node:test';
import {attack,dist,newWorld,place,restore,serialize,step,type State} from '../src/world.ts';

const notice='La palissade arrête la charge.';
const hit='Le choc te coupe le souffle.';
const dt=1/60,idle={x:0,z:0};

function duel(mode:'couvert'|'raté'|'touche-ensuite'){
  const s=newWorld(42),wall={x:s.spawn.x,z:s.spawn.z+1.3};
  if(mode!=='raté'){
    s.bag.bois=3;s.bag.fibre=1;
    assert.ok(place(s,'mur',wall,0).ok);
  }
  const edge=mode==='touche-ensuite';
  Object.assign(s.player,{x:wall.x+(edge?1.38:mode==='raté'?3:0),z:wall.z-.49,temp:88});
  s.t=720;s.enemySeen=true;s.axe=true;
  s.enemy={x:wall.x+(edge?.90:0),z:wall.z+(edge?.66:1.55),a:Math.PI*(edge?.75:1),phase:'charge',hp:42,timer:.67,spent:false};
  return s;
}
function advance(s:State,n:number,direction=idle){
  const events:string[]=[];
  for(let i=0;i<n;i++){
    s.condition='';step(s,dt,direction);
    if(s.condition)events.push(s.condition);
  }
  return events;
}

// Positions cadrées pour les cas limites ; le parcours depuis l’alerte est rejoué séparément dans Chromium.
test('la charge réellement interceptée attend le retrait et ne confirme qu’une fois',()=>{
  const s=duel('couvert');
  assert.deepEqual(advance(s,8),[]);
  assert.ok(dist(s.player,s.enemy!)<1.23);
  assert.equal(s.enemy?.phase,'charge');assert.equal(s.player.hp,100);
  const events=advance(s,45);
  assert.deepEqual(events,[notice]);assert.equal(s.enemy?.phase,'fuite');assert.equal(s.player.hp,100);
  assert.deepEqual(advance(s,24),[]);
  assert.equal(JSON.parse(serialize(s)).enemy.wallIntercepted,undefined);
});

test('le raté libre reste silencieux ; une touche après le bout de la palissade exclut la confirmation',()=>{
  const missed=duel('raté');assert.deepEqual(advance(missed,53),[]);assert.equal(missed.player.hp,100);
  const around=duel('touche-ensuite');
  assert.deepEqual(advance(around,4),[]);
  assert.equal(around.enemy?.wallIntercepted,true);
  assert.equal(around.player.hp,100);
  assert.deepEqual(advance(around,49),[hit]);assert.equal(around.player.hp,80);assert.equal(around.enemy?.spent,true);
  assert.equal(around.enemy?.wallIntercepted,undefined);
});

test('reprendre après le vrai contact, désormais hors portée, conserve seulement la confirmation attendue',()=>{
  const s=duel('couvert');advance(s,8);advance(s,22,{x:-1,z:0});
  assert.ok(dist(s.player,s.enemy!)>1.8);assert.equal(s.enemy?.phase,'charge');
  const raw=serialize(s),recovered=restore(raw)!;
  assert.ok(recovered);assert.equal(recovered.enemy?.wallIntercepted,true);
  assert.deepEqual(advance(recovered,40),[notice]);assert.equal(recovered.player.hp,100);
  assert.deepEqual(advance(restore(serialize(recovered))!,13),[]);
  const old=JSON.parse(raw);delete old.enemy.wallIntercepted;
  assert.equal(old.version,1);
  const compatible=restore(JSON.stringify(old))!;
  assert.ok(compatible);assert.deepEqual(advance(compatible,40),[]);
  assert.deepEqual(advance(restore(serialize(duel('couvert')))!,54),[notice]);
});

test('un coup du joueur qui arrête la charge annule la confirmation et reste sauvegardable',()=>{
  const s=duel('couvert');advance(s,8);
  assert.equal(s.enemy?.wallIntercepted,true);
  Object.assign(s.player,{x:s.enemy!.x+.65,z:s.enemy!.z,a:-Math.PI*.5});
  assert.ok(attack(s).ok);assert.equal(s.enemy?.phase,'fuite');assert.equal(s.enemy?.wallIntercepted,undefined);
  const recovered=restore(serialize(s));assert.ok(recovered);
  assert.deepEqual(advance(recovered,12),[]);
});

test('le rappel optionnel du carnet n’est valide que pour une charge protégée non encore dépensée',()=>{
  const s=duel('couvert');const raw=JSON.parse(serialize(s));
  assert.ok(restore(JSON.stringify(raw)));
  for(const invalid of [false,null,1,'oui',[]]){
    assert.equal(restore(JSON.stringify({...raw,enemy:{...raw.enemy,wallIntercepted:invalid}})),null);
  }
  for(const invalid of [{phase:'fuite'},{phase:'alerte'},{spent:true}]){
    assert.equal(restore(JSON.stringify({...raw,enemy:{...raw.enemy,wallIntercepted:true,...invalid}})),null);
  }
  assert.ok(restore(JSON.stringify({...raw,enemy:{...raw.enemy,wallIntercepted:true}})));
});

test('une caisse qui arrive au même pas garde son annonce',()=>{
  const s=duel('couvert');advance(s,40);
  assert.equal(s.enemy?.phase,'charge');
  s.choice='treuil';s.cargo='enRoute';s.launchAt=s.t+dt-12-.0001;
  step(s,dt,idle);
  assert.equal(s.cargo,'livre');
  assert.equal(s.condition,'La caisse du treuil a touché le quai. '+notice);
});

test('le repère de couverture lit le mur maintenant, pas un ancien contact confirmé',async()=>{
  const {chargeWallCover}=await import('../src/world.ts');
  const s=duel('couvert');
  assert.equal(chargeWallCover(s),true);
  s.enemy!.phase='alerte';
  assert.equal(chargeWallCover(s),true);
  s.enemy!.phase='charge';s.enemy!.wallIntercepted=true;
  s.player.x+=3.5;
  assert.equal(chargeWallCover(s),false);
  s.player.x-=3.5;
  s.enemy!.spent=true;
  assert.equal(chargeWallCover(s),false);
  s.enemy!.spent=false;s.enemy!.phase='fuite';
  assert.equal(chargeWallCover(s),false);
});
