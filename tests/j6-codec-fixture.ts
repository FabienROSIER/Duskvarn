/** Synthetic codec fixture assembled from genuine native quote and P1a pure
 * transaction result. It is NOT a native J6 paid action or playable save. */
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {createAuthority,previewAuthority,commitAuthority,type AuthorityContext,type AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {legacyBuildingShore} from '../src/rive-ouvrages.ts';
export const P42={x:1,z:-20,a:3*Math.PI/4};
export function stand(s:g.State,p:g.P){Object.assign(s.player,p);g.discover(s);}
export function campJ6(seed=42,retained:g.Building[]=[],serial=0){const s=g.newWorld(seed);s.buildings=structuredClone(retained);s.serial=serial;s.bag={bois:100,pierre:70,fibre:80,baies:0};assert.ok(g.craft(s).ok);assert.ok(g.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);for(let i=0;i<12;i++)assert.ok(g.assemble(s,'planche').ok);for(let i=0;i<8;i++)assert.ok(g.assemble(s,'corde').ok);assert.ok(g.assemble(s,'bench2').ok);return s;}
export function addFixtureJ6(s:g.State,kind:'D'|'L'='D',p=P42,independent=false,mode:'toe'|'fixed'='toe'){
 stand(s,kind==='D'?worldPoint(p,3.5,0):worldPoint(p,-3.3,-6.42));const native=g.previewJ6NativeReadOnly({...s,j6:undefined},{kind,pose:p,mode,...(kind==='L'?{perimeter:'left' as const}:{})});assert.ok(native.ok,native.why);const audit=g.auditJ6NativeReadOnly(s);assert.ok(audit.ok&&audit.stock&&audit.legacy);
 const snap=createAuthority({epoch:0,serial:s.serial,stock:audit.stock,legacy:audit.legacy,player:{owner:'player',x:s.player.x,z:s.player.z,region:'home',atSea:false,bench2:true,occupation:null}});assert.ok(snap.ok);const context:AuthorityContext={revision:0,terrain:(x,z)=>{const y=g.constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};},options:()=>({obstacles:[],permitted:(x,z)=>{const q={x,z};return legacyBuildingShore(q)==='home'&&g.dist(q,s.chart.docks.home.land)>=4.4&&g.dist(q,s.shelter)>=4&&g.dist(q,s.ruins)>=3&&g.dist(q,s.rack)>=3&&!s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&g.dist(n,q)<1.17);}}),guard:()=>true};
 const state={...snap.state,references:s.j6?.references??[]};const intent:AuthorityIntent=s.j6?.references.length&&!independent?{action:'add',refId:s.j6.references[0].reference.id,kind,...(kind==='L'?{perimeter:'left'}:{})}:{action:'new',kind,pose:p,mode,...(kind==='L'?{perimeter:'left'}:{})};const quote=previewAuthority(state,intent,context);assert.ok(quote.ok,quote.why);assert.deepEqual(quote.ticket.cost,native.quote?.cost);assert.equal(quote.ticket.memberId,native.quote?.memberId);const result=commitAuthority(state,quote.ticket,context);assert.ok(result.ok,result.why);
 // Fixture-only transcript of the pure result; no world.place(J6) exists.
 s.j6={version:1,references:structuredClone(result.state.references)};s.serial=result.state.serial;Object.assign(s.bag,result.state.stock.bag);Object.assign(s.atelier!,result.state.stock.atelier);
 return s;
}
