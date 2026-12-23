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

test('the two production buildings have distinct tier II camp pictograms, only when improved',()=>{
 for(const id of ['jardin','scierie']){
  const first=html.match(new RegExp('<symbol id="plan-'+id+'"[^>]*>(.+?)</symbol>'))?.[1];
  const second=html.match(new RegExp('<symbol id="plan-'+id+'2"[^>]*>(.+?)</symbol>'))?.[1];
  assert.ok(first&&second,id+' II missing');
  assert.notEqual(first,second,id+' II aliased');
  assert.match(main,new RegExp("b\\.kind==='"+id+"'&&b\\.improved\\?'"+id+"2'"),id+' II only if improved');
 }
});

test('the excursion shelter pictogram and its hidden verbal readout share the same conditional label',()=>{
 const excursion=main.slice(main.indexOf("if(trip){\n    $('carrelet-model-local')"),main.indexOf("mapButton.disabled=false;buildTool"));
 assert.ok(excursion.includes("local.covered?(local.fire?'Foyer abrité':'À couvert'):''"));
 assert.match(excursion,/\$\('vitals'\)\.textContent=[^;]*\(shelterLabel\?' · '\+shelterLabel:''\)/);
 assert.ok(excursion.includes("coverMark.querySelector('small')!.textContent=shelterLabel"));
});

test('HUD hache et nuit sont synchronisés avant toute sortie excursion',()=>{
 const body=main.slice(main.indexOf('function syncHudInventory(){'),main.indexOf('const citeFailureMessage'));
 assert.match(body,/\$\('pack-axe'\)\.hidden=!s\.axe/);
 const hud=main.slice(main.indexOf('function hud(){'),main.indexOf("if(trip){\n    $('carrelet-model-local')"));
 assert.match(hud,/\$\('hud'\)\.classList\.toggle\('night',isNight\(s\.t\)\)/);
 assert.equal(main.match(/\$\('pack-axe'\)\.hidden=/g)?.length,1);
 assert.equal(main.match(/\$\('hud'\)\.classList\.toggle\('night'/g)?.length,1);
});

test('stock de sabots connu et murs réellement ferrés ont des marques sans recette inventée',()=>{
 assert.match(html,/<symbol id="plan-sabots"[^>]*>.+?<\/symbol>/);
 assert.match(html,/<button id="ferrure-toggle"[^>]*>.*?href="#plan-sabots".*?<span>Sabots<\/span><\/button>/);
 assert.match(main,/ferrureButton\.querySelector\('span'\)!\.textContent='Sabots · '\+ferrureStock\(session\)/);
 const book=main.slice(main.indexOf('function drawBook('),main.indexOf('function selectTab('));
 assert.match(book,/if\(forgeLearned\(session\)\)\s*\{/);
 assert.match(book,/dataset\.stock='sabots'/);
 assert.match(book,/dataset\.quantity=String\(ferrureStock\(session\)\)/);
 assert.match(book,/planIcon\('sabots'\)/);
 const camp=main.slice(main.indexOf('function drawCamp('),main.indexOf('function drawBook('));
 assert.match(camp,/ferrureWallIds\(session\)\.includes\(b\.id\)/);
 assert.match(camp,/className='ferrure-badge'/);
 assert.match(camp,/planIcon\('sabots'\)/);
 assert.ok(!recipes.some(r=>(r.id as string)==='sabots'));
});

test('la craie change le pictogramme de l’action Arpenter dans les deux contextes',()=>{
 assert.match(html,/<symbol id="act-chalk"[^>]*>.+?<\/symbol>/);
 for(const id of ['survey-open','chalk-draw'])assert.match(html,new RegExp('<button id="'+id+'"[^>]*>.*?href="#act-chalk"'));
 assert.match(main,/buildTool\.querySelector\('use'\)!\.setAttribute\('href',session\.arpentage\?'#act-chalk':'#act-tent'\)/);
 assert.match(main,/buildTool\.querySelector\('use'\)!\.setAttribute\('href','#act-tent'\)/);
});
