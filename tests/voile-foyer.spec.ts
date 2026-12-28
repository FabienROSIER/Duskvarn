import {installAtRefuge} from './sail-browser-fixture.ts';
import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize,warmth} from '../src/world.ts';

const key='duskvarn-v1-1';
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
for(const [label,distance] of [['foyer déjà sous la toile',2.25],['aucun foyer',null],['foyer trop loin pour la toile',2.70]] as const){
  test('après le vrai choix du toit : '+label,async({page},info)=>{
    const s=newWorld(77);s.t=634;s.axe=true;Object.assign(s.player,s.rack);
    s.bag={bois:2,pierre:2,fibre:1,baies:0};
    const fire=distance===null?null:{id:'pose-1',kind:'feu' as const,x:s.shelter.x,z:s.shelter.z+distance,a:0};
    if(fire){s.buildings=[fire];s.serial=1;}
    if(fire)expect(warmth({...s,player:{...s.player,...fire}}).fire).toBe(false);
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await page.goto('/');await page.locator('#continue').tap();
    await page.getByRole('button',{name:'Choisir quoi faire de la voile'}).tap();
    const card=page.locator('[data-choice="toit"]'),notice=page.locator('#notice');
    await expect(card).toContainText(distance===2.25?'La toile couvrira aussi ton feu.':'Foyer à poser : manque 1 bois, 1 pierre');
    await card.tap();
    await expect(card).toBeHidden();
    const carried=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    expect(carried.sailCarried).toBe(true);expect(carried.buildings.filter(b=>b.kind==='toit')).toEqual([]);
    if(fire)expect(warmth({...carried,player:{...carried.player,...fire}}).fire).toBe(false);
    const played=await installAtRefuge(page,carried,true);
    expect(played.bag).toEqual(s.bag);
    expect(played.choice).toBe('toit');expect(played.cargo).toBe('absent');
    expect(played.buildings.filter(b=>b.kind==='feu')).toEqual(fire?[fire]:[]);
    expect(played.buildings.filter(b=>b.kind==='toit')).toMatchObject([{x:s.shelter.x,z:s.shelter.z}]);
    if(fire)expect(warmth({...played,player:{...played.player,...fire}}).fire).toBe(distance===2.25);
    await page.screenshot({path:info.outputPath('apres-choix.png')});
    if(distance===2.25){
      await expect(notice).toContainText('Ton foyer est à l’abri de la pluie.');
      await expect(notice).not.toContainText('Installe ton foyer');
    }else{
      await expect(notice).toContainText('Installe ton foyer dessous');
      await expect(notice).not.toContainText('Ton foyer est à l’abri');
    }
  });
}
