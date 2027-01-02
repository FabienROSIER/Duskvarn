// Run using Node 24 --experimental-strip-types. Independent probes around
// the starting area, with an explicit fixture budget and native paid plans.
// This is an invariant sweep, not a human construction playtest.
import * as W from '../../src/world.ts';
let x=1552027;const seeds=[42,233,317];
for(let i=0;i<61;i++){x=(Math.imul(x,1664525)+1013904223)>>>0;seeds.push(x);}
const kinds=Object.keys(W.costs),stats=Object.fromEntries(kinds.map(k=>[k,{accepted:0,refused:0,restore:0,refund:0}]));const errors=[];
for(const seed of seeds){
 const s=W.newWorld(seed);s.bag={bois:100,pierre:100,fibre:100,baies:100};s.atelier={...W.stock(s),planche:12,corde:12};W.discover(s);
 let found=false;for(let i=0;i<24;i++){let a=i*Math.PI/12;let p={x:s.player.x+2.6*Math.cos(a),z:s.player.z+2.6*Math.sin(a)};if(W.place(s,'etabli',p,a).ok){found=true;break;}}
 if(!found){errors.push({seed,error:'no bench in probe circle'});continue;}
 if(!W.assemble(s,'bench2').ok){errors.push({seed,error:'bench2'});continue;}const raw=W.serialize(s);
 for(const kind of kinds)for(let i=0;i<16;i++){
  const w=W.restore(raw),v=stats[kind],a=(i*17%16)*Math.PI/8,d=2.2+(i%4)*1.25,p={x:w.player.x+d*Math.cos(a),z:w.player.z+d*Math.sin(a),...(kind==='caillebotis'&&i%2?{angleSol:40+(i*7%101)}:{})};
  const before=W.serialize(w),check=W.canPlace(w,kind,p,a);if(W.serialize(w)!==before)errors.push({seed,kind,i,error:'preview mutated'});
  const r=W.place(w,kind,p,a);if(check.ok!==r.ok)errors.push({seed,kind,i,error:'mismatch',check,r});
  if(!r.ok){v.refused++;if(W.serialize(w)!==before)errors.push({seed,kind,i,error:'refusal mutated'});continue;}
  v.accepted++;try{const raw2=W.serialize(w),back=W.restore(raw2);if(!back){errors.push({seed,kind,i,p,a,error:'paid placement not restorable',building:w.buildings.at(-1),r});continue;}
   v.restore++;if(W.serialize(back)!==raw2)errors.push({seed,kind,i,error:'bytes changed'});
   if(W.dist(w.player,w.buildings.at(-1))<=3.5){const r2=W.manage(w,w.buildings.at(-1).id,'remove');if(r2.ok){if(JSON.stringify(w.bag)!==JSON.stringify(s.bag))errors.push({seed,kind,i,error:'refund mismatch'});else v.refund++;}}
  }catch(e){errors.push({seed,kind,i,error:String(e)});}
 }
}
console.log(JSON.stringify({total:seeds.length,stats,errors:errors.slice(0,20),count:errors.length},null,2));if(errors.length)process.exitCode=1;
