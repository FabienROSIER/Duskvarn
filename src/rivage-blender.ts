import {BufferGeometry,Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

/** Le secours Mur I n'est admissible que si le vrai panneau Rivage est valide. */
export function validRivageWall(g:BufferGeometry){
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color');
  if(!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!c||![3,4].includes(c.itemSize)||c.count!==p.count||
    (g.index?.count??p.count)!==4962||![p,n,c].every(a=>Array.from(a.array).every(Number.isFinite)))return false;
  if(g.index&&Array.from(g.index.array).some(i=>!Number.isInteger(i)||i<0||i>=p.count))return false;
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  return min.toArray().every((v,i)=>Math.abs(v-[-1.385,-.22,-.195][i])<1e-5)&&max.toArray().every((v,i)=>Math.abs(v-[1.385,2.23,.265][i])<1e-5);
}

/** Le véritable foyer Rivage garde les 668 triangles et son pivot d’origine. */
export function validRivageHearth(g:BufferGeometry){
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color');
  if(!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!c||![3,4].includes(c.itemSize)||c.count!==p.count||
    (g.index?.count??p.count)!==2004||![p,n,c].every(a=>Array.from(a.array).every(Number.isFinite)))return false;
  if(g.index&&Array.from(g.index.array).some(i=>!Number.isInteger(i)||i<0||i>=p.count))return false;
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  return min.toArray().every((v,i)=>Math.abs(v-[-.785860121,-.099059999,-.795258522][i])<1e-5)&&max.toArray().every((v,i)=>Math.abs(v-[.808641613,.377519995,.795258522][i])<1e-5);
}

/** Le véritable abri Rivage historique : deux pièces colorées, emprise et pivot vérifiés. */
export function validRivageRoof(g:BufferGeometry,name:'frame'|'canvas'){
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color');
  const expected=name==='frame'?{count:3132,min:[-1.87,-.23,-1.382],max:[1.87,2.484420061,1.435]}:{count:6720,min:[-1.96,1.558332920,-1.448462367],max:[1.96,2.698232651,1.522103786]};
  if(!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!c||![3,4].includes(c.itemSize)||c.count!==p.count||
    (g.index?.count??p.count)!==expected.count||![p,n,c].every(a=>Array.from(a.array).every(Number.isFinite)))return false;
  if(g.index&&Array.from(g.index.array).some(i=>!Number.isInteger(i)||i<0||i>=p.count))return false;
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  return min.toArray().every((v,i)=>Math.abs(v-expected.min[i])<1e-5)&&max.toArray().every((v,i)=>Math.abs(v-expected.max[i])<1e-5);
}

/** Vérifier tout le lot avant de remplacer les géométries partagées du jeu. */
export async function loadRivage(targets:Record<string,BufferGeometry>,closed:()=>boolean){
  const url=new URL('./assets/rivage-restant.glb',import.meta.url);
  const {scene}=await new GLTFLoader().loadAsync(url.href);
  if(closed())return;
  const pairs=Object.entries(targets).map(([name,target])=>{
    const mesh=scene.getObjectByName(name);
    if(!(mesh instanceof Mesh)||!mesh.geometry.hasAttribute('color'))
      throw Error('Maillage du rivage manquant ou sans couleur : '+name);
    if((name==='frame'||name==='canvas')&&(!validRivageRoof(mesh.geometry,name)||mesh.position.lengthSq()>1e-10||mesh.scale.toArray().some(v=>Math.abs(v-1)>1e-5)||Math.abs(mesh.quaternion.w-1)>1e-5))
      throw Error('Abri Rivage : gabarit ou pivot hors contrat.');
    if(name==='hearth'&&(!validRivageHearth(mesh.geometry)||mesh.position.lengthSq()>1e-10||mesh.scale.toArray().some(v=>Math.abs(v-1)>1e-5)||Math.abs(mesh.quaternion.w-1)>1e-5))
      throw Error('Foyer Rivage : gabarit ou pivot hors contrat.');
    if(name==='wall'&&(!validRivageWall(mesh.geometry)||mesh.position.lengthSq()>1e-10||mesh.scale.toArray().some(v=>Math.abs(v-1)>1e-5)||Math.abs(mesh.quaternion.w-1)>1e-5))
      throw Error('Mur Rivage : gabarit ou pivot hors contrat.');
    return {target,source:mesh.geometry};
  });
  for(const {target,source} of pairs){
    target.dispose();
    target.copy(source);
  }
}
