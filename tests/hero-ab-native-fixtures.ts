import {strict as assert} from 'node:assert';
import {newWorld,stock,serialize,restore,place,assemble,step,dist,isNight,isWet,type State} from '../src/world.ts';
export const axeTiers=['base','I','II'] as const;
export const axePoses=['est','face'] as const;
export type AxeTier=typeof axeTiers[number];
export type AxePose=typeof axePoses[number];
export const axeVersions={base:'base',I:'Hache1',II:'Hache2'} as const;
export const axeCaptureView={width:844,height:390};
export const axeCaptureCrop={x:382,y:130,width:80,height:100};
const costs={base:[19,31,29,3,2],I:[19,27,29,2,1],II:[19,24,29,0,0]} as const;
export const expectedPose={est:{x:5.610516181681297,z:18.669827257236467,a:Math.PI/2,t:499},face:{x:5.610516181681297,z:19.139827257236465,a:0,t:499.1}} as const;
export function fixtureAxe(tier:AxeTier,pose:AxePose){
 const s=newWorld(42);
 // Only a disclosed synthetic raw-material budget. No tier, tool, processed
 // material, clock, angle, or position assignment. All paid via native APIs.
 s.bag={bois:40,pierre:40,fibre:40,baies:0};
 assert.equal(s.t,498);assert.equal(s.axe,false);assert.equal(s.atelier,undefined);
 const origin={x:s.player.x,z:s.player.z},actions:string[]=[];
 assert.ok(place(s,'etabli',{x:origin.x-2,z:origin.z},0).ok);actions.push('place:etabli');
 const pay=(id:string)=>{assert.ok(assemble(s,id).ok,id);actions.push('assemble:'+id);};
 pay('axe');for(let i=0;i<7;i++)pay('planche');for(let i=0;i<4;i++)pay('corde');pay('bench2');
 if(tier!=='base')pay('lame');if(tier==='II')pay('axe2');
 const paid=JSON.stringify({bag:s.bag,atelier:stock(s)});
 for(let i=0;i<60;i++)step(s,1/60,{x:1,z:0});
 if(pose==='face')for(let i=0;i<6;i++)step(s,1/60,{x:0,z:1});
 const a=stock(s),p=expectedPose[pose];
 assert.deepEqual([s.bag.bois,s.bag.pierre,s.bag.fibre,a.planche,a.corde],costs[tier]);
 assert.equal(JSON.stringify({bag:s.bag,atelier:a}),paid);
 assert.equal(!!a.lame,tier!=='base');assert.equal(!!a.axe2,tier==='II');assert.ok(s.axe&&a.bench2&&!a.pic&&!a.cape);
 assert.ok(Math.hypot(s.player.x-p.x,s.player.z-p.z)<1e-8&&Math.abs(s.player.a-p.a)<1e-8&&Math.abs(s.t-p.t)<1e-8);
 assert.ok(!isWet(s.t)&&!isNight(s.t)&&s.t<507&&s.died===0&&s.player.hp===100&&!s.enemy);
 assert.ok(s.nodes.every(n=>dist(n,s.player)>5)&&s.buildings.every(b=>dist(b,s.player)>6));
 const raw=serialize(s);const back=restore(raw);assert.ok(back);assert.equal(serialize(back),raw);
 return {s,raw,actions,origin,pose,tier};
}
export function importedAxeMatch(actual:State,source:State){
 assert.equal(actual.seed,source.seed);assert.equal(actual.region,source.region);
 assert.ok(Math.hypot(actual.player.x-source.player.x,actual.player.z-source.player.z)<.01);
 assert.ok(Math.abs(actual.player.a-source.player.a)<.01);
 assert.deepEqual(actual.bag,source.bag);assert.deepEqual(stock(actual),stock(source));
 assert.deepEqual(actual.buildings,source.buildings);
 assert.equal(actual.axe,true);assert.equal(actual.died,0);assert.equal(actual.player.hp,100);
 assert.ok((actual.cameraMode===undefined||actual.cameraMode==='joueur')&&actual.t>=source.t-1e-6&&actual.t<507&&!isWet(actual.t)&&!isNight(actual.t));
 assert.ok(actual.nodes.every(n=>dist(n,actual.player)>5)&&actual.buildings.every(b=>dist(b,actual.player)>6));
}
