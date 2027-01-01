// Run from candidate root: node --experimental-strip-types docs/audit-155-1jan/audit-historical-corpus.mjs /path/to/clean-public-155-checkout
// Uses only committed fixture copies in memory, no production storage or admission authority.
import {readdirSync,readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const base=resolve(process.argv[2]??'');
const candidate=process.cwd();
assert.notEqual(base,candidate);
const load=(root,name)=>import(pathToFileURL(join(root,'src',name)).href);
const [old,newer,oldMenu,newMenu,id,oldDest,newDest]=await Promise.all([
 load(base,'cloches-session.ts'),load(candidate,'cloches-session.ts'),load(base,'carnets-accueil.ts'),load(candidate,'carnets-accueil.ts'),
 load(candidate,'adventure-identity.ts'),load(base,'verified-resume-destination.ts'),load(candidate,'verified-resume-destination.ts')
]);
const dir=join(candidate,'tests/fixtures');
const files=readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.json')).sort();
const corpus=[];
const isSave=o=>o&&typeof o==='object'&&Number.isInteger(o.version)&&Number.isInteger(o.seed)&&o.player&&o.bag;
function extract(o,label,lexical){
 if(isSave(o)){corpus.push({label,raw:lexical??JSON.stringify(o)});return;}
 if(typeof o==='string'){try{const p=JSON.parse(o);if(isSave(p))extract(p,label,o);}catch{}return;}
 if(o&&typeof o==='object')for(const [k,v] of Object.entries(o))extract(v,label+':'+k);
}
for(const f of files){const raw=readFileSync(join(dir,f),'utf8');extract(JSON.parse(raw),f,raw);}
const options={j6LiveLabCodec:true},entry={guardedEntry:true,modelReady:true,shuttersReady:true,j6LiveLabCodec:true};
const observed=[];
let admitted=0,unreadable=0,canonicalChanges=0,identities=0;const destinations={},unreadableLabels=[];
for(const {label,raw} of corpus){
 const before=old.readClochesSession(raw,options),after=newer.readClochesSession(raw,options);
 assert.equal(!!after,!!before,label+' admission changed');
 if(!after){unreadable++;unreadableLabels.push(label);continue;}
 admitted++;
 const a=old.saveClochesSession(before),b=newer.saveClochesSession(after);assert.equal(b,a,label+' canonical bytes changed');
 if(b!==raw)canonicalChanges++;
 const d=oldDest.ordinaryResumeDestination(before);assert.equal(newDest.ordinaryResumeDestination(after),d,label+' destination changed');destinations[d]=(destinations[d]??0)+1;
 const again=newer.readClochesSession(b,options);assert.ok(again,label+' canonical unreadable');assert.equal(newer.saveClochesSession(again),b,label+' canonical unstable');
 const uuid='00000000-0000-4000-8000-'+String(admitted).padStart(12,'0'),identity={adventureId:uuid,stage:'ordinary',stageId:'o-'+uuid,parent:null};
 const envelope=id.encodeIdentityEnvelope(identity,raw),bound=newer.readIdentifiedClochesSession(envelope,options);
 assert.ok(bound,label+' identified decode');assert.equal(newer.saveIdentifiedClochesSession(bound,()=>options),envelope,label+' original envelope changed');
 assert.equal(newer.readClochesSession(envelope,options),null,label+' legacy accepts identity');assert.equal(newer.readIdentifiedClochesSession(raw,options),null,label+' identified accepts legacy raw');identities++;
 const one=newMenu.readCarnetBytes({raw,backup:null},true,entry,true);if(one.selectedRaw===raw&&one.canRotate(raw))observed.push({label,raw,seed:after.world.seed,envelope});
}
let sameSeedUnchanged=0,crossSeedProtected=0,previouslyPermissive=0,identifiedMixedProtected=0;
const signature=q=>JSON.stringify([q.future,q.divergent,q.selectedRaw,q.canRotate(q.bytes.raw??''),q.canRotate(q.bytes.backup??''),q.candidates.map(c=>[c.source,c.raw])]);
// Deterministic bounded pair coverage: every qualified fixture appears in
// both positions, with itself, one other same-seed snapshot when available,
// and representatives of up to two different seeds; no quadratic CI work.
console.log(JSON.stringify({phase:'single-records',files:files.length,records:corpus.length,admitted,unreadable,canonicalChanges,identities,destinations,qualifiedMenuSingles:observed.length}));
const pairs=new Set();
function add(i,j){pairs.add(i+':'+j);pairs.add(j+':'+i);}
for(const [i,a] of observed.entries()){
 add(i,i);
 const same=observed.findIndex((b,j)=>j!==i&&b.seed===a.seed);
 if(same>=0)add(i,same);
 const others=new Map();
 for(const [j,b] of observed.entries())if(b.seed!==a.seed&&!others.has(b.seed))others.set(b.seed,j);
 for(const j of [...others.values()].slice(0,2))add(i,j);
}
for(const pairKey of pairs){
 const [i,j]=pairKey.split(':').map(Number),a=observed[i],b=observed[j];
 const pair={raw:a.raw,backup:b.raw};
 const before=oldMenu.readCarnetBytes(pair,true,entry,true),after=newMenu.readCarnetBytes(pair,true,entry,true);
 if(a.seed===b.seed){assert.equal(signature(after),signature(before),a.label+' / '+b.label+' same-seed selection changed');sameSeedUnchanged++;}
 else {assert.equal(after.divergent,true,a.label+' / '+b.label+' divergent');assert.equal(after.selectedRaw,null);assert.equal(after.state,null);assert.equal(after.canRotate(a.raw),false);assert.equal(after.canRotate(b.raw),false);assert.deepEqual(after.bytes,pair);crossSeedProtected++;if(before.selectedRaw!==null&&before.canRotate(before.selectedRaw))previouslyPermissive++;}
 if(a.envelope!==b.envelope){
  const pair12={raw:a.envelope,backup:b.envelope},q=newMenu.readIdentifiedCarnetBytes(pair12,entry,true);assert.equal(q.preserve,true);assert.equal(q.selectedRaw,null);assert.equal(q.canRotate(a.envelope),false);assert.deepEqual(q.bytes,pair12);identifiedMixedProtected++;
 }
}
console.log(JSON.stringify({files:files.length,records:corpus.length,admitted,unreadable,unreadableLabels,canonicalChanges,identities,destinations,qualifiedMenuSingles:observed.length,pairs:pairs.size,sameSeedUnchanged,crossSeedProtected,previouslyPermissive,identifiedMixedProtected},null,2));
