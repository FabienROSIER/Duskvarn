import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worldPoint,type Terrain} from '../src/construction-mezzanine.ts';
import {newWorld,constructionGround,serialize,dist} from '../src/world.ts';
import {legacyBuildingShore} from '../src/rive-ouvrages.ts';
import {createAuthority,previewAuthority,commitAuthority,refreshAuthority,supportWoodCharge,authorityGeometry,type AuthorityState,type AuthorityContext,type AuthorityInit,type AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
const flat:Terrain=()=>({y:2,dry:true}),ctx:AuthorityContext={revision:1,terrain:flat,options:()=>({obstacles:[],permitted:()=>true}),guard:()=>true};
const init:AuthorityInit={serial:10,epoch:100,stock:{bag:{bois:100,pierre:50},atelier:{planche:30,corde:20}},legacy:{count:3,ids:['pose-1','pose-2']},player:{owner:'player',x:3.5,z:0,region:'home',atSea:false,bench2:true,occupation:null}};
function start(patch:Partial<AuthorityInit>={}){const r=createAuthority({...init,...patch});assert.ok(r.ok,r.why);return r.state;}
function buy(s:AuthorityState,i:AuthorityIntent,c=ctx){const p=previewAuthority(s,i,c);assert.ok(p.ok,p.why);const r=commitAuthority(s,p.ticket,c);assert.ok(r.ok,r.why);return r;}
const newD:AuthorityIntent={action:'new',kind:'D',pose:{x:0,z:0,a:0},mode:'fixed'};
const newL:AuthorityIntent={action:'new',kind:'L',pose:{x:0,z:6,a:0},mode:'fixed',perimeter:'left'};
test('D independent exact material bill from real stacks, stable namespace, immutable preview and exact refund',()=>{
 const s=start(),before=JSON.stringify(s),p=previewAuthority(s,newD,ctx);assert.ok(p.ok,p.why);assert.equal(JSON.stringify(s),before);assert.deepEqual(p.ticket.cost,{bois:18,pierre:4,planche:2,corde:1});assert.equal(p.ticket.memberId,'pose-11');assert.equal(p.ticket.refId,'j6-11');
 const r=commitAuthority(s,p.ticket,ctx);assert.ok(r.ok,r.why);assert.equal(JSON.stringify(s),before);assert.equal(r.state.serial,11);assert.equal(r.state.epoch,101);assert.deepEqual(r.state.stock,{bag:{bois:82,pierre:46},atelier:{planche:28,corde:19}});assert.equal(r.state.references[0].reference.datum,2);assert.equal(r.state.references[0].members[0].id,'pose-11');assert.ok(Object.isFrozen(r.state.references[0].reference.pose));
 const geo=authorityGeometry(r.state,ctx);assert.ok(geo.ok,geo.why);assert.equal(geo.units[0].surfaces[0].id,'pose-11/surface/deck');assert.equal(geo.units[0].volumes.some(v=>v.id==='pose-11/volume/deck-front-cap'),true);
 const rm=buy(r.state,{action:'remove',memberId:'pose-11'});assert.deepEqual(rm.state.stock,s.stock);assert.deepEqual(rm.state.references,[]);assert.equal(rm.state.serial,11);assert.equal(rm.state.epoch,102);assert.equal(commitAuthority(r.state,{...p.ticket,cost:{bois:0,pierre:0,planche:0,corde:0}},ctx).ok,false);
});
test('new L own price and identity, add D same reference, remove initial unit leaves G and ref id stable; ABA fails',()=>{
 const s=start(),a=buy(s,newL);assert.equal(a.state.references[0].reference.id,'j6-11');assert.deepEqual(a.receipt.cost,{bois:10,pierre:4,planche:2,corde:1});
 const positioned=refreshAuthority(a.state,{player:{...a.state.player,x:3,z:6}});assert.ok(positioned.ok);const b=buy(positioned.state,{action:'add',refId:'j6-11',kind:'D'});assert.equal(b.state.references[0].members.find(m=>m.kind==='D')?.id,'pose-12');assert.equal(b.state.references[0].reference.datum,2);
 const nearby=refreshAuthority(b.state,{player:{...b.state.player,x:3,z:0}});assert.ok(nearby.ok);const old=previewAuthority(nearby.state,{action:'remove',memberId:'pose-11'},ctx);assert.ok(old.ok,old.why);const c=commitAuthority(nearby.state,old.ticket,ctx);assert.ok(c.ok,c.why);assert.equal(c.state.references[0].reference.id,'j6-11');assert.equal(c.state.references[0].members[0].id,'pose-12');assert.equal(c.state.references[0].perimeter,null);const re=buy(c.state,{action:'add',refId:'j6-11',kind:'L',perimeter:'left'});assert.equal(re.state.references[0].members.find(m=>m.kind==='L')?.id,'pose-13');assert.equal(commitAuthority(re.state,old.ticket,ctx).ok,false);
});
test('global oriented distinct references, exact real overlap and both-order path protection; no debit on actual collision',()=>{
 const a=buy(start(),newD).state;const before=JSON.stringify(a);
 assert.equal(previewAuthority(a,{action:'new',kind:'D',pose:{x:2.5,z:0,a:Math.PI/4},mode:'fixed'},ctx).ok,false);assert.equal(JSON.stringify(a),before);
 const b=buy(a,{action:'new',kind:'D',pose:{x:9,z:0,a:Math.PI/4},mode:'fixed'}).state;const g=authorityGeometry(b,ctx);assert.ok(g.ok);assert.equal(g.units.length,2);const ids=g.units.flatMap(u=>u.volumes.map(v=>v.id));assert.equal(new Set(ids).size,ids.length);assert.equal(b.references[0].members[0].id,'pose-11');assert.equal(b.references[1].members[0].id,'pose-12');
});
test('epoch and recompute reject stale, changed stock/player/context, forged geometry/cost, ownership, cap, full refund; no mutation',()=>{
 const s=start(),p=previewAuthority(s,newD,ctx);assert.ok(p.ok);const bought=commitAuthority(s,p.ticket,ctx);assert.ok(bought.ok);assert.equal(commitAuthority(bought.state,p.ticket,ctx).ok,false);
 const poor=refreshAuthority(s,{stock:{...s.stock,bag:{...s.stock.bag,bois:0}}});assert.ok(poor.ok);assert.equal(commitAuthority(poor.state,p.ticket,ctx).ok,false);assert.equal(previewAuthority(poor.state,newD,ctx).ok,false);
 assert.equal(commitAuthority(s,p.ticket,{...ctx,revision:2}).ok,false);assert.equal(commitAuthority(s,p.ticket,{...ctx,guard:()=>false}).ok,false);assert.equal(commitAuthority(s,p.ticket,{...ctx,options:()=>({obstacles:[{id:'actual obstacle',bounds:{xMin:-1,xMax:1,zMin:-1,zMax:1},yMin:4.8,yMax:5.5}],permitted:()=>true})}).ok,false);
 const other=refreshAuthority(bought.state,{player:{...s.player,owner:'other'}});assert.ok(other.ok);assert.equal(previewAuthority(other.state,{action:'remove',memberId:'pose-11'},ctx).ok,false);
 for(const player of [{...s.player,atSea:true},{...s.player,bench2:false},{...s.player,region:'other'},{...s.player,x:0,z:0},{...s.player,x:40,z:0},{...s.player,occupation:{memberId:'pose-1',surfaceId:'deck'}}])assert.equal(previewAuthority(start({player}),newD,ctx).ok,false);
 const cap=start({legacy:{count:100,ids:['pose-1']}});assert.equal(previewAuthority(cap,newD,ctx).ok,false);
 const full=refreshAuthority(bought.state,{stock:{bag:{bois:1000000,pierre:50},atelier:{planche:99,corde:99}}});assert.ok(full.ok);assert.equal(previewAuthority(full.state,{action:'remove',memberId:'pose-11'},ctx).ok,false);
});
test('weighted physical length monotone over all lattice, binary carries do not discount; invalid or off lattice refuses',()=>{
 for(const family of ['P18','P28'] as const){let last=0;for(let n=10;n<=325;n+=5){const q=supportWoodCharge([{family,length:n/100}]);assert.ok(q.ok);assert.ok(q.wood>=last);last=q.wood;}}
 assert.deepEqual(supportWoodCharge([{family:'P18',length:1.60},{family:'P28',length:3.25}]),{ok:true,wood:5});assert.equal(supportWoodCharge([{family:'P18',length:1.61}]).ok,false);assert.equal(supportWoodCharge([{family:'P28',length:NaN}]).ok,false);
});
test('pure cap 99→100, legacy 101 only exact upstream last-id witness, no 102 and valid refund',()=>{
 const s=start({legacy:{count:99,ids:['pose-1']}}),a=buy(s,newD).state;assert.equal(a.legacy.count+a.references[0].members.length,100);assert.equal(previewAuthority(a,newL,ctx).ok,false);
 const sail=refreshAuthority(a,{serial:12,legacy:{count:100,ids:['pose-1','pose-12'],freeSailLastId:'pose-12'}});assert.ok(sail.ok,sail.why);assert.equal(previewAuthority(sail.state,newL,ctx).ok,false);const rm=buy(sail.state,{action:'remove',memberId:'pose-11'});assert.equal(rm.state.legacy.count,100);assert.equal(rm.state.serial,12);assert.equal(rm.state.legacy.freeSailLastId,'pose-12');
 assert.equal(refreshAuthority(a,{serial:12,legacy:{count:100,ids:['pose-1','pose-12']}}).ok,false);assert.equal(refreshAuthority(a,{serial:13,legacy:{count:100,ids:['pose-1','pose-12'],freeSailLastId:'pose-12'}}).ok,false);assert.equal(refreshAuthority(a,{serial:13,legacy:{count:101,ids:['pose-1','pose-13'],freeSailLastId:'pose-13'}}).ok,false);
});
test('protected actual route between distinct nonintersecting D units in BOTH orders; no false reserve for future member',()=>{
 const b:AuthorityIntent={action:'new',kind:'D',pose:{x:3.7,z:1.2,a:0},mode:'fixed'};
 const a=buy(start(),newD).state,near=refreshAuthority(a,{player:{...a.player,x:6.2,z:2.5}});assert.ok(near.ok);const attempt=previewAuthority(near.state,b,ctx);assert.equal(attempt.ok,false);assert.match(attempt.why??'',/voie protégée/);
 const s=start({player:{...init.player,x:6.2,z:2.5}}),first=buy(s,b).state,m=refreshAuthority(first,{player:{...first.player,x:-3.5,z:0}});assert.ok(m.ok);const reverse=previewAuthority(m.state,newD,ctx);assert.equal(reverse.ok,false);assert.match(reverse.why??'',/voie protégée/);
});
test('global reference anchor cannot alias historical id or another member, malformed forged records fail closed',()=>{
 const a=buy(start(),newD).state;const forged=structuredClone(a);forged.references[0].reference.id='j6-1';assert.equal(authorityGeometry(forged,ctx).ok,false);const f=structuredClone(a);f.references[0].members=[null] as never;assert.equal(authorityGeometry(f,ctx).ok,false);
});
test('actual B/H paid independently on same reference, own prices and ids, exact refunds; no paid access while high',()=>{
 let s=buy(start(),newD).state;const move=(x:number,z:number)=>{const r=refreshAuthority(s,{player:{...s.player,x,z}});assert.ok(r.ok);s=r.state;};
 move(-3.3,-6.42);let r=buy(s,{action:'add',refId:'j6-11',kind:'L',perimeter:'left'});s=r.state;assert.deepEqual(r.receipt.cost,{bois:10,pierre:4,planche:2,corde:1});
 move(-3.1,-3.82);r=buy(s,{action:'add',refId:'j6-11',kind:'B'});s=r.state;assert.deepEqual(r.receipt.cost,{bois:6,pierre:4,planche:3,corde:1});
 move(2.1,-3.26);r=buy(s,{action:'add',refId:'j6-11',kind:'H'});s=r.state;assert.deepEqual(r.receipt.cost,{bois:13,pierre:6,planche:4,corde:1});assert.deepEqual(s.references[0].members.map(m=>m.id),['pose-11','pose-12','pose-13','pose-14']);assert.deepEqual(s.stock,{bag:{bois:53,pierre:32},atelier:{planche:19,corde:16}});
 const g=authorityGeometry(s,ctx);assert.ok(g.ok);assert.equal(g.units.flatMap(u=>u.portals).length,24);assert.equal(g.units.flatMap(u=>u.stacks).length,18);assert.ok(g.units.flatMap(u=>u.portals).some(q=>q.from==='pose-13/surface/low:10'&&q.to==='pose-12/surface/landing:low'));
 const high=refreshAuthority(s,{player:{...s.player,occupation:{memberId:'pose-11',surfaceId:'deck'}}});assert.ok(high.ok);assert.equal(previewAuthority(high.state,{action:'remove',memberId:'pose-13'},ctx).ok,false);
 r=buy(s,{action:'remove',memberId:'pose-14'});s=r.state;assert.deepEqual(r.receipt.cost,{bois:13,pierre:6,planche:4,corde:1});move(-3.1,-3.82);r=buy(s,{action:'remove',memberId:'pose-13'});s=r.state;move(-3.3,-6.42);r=buy(s,{action:'remove',memberId:'pose-12'});s=r.state;move(3.5,0);r=buy(s,{action:'remove',memberId:'pose-11'});assert.deepEqual(r.state.stock,init.stock);assert.equal(r.state.serial,14);assert.equal(r.state.references.length,0);
});
test('retired serial id never reused by external refresh and foundation geometry is an immutable purchase fact',()=>{
 const s=buy(start(),newD).state,rm=buy(s,{action:'remove',memberId:'pose-11'}).state;assert.equal(refreshAuthority(rm,{legacy:{count:4,ids:['pose-1','pose-2','pose-11']}}).ok,false);
 // Alter only terrain under one full pad, not the sampled datum or the actual
 // centre routes. The stack length changes by .05 m but rounded receipt may not.
 const changed:Terrain=(x,z)=>({y:2+(x>1.25&&x<1.75&&z> .95&&z<1.45?.05:0),dry:true});const g=authorityGeometry(s,{...ctx,terrain:changed});assert.equal(g.ok,false);
});

test('two native terrain witnesses 42/233 price and exact refund D/L only, synthetic bag/atelier ledger and world bytes unchanged',(t)=>{
 for(const [seed,pose] of [[42,{x:1,z:-20,a:3*Math.PI/4}],[233,{x:-1,z:-10,a:Math.PI/2}]] as const){const world=newWorld(seed),before=serialize(world),terrain:Terrain=(x,z)=>{const y=constructionGround(world,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};};const permitted=(x:number,z:number)=>{const q={x,z};return legacyBuildingShore(q)==='home'&&dist(q,world.chart.docks.home.land)>=4.4&&dist(q,world.shelter)>=4&&dist(q,world.ruins)>=3&&dist(q,world.rack)>=3&&!world.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,q)<1.17);};const context:AuthorityContext={revision:1,terrain,options:()=>({obstacles:[],permitted}),guard:()=>true};
 const first=worldPoint(pose,3.5,0),s=start({player:{...init.player,...first}}),d=buy(s,{action:'new',kind:'D',pose,mode:'toe'},context),atL=worldPoint(pose,-3.3,-6.42),m=refreshAuthority(d.state,{player:{...d.state.player,...atL}});assert.ok(m.ok);const l=buy(m.state,{action:'add',refId:'j6-11',kind:'L',perimeter:'left'},context);const dl=authorityGeometry(l.state,context);assert.ok(dl.ok);const rmL=buy(l.state,{action:'remove',memberId:'pose-12'},context),back=refreshAuthority(rmL.state,{player:{...rmL.state.player,...first}});assert.ok(back.ok);const rmD=buy(back.state,{action:'remove',memberId:'pose-11'},context);assert.deepEqual(rmD.state.stock,s.stock);assert.equal(serialize(world),before);t.diagnostic(JSON.stringify({seed,pose,G:l.state.references[0].reference.datum,priceD:d.receipt.cost,priceL:l.receipt.cost,supports:l.state.references[0].members.map(m=>({kind:m.kind,lengths:m.supports.map(s=>s.length)})),worldUnchanged:true,stockSynthetic:true}));}
});

test('same-current forged ticket cost/geometry and failing external policy cannot issue a debit',()=>{
 const s=start(),p=previewAuthority(s,newD,ctx);assert.ok(p.ok);const before=JSON.stringify(s);assert.equal(commitAuthority(s,{...p.ticket,cost:{...p.ticket.cost,bois:0}},ctx).ok,false);const q=structuredClone(p.ticket);q.preview.units[0].volumes.pop();assert.equal(commitAuthority(s,q,ctx).ok,false);assert.equal(commitAuthority(s,p.ticket,{...ctx,guard:()=>{throw Error('policy unavailable');}}).ok,false);assert.equal(JSON.stringify(s),before);
});
