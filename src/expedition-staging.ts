/** Staging is a LAB-only one-key working copy. Original slots are read only. */
import {readExpeditionSave,saveExpedition} from './expedition-save.ts';
import {saveKey} from './carnets-accueil.ts';
import {type SlotBytes} from './carnet-ecriture.ts';
import {makeExpeditionRepository} from './expedition-store.ts';
import {mountExpeditionForApp,type ExpeditionAppMount} from './expedition-app-mount.ts';
type Store=Pick<Storage,'getItem'|'setItem'>;
export const stageKey=(id:string)=>'duskvarn-expedition-f2-stage-'+id;
const equal=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
const valid=(x:string|null)=>x!==null&&readExpeditionSave(x).kind==='legacy';
function pairFrom(raw:string|null):SlotBytes|null{
 try{const p=JSON.parse(raw??'null');return p&&Object.keys(p).length===2&&typeof p.raw==='string'&&typeof p.backup==='string'&&valid(p.raw)&&valid(p.backup)?p:null;}catch{return null;}
}
export function openExpeditionStage(store:Store,id:string){
 if(!['1','2','3'].includes(id))return null;
 try{
  const key=stageKey(id);let expected=store.getItem(key),pair=pairFrom(expected);
  if(!pair||pair.raw===null)return null;
  const read=readExpeditionSave(pair.raw);if(read.kind!=='legacy')return null;
  const session=read.session;
  const unchanged=()=>store.getItem(key)===expected;
  return {id,session,unchanged,pair:()=>({...pair!}),source:{getItem(k:string){
    const latest=pairFrom(store.getItem(key));return k===saveKey(id)?latest?.raw??null:k===saveKey(id)+'-backup'?latest?.backup??null:null;
   }},save(){
    try{if(!unchanged())return false;const raw=saveExpedition(session);if(!valid(raw))return false;if(raw===pair!.raw)return true;
     const next={raw,backup:pair!.raw},encoded=JSON.stringify(next);store.setItem(key,encoded);expected=encoded;pair=next;return unchanged();
    }catch{return false;}
   }};
 }catch{return null;}
}
export type ExpeditionStage=NonNullable<ReturnType<typeof openExpeditionStage>>;
export function createExpeditionStage(store:Store,id:string,selected:'primary'|'backup',explicit:boolean){
 if(explicit!==true||!['1','2','3'].includes(id)||!['primary','backup'].includes(selected))return null;
 try{
  const source=saveKey(id),target=stageKey(id);if(store.getItem(target)!==null)return null;
  const pair={raw:store.getItem(source),backup:store.getItem(source+'-backup')};
  if(!valid(pair.raw)||pair.backup!==null&&!valid(pair.backup))return null;
  const chosen=selected==='primary'?pair.raw:pair.backup;if(!valid(chosen))return null;
  if(store.getItem(target)!==null||!equal(pair,{raw:store.getItem(source),backup:store.getItem(source+'-backup')}))return null;
  store.setItem(target,JSON.stringify({raw:chosen,backup:chosen}));return openExpeditionStage(store,id);
 }catch{return null;}
}
export async function activateStageMoulin(stage:ExpeditionStage,repo:ReturnType<typeof makeExpeditionRepository>,id:string,saw:string,box:string,confirmed:SlotBytes,explicit:boolean,current:()=>boolean,models:()=>Promise<boolean>):Promise<{kind:'refused'|'created'}|{kind:'mounted';mount:ExpeditionAppMount}>{
 const expected={...confirmed};
 const still=()=>current()&&stage.unchanged()&&equal(stage.pair(),expected)&&saveExpedition(stage.session)===expected.raw;
 try{
  if(explicit!==true||!still()||!await models()||!still())return {kind:'refused'};
  const row=await repo.derive(id,stage.id,stage.source,expected,'primary',saw,box,true);
  if(!still())return {kind:'created'};
  const mount=await mountExpeditionForApp(row,still,models,repo.save);
  return mount?{kind:'mounted',mount}:{kind:'created'};
 }catch{return {kind:'refused'};}
}
