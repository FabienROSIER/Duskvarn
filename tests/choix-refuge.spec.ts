import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';

for(const [width,height,seed] of [[320,568,42],[844,390,29039]]){
  test(`toile : décider sans surprise et trouver le refuge à ${width} × ${height}`,async({browser,baseURL},info)=>{
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try{
      const p=await context.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
      const s=newWorld(seed);s.t=646;s.axe=true;Object.assign(s.player,s.rack);
      const key='duskvarn-v1-1';
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
      await p.goto(baseURL!);await p.locator('#continue').tap();
      const panel=p.locator('#choice-panel'),roof=panel.locator('[data-choice="toit"]'),winch=panel.locator('[data-choice="treuil"]');
      await p.locator('#gather').tap();
      await expect(roof).toContainText('Garde le foyer au sec');
      await expect(roof).toContainText('Foyer à poser : manque 3 bois, 3 pierres dans ton sac.');
      await expect(winch).toContainText('12 s');
      await expect(winch).toContainText('5 bois, 3 pierres et 2 fibres');
      await expect(panel).toContainText('La roche seule coupe déjà la pluie');
      const cancel=p.locator('#cancel-choice');await expect(cancel).toBeInViewport({ratio:1});
      await expect(roof).toBeInViewport({ratio:1});await expect(winch).toBeInViewport({ratio:1});
      await p.screenshot({path:info.outputPath('toile-decision.png')});
      await cancel.tap();await expect(panel).toBeHidden();
      const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
      expect((await read()).choice).toBeNull();
      await p.locator('#gather').tap();await roof.tap();
      const hint=p.locator('#hint');
      await expect(hint).toContainText('Toile à tendre au refuge');
      await expect(hint.locator('.direction-mark')).toBeVisible();
      const state=await read();
      expect(state.cargo).toBe('absent');expect(state.sailCarried).toBe(true);expect(state.buildings).toEqual([]);
      await p.screenshot({path:info.outputPath('toile-cap-refuge.png')});
      await p.reload();await p.locator('#continue').tap();
      await expect(hint).toContainText('Toile à tendre au refuge');
      expect(errors).toEqual([]);
    }finally{await context.close();}
  });
}
