/** LAB P1a: pure authoritative snapshot transactions. NOT State, wire format,
 * world trust boundary, UI, automatic casier draw or actual economy balance. */
import {J6,worldPoint,localPoint,sweepLevelVolumes,type Terrain,type Pose,type Volume} from './construction-mezzanine.ts';
import {groundRouteClearanceTerrain,type RawTerrainPlan,type FoundationMode} from './construction-mezzanine-terrain.ts';
import {createAutonomousDatum,type AutonomousDatum} from './construction-mezzanine-autonomous.ts';
import {planAssembly,transitionAssembly,type AssemblyPlan,type Member,type AssemblyOptions,type AssemblyFailureSink} from './construction-mezzanine-assembly.ts';
export type Cost={bois:number;pierre:number;planche:number;corde:number};
export type Funds={bag:{bois:number;pierre:number};atelier:{planche:number;corde:number}};
/** count includes existing paid/free parts, e.g. J2 ramps without serial IDs.
 * freeSailLastId is a fact to be derived and authenticated by the future State
 * adapter from exact historical refuge choice/position/unpaid shape. */
export type LegacySummary={count:number;ids:string[];freeSailLastId?:string};
export type AuthorityPlayer={owner:string;x:number;z:number;region:string;atSea:boolean;bench2:boolean;occupation:null|{memberId:string;surfaceId:string}};
export type AuthorityInit={epoch:number;serial:number;stock:Funds;legacy:LegacySummary;player:AuthorityPlayer};
type PurchasedSupport={id:string;family:'P18'|'P28';length:number};
export type PaidMember={id:string;kind:Member;priceRevision:1;paid:Cost;supports:PurchasedSupport[]};
export type AuthorityReference={reference:AutonomousDatum;owner:string;perimeter:'left'|'right'|null;members:PaidMember[]};
export type AuthorityState=AuthorityInit&{references:AuthorityReference[]};
export type AuthorityIntent=({action:'new';kind:Member;pose:Pose;mode:FoundationMode;perimeter?:'left'|'right'}|{action:'add';refId:string;kind:Member;perimeter?:'left'|'right'}|{action:'remove';memberId:string});
export type AuthorityContext={revision:number;terrain:Terrain;options:(ref:AutonomousDatum)=>{obstacles:readonly Volume[];permitted:(x:number,z:number)=>boolean};guard:(before:AuthorityState,after:AuthorityState,geometry:AuthorityGeometry)=>boolean};
type OwnedValue<T>={id:string;value:T};
export type AuthorityUnit={id:string;refId:string;owner:string;kind:Member;surfaces:OwnedValue<AssemblyPlan['surfaces'][number]>[];volumes:OwnedValue<Volume>[];stacks:OwnedValue<AssemblyPlan['stacks'][number]>[];portals:(OwnedValue<AssemblyPlan['portals'][number]>&{from:string;to:string})[];seats:(OwnedValue<AssemblyPlan['seats'][number]>&{dependent:string;support:string})[]};
export type AuthorityGeometry={plans:{refId:string;plan:AssemblyPlan}[];units:AuthorityUnit[]};
export type AuthorityTicket={epoch:number;contextRevision:number;intent:AuthorityIntent;memberId:string;refId:string;cost:Cost;direction:'debit'|'refund';before:AuthorityState;preview:AuthorityGeometry};
export type AuthorityReceipt={memberId:string;refId:string;cost:Cost;direction:'debit'|'refund';epoch:number};
type Result<T>={ok:true;why?:never}&T|{ok:false;why:string};
const fail=(why:string)=>({ok:false as const,why});
const eps=1e-8,ORDER=['D','L','B','H'] as const,KEYS=['bois','pierre','planche','corde'] as const;
const int=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
const finite=(...v:number[])=>v.every(Number.isFinite),idNumber=(s:string)=>typeof s==='string'&&/^pose-[1-9][0-9]*$/.test(s)?Number(s.slice(5)):NaN;
const refNumber=(s:string)=>typeof s==='string'&&/^j6-[1-9][0-9]*$/.test(s)?Number(s.slice(3)):NaN;
const keys=(o:unknown,allowed:readonly string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>allowed.includes(k));
const ownerKind=(id:string):Member|undefined=>id==='deck'||id.startsWith('deck-')?'D':id.startsWith('landing:')||id.startsWith('landing-')?'L':id.startsWith('low:')?'B':id.startsWith('high:')?'H':undefined;
function freeze<T>(v:T):T{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
function same(a:unknown,b:unknown):boolean{if(Object.is(a,b))return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const aa=a as Record<string,unknown>,bb=b as Record<string,unknown>,k=Object.keys(aa),l=Object.keys(bb);return k.length===l.length&&k.every(x=>Object.hasOwn(bb,x)&&same(aa[x],bb[x]));}
const copy=structuredClone;
function amount(c:Cost){return keys(c,KEYS)&&KEYS.every(k=>int(c[k],0,k==='bois'||k==='pierre'?1000000:99));}
function validFunds(s:Funds){return keys(s,['bag','atelier'])&&keys(s.bag,['bois','pierre'])&&keys(s.atelier,['planche','corde'])&&amount({...s.bag,...s.atelier});}
function validPlayer(p:AuthorityPlayer){return keys(p,['owner','x','z','region','atSea','bench2','occupation'])&&typeof p.owner==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(p.owner)&&finite(p.x,p.z)&&typeof p.region==='string'&&typeof p.atSea==='boolean'&&typeof p.bench2==='boolean'&&(p.occupation===null||keys(p.occupation,['memberId','surfaceId'])&&int(idNumber(p.occupation.memberId),1)&&typeof p.occupation.surfaceId==='string');}
function validState(s:AuthorityState){
 if(!keys(s,['epoch','serial','stock','legacy','player','references'])||!int(s.epoch)||!int(s.serial)||!validFunds(s.stock)||!validPlayer(s.player)||!keys(s.legacy,['count','ids','freeSailLastId'])||!int(s.legacy.count,0,101)||!Array.isArray(s.legacy.ids)||s.legacy.ids.length>s.legacy.count||!Array.isArray(s.references))return false;
 const ids=[...s.legacy.ids],refs=new Set<string>();let count=s.legacy.count;
 for(const r of s.references){
  if(!keys(r,['reference','owner','perimeter','members'])||!r.reference||!keys(r.reference,['id','pose','mode','datum'])||!int(refNumber(r.reference.id),1,s.serial)||refs.has(r.reference.id)||typeof r.owner!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(r.owner)||!Array.isArray(r.members)||!r.members.length||r.members.length>4)return false;
  refs.add(r.reference.id);if(r.members.some(m=>!m||!keys(m,['id','kind','priceRevision','paid','supports'])))return false;const kinds=r.members.map(m=>m.kind);
  if(kinds.some(k=>!ORDER.includes(k))||new Set(kinds).size!==kinds.length||!same(kinds,ORDER.filter(k=>kinds.includes(k)))|| (kinds.includes('L')?r.perimeter!=='left'&&r.perimeter!=='right':r.perimeter!==null))return false;
  for(const m of r.members){if(!keys(m,['id','kind','priceRevision','paid','supports'])||!int(idNumber(m.id),refNumber(r.reference.id),s.serial)||m.priceRevision!==1||!amount(m.paid)||!Array.isArray(m.supports)||m.supports.length!==(m.kind==='H'?6:4)||m.supports.some(v=>!keys(v,['id','family','length'])||typeof v.id!=='string'||!supportWoodCharge([{family:v.family,length:v.length}]).ok)||new Set(m.supports.map(v=>v.id)).size!==m.supports.length)return false;ids.push(m.id);count++;}
 }
 if(ids.some(id=>!int(idNumber(id),1,s.serial))||new Set(ids).size!==ids.length||count>101)return false;
 for(const r of s.references){const anchor=`pose-${refNumber(r.reference.id)}`;if(s.legacy.ids.includes(anchor)||s.references.some(q=>q!==r&&q.members.some(m=>m.id===anchor)))return false;}
 if(s.legacy.freeSailLastId!==undefined&&!s.legacy.ids.includes(s.legacy.freeSailLastId))return false;
 if(count===101&&s.legacy.freeSailLastId!==`pose-${s.serial}`)return false;
 return true;
}
export function createAuthority(init:AuthorityInit):Result<{state:AuthorityState}>{if(!keys(init,['epoch','serial','stock','legacy','player']))return fail('snapshot invalide');const state={...copy(init),references:[]};return validState(state)?{ok:true,state:freeze(state)}:fail('snapshot invalide');}
/** Model a separate authoritative world event. Epoch always increases even if
 * values return to A (ABA); caller must own current world head, not old fork. */
export function refreshAuthority(s:AuthorityState,patch:Partial<Pick<AuthorityInit,'stock'|'player'|'legacy'|'serial'>>):Result<{state:AuthorityState}>{if(!validState(s)||!keys(patch,['stock','player','legacy','serial'])||!int(s.epoch+1)||patch.serial!==undefined&&patch.serial<s.serial||patch.legacy!==undefined&&(!patch.legacy||!Array.isArray(patch.legacy.ids)||patch.legacy.ids.some(id=>!s.legacy.ids.includes(id)&&idNumber(id)<=s.serial)))return fail('snapshot invalide');const state={...copy(s),...copy(patch),epoch:s.epoch+1};return validState(state)?{ok:true,state:freeze(state)}:fail('snapshot invalide');}
/** One rounded charge per real member; P28 weight 2, P18 weight 1; exact
 * physical cm lattice, not a count of binary segments. */
export function supportWoodCharge(stacks:readonly {family:'P18'|'P28';length:number}[]):Result<{wood:number}>{
 if(!Array.isArray(stacks)||stacks.length>18)return fail('appuis invalides');let cm=0;
 for(const s of stacks){if(!keys(s,['family','length']))return fail('appui invalide');const n=Math.round(s.length*100);if((s.family!=='P18'&&s.family!=='P28')||!finite(s.length)||Math.abs(n-s.length*100)>eps||n<10||n>325||n%5!==0)return fail('longueur invalide');cm+=n*(s.family==='P28'?2:1);}
 return {ok:true,wood:Math.ceil(cm/200)};
}
const purchasedSupports=(p:AssemblyPlan,k:Member):PurchasedSupport[]=>p.stacks.filter(s=>ownerKind(s.request.owner)===k).map(s=>({id:s.request.id,family:s.request.family,length:s.length}));
function memberPrice(p:AssemblyPlan,k:Member):Cost|undefined{
 const base={D:{bois:5,planche:2},L:{bois:4,planche:2},B:{bois:5,planche:3},H:{bois:6,planche:4}}[k];const f=p.stacks.filter(s=>ownerKind(s.request.owner)===k);const n=k==='H'?6:4;if(f.length!==n)return;const w=supportWoodCharge(f.map(s=>({family:s.request.family,length:s.length})));if(!w.ok)return;
 return {bois:base.bois+w.wood,pierre:n,planche:base.planche,corde:1};
}
function contextOptions(c:AuthorityContext,r:AuthorityReference):AssemblyOptions|undefined{const o=c.options(r.reference);if(!o||!Array.isArray(o.obstacles)||typeof o.permitted!=='function')return;return {obstacles:o.obstacles,permitted:o.permitted,...(r.perimeter?{perimeter:r.perimeter}:{})};}
const validContext=(c:AuthorityContext)=>!!c&&int(c.revision)&&typeof c.terrain==='function'&&typeof c.options==='function'&&typeof c.guard==='function';
const raw=(p:AssemblyPlan):RawTerrainPlan=>({mode:p.mode,pose:p.pose,datum:p.datum,top:p.top,stacks:p.stacks,feet:p.feet,surfaces:p.surfaces,volumes:p.volumes,portals:p.portals,seats:p.seats,reservations:[]});
function inWorld(v:Volume,p:Pose){const b=v.bounds;return [worldPoint(p,b.xMin,b.zMin),worldPoint(p,b.xMin,b.zMax),worldPoint(p,b.xMax,b.zMin),worldPoint(p,b.xMax,b.zMax)];}
/** Exact 2D oriented rectangle SAT plus strict positive Y overlap. Face contact
 * permitted; no global AABB or bounding kit rectangle. */
function crossOverlap(a:Volume,ap:Pose,b:Volume,bp:Pose){if(Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)<=eps)return false;const aa=inWorld(a,ap),bb=inWorld(b,bp);for(const t of [ap.a,ap.a+Math.PI/2,bp.a,bp.a+Math.PI/2]){const c=Math.cos(t),s=Math.sin(t),x=aa.map(q=>q.x*c+q.z*s),y=bb.map(q=>q.x*c+q.z*s);if(Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y))<=eps)return false;}return true;}
function routeConflict(a:AssemblyPlan,b:AssemblyPlan,terrain:Terrain){
 for(const r of a.routes){for(const s of r.sweeps){const p=localPoint(b.pose,s.from.x,s.from.z),q=localPoint(b.pose,s.to.x,s.to.z);if(sweepLevelVolumes(p,q,s.from.y,s.to.y,b.volumes)||sweepLevelVolumes(p,q,s.from.y+.05,s.to.y+.05,b.volumes))return true;}
  if(r.clearance&&!groundRouteClearanceTerrain(raw(b),r.samples,terrain).ok)return true;
 }return false;
}
function project(r:AuthorityReference,p:AssemblyPlan):AuthorityUnit[]|undefined{
 const member=(kind:Member|undefined)=>r.members.find(m=>m.kind===kind);const surface=(id:string)=>id==='ground'?'ground':`${member(ownerKind(id))?.id}/surface/${id}`;
 const portalOwner=(q:AssemblyPlan['portals'][number])=>q.from==='ground'||ownerKind(q.from)==='B'||ownerKind(q.to)==='B'?'B':ownerKind(q.from)==='H'||ownerKind(q.to)==='H'?'H':'L';
 const units=r.members.map(m=>({id:m.id,refId:r.reference.id,owner:r.owner,kind:m.kind,surfaces:p.surfaces.filter(v=>ownerKind(v.id)===m.kind).map(value=>({id:`${m.id}/surface/${value.id}`,value})),volumes:p.volumes.filter(v=>ownerKind(v.id)===m.kind).map(value=>({id:`${m.id}/volume/${value.id}`,value})),stacks:p.stacks.filter(v=>ownerKind(v.request.owner)===m.kind).map(value=>({id:`${m.id}/stack/${value.request.id}`,value})),portals:p.portals.filter(v=>portalOwner(v)===m.kind).map(value=>({id:`${m.id}/portal/${value.id}`,value,from:surface(value.from),to:surface(value.to)})),seats:p.seats.filter(v=>ownerKind(v.dependent)===m.kind).map(value=>({id:`${m.id}/seat/${value.id}`,value,dependent:`${m.id}/volume/${value.dependent}`,support:`${member(ownerKind(value.support))?.id}/volume/${value.support}`}))}));
 const ss=new Set(units.flatMap(u=>u.surfaces.map(v=>v.id))),vv=new Set(units.flatMap(u=>u.volumes.map(v=>v.id)));if(ss.size!==p.surfaces.length||vv.size!==p.volumes.length||units.some(u=>u.portals.some(v=>v.from!=='ground'&&!ss.has(v.from)||!ss.has(v.to))||u.seats.some(v=>!vv.has(v.dependent)||!vv.has(v.support))))return;return units;
}
/** True current or candidate plans from immutable logical records and external
 * authoritative context. Recompute all price facts; no caller geometry or cost. */
