import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act,footInteraction,islandToWorld,newWorld,restore,serialize,useCarrelet,worldCarreletStatus} from '../src/world.ts';
import {archipelagoSheet,shoreRelays} from '../src/carnet.ts';
import {auCarreletVierge,premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
const saves=JSON.parse(readFileSync(new URL('./fixtures/relais-bac-retour.v5.json',import.meta.url),'utf8'));
for(const seed of [42,233]){
  test('le carrelet cassé distingue le bloc et le défilé bas sans geste forcé : '+seed,()=>{
    const s=auCarreletVierge(seed),before=serialize(s),foot=footInteraction(s);
    assert.equal(foot.kind,'none');assert.equal(foot.label,'Agir');
    assert.match(foot.hint,/bloc taillé.*réserve haute/i);assert.match(foot.hint,/défilé bas.*est/i);
    assert.equal(serialize(s),before);assert.doesNotMatch(foot.hint,/Aiguilles|Cité|Duskvarn/);
    assert.equal(shoreRelays(s)?.[1].defile,undefined);
    // Le terrain est vraiment accessible avant toute pêche, hache ou visite de stèle.
    for(const [x,z] of [[-19,0],[-9,1.6],[0,0],[8,-.6],[18,0],[21,seed%2===0?3:-3]]){
      marcher(s,islandToWorld(seed,'shoal',{x,z}),.6);
    }
    assert.equal(footInteraction(s).kind,'service-aiguilles');assert.equal(s.axe||s.visits.ruins,false);
    assert.equal(s.carrelet,undefined);assert.equal(s.player.hp,100);
  });
  test('folio du Goulet connu seul, après le retour : '+seed,()=>{
    const fresh=premierAccostage(seed);assert.equal(shoreRelays(fresh)?.[1].defile,undefined);
    assert.equal(footInteraction(fresh).kind,'boat');assert.doesNotMatch(footInteraction(fresh).hint,/défilé/);
    for(const mode of ['charge','vide']){
      const bytes=JSON.stringify(saves[seed][mode]),s=restore(bytes)!;
      const map=archipelagoSheet(s)!,relays=shoreRelays(s)!;
      assert.equal(relays[0].defile,undefined);assert.equal(relays[1].defile,true);
      assert.equal(map.marks.some(m=>m.id==='cite'),false);assert.equal(serialize(s),bytes);
      assert.equal(footInteraction(s).kind,'boat');assert.notEqual(act(s),'voile');
      assert.equal(shoreRelays(s),null);
    }
    assert.equal(shoreRelays(newWorld(seed)),null);
  });
  test('sans changer les gestes déjà effectués ni le nom des destinations : '+seed,()=>{
    const s=auCarreletVierge(seed),c=worldCarreletStatus(s)!;
    marcher(s,s.shoal.lee,.7);marcher(s,c.site.block,1.05);assert.equal(footInteraction(s).kind,'carrelet');
    assert.ok(useCarrelet(s,'lift').ok);marcher(s,s.shoal.lee,.7);marcher(s,c.site.lever,1.7);
    assert.ok(useCarrelet(s,'install').ok);const f=footInteraction(s);assert.equal(f.kind,'carrelet');assert.equal(f.label,'Abaisser');
    assert.equal(shoreRelays(s)?.[1].defile,true);assert.ok(useCarrelet(s,'lower-net').ok);
    assert.equal(footInteraction(s).label,'Relever');assert.equal(serialize(restore(serialize(s))!),serialize(s));
  });
}
