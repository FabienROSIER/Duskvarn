import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {costs,recipes} from '../src/world.ts';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
test('each building plan has a matching, decorative, distinct SVG symbol',()=>{
 for(const id of Object.keys(costs)){
  const button=html.match(new RegExp(`<button[^>]*data-build="${id}"[^>]*>(.*?)</button>`))?.[1];
  assert.ok(button?.includes(`href="#plan-${id}"`),id);
  assert.ok(button?.includes('aria-hidden="true"'),id);
  assert.match(html,new RegExp(`<symbol id="plan-${id}"[^>]*>.+?</symbol>`),id);
 }
});
test('every recipe and material has its own workshop engraving without aliases for tier II',()=>{
 for(const id of [...recipes.map(r=>r.id),'bois','pierre','fibre','baies','fish']){
  assert.match(html,new RegExp(`<symbol id="woodcut-${id}"[^>]*>`),id);
 }
 assert.ok(main.includes("'#woodcut-'+id"));
 assert.ok(!main.includes("bench2:'planche'"));
});
test('camp cards and crate rows render decorative icons alongside their text',()=>{
 assert.match(main,/title\.prepend\(planIcon\(/);
 assert.match(main,/label\.prepend\(engraving\(k\)\)/);
 assert.match(main,/b\.kind==='mur'&&b\.braced\?'mur2'/);
 assert.match(main,/b\.kind==='etabli'&&stock\(s\)\.bench2\?'etabli2'/);
});
test('the ninth plan uses two portrait columns instead of breaking Caillebotis',()=>{
 const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.ok(css.includes('.builder .blueprints #build-deck {grid-column:span 6}'));
});
