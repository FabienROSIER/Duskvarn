export function makeAlpineProofCodec({a1,legacy,privateCore,alpine,moulin}){
 const DENT='dent-nav.v1',MASSIF='massif-nav.v1',MOULIN='moulin-relais.v1',PRIVATE_DENT='dent-nav.rebuild1';
 const MASSIF_KEYS=['massif','sled','camp','assises','chantier','anchor','combe'];
 const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const exact=(x,k)=>record(x)&&Object.keys(x).length===k.length&&k.every(a=>Object.hasOwn(x,a));
 const subset=(x,k)=>record(x)&&Object.keys(x).every(a=>k.includes(a));
 const fail=(kind,raw)=>({kind,raw});
 function strip(core){
  const c={...core};delete c.dentEngaged;delete c.dentSeen;
  if(c.excursion?.kind==='dent')delete c.excursion;
  return c;
 }
 function pack(prior,modules){
  return JSON.stringify({version:11,requires:modules.massif?[DENT,MASSIF]:[DENT],prior,modules:modules.massif?{dent:modules.dent,massif:modules.massif}:{dent:modules.dent}});
 }
 function privateDent(prior,data){
  if(!subset(data,['seen','excursion']))return null;
  const p=JSON.parse(prior);
  const v=JSON.stringify({...p,version:10,requires:[...(p.requires??[]),PRIVATE_DENT],dent:{prior:p.cloches?.prior??p.version,...data}});
  const read=privateCore.readClochesSession(v);if(!read||privateCore.saveClochesSession(read)!==v)return null;
  if(privateCore.saveClochesSession(strip(read))!==prior)return null;
  return {raw:v,session:read};
 }
 function privateMassif(dent,data){
  if(!subset(data,MASSIF_KEYS)||!Object.hasOwn(data,'combe')||data.anchor?.method==='fer')return null; // reserved ledger requires separate proof
  const tokens=[...(data.massif?['massif-nav.rebuild1','massif-profile.rebuild1']:[]),...(data.sled?['massif-sled.rebuild1']:[]),...(data.camp?['massif-camp.rebuild1']:[]),...(data.assises?['massif-assises.lab1']:[]),...(data.chantier?['massif-old-yard.lab1']:[]),...(data.anchor?['massif-snow-anchor.lab1']:[]),...(data.combe?['massif-combe.lab1']:[])];
  const ordered=Object.fromEntries(MASSIF_KEYS.filter(k=>Object.hasOwn(data,k)).map(k=>[k,data[k]]));
  const raw=JSON.stringify({version:105,requires:tokens,native:dent.raw,...ordered});
  const session=alpine.readMassifSession(raw);
  if(!session||alpine.saveMassifSession(session)!==raw)return null;
  return {raw,session};
 }
 function inspectProof(raw){
  if(typeof raw!=='string'||new TextEncoder().encode(raw).length>400000)return fail('invalid',raw);
  try{
   const j=JSON.parse(raw);
   if(!exact(j,['version','requires','prior','modules'])||j.version!==11||!Array.isArray(j.requires)||!record(j.modules))return fail('invalid',raw);
   const frame=a1.legacyFrame(j.prior);if(!frame)return fail('prior-refused',raw);
   if(j.requires.includes(MOULIN)||Object.hasOwn(j.modules,'moulin')){
     const x=j.modules.moulin;
     if(!exact(x,['schema','data'])||x.schema!==1||x.data!==null&&!moulin.validMoulinMachine(frame.session.world,x.data))return fail('conflicting-moulin',raw);
     return fail('coexist-unproven',raw);
   }
   const hasMassif=Object.hasOwn(j.modules,'massif'),req=hasMassif?[DENT,MASSIF]:[DENT];
   if(JSON.stringify(j.requires)!==JSON.stringify(req)||!exact(j.modules,hasMassif?['dent','massif']:['dent']))return fail('unsupported',raw);
   const d=j.modules.dent;
   if(!exact(d,['schema','data'])||d.schema!==1)return fail('invalid',raw);
   const reconstructed=privateDent(j.prior,d.data);if(!reconstructed)return fail('dent-refused',raw);
   if(!hasMassif){if(pack(j.prior,j.modules)!==raw)return fail('invalid',raw);return {kind:'dent-proof',raw,prior:j.prior,privateRaw:reconstructed.raw,session:reconstructed.session,active:reconstructed.session.excursion?.kind==='dent'?'dent':reconstructed.session.excursion?'cloches':'world'};}
   const m=j.modules.massif;
   if(!exact(m,['schema','data'])||m.schema!==1)return fail('invalid',raw);
   if(m.data?.anchor?.method==='fer')return fail('reservation-unproven',raw);
   const whole=privateMassif(reconstructed,m.data);if(!whole)return fail('massif-refused',raw);
   if(pack(j.prior,j.modules)!==raw)return fail('invalid',raw);
   // No separate world or clock in module data; verify the one world can reconstruct same prior.
   if(privateCore.saveClochesSession(strip(whole.session.core))!==j.prior)return fail('prior-mismatch',raw);
   return {kind:'alpine-proof',raw,prior:j.prior,privateRaw:whole.raw,session:whole.session,active:whole.session.massif?.trip?'massif':whole.session.core.excursion?.kind==='dent'?'dent':whole.session.core.excursion?'cloches':'world'};
  }catch{return fail('invalid',raw);}
 }
 function partitionFixture(raw,fixtureOnly=false){
  if(fixtureOnly!==true)return {ok:false,why:'proof-only'};
  try{
   const outer=JSON.parse(raw),hasMassif=outer.version===105;
   if(!hasMassif&&outer.version!==10)return {ok:false,why:'unsupported-lab-format'};
   if(hasMassif&&outer.anchor?.method==='fer')return {ok:false,why:'reservation-unproven'};
   const state=hasMassif?alpine.readMassifSession(raw):privateCore.readClochesSession(raw);
   if(!state||(hasMassif?alpine.saveMassifSession(state):privateCore.saveClochesSession(state))!==raw)return {ok:false,why:'private-source-refused'};
   const core=hasMassif?state.core:state;
   const prior=privateCore.saveClochesSession(strip(core));
   if(!a1.legacyFrame(prior))return {ok:false,why:'prior-refused'};
   const inner=hasMassif?JSON.parse(outer.native):outer;
   const {prior:ignored,...dentData}=inner.dent;
   const modules={dent:{schema:1,data:dentData}};
   if(hasMassif){const {version,requires,native,...m}=outer;modules.massif={schema:1,data:m};}
   const candidate=pack(prior,modules),read=inspectProof(candidate);
   if(!['alpine-proof','dent-proof'].includes(read.kind)||read.privateRaw!==raw)return {ok:false,why:'exact-reconstitution-failed:'+read.kind};
   if(a1.inspect(candidate).kind!=='future')return {ok:false,why:'stable-must-still-refuse'};
   return {ok:true,raw:candidate,source:raw,prior,active:read.active};
  }catch{return {ok:false,why:'invalid'};}
 }
 return {partitionFixture,inspectProof};
}
