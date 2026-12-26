/** Massif visual pigment only — same native height, coordinates and slope.
 * Snowline remains the native thermal/mechanical threshold. This palette
 * softens only its visible margin; no terrain, material, props or LOD changes. */
import * as T from 'three';
import type {MassifSite} from './massif-terrain.ts';
type Sample={x:number;z:number;y:number};
const stone=new T.Color(0x626c72),lichen=new T.Color(0x848174),exposedSlate=new T.Color(0x404b55);
const snowColor=new T.Color(0xe7f0f7),packed=new T.Color(0x9fb5ca),shore=new T.Color(0x6a7268);
function pigmentHash(x:number,z:number){const h=Math.imul(x,374761393)+Math.imul(z,668265263)|0,n=Math.imul(h^(h>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function pigmentNoise(x:number,z:number){
 const ix=Math.floor(x),iz=Math.floor(z),u=T.MathUtils.smoothstep(x-ix,0,1),v=T.MathUtils.smoothstep(z-iz,0,1);
 return T.MathUtils.lerp(T.MathUtils.lerp(pigmentHash(ix,iz),pigmentHash(ix+1,iz),u),T.MathUtils.lerp(pigmentHash(ix,iz+1),pigmentHash(ix+1,iz+1),u),v);
}
export function massifSurfaceSample(site:MassifSite,p:Sample,slope:number){
 const x=p.x-site.center.x,z=p.z-site.center.z;
 const coarse=pigmentNoise(x*.105+19,z*.105-31),fine=pigmentNoise(x*.27-53,z*.27+47),micro=pigmentNoise(x*.52+89,z*.52-19);
 const patch=.55*coarse+.3*fine+.15*micro,exposed=T.MathUtils.smoothstep(slope,.36,1.08);
 const cover=T.MathUtils.smoothstep(p.y-site.snowline+(patch-.5)*1.1,-.9,.9)*(1-exposed*.97);
 const rock=stone.clone().lerp(lichen,coarse*.20).lerp(exposedSlate,exposed*.66);
 const snow=snowColor.clone().lerp(packed,.12+T.MathUtils.smoothstep(patch,.2,.85)*.30+exposed*.1);
 const shoreMix=p.y<.6?.45:0,c=rock.lerp(snow,cover);if(shoreMix)c.lerp(shore,shoreMix);
 return {color:c.multiplyScalar(.88+.16*micro+.08*fine),cover,shore:shoreMix};
}

export function massifSurfacePigment(site:MassifSite,p:Sample,slope:number){return massifSurfaceSample(site,p,slope).color;}
