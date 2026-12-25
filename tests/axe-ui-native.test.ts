import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {assemble,newWorld,place,recipeState,recipes,serialize,stock,type State} from '../src/world.ts';
import type {AxeUiInput} from '../src/axe-ui.ts';
const moduleUi=async()=>{try{return await import('../src/axe-ui.ts');}catch(e){if((e as {code?:string}).code==='ERR_MODULE_NOT_FOUND')assert.fail('Présentation publique du niveau réel de hache absente');throw e;}};
const input=(s:State,actual:string|undefined,baseStatus='blender',packStatus='blender',inactive=false):AxeUiInput=>({armed:s.axe,lame:s.atelier?.lame,axe2:s.atelier?.axe2,actual,baseStatus,packStatus,inactive});
function prepared(){const s=newWorld(42);s.bag={bois:40,pierre:40,fibre:40,baies:0};assert.ok(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok);return s;}
function pay(s:State,id:string){assert.ok(assemble(s,id).ok,id);}
const reason=(s:State,id:string)=>recipeState(s,recipes.find(r=>r.id===id)!).why;
test('la vraie acquisition de base/I/II distingue la recette montée des prérequis, sans muter le carnet',async()=>{
 const {axeUiPresentation,axeUiRecipeLabel}=await moduleUi(),s=prepared();
 const none=axeUiPresentation(input(s,'Hache2'));assert.equal(none.owned,'none');assert.equal(none.badge,'');assert.equal(none.actionLabel,'Frapper');assert.equal(none.pauseText,'');
 pay(s,'axe');for(let i=0;i<7;i++)pay(s,'planche');for(let i=0;i<4;i++)pay(s,'corde');pay(s,'bench2');
 const stages=[['base','','Frapper — Hache de base équipée','axe',['Équipé','','Hache et tranchant renforcé requis']],['Hache1','I','Frapper — Hache I équipée','lame',['Acquis','Équipé','']],['Hache2','II','Frapper — Hache II équipée','axe2',['Acquis','Acquis','Équipé']]] as const;
 for(const [actual,badge,label,equipped,want] of stages){if(actual==='Hache1')pay(s,'lame');if(actual==='Hache2')pay(s,'axe2');const before=serialize(s),view=axeUiPresentation(input(s,actual));assert.equal(view.owned,actual);assert.equal(view.mounted,actual);assert.equal(view.badge,badge);assert.equal(view.actionLabel,label);assert.ok(view.pauseText.includes('équipée'));assert.equal(view.equippedRecipe,equipped);assert.deepEqual(['axe','lame','axe2'].map(id=>axeUiRecipeLabel(id,reason(s,id),view)),want);assert.equal(axeUiRecipeLabel('bench2',reason(s,'bench2'),view),'Équipé');assert.equal(axeUiRecipeLabel('pic','Matériaux manquants',view),'Matériaux manquants');assert.equal(serialize(s),before);}
 assert.deepEqual([s.bag.bois,s.bag.pierre,s.bag.fibre,stock(s).planche,stock(s).corde],[19,24,29,0,0]);
});
test('pack absent ou montage en attente : niveau II acquis ne crée ni badge ni recette équipée',async()=>{
 const {axeUiPresentation,axeUiRecipeLabel}=await moduleUi(),s=prepared();pay(s,'axe');for(let i=0;i<7;i++)pay(s,'planche');for(let i=0;i<4;i++)pay(s,'corde');pay(s,'bench2');pay(s,'lame');pay(s,'axe2');const raw=serialize(s);
 for(const [actual,base,pack,text] of [['base','blender','indisponible','Hache de base Blender provisoire'],['base','blender','chargement','chargement'],['none','indisponible','indisponible','indisponible'],['none','blender','blender','montage en cours'],['Hache1','blender','blender','Hache I Blender provisoire']] as const){const v=axeUiPresentation(input(s,actual,base,pack));assert.equal(v.owned,'Hache2');assert.equal(v.badge,'');assert.equal(v.equippedRecipe,null);assert.ok(v.pauseText.includes('Hache II · acquise'));assert.ok(v.pauseText.includes(text),v.pauseText);assert.deepEqual(['axe','lame','axe2'].map(id=>axeUiRecipeLabel(id,reason(s,id),v)),['Acquis','Acquis','Acquis']);}
 const active=axeUiPresentation(input(s,'Hache2','indisponible','blender'));assert.equal(active.badge,'II');assert.equal(active.equippedRecipe,'axe2');assert.ok(active.pauseText.includes('équipée'));
 const inactive=axeUiPresentation(input(s,'Hache2','blender','blender',true));assert.equal(inactive.badge,'');assert.equal(inactive.actionLabel,'Frapper');assert.equal(inactive.equippedRecipe,null);assert.ok(inactive.pauseText.includes('hors usage'));
 assert.equal(axeUiRecipeLabel('lame','Accoste d’abord',inactive),'Accoste d’abord');assert.equal(axeUiRecipeLabel('axe2','Équipement 3D indisponible',inactive),'Équipement 3D indisponible');assert.equal(serialize(s),raw);
});
