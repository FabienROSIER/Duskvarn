import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createConstructionCatalogue} from '../src/construction-catalogue.ts';
import {feedbackDuration} from '../src/feedback-window.ts';
test('catalogue initial ouvert, chaque sélection le réduit, changer/annuler le rouvre',()=>{
 const c=createConstructionCatalogue();
 assert.equal(c.expanded(),true);c.select();assert.equal(c.expanded(),false);
 c.toggle();assert.equal(c.expanded(),true);c.select();assert.equal(c.expanded(),false);
 c.toggle();c.toggle();assert.equal(c.expanded(),false);c.reset();assert.equal(c.expanded(),true);
});
test('le retour de construction garde la fenêtre de lecture existante 9–18 secondes',()=>{
 assert.equal(feedbackDuration('Emplacement occupé.'),9000);
 assert.equal(feedbackDuration(Array(100).fill('mot').join(' ')),18000);
});

import {catalogueFamilies,planCard,firePrice} from '../src/construction-catalogue.ts';
import {costs,costText,j2CostText} from '../src/world.ts';
import {readFileSync} from 'node:fs';
test('familles de vrais plans : exhaustivité, prix natifs et aucune section vide avant Établi II',()=>{
 const initial=catalogueFamilies(false),late=catalogueFamilies(true);
 assert.equal(initial.length,4);assert.equal(late.length,5);
 const ids=(groups:ReturnType<typeof catalogueFamilies>)=>groups.flatMap(g=>g.plans.map(p=>p.kind));
 assert.equal(ids(initial).length,9);assert.equal(new Set(ids(initial)).size,9);assert(!ids(initial).includes('auvent'));assert(!ids(initial).includes('caillebotis'));
 assert.deepEqual([...ids(late)].sort(),Object.keys(costs).sort());assert.equal(new Set(ids(late)).size,11);
 assert(initial.every(g=>g.plans.length>0));assert(late.every(g=>g.plans.length>0));
 for(const family of late)for(const card of family.plans)assert.equal(card.cost,card.kind==='feu'?firePrice():costText(costs[card.kind]));
 assert.equal(planCard('etabli',false).detail,'I · II au carnet');assert.equal(planCard('etabli',true).detail,'Plans II appris');
 assert.equal(planCard('porte',true).detail,'Établi à proximité');assert.equal(planCard('caillebotis',true).detail,'Plan Établi II');
 assert.equal(planCard('auvent',false).unlocked,false);assert.equal(planCard('auvent',true).unlocked,true);
 assert.equal(planCard('casier',true).detail,'Sol / plancher');assert.equal(planCard('casier',false).detail,'Sol');
});
test('markup conserve chaque bouton/icône/nom et un coût descriptif ; seuls plans J2 réels ajoutés',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const catalogue=html.slice(html.indexOf('id="build-catalogue"'),html.indexOf('id="j2-placement"'));
 assert.match(catalogue,/id="build-family-jump"/);
 for(const family of catalogueFamilies(true)){
  assert.match(catalogue,new RegExp(`data-build-family="${family.id}"`));
  for(const plan of family.plans){
   assert.match(catalogue,new RegExp(`data-build-card="${plan.kind}"`));
   const button=catalogue.match(new RegExp(`<button[^>]*data-build="${plan.kind}"[^>]*>.*?</button>`))?.[0];assert(button,plan.kind);
   assert.match(button!,new RegExp(`aria-describedby="build-card-meta-${plan.kind}"`));
   assert.match(button!,new RegExp(`href="#plan-${plan.kind}"`));assert.match(button!,/data-build-cost/);
  }
 }
 assert.doesNotMatch(catalogue,/j2-next|j2-plans/);
 const structure=catalogueFamilies(true,true).find(f=>f.id==='structure')!;
 assert.deepEqual(structure.plans.map(p=>p.kind),['caillebotis','j2-kit','j2-ramp']);
 for(const k of ['j2-kit','j2-ramp'] as const){
  const p=planCard(k,true,true);assert.ok(p.unlocked);assert.equal(p.cost,j2CostText(k==='j2-kit'?'kit':'ramp'));
  assert.equal(planCard(k,false,true).unlocked,false);assert.equal(planCard(k,true,false).unlocked,false);
  assert.match(catalogue,new RegExp('data-build-card="'+k+'"'));
  assert.match(catalogue,new RegExp('href="#plan-'+k+'"'));
 }
 assert.equal(catalogueFamilies(true,true).flatMap(f=>f.plans).length,13);
 assert.equal(catalogueFamilies(false,true).flatMap(f=>f.plans).length,9);
 assert.equal((html.match(/id="change-build-plan"/g)??[]).length,1);
});

test('Plans II appris : la nouvelle cible reste I, sans changer coût ni plan natif',()=>{
 for(const [up,name,icon] of [[false,'Établi','etabli'],[true,'Établi','etabli']] as const){
  const p=planCard('etabli',up);
  assert.equal((p as {name?:string}).name,name);
  assert.equal((p as {icon?:string}).icon,icon);
  assert.equal(p.kind,'etabli');assert.equal(p.cost,costText(costs.etabli));assert.equal(p.unlocked,true);
 }
});

test('la sélection reste lisible mais un bouton de construction réellement désactivé ne conserve pas la couleur active',()=>{
 const css=readFileSync(new URL('../src/hud.css',import.meta.url),'utf8');
 const active=css.match(/:is\(\.builder,\.voyage-bar\) button\[aria-pressed=true\],\.builder #place\.primary,\.cable-panel button:enabled\s*\{([^}]+)\}/);
 assert.ok(active,'la sélection active garde sa couleur historique');
 assert.match(active[1],/background:#efbe72/);
 // The panel ID outweighs generic pressed selectors; #place.primary also
 // carries an ID and two classes, so its disabled rule needs both IDs.
 const disabled=css.match(/#build-panel button:disabled,#build-panel #place:disabled\s*\{([^}]+)\}/);
 assert.ok(disabled,'la priorité visuelle du vrai disabled doit dépasser aria-pressed et #place.primary');
 assert.match(disabled[1],/background:#344448/);
 assert.match(disabled[1],/color:#e2d7bd/);
 assert.match(disabled[1],/border-style:dashed/);
 assert.match(disabled[1],/cursor:not-allowed/);
 assert.ok(disabled.index!>active.index!,'la règle disabled suit la règle active');
});
