import test from 'node:test';
import assert from 'node:assert/strict';
import {drawMoulinCard, moulinPrice} from '../src/lab-moulin-panel.ts';
import {moulinSession,installMoulin} from '../src/lab-moulin-relais.ts';
import {moulinMigrationFixture} from './moulin-migration-fixture.ts';

class Element {
 children:Element[]=[];parent?:Element;textContent='';className='';id='';value='';
 dataset:Record<string,string>={};disabled=false;onclick?:()=>void;
 handlers:Record<string,()=>void>={};
 setAttribute(){}
 removeAttribute(){}
 before(item:Element){const parent=this.parent!;parent.children.splice(parent.children.indexOf(this),0,item);item.parent=parent;}
 append(...items:Element[]){for(const item of items){item.parent=this;this.children.push(item);}}
 addEventListener(key:string,fn:()=>void){this.handlers[key]=fn;}
 find(choose:(item:Element)=>boolean):Element|undefined{return choose(this)?this:this.children.map(item=>item.find(choose)).find(Boolean);}
 querySelector(selector:string){return this.find(item=>'#'+item.id===selector);}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
}
const previous=Object.getOwnPropertyDescriptor(globalThis,'document');
test.before(()=>Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>new Element()}}));
test.after(()=>{if(previous)Object.defineProperty(globalThis,'document',previous);else Reflect.deleteProperty(globalThis,'document');});
function mounted(model:'attente'|'chargement'|'erreur'|'blender',owned=false){
 const f=moulinMigrationFixture(),m=moulinSession(f.s),b=f.s.world.buildings.find(x=>x.id===f.saw)!;
 if(owned)assert.equal(installMoulin(m,f.saw,f.box).ok,true);
 const panel=new Element(), result:{forks:string[][];applies:string[];retries:number}={forks:[],applies:[],retries:0};
 drawMoulinCard(panel as unknown as HTMLElement,m,b,{
  model, apply:(_,name)=>result.applies.push(name),retry:()=>result.retries++,
  fork:(...pair)=>result.forks.push(pair),
 });
 return {panel,m,result,find:(name:string)=>panel.find(x=>x.dataset.moulin===name)!};
}
test('premier geste annonce une sauvegarde séparée et le prix, second confirme seulement',()=>{
 const {panel,m,result,find}=mounted('blender'),install=find('install'),select=panel.querySelector('#moulin-casier')!;
 assert.equal(install.textContent,'Installer le moulin');
 const before=JSON.stringify(m);
 select.value=select.children[0].value;
 install.onclick!();
 assert.equal(install.textContent,'Confirmer · '+moulinPrice);
 assert.match(panel.querySelector('#moulin-confirm-info')!.textContent,/nouvelle sauvegarde.*coût.*d’origine.*secours.*intacts/);
 assert.equal(JSON.stringify(m),before);assert.deepEqual(result.forks,[]);assert.deepEqual(result.applies,[]);
 select.handlers.change();assert.equal(install.textContent,'Installer le moulin');assert.equal(panel.querySelector('#moulin-confirm-info'),undefined);
 install.onclick!();assert.deepEqual(result.forks,[]);
 install.onclick!();assert.equal(result.forks.length,1);assert.equal(result.forks[0][1],select.value);
});
test('le moulin distingue prêt, chargement, erreur réessayable sans exposer de moteur 3D',()=>{
 assert.equal(mounted('blender',true).panel.querySelector('#moulin-visual')?.textContent,'Moulin prêt.');
 assert.equal(mounted('chargement',true).panel.querySelector('#moulin-visual')?.textContent,'Chargement du modèle du moulin…');
 const error=mounted('erreur',true);
 assert.match(error.panel.querySelector('#moulin-visual')!.textContent,/Modèle du moulin indisponible/);
 assert.equal(error.find('retry').textContent,'Réessayer le modèle');
 error.find('retry').onclick!();assert.equal(error.result.retries,1);
 const unbuilt=mounted('erreur');assert.equal(unbuilt.find('install').disabled,true);
});
