import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import * as aide from '../src/construction-aide.ts';
import {activeDeckIdentity} from '../src/construction-formes-ui.ts';

const generic='Plan Établi II. Lié : vise le coin de deux murs. 25 % de froid humide en moins. N’abrite pas le feu. Carré sec et plat, appui valide : quitte-le puis active au Camp ou pose un casier (porteur sans surcoût).';
const triangle='Ne porte pas de casier : carré seulement. Plan Établi II. En mode Lié, vise le coin de deux murs. 25 % de froid humide en moins. N’abrite pas le feu.';
const helper=(aide as unknown as {deckHelpText?:(angle?:unknown)=>string}).deckHelpText;
test('l’aide distingue toutes les formes triangulaires résolues sans promettre un casier',()=>{
 assert.equal(typeof helper,'function','aide contextuelle absente');
 for(let angle=40;angle<=140;angle++){assert.equal(helper!(angle),triangle);assert.ok(helper!(angle).startsWith('Ne porte pas de casier : carré seulement.'));}
 assert.ok(triangle.length<generic.length,'ne pas allonger la carte d’aide portrait');
});
test('l’aide générique du carré reste byte-exact, même pour angle absent ou invalide',()=>{
 assert.equal(aide.buildHelp.caillebotis[1],generic);
 assert.equal(typeof helper,'function','aide contextuelle absente');
 for(const angle of [undefined,null,39,141,67.5,NaN,'90'])assert.equal(helper!(angle),generic);
 assert.equal(aide.buildHelp.caillebotis[1],generic,'aucune mutation du texte catalogue');
});

// Run the actual reflectDeckPresentation DOM event body with minimal text/
// attribute ports. The pure helpers are the real ones; real touch actions,
// actual browser DOM and layout are separately covered in the E2E spec.
function ui(){
 const source=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 const start=source.indexOf('function reflectDeckPresentation(');
 assert.ok(start>=0);
 const end=source.indexOf('\n}',start);
 assert.ok(end>start);
 const body=source.slice(start,end+2);
 const ports=new Map<string,any>(), node=(text='')=>{
  const attributes=new Map<string,string>();
  return {textContent:text,getAttribute:(k:string)=>attributes.get(k)??null,setAttribute:(k:string,v:string)=>attributes.set(k,v)};
 };
 const icon=node(),label={nodeType:3,nodeValue:'Caillebotis II'};
 ports.set('build-deck',{...node(),querySelector:()=>icon,lastChild:label});
 ports.set('build-help-text',node(generic));
 const $=(key:string)=>{if(!ports.has(key))ports.set(key,node());return ports.get(key);};
 const script=stripTypeScriptTypes(`(($,Node,activeDeckIdentity,deckHelpText)=>{let mode:unknown='caillebotis',browsing=false; const catalogueBrowsing=()=>browsing;
 ${body}
 return (selected:unknown,angle?:number,browse=false)=>{mode=selected;browsing=browse;reflectDeckPresentation(angle);};})`);
 const apply=new Function('return '+script)()($,{TEXT_NODE:3},activeDeckIdentity,helper);
 return {apply,help:$('build-help-text'),name:$('build-help-name'),icon,label};
}
test('DOM reflet réel : angle Lié, catalogue, retour Libre et autre plan ne laissent pas une aide périmée',()=>{
 const u=ui();u.apply('caillebotis',90);
 assert.equal(u.name.textContent,'Caillebotis 90°');assert.equal(u.help.textContent,triangle);
 u.apply('caillebotis',90,true);assert.equal(u.help.textContent,generic);assert.equal(u.label.nodeValue,'Caillebotis II');
 u.apply('caillebotis',73);assert.equal(u.help.textContent,triangle);assert.equal(u.name.textContent,'Caillebotis 73°');
 u.apply('caillebotis');assert.equal(u.help.textContent,generic);assert.equal(u.icon.getAttribute('href'),'#plan-caillebotis');
 u.help.textContent='Aide de l’établi';u.apply('etabli',90);assert.equal(u.help.textContent,'Aide de l’établi');
});

test('Auvent : protection contre la pluie et réchauffement passif, durée du débit aligné réduite et verrouillée au lancement',()=>{
 assert.equal(aide.buildHelp.auvent[1], 'En mode Lié, vise la scierie ou son emplacement sous l’auvent. Garde le passage avant libre. Coupe la pluie sous la toile. Au sec, tu reprends lentement de la chaleur. Aucun feu fourni. Scierie bien alignée : durée du nouveau débit −10 %, fixée au lancement du lot.');
});

test('Casier : quitter seulement un carré non porteur ; activation automatique, aucun surcoût',()=>{
 const suffix=(aide as unknown as {buildHelpSuffix?:(kind:string,bench2:boolean)=>string}).buildHelpSuffix;
 assert.equal(typeof suffix,'function','aide contextuelle absente');
 assert.equal(suffix!('casier',true),' Sur plancher : vise un carré sec et plat sur appui valide. Si non porteur, quitte-le : la pose l’active sans surcoût.');
 assert.equal(suffix!('casier',false),'');
 assert.equal(suffix!('scierie',true),' En mode Lié, vise un auvent existant : bien aligné, il réduit de 10 % la durée du nouveau débit, fixée au lancement.');
 assert.equal(suffix!('scierie',false),'');
 assert.equal(suffix!('etabli',true),'');
});
