import {blenderSkiffFixture} from './skiff-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Matrix4,Vector2} from 'three';
import {animateSkiff} from '../src/skiff-visual.ts';
import {skiffSlices,skiffWaterCount,skiffWaterSpans} from '../src/skiff-waterline.ts';
test('masque borné à l’intérieur de la coque : niveau et roulis actualisés',()=>{
 const geometry=new BoxGeometry(1,.4,4);
 const spans=Array.from({length:skiffWaterCount},()=>new Vector2());
 const slices=skiffSlices(geometry);
 const frame=new Matrix4().makeTranslation(3,.12,7);
 skiffWaterSpans(slices,frame,spans);
 for(const span of spans){assert.ok(Math.abs(span.x+.485)<1e-6);assert.ok(Math.abs(span.y-.485)<1e-6);}
 frame.makeTranslation(3,1,7);skiffWaterSpans(slices,frame,spans);
 assert.ok(spans.every(v=>v.x===0&&v.y===0));
 const skiff=blenderSkiffFixture(),realSlices=skiffSlices(skiff.rooflessHull.geometry);
 const widths:number[]=[];
 for(const t of [0,1.4,2.4,4.2,6]){
  animateSkiff(skiff,t,4,0);skiff.group.updateMatrixWorld();
  skiffWaterSpans(realSlices,skiff.group.matrixWorld,spans);
  assert.ok(spans.every(v=>v.x>=-.78&&v.y<=.78&&v.x<=v.y));
  widths.push(spans[6].y-spans[6].x);
 }
 assert.ok(widths.every(w=>w>.15));assert.ok(Math.max(...widths)-Math.min(...widths)>.03);
});
