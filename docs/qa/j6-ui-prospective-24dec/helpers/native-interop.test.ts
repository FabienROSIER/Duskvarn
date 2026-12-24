/** Copy this exact file into tests/ of P1b 52b14b3, and copy the pure UI module
 * into src/. No edits to native authority or world. This is NOT runtime UI. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {worldPoint,type Terrain} from '../src/construction-mezzanine.ts';
import {createAuthority,previewAuthority,commitAuthority,refreshAuthority,authorityGeometry,type AuthorityState,type AuthorityContext,type AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {j6ReadOnlyQuote,j6AuthorityQuote,j6CampCards,j6PlanFacts} from '../src/construction-j6-ui.ts';
const flat:Terrain=()=>({y:2,dry:true});
const ctx:AuthorityContext={revision:1,terrain:flat,options:()=>({obstacles:[],permitted:()=>true}),guard:()=>true};
const init={serial:10,epoch:100,stock:{bag:{bois:100,pierre:50},atelier:{planche:30,corde:20}},legacy:{count:3,ids:['pose-1','pose-2']},player:{owner:'player',x:3.5,z:0,region:'home',atSea:false,bench2:true,occupation:null}};
test('P1a exact real native quote + candidate caps, independent members, paid cards and exact removal',()=>{
 const s0=createAuthority(init);assert.ok(s0.ok,s0.why);let s:AuthorityState=s0.state;
 const move=(x:number,z:number)=>{const r=refreshAuthority(s,{player:{...s.player,x,z}});assert.ok(r.ok,r.why);s=r.state;};
 const buy=(i:AuthorityIntent)=>{const raw=JSON.stringify(s);const q=previewAuthority(s,i,ctx);assert.ok(q.ok,q.why);const v=j6AuthorityQuote(q);assert.equal(v.status,'readonly');assert.equal(v.confirmEnabled,false);assert.deepEqual(v.lines.map(l=>l.amount),Object.values(q.ticket.cost));assert.equal(JSON.stringify(s),raw);const r=commitAuthority(s,q.ticket,ctx);assert.ok(r.ok,r.why);s=r.state;return v;};
 const d=buy({action:'new',kind:'D',pose:{x:0,z:0,a:0},mode:'fixed'});assert.deepEqual(d.candidate?.caps.map(c=>c.id),['deck-front-cap']);
 move(-3.3,-6.42);const l=buy({action:'add',refId:'j6-11',kind:'L',perimeter:'left'});assert.equal(l.candidate?.caps.length,3);
 move(2.1,-3.26);const h=buy({action:'add',refId:'j6-11',kind:'H'});assert.match(h.candidate?.connection??'',/isolé du sol/);assert.deepEqual(h.candidate?.caps.map(c=>c.id),['landing-low-cap']);
 move(-3.1,-3.82);const b=buy({action:'add',refId:'j6-11',kind:'B'});assert.deepEqual(b.candidate?.caps,[]);
 const geo=authorityGeometry(s,ctx);assert.ok(geo.ok,geo.why);const cards=j6CampCards(s.references,geo.plans,'player');assert.equal(cards.length,4);assert.ok(cards.every(c=>!c.confirmEnabled));assert.equal(cards[3].memberId,'pose-13');
 move(-3.3,-6.42);const reject=previewAuthority(s,{action:'remove',memberId:'pose-12'},ctx);assert.equal(reject.ok,false);assert.equal(j6AuthorityQuote(reject).reason,reject.why);assert.deepEqual(j6AuthorityQuote(reject).lines,[]);
 move(2.1,-3.26);const refund=buy({action:'remove',memberId:'pose-13'});assert.equal(refund.direction,'refund');assert.deepEqual(refund.lines.map(l=>l.amount),cards[3].invoice.map(l=>l.amount));assert.deepEqual(refund.candidate?.caps.map(c=>c.id),['deck-front-cap','landing-high-cap']);
});
function stand(s:g.State,p:g.P){Object.assign(s.player,p);g.discover(s);}
function camp(seed:number){const s=g.newWorld(seed);s.bag={bois:100,pierre:70,fibre:80,baies:0};assert.ok(g.craft(s).ok);assert.ok(g.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);for(let i=0;i<8;i++)assert.ok(g.assemble(s,'planche').ok);for(let i=0;i<6;i++)assert.ok(g.assemble(s,'corde').ok);assert.ok(g.assemble(s,'bench2').ok);return s;}
test('P1b real State 42/233 native D/L quote, unchanged save/serial, exact rejection with no quote',()=>{
 for(const [seed,p] of [[42,{x:1,z:-20,a:3*Math.PI/4}],[233,{x:-1,z:-10,a:Math.PI/2}]] as const){
  const s=camp(seed);
  for(const kind of ['D','L'] as const){
   stand(s,kind==='D'?worldPoint(p,3.5,0):worldPoint(p,-3.3,-6.42));
   const raw=g.serialize(s),a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok&&a.stock,a.why);
   const q=g.previewJ6NativeReadOnly(s,{kind,pose:p,mode:'toe',...(kind==='L'?{perimeter:'left'}:{})});assert.ok(q.ok&&q.quote,q.why);
   const v=j6ReadOnlyQuote(q,a.stock);assert.equal(v.status,'readonly');assert.equal(v.confirmEnabled,false);assert.deepEqual(v.lines.map(l=>l.amount),Object.values(q.quote.cost));assert.equal(v.datum,q.quote.datum);assert.equal(v.memberId,undefined);assert.equal(g.serialize(s),raw);
  }
  s.bag.bois=0;const raw=g.serialize(s),a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok&&a.stock,a.why);
  const q=g.previewJ6NativeReadOnly(s,{kind:'L',pose:p,mode:'toe',perimeter:'left'});assert.equal(q.ok,false);const v=j6ReadOnlyQuote(q,a.stock);assert.equal(v.reason,q.why);assert.deepEqual(v.lines,[]);assert.equal(g.serialize(s),raw);
 }
});
