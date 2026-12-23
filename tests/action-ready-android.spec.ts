import {expect,test} from '@playwright/test';
import {newWorld,footInteraction,serialize,restore} from '../src/world.ts';
const key='duskvarn-v1-1';
for(const [kind,touch,ready] of [['nothing',true,false],['stone',true,true],['wait',false,false],['full',false,false]] as const){
 test('Agir au bon état : '+kind,async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:touch,isMobile:touch});
  try{
   const p=await ctx.newPage(),s=newWorld(42);s.nodes.forEach(n=>n.left=0);
   if(kind==='stone'||kind==='full'){
    const n=s.nodes.find(n=>n.kind==='pierre')!;n.left=2;Object.assign(s.player,{x:n.x,z:n.z});
    if(kind==='full')s.bag.pierre=1_000_000;
   }
   if(kind==='wait'){Object.assign(s.player,{x:s.rack.x,z:s.rack.z});s.cargo='enRoute';s.choice='treuil';s.t=120;s.launchAt=120;}
   expect(footInteraction(s).kind).toBe(kind==='wait'?'wait':kind==='nothing'?'none':'gather');
   await p.addInitScript(({key,raw})=>{localStorage.setItem(key,raw);},{key,raw:serialize(s)});
   await p.goto('/');await p.locator('#continue').click();
   const action=p.locator('#gather');
   if(kind==='full'){
    // Ce point de récolte est dans la garde du refuge. Attendre le vrai
    // maillage et le HUD actif avant le refus natif de sac plein.
    await expect(p.locator('#scene')).toHaveAttribute('data-refuge-roche','blender');
    await expect(action).toBeEnabled();
   }
   if(ready){await expect(action).toHaveClass(/\bprimary\b/);await action.tap();await expect(p.locator('#notice')).toContainText('+1 pierre');}
   else {
    await expect(action).not.toHaveClass(/\bprimary\b/);
    if(touch)await action.tap();else await p.keyboard.press('e');
    await expect(p.locator('#notice')).toContainText(kind==='nothing'?'Approche une branche':kind==='wait'?'Caisse en route':'Le sac ne peut pas');
    await expect(action).not.toHaveClass(/\bprimary\b/);
    if(kind==='full'){
     const now=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
     expect(now.bag).toEqual(s.bag);
     const stone=s.nodes.find(n=>n.kind==='pierre'&&n.left===2)!;
     expect(now.nodes.find(n=>n.id===stone.id)?.left).toBe(2);
    }
   }
  }finally{await ctx.close();}
 });
}
