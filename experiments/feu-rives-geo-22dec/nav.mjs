import * as w from './src/world.ts';import * as n from './src/navigation.ts';import {clochesApproaches} from './src/cloches-approaches-trial.ts';import {readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';import {stripTypeScriptTypes} from 'node:module';
const base=path.resolve('src'),raw=readFileSync(path.join(base,'world.ts'),'utf8').replace(/from\s+(['"])(\.\/[^'"]+)\1/g,(m,q,p)=>'from '+JSON.stringify(pathToFileURL(path.resolve(base,p)).href))+'\nexport {sailingChart as labChart,chartsCite as labCite,sailingPorts as labPorts};';
const native=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(raw)).toString('base64'));
const results=[];
for(const seed of [42,317]){
 const s=w.newWorld(seed);s.cite={ouvrage:'ponton'};
 const coastal=native.labChart(s),ports=native.labPorts(s),cite=native.labCite(s).ponton,clo=clochesApproaches(seed,s.chart,p=>w.worldHeight(seed,p.x,p.z));
 const entries=[{name:'rivage',chart:coastal,ports,d:coastal.docks.home,marks:[8,12]},{name:'goulet',chart:coastal,ports,d:coastal.docks.shoal,marks:[5,9]},{name:'cite-ponton',chart:cite,ports,d:cite.docks.shoal,marks:[3,7]},{name:'cloches',chart:clo.chart,ports:clo.ports,d:clo.site.dock,marks:[2.8,6.2]}];
 for(const {name,chart,ports,d,marks} of entries){
  const u={x:Math.sin(d.departHeading),z:Math.cos(d.departHeading)},cross={x:u.z,z:-u.x};
  const p=(a,b=0)=>({x:d.berth.x+u.x*a+cross.x*b,z:d.berth.z+u.z*a+cross.z*b});
  const state=(q,speed=.0)=>({version:1,mode:'sailing',...q,heading:d.departHeading+Math.PI>Math.PI?d.departHeading-Math.PI:d.departHeading+Math.PI,speed,lastDock:d.island});
  const valid=q=>!!n.decodeNavigation(chart,ports,state(q));
  const clear=(q)=>valid(q)&&!n.landBlocksDirectRoute(ports,q,d.berth)&&!n.reefBlocksDirectRoute(chart,q,d.berth);
  const uses=[];
  for(const a of [2,8,10,20])for(const b of [0,-2,2]){const q=p(a,b);uses.push({a,b,valid:valid(q),clear:clear(q),dock: n.tryDock(chart,ports,state(q,.6)).ok});}
  const tops=marks.map(m=>{const q=p(-m),hs=[];for(let x=-.4;x<=.4;x+=.2)for(let z=-.4;z<=.4;z+=.2)hs.push(name==='cloches'?clo.site.height({x:q.x+x,z:q.z+z}):w.walkingHeight(s,q.x+x,q.z+z));return {point:q,min:Math.min(...hs),max:Math.max(...hs)};});
  let branch=null;if(name==='cloches')branch=Object.fromEntries(Object.entries(clo.branches).map(([k,arr])=>[k,arr.map((q,i)=>({point:q,valid:valid(q),toNext:i+1<arr.length?!n.landBlocksDirectRoute(ports,q,arr[i+1])&&!n.reefBlocksDirectRoute(chart,q,arr[i+1]):clear(q)}))]));
  results.push({seed,name,heading:d.departHeading,bounds:chart.bounds,uses,tops,brake:{slow:n.tryDock(chart,ports,state(p(2),.6)).ok,fast:n.tryDock(chart,ports,state(p(2),.7)).ok},branch});
 }
}
console.log(JSON.stringify(results));
