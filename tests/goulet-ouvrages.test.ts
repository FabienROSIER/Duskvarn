import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as jeu from '../src/world.ts';
import {auxOuvrages,agir} from './goulet-ouvrages-fixture.ts';
import * as cite from '../src/cite.ts';
import {marcher} from './premiere-nuit-fixture.ts';

// The current foot hint is the old player's experience, not a mocked failing API.
const aide=(s:jeu.State)=>jeu.aideOuvrageGoulet?.(s)??{hint:jeu.footInteraction(s).hint};
for(const seed of [42,233])test('Halle '+seed+' : l’approche identifie des objets concrets ; chaque essai annonce un usage sans fixer',()=>{
 const {s,p,to,site}=auxOuvrages(seed,'halle');const bag={...s.bag};
 assert.match(aide(s).hint,/treuil.*caisson.*sans matériaux/i);
 assert.equal(agir(s).ok,true);
 to({x:39.6,z:8.5*site.sign});assert.equal(jeu.footInteraction(s).kind,'none');
 const prior=jeu.serialize(s);const entre=aide(s).hint;
 assert.match(entre,/anneau.*muret/i);assert.doesNotMatch(entre,/qu[êe]te|sud|nord|traversée/i);
 assert.equal(jeu.serialize(s),prior);
 const t=p(37,13.4*site.sign),niveau=jeu.constructionGround(s,t.x,t.z);
 to(site.appuis.ponton);assert.equal(aide(s).label,'Aperçu');assert.match(aide(s).hint,/anneau.*accoster/i);
 assert.equal(jeu.act(s),'fixer-caisson');assert.match(aide(s).hint,/essai.*rien n’est fixé/i);assert.equal(aide(s).label,'Aperçu');
 assert.equal(s.cite,undefined);assert.equal(jeu.constructionGround(s,t.x,t.z),niveau);
 jeu.annulerFixation(s);assert.equal(s.cite,undefined);
 to(site.appuis.terrasses);assert.match(aide(s).hint,/muret.*bâtir/i);assert.equal(aide(s).label,'Aperçu');
 assert.equal(jeu.act(s),'fixer-caisson');assert.match(aide(s).hint,/essai.*rien n’est fixé/i);assert.equal(aide(s).label,'Aperçu');
 assert.equal(s.cite,undefined);assert.equal(jeu.constructionGround(s,t.x,t.z),niveau);
 assert.equal(jeu.fixerCaisson(s,'terrasses').ok,true);
 assert.equal(s.cite?.ouvrage,'terrasses');assert.ok(jeu.constructionGround(s,t.x,t.z)>niveau);
 assert.deepEqual(s.bag,bag);const raw=jeu.serialize(s);assert.equal(jeu.serialize(jeu.restore(raw)!),raw);
 to(site.hauts);assert.doesNotMatch(aide(s).hint,/anneau|muret|essai/i);
});

for(const seed of [42,233])test('Aulnaie '+seed+' : distinguer la digue qui pivote de la claie qui se fixe, avant la dépense et le geste',()=>{
 const {s,p,to,claie,cordage,manivelle}=auxOuvrages(seed,'digue'),bag={...s.bag},start=jeu.serialize(s);
 assert.match(aide(s).hint,/à pied.*saules.*réversible.*sans matériaux/i);
 assert.equal(jeu.serialize(s),start);assert.ok(agir(s).ok);assert.equal(s.aulnaieDigue,'oseraie');
 assert.match(aide(s).hint,/saules.*mare/i);assert.ok(agir(s).ok);assert.equal(s.aulnaieDigue,'mare');
 assert.match(aide(s).hint,/mare.*saules/i);
 to(cordage,.18);assert.equal(jeu.footInteraction(s).kind,'veillemer-ponton');
 assert.match(aide(s).hint,/canot.*pas de passerelle.*définitif.*sans matériaux/i);assert.equal(s.veillemerPonton,undefined);
 to(claie,.18);assert.equal(jeu.footInteraction(s).kind,'veillemer');
 assert.match(aide(s).hint,/à pied.*saules.*pas de ponton.*définitif.*sans matériaux/i);assert.equal(s.veillemerPassage,undefined);
 assert.equal(jeu.act(s),'fixer-claie');assert.ok(jeu.fixerClaie(s,'passerelle').ok);assert.equal(s.veillemerPassage,true);assert.equal(s.veillemerPonton,undefined);
 assert.equal(s.aulnaieDigue,'mare');assert.match(aide(s).hint,/claie.*saules.*à pied/i);
 to({x:-14.8,z:claie.z});to(claie);
 to(manivelle);assert.ok(agir(s).ok);assert.equal(s.aulnaieDigue,'oseraie');
 assert.match(aide(s).hint,/mare.*claie.*saules/i);
 const made=agir(s);assert.match(made.why,/La digue rejoint la mare.*claie/i);
 assert.doesNotMatch(made.why,/oseraie reste séparée/);
 assert.equal(s.aulnaieDigue,'mare');assert.deepEqual(s.bag,bag);
 const raw=jeu.serialize(s);assert.equal(jeu.serialize(jeu.restore(raw)!),raw);
 to(claie);marcher(s,p(-14.8,claie.z),.28);assert.ok(jeu.dist(s.player,p(-14.8,claie.z))<.28);
});

