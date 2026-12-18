import './style.css';
import {WATCH_MULTIPLIER,watchAvailability,watchSnapshot,watchStop} from './veille.ts';
import {bearing,screenOctant} from './hud-directions.ts';
import {DEFAULT_MIX,readMix,saveMix,type Mix} from './settings.ts';
import {mapSheet} from './carnet.ts';
import {makeRenderer} from './render.ts';
import {createSoundscape} from './audio.ts';
import {act,attack,canPlace,choose,context,craft,dist,eat,heightAt,isDarkening,isNight,isWet,newWorld,objective,place,restore,serialize,step,warmth,type Build,type P,type State} from './world.ts';

const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.getElementById(s) as T;
const canvas=$<HTMLCanvasElement>('scene');
const seedBox=$<HTMLInputElement>('seed');
const slots=$<HTMLSelectElement>('slots');
const intro=$('intro'), openingView=$('opening-view'), menu=$('pause-panel'),choices=$('choice-panel'),construction=$('build-panel');
const map=$('map-panel'), mapButton=$('map-open'), mapClose=$('map-close');
const watchButton=$<HTMLButtonElement>('watch');
let watching=false;
const note=$('notice'), hint=$('hint'), introNote=$('intro-feedback'),pauseNote=$('pause-feedback');
const marker=document.createElement('span');
marker.className='world-marker';marker.textContent='◆';marker.setAttribute('aria-hidden','true');marker.hidden=true;document.body.append(marker);
let objectivePoint:P|null=null;
const seedDefault=29039;
function chosenSeed():number|null{
  const seed=seedBox.value.trim()===''?seedDefault:Number(seedBox.value);
  return Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff?seed:null;
}
let postcard=newWorld(chosenSeed()??seedDefault), previewTimer=0;
let s=postcard, started=false, mode:Build|null=null, placement:P|null=null, angle=0, azimuth=0;
function setOutline(){
  const sheet=mapSheet(postcard,new Set());
  document.getElementById('opening-coast')?.setAttribute('d',sheet.coast);
  document.getElementById('opening-relief')?.setAttribute('d',sheet.contours.join(''));
  delete openingView.dataset.presented;
}
function redrawSeed(){
  window.clearTimeout(previewTimer);
  const seed=chosenSeed();
  if(!intro.hidden&&seed!==null&&seed!==postcard.seed){postcard=newWorld(seed);setOutline();}
}
const sounds=createSoundscape();
let slot='1',hintStamp=0, tick=0, hudTime=0, saveTime=0, noteTime=0, soundMuted=false;
let scene:ReturnType<typeof makeRenderer>;
const keys=new Set<string>();
let joy={x:0,z:0},joystickID=-1,lag=0;
const SIM_DT=1/60;
const storageKey=(n=slot)=>'duskvarn-v1-'+n;

