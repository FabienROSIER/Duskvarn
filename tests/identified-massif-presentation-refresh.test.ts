import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actualCampPlacementReplat,campPlacementOptions as opts} from './identified-massif-camp-placement-fixture.ts';
import {createIdentifiedMassifCampPreparation} from '../src/adventure-massif-camp-preparation.ts';
import * as R from '../src/adventure-massif-runtime.ts';
import {saveIdentifiedExpedition} from '../src/adventure-codec.ts';
import {sameIdentifiedPair} from '../src/adventure-pair-store.ts';
test('actual latest Massif presentation refresh makes new real frame, invalidates quote without native movement or write; refuses forged and busy',async()=>{
 const f=await actualCampPlacementReplat(),m=f.m,row=m.row,source=saveIdentifiedExpedition(m.session),writes=f.db.writes.length,draws=f.rig.witnessCount(),frame=m.runtime.frameToken();
 try{
 const a=f.aim(m),quote=R.quoteMountedMassifCamp(m,'toit',a.x,a.y,Math.PI/4);assert.ok(quote.ok);if(!quote.ok)return;
 assert.equal(typeof R.refreshMountedMassifPresentation,'function','narrow authenticated presentation refresh required');
 assert.equal(R.refreshMountedMassifPresentation({...m}),false);assert.equal(f.rig.witnessCount(),draws);
 f.camera.zoom=1.1;f.camera.updateProjectionMatrix();assert.ok(R.refreshMountedMassifPresentation(m));
 assert.ok(m.current());assert.equal(m.runtime.frameToken(),frame,'native stage token unchanged; real host draw issued new presentation nonce');assert.equal(f.rig.witnessCount(),draws+1);assert.equal(saveIdentifiedExpedition(m.session),source);assert.equal(f.db.writes.length,writes);assert.ok(sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],row));assert.equal(createIdentifiedMassifCampPreparation(m,quote.quote,opts).offer(),null);
 const b=f.aim(m),next=R.quoteMountedMassifCamp(m,'toit',b.x,b.y,Math.PI/4);assert.ok(next.ok);if(!next.ok)return;
 const offer=createIdentifiedMassifCampPreparation(m,next.quote,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');assert.equal(R.refreshMountedMassifPresentation(m),false);assert.equal(f.rig.witnessCount(),draws+1);}finally{await offer.cancel();}
 assert.ok(m.current());assert.equal(saveIdentifiedExpedition(m.session),source);assert.equal(f.db.writes.length,writes);
 }finally{await f.close();}
});
