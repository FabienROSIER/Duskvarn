import {test} from 'node:test';
import assert from 'node:assert/strict';
import {j6CatalogueCards,j6ReadOnlyQuote,j6AuthorityQuote,j6CampCards,j6PlanFacts,J6_ACTIVE_LAYOUT} from '../src/construction-j6-ui.ts';
const stock={bag:{bois:28,pierre:17},atelier:{planche:8,corde:3}};
const cost={bois:18,pierre:4,planche:2,corde:1};
const ref={id:'j6-11',mode:'toe' as const,datum:2.05,pose:{x:1,z:3,a:0}};
const plan=(members:('D'|'L'|'B'|'H')[],ids:string[])=>({reference:ref,members,perimeter:'left' as const,volumes:ids.map(id=>({id}))});
const paid={id:'pose-11',kind:'D' as const,priceRevision:1 as const,paid:cost};
test('quatre cartes séparées et pictos de plan sans promesse de pose ni prix statique',()=>{
 const cards=j6CatalogueCards();
 assert.deepEqual(cards.map(c=>c.kind),['D','L','B','H']);
 assert.equal(new Set(cards.map(c=>c.icon.path)).size,4);
 assert.ok(cards.every(c=>c.icon.viewBox==='0 0 24 24'&&c.icon.ariaHidden===true&&c.family==='structure'&&c.costLabel==='Calculé selon terrain'&&c.confirmEnabled===false));
 assert.deepEqual(cards.map(c=>c.dependencies),[[],[],['L'],['D','L']]);
});
test('devis lecture seule P1b exact, sac/atelier distincts, pas de ticket ni ID payé',()=>{
 const q=j6ReadOnlyQuote({ok:true,why:'devis lecture seule',quote:{cost,refId:ref.id,memberId:paid.id,datum:ref.datum}},stock);
 assert.equal(q.status,'readonly');assert.equal(q.confirmEnabled,false);assert.equal(q.datum,ref.datum);
 assert.deepEqual(q.lines.map(l=>[l.resource,l.source,l.amount,l.available]),[['bois','sac',18,28],['pierre','sac',4,17],['planche','atelier',2,8],['corde','atelier',1,3]]);
 assert.equal(q.memberId,undefined);assert.equal(q.refId,undefined);
});
test('refus natif exact sans montant fabriqué, inconnu ou quantités invalides échoue fermé',()=>{
 const why='Laisse un accès praticable au casier.';
 const q=j6ReadOnlyQuote({ok:false,why,quote:{cost,refId:ref.id,memberId:paid.id,datum:2}},stock);
 assert.equal(q.reason,why);assert.equal(q.status,'refused');assert.deepEqual(q.lines,[]);
 assert.equal(j6ReadOnlyQuote({ok:true,why:'?',quote:{cost:{...cost,bois:NaN},refId:ref.id,memberId:paid.id,datum:2}},stock).status,'unavailable');
 assert.equal(j6ReadOnlyQuote({ok:true,why:'?'},stock).status,'unavailable');
});
test('caps et issue issus du plan réel, aucune promesse de franchissement',()=>{
 const dl=plan(['D','L'],['deck-front-cap','landing-low-cap','landing-high-cap']);
 assert.deepEqual(j6PlanFacts(dl).caps.map(c=>c.id),['deck-front-cap','landing-low-cap','landing-high-cap']);
 const h=j6PlanFacts(plan(['D','L','H'],['landing-low-cap']));
 assert.match(h.connection,/isolé du sol/);assert.deepEqual(h.caps.map(c=>c.id),['landing-low-cap']);
 assert.match(j6PlanFacts(plan(['D','L','B','H'],[])).connection,/aucune garantie/);
});
test('P1a ticket synthétique ne devient jamais une autorisation; lecture caps candidat et remboursement exact',()=>{
 const ticket={intent:{action:'remove' as const,memberId:paid.id},memberId:paid.id,refId:ref.id,direction:'refund' as const,cost,before:{stock,references:[{reference:ref,owner:'player',perimeter:null,members:[paid]}]},preview:{plans:[]}};
 const q=j6AuthorityQuote({ok:true,ticket});
 assert.equal(q.confirmEnabled,false);assert.equal(q.direction,'refund');assert.deepEqual(q.lines.map(l=>l.amount),[18,4,2,1]);assert.equal(q.candidate,null);
 const bad=j6AuthorityQuote({ok:true,ticket:{...ticket,cost:{...cost,bois:1}}});assert.equal(bad.status,'unavailable');assert.deepEqual(bad.lines,[]);
 const debit=j6AuthorityQuote({ok:true,ticket:{...ticket,intent:{action:'new',kind:'D'},direction:'debit',preview:{plans:[{refId:ref.id,plan:plan(['D'],['deck-front-cap'])}]}}});
 assert.equal(debit.confirmEnabled,false);assert.equal(debit.candidate?.caps[0].id,'deck-front-cap');
});
test('Camp seulement membres réellement enregistrés du propriétaire, facture v1, pas de carte fantôme',()=>{
 const cards=j6CampCards([{reference:ref,owner:'player',perimeter:null,members:[paid]},{reference:{...ref,id:'j6-12'},owner:'other',perimeter:null,members:[{...paid,id:'pose-12'}]}],[{refId:ref.id,plan:{...plan(['D'],['deck-front-cap']),perimeter:null}}],'player');
 assert.equal(cards.length,1);assert.equal(cards[0].memberId,paid.id);assert.equal(cards[0].confirmEnabled,false);assert.deepEqual(cards[0].invoice.map(l=>l.amount),[18,4,2,1]);assert.equal(cards[0].plan?.caps[0].id,'deck-front-cap');
});
test('contrat maquette actif portrait/paysage explicite et min 44 hors scène centrale',()=>{
 for(const [view,layout] of Object.entries(J6_ACTIVE_LAYOUT)){
  assert.equal(layout.minTarget,44);assert.equal(layout.prospective,true);
  assert.ok(layout.panel.w>=216);assert.ok(layout.panel.y>=218);
  for(const a of layout.actions){assert.ok(a.w>=44&&a.h>=44);assert.ok(a.x>=layout.panel.x&&a.y>=layout.panel.y&&a.x+a.w<=layout.panel.x+layout.panel.w&&a.y+a.h<=layout.panel.y+layout.panel.h);}
  assert.equal(view==='portrait'?layout.viewport.w:layout.viewport.h,view==='portrait'?320:390);
 }
});
test('stock courant insuffisant : comparaison visible sans recalcul prix et confirmation toujours interdite',()=>{
 const q=j6ReadOnlyQuote({ok:true,why:'devis lecture seule',quote:{cost,refId:ref.id,memberId:paid.id,datum:2}},{...stock,bag:{...stock.bag,bois:0}});
 assert.equal(q.lines[0].short,true);assert.match(q.lines[0].label,/Manque/);assert.equal(q.lines[0].amount,18);assert.equal(q.confirmEnabled,false);
});
test('absence de géométrie Camp : facture enregistrée visible, caps et accès inconnus',()=>{
 const cards=j6CampCards([{reference:ref,owner:'player',perimeter:null,members:[paid]}],[],'player');
 assert.equal(cards[0].plan,null);assert.match(cards[0].status,/indisponible/);assert.equal(cards[0].invoice[0].amount,18);
});
test('Camp refuse les caps d’un plan d’une pose/datum périmée malgré ID identique',()=>{
 const cards=j6CampCards([{reference:ref,owner:'player',perimeter:null,members:[paid]}],[{refId:ref.id,plan:{...plan(['D'],['deck-front-cap']),perimeter:null,reference:{...ref,pose:{...ref.pose,x:9}}}}],'player');
 assert.equal(cards[0].plan,null);
});
