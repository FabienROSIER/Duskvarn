import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sampleMotion, type MotionPose} from '../src/presentation.ts';
const fixed=1/60;
const pose=(x:number,a=0,zone='home'):MotionPose=>({x,z:0,a,zone});

test('la marche garde une vitesse visuelle constante à 120 Hz même si la simulation reste à 60 Hz',()=>{
  let lag=0,sim=0,old=pose(0),next=old;
  const actual:number[]=[],stepped:number[]=[];
  for(let f=0;f<80;f++){
    lag+=1/120;
    if(lag>=fixed){old=next;next=pose(++sim*.08);lag-=fixed;}
    actual.push(sampleMotion(old,next,lag/fixed).x);stepped.push(next.x);
  }
  assert.equal(stepped.slice(4).filter((x,i)=>x===stepped[i+3]).length,38);
  for(let i=4;i<actual.length;i++)assert.ok(Math.abs((actual[i]-actual[i-1])-.04)<1e-10);
  assert.equal(next.x,3.2);
});
test('un débarquement, une reprise ou un saut ne balayent pas la scène',()=>{
  assert.deepEqual(sampleMotion(pose(1,0,'sea'),pose(3),.25),pose(3));
  assert.deepEqual(sampleMotion(pose(1),pose(30),.1),pose(30));
  assert.deepEqual(sampleMotion(undefined,pose(3),.25),pose(3));
  assert.deepEqual(sampleMotion(pose(0),pose(1),2),pose(1));
});
test('le cap pivote par le chemin court et ne modifie aucun état de jeu',()=>{
  const from=Object.freeze(pose(0,Math.PI-.08)),to=Object.freeze(pose(.1,-Math.PI+.08));
  const mid=sampleMotion(from,to,.5);
  assert.ok(Math.abs(Math.abs(mid.a)-Math.PI)<1e-12);
  assert.equal(mid.x,.05);
  assert.ok(Object.isFrozen(from)&&Object.isFrozen(to));
});
