/** LAB, presentation only. Not imported by main/render, no authority or action.
 * Structural read projections of exact P1a/P1b; avoid importing speculative State
 * or a second copy of native cost/geometry here. No enabled confirmation path. */
export type J6Member='D'|'L'|'B'|'H';
type Resource='bois'|'pierre'|'planche'|'corde';
type Cost=Readonly<Record<Resource,number>>;
type Funds={bag:Readonly<Pick<Cost,'bois'|'pierre'>>;atelier:Readonly<Pick<Cost,'planche'|'corde'>>};
type Ref={id:string;mode:'fixed'|'toe';datum:number;pose:{x:number;z:number;a:number}};
type Paid={id:string;kind:J6Member;priceRevision:1;paid:Cost};
type Reference={reference:Ref;owner:string;perimeter:'left'|'right'|null;members:readonly Paid[]};
type Plan={reference:Ref;members:readonly J6Member[];perimeter:'left'|'right'|null;volumes:readonly {id:string}[]};
type Plans=readonly {refId:string;plan:Plan}[];
type NativeReadonly={ok:boolean;why:string;quote?:{cost:Cost;refId:string;memberId:string;datum:number}};
type Intent={action:'new'|'add';kind:J6Member}|{action:'remove';memberId:string};
type NativeAuthority={ok:false;why:string}|{ok:true;ticket:{intent:Intent;memberId:string;refId:string;cost:Cost;direction:'debit'|'refund';before:{stock:Funds;references:readonly Reference[]};preview:{plans:Plans}}};
const kinds=['D','L','B','H'] as const;
const resources=['bois','pierre','planche','corde'] as const;
const labels={D:'Dalle',L:'Palier',B:'Volée basse',H:'Volée haute'} as const;
// Display the stable native number, not the current array position. The
// exact reference/member IDs remain separate selection values in the UI.
function ouvrageLabel(refId:string){const number=/^j6-([1-9][0-9]*)$/.exec(refId)?.[1];return number?'Ouvrage n° '+number:'Ouvrage';}
export function j6ReferenceLabel(refId:string,members:readonly J6Member[]){return ouvrageLabel(refId)+' · '+members.map(kind=>labels[kind]).join(', ');}
export function j6RemovalLabel(refId:string,kind:J6Member){return 'Démonter '+(kind==='L'?'le ':'la ')+labels[kind].toLocaleLowerCase('fr')+' · '+ouvrageLabel(refId);}
/** The live UI alone uses these player-facing words. Read-only native
 * diagnostics, authority results, obstacle IDs and save data stay exact. */
