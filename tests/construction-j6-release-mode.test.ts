import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {j6LabEnabled,j6ReleaseEnabled,j6FeatureEnabled,j6Codec} from '../src/j6-lab-mode.ts';
import {saveKey} from '../src/carnets-accueil.ts';
test('Node remains inactive without an explicit compiled production mode or DEV opt-in',()=>{
 assert.equal(j6LabEnabled,false);assert.equal(j6ReleaseEnabled,false);assert.equal(j6FeatureEnabled,false);assert.deepEqual(j6Codec(),{});assert.equal(saveKey('1'),'duskvarn-v1-1');
});

test('activation explicite .142 : mode de publication standard, candidat nommé ou DEV isolé ; même garde pour le moteur graphique',()=>{
 const source=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const mode=source('src/j6-lab-mode.ts');
 assert.match(mode,/j6LabEnabled=!!import\.meta\.env\?\.DEV&&import\.meta\.env\.MODE==='j6-lab'&&typeof location!=='undefined'&&new URLSearchParams\(location\.search\)\.get\('lab-j6'\)==='1'/);
 assert.match(mode,/j6ReleaseEnabled=!!import\.meta\.env\?\.PROD&&\(import\.meta\.env\.MODE==='production'\|\|import\.meta\.env\.MODE==='j6-release-candidate'\|\|import\.meta\.env\.MODE==='duskvarn-union-candidate'\)/);
 assert.match(mode,/j6FeatureEnabled=j6LabEnabled\|\|j6ReleaseEnabled/);
 assert.match(source('src/render.ts'),/const j6Lab=\(import\.meta\.env\.DEV&&import\.meta\.env\.MODE==='j6-lab'\|\|import\.meta\.env\.PROD&&\(import\.meta\.env\.MODE==='production'\|\|import\.meta\.env\.MODE==='j6-release-candidate'\|\|import\.meta\.env\.MODE==='duskvarn-union-candidate'\)\)&&j6FeatureEnabled&&options\.j6Lab===true;/);
 assert.match(source('src/main.ts'),/scene=makeRenderer\(canvas,\{\.\.\.\(j6FeatureEnabled\?\{j6Lab:true as const\}:\{\}\),\.\.\.\(alpineEnabled\?\{alpineLab:true\}:\{\}\)\}\);/);
 assert.match(source('src/carnets-accueil.ts'),/j6LabEnabled\?'duskvarn-j6-lab-v2-':'duskvarn-v1-'/);
});
