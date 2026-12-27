import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
test('station pack starts only in the actual ordinary building sync; boot retry never requests an untouched slot',()=>{
 const boot=source.slice(source.indexOf('  function retryModels()'),source.indexOf('  retryModels();'));
 assert.match(boot,/if\(stationUpgradeAsset\.status\(\)==='indisponible'\)void stationUpgradeAsset\.request\(true\);/,'untouched slot must not be requested by boot/manual global retry');
 const sync=source.slice(source.indexOf('  function syncBuildings('),source.indexOf('    syncFenetre(s);',source.indexOf('  function syncBuildings(')));
 assert.match(sync,/stationUpgradeAsset\.status\(\)==='attente'&&s\.buildings\.some\(b=>\['mur','etabli','scierie','jardin'\]\.includes\(b\.kind\)\)/,'ordinary owned station triggers a single normal admission');
 assert.match(sync,/stationUpgradeAsset\.request\(\);/,'initial admission never retries a failure');
});
