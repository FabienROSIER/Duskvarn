import {test,expect} from '@playwright/test';
import {makeTrialMassifRow} from './alpine-trial-fixture.ts';
const dbName='duskvarn-lab-native-massif-chantier-v11';
test('Massif téléphone : commandes lisibles aux dimensions usuelles avant et après réparation',async({browser})=>{
 // 26 actual WebGL resizes, not a 180s single-action wait.
 test.setTimeout(240000);const initial=await makeTrialMassifRow(),ctx=await browser.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage();
 const get=()=>page.evaluate(({name,id})=>new Promise<any>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,r=db.transaction('carnets','readonly').objectStore('carnets').get(id);r.onsuccess=()=>{db.close();resolve(r.result);};r.onerror=()=>reject(r.error);};}),{name:dbName,id:initial.id});
 try{
  await page.goto('/');await page.evaluate(({name,initial})=>new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const s=q.result.createObjectStore('carnets',{keyPath:'id'});s.createIndex('origine','origin',{unique:true});};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').put(initial);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>reject(t.error);};}),{name:dbName,initial});await page.goto('/');
  const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled();await resume.tap();
  const overlay=page.locator('#alpine-overlay'),repair=overlay.getByRole('button',{name:'Réparer · 3 bois'});await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif');await expect(repair).toBeEnabled();
  const sizes=[[320,480],[360,640],[375,500],[390,500],[375,667],[390,844],[412,915],[480,320],[568,320],[600,360],[667,375],[844,390],[932,430]];
  async function check(phase:string){
   for(const [width,height] of sizes){
    await page.setViewportSize({width:width!,height:height!});await expect.poll(()=>page.locator('#scene').evaluate(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)];})).toEqual([width,height]);
    await page.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const q=await overlay.evaluate(e=>{
     const status=e.querySelector('.alpine-readout')!,commands=e.querySelector('.alpine-commands')!,move=e.querySelector('.alpine-move')!;
     const cr=commands.getBoundingClientRect(),scroll=['auto','scroll'].includes(getComputedStyle(commands).overflowY),cameras=[...e.querySelectorAll('.alpine-cameras button')].filter(n=>n.getClientRects().length),actions=[...commands.querySelectorAll('button')].filter(n=>n.getClientRects().length);
     const rect=(n:Element)=>{const r=n.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};};
     const overlaps=(a:ReturnType<typeof rect>,b:ReturnType<typeof rect>)=>Math.min(a.r,b.r)>Math.max(a.l,b.l)+.5&&Math.min(a.b,b.b)>Math.max(a.t,b.t)+.5;
     const inside=(a:ReturnType<typeof rect>)=>a.l>=-.5&&a.r<=innerWidth+.5&&a.t>=-.5&&a.b<=innerHeight+.5;
     const fixed=[status,move,...cameras].filter(n=>n.getClientRects().length);
     const fixedIssues=fixed.flatMap(n=>{const r=rect(n),hit=document.elementFromPoint((r.l+r.r)/2,(r.t+r.b)/2);return [!inside(r)?'hors écran '+n.textContent:null,cameras.includes(n)&&!n.contains(hit)?'caméra masquée '+n.textContent:null,...fixed.filter(m=>m!==n&&overlaps(r,rect(m))).map(m=>'chevauchement '+n.textContent+' / '+m.textContent)].filter(Boolean);});
     const issues=actions.flatMap(n=>{const a=rect(n),visible=scroll?{...a,l:Math.max(a.l,cr.left),r:Math.min(a.r,cr.right),t:Math.max(a.t,cr.top),b:Math.min(a.b,cr.bottom)}:a;if(visible.r<=visible.l||visible.b<=visible.t)return [];
      return [!inside(visible)?'hors écran '+n.textContent:null,...fixed.filter(m=>overlaps(visible,rect(m))).map(m=>'action '+n.textContent+' masque '+m.textContent)].filter(Boolean);});
     return {fixedIssues,issues,commands:rect(commands),status:rect(status),scroll,actions:actions.length};
    });
    console.log('alpine-viewport',JSON.stringify({phase,width,height,...q}));expect.soft(q.fixedIssues,phase+' '+width+'×'+height).toEqual([]);expect.soft(q.issues,phase+' '+width+'×'+height).toEqual([]);
   }
  }
  await check('avant');console.log('alpine-viewport-matrix: avant terminé');await page.setViewportSize({width:375,height:500});await repair.tap();await expect.poll(async()=>(await get()).revision).toBe(initial.revision+1);const paid=await get();expect(paid.backup).toBe(initial.primary);expect(JSON.parse(paid.primary).modules.massifChantier.data.phase).toBe('restaure');
  await check('après');console.log('alpine-viewport-matrix: après terminé');await page.setViewportSize({width:568,height:320});const journal=overlay.getByRole('button',{name:'Carnet',exact:true});await journal.tap();const panel=overlay.getByRole('region',{name:'Carnet ordinaire'});await expect(panel).toBeVisible();await panel.getByRole('button',{name:'Fermer',exact:true}).tap();await expect(panel).toBeHidden();expect(await get()).toEqual(paid);console.log('alpine-viewport-matrix: réparation et carnet confirmés');
 }finally{await ctx.close();}
});
