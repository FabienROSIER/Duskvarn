import {mkdirSync,writeFileSync} from 'node:fs';
import {compareCombe,revisitCombe} from '../../tests/massif-combe-journey-fixture.ts';
import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
import {combeGeometry} from '../../src/massif-combe.ts';
const root=new URL('./',import.meta.url),fixtures=new URL('./fixtures/',root);mkdirSync(fixtures,{recursive:true});
const results=[];
for(const seed of [42,317]){
 const r=compareCombe(seed),v=revisitCombe(r.a.s);
 const all={quai:r.a.quai,harvest:r.a.harvest,work:r.a.work.raw,best:r.best.work.raw,out:v.out,regrown:v.regrown,second:v.second};
 for(const [k,raw] of Object.entries(all))writeFileSync(new URL(seed+'-'+k+'.json',fixtures),raw);
 const summarize=(run:typeof r.a)=>({prepStart:run.prepStart,common:run.common,homeActs:run.homeActs,departure:run.departure,arrival:run.arrival,
  beforeHarvest:run.beforeHarvest,afterHarvest:run.afterHarvest,localActs:run.acts,heatBefore:run.work.heatBefore,heatAfter:run.work.heatAfter,work:run.work.end,
  seconds:{preparation:run.departure.t-run.prepStart.t,navigationAndApproaches:run.arrival.t-run.departure.t,walkToCombe:run.beforeHarvest.t-run.arrival.t,harvest:run.afterHarvest.t-run.beforeHarvest.t,constructionAndYard:run.work.end.t-run.afterHarvest.t,total:run.work.end.t-run.prepStart.t}});
 results.push({seed,A:summarize(r.a),Bpreload:summarize(r.b),Bbest:summarize(r.best),bestOrder:r.bestOrder,
   variants:r.variants.map(x=>({order:x.order,...(x.run?{seconds:x.run.work.end.t-x.run.prepStart.t,hp:x.run.work.end.hp,homeActs:x.run.homeActs,bag:x.run.work.end.bag}:{failure:x.failure})})),
   revisit:{begin:v.begin,after:v.after,arrived:v.arrived,start:v.start,end:v.end,nodes:v.nodes}});
}
const sites=[42,233,317].map(seed=>{
 const f=massifIsland(seed,initialMassifProfile(seed)),g=combeGeometry(f);
 return {seed,profile:f.profile,center:g.center,height:f.height(g.center),leeward:f.exposure(g.center,'east').leeward||f.exposure(g.center,'west').leeward,
  resources:g.resources.map(n=>({...n,y:f.height(n),snow:f.height(n)>=f.snowline})),decorative:g.decorative.map(n=>({...n,y:f.height(n)})),approaches:g.approaches,camp:g.camp};
});
writeFileSync(new URL('./MESURES.json',root),JSON.stringify({sites,results},null,2)+'\n');
