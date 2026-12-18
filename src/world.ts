import { generate,heightAt,radiusAt,WORLD_GENERATOR_VERSION } from './terrain.ts';
export { heightAt,radiusAt };
export type P={x:number,z:number};
export type Resource='bois'|'pierre'|'fibre'|'baies';
export type Node=P&{id:string,kind:Resource,left:number,max:number};
export type Build='feu'|'mur'|'toit';
export type Repere='refuge'|'treuil'|'stèle'|'camp';
const reperes:Repere[]=['refuge','treuil','stèle','camp'];
type Building=P&{id:string,kind:Build,a:number};
type Enemy=P&{a:number,phase:'traque'|'alerte'|'charge'|'fuite',hp:number,timer:number,spent:boolean};
type Result={ok:boolean,why:string};
type Bag=Record<Resource,number>;
export type State={
  seed:number,t:number,player:P&{a:number,hp:number,stamina:number,temp:number},nodes:Node[],
  buildings:Building[],enemy:Enemy|null,shelter:P,ruins:P,rack:P,spawn:P,
  choice:null|'toit'|'treuil',cargo:'absent'|'enRoute'|'livre'|'pris', cameraMode?:'joueur'|'construction', hit?:number,
  bag:Bag,axe:boolean,visits:{ruins:boolean},dawn:boolean,died:number,meal:number,fight:number,
  launchAt:number,enemySeen:boolean,serial:number,condition:string, seen:Repere[]
};
const VERSION=1, GENERATOR=WORLD_GENERATOR_VERSION;
export const INITIAL_TIME=498;
export const WINCH_SECONDS=12;
export const costs:Record<Build,Bag>={feu:{bois:3,pierre:3,fibre:0,baies:0},mur:{bois:3,pierre:0,fibre:1,baies:0},toit:{bois:4,pierre:0,fibre:3,baies:0}};
export const toolsCost:Bag={bois:2,pierre:2,fibre:1,baies:0};
const resources=['bois','pierre','fibre','baies'] as const;
const names:Record<Resource,string>={bois:'bois',pierre:'pierre',fibre:'fibre',baies:'baie'};
const empty=():Bag=>({bois:0,pierre:0,fibre:0,baies:0});
const range=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const dist=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z);
const accepted=(why:string):Result=>({ok:true,why});
const refused=(why:string):Result=>({ok:false,why});
export const isWet=(t:number)=>t%900>=610&&t%900<873;
export const isNight=(t:number)=>t%900>=694;
export const isDarkening=(t:number)=>t%900>=595&&t%900<694;

export function newWorld(seed:number):State{
  seed=seed>>>0;
  const g=generate(seed);
  return {...g,seed,t:INITIAL_TIME,player:{...g.spawn,a:Math.PI,hp:100,stamina:100,temp:75},
    buildings:[],enemy:null,choice:null,cargo:'absent',bag:empty(),axe:false,visits:{ruins:false},
    dawn:false,died:0,meal:0,fight:0,launchAt:0,enemySeen:false,serial:0,condition:'',seen:[]};
}
export function reach(s:State):Node|undefined{
  return s.nodes.filter(n=>n.left>0&&dist(n,s.player)<=2.65).sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
}
export function discover(s:State){
  const firstFire=s.buildings.find(b=>b.kind==='feu');
  const sites:[Repere,P|undefined][]=[['refuge',s.shelter],['treuil',s.rack],['stèle',s.ruins],['camp',firstFire]];
  for(const [id,p] of sites)if(p&&!s.seen.includes(id)&&dist(s.player,p)<(id==='camp'?25:11))s.seen.push(id);
}
function costText(cost:Bag):string{return resources.filter(k=>cost[k]).map(k=>cost[k]+' '+names[k]).join(' · ');}
function pay(s:State,c:Bag):boolean{
  if(resources.some(k=>s.bag[k]<c[k]))return false;
  for(const k of resources)s.bag[k]-=c[k];
  return true;
}
export {costText};
export function gather(s:State):Result{
  const n=reach(s);
  if(!n)return refused('Approche une branche, un amas de pierre ou une touffe de fibres.');
  if(s.player.stamina<4)return refused('Reprends ton souffle.');
  s.player.stamina-=n.kind==='bois'&&s.axe?7:4;
  const amount=Math.min(n.left,n.kind==='bois'&&s.axe?3:1);
  n.left-=amount;s.bag[n.kind]+=amount;
  return accepted('+'+amount+' '+names[n.kind]);
}
export function craft(s:State):Result{
  if(s.axe)return refused('Tu possèdes déjà une hache de silex.');
  if(!pay(s,toolsCost))return refused('Hache : '+costText(toolsCost));
  s.axe=true;return accepted('Hache de silex fabriquée. Les branches cèdent plus vite.');
}
export function eat(s:State):Result{
  if(!s.bag.baies)return refused('Aucune baie dans le sac.');
  s.bag.baies--;s.meal=55;s.player.stamina=Math.min(100,s.player.stamina+22);
  return accepted('Baie mangée. Ton endurance revient plus vite pendant un moment.');
}

