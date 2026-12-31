import assert from 'node:assert/strict';
const W=await import(new URL('src/world.ts','file://'+process.cwd()+'/'));
const times=[15,30,45,90];
function fixture({covered,improved,n}){
 const s=W.newWorld(118);s.t=500;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};s.atelier={...W.stock(s),planche:20,corde:20,bench2:true};Object.assign(s.player,{x:-9,z:19.7});
 if(covered)assert.ok(W.place(s,'auvent',{x:-9,z:17},0).ok);
 assert.ok(W.place(s,'scierie',{x:-9,z:16.55},0).ok);
 if(n===2){
  let pos;for(let i=0;i<32&&!pos;i++){const a=i*Math.PI/16,p={x:s.player.x+3*Math.cos(a),z:s.player.z+3*Math.sin(a)};if(W.canPlace(s,'scierie',p,0).ok)pos=p;}
  assert.ok(pos,'second legal floor position');assert.ok(W.place(s,'scierie',pos,0).ok);
 }
 const saws=s.buildings.filter(x=>x.kind==='scierie');
 if(improved)for(const b of saws)assert.ok(W.manage(s,b.id,'improve').ok);
 return {s,saws};
}
function native({covered,improved,n},mode){
 const {s,saws}=fixture({covered,improved,n});
 const costs={bois:100-s.bag.bois,pierre:100-s.bag.pierre,fibre:100-s.bag.fibre,planches:20-W.stock(s).planche,cordes:20-W.stock(s).corde};
 const start=s.t,initialPlanks=W.stock(s).planche,initialWood=s.bag.bois;
 for(const b of saws)assert.ok(W.manage(s,b.id,'sciage').ok);
 const durations=saws.map(b=>W.production(b,s.t).remaining);
 const before=W.serialize(s);assert.equal(W.manage(s,saws[0].id,'collect').ok,false);assert.equal(W.serialize(s),before);
 const output=[];
 for(let i=1;i<=360;i++){
  W.stepOffshoreClock(s,.25);
  // Best already existing manual strategy, real transactions made when ready.
  // Single unattended compares what is physically mature, not auto-delivered.
  if(mode==='present')for(const b of saws){
   const made=W.stock(s).planche-initialPlanks;if(made<6&&W.production(b,s.t)?.remaining===0){
    assert.ok(W.manage(s,b.id,'collect').ok);
    if(W.stock(s).planche-initialPlanks<6&&n===1)assert.ok(W.manage(s,b.id,'sciage').ok);
   }
  }
  if(times.includes(i/4))output.push({seconds:i/4,available:W.stock(s).planche-initialPlanks,readyUncollected:saws.reduce((q,b)=>q+(W.production(b,s.t)?.remaining===0?3:0),0),woodPaid:initialWood-s.bag.bois});
 }
 return {covered,improved,n,mode,costs,durations,output};
}
const rows=[];
for(const covered of [false,true])for(const improved of [false,true])for(const mode of ['unattended','present'])rows.push(native({covered,improved,n:1},mode));
for(const improved of [false,true])for(const mode of ['unattended','present'])rows.push(native({covered:false,improved,n:2},mode));
console.log(JSON.stringify({source:'3023eab39e7dd2cf3ebb20d7f7610b8977447848',scope:'controlled test camp, actual native place/upgrade/pay/collect and world clock, no queue implemented; identical initial stock',rows},null,2));
