import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {test} from 'node:test';
const contents=(file:string)=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('la version affichée, le registre des changements et le lockfile partagent la même release',()=>{
  const {version}=JSON.parse(contents('package.json'));
  const lock=JSON.parse(contents('package-lock.json'));
  assert.match(version,/^\d+\.\d+\.\d+$/);
  assert.equal(lock.version,version);
  assert.equal(lock.packages[''].version,version);
  assert.equal(contents('CHANGELOG.md').split('\n').find(l=>l.startsWith('## '))?.split(' ')[1],version);
  assert.match(contents('index.html'),/id="release-version"[^>]*>[^<]*<!-- DUSKVARN_VERSION -->/);
});
