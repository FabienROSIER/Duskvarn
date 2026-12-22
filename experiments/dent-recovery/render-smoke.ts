/** Browser-only harness; not an app path, never included in the production build. */
import {makeRenderer} from '../../src/render.ts';
import {readClochesSession,saveClochesSession} from '../../src/cloches-session.ts';
import {presentationDent} from '../../src/dent.ts';
const canvas=document.querySelector<HTMLCanvasElement>('#view')!,host=makeRenderer(canvas);
let session:NonNullable<ReturnType<typeof readClochesSession>>|undefined;
async function load(name:string){const raw=await fetch('./fixtures/'+name+'.json').then(r=>r.text());session=readClochesSession(raw)??undefined;if(!session)throw Error('invalid fixture');return raw;}
function frame(){if(!session)throw Error('fixture absent');const v=presentationDent(session);if(!v)throw Error('no Dent');host.drawDent(session.world,v,1/60,{...v.player,zone:v.atSea?'dent-sea':'dent'});return {stats:host.stats(),player:v.player,projection:host.screenOf(v.player),height:v.height(v.player.x,v.player.z),bytes:saveClochesSession(session),dataset:{...canvas.dataset}};}
const smoke={load,frame,ready:()=>host.dentRenderable(),clear:()=>{host.clearDent();return canvas.dataset.dentModele??null;},loss:()=>canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(),dispose:()=>host.dispose(),old:()=>{if(!session)throw Error('fixture absent');host.draw(session.world,1/60);return {...canvas.dataset};}};
Object.assign(window,{smoke});
