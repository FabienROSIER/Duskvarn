/** Harness only: model-gated native extraction and single visual ownership transfer. */
import * as T from 'three';
import {extractHeatStone} from '../../src/massif-pierre.ts';
import type {MassifSession} from '../../src/massif.ts';
import type {makeHeatStoneView} from '../../src/massif-pierre-visual.ts';
import type {makeBlenderHero} from '../../src/heros-blender.ts';
type V=ReturnType<typeof makeHeatStoneView>;type H=Awaited<ReturnType<typeof makeBlenderHero>>;
export function witnessExtract(s:MassifSession,view:V,hero:H){
 const no=(why:string)=>({ok:false as const,why});
 if(view.status()!=='blender'||!view.group.visible||!hero.hasPic)return no('Modèle réel non disponible.');
 const mesh=view.group.getObjectByName('GaletChauffe'),vein=view.group.getObjectByName('VeineFerrugineuse'),grip=hero.scene.getObjectByName('Grip_R');
 if(!(mesh instanceof T.Mesh)||!(vein instanceof T.Mesh)||!vein.visible||!grip)return no('Veine, galet ou repère du pic absent.');
 mesh.geometry.computeBoundingBox();const center=mesh.geometry.boundingBox!.getCenter(new T.Vector3());
 const r=extractHeatStone(s);if(!r.ok)return no(r.why);
 // Transfer the SAME physical mesh (not a clone); scene source is suppressed by the existing state sync.
 grip.add(mesh);mesh.position.set(.06-center.x,-center.y,-center.z);mesh.rotation.set(0,0,0);mesh.visible=false;
 return {ok:true as const,why:r.why,mesh};
}
