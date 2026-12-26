import * as native from '../../../src/world.ts';
import {createHash} from 'node:crypto';
const digest=x=>createHash('sha256').update(x).digest('hex');
for(const seed of [42,317])for(const kind of ['bois','pierre','fibre','baies'])
for(const tool of [false,true])for(const caseId of ['normal','tool-II','tired','full','last']){
 const w=native.newWorld(seed),n=w.nodes.find(n=>n.kind===kind&&n.max>=3);
 if(!n)throw Error(kind);w.nodes=[n];Object.assign(w.player,{x:n.x,z:n.z,stamina:caseId==='tired'?0:100});
 w.axe=tool;w.atelier={...native.stock(w),pic:tool,axe2:tool&&caseId==='tool-II',pick2:tool&&caseId==='tool-II'};
 if(caseId==='full')w.bag[kind]=1_000_000;if(caseId==='last')n.left=1;
 if(native.reach(w)!==n)throw Error('reach');
 const before=digest(native.serialize(w)),action=native.gather(w),after=digest(native.serialize(w));
 console.log(JSON.stringify({seed,kind,tool,caseId,before,action,after}));
}
