import test from 'node:test';
import assert from 'node:assert/strict';
import {dist,newWorld,restore,serialize,step,worldHeight,type P} from '../src/world.ts';

test('le versant du Goulet ne devient pas franchissable en raccourcissant le pas ; l’épaule reste ouverte',()=>{
  const s=newWorld(42);
  s.t=954.0033333332842;
  s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;
  s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
  // Point obtenu par une vraie marche et repris au navigateur. Les acquis ci-dessus
  // rendent cette copie géométrique lisible par le carnet historique de la 0.1.100.
  Object.assign(s.player,{x:153.26099811741437,z:-7.780554856036145});
  const base=serialize(s);
  function tryWalk(dir:P,seconds:number,dt=1/60){
    const game=restore(base)!;assert.ok(game);
    for(let i=0;i<Math.round(seconds/dt);i++)step(game,dt,dir);
    return game;
  }
  for(const [label,strength,dt] of [['plein axe',1,1/60],['demi-manche',.55,1/60],['pas subdivisé',1,1/120]] as const){
    const after=tryWalk({x:0,z:-strength},1.3,dt);
    assert.ok(dist(after.player,s.player)<.03,label+' ne doit pas gravir la paroi');
  }
  const sideways=tryWalk({x:1,z:0},.8),back=tryWalk({x:0,z:1},.8);
  assert.ok(sideways.player.x-s.player.x>3,'le côté n’est pas un obstacle');
  assert.ok(back.player.z-s.player.z>3,'on peut revenir sur le plat');
  const shoulder=tryWalk({x:1,z:-1},1.05);
  assert.ok(shoulder.player.z<s.player.z-2.1,'la diagonale prend l’épaule au lieu de longer seulement le pied');
  assert.ok(worldHeight(42,shoulder.player.x,shoulder.player.z)>8,'la diagonale monte réellement');
  assert.equal(shoulder.patelle?.phase,'redressement');
  assert.equal(shoulder.player.hp,100);
});
