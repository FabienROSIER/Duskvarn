import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
test('Rivage uses regional tint and size variation on existing Blender grass only',()=>{
 const decor=source.slice(source.indexOf('function decorate('),source.indexOf('type NodeShape='));
 assert.match(decor,/grassVisualStyle\(seed,i,x,z,hash\)/,'regional variation must feed the existing instance');
 assert.match(decor,/new T\.InstancedMesh\(ground\.grass,turf,1350\)/);
 assert.match(decor,/new T\.InstancedMesh\(ground\.shingle,masonry,210\)/);
 assert.match(decor,/grasses\.setMatrixAt\(ind,placeMatrix\(x,h,z,a,style\.scale\)\)/);
 assert.match(decor,/grasses\.setColorAt\(ind,ink\(accents\[style\.tint\]\)\)/);
});
import {grassVisualStyle} from '../src/rivage-grass-style.ts';
const hash=(x:number,y:number,seed:number)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1446648771)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
test('Regional grass palette is stable, locally related, and bounded throughout eight seeds',()=>{
 for(const seed of [0,1,42,233,317,912,-1,2147483647]){
  const tints=new Set<number>(),scales=new Set<number>();
  for(let i=0;i<1000;i++){
   const x=(hash(i,541,seed)-.5)*126,z=(hash(i,147,seed)-.5)*126;
   const style=grassVisualStyle(seed,i,x,z,hash);assert.deepEqual(style,grassVisualStyle(seed,i,x,z,hash));
   assert.ok(style.scale>=.62&&style.scale<=1.5);assert.ok(Number.isInteger(style.tint)&&style.tint>=0&&style.tint<8);tints.add(style.tint);scales.add(style.scale);
   const same=grassVisualStyle(seed,i,Math.floor(x/7)*7+.01,Math.floor(z/7)*7+6.99,hash);assert.deepEqual(same,style);
  }
  assert.equal(tints.size,8);assert.ok(scales.size>990);
  const sameRegion=Array.from({length:200},(_,i)=>grassVisualStyle(seed,i,-3,-5,hash));
  assert.ok(new Set(sameRegion.map(s=>s.tint)).size<=2);assert.ok(new Set(sameRegion.map(s=>s.scale)).size>190);
 }
});
