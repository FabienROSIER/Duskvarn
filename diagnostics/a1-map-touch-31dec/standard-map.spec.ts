import {test,expect} from '@playwright/test';
import {makeTrialArrivalRow} from '../../tests/alpine-trial-fixture.ts';
import {readNativeMassifChantierSave} from '../../src/expedition-save.ts';
import {alpineJournal} from '../../src/alpine-journal.ts';
import {standardDB,seedRows,physical,overlay,assertUnknownMap,measureMap} from './common.ts';
test('A1C standard actual Massif map unknown to discovered, two mobile layouts and native chart selection',async({browser},info)=>{
 test.setTimeout(180000);const initial=await makeTrialArrivalRow(),ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const read=async()=>{const all=await physical(page,standardDB);expect(all).toHaveLength(1);return all[0];};
 try{
  await seedRows(page,[{name:standardDB,row:initial}]);await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:60000});
  const accost=overlay(page).getByRole('button',{name:'Accoster',exact:true});await expect(accost).toBeEnabled();
  await assertUnknownMap(page);expect(await read()).toEqual(initial);
  await accost.tap();await expect.poll(async()=>(await read()).revision,{timeout:45000}).toBe(initial.revision+1);
  const landed=await read();expect(landed.backup).toBe(initial.primary);
  const d=readNativeMassifChantierSave(landed.primary);expect(d.kind).toBe('composite');if(d.kind!=='composite')throw Error('genuine landing row');
  const chart=alpineJournal(d.session);expect(chart).toBeTruthy();await measureMap(page,info,chart!,read,'standard-map');
  expect(await read()).toEqual(landed);expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