function getSave(id=slot):State|null{
  try {
    const raw=localStorage.getItem(storageKey(id)),backup=localStorage.getItem(storageKey(id)+'-backup');
    return (raw&&restore(raw))||(backup&&restore(backup))||null;
  }catch{return null;}
}
function feedback(why:string,ok=true){
  note.textContent=why;note.hidden=false;note.dataset.tone=ok?'ok':'warn';noteTime=performance.now()+4300;
  const dialog=!intro.hidden?introNote:!menu.hidden?pauseNote:null;
  for(const n of [introNote,pauseNote])if(n){n.hidden=n!==dialog;n.textContent=n===dialog?why:'';n.dataset.tone=ok?'ok':'warn';}
}
function save(visible=false){
  if(!started)return;
  try {
    const key=storageKey(),prev=localStorage.getItem(key),next=serialize(s);
    if(prev&&prev!==next&&restore(prev))localStorage.setItem(key+'-backup',prev);
    localStorage.setItem(key,next);
    if(visible)feedback('Partie enregistrée dans l’emplacement '+slot+'.');
  }catch{if(visible)feedback('Sauvegarde locale impossible. Exporte la partie pour la conserver.',false);}
}
function stopMovement(){keys.clear();joy={x:0,z:0};joystickID=-1;knob.style.transform='';}
function lockControls(){stopMovement();tick=0;lag=0;}
function begin(w:State){
  watching=false;
  s=w;started=true;intro.hidden=true;menu.hidden=true;choices.hidden=true;map.hidden=true;cancelBuild();
  document.body.classList.add('in-game');lockControls();hud();save();
}
function pause(){
  if(!started||!choices.hidden||!map.hidden)return;
  watching=false;
  menu.hidden=!menu.hidden;lockControls();
  if(!menu.hidden){save();$('resume').focus();}
  else $('pause').focus();
}
function trapDialog(el:HTMLElement){
  el.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    const items=[...el.querySelectorAll<HTMLElement>('button:not(:disabled),[href],input:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')]
      .filter(x=>x.getClientRects().length>0&&!x.closest('[hidden]'));
    if(!items.length)return;
    const from=items.indexOf(document.activeElement as HTMLElement);
    if(from<0||(!e.shiftKey&&from===items.length-1)||(e.shiftKey&&from===0)){
      e.preventDefault();items[e.shiftKey?items.length-1:0].focus();
    }
  });
}
trapDialog(menu);trapDialog(choices);
function cancelBuild(){
  mode=null;placement=null;construction.hidden=true;s.cameraMode='joueur';renderGhost();
}
function showSave(){
  let best=slot;
  if(!getSave(best))for(const id of ['1','2','3'])if(getSave(id)){best=id;break;}
  if(getSave(best)){slot=best;slots.value=best;$('continue').hidden=false;}
}
function outcome(r:{ok:boolean,why:string},tone:Parameters<typeof sounds.play>[0]='outil'){
  watching=false;
  feedback(r.why,r.ok);sounds.play(r.ok?tone:'erreur');if(r.ok)save();hud();
}
function action(){
  if(blocked())return;
  if(mode){applyBuild();return;}
  const r=act(s);
  if(r==='voile'){choices.hidden=false;lockControls();choices.querySelector('button')?.focus();return;}
  outcome(r,r.why.includes('Caisse')?'caisse':r.why.startsWith('Stèle')?'silex':'bois');
}
function blocked(){return !started||!menu.hidden||!choices.hidden||!map.hidden;}
function openMap(){
  if(blocked())return;
  watching=false;
  if(mode)cancelBuild();
  const sheet=mapSheet(s,new Set(s.seen));
  const svg=document.querySelector<SVGElement>('#map-svg')!;
  svg.replaceChildren();
  function draw<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string>,value?:string){
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [name,val] of Object.entries(attrs))node.setAttribute(name,val);
    if(value)node.textContent=value;
    svg.append(node);
  }
  draw('path',{d:sheet.coast,class:'coast'});
  for(const d of sheet.contours)draw('path',{d,class:'contour'});
  draw('text',{x:'184',y:'17',fill:'#ffe0a2','text-anchor':'middle','font-size':'10'},'N');
  draw('path',{d:'M184 21 L188 29 L184 27 L180 29 Z',fill:'#ffe0a2'});
  const me=sheet.marks.find(m=>m.id==='joueur');
  for(const m of sheet.marks.filter(m=>m.id!=='joueur')){
    const flip=m.x>144;
    draw('circle',{cx:String(m.x),cy:String(m.y),r:'2.5',class:'pin','data-repere':m.id});
    draw('text',{x:String(m.x+(flip?-5:5)),y:String(m.y-5),'text-anchor':flip?'end':'start',fill:'#fff3da','font-size':'8'},m.label);
  }
  if(me){
    const towardLeft=me.x>141;
    draw('circle',{cx:String(me.x),cy:String(me.y),r:'5',class:'me','data-repere':'joueur'});
    draw('text',{x:String(me.x+(towardLeft?-8:8)),y:String(me.y+11),'text-anchor':towardLeft?'end':'start',fill:'#ffde9a','font-size':'8'},'Toi');
  }
  const sites=sheet.marks.filter(m=>m.id!=='joueur').map(m=>m.label);
  $('map-legend').textContent=sites.length?'Repères : '+sites.join(' · '):'Aucun lieu repéré. Approche-toi d’un lieu remarquable pour le noter ici.';
  map.hidden=false;lockControls();save();mapClose.focus();hud();
}
function closeMap(){
  if(map.hidden)return;
  map.hidden=true;lockControls();mapButton.focus();hud();
}
mapButton.addEventListener('click',openMap);
mapClose.addEventListener('click',closeMap);
map.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();mapClose.focus();}});
function rotateCamera(delta:number){azimuth=(azimuth+delta)%(Math.PI*2);scene.turn(delta);}
function getFront():P{
  return{x:Math.round(s.player.x+Math.sin(s.player.a)*2.8),z:Math.round(s.player.z+Math.cos(s.player.a)*2.8)};
}
function getPlace():P{ return placement??getFront(); }
function renderGhost(){
  if(!scene)return;
  const p=mode?getPlace():null;
  scene.setGhost?.(mode,p,angle,!!mode&&!!p&&canPlace(s,mode,p).ok);
}
function prepareBuild(){
  if(blocked())return;
  watching=false;
  if(mode){cancelBuild();hud();return;}
  mode='feu';placement=null;angle=0;construction.hidden=false;s.cameraMode='construction';highlightBuild();renderGhost();hud();
}
function highlightBuild(){
  document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.build===mode)));
}
function applyBuild(){
  if(!mode||blocked())return;
  const r=place(s,mode,getPlace(),angle);
  outcome(r,'poser');
  if(r.ok){placement=null;cancelBuild();}
  renderGhost();hud();
}
function labelPoint(p:P,reach=2.65){
  const n=dist(p,s.player);
  if(n<=reach)return {text:'à portée',octant:null};
  const meters=n<reach+2?Math.max(1,Math.ceil(n-reach)):Math.round(n);
  return {text:(n<reach+2?'encore ':'')+meters+' m',octant:screenOctant(p.x-s.player.x,p.z-s.player.z,azimuth)};
}
function hud(){
  const local=(6*60+Math.floor((s.t%900)*1.6))%1440;
  const hour=String(Math.floor(local/60)).padStart(2,'0'),min=String(local%60).padStart(2,'0');
  $('objective').textContent=objective(s);
  watchButton.hidden=blocked()||!!mode||(!watching&&!watchAvailability(s).ok);
  const watchText=watching?'Interrompre la veille (×'+WATCH_MULTIPLIER+')':'Veiller près du feu';
  if(watchButton.textContent!==watchText){watchButton.setAttribute('aria-pressed',String(watching));watchButton.textContent=watchText;}
  bearing($('time'),hour+':'+min+' · '+(isNight(s.t)?'Nuit':isDarkening(s.t)?'Crépuscule':'Jour')+(isWet(s.t)?' · Pluie':'')+' · N',screenOctant(0,-1,azimuth));
  const cover=warmth(s);
  $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp)+(cover.covered?' · À couvert':'');
  $('inventory').textContent=(s.axe?'Hache · ':'')+'Bois '+s.bag.bois+' · Pierre '+s.bag.pierre+' · Fibre '+s.bag.fibre+' · Baies '+s.bag.baies;
  objectivePoint=null;
  let description=mode?canPlace(s,mode,getPlace()).why:context(s);
  let direction:number|null=null;
  function direct(p:P,label:string,reach?:number){
    objectivePoint=p;
    const d=labelPoint(p,reach);
    description=label+d.text;
    direction=d.octant;
  }
  if(!s.axe&&!mode&&description.startsWith('Explore')){
    const needed=({bois:2,pierre:2,fibre:1} as const);
    const nearest=s.nodes.filter(n=>n.left>0&&n.kind!=='baies'&&s.bag[n.kind]<needed[n.kind])
      .sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
    if(nearest)direct(nearest,'Cherche : '+({bois:'bois',pierre:'pierre',fibre:'fibres',baies:'baies'})[nearest.kind]+' · ');
  }
  if(!mode&&s.enemy?.phase==='traque'&&dist(s.enemy,s.player)<7&&cover.fire&&isNight(s.t))description='Le feu tient le Fend-Sel à distance.';
  if(s.dawn&&!s.visits.ruins&&!mode&&dist(s.ruins,s.player)>3.3)direct(s.ruins,description+' · Stèle : ',3.3);
  else if(s.axe&&!s.choice&&!mode&&dist(s.rack,s.player)>4.4)direct(s.rack,description+' · Treuil : ',4.4);
  if(tick!==hintStamp){bearing(hint,description,direction);hintStamp=tick;}
  $('gather').setAttribute('aria-label',mode?'Action : placer la pièce':'Agir');
  const craftLabel=$('craft').querySelector('span');
  if(craftLabel)craftLabel.textContent=s.axe&&s.bag.baies?'Manger':'Fabriquer';
}

