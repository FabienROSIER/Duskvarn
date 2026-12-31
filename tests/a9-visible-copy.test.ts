import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as alpine from '../src/alpine-app.ts';
const source=(name:string)=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const main=source('src/main.ts');
const fn=(name:string)=>{const m=main.match(new RegExp('^function '+name+'\\(\\)\\{.*\\}$','m'));assert(m,name);return m[0];};
test('câble : le bon chargement, refus et recours Pause sont expliqués sans jargon',()=>{
 const query=new Function('canvas','cableWeightTransit',fn('cableAssetsFailed')+fn('cableModelMessage')+fn('cableTransitMessage')+';return [cableModelMessage(),cableTransitMessage()];');
 assert.deepEqual(query({dataset:{}},()=>false),['Câble, stations et bac : modèles 3D en cours de chargement. Attends avant la manœuvre.','Câble, stations et bac : modèles 3D en cours de chargement. Attends avant la manœuvre.']);
 assert.deepEqual(query({dataset:{bacCable:'indisponible',contrepoidsModele:'indisponible'}},()=>true),['Câble, stations ou bac indisponibles · Pause → Recharger les modèles 3D.','Modèle 3D du contrepoids indisponible · Pause → Recharger les modèles 3D.']);
 assert.equal(query({dataset:{contrepoidsModele:'chargement'}},()=>true)[1],'Modèle 3D du contrepoids en cours de chargement avant de reprendre la descente.');
});
test('les messages de terrain et comparateurs ne citent pas l’outil de création, les détails techniques restent intacts',()=>{
 for(const [file,expected] of [
 ['index.html','Canot : modèle 3D en cours de chargement. Navigation suspendue.'],
 ['src/main.ts','Chargement des deux modèles 3D'],
 ['src/main.ts','Chargement du modèle 3D'],
 ['src/main.ts','Attends que le modèle 3D de la scierie soit prêt.'],
 ['src/main.ts','Attends que le modèle 3D du casier soit prêt.'],
 ['src/main.ts','Attends que les appuis de l’établi soient affichés.'],
 ['src/main.ts','Refuge sous roche · modèle 3D en cours de chargement'],
 ['src/main.ts','Attends que les modèles 3D soient prêts.'],
 ['src/construction-j6-live-app.ts','Modèles 3D indisponibles · réessaie sans débit.'],
 ['src/construction-j6-live-render-lab.ts','Modèles 3D de la mezzanine indisponibles.'],
 ['src/canonical-alpine-host.ts','Affiche d’abord l’aperçu 3D de la pose.'],
 ['src/bench-comparison.ts','Aperçus en studio des modèles 3D · pas un ouvrage posé ni une preuve de disponibilité.'],
 ['src/mur-comparison.ts','Aperçus en studio des modèles 3D · pas un ouvrage posé ni une preuve de disponibilité.'],
 ['src/production-comparison.ts','Aperçus en studio des modèles 3D · pas un ouvrage posé ni une preuve de disponibilité.']
 ])assert(source(file).includes(expected),file+' : '+expected);
 assert.match(main,/floorModelDetail[\s\S]*Modèle Blender prêt/);
 assert.match(main,/models-status[\s\S]*Blender/);
});
test('carnets alpins historiques : état réel en façade, identifiant et révision conservés dans le détail',()=>{
 assert.deepEqual(alpine.legacyAlpineRowText('dent','dent-1',7,false,true,true),{label:'Dent Blanche · Prêt à reprendre',detail:'Dent Blanche · dent-1 · rév. 7'});
 assert.deepEqual(alpine.legacyAlpineRowText('dent','dent-1',7,true,true,false),{label:'Dent Blanche · Suite au Massif',detail:'Dent Blanche · dent-1 · suite au Massif'});
 assert.deepEqual(alpine.legacyAlpineRowText('massif','massif-1',4,false,false,false),{label:'Massif · À préserver',detail:'Massif · massif-1 · à préserver'});
 assert.deepEqual(alpine.legacyAlpineRowText('massif','massif-1',4,false,true,false),{label:'Massif · Reprise indisponible',detail:'Massif · massif-1 · rév. 4'});
});

import * as identified from '../src/identified-alpine-app.ts';
test('copie identifiée : inviter à confirmer la source lisible sans perdre son identifiant exact',()=>{
 const item=Object.freeze({kind:'dent' as const,status:'linked' as const,label:'Dent Blanche · exact-dent · rév. 8 · Suite au Massif'});
 assert.equal(identified.identifiedAlpineRowTitle(item),'Dent Blanche · Étape précédente');
 assert.equal(item.label,'Dent Blanche · exact-dent · rév. 8 · Suite au Massif');
 const s=source('src/identified-alpine-app.ts');
 assert.match(s,/copyDetailText\.textContent!==copySource[\s\S]*copyDetailText\.textContent=copySource/);
 assert.match(s,/de « '\+selected\.sourceTitle\+' »/);
 assert.match(source('src/alpine-app.ts'),/fileNotice\('Carnet alpin importé\. Les anciens emplacements restent intacts\.'\)/);
});

test('les messages visibles de mezzanine, palier et terrasse expliquent le véritable blocage sans nom de chantier interne',()=>{
 const save=main.slice(main.indexOf('function save(visible='),main.indexOf('function save(visible=')+5000);
 const start=main.slice(main.indexOf('function begin(w:State'),main.indexOf('function begin(w:State')+1800);
 const apply=main.slice(main.indexOf('function applyJ2(){'),main.indexOf('function applyJ2(){')+2200);
 const warning=main.split('\n').find(l=>l.includes('if(constructionBarrier)constructionWarning.textContent'))!;
 const switchSlot=main.split('\n').find(l=>l.includes('réessaie le modèle ou exporte le carnet avant de copier.'))!;
 assert(save.includes('Mezzanine : montage non confirmé. Carnet conservé.'));
 assert(save.includes('Terrasse : montage non confirmé. Carnet original conservé.'));
 assert(save.includes('Palier sur pilotis : montage non confirmé. Carnet original conservé.'));
 assert(start.includes('Attends que les deux modèles 3D de la mezzanine soient prêts. Carnet intact.'));
 assert(apply.includes('Attends l’aperçu 3D de la rampe.')&&apply.includes('Attends l’aperçu 3D du palier.'));
 for(const copy of [warning,switchSlot]){
  assert.doesNotMatch(copy,/Terrasse J3|Palier J2|Montage J6|packs J6|kit J2 060/);
  assert.match(copy,/Terrasse/);assert.match(copy,/Palier sur pilotis/);
 }
 // The technical pause-model inventory stays in its diagnostic context.
 assert.match(main,/function modelStatus\(\)[\s\S]*?Palier J2 ·/);
 assert.match(main,/canvas\.dataset\.j2PreviewFrame!=='visible'/);
});
