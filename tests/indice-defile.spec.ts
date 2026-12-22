import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {serialize} from '../src/world.ts';
import {auCarreletVierge} from './defile-fixture.ts';
const key='duskvarn-v1-1';
const saves=JSON.parse(readFileSync(new URL('./fixtures/relais-bac-retour.v5.json',import.meta.url),'utf8'));
const passage='Depuis la cale, le défilé bas continue vers l’est.';
for(const [seed,width,height] of [[42,320,480],[233,844,390]]){
  test.describe('indice libre '+width+'×'+height,()=>{
    test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    test('le levier casse laisse un indice sans rendre Agir disponible',async({page},info)=>{
      const s=auCarreletVierge(seed),raw=serialize(s);
      await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
      await page.goto('/');await page.locator('#continue').tap();
      const hint=page.locator('#hint'),agir=page.locator('#gather');
      await expect(hint).toContainText(/bloc taillé.*réserve haute/i);
      await expect(hint).toContainText(/défilé bas.*est/i);
      await expect(hint.locator('.direction-mark')).toHaveCount(0);
      await expect(agir).toHaveAccessibleName('Agir');await expect(agir).not.toHaveClass(/primary/);
      await expect(hint).toBeInViewport({ratio:1});
      const geometry=await page.evaluate(()=>{
        const h=document.querySelector('#hint')!.getBoundingClientRect(),a=document.querySelector('#gather')!.getBoundingClientRect();
        return !(h.left<a.right&&h.right>a.left&&h.top<a.bottom&&h.bottom>a.top);
      });
      expect(geometry,'L’indice ne couvre pas Agir').toBe(true);
      await page.screenshot({path:info.outputPath('indice-levier.png')});
      await agir.tap();await expect(agir).not.toHaveClass(/primary/);
      await expect(page.locator('#objective')).toHaveText('Goulet noir · exploration libre');
    });
    test('le folio garde le fait facultatif au Rivage, sans marque ni sauvegarde changée',async({page},info)=>{
      const raw=JSON.stringify(saves[seed].charge);
      await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
      await page.goto('/');await page.locator('#continue').tap();
      const book=page.locator('#map-panel'),agir=page.locator('#gather');
      await expect(agir).toHaveAccessibleName('Embarquer vers le Goulet noir');
      await expect(page.locator('#hint')).not.toContainText('défilé');
      await page.locator('#map-open').tap();await book.locator('#map-view').tap();
      const report=book.locator('#map-relays'),line=report.getByText(passage,{exact:true});
      await expect(report).toBeVisible();await expect(line).toBeHidden();
      const saved=await page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup')],key);
      await report.getByText('Relais des deux rives',{exact:true}).tap();
      await expect(report.locator('[data-relay=shoal]').getByText(passage,{exact:true})).toHaveCount(1);
      await expect(report.locator('[data-relay=home]')).not.toContainText('défilé');
      await expect(book.locator('#map-legend')).not.toContainText(/Aiguilles|Duskvarn/);
      await line.scrollIntoViewIfNeeded();await expect(line).toBeInViewport({ratio:1});
      expect(await book.locator('.chart-sheet').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      await page.screenshot({path:info.outputPath('indice-folio.png')});
      const after=await page.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return [localStorage.getItem(key),localStorage.getItem(key+'-backup')];},key);
      expect(after).toEqual(saved);await book.locator('#map-close').tap();
      await expect(agir).toHaveAccessibleName('Embarquer vers le Goulet noir');await agir.tap();
      await page.locator('#map-open').tap();await expect(report).toBeHidden();await expect(line).toHaveCount(0);
    });
  });
}

test('en portrait court, le froid reste prioritaire et ne cache pas Agir',async({browser},info)=>{
  const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const page=await context.newPage(),s=auCarreletVierge(42);
    // Fixture de lisibilité, pas une expédition sans injection : seule la température est imposée.
    s.player.temp=33;
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await page.goto('/');await page.locator('#continue').tap();
    const hint=page.locator('#hint'),agir=page.locator('#gather');
    await expect(hint).toContainText('Froid');await expect(agir).not.toHaveClass(/primary/);
    await expect(hint).toBeInViewport({ratio:1});
    expect(await page.evaluate(()=>{
      const h=document.querySelector('#hint')!.getBoundingClientRect(),a=document.querySelector('#gather')!.getBoundingClientRect();
      return !(h.left<a.right&&h.right>a.left&&h.top<a.bottom&&h.bottom>a.top);
    })).toBe(true);
    await page.screenshot({path:info.outputPath('indice-froid.png')});
  }finally{await context.close();}
});