function deriveGeometry(s:AuthorityState,c:AuthorityContext):Result<{units:AuthorityUnit[];plans:AuthorityGeometry['plans']}>{
 if(!validState(s)||!validContext(c))return fail('snapshot invalide');const plans:AuthorityGeometry['plans']=[],units:AuthorityUnit[]=[];
 for(const r of s.references){const o=contextOptions(c,r);if(!o)return fail('contexte géométrie absent');const p=planAssembly(r.reference,r.members.map(m=>m.kind),c.terrain,o);if(!p.ok)return p;
  if(r.members.some(m=>!same(memberPrice(p.plan,m.kind),m.paid)||!same(purchasedSupports(p.plan,m.kind),m.supports)))return fail('facture ou datum falsifié');const u=project(r,p.plan);if(!u)return fail('namespace invalide');units.push(...u);plans.push({refId:r.reference.id,plan:p.plan});
 }
 for(let i=0;i<plans.length;i++)for(let j=i+1;j<plans.length;j++){const a=plans[i].plan,b=plans[j].plan;if(a.volumes.some(v=>b.volumes.some(q=>crossOverlap(v,a.pose,q,b.pose))))return fail('collision entre ouvrages');if(routeConflict(a,b,c.terrain)||routeConflict(b,a,c.terrain))return fail('dernier accès / voie protégée');}
 return {ok:true,...freeze({plans,units})};
}
export function authorityGeometry(s:AuthorityState,c:AuthorityContext):Result<{units:AuthorityUnit[];plans:AuthorityGeometry['plans']}>{try{return deriveGeometry(s,c);}catch{return fail('contexte géométrie indisponible');}}
function count(s:AuthorityState){return s.legacy.count+s.references.reduce((n,r)=>n+r.members.length,0);}
function pay(s:Funds,c:Cost,direction:'debit'|'refund'){const d=direction==='debit'?-1:1,n={bag:{bois:s.bag.bois+d*c.bois,pierre:s.bag.pierre+d*c.pierre},atelier:{planche:s.atelier.planche+d*c.planche,corde:s.atelier.corde+d*c.corde}};return validFunds(n)?n:undefined;}
function targetCenter(ref:AutonomousDatum,k:Member){const q={D:[0,0],L:[-.36,-6.42],B:[-1.37,-3.82],H:[.65,-3.26]}[k];return worldPoint(ref.pose,q[0],q[1]);}
function inAffected(p:AssemblyPlan,k:Member,x:number,z:number){const q=localPoint(p.pose,x,z);return p.volumes.some(v=>ownerKind(v.id)===k&&Math.hypot(Math.max(v.bounds.xMin-q.x,0,q.x-v.bounds.xMax),Math.max(v.bounds.zMin-q.z,0,q.z-v.bounds.zMax))<=J6.radius+eps);}
function groundClear(g:AuthorityGeometry,p:AuthorityPlayer,t:Terrain){const y=t(p.x,p.z);if(!y.dry||!finite(y.y))return false;return g.plans.every(({plan})=>{const q=localPoint(plan.pose,p.x,p.z);return !sweepLevelVolumes(q,q,y.y,y.y,plan.volumes);});}
function compute(s:AuthorityState,i:AuthorityIntent,c:AuthorityContext,observe?:AssemblyFailureSink):Result<{ticket:AuthorityTicket;state:AuthorityState}>{
 const current=authorityGeometry(s,c);if(!current.ok)return current;if(!i||!keys(i,i.action==='new'?['action','kind','pose','mode','perimeter']:i.action==='add'?['action','refId','kind','perimeter']:['action','memberId'])||!['new','add','remove'].includes(i.action))return fail('intention invalide');
 const player=s.player;if(player.region!=='home'||player.atSea||!player.bench2||player.occupation!==null||!groundClear({plans:current.plans,units:current.units},player,c.terrain)||!int(s.epoch+1))return fail('joueur indisponible');
 const add=i.action!=='remove';if(add&&(!ORDER.includes(i.kind)||count(s)>=100||!int(s.serial+1)))return fail('cap / famille');
 const state:AuthorityState=copy(s);let ref:AuthorityReference|undefined,member:PaidMember|undefined,kind:Member,memberId:string,refId:string;
 if(i.action==='new'){
  if(i.kind!=='D'&&i.kind!=='L')return fail('dépendance absente');
  if(!i.pose||Math.abs(i.pose.a)>100)return fail('pose invalide');const nr=createAutonomousDatum(`j6-${s.serial+1}`,i.pose,i.mode,c.terrain);if(!nr.ok)return nr;kind=i.kind;ref={reference:nr.reference,owner:player.owner,perimeter:i.kind==='L'?(i.perimeter??null):null,members:[]};if(i.kind!=='L'&&i.perimeter!==undefined)return fail('périmètre invalide');state.references.push(ref);
 }else if(i.action==='add'){kind=i.kind;ref=state.references.find(r=>r.reference.id===i.refId);if(!ref||ref.members.some(m=>m.kind===kind))return fail('ouvrage absent / doublon');if(kind==='L')ref.perimeter=i.perimeter??null;else if(i.perimeter!==undefined)return fail('périmètre invalide');
 }else{ref=state.references.find(r=>r.members.some(m=>m.id===i.memberId));member=ref?.members.find(m=>m.id===i.memberId);if(!ref||!member)return fail('membre absent');kind=member.kind;}
 if(ref.owner!==player.owner)return fail('propriétaire différent');refId=ref.reference.id;memberId=add?`pose-${s.serial+1}`:member!.id;
 const center=targetCenter(ref.reference,kind);if(Math.hypot(center.x-player.x,center.z-player.z)>(i.action==='new'?9:3.5)+eps)return fail('approche de la pièce');
 const prior=current.plans.find(p=>p.refId===refId)?.plan;let nextPlan:AssemblyPlan|undefined;
 if(add){const o=contextOptions(c,ref);if(!o)return fail('contexte absent');const members=[...ref.members.map(m=>m.kind),kind];const p=planAssembly(ref.reference,members,c.terrain,o,observe);if(!p.ok)return p;nextPlan=p.plan;if(inAffected(nextPlan,kind,player.x,player.z))return fail('quitte le chantier');
  if(prior){const tr=transitionAssembly(prior,{kind,action:'add'},{x:player.x,z:player.z,surfaceId:'ground'},c.terrain,o,observe);if(!tr.ok)return tr;if(!same(tr.plan,nextPlan))return fail('transition incohérente');}
  const cost=memberPrice(nextPlan,kind);if(!cost)return fail('appuis invalides');member={id:memberId,kind,priceRevision:1,paid:cost,supports:purchasedSupports(nextPlan,kind)};ref.members=ORDER.flatMap(k=>[...ref!.members,member!].filter(m=>m.kind===k));state.serial++;
 }else{
  if(!prior||inAffected(prior,kind,player.x,player.z))return fail('quitte le chantier');const o=contextOptions(c,ref);if(!o)return fail('contexte absent');const tr=transitionAssembly(prior,{kind,action:'remove'},{x:player.x,z:player.z,surfaceId:'ground'},c.terrain,o,observe);if(!tr.ok)return tr;
  ref.members=ref.members.filter(m=>m.id!==memberId);if(kind==='L')ref.perimeter=null;if(!ref.members.length)state.references=state.references.filter(r=>r!==ref);else nextPlan=tr.plan;
 }
 const direction:'debit'|'refund'=add?'debit':'refund',cost=member!.paid,stock=pay(s.stock,cost,direction);if(!stock)return fail('stock insuffisant / plein');
 // Pure candidate only, nothing debited in the authoritative input.
 state.stock=stock;state.epoch++;
 const geom=authorityGeometry(state,c);if(!geom.ok)return geom;const geometry=freeze({plans:geom.plans,units:geom.units});if(!groundClear(geometry,player,c.terrain)||!c.guard(freeze(copy(s)),freeze(copy(state)),geometry))return fail('protection / accès');
 const ticket=freeze({epoch:s.epoch,contextRevision:c.revision,intent:copy(i),memberId,refId,cost:copy(cost),direction,before:copy(s),preview:geometry});return {ok:true,ticket,state:freeze(state)};
}
export function previewAuthority(s:AuthorityState,i:AuthorityIntent,c:AuthorityContext,observe?:AssemblyFailureSink):Result<{ticket:AuthorityTicket}>{try{const r=compute(s,i,c,observe);return r.ok?{ok:true,ticket:r.ticket}:r;}catch{return fail('contexte de placement indisponible');}}
/** Commit is a pure return value: future world must atomically replace only the
 * current epoch/head. Re-evaluation and exact quote comparison never trust UI. */
export function commitAuthority(s:AuthorityState,ticket:AuthorityTicket,c:AuthorityContext):Result<{state:AuthorityState;receipt:AuthorityReceipt}>{
 try{if(!validState(s)||!validContext(c)||!ticket||ticket.epoch!==s.epoch||ticket.contextRevision!==c.revision||!same(ticket.before,s))return fail('aperçu périmé');const r=compute(s,ticket.intent,c);if(!r.ok)return r;if(!same(ticket,r.ticket))return fail('devis changé');return {ok:true,state:r.state,receipt:freeze({memberId:ticket.memberId,refId:ticket.refId,cost:copy(ticket.cost),direction:ticket.direction,epoch:r.state.epoch})};}catch{return fail('contexte de confirmation indisponible');}
}
