/** Scoped shoreline uniforms on the one existing canonical sea ShaderMaterial.
 * Native RG16 radius encoding (160 metres), not the legacy R*110 encoding.
 * Called only by the explicit DEV renderer host; no second ocean. */
import * as T from 'three';
import {massifShoreBytes,extendMassifSea,type AlpineSite} from './massif-native-terrain.ts';
import type {CanonicalAlpineProjection} from './canonical-alpine-host.ts';import type {ExpeditionSession} from './expedition-session.ts';
const names=['uAlpineTideA','uAlpineTideB','uAlpineCenterA','uAlpineCenterB','uAlpineOnA','uAlpineOnB'] as const;
const anchor='float d=max(0.,ed);';
const uniforms='uniform sampler2D uAlpineTideA,uAlpineTideB; uniform vec2 uAlpineCenterA,uAlpineCenterB; uniform float uAlpineOnA,uAlpineOnB;\n';
const shore=(suffix:'A'|'B')=>`if(uAlpineOn${suffix}>.5){vec2 q=p-uAlpineCenter${suffix};float b=atan(q.y,q.x);vec2 rg=texture2D(uAlpineTide${suffix},vec2(b*.15915494+.5+.0009765625,.5)).rg;float radius=(rg.r*65280.+rg.g*255.)*(160./65535.);float v=length(q)-radius;if(v<ed){ed=v;a=b;}}\n`;
function texture(site:AlpineSite){const t=new T.DataTexture(massifShoreBytes(site),512,1,T.RGBAFormat);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;}
export function createCanonicalAlpineSea(ocean:T.Object3D,mat:T.ShaderMaterial){
 const original=mat.fragmentShader;let key='',a:T.DataTexture|null=null,b:T.DataTexture|null=null,restoreScale:(()=>void)|null=null;
 function clear(){if(!key&&!a&&!b)return;key='';restoreScale?.();restoreScale=null;a?.dispose();b?.dispose();a=b=null;for(const n of names)delete mat.uniforms[n];mat.fragmentShader=original;mat.needsUpdate=true;}
 function sync(session:ExpeditionSession,v:CanonicalAlpineProjection){
  if('ordinary'in v){clear();return true;}
  const massif='dent'in v,first=massif?v.dent:v.site,nextKey=[session.cloches.world.seed,massif?session.massif?.profile:'dent'].join('/');if(nextKey===key)return true;
  clear();if(!original.includes(anchor)||original.indexOf(anchor)!==original.lastIndexOf(anchor)||names.some(n=>Object.hasOwn(mat.uniforms,n)))return false;
  try{a=texture(first);if(massif)b=texture(v.site);mat.uniforms.uAlpineTideA={value:a};mat.uniforms.uAlpineTideB={value:b??a};mat.uniforms.uAlpineCenterA={value:new T.Vector2(first.center.x,first.center.z)};mat.uniforms.uAlpineCenterB={value:new T.Vector2(v.site.center.x,v.site.center.z)};mat.uniforms.uAlpineOnA={value:1};mat.uniforms.uAlpineOnB={value:massif?1:0};
   mat.fragmentShader=uniforms+original.replace(anchor,shore('A')+shore('B')+anchor);mat.needsUpdate=true;if(massif)restoreScale=extendMassifSea(ocean);key=nextKey;return true;
  }catch{clear();return false;}
 }
 return {sync,clear};
}
