import {readClochesSession,nomsExcursion} from './cloches-session.ts';
import {slotBytes} from './carnet-ecriture.ts';
import {futureCarnet,restore,type State} from './world.ts';

export const ids=['1','2','3'];
export const saveKey=(id:string)=>'duskvarn-v1-'+id;
export const newerCarnetMessage='Rouvre ce carnet avec une version plus récente du jeu.';
export function readCarnet(id:string,withCloches=false){
  const bytes=slotBytes(localStorage,saveKey(id));
  const {raw,backup}=bytes;
  const qualified=(value:string|null)=>withCloches&&value?readClochesSession(value):null;
  const current=qualified(raw),secondary=qualified(backup);
  const future=(futureCarnet(raw)&&!current)||(backup!==raw&&futureCarnet(backup)&&!secondary);
  const progressed=(s:ReturnType<typeof readClochesSession>)=>!!(s?.seen||s?.excursion);
  const protectBackup=!!secondary?.arpentage&&!current?.arpentage||progressed(secondary)&&!progressed(current);
  const session=future?null:protectBackup?secondary:current||secondary;
  const state=future?null:withCloches?session?.world??null:(raw&&restore(raw))||(backup&&restore(backup))||null;
  const selectedRaw=future?null:withCloches?(session===current&&session?raw:session?backup:null):raw&&restore(raw)?raw:state?backup:null;
  // Do not rotate a readable but obsolete primary over the only advanced copy.
  const canRotate=(value:string)=>!protectBackup&&!!readClochesSession(value);
  return {bytes,state,future,session,selectedRaw,canRotate};
}
export function gameTime(t:number){
  const local=(6*60+Math.floor((t%900)*1.6))%1440;
  return String(Math.floor(local/60)).padStart(2,'0')+':'+String(local%60).padStart(2,'0');
}
export function download(raw:string,name:string){
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=name+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}

export type CarnetImport={id:string}|{error:string};
export function setupCarnets(
  resume:(id:string,s:State)=>void,removed:(id:string)=>void,
  importFile:(file:File,stillOpen:()=>boolean)=>Promise<CarnetImport|null>,withCloches=false
){
  const dialog=document.querySelector<HTMLDialogElement>('#carnets')!;
  const list=document.getElementById('carnet-list')!;
  const message=document.getElementById('carnet-message')!;
  const manage=document.getElementById('manage-saves')!;
  const input=document.querySelector<HTMLInputElement>('#carnet-import')!;
  const fileButton=input.closest('label')!;
  let importAttempt=0;
  function button(label:string,action:()=>void){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=label;
    b.onclick=action;
    return b;
  }
  function render(text:string,full=false){
    list.replaceChildren();
    const entries=ids.map(id=>({id,...readCarnet(id,withCloches)}));
    message.textContent=full&&entries.some(e=>e.future)?'Aucun carnet libre. Les carnets plus récents restent intacts.':text;
    fileButton.hidden=false;
    for(const {id,state,session,selectedRaw,bytes:{raw,backup},future} of entries){
      const row=document.createElement('section');
      list.append(row);
      const title=document.createElement('strong');
      const name='Carnet '+id;
      title.textContent=name+' · '+(future?'Version plus récente':state?'Graine '+state.seed:raw!==null||backup!==null?'Illisible':'Libre');
      row.append(title);
      if(future){
        const detail=document.createElement('p');
        detail.textContent=newerCarnetMessage;
        row.append(detail);
        continue;
      }
      if(raw===null&&backup===null)continue;
      if(state){
        const detail=document.createElement('p');
        const count=state.buildings.length;
        detail.textContent='Jour '+(Math.floor(state.t/900)+1)+' à '+gameTime(state.t)+' · '+
          (session&&nomsExcursion(session)?.marker||(state.region==='shoal'?'Goulet noir':'Rivage'))+' · '+count+(count>1?' constructions':' construction');
        row.append(detail);
      }
      const actions=document.createElement('div');
      row.append(actions);
      if(state)actions.append(button('Reprendre',()=>{
        const latest=readCarnet(id,withCloches).state;
        if(!latest){render('Ce carnet a changé.');return;}
        dialog.close();
        resume(id,latest);
      }));
      actions.append(button('Exporter',()=>download(selectedRaw??backup??raw!,'duskvarn-carnet-'+id)));
      const erase=button('Supprimer',()=>{
        importAttempt++;
        fileButton.hidden=true;
        list.replaceChildren();
        message.textContent='Supprimer définitivement le carnet '+id+(state?' (graine '+state.seed+')':'')+' et sa copie de secours sur cet appareil ?';
        const cancel=button('Annuler',()=>{render('Aucun carnet supprimé.');list.querySelector('button')?.focus();});
        const confirm=button('Confirmer la suppression',()=>{
          try{
            const current=readCarnet(id).bytes;
            if(current.raw!==raw||current.backup!==backup){
              render('Le carnet a changé. Vérifie son contenu avant de le supprimer.');
              return;
            }
            const key=saveKey(id);
            localStorage.removeItem(key+'-backup');
            localStorage.removeItem(key);
          }catch{
            message.textContent='Suppression impossible. Vérifie les autorisations de stockage.';
            return;
          }
          dialog.close();
          removed(id);
        });
        confirm.className='delete-save';
        list.append(cancel,confirm);
        cancel.focus();
      });
      erase.className='delete-save';
      actions.append(erase);
    }
  }
  function open(full=false){
    importAttempt++;
    try{render(full?'Les trois carnets sont occupés. Supprime un carnet pour libérer une place.':'Importe un fichier dans un carnet libre ou reprends une partie enregistrée.',full);}
    catch{message.textContent='Stockage local inaccessible.';}
    dialog.showModal();
  }
  input.addEventListener('change',async()=>{
    const file=input.files?.[0];input.value='';
    if(!file)return;
    const attempt=++importAttempt;
    const stillOpen=()=>dialog.open&&!fileButton.hidden&&attempt===importAttempt;
    const result=await importFile(file,stillOpen);
    if(!result||!stillOpen())return;
    if('error' in result)message.textContent=result.error;
    else render('Partie importée dans le carnet '+result.id+'. Sélectionne Reprendre pour l’ouvrir.');
  });
  manage.onclick=()=>open();
  document.getElementById('close-carnets')!.onclick=()=>dialog.close();
  return open;
}
