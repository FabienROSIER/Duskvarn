import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';

const key='duskvarn-v1-1';
const saves=JSON.parse(readFileSync(new URL('./fixtures/relais-bac-retour.v5.json',import.meta.url),'utf8'));
const charge='Bac à la cale : 4 pierres';
for(const [seed,width,height] of [[42,320,480],[233,844,390]]){
  test.describe('relai du bac après reprise '+width+'×'+height,()=>{
    test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    for(const mode of ['charge','vide'] as const)test(mode==='charge'?'les pierres à la cale sont visibles seulement dans le volet Goulet':'une réserve vide et un bac vide ne promettent pas de charge',async({page},info)=>{
      const raw=JSON.stringify(saves[seed][mode]);
      const errors:string[]=[];page.on('pageerror',e=>errors.push(String(e)));
      await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
      await page.goto('/');await page.locator('#continue').tap();
      const embark=page.locator('#gather'),book=page.locator('#map-panel');
      await expect(embark).toHaveAccessibleName('Embarquer vers le Goulet noir');
      await expect(page.locator('#objective')).not.toContainText('Bac');
      await page.locator('#map-open').tap();
      const report=book.locator('#map-relays'),relay=report.locator('[data-relay=shoal]');
      await expect(report).toBeHidden();
      await book.locator('#map-shoal').tap();await expect(report).toBeHidden();
      await book.locator('#map-view').tap();await expect(report).toBeVisible();
      const line=book.getByText(charge,{exact:true});
      await expect(line).toBeHidden();
      const before=await page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup')],key);
      await report.getByText('Relais des deux rives',{exact:true}).tap();
      await expect(relay).toContainText('Pas de casier');
      await expect(relay).toContainText('Réserve de basalte épuisée');
      await expect(report.locator('[data-relay=home]')).not.toContainText('Bac à la cale');
      if(mode==='charge'){
        await expect(line).toHaveCount(1);
        const local=relay.getByText(charge,{exact:true});
        await local.scrollIntoViewIfNeeded();await expect(local).toBeInViewport({ratio:1});
        const horizontalOverflow=await book.locator('.chart-sheet').evaluate(el=>el.scrollWidth-el.clientWidth);
        expect(horizontalOverflow).toBeLessThanOrEqual(1);
        await page.screenshot({path:info.outputPath('bac-shoal.png')});
      }else await expect(relay).not.toContainText(/Bac à la cale|0 pierre/);
      const after=await page.evaluate(key=>{
        window.dispatchEvent(new Event('pagehide'));
        return [localStorage.getItem(key),localStorage.getItem(key+'-backup')];
      },key);
      expect(after).toEqual(before);
      await book.locator('#map-close').tap();
      await expect(embark).toHaveAccessibleName('Embarquer vers le Goulet noir');
      await embark.tap();
      await page.locator('#map-open').tap();
      await expect(book.locator('#map-svg')).toHaveAttribute('data-view','archipelago');
      await expect(report).toBeHidden();await expect(line).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  });
}