export function canPlace(s:State,kind:Build,p:P):Result{
  if(!Number.isFinite(p.x+p.z)||dist(s.player,p)>9)return refused('Terrain hors de portée');
  const h=heightAt(s.seed,p.x,p.z);
  const corners=[[-.75,-.75],[-.75,.75],[.75,-.75],[.75,.75]].map(([x,z])=>heightAt(s.seed,p.x+x,p.z+z));
  if(Math.min(h,...corners)<.36)return refused('Sol trop près de l’eau');
  if(Math.max(h,...corners)-Math.min(h,...corners)>.67)return refused('Terrain trop incliné');
  if(s.buildings.length>=100)return refused('Limite de construction atteinte');
  if(s.buildings.some(b=>dist(p,b)<(b.kind===kind?1.7:1.04)&&
    !((b.kind==='feu'&&kind==='toit')||(b.kind==='toit'&&kind==='feu'))))return refused('Emplacement occupé');
  if(kind==='mur'&&dist(p,s.player)<.9)return refused('Tu te tiens sur l’emplacement');
  if(s.nodes.some(n=>n.left>0&&n.kind==='bois'&&n.max>=5&&dist(n,p)<1.17))return refused('Tronc sur l’emplacement');
  if(resources.some(k=>s.bag[k]<costs[kind][k]))return refused('Il faut '+costText(costs[kind]));
  return accepted('Emplacement valide');
}
export function place(s:State,kind:Build,p:P,a:number):Result{
  const ret=canPlace(s,kind,p);if(!ret.ok)return ret;
  pay(s,costs[kind]);s.buildings.push({id:'pose-'+ ++s.serial,kind,x:p.x,z:p.z,a:range(a,-100,100)});discover(s);
  return accepted(({feu:'Le foyer est allumé.',mur:'Paroi de bois posée.',toit:'L’abri coupe la pluie.'})[kind]);
}
export function choose(s:State,c:'toit'|'treuil'):Result{
  if(dist(s.player,s.rack)>4.4)return refused('Approche le vieux treuil sur la grève.');
  if(s.choice)return refused('La voile est déjà en service.');
  s.choice=c;discover(s);
  if(c==='treuil'){s.cargo='enRoute';s.launchAt=s.t;return accepted('Le vent tire sur la voile. La caisse sera là dans douze secondes.');}
  const p={x:s.shelter.x,z:s.shelter.z};
  s.buildings.push({id:'pose-'+ ++s.serial,kind:'toit',...p,a:0});
  return accepted('La toile est tendue au refuge : abri garanti, pas de cargaison.');
}
export function useCargo(s:State):Result{
  if(s.cargo!=='livre'||dist(s.player,s.rack)>4.4)return refused('Aucune caisse à ouvrir ici.');
  s.cargo='pris';s.bag.bois+=5;s.bag.pierre+=3;s.bag.fibre+=2;
  return accepted('Caisse ouverte : +5 bois, +3 pierre, +2 fibres.');
}
export function warmth(s:State){
  const covered=s.buildings.some(b=>b.kind==='toit'&&dist(b,s.player)<2.45)||dist(s.shelter,s.player)<1.58;
  const fire=s.buildings.some(b=>b.kind==='feu'&&dist(b,s.player)<5.4&&
    (!isWet(s.t)||s.buildings.some(r=>r.kind==='toit'&&dist(b,r)<2.65)||dist(s.shelter,b)<1.85));
  return {covered,fire};
}
function walkable(s:State,from:P,p:P){
  const h=heightAt(s.seed,p.x,p.z);
  if(h<.30||Math.abs(h-heightAt(s.seed,from.x,from.z))>.13+dist(from,p)*.60)return false;
  for(const b of s.buildings){
    if(b.kind!=='mur')continue;
    const dx=p.x-b.x,dz=p.z-b.z, c=Math.cos(b.a),sin=Math.sin(b.a);
    if(Math.abs(dx*c+dz*sin)<1.31&&Math.abs(dz*c-dx*sin)<.44)return false;
  }
  for(const n of s.nodes){
    if(n.left>0&&(n.kind==='bois'||n.kind==='pierre')&&n.max>=5&&dist(n,p)<(n.kind==='pierre'?1.15:.64)&&dist(n,p)<=dist(n,from))return false;
  }
  return true;
}
function move(s:State,entity:P,x:number,z:number){
  const next={x:entity.x+x,z:entity.z+z};
  if(walkable(s,entity,next)){entity.x=next.x;entity.z=next.z;return;}
  if(x&&walkable(s,entity,{x:next.x,z:entity.z}))entity.x=next.x;
  if(z&&walkable(s,entity,{x:entity.x,z:next.z}))entity.z=next.z;
}
function wallBetween(s:State,from:P,to:P):Building|undefined{
  for(const b of s.buildings){
    if(b.kind!=='mur')continue;
    const c=Math.cos(b.a),q=Math.sin(b.a);
    const local=(p:P)=>{const dx=p.x-b.x,dz=p.z-b.z;return [dx*c+dz*q,dz*c-dx*q] as const;};
    const a=local(from),p=local(to),r=[1.31,.43];let t0=0,t1=1,clear=false;
    for(let i=0;i<2;i++){
      const d=p[i]-a[i];
      if(Math.abs(d)<1e-8){if(Math.abs(a[i])>=r[i]){clear=true;break;}continue;}
      const u=(-r[i]-a[i])/d,v=(r[i]-a[i])/d;
      t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));
      if(t0>t1){clear=true;break;}
    }
    if(!clear)return b;
  }
}
export function attack(s:State):Result{
  if(s.fight>0||s.player.stamina<12)return refused('Reprends ton souffle avant de frapper.');
  s.fight=.60;s.player.stamina-=12;s.hit=.25;
  const e=s.enemy;
  if(!e||dist(e,s.player)>2.7)return refused('Coup dans le vide.');
  if(wallBetween(s,s.player,e))return refused('Le mur intercepte le coup.');
  if(dist(e,s.player)>.7){const a=Math.atan2(e.x-s.player.x,e.z-s.player.z); if(Math.cos(a-s.player.a)<.12)return refused('Oriente-toi vers le Fend-Sel.');}
  e.hp-=s.axe?23:9;
  if(e.hp<=0){s.enemy=null;s.bag.fibre+=2;return accepted('Le Fend-Sel se brise : +2 fibres.');}
  e.phase='fuite';e.timer=.65;e.spent=true;
  return accepted('Fend-Sel repoussé.');
}