export function j6LiveNotice(why:string):string{
 switch(why){
  case 'Accès historique non qualifié : feu':return 'Le feu gêne l’accès à l’ouvrage. Dégage le passage.';
  case 'Contexte J6 indisponible.':return 'Construction indisponible. Réessaie.';
  case 'Terrain J6 indisponible.':return 'Le terrain de cet ouvrage est indisponible. Réessaie.';
  case 'Assise J6 sur le sol du Rivage, Établi II acquis et joueur à terre requis.':return 'Place-toi au sol sur le Rivage, avec un Établi II.';
  case 'Carnet J6 incohérent.':return 'Les éléments de cet ouvrage ne peuvent pas être vérifiés. Aucune modification effectuée.';
  case 'Ouvrage J6 LAB posé.':return 'Ouvrage posé.';
  case 'Ouvrage J6 LAB démonté.':return 'Ouvrage démonté.';
 }
 if(why.startsWith('Accès historique non qualifié : '))return 'Un obstacle existant gêne l’accès à l’ouvrage. Dégage le passage.';
 if(why.startsWith('Coexistence historique non qualifiée : '))return 'Cet emplacement chevauche un ouvrage existant. Éloigne la construction.';
 if(why.startsWith('Géométrie historique non qualifiée : '))return 'Un ouvrage voisin ne peut pas être vérifié. Choisis un autre emplacement.';
 return why;
}
const dependency:Record<J6Member,readonly J6Member[]>={D:[],L:[],B:['L'],H:['D','L']};
const detail={D:'Indépendante · cap avant',L:'Indépendant · caps bas et haut',B:'Se raccorde à L depuis le sol',H:'Relie L et D · sans B, îlot haut isolé du sol'};
const path={
 D:'M2 7 12 2 22 7 12 12 2 7ZM2 7V10L12 15 22 10V7M5 12V22M19 12V22M12 15V23M3 5V2M21 5V2',
 L:'M2 7 9 3 15 6 22 10 15 14 9 11 2 7ZM9 3V11M15 6V14M2 7V10L15 17 22 13V10M4 12V21M13 16V23M20 15V22',
 B:'M2 21H6V18H10V15H14V12H18V9H22M2 21V23H22M6 18V22M14 12V22M4 16 20 4M4 16V21M20 4V9',
 H:'M2 16H6V13H10V10H14V7H18V4H22M2 16V19H6V16H10V13H14V10H18V7H22V4M4 19V23M12 12V23M20 7V23M4 11 20 0M4 11V16M20 0V4',
};
export function j6CatalogueCards(){return kinds.map(kind=>({kind,label:labels[kind],family:'structure' as const,section:'Mezzanine · éléments séparés',detail:detail[kind],dependencies:[...dependency[kind]],costLabel:'Calculé selon terrain',confirmEnabled:false as const,status:'Plan LAB · pose indisponible',icon:{id:'plan-j6-'+kind.toLowerCase(),path:path[kind],viewBox:'0 0 24 24',ariaHidden:true as const,fill:'none',stroke:'currentColor',strokeWidth:1.55,strokeLinecap:'round',strokeLinejoin:'round'}}));}
const capLabels={'deck-front-cap':'D · cap avant','landing-low-cap':'L · cap bas','landing-high-cap':'L · cap haut'} as const;
type CapId=keyof typeof capLabels;
const capIds=Object.keys(capLabels) as CapId[];
export function j6PlanFacts(plan:Plan){
 const members=[...plan.members];const caps=capIds.filter(id=>plan.volumes.some(v=>v.id===id)).map(id=>({id,label:capLabels[id]}));
 const connection=members.includes('H')&&!members.includes('B')?'H relie L et D · îlot haut isolé du sol par cette structure.':members.includes('B')?'Connexion B présente · aucune garantie de franchissement ou de dernière issue.':'Pas de volée basse B · aucune garantie de franchissement.';
 return {refId:plan.reference.id,datum:plan.reference.datum,mode:plan.reference.mode,modeLabel:plan.reference.mode==='toe'?'Pied : seuil B sec (sans réserve)':'Fixe : centre sec',perimeter:plan.perimeter,perimeterLabel:plan.perimeter==='left'?'Périmètre gauche':plan.perimeter==='right'?'Périmètre droit':null,members,caps,connection};
}
type Line={resource:Resource;source:'sac'|'atelier';amount:number;available?:number;short?:boolean;label:string};
type Quote={status:'readonly'|'refused'|'unavailable';reason:string;confirmEnabled:false;direction?:'debit'|'refund';lines:Line[];datum?:number;memberId?:string;refId?:string;candidate?:ReturnType<typeof j6PlanFacts>|null};
const unavailable=():Quote=>({status:'unavailable',reason:'Devis natif indisponible · aucune opération.',lines:[],confirmEnabled:false});
const refused=(why:string):Quote=>({status:'refused',reason:why||'Refus natif.',lines:[],confirmEnabled:false});
const validAmount=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const validCost=(c:Cost|undefined)=>!!c&&resources.every(k=>validAmount(c[k]));
const available=(s:Funds,k:Resource)=>k==='bois'||k==='pierre'?s.bag[k]:s.atelier[k];
const validFunds=(s:Funds|undefined):s is Funds=>!!s?.bag&&!!s?.atelier&&resources.every(k=>validAmount(available(s,k)));
function lines(cost:Cost,stock?:Funds):Line[]{return resources.map(resource=>{
 const amount=cost[resource],current=stock?available(stock,resource):undefined,short=current!==undefined&&current<amount;
 const source=resource==='bois'||resource==='pierre'?'sac':'atelier';
 return {resource,source,amount,label:current===undefined?`${amount} ${resource}`:`${amount} ${resource} requis / ${current} disponible${short?' · Manque':''}`,...(current===undefined?{}:{available:current,short})};
});}
const quote=(cost:Cost,reason:string,stock?:Funds):Quote=>({status:'readonly',reason,confirmEnabled:false,lines:lines(cost,stock)});
/** P1b quote has prospective IDs only: do not expose those as paid identities. */
export function j6ReadOnlyQuote(result:NativeReadonly,stock:Funds):Quote{
 if(!result.ok)return refused(result.why);
 const q=result.quote;if(!q||!validCost(q.cost)||!validFunds(stock)||!Number.isFinite(q.datum))return unavailable();
 return {...quote(q.cost,result.why||'Devis LAB · pose indisponible',stock),direction:'debit',datum:q.datum};
}
/** P1a ticket is synthetic/read-only here, not a mount or State CAS proof.
 * Refund must refer to the recorded invoice, never a fresh estimate. */
