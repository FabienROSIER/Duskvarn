import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,discover,placeJ2Kit,attachJ2Ramp,attachJ3Extension,previewJ3Extension,serialize,j2CostText} from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {catalogueFamilies,planCard} from '../src/construction-catalogue.ts';
import {j3Candidates,j3ConfirmationReady} from '../src/construction-j3-ui.ts';
import {j3PreviewKey} from '../src/construction-j3-render.ts';
const p={x:-18.5,z:7.5,a:0};
function camp(){
 const s=newWorld(42);s.atelier={...stock(s),bench2:true,planche:20,corde:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(p,0,-2.65));discover(s);assert.ok(placeJ2Kit(s,p).ok);return s;
}
test('J3 card contextual exact native price, no dummy plan or multiple families',()=>{
 const names=(...args:Parameters<typeof catalogueFamilies>)=>catalogueFamilies(...args).flatMap(f=>f.plans.map(x=>x.kind));
 assert.equal(names(false,true,true).length,9);assert.equal(names(true,false,true).length,11);assert.equal(names(true,true,false).length,13);
 assert.equal(names(true,true,true).length,14);
 for(const args of [[false,true,true],[true,false,true],[true,true,false],[true,true,true]] as const)assert.equal(names(...args).filter(x=>x==='fenetre').length,1);
 assert.equal(names(true,true,true).filter(x=>x==='j2-extension').length,1);
 assert.equal(planCard('j2-extension',true,true,true).cost,j2CostText('kit'));
 assert.equal(planCard('j2-extension',true,true,false).unlocked,false);
});
test('J3 actual candidate requires nearby actual linked parent and no child, native refusal retained',()=>{
 const s=camp(),id=s.j2!.kits[0].id;assert.deepEqual(j3Candidates(s),[]);
 assert.ok(attachJ2Ramp(s,id).ok);assert.deepEqual(j3Candidates(s),[],'child out of reach from toe');
 Object.assign(s.player,worldPoint(p,1.35,.75));const before=serialize(s);
 assert.deepEqual(j3Candidates(s).map(x=>x.id),[id]);assert.equal(serialize(s),before);
 s.bag.bois=0;assert.equal(previewJ3Extension(s,id).ok,false);assert.deepEqual(j3Candidates(s).map(x=>x.id),[id],'show actual price/refusal even if resource missing');
 s.bag.bois=100;assert.deepEqual(j3Candidates(s,true),[]);s.region='shoal';assert.deepEqual(j3Candidates(s),[]);s.region='home';
 assert.ok(attachJ3Extension(s,id).ok);assert.deepEqual(j3Candidates(s),[]);
});
test('J3 confirm requires same parent, serial stamp, both actual packs, visible frame and native validity',()=>{
 const s=camp(),id=s.j2!.kits[0].id;assert.ok(attachJ2Ramp(s,id).ok);Object.assign(s.player,worldPoint(p,1.35,.75));
 const check=previewJ3Extension(s,id);assert.ok(check.ok&&check.platform);const stamp=j3PreviewKey(s,id,check.platform)!;
 const ds={j2Model:'blender',j3Model:'blender',j3Preview:'valide',j3PreviewParent:id,j3PreviewKey:stamp,j3PreviewFrame:'visible'};
 assert.equal(j3ConfirmationReady(s,id,check,ds,false),true);
 for(const [k,v] of Object.entries({j2Model:'attente',j3Model:'indisponible',j3Preview:'refuse',j3PreviewParent:'pose-999',j3PreviewKey:'old stamp',j3PreviewFrame:'obscured'}))assert.equal(j3ConfirmationReady(s,id,check,{...ds,[k]:v},false),false,k);
 assert.equal(j3ConfirmationReady(s,id,check,ds,true),false);
 assert.equal(j3ConfirmationReady(s,id,{...check,ok:false},ds,false),false);
 s.serial++;assert.equal(j3ConfirmationReady(s,id,check,ds,false),false);
});