function initEnemy(s:State){
  const direction=((s.seed*19)%360)*Math.PI/180;
  for(let i=0;i<16;i++){
    const a=direction+i*.7,p={x:s.player.x+Math.sin(a)*11,z:s.player.z+Math.cos(a)*11};
    if(heightAt(s.seed,p.x,p.z)>.65){
      s.enemy={...p,a:a+Math.PI,phase:'traque',hp:42,timer:0,spent:false};
      s.enemySeen=true;s.condition='Un grincement vient des buissons. Le Fend-Sel se montre.';return;
    }
  }
}
function enemyStep(s:State,dt:number){
  const e=s.enemy;
  if(!e)return;
  if(!isNight(s.t)&&s.dawn){s.enemy=null;return;}
  const dx=s.player.x-e.x,dz=s.player.z-e.z,d=Math.hypot(dx,dz);
  e.timer-=dt;
  const a=Math.atan2(dx,dz);
  const fire=warmth(s).fire, wall=wallBetween(s,e,s.player);
  if(e.phase==='traque'){
    e.a=a;
    if(d<3.5&&!fire&&!wall){e.phase='alerte';e.timer=1.05;e.spent=false;s.condition='Le Fend-Sel ouvre sa carapace. Écarte-toi !';}
    else if(wall){
      const vx=Math.cos(wall.a),vz=Math.sin(wall.a);
      const side=((e.x-wall.x)*vx+(e.z-wall.z)*vz<0?-1:1);
      const tx=wall.x+vx*side*1.95,tz=wall.z+vz*side*1.95;
      const around=Math.atan2(tx-e.x,tz-e.z);
      e.a=around;move(s,e,Math.sin(around)*dt*1.8,Math.cos(around)*dt*1.8);
    }else if(d>2.9&&(d>6||!fire))move(s,e,Math.sin(a)*dt*2,Math.cos(a)*dt*2);
  } else if(e.phase==='alerte'){
    if(e.timer<=0){e.phase='charge';e.timer=.67;}
  } else if(e.phase==='charge'){
    move(s,e,Math.sin(e.a)*dt*7.9,Math.cos(e.a)*dt*7.9);
    if(!e.spent&&dist(e,s.player)<1.23&&!wallBetween(s,e,s.player)){s.player.hp-=20;e.spent=true;s.condition='Le choc te coupe le souffle.';}
    if(e.timer<=0){e.phase='fuite';e.timer=1.35;}
  } else if(e.phase==='fuite'){
    if(d<4)move(s,e,-Math.sin(a)*dt*1.6,-Math.cos(a)*dt*1.6);
    if(e.timer<=0)e.phase='traque';
  }
}
export function step(s:State,dt:number,dir:P,sprint=false){
  if(!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.25,dt);
  const wasDay=Math.floor(s.t/900);
  s.t+=dt;
  if(Math.floor(s.t/900)>wasDay){s.dawn=true;s.condition='Tu as tenu jusqu’à l’aube. La grève te rend le jour.';}
  if(s.cargo==='enRoute'&&s.t-s.launchAt>=WINCH_SECONDS){s.cargo='livre';s.condition='La caisse du treuil a touché le quai.';}
  s.hit=Math.max(0,(s.hit??0)-dt);s.fight=Math.max(0,s.fight-dt);s.meal=Math.max(0,s.meal-dt);
  const length=Math.hypot(dir.x,dir.z);
  const running=length>.1&&sprint&&s.player.stamina>10;
  if(length>.025){
    const speed=(running?7.3:4.7)*Math.min(1,length);
    const unit={x:dir.x/length,z:dir.z/length};
    s.player.a=Math.atan2(unit.x,unit.z);
    const n=Math.max(1,Math.ceil(speed*dt/.30));
    for(let i=0;i<n;i++)move(s,s.player,unit.x*speed*dt/n,unit.z*speed*dt/n);
  }
  s.player.stamina=range(s.player.stamina+dt*(running?-14:s.meal>0?16:9),0,100);
  const w=warmth(s),outside=!w.covered;
  const thermal=w.fire?14:(isWet(s.t)&&outside?-3.1:isNight(s.t)&&outside?-1.35:w.covered?2.8:.95);
  s.player.temp=range(s.player.temp+dt*thermal,0,100);
  s.player.hp=range(s.player.hp+dt*(s.player.temp<=14?-2.8:w.fire?.6:0),0,100);
  if(isNight(s.t)&&!s.enemySeen&&s.t%900>=707&&!s.dawn)initEnemy(s);
  enemyStep(s,dt);
  discover(s);
  if(s.player.hp<=0){
    // Seule une fraction du stock de matériaux est perdue ; les ouvrages et choix persistent.
    const last=s.buildings.find(b=>b.kind==='toit')??s.spawn;
    s.player.x=last.x;s.player.z=last.z;s.player.hp=85;s.player.temp=62;s.player.stamina=90;
    for(const k of resources)s.bag[k]-=Math.floor(s.bag[k]*.33);
    s.died++;s.enemy=null;s.condition='Tu reprends connaissance. Ton abri et tes découvertes sont intacts.';
  }
}
function winchETA(s:State){return Math.max(1,Math.ceil(WINCH_SECONDS-(s.t-s.launchAt)));}
export function context(s:State):string{
  if(dist(s.player,s.rack)<4.4){
    if(s.cargo==='livre')return 'Ouvrir la caisse du quai';
    if(s.cargo==='enRoute')return 'Treuil · arrivée dans '+winchETA(s)+' s';
    if(!s.choice)return 'Choisir quoi faire de la voile';
  }
  if(dist(s.player,s.ruins)<3.3&&!s.visits.ruins)return 'Lire la stèle brisée';
  const n=reach(s);
  return n?({bois:s.axe?'Couper le bois':'Ramasser du bois',pierre:'Ramasser des pierres',fibre:'Cueillir des fibres',baies:'Cueillir des baies'})[n.kind]:'Explore le littoral et les sous-bois.';
}
export function act(s:State):Result|'voile'{
  if(dist(s.player,s.rack)<4.4){
    if(s.cargo==='livre')return useCargo(s);
    if(s.cargo==='enRoute')return refused('Caisse en route · encore '+winchETA(s)+' s.');
    if(!s.choice)return 'voile';
  }
  if(dist(s.player,s.ruins)<3.3&&!s.visits.ruins){
    s.visits.ruins=true;
    return accepted('Stèle : « Quand la ligne de sel pâlit, les îles envoient leurs gardiens. »');
  }
  return gather(s);
}
export function objective(s:State){
  if(s.dawn)return !s.visits.ruins?'Première aube · explore les ruines au nord':s.cargo==='livre'?'Première aube · récupère la caisse au quai':'Première aube · tu as survécu';
  if(isNight(s.t)){
    const seconds=Math.max(1,Math.ceil(900-(s.t%900)));
    const duration=seconds>=60?Math.floor(seconds/60)+' min '+String(seconds%60).padStart(2,'0')+' s':seconds+' s';
    return 'Tiens jusqu’à l’aube · '+duration;
  }
  if(!s.axe){const missing=resources.filter(k=>s.bag[k]<toolsCost[k]);
    return 'Fabrique une hache · '+(missing.length?'manque '+missing.map(k=>(toolsCost[k]-s.bag[k])+' '+names[k]).join(', '):'les matériaux sont prêts');}
  if(!s.choice)return 'Suis la côte à l’est · la voile de l’épave';
  if(s.cargo==='enRoute'&&dist(s.player,s.rack)<11)return 'Caisse en route · '+winchETA(s)+' s';
  if(s.cargo==='livre')return 'Récupère la caisse au quai';
  if(!s.buildings.some(b=>b.kind==='feu'))return 'Bâtis un foyer · 3 bois, 3 pierre';
  if(!s.buildings.some(b=>b.kind==='toit'))return 'Prépare un toit ou gagne le refuge sous roche';
  return 'L’abri est prêt · explore ou prends des réserves';
}
export function serialize(s:State):string{
  const delta=Object.fromEntries(s.nodes.filter(n=>n.left!==n.max).map(n=>[n.id,n.left]));
  return JSON.stringify({version:VERSION,generator:GENERATOR,seed:s.seed,t:s.t,player:s.player,bag:s.bag,buildings:s.buildings,enemy:s.enemy,
    choice:s.choice,cargo:s.cargo,launchAt:s.launchAt,axe:s.axe,visits:s.visits,dawn:s.dawn,died:s.died,meal:s.meal,enemySeen:s.enemySeen,serial:s.serial,seen:s.seen,delta});
}
const finite=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const point=(p:unknown):p is P=>!!p&&typeof p==='object'&&'x'in p&&'z'in p&&finite(p.x,-150,150)&&finite(p.z,-150,150);
export function restore(raw:string):State|null{
  if(raw.length>170_000)return null;
  try{
    const j=JSON.parse(raw);
    if(!j||j.version!==VERSION||j.generator!==GENERATOR||
      !Number.isInteger(j.seed)||!finite(j.seed,0,0xffffffff)||!finite(j.t,0,1e9)||
      !point(j.player)||!j.bag||!Array.isArray(j.buildings)||j.buildings.length>101||!j.delta||
      !finite(j.serial,0,1e6)||!finite(j.died,0,1e6)||!finite(j.meal,0,55)||!finite(j.launchAt,0,j.t)||
      ![null,'toit','treuil'].includes(j.choice)||!['absent','enRoute','livre','pris'].includes(j.cargo)||
      typeof j.axe!=='boolean'||typeof j.dawn!=='boolean'||typeof j.visits?.ruins!=='boolean'||typeof j.enemySeen!=='boolean')return null;
    const pl=j.player as State['player'];
    if(!finite(pl.a,-10,10)||!finite(pl.hp,0,100)||!finite(pl.temp,0,100)||!finite(pl.stamina,0,100))return null;
    if(!resources.every(k=>Number.isInteger(j.bag[k])&&finite(j.bag[k],0,1e6)))return null;
    const ids=new Set<string>();
    for(const b of j.buildings){
      const id=b?.id;
      if(!b||typeof id!=='string'||!/^pose-\d{1,7}$/.test(id)||ids.has(id)||!['mur','feu','toit'].includes(b.kind)||!finite(b.a,-100,100)||!point(b))return null;
      ids.add(id);
    }
    const e=j.enemy as Enemy|null;
    if(e&&(!point(e)||!finite(e.hp,1,42)||!finite(e.a,-10,10)||!finite(e.timer,-1e9,5)||!['traque','alerte','charge','fuite'].includes(e.phase)||typeof e.spent!=='boolean'))return null;
    const s=newWorld(j.seed), byID=new Map(s.nodes.map(n=>[n.id,n]));
    if(Object.keys(j.delta).length>s.nodes.length)return null;
    for(const [id,left] of Object.entries(j.delta)){const n=byID.get(id);if(!n||!finite(left,0,n.max)||!Number.isInteger(left))return null;n.left=left;}
    const known=j.seen===undefined?[]:j.seen;
    if(!Array.isArray(known)||known.length>4||known.some(id=>!reperes.includes(id))||new Set(known).size!==known.length)return null;
    const next:State={...s,seen:known,t:j.t,player:pl,bag:j.bag,buildings:j.buildings,enemy:e,choice:j.choice,cargo:j.cargo,launchAt:j.launchAt,
      axe:j.axe,visits:j.visits,dawn:j.dawn,died:j.died,meal:j.meal,enemySeen:j.enemySeen,serial:j.serial};
    discover(next);return next;
  }catch{return null;}
}
