import {expect,test} from '@playwright/test';
import {restore,serialize,warmth} from '../src/world.ts';
import {premierFoyerSansHache} from './foyer-avant-hache-fixture.ts';

test('sur petit écran le vrai foyer reconnaît le camp, la hache reste disponible',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),s=premierFoyerSansHache(),key='duskvarn-v1-1';
    const raw=serialize(s);
    expect(restore(raw)?.axe).toBe(false);expect(warmth(s)).toEqual({covered:true,fire:true});
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await p.goto('/');await p.locator('#continue').tap();
    const cap=p.locator('#objective'),hint=p.locator('#hint');
    await expect(cap).toHaveText('Camp abrité · feu prêt pour la nuit');
    await expect(hint).not.toContainText('Cherche :');
    await expect(hint.locator('.direction-mark')).toHaveCount(0);
    await expect(p.locator('.world-marker')).toBeHidden();
    await p.screenshot({path:info.outputPath('foyer-avant-hache-320.png')});
    await p.locator('#craft').tap();
    await expect(p.locator('[data-recipe=axe]')).toHaveText('Matériaux manquants');
    await expect(p.getByText('Hache de silex',{exact:true})).toBeVisible();
    await p.locator('#close-book').tap();await p.reload();await p.locator('#continue').tap();
    await expect(cap).toHaveText('Camp abrité · feu prêt pour la nuit');
    const after=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    expect(after.axe).toBe(false);expect(after.buildings).toEqual(s.buildings);
  }finally{await c.close();}
});
