import assert from 'node:assert/strict';import {newWorld,step,serialize} from './src/world.ts';import {clochesSession,stepClochesSession} from './src/cloches-session.ts';
const a=clochesSession(newWorld(42)),b=clochesSession(newWorld(42)),dt=.25,helm={steer:0,throttle:0},dir={x:1,z:0};
for(let i=0;i<4;i++){step(a.world,dt,dir,true,helm);stepClochesSession(b,dt,helm,dir);}
console.log(JSON.stringify({expected:a.world.player,actual:b.world.player}));assert.equal(serialize(b.world),serialize(a.world),'owner must keep old land sprint');
