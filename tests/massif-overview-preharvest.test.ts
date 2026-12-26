import {test} from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync} from 'node:fs';
import {readNativeMassifCampSave,saveExpedition} from '../src/expedition-save.ts';import {presentationNativeMassif} from '../src/expedition-massif.ts';import {combeGeometry} from '../src/expedition-massif-camp.ts';
const fixture=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
for(const seed of [317,42])test('Vue montagne pré-récolte '+seed+' : vraie marche depuis quai, ressources et stock exacts, aucun téléport',async()=>{
 const path=new URL('../experiments/alpine-overview-130/preharvest.ts',import.meta.url);assert.ok(existsSync(path),'route diagnostic native pré-récolte absente');const {walkPreharvest}=await import(path.href);
 const raw=fixture[seed+'-quay'],r=readNativeMassifCampSave(raw);assert.equal(r.kind,'composite');assert.ok('session'in r);const v=presentationNativeMassif(r.session)!;
 const start=v.player,w=r.session.cloches.world,died=w.died,time=w.t,nodes=JSON.stringify(r.session.massifCamp!.nodes),bag=JSON.stringify(w.bag),buildings=JSON.stringify(w.buildings),atelier=JSON.stringify(w.atelier);
 const proof=walkPreharvest(r.session);const end=presentationNativeMassif(r.session)!;const g=combeGeometry(v.site);
 assert.equal(proof.steps,seed===317?1391:1487);assert.ok(Math.hypot(end.player.x-g.center.x,end.player.z-g.center.z)<.11);assert.ok(Math.hypot(start.x-end.player.x,start.z-end.player.z)>70);assert.ok(end.site.standable(end.player));
 assert.equal(w.died,died);assert.equal(w.player.hp,100);assert.equal(JSON.stringify(w.bag),bag);assert.equal(JSON.stringify(w.buildings),buildings);assert.equal(JSON.stringify(w.atelier),atelier);assert.equal(JSON.stringify(r.session.massifCamp!.nodes),nodes);assert.deepEqual(r.session.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);
 assert.ok(Math.abs(w.t-time-proof.elapsed)<1e-7);assert.ok(Math.abs(proof.elapsed-(seed===317?31.6833333333:33.2833333333))<1e-7);const bytes=saveExpedition(r.session),rr=readNativeMassifCampSave(bytes);assert.equal(rr.kind,'composite');assert.ok('session'in rr);assert.equal(saveExpedition(rr.session),bytes);
});
