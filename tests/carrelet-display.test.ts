import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize,worldCarreletStatus,useCarrelet,step,assemble,stock,useCable,worldCableRoute} from '../src/world.ts';
import {carreletAssetBlocked,carreletHeldBarrier,type CarreletAssets,type CarreletAction} from '../src/carrelet-display.ts';
function ready(){const s=newWorld(233);Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});s.visits.ruins=true;return s;}
const both={rack:true,weight:true};
function attempt(s:ReturnType<typeof ready>,action:Exclude<CarreletAction,'release-fish'>,assets:CarreletAssets){if(!carreletAssetBlocked(s,action,assets))return useCarrelet(s,action);}
test('pas de prise ni solde invisible : vrai bloc seul suffit pour portage, pose et transport',()=>{
 const s=ready(),site=worldCarreletStatus(s)!.site;Object.assign(s.player,site.block);let before=serialize(s);
 attempt(s,'lift',{rack:true,weight:false});assert.equal(serialize(s),before);
 assert.equal(attempt(s,'lift',{rack:false,weight:true})?.ok,true);
 assert.equal(carreletHeldBarrier(s,false,false),true);assert.equal(carreletHeldBarrier(s,true,false),false);assert.equal(carreletHeldBarrier(s,false,true),false);
 s.bag.fibre=2;assert.equal(assemble(s,'corde').ok,true);Object.assign(s.player,worldCableRoute(s).source);assert.equal(useCable(s,{kind:'rig'}).ok,true);before=serialize(s);
 attempt(s,'dispatch',{rack:true,weight:false});assert.equal(serialize(s),before);assert.equal(stock(s).corde,1);
 assert.equal(attempt(s,'dispatch',{rack:false,weight:true})?.ok,true);assert.equal(stock(s).corde,0);
 assert.equal(carreletAssetBlocked(s,'brake',{rack:true,weight:false}),true);
});
test('installation exige les deux meshes, filet et poisson réutilisable n’exigent plus le bloc portable',()=>{
 const s=ready(),site=worldCarreletStatus(s)!.site;Object.assign(s.player,site.block);assert.equal(useCarrelet(s,'lift').ok,true);Object.assign(s.player,site.lever);const before=serialize(s);
 attempt(s,'install',{rack:false,weight:true});assert.equal(serialize(s),before);
 attempt(s,'install',{rack:true,weight:false});assert.equal(serialize(s),before);
 assert.equal(attempt(s,'install',both)?.ok,true);
 assert.equal(carreletHeldBarrier(s,false,false),false);
 let saved=serialize(s);attempt(s,'lower-net',{rack:false,weight:true});assert.equal(serialize(s),saved);
 assert.equal(attempt(s,'lower-net',{rack:true,weight:false})?.ok,true);
 for(let i=0;i<228;i++)step(s,1/60,{x:0,z:0});saved=serialize(s);
 attempt(s,'raise-net',{rack:false,weight:true});assert.equal(serialize(s),saved);
 assert.equal(attempt(s,'raise-net',{rack:true,weight:false})?.ok,true);assert.equal(s.carrelet?.caught,true);
 assert.equal(carreletAssetBlocked(s,'release-fish',{rack:true,weight:false}),false);assert.equal(carreletAssetBlocked(s,'release-fish',{rack:false,weight:true}),true);
});

import {Group} from 'three';
import {createCarreletSlot} from '../src/carrelet-slot.ts';
test('chargements indépendants : pas de faux mesh, délai borné, réessai distinct et destruction tardive',async()=>{
 const root=new Group(),other=new Group(),first=new Group(),second=new Group(),rack=new Group();let finish!:(v:{scene:Group;dispose():void})=>void;const attempts:number[]=[],disposed:string[]=[];
 const blockSlot=createCarreletSlot(root,n=>{attempts.push(n);return n===1?new Promise(r=>finish=r):Promise.resolve({scene:second,dispose:()=>disposed.push('second')});},()=>{},10);
 const rackSlot=createCarreletSlot(other,async()=>({scene:rack,dispose:()=>disposed.push('rack')}));
 const pending=blockSlot.request();await rackSlot.request();assert.equal(rackSlot.status(),'blender');assert.equal(blockSlot.status(),'chargement');assert.deepEqual(root.children,[]);
 await pending;assert.equal(blockSlot.status(),'indisponible');await blockSlot.request();assert.deepEqual(attempts,[1]);
 await blockSlot.request(true);assert.deepEqual(attempts,[1,2]);assert.equal(blockSlot.status(),'blender');assert.deepEqual(root.children,[second]);
 finish({scene:first,dispose:()=>disposed.push('first')});await new Promise(r=>setTimeout(r,1));assert.deepEqual(disposed,['first']);assert.deepEqual(root.children,[second]);
 blockSlot.dispose();rackSlot.dispose();assert.deepEqual(root.children,[]);assert.deepEqual(disposed,['first','second','rack']);
});
