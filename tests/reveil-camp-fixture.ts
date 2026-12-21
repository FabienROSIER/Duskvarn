import assert from 'node:assert/strict';
import {newWorld,place,type Build,type P,type State} from '../src/world.ts';
import {PLAYER_CLEARANCE,WALL,frame,occupied} from '../src/solides.ts';

export const point=(p:P,x=0,z=0):P=>({x:p.x+x,z:p.z+z});
export const wallAt=(s:State,p:P)=>s.buildings.find(b=>b.kind==='mur'&&occupied(WALL,frame(b,b.a).local(p),PLAYER_CLEARANCE));
export function build(s:State,kind:Build,p:P,a=0){
  const result=place(s,kind,p,a);
  assert.ok(result.ok,kind+' : '+result.why);
}
export function twoCamps(seed:number,wall:boolean){
  const s=newWorld(seed);
  // Les coûts et la pose réelle restent actifs. On ne simule ici ni la collecte ni toute la nuit.
  Object.assign(s.bag,{bois:40,pierre:20,fibre:20});
  const first=point(s.spawn,-.7,-1.6),second=point(s.spawn,6,.5);
  build(s,'toit',first);
  build(s,'toit',second);
  build(s,'feu',second);
  if(wall)build(s,'mur',point(first,1.25));
  return {s,first,second};
}
export function coldFixture(s:State,hp=.01){
  s.t=s.region==='home'?636:1536;
  Object.assign(s.player,{temp:0,hp});
  return s;
}
