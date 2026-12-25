import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {readClochesSession,saveClochesSession,futureClochesSession} from '../src/cloches-session.ts';
import {readCarnet,saveKey} from '../src/carnets-accueil.ts';
import {slotBytes,slotWriter,type SlotBytes} from '../src/carnet-ecriture.ts';
import {encodeAulnaieCarnet,AULNAIE_FIBRE_ID as ID,AULNAIE_RESOURCES_CAPABILITY as CAP} from '../src/aulnaie-ressources-codec.ts';
import {premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
import {journey,fixtureRivageApresApprentissage} from './arpenteur-fixture.ts';
import {fixtureMurFerrure} from './fours-fixture.ts';

const mod=await import('../src/aulnaie-ressources-lineage.ts').catch(e=>{
 if(e?.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('aulnaie-ressources-lineage.ts'))return null;
 throw e;
});
function api(){assert.ok(mod,'inspecteur de filiation C0 absent');return mod;}
const hex=async(raw:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
const nonceA='00112233445566778899aabbccddeeff',nonceB='ffeeddccbbaa99887766554433221100';
const f=(left:number,regrowAt?:number)=>({id:ID,left,...(regrowAt===undefined?{}:{regrowAt})});
type Family=ReturnType<typeof f>;
type Meta={owner:{id:string;origin:string;nonce:string};revision:number;previous:string};
const load=(file:string)=>readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8');
function route(seed:number){
 const s=premierAccostage(seed),w=(x:number,z:number)=>g.islandToWorld(seed,'shoal',{x,z});
 for(const p of [[0,11],[-1,17],[-1,24],[1,30],[1,33]])marcher(s,w(p[0],p[1]),.2);
 assert.equal(g.footInteraction(s).kind,'digue-aulnaie');assert.ok((g.act(s) as {ok:boolean}).ok);
 for(const p of [[1,34],[-15,34],[-15,31.55]])marcher(s,w(p[0],p[1]),.18);
 const site=w(-15,31.55);assert.ok(g.constructionGround(s,site.x,site.z)>=.36);
 assert.equal(s.player.hp,100);assert.equal(s.died,0);assert.equal(s.bag.fibre,0);
 assert.equal(g.reach(s),undefined);const raw=g.serialize(s);assert.equal(g.gather(s).ok,false);assert.equal(g.serialize(s),raw);assert.equal(g.serialize(g.restore(raw)!),raw);
 return raw;
}
const base42=route(42),base233=route(233);
function corpus(){
 const result=[base42,base233];
 for(const seed of [42,233]){
  result.push(saveClochesSession(journey(seed).session),saveClochesSession(fixtureRivageApresApprentissage(seed).session),fixtureMurFerrure(seed).raw,load('fours-apres-cite-'+seed+'.v7.json'));
 }
 result.push(load('aulnaie-lineage-window-v8.json'));
 return result;
}
// Test-only hypothetical wire fixtures. NOT a game activation API, not a
// transaction. No material, endurance, time or node is mutated by this encoder.
async function first(baseRaw:string,nonce=nonceA){
 const origin=await hex(baseRaw),owner={id:await hex(nonce+'\0'+origin),origin,nonce};
 return wire(baseRaw,f(3),{owner,revision:0,previous:origin});
}
function wire(baseRaw:string,family:Family,meta:Meta){
 const a=encodeAulnaieCarnet(baseRaw,family);assert.ok(a,'codec A historique accepte la fixture');
 return JSON.stringify({...JSON.parse(a),aulnaieLineage:meta});
}
async function next(prior:string,baseRaw:string,family:Family){
 const m=JSON.parse(prior).aulnaieLineage as Meta;
 return wire(baseRaw,family,{owner:m.owner,revision:m.revision+1,previous:await hex(prior)});
}
function mutate(raw:string,change:(j:any)=>void){const j=JSON.parse(raw);change(j);return JSON.stringify(j);}
function storage(pair:SlotBytes,neighborRaw=base233){
 const key=saveKey('1'),neighbor=saveKey('2'),m=new Map<string,string>();
 if(pair.raw!==null)m.set(key,pair.raw);if(pair.backup!==null)m.set(key+'-backup',pair.backup);m.set(neighbor,neighborRaw);
 let writes=0;
 const io={getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{writes++;m.set(k,v)}};
 return {io,key,neighbor,neighborRaw,writes:()=>writes,bytes:()=>slotBytes(io,key)};
}
const opt={lab:true} as const;

test('C0 : 11 vrais carnets .133, toutes versions et fenêtre II, old reader protège les deux ordres et les octets',async()=>{
 const a=api(),all=corpus();assert.equal(all.length,11);
 assert.equal(await hex(all.at(-1)!), '8503b76d018b19946139009a9c9227cbdbfce4c6ba864c5b5a831713ab601567');
 const old=globalThis.localStorage;
 try{for(const raw of all){
  const session=readClochesSession(raw);assert.ok(session?.world.shoalVisited);assert.equal(saveClochesSession(session),raw);
  assert.equal((await a.inspectAulnaieLineagePair({raw,backup:raw},opt)).status,'ordinary');
  const marked=await first(raw);
  assert.equal(futureClochesSession(marked),true);assert.equal(readClochesSession(marked),null);
  const q=await a.inspectAulnaieLineagePair({raw:marked,backup:raw},opt);assert.equal(q.status,'ordered');assert.equal(q.selectedRaw,marked);assert.equal(q.baseRaw,raw);assert.equal(q.canRotate,false);
  assert.equal((await a.inspectAulnaieLineagePair({raw:marked,backup:raw})).status,'protected');
  for(const pair of [{raw:marked,backup:raw},{raw,backup:marked}]){
   const p=storage(pair);Object.defineProperty(globalThis,'localStorage',{configurable:true,value:p.io});
   // Existing model entry explicitly ready: this must be the unknown marker,
   // not a false positive from the Window II model admission guard.
   const read=readCarnet('1',true,{guardedEntry:true,modelReady:true,shuttersReady:true});
   assert.equal(read.windowModelBlocked,false);assert.equal(read.shuttersModelBlocked,false);
   assert.equal(read.future,true);assert.equal(read.state,null);assert.equal(read.selectedRaw,null);
   assert.equal(read.canRotate(pair.raw),false);assert.equal(p.writes(),0);
   assert.deepEqual(p.bytes(),pair);assert.equal(p.io.getItem(p.neighbor),p.neighborRaw);
  }
 }}finally{if(old===undefined)delete (globalThis as any).localStorage;else Object.defineProperty(globalThis,'localStorage',{configurable:true,value:old});}
});

test('C0 : le propriétaire initial est ancré au secours exact; copie isolée/identique reste read-only',async()=>{
 const a=api(),p=await first(base42),q=await first(base42,nonceB);
 assert.notEqual(p,q);
 assert.equal((await a.inspectAulnaieLineagePair({raw:p,backup:base42},opt)).status,'ordered');
 for(const pair of [{raw:p,backup:null},{raw:null,backup:p},{raw:p,backup:p}]){
  const v=await a.inspectAulnaieLineagePair(pair,opt);assert.equal(v.status,'readonly');assert.equal(v.canRotate,false);
 }
 for(const pair of [{raw:base42,backup:p},{raw:p,backup:base233},{raw:p,backup:q},{raw:mutate(p,j=>j.aulnaieLineage.owner.id='0'.repeat(64)),backup:base42}]){
  const v=await a.inspectAulnaieLineagePair(pair,opt);assert.equal(v.status,'protected');assert.equal(v.selectedRaw,null);
 }
});

test('C0 : seul le successeur exact de même owner et de révision consécutive est ordonné, replay/fork refusés',async()=>{
 const a=api(),p=await first(base42),n=await next(p,base42,f(2)),m=await next(n,base42,f(1));
 for(const [now,previous] of [[n,p],[m,n]])assert.equal((await a.inspectAulnaieLineagePair({raw:now,backup:previous},opt)).status,'ordered');
 const branch=await next(p,base42,f(3)),other=await first(base42,nonceB);
 const jump=mutate(n,j=>j.aulnaieLineage.revision+=1);
 for(const pair of [{raw:n,backup:branch},{raw:m,backup:p},{raw:p,backup:n},{raw:jump,backup:p},{raw:n,backup:other},{raw:mutate(n,j=>j.aulnaieLineage.previous='0'.repeat(64)),backup:p},{raw:await next(p,base233,f(2)),backup:p}]){
  const v=await a.inspectAulnaieLineagePair(pair,opt);assert.equal(v.status,'protected');assert.equal(v.canRotate,false);
 }
});

test('C0 : compte unitaire et frontière de 900 vérifiés sur horloge native, pas de recharge prématurée',async()=>{
 const a=api(),p=await first(base42),two=await next(p,base42,f(2)),one=await next(two,base42,f(1));
 const s=readClochesSession(base42)!;const t=s.world.t,at=t+900;
 const depleted=await next(one,base42,f(0,at));
 assert.equal((await a.inspectAulnaieLineagePair({raw:depleted,backup:one},opt)).status,'ordered');
 for(const [prior,proposal] of [[p,await next(p,base42,f(1))],[one,await next(one,base42,f(0,at-.25))],[depleted,await next(depleted,base42,f(3))],[two,await next(two,base42,f(3))]]){
  assert.equal((await a.inspectAulnaieLineagePair({raw:proposal,backup:prior},opt)).status,'protected');
 }
 // Read-only clock probe on a reconstructed world. The exact existing
 // offshore-clock path advances the common native clock, not wall time.
 // No claim of actual expedition or harvested/respawned object.
 while(s.world.t<at-.25)g.stepOffshoreClock(s.world,Math.min(.25,at-.25-s.world.t));
 const tooSoon=await next(depleted,saveClochesSession(s),f(3));
 assert.ok(s.world.t<at);assert.equal((await a.inspectAulnaieLineagePair({raw:tooSoon,backup:depleted},opt)).status,'protected');
 g.stepOffshoreClock(s.world,.25);assert.ok(s.world.t>=at);
 const dueRaw=saveClochesSession(s),due=await next(depleted,dueRaw,f(3));
 assert.equal((await a.inspectAulnaieLineagePair({raw:due,backup:depleted},opt)).status,'ordered');
 assert.equal((await a.inspectAulnaieLineagePair({raw:await next(due,base42,f(2)),backup:due},opt)).status,'protected','clock reversal');
 assert.equal(s.world.bag.fibre,0,'le banc de filiation ne récolte rien');
 assert.equal(g.serialize(g.restore(base42)!),base42);
});

test('C0 : marqueur/metadata mal formés, ancien A isolé, champ réservé et JSON dupliqué restent protégés',async()=>{
 const a=api(),p=await first(base42);
 const oldA=encodeAulnaieCarnet(base42,f(3))!;
 const escapedTrace='{"\\u0061ulnaieLineage":';
 const cases=[escapedTrace,escapedTrace+' '.repeat(170001),'[\"\\u0061ulnaieLineage\"]',oldA,mutate(p,j=>delete j.requires),mutate(p,j=>j.requires.push(CAP)),mutate(p,j=>delete j.aulnaieLineage),mutate(p,j=>j.aulnaieLineage.revision=-1),mutate(p,j=>j.aulnaieLineage.extra=true),mutate(p,j=>j.aulnaieLineage.owner.nonce='x'),mutate(p,j=>j.aulnaieResources.left=4),mutate(base42,j=>j.aulnaieLineage={}),p.slice(0,-1)+',"aulnaieLineage":'+JSON.stringify(JSON.parse(p).aulnaieLineage)+'}',mutate(p,j=>j.requires[j.requires.length-1]='aulnaie-ressources.v999')];
 for(const raw of cases){
  const v=await a.inspectAulnaieLineagePair({raw,backup:base42},opt);assert.equal(v.status,'protected',raw.slice(0,80));assert.equal(v.canRotate,false);assert.equal(v.selectedRaw,null);
 }
});

test('C0 : vrai slotWriter compare-and-swap sur Map hypothétique, ancien writer et branche concurrente ne dupliquent rien',async()=>{
 const a=api(),p=await first(base42),nextRaw=await next(p,base42,f(2)),fork=await next(p,base42,f(3));
 const initial={raw:p,backup:base42},mem=storage(initial);
 const writer=slotWriter(mem.key,mem.bytes()),stale=slotWriter(mem.key,mem.bytes());
 assert.equal((await a.inspectAulnaieLineagePair(initial,opt)).status,'ordered');
 assert.equal((await a.inspectAulnaieLineagePair({raw:nextRaw,backup:p},opt)).status,'ordered');
 // Explicit fictional test-only approval to exercise real byte CAS. Actual
 // game cannot enter this path: its readCarnet rejects the retained token.
 assert.equal(writer.write(mem.io,nextRaw,raw=>raw===p),true);assert.deepEqual(mem.bytes(),{raw:nextRaw,backup:p});
 assert.equal(mem.writes(),2);assert.equal(stale.write(mem.io,fork,()=>true),false);assert.equal(stale.changed(mem.io),true);
 assert.equal(mem.writes(),2);assert.deepEqual(mem.bytes(),{raw:nextRaw,backup:p});
 assert.equal(mem.io.getItem(mem.neighbor),mem.neighborRaw);
 assert.equal((await a.inspectAulnaieLineagePair({raw:fork,backup:nextRaw},opt)).status,'protected');
 assert.equal((await a.inspectAulnaieLineagePair(mem.bytes())).status,'protected');
});
