import type {Build} from './world.ts';
export type CampFilter='all'|'work'|'storage'|'walls'|'cover'|'pilotis';
type CampKind=Build|'pilotis';
const groups:Record<CampKind,Exclude<CampFilter,'all'>>={jardin:'work',scierie:'work',etabli:'work',casier:'storage',mur:'walls',porte:'walls',fenetre:'walls',feu:'cover',toit:'cover',caillebotis:'cover',auvent:'cover',pilotis:'pilotis'};
const labels:Record<CampFilter,string>={all:'Tous',work:'Ateliers',storage:'Rangement',walls:'Parois',cover:'Sols et abris',pilotis:'Pilotis'};
const filters=['all','work','storage','walls','cover','pilotis'] as const;
export const campFilterGroup=(kind:CampKind)=>groups[kind];
export const campFilterMatches=(filter:CampFilter,kind:CampKind)=>filter==='all'||campFilterGroup(kind)===filter;
/** A small camp needs no extra choice. An explicit selection stays visible
 * after a removal (including a zero count), until the player leaves or resets. */
export function campFilterOptions(kinds:readonly CampKind[],selected:CampFilter){
 const counts:Record<CampFilter,number>={all:kinds.length,work:0,storage:0,walls:0,cover:0,pilotis:0};
 for(const kind of kinds)counts[campFilterGroup(kind)]++;
 if(selected==='all'&&(kinds.length<10||filters.slice(1).filter(group=>counts[group]>0).length<2))return [];
 return filters.filter(group=>group==='all'||group===selected||counts[group]>0).map(id=>({id,count:counts[id],label:labels[id]+' ('+counts[id]+')'}));
}
