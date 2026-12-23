import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=(p:string)=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('chantier modal is reachable only from explicit LAB context and delegates to owner, not ordinary recipes',()=>{
 const m=src('main-expedition-lab.ts');assert.match(m,/const chantierLab=massifLab&&new URLSearchParams\(location.search\).get\('chantier-lab'\)==='1'/);assert.match(m,/makeMassifRuntime\(chantierLab\)/);assert.match(m,/chantierDialog\?\.open/);assert.match(m,/owner.repairChantier\(\)/);assert.match(m,/owner.removeChantier\(true\)/);assert.match(m,/owner.assembleChantier\(r.id\)/);assert.doesNotMatch(src('main.ts'),/chantier-lab|repairChantier|assembleChantier/);assert.doesNotMatch(src('render.ts'),/massif-chantier-native-view/);
});