test('la fixation nomme le vrai compromis et conserve un retour à pied, sans exposer de quête suivante',()=>{
 const detail=(ouvrage: cite.OuvrageCite)=>cite.detailFixationCaisson?.(ouvrage)??cite.CONSEQUENCES_CITE[ouvrage];
 const ponton=detail('ponton'),terrasses=detail('terrasses');
 assert.match(ponton,/passe restera ouverte.*accoster/i);assert.match(terrasses,/passe sera fermée.*constructibles/i);
 for(const a of [ponton,terrasses]){assert.match(a,/définitif.*sans matériaux.*quai haut.*à pied/i);assert.doesNotMatch(a,/Veillemer|Aulnaie|Patelle/i);}
});

test('retour à la mare avec la claie : le message ne contredit jamais le vrai passage sec',()=>{
 const {s,to,claie,manivelle}=auxOuvrages(42,'digue');agir(s);to(claie,.2);assert.equal(jeu.act(s),'fixer-claie');assert.ok(jeu.fixerClaie(s,'passerelle').ok);to(manivelle);assert.equal(s.veillemerPassage,true);
 const result=agir(s);assert.equal(s.aulnaieDigue,'mare');assert.ok(result.ok);assert.match(result.why,/mare.*claie/i);
});

for(const seed of [42,233])test('Halle '+seed+' : après essai de l’anneau, le muret est au bout du même quai, pas sur la rive opposée',()=>{
 const {s,p,to,site}=auxOuvrages(seed,'halle');
 assert.ok(agir(s).ok);
 to(site.appuis.ponton);assert.equal(jeu.act(s),'fixer-caisson');jeu.annulerFixation(s);
 // The actual approach used on this quay, with a genuine reversible trial.
 to({x:39.6,z:8.5*site.sign});
 assert.equal(jeu.footInteraction(s).kind,'none');
 const raw=jeu.serialize(s);const hint=aide(s).hint;
 assert.match(hint,/anneau.*muret bas.*même quai/i);
 assert.doesNotMatch(hint,/bâtir|fixer|terrasses sèches/i);
 assert.equal(jeu.serialize(s),raw);
 // A real short walk reaches the true second appui, no crossing the water.
 const before=s.t;to(site.appuis.terrasses);
 assert.equal(jeu.footInteraction(s).kind,'cite-caisson');
 assert.equal(aide(s).actionName,'Aperçu des terrasses');
 assert.ok(s.t-before<5);assert.equal(s.cite,undefined);
 assert.equal(jeu.act(s),'fixer-caisson');assert.equal(s.chantierCite?.appui,'terrasses');
 assert.equal(s.cite,undefined);
 // The long decorative wall across the channel looks like another appui.
 // Reach it by the real dry left return, never by relocating the player.
 for(const q of [{x:32,z:8.5*site.sign},{x:32,z:17.4*site.sign},{x:41.6,z:17.4*site.sign}])to(q);
 assert.ok(jeu.dist(s.player,p(site.appuis.terrasses.x,site.appuis.terrasses.z))>8.5);
 assert.equal(jeu.footInteraction(s).kind,'none');
 assert.match(aide(s).hint,/muret bas.*même quai/i);
 assert.equal(jeu.fixerCaisson(s,'terrasses').ok,false);jeu.annulerFixation(s);assert.equal(s.chantierCite,undefined);
});
