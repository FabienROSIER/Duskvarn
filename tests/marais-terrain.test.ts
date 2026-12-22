import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialHydraulics,MAX_BASIN,basinVolume} from '../src/marais-hydraulics.ts';
import {maraisSite,maraisTerrainHeight,standableMarais,walkMarais,atMaraisAnchor} from '../src/marais-terrain.ts';
import {worldHeight,dist,type P} from '../src/world.ts';
const wet=initialHydraulics(),dry={...wet,basin:0,outlet:MAX_BASIN};
function walk(seed:number,from:P,to:P,h=wet){
 let p=from;for(let i=0;i<2000&&dist(p,to)>.12;i++){
  const gap=dist(p,to),next=walkMarais(seed,h,p,{x:(to.x-p.x)/gap,z:(to.z-p.z)/gap},1/60);
  if(dist(next,p)<1e-8)return p;p=next;
 }
 return p;
}
for(const seed of [42,233])test('Marais distinct : terre réellement accostable, rampe noyée puis sèche, paroi physique '+seed,()=>{
 const s=maraisSite(seed);assert.ok(standableMarais(seed,wet,s.dock.land));
 assert.equal(s.contains(s.dock.berth),false);assert.equal(worldHeight(seed,s.dock.berth.x,s.dock.berth.z),0);
 assert.ok(s.dock.berth.z>57);assert.equal(worldHeight(seed,s.center.x,s.center.z),0);
 const start=walk(seed,s.dock.land,s.rampTop,wet);assert.ok(dist(start,s.rampTop)<.15);
 const blocked=walk(seed,start,s.rampBottom,wet);
 assert.ok(dist(blocked,s.anchors.a)>1);assert.equal(atMaraisAnchor(seed,wet,blocked,'a'),false);
 assert.equal(standableMarais(seed,wet,s.anchors.a),false);
 const arrived=walk(seed,walk(seed,start,s.rampBottom,dry),s.anchors.a,dry);
 assert.ok(dist(arrived,s.anchors.a)<.15);assert.ok(atMaraisAnchor(seed,dry,arrived,'a'));
 const other=walk(seed,arrived,s.anchors.b,dry);
 assert.ok(atMaraisAnchor(seed,dry,other,'b'));
 assert.ok(maraisTerrainHeight(seed,other)<0,'le plancher isolé est sous le niveau marin');
 const residual=basinVolume(.01),shallow={...wet,basin:residual,outlet:MAX_BASIN-residual};
 assert.ok(atMaraisAnchor(seed,shallow,s.anchors.b,'b'),'ne pas attendre un dernier litre alors que le dessus du point d’appui est émergé');
 const overAnchor=basinVolume(.03);assert.equal(atMaraisAnchor(seed,{...wet,basin:overAnchor,outlet:MAX_BASIN-overAnchor},s.anchors.b,'b'),false);
 const outside=s.toWorld({x:3,z:3});
 const wall=walk(seed,other,outside,dry);assert.ok(dist(wall,outside)>1,'paroi verticale non franchissable');
 const returnTop=walk(seed,walk(seed,other,s.rampBottom,dry),s.rampTop,dry);
 assert.ok(dist(returnTop,s.rampTop)<.15,'sortie réelle par la rampe');
});
