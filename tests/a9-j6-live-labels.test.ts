import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as UI from '../src/construction-j6-ui.ts';

test('mezzanine catalogue displays natural French names without technical member codes',()=>{
 const cards=UI.j6CatalogueCards();assert.deepEqual(cards.map(c=>c.kind),['D','L','B','H']);assert.deepEqual(cards.map(c=>c.label),['Dalle','Palier','Volée basse','Volée haute']);
});
test('stable ouvrage numbers derive from native identity, not display index',()=>{
 const u=UI as any;assert.equal(typeof u.j6ReferenceLabel,'function');assert.equal(typeof u.j6RemovalLabel,'function');assert.equal(u.j6ReferenceLabel('j6-26',['D','L','B','H']),'Ouvrage n° 26 · Dalle, Palier, Volée basse, Volée haute');assert.equal(u.j6ReferenceLabel('j6-98',['L']),'Ouvrage n° 98 · Palier');assert.equal(u.j6RemovalLabel('j6-26','D'),'Démonter la dalle · Ouvrage n° 26');assert.equal(u.j6RemovalLabel('j6-98','L'),'Démonter le palier · Ouvrage n° 98');assert.equal(u.j6RemovalLabel('j6-98','B'),'Démonter la volée basse · Ouvrage n° 98');assert.equal(u.j6RemovalLabel('j6-98','H'),'Démonter la volée haute · Ouvrage n° 98');assert.doesNotMatch(u.j6ReferenceLabel('invalid-id',['D']),/invalid-id/);
});
test('only presentation translates native refusal messages; unknown natural messages preserved',()=>{
 const u=UI as any;assert.equal(typeof u.j6LiveNotice,'function');assert.equal(u.j6LiveNotice('Accès historique non qualifié : feu'),'Le feu gêne l’accès à l’ouvrage. Dégage le passage.');assert.equal(u.j6LiveNotice('Accès historique non qualifié : J2/J3'),'Un obstacle existant gêne l’accès à l’ouvrage. Dégage le passage.');assert.equal(u.j6LiveNotice('Coexistence historique non qualifiée : mur'),'Cet emplacement chevauche un ouvrage existant. Éloigne la construction.');assert.equal(u.j6LiveNotice('Contexte J6 indisponible.'),'Construction indisponible. Réessaie.');assert.equal(u.j6LiveNotice('Terrain J6 indisponible.'),'Le terrain de cet ouvrage est indisponible. Réessaie.');assert.equal(u.j6LiveNotice('Assise J6 sur le sol du Rivage, Établi II acquis et joueur à terre requis.'),'Place-toi au sol sur le Rivage, avec un Établi II.');assert.match(u.j6LiveNotice('Carnet J6 incohérent.'),/Aucune modification/);assert.equal(u.j6LiveNotice('Laisse un accès praticable au casier.'),'Laisse un accès praticable au casier.');
});