export function j6AuthorityQuote(result:NativeAuthority):Quote{
 if(!result.ok)return refused(result.why);
 const t=result.ticket;if(!t||!validCost(t.cost)||!validFunds(t.before?.stock))return unavailable();
 const intent=t.intent,remove=intent.action==='remove';if(t.direction!==(remove?'refund':'debit'))return unavailable();
 if(remove){
  const ref=t.before.references.find(r=>r.reference.id===t.refId);
  const m=ref?.members.find(m=>m.id===t.memberId);
  if(intent.memberId!==t.memberId||!m||m.priceRevision!==1||!validCost(m.paid)||!resources.every(k=>m.paid[k]===t.cost[k]))return unavailable();
 }
 const match=t.preview.plans.find(p=>p.refId===t.refId);
 if(!remove&&(!match||!match.plan.members.includes(intent.kind)))return unavailable();
 const candidate=match?j6PlanFacts(match.plan):null;
 return {...quote(t.cost,'Devis LAB uniquement · montage et autorité native non branchés.',remove?undefined:t.before.stock),direction:t.direction,candidate,...(remove?{memberId:t.memberId,refId:t.refId}:{})};
}
/** Cards are grounded in paid records, never in an uncommitted candidate.
 * Missing current geometry means facts unavailable; never infer caps or issue. */
export function j6CampCards(references:readonly Reference[],plans:Plans,owner:string){
 return references.filter(r=>r.owner===owner).flatMap(r=>{
  const p=plans.find(p=>p.refId===r.reference.id)?.plan;
  const sameRef=p&&p.reference.id===r.reference.id&&p.reference.datum===r.reference.datum&&p.reference.mode===r.reference.mode&&p.reference.pose.x===r.reference.pose.x&&p.reference.pose.z===r.reference.pose.z&&p.reference.pose.a===r.reference.pose.a&&p.perimeter===r.perimeter;
  const facts=p&&sameRef&&p.members.length===r.members.length&&r.members.every(m=>p.members.includes(m.kind))?j6PlanFacts(p):null;
  return r.members.filter(m=>kinds.includes(m.kind)&&m.priceRevision===1&&validCost(m.paid)).map(m=>({memberId:m.id,refId:r.reference.id,kind:m.kind,label:labels[m.kind],owner,priceRevision:m.priceRevision,invoice:lines(m.paid),dependencies:[...dependency[m.kind]],plan:facts,confirmEnabled:false as const,status:facts?'Démontage LAB · devis natif requis':'Géométrie native indisponible · démontage indisponible'}));
 });
}
/** Prospective coordinates from approved addendum, not CSS/hit-test proof. */
export const J6_ACTIVE_LAYOUT={
 portrait:{prospective:true,viewport:{w:320,h:480},panel:{x:96,y:316,w:216,h:156},minTarget:44,details:{x:236,y:320,w:72,h:44},actions:[{x:100,y:423,w:66,h:44},{x:170,y:423,w:66,h:44},{x:240,y:423,w:68,h:44}]},
 paysage:{prospective:true,viewport:{w:844,h:390},panel:{x:566,y:218,w:269,h:163},minTarget:44,details:{x:748,y:224,w:78,h:44},actions:[{x:574,y:331,w:83,h:44},{x:659,y:331,w:83,h:44},{x:744,y:331,w:84,h:44}]},
} as const;