const joystick=$('joystick'),knob=$('knob');
function joymove(e:PointerEvent){
  const b=joystick.getBoundingClientRect(),r=Math.max(22,Math.min(b.width,b.height)*.34);
  let x=(e.clientX-b.left-b.width/2)/r,z=(e.clientY-b.top-b.height/2)/r;
  const d=Math.hypot(x,z);
  if(d>1){x/=d;z/=d;}
  joy={x,z};knob.style.transform='translate('+x*r+'px,'+z*r+'px)';
}
joystick.addEventListener('pointerdown',e=>{
  if(blocked()||joystickID>=0)return;
  joystickID=e.pointerId;joystick.setPointerCapture(e.pointerId);joymove(e);e.preventDefault();
});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===joystickID)joymove(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(event,(ev)=>{
  const e=ev as PointerEvent;if(e.pointerId!==joystickID)return;
  joystickID=-1;joy={x:0,z:0};knob.style.transform='';
});
canvas.addEventListener('pointermove',e=>{
  if(!mode||blocked()||e.pointerType==='touch')return;
  const p=scene.aim(e.clientX,e.clientY);
  if(p){placement={x:Math.round(p.x),z:Math.round(p.z)};renderGhost();hud();}
});
canvas.addEventListener('pointerup',e=>{
  if(!mode||blocked())return;
  const p=scene.aim(e.clientX,e.clientY);
  if(p){placement={x:Math.round(p.x),z:Math.round(p.z)};renderGhost();hud();}
  if(p&&e.pointerType==='mouse'&&e.button===0)applyBuild();
});
canvas.addEventListener('wheel',e=>{if(started){scene.zoom(e.deltaY>0?1:-1);e.preventDefault();}},{passive:false});

seedBox.addEventListener('input',()=>{window.clearTimeout(previewTimer);previewTimer=window.setTimeout(redrawSeed,180);});
seedBox.addEventListener('change',redrawSeed);
$('start').addEventListener('click',()=>{
  sounds.unlock();
  const seed=chosenSeed();
  if(seed===null){feedback('Choisis un nombre entier de 0 à 4 294 967 295.',false);return;}
  if(getSave()){
    const free=['1','2','3'].find(i=>!getSave(i));
    if(!free){feedback('Les trois emplacements sont occupés. Reprends une partie ou exporte-la avant de la remplacer.',false);return;}
    slot=free;slots.value=free;
  }
  begin(seed===postcard.seed?postcard:newWorld(seed));feedback('Tu reprends pied dans les sous-bois. Trouve de quoi fabriquer une hache.');
});
$('continue').addEventListener('click',()=>{sounds.unlock();const old=getSave();if(old){begin(old);feedback('Partie reprise, au moment exact de la sauvegarde.');}});
$('pause').addEventListener('click',pause);
$('resume').addEventListener('click',pause);
$('save').addEventListener('click',()=>save(true));
$('gather').addEventListener('click',action);
$('attack').addEventListener('click',()=>{if(!blocked())outcome(attack(s),'frappe');});
function craftOrEat(){if(!blocked())outcome(s.axe&&s.bag.baies?eat(s):craft(s),'silex');}
$('craft').addEventListener('click',craftOrEat);
function toggleWatch(){
  if(blocked()||mode)return;
  if(watching){watching=false;lag=0;feedback('Veille interrompue.');hud();return;}
  const can=watchAvailability(s);
  if(!can.ok){feedback(can.why,false);return;}
  stopMovement();lag=0;watching=true;feedback('Tu veilles près du feu. La veille s’arrête si quelque chose change.');hud();
}
watchButton.addEventListener('click',toggleWatch);
$('build').addEventListener('click',prepareBuild);
$('rotate').addEventListener('click',()=>{angle=(angle+Math.PI/4)%(2*Math.PI);renderGhost();hud();});
$('place').addEventListener('click',applyBuild);
$('cancel-build').addEventListener('click',()=>{cancelBuild();hud();});
$('cancel-choice').addEventListener('click',()=>{choices.hidden=true;lockControls();});
document.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b=>b.addEventListener('click',()=>{
  if(choices.hidden)return;
  const kind=b.dataset.choice;
  if(kind!=='toit'&&kind!=='treuil')return;
  const r=choose(s,kind);choices.hidden=true;lockControls();outcome(r);
}));
document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.addEventListener('click',()=>{
  if(construction.hidden)return;
  const item=b.dataset.build;
  if(item==='feu'||item==='mur'||item==='toit'){mode=item;highlightBuild();renderGhost();hud();}
}));
$('camera-left').addEventListener('click',()=>rotateCamera(-Math.PI/4));
$('camera-right').addEventListener('click',()=>rotateCamera(Math.PI/4));
$('camera-in').addEventListener('click',()=>scene.zoom(-1));
$('camera-out').addEventListener('click',()=>scene.zoom(1));
const mix:Mix=(()=>{try{return readMix(localStorage);}catch{return {...DEFAULT_MIX};}})();
for(const name of ['ambience','effects','music'] as const){
  const control=$<HTMLInputElement>('mix-'+name);
  const label=$('mix-'+name+'-value');
  control.value=String(Math.round(mix[name]*100));
  const refresh=()=>{
    label.textContent=control.value+' %';
    control.setAttribute('aria-valuetext',control.value+' pour cent');
  };
  refresh();
  control.addEventListener('input',()=>{
    mix[name]=Number(control.value)/100;
    refresh();
    sounds.setLevels(mix);
    try{saveMix(localStorage,mix);}catch{}
  });
}
sounds.setLevels(mix);
$('mute').addEventListener('click',e=>{
  soundMuted=!soundMuted;sounds.setMuted(soundMuted);(e.currentTarget as HTMLElement).setAttribute('aria-pressed',String(soundMuted));
  (e.currentTarget as HTMLElement).textContent=soundMuted?'Son coupé':'Son activé';
});
slots.addEventListener('change',()=>{
  const selected=slots.value;
  if(selected===slot||!['1','2','3'].includes(selected))return;
  const existing=getSave(selected);
  if(existing){save();slot=selected;begin(existing);feedback('Emplacement '+slot+' repris.');}
  else {save();slot=selected;save();feedback('Copie enregistrée dans l’emplacement '+slot+'.');}
});
$('export').addEventListener('click',()=>{
  if(!started)return;const url=URL.createObjectURL(new Blob([serialize(s)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='duskvarn-graine-'+s.seed+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
$<HTMLInputElement>('import').addEventListener('change',async e=>{
  const input=e.currentTarget as HTMLInputElement,f=input.files?.[0];input.value='';
  if(!f||f.size>170_000){feedback('Sauvegarde absente ou trop volumineuse.',false);return;}
  const next=restore(await f.text().catch(()=>''));
  if(!next){feedback('Sauvegarde invalide ou incompatible.',false);return;}
  const free=['1','2','3'].find(i=>!getSave(i));
  if(!free){feedback('Aucun emplacement libre ; ta partie actuelle n’a pas été écrasée.',false);return;}
  save();slot=free;slots.value=slot;begin(next);feedback('Partie importée dans l’emplacement '+slot+'.');
});

window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k!=='escape'&&(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement))return;
  if(e.repeat)return;
  if(k==='escape'&&started){
    if(watching){toggleWatch();return;}
    if(!map.hidden)closeMap();
    else if(!choices.hidden){choices.hidden=true;lockControls();}
    else if(mode){cancelBuild();hud();}
    else pause();
    return;
  }
  if(k==='m'&&!map.hidden){closeMap();return;}
  if(blocked())return;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  keys.add(k);
  if(k==='e')action();
  else if(k===' ')outcome(attack(s),'frappe');
  else if(k==='f')craftOrEat();
  else if(k==='g')outcome(eat(s));
  else if(k==='b')prepareBuild();
  else if(k==='m')openMap();
  else if(k==='t')toggleWatch();
  else if(k==='r'&&mode){angle=(angle+Math.PI/4)%(2*Math.PI);renderGhost();hud();}
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',stopMovement);
window.addEventListener('pagehide',()=>save());
document.addEventListener('visibilitychange',()=>{watching=false;lockControls();if(document.hidden)save();});

setOutline();
try{scene=makeRenderer(canvas);}catch{
  $('start').setAttribute('disabled','');feedback('Ce navigateur n’arrive pas à ouvrir le rendu 3D WebGL. Essaie un navigateur récent.',false);
  throw new Error('Duskvarn ne dispose pas de WebGL.');
}
showSave();
if(seedBox.value==='')seedBox.value=String(seedDefault);
hud();
let last=0;
function frame(now:number){
  const dt=last?Math.min(.075,(now-last)/1000):0;last=now;
  if(!intro.hidden){
    if(!document.hidden&&scene.drawTitle(postcard,openingView.getBoundingClientRect())&&openingView.dataset.presented!==String(postcard.seed)){
      openingView.dataset.presented=String(postcard.seed);
    }
    requestAnimationFrame(frame);
    return;
  }
  const active=!blocked()&&!document.hidden;
  if(active){
    const x=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('q')||keys.has('arrowleft')?1:0)+joy.x;
    const z=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('z')||keys.has('arrowup')?1:0)+joy.z;
    const sin=Math.sin(azimuth),cos=Math.cos(azimuth);
    if(watching&&watchStop(s,undefined,{move:Math.hypot(x,z)>.1})){
      watching=false;lag=0;hud();
    }
    lag+=dt*(watching?WATCH_MULTIPLIER:1);
    while(lag>=SIM_DT){
      const pre=watching?watchSnapshot(s):undefined;
      step(s,SIM_DT,{x:x*cos+z*sin,z:z*cos-x*sin},keys.has('shift'));
      lag-=SIM_DT;
      if(watching){
        const halt=watchStop(s,pre);
        if(halt){watching=false;lag=0;feedback(halt.why);save();hud();break;}
      }
    }
    if(s.condition){feedback(s.condition);sounds.play(s.condition.includes('aube')?'aube':s.condition.includes('caisse')?'caisse':'signal');s.condition='';}
    saveTime+=dt;if(saveTime>4){saveTime=0;save();}
  }
  const shelterAudio=warmth(s);
  const hostile=s.enemy&&s.enemy.hp>0&&s.enemy.phase!=='fuite'&&dist(s.enemy,s.player)<15;
  sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:!active,
    shore:Math.max(0,1-Math.max(0,heightAt(s.seed,s.player.x,s.player.z))/5),
    warmShelter:shelterAudio.covered&&shelterAudio.fire,danger:hostile||undefined},dt);

  if(!document.hidden){tick++;hudTime+=dt;if(hudTime>.13){hudTime=0;hud();}renderGhost();scene.draw(s,dt);
    const p=!blocked()&&!mode&&objectivePoint?scene.screenOf?.(objectivePoint):null;
    marker.hidden=!p||p.y<innerHeight*.19||p.y>innerHeight*.72;
    if(p&&!marker.hidden)marker.style.transform='translate3d('+Math.round(p.x-8)+'px,'+Math.round(p.y-9)+'px,0)';
  }
  if(noteTime&&now>noteTime){note.hidden=true;if(introNote)introNote.hidden=true;if(pauseNote)pauseNote.hidden=true;noteTime=0;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
