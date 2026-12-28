import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {costs,recipes,newWorld,recipeState,stock,assemble} from '../src/world.ts';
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
 assert.match(main,/benchPhysicalII\(s,b\)\?'etabli2'/);
});
test('the sole structure plan uses the full family row instead of breaking Caillebotis',()=>{
 const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.ok(css.includes('.build-family[data-plan-count="1"] .build-card {grid-column:1/-1}'));assert.match(html,/data-build-family="structure"[\s\S]*?data-build-card="caillebotis"/);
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
 // The excursion also explicitly hides the ordinary thermal trend before its own shelter HUD.
 const excursionStart=main.indexOf("if(trip){\n    $('thermal-trend').hidden=true;\n    $('carrelet-model-local')");
 const excursionEnd=main.indexOf("surveyHud();return;",excursionStart);
 assert.ok(excursionStart>=0&&excursionEnd>excursionStart);
 const excursion=main.slice(excursionStart,excursionEnd);
 assert.ok(excursion.includes("local.covered?(local.fire?'Foyer abrité':'À couvert'):''"));
 assert.match(excursion,/\$\('vitals'\)\.textContent=[^;]*\(shelterLabel\?' · '\+shelterLabel:''\)/);
 assert.ok(excursion.includes("coverMark.querySelector('small')!.textContent=shelterLabel"));
});

test('HUD hache et nuit sont synchronisés avant toute sortie excursion',()=>{
 const body=main.slice(main.indexOf('function syncHudInventory(){'),main.indexOf('const citeFailureMessage'));
 assert.match(body,/\$\('pack-axe'\)\.hidden=!s\.axe/);
 const hudStart=main.indexOf('function hud(){'),hudEnd=main.indexOf("if(trip){\n    $('thermal-trend').hidden=true;\n    $('carrelet-model-local')",hudStart);
 assert.ok(hudStart>=0&&hudEnd>hudStart);
 const hud=main.slice(hudStart,hudEnd);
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
 assert.match(main,/const precise=!!session\.arpentage&&!session\.arpentage\.basic/);
 assert.match(main,/buildTool\.querySelector\('use'\)!\.setAttribute\('href',precise\?'#act-chalk':'#act-tent'\)/);
 assert.match(main,/buildTool\.querySelector\('use'\)!\.setAttribute\('href','#act-tent'\)/);
});

test('ingredients are the six exact native recipeState quantities, with decorative matching marks',()=>{
 const s=newWorld(42);s.bag={bois:8,pierre:0,fibre:4,baies:1};s.atelier={...stock(s),corde:1,planche:3};
 const known=new Set(['bois','pierre','fibre','baies','corde','planche']),seen=new Set<string>();
 for(const r of recipes){
  const a=recipeState(s,r).parts;
  const items={...s.bag,...stock(s)};
  assert.deepEqual(a,Object.entries(r.cost).filter(([,need])=>need>0).map(([key,need])=>({key,need,have:items[key as keyof typeof items]})));
  for(const p of a){assert.ok(known.has(p.key));seen.add(p.key);assert.match(html,new RegExp('<symbol id="woodcut-'+p.key+'"')); }
 }
 assert.deepEqual(seen,known);
 assert.equal(assemble(s,'corde').ok,true);
 assert.deepEqual(recipeState(s,recipes.find(r=>r.id==='corde')!).parts,[{key:'fibre',have:2,need:2}]);
 assert.equal(stock(s).corde,2);
 const body=main.slice(main.indexOf('function drawBook('),main.indexOf('function selectTab('));
 assert.match(body,/price\.className='recipe-price'/);
 assert.match(body,/label\.dataset\.material=part\.key/);
 assert.match(body,/label\.textContent=materialName\(part\.key,part\.need\)\+' '\+part\.have\+'\/'\+part\.need/);
 assert.match(body,/label\.title=materialQuantity\(part\.key,part\.have\)\+' en réserve · '\+materialQuantity\(part\.key,part\.need\)\+' pour fabriquer'/);
 assert.match(body,/if\(nativeWhy!=='Équipé'&&part\.have<part\.need\)label\.className='short'/);
 // The historical price stays exact after a real acquisition, but a spent
 // ingredient is not a shortfall on an already owned tool.
 const fresh=newWorld(42),axe=recipes.find(r=>r.id==='axe')!;
 for(const {key,need} of recipeState(fresh,axe).parts)if(key==='bois'||key==='pierre'||key==='fibre'||key==='baies')fresh.bag[key]=need;
 assert.equal(assemble(fresh,'axe').ok,true);const acquired=recipeState(fresh,axe);
 assert.equal(acquired.why,'Équipé');assert.ok(acquired.parts.every(p=>p.have===0&&p.need>0));
 assert.match(body,/label\.prepend\(engraving\(part\.key\)\)/);
 const css=readFileSync(new URL('../src/atelier.css',import.meta.url),'utf8');
 assert.match(css,/#recipes \.recipe-price\s*\{[^}]*display:flex;[^}]*flex-wrap:wrap/);
 assert.match(css,/#recipes \.recipe-price>span>svg\s*\{[^}]*width:18px;[^}]*height:18px/);
});

test('camera zoom buttons have distinct magnifying-glass pictograms and retain their labels',()=>{
 for(const [id,label,ref] of [['camera-in','Rapprocher la caméra','i-zoom-in'],['camera-out','Éloigner la caméra','i-zoom-out']]){
  const button=html.match(new RegExp(`<button id="${id}"[^>]*>.*?</button>`))?.[0];assert.ok(button);assert.ok(button.includes(`aria-label="${label}"`));assert.ok(button.includes(`title="${label}"`));assert.ok(button.includes(`href="#${ref}"`));assert.ok(button.includes('aria-hidden="true"'));
  assert.match(html,new RegExp(`<symbol id="${ref}"[^>]*><circle[^>]*?r="7"/>.*?</symbol>`));
 }
 assert.notEqual(html.match(/<symbol id="i-zoom-in"[^>]*>(.*?)<\/symbol>/)?.[1],html.match(/<symbol id="i-zoom-out"[^>]*>(.*?)<\/symbol>/)?.[1]);
});
