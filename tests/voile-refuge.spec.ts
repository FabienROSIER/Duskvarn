import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test} from '@playwright/test';
import {choose,newWorld,serialize} from '../src/world.ts';
const key='duskvarn-v1-1';
test('une voile distincte est visible à l’approche après le choix toit',async({page})=>{
  const s=newWorld(42);
  s.t=558;s.axe=true;Object.assign(s.player,s.rack);
  expect(chooseAndInstallSailFixture(s).ok).toBe(true);
  Object.assign(s.player,{x:s.shelter.x+2.55,z:s.shelter.z+2.7,a:0});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').click();await waitRefugeReady(page);
  await expect(page.locator('#scene')).toHaveAttribute('data-toit-premier','rivage');
  await expect(page.locator('#scene')).toHaveAttribute('data-voile-refuge','blender');
});
