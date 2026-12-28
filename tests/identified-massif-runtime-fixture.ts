/** Real Dent gate -> native D2 candidate -> actual durable D3 target -> actual canonical D4a mounted owner. No synthetic owner, no direct row/session mutation. */
import assert from 'node:assert/strict';
import {mountedMassifGate,massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {createIdentifiedMassifPreparation} from '../src/adventure-massif-preparation.ts';
import {mountPreparedIdentifiedMassif} from '../src/adventure-massif-runtime.ts';
import {catalogueDatabase} from '../src/adventure-storage.ts';
export const massifRuntimeFixtureOptions={urls:massifFixtureUrls,timeout:12000};
export async function mountedMassifRuntime(options?:Parameters<typeof mountedMassifGate>[0]){
 const f=await mountedMassifGate(options),offer=createIdentifiedMassifPreparation(f.owner,massifRuntimeFixtureOptions).offer();assert.ok(offer);
 let mounted:Awaited<ReturnType<typeof mountPreparedIdentifiedMassif>>|undefined;
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared',p.kind==='prepared'?'prepared':p.reason);if(p.kind!=='prepared')throw Error('prep');const r=await f.massif.deriveDent(p.ticket,p.prepared);assert.equal(r.kind,'committed',r.kind==='committed'?'committed':r.reason);if(r.kind!=='committed')throw Error('commit');mounted=await mountPreparedIdentifiedMassif(r,p.ticket,p.prepared,massifRuntimeFixtureOptions);assert.equal(mounted.kind,'mounted',mounted.kind==='mounted'?'mounted':mounted.reason);if(mounted.kind!=='mounted')throw Error('mount');
 const owner=mounted.owner;return {...f,m:owner,genesis:r.row,dentOwner:f.owner,sourceRow:f.owner.row,name:catalogueDatabase('identified','massif',f.massif.profile)!,async close(){await owner.abandon();await offer.cancel();await f.close();}};
 }catch(e){if(mounted?.kind==='mounted')await mounted.owner.abandon();await offer.cancel();await f.close();throw e;}
}
