import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync,mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
import {readNativeDentSave,saveExpedition,readExpeditionSave} from '../src/expedition-save.ts';
import {presentationNativeDent} from '../src/expedition-dent.ts';
import {dentAssetBarrier,guardedDentFrame} from '../src/dent-render-guard.ts';
import {isNight} from '../src/world.ts';
test('Dent diagnostic fixtures regenerate byte-exact from actual native trajectories and cross local guard',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dent-fixture-')),file=join(dir,'fixtures.json');
 try{const raw=readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8');
  const gen=new URL('../experiments/dent-render-lab/generate-fixtures.ts',import.meta.url);execFileSync(process.execPath,['--experimental-strip-types',gen.pathname,file]);assert.equal(readFileSync(file,'utf8'),raw);
  for(const f of JSON.parse(raw)){
   assert.equal(readExpeditionSave(f.source).kind,'legacy');assert.equal(readExpeditionSave(f.backup).kind,'legacy');
   for(const key of ['quay','refuge','refugeDay','refugeNight','approachDay','approachNight','approachGate']){
    const r=readNativeDentSave(f[key]);assert.ok(r.kind==='composite');assert.equal(saveExpedition(r.session),f[key]);assert.equal(r.session.cloches.world.died,0);
    if(key.endsWith('Night'))assert.ok(isNight(r.session.cloches.world.t));
    if(key.endsWith('Day'))assert.equal(isNight(r.session.cloches.world.t),false);
    if(key.startsWith('approach'))assert.equal(presentationNativeDent(r.session)!.exposure.covered,false);
   }
   const r=readNativeDentSave(f.approachGate);assert.ok(r.kind==='composite');const loading={seed:f.seed,model:'chargement' as const};
   assert.equal(dentAssetBarrier(r.session,loading),false);guardedDentFrame(r.session,loading,.25,{steer:0,throttle:0},f.gateDir);assert.equal(dentAssetBarrier(r.session,loading),true);
   const frozen=saveExpedition(r.session);guardedDentFrame(r.session,{...loading,model:'indisponible'},.25,{steer:0,throttle:0},f.gateDir);assert.equal(saveExpedition(r.session),frozen);
  }
 }finally{rmSync(dir,{recursive:true,force:true});}
});
