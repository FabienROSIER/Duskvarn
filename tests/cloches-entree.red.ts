import {test,expect} from '@playwright/test';
import {newWorld,serialize,restore} from '../src/world.ts';
import {clochesSession,saveClochesSession,poseClochesSession,stepClochesSession,interactClochesSession,whereClochesSession} from '../src/cloches-session.ts';

test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const key='duskvarn-v1-1';
function legacy(){
 const q=newWorld(42);
 q.t=1040;q.dawn=q.shoalVisited=true;q.region='shoal';q.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(q.player,q.chart.docks.shoal.land);
 return q;
}
function sailed(){
 const q=legacy(),dock=q.chart.docks.shoal;
 let session=clochesSession(q);
 if(!interactClochesSession(session).ok)throw Error('départ Goulet impossible');
 function row(p:{x:number;z:number}){
  for(let i=0;i<8000;i++){
   const h=poseClochesSession(session),dx=p.x-h.x,dz=p.z-h.z,L=Math.hypot(dx,dz);
   if(L<.87&&Math.abs(h.speed)<.35)return;
   const a=Math.atan2(dx,dz)-h.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
   session=stepClochesSession(session,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
  }
  throw Error('route moteur de la fixture bloquée');
 }
 [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:40},{x:110,z:40},{x:110,z:q.chart.bounds.maxZ+1.5}].forEach(row);
 if(interactClochesSession(session).why!=='Tu prends la passe.')throw Error('le passage volontaire doit être disponible en eau commune');
 if(whereClochesSession(session).kind!=='cloches-sea')throw Error('le navigateur doit tester une reprise en eau réelle');
 return saveClochesSession(session);
}

test('ancien carnet : départ du Goulet depuis les vrais contrôles',async({page})=>{
 const initial=serialize(legacy());
 await page.addInitScript(({key,initial})=>{if(!localStorage.getItem(key))localStorage.setItem(key,initial);},{key,initial});
 await page.goto('/');await page.locator('#continue').tap();
 await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
 await page.locator('#gather').tap();
 await expect(page.locator('body')).toHaveClass(/aboard/);
 await page.locator('#pause').tap();
 const raw=await page.evaluate(k=>localStorage.getItem(k)!,key);
 expect(restore(raw)?.nav.mode).toBe('sailing');
 expect(JSON.parse(raw).requires).toBeUndefined();
});

test('entrée du jeu : la session de reprise Cloches doit réellement être reconnue',async({page})=>{
 const initial=sailed(),backup=serialize(legacy());
 await page.addInitScript(({key,initial,backup})=>{
  if(localStorage.getItem(key))return;
  localStorage.setItem(key,initial);localStorage.setItem(key+'-backup',backup);
 },{key,initial,backup});
 await page.goto('/');await page.locator('#manage-saves').tap();
 const row=page.locator('#carnet-list section').first();
 await expect(row.getByRole('button',{name:'Reprendre'})).toBeVisible({timeout:1600});
 await row.getByRole('button',{name:'Reprendre'}).tap();
 await expect(page.locator('body')).toHaveClass(/aboard/);
 const saved=await page.evaluate(k=>localStorage.getItem(k)!,key);
 expect(JSON.parse(saved).requires).toEqual(['cloches-nav.v1']);
 expect(JSON.parse(saved).cloches.excursion.region).toBe('sea');
});
