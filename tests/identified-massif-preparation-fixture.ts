import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as D from '../src/adventure-dent-preparation.ts';
import * as P from '../src/adventure-pair-store.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {readNativeMassifCampSave,saveExpedition} from '../src/expedition-save.ts';
import {nativeMassifPassage} from '../src/expedition-massif.ts';
import {encodeIdentityEnvelope,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {installAlpineImageShim} from './alpine-image-shim.ts';
import {PairBoundary,U} from './identified-dent-mount-fixture.ts';
import manifest from '../src/alpine-assets.contract.json' with {type:'json'};
import {catalogueDatabase} from '../src/adventure-storage.ts';
const fixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
export const massifFixtureUrls=Object.fromEntries(Object.entries(manifest).map(([k,v])=>[k,'data:model/gltf-binary;base64,'+readFileSync(new URL('../'+v.path,import.meta.url)).toString('base64')]));
export async function mountedMassifGate(paid?:{raw?:string;provider:import('../src/expedition-j6-codec.ts').ExpeditionCodecProvider}){const db=new PairBoundary(),r=readNativeMassifCampSave(fixtures['42-sea']);assert.equal(r.kind,'composite');assert.ok('session'in r);const gateRaw=saveExpedition({...r.session,massif:undefined,massifCamp:undefined,massifChantier:undefined});const raw=paid?.raw??gateRaw,profile=paid?.raw?'j6-lab':'production',provider=paid?.provider??(()=>({})),uuid=U[0],identity:Identity={adventureId:uuid,stage:'dent',stageId:stageIdFor(uuid,'dent'),parent:{relation:'dent',adventureId:uuid,stageId:stageIdFor(uuid,'ordinary'),evidence:{kind:'ordinary-pair',digest:'a'.repeat(64),selected:'primary',revision:null}}};
 const row=await P.prepareIdentifiedDentGenesis(encodeIdentityEnvelope(identity,raw),profile,provider);assert.ok(row);const dentDBName=catalogueDatabase('identified','dent',profile)!;db.putFixture(dentDBName,[row]);const dent=P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(db.factory,profile,'dent'),provider),massif=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(db.factory,profile,'massif'),provider);
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),host=createCanonicalAlpineHost(rig,{timeout:12000}),resume=D.createIdentifiedDentResume(dent,massif,host,{urls:massifFixtureUrls,timeout:12000,codec:provider});const out=await resume.open(row,true);assert.equal(out.kind,'mounted',out.kind==='mounted'?'mounted':out.reason);if(out.kind!=='mounted')throw Error('resume');assert.ok(nativeMassifPassage(out.owner.session));return {db,dent,massif,dentDBName,shim,owner:out.owner,rig,host,async close(){await out.owner.abandon();host.dispose();rig.dispose();shim.restore();}};}
