import {shoalWorldHeight} from '../../../src/shoal.ts';
import {aulnaieDigue,DIGUE_Z,VEILLEMER_PASSAGE,PONTON_AULNAIE} from '../../../src/aulnaie.ts';
const {x,z,width,depth}=VEILLEMER_PASSAGE,x0=x-width/2,x1=x+width/2,n=Math.ceil(width/.61),bottom=(s,x)=>Math.max(.024,shoalWorldHeight(s,x,z))+.035;
const sites=[42,317].map(seed=>{
 const posts=Array.from({length:n+1},(_,i)=>{const at=x0+.08+(x1-x0-.16)*i/n,y=bottom(seed,at);return {x:at,z,y,top:1.43,visible:y<1.38};});
 const rails=posts.slice(0,-1).map((p,i)=>({x0:p.x,x1:posts[i+1].x,z,top:1.45,y0:p.y+.065,y1:posts[i+1].y+.065}));
 // True terrain strip for Blender studio, sampled from the native heightfield.
 const terrain=Array.from({length:41},(_,j)=>Array.from({length:5},(_,k)=>{const xx=x0+j*width/40,zz=z-1.6+k*.8;return [xx,shoalWorldHeight(seed,xx,zz),zz];}));
 return {seed,posts,rails,terrain};
});
console.log(JSON.stringify({oseraie:aulnaieDigue('oseraie'),mare:aulnaieDigue('mare'),digueZ:DIGUE_Z,claie:VEILLEMER_PASSAGE,ponton:PONTON_AULNAIE,sites},null,2));
