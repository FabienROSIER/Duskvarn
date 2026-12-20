import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeReefFoamField,REEF_FOAM_SIZE} from '../src/embruns-visuels.ts';
import {waterExposure,type NavigationMap} from '../src/navigation.ts';
import {newWorld,seaWeather} from '../src/world.ts';

const samplePoint=(chart:NavigationMap,along:number,cross:number)=>({
  x:chart.reef.center.x+chart.forward.x*along+chart.side.x*cross,
  z:chart.reef.center.z+chart.forward.z*along+chart.side.z*cross,
});
const texelCenter=(i:number)=> (i+.5)/REEF_FOAM_SIZE;

test('la crête humide utilise l’exposition réelle des deux côtés du même récif',()=>{
  const weather=seaWeather(660);
  for(const seed of [42,233,29039]){
    const {chart}=newWorld(seed),f=makeReefFoamField(chart);
    const reference=waterExposure(chart,chart.reef.center,weather);
    const samples:number[]=[];
    assert.equal(f.data.byteLength,REEF_FOAM_SIZE**2*4);
    for(const cross of [-chart.reef.acrossRadius-5.2,chart.reef.acrossRadius+5.2]){
      const x=Math.floor(REEF_FOAM_SIZE/2),y=Math.floor((cross-f.crossMin)/f.crossSpan*REEF_FOAM_SIZE);
      const i=4*(y*REEF_FOAM_SIZE+x);
      const p=samplePoint(chart,f.alongMin+f.alongSpan*texelCenter(x),f.crossMin+f.crossSpan*texelCenter(y));
      const actual=waterExposure(chart,p,weather), visual=f.data[i]/255*reference;
      assert.ok(Math.abs(visual-actual)<=.5/255,`${seed}: ${actual} vs ${visual}`);
      assert.equal(f.data[i+1],255,`${seed} : le chenal et le côté exposé atteignent le cœur de la texture`);
      samples.push(visual);
    }
    assert.ok(samples[0]>.8&&samples[1]<.13,`${seed} : ${samples}`);
  }
});

test('la table de présentation est locale, fondue aux bords et ne modifie pas la voie',()=>{
  const {chart}=newWorld(42),before=structuredClone(chart),f=makeReefFoamField(chart);
  assert.ok(f.alongSpan<76&&f.crossSpan<53);
  const green=(x:number,y:number)=>f.data[4*(y*REEF_FOAM_SIZE+x)+1];
  for(let i=0;i<REEF_FOAM_SIZE;i++){
    for(const [x,y] of [[i,0],[0,i],[i,REEF_FOAM_SIZE-1],[REEF_FOAM_SIZE-1,i]])assert.equal(green(x,y),0);
  }
  assert.ok(green(2,32)>0&&green(2,32)<255);
  assert.equal(green(32,32),255);
  assert.deepEqual(chart,before);
});
