/** A compile-qualified document may own either runtime, never both.
 * Production is a conservative explicit opt-in. A malformed or repeated
 * query cannot silently redirect the historical owner into another store. */
export type IdentifiedEntryMode='unavailable'|'historical'|'independent';
export function identifiedEntryMode(prod:boolean,mode:string,lab:boolean,search:string):IdentifiedEntryMode{
 if(!prod)return 'unavailable';
 const union=mode==='duskvarn-union-candidate'&&lab;
 if(!union&&mode!=='production')return 'unavailable';
 const choices=new URLSearchParams(search).getAll('carnets');
 const selected=choices.length===1&&choices[0]==='independants';
 return selected||union&&choices.length===0?'independent':'historical';
}
/** Full title navigation only. Keep other URL parameters and fragments. */
export function switchCarnetHref(href:string,entry:'historical'|'independent',union:boolean):string{
 const next=new URL(href);
 if(entry==='independent')next.searchParams.set('carnets','historiques');
 else if(union)next.searchParams.delete('carnets');
 else next.searchParams.set('carnets','independants');
 return next.href;
}
