import {test,expect,type Page} from '@playwright/test';
import {act,boatPose,choosePassage,dist,footInteraction,place,restore,serialize,step,voyageStatus} from '../src/world.ts';
import {hacheEtMateriaux,jusqua,marcher,sousRoche} from './premiere-nuit-fixture.ts';

const saveKey='duskvarn-v1-1',compactor='#voyage-expand',comparator='#voyage-bar',pack='.pack-strip';
function arriverAuGoulet(){
  const s=hacheEtMateriaux();
  sousRoche(s);expect(place(s,'feu',s.shelter,0).ok).toBe(true);jusqua(s,900.2);
  for(const p of [
    {x:s.shelter.x,z:s.shelter.z+4.4},{x:s.shelter.x+4,z:s.shelter.z+4.4},
    {x:s.shelter.x+4,z:s.shelter.z-6}
  ])marcher(s,p,.66);
  marcher(s,s.ruins,2.35);
  const agir=()=>expect(act(s)).toMatchObject({ok:true});
  expect(footInteraction(s).kind).toBe('stele');agir();
  marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
  expect(choosePassage(s,'large').ok).toBe(true);agir();
  for(let i=0;i<4500;i++){
    const v=voyageStatus(s),b=boatPose(s);
    if(v.action==='dock'){agir();break;}
    const rel=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading;
    const turn=Math.atan2(Math.sin(rel),Math.cos(rel)),gap=dist(b,v.target);
    step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),
      throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
  }
  expect(s.nav).toMatchObject({mode:'moored',dock:'shoal'});
  expect(footInteraction(s).label).toBe('Rembarquer');
  return s;
}
async function destinationTactile(p:Page,selector:string){
  const l=p.locator(selector);
  await expect(l).toBeVisible();await expect(l).toBeEnabled();
  // Le statut du modèle peut déplacer Reprendre avant son activation : une seule mesure réelle.
  const b=await l.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,width:r.width,height:r.height,hit:el.contains(document.elementFromPoint(x,y))};});
  expect(b.width>0&&b.height>0,selector).toBe(true);
  expect(b.hit,selector+' touche le bon bouton').toBe(true);
  await p.touchscreen.tap(b.x,b.y);
}

for(const mobile of [false,true]){
  test(mobile?'passe de retour tactile : sac et commandes dégagés au quai':'passe de retour au clavier : le bouton ne masque pas le sac',async({browser},info)=>{
    test.slow(); // Plusieurs tailles en rendu WebGL avec la même vraie traversée.
    const tailles=mobile?[{width:320,height:480},{width:844,height:390}]:
      [{width:851,height:620},{width:1100,height:620},{width:1100,height:420}];
    const c=await browser.newContext({viewport:tailles[0],isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    try{
      const p=await c.newPage(),input=await c.newCDPSession(p),s=arriverAuGoulet(),raw=serialize(s),errors:string[]=[];
      p.on('pageerror',e=>errors.push(e.message));
      const time=new Date('2026-12-21T08:00:00Z');
      await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+1000));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:saveKey,raw});
      const run=(ms:number)=>p.clock.runFor(ms);
      await p.goto('/');
      if(mobile)await destinationTactile(p,'#continue');
      else {await expect(p.locator('#continue')).toBeEnabled();await p.locator('#continue').focus();await expect(p.locator('#continue')).toBeFocused();await p.keyboard.press('Enter');}
      await run(230);await expect(p.locator('#intro')).toBeHidden();
      await p.evaluate(()=>document.fonts.ready.then(()=>true));

      const recouvre=async (a:string,b:string)=>{
        const x=await p.locator(a).boundingBox(),y=await p.locator(b).boundingBox();
        if(!x||!y)return [0,0];
        return [Math.max(0,Math.min(x.x+x.width,y.x+y.width)-Math.max(x.x,y.x)),
          Math.max(0,Math.min(x.y+x.height,y.y+y.height)-Math.max(x.y,y.y))];
      };
      const check=async (sel:string)=>{
        const a=await p.locator(sel).boundingBox(),v=p.viewportSize()!;
        expect(a).toBeTruthy();
        expect(a!.x).toBeGreaterThanOrEqual(0);expect(a!.x+a!.width).toBeLessThanOrEqual(v.width);
        expect(a!.y).toBeGreaterThanOrEqual(0);expect(a!.y+a!.height).toBeLessThanOrEqual(v.height);
        for(const target of [pack,'#gather','#joystick','.cameras']){
          const [w,h]=await recouvre(sel,target);
          expect(w*h,`${v.width}×${v.height} ${sel} recouvre ${target} de ${w}×${h} px`).toBe(0);
        }
      };
      const photo=async (label:string)=>{
        const {writeFile}=await import('node:fs/promises');
        await writeFile(info.outputPath(label+'.png'),Buffer.from((await input.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
      };
      for(const [i,viewport] of tailles.entries()){
        await p.setViewportSize(viewport);await run(165);
        const size=viewport.width+'x'+viewport.height;
        await expect(p.locator(compactor)).toBeVisible();
        await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
        await expect(p.locator('#pack-baies')).toHaveText(String(s.bag.baies));
        await photo('fermee-'+size);
        await check(compactor);
        if(mobile)await destinationTactile(p,compactor);
        else{
          await p.locator('#pause').focus();
          for(let n=0;n<14;n++){
            await p.keyboard.press('Tab');
            if(await p.locator(compactor).evaluate(el=>el===document.activeElement))break;
          }
          await expect(p.locator(compactor)).toBeFocused();
          await p.keyboard.press('Enter');
          await expect(p.locator('#sail-wide')).toBeFocused();
        }
        await run(130);
        await expect(p.locator('#sail-lee')).toBeVisible();
        await photo('ouverte-'+size);await check(comparator);
        const sel=i===0?'#sail-wide':'#sail-lee';
        if(mobile)await destinationTactile(p,sel);
        else{
          if(sel==='#sail-lee')await p.keyboard.press('Tab');
          await expect(p.locator(sel)).toBeFocused();await p.keyboard.press('Enter');
        }
        await run(130);await expect(p.locator(compactor)).toBeVisible();
      }
      await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});
      if(mobile)await destinationTactile(p,'#gather');else await p.keyboard.press('e');
      await run(145);
      const last=restore(await p.evaluate(key=>localStorage.getItem(key)!,saveKey))!;
      expect(last.nav).toMatchObject({mode:'sailing',lastDock:'shoal'});
      expect(last.passage).toBe('chenal');
      expect(last.bag).toEqual(s.bag);expect(last.buildings).toEqual(s.buildings);
      expect(errors).toEqual([]);
    }finally{await c.close();}
  });
}
