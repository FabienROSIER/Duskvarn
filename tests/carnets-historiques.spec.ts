import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const files=['v2-mer','v3-cable','v4-contrepoids'] as const;
test('trois vrais exports anciens peuvent être importés, repris et réexportés sans changer leurs octets',async({page})=>{
  const time=new Date('2026-12-20T07:00:00Z');
  await page.clock.install({time});
  await page.clock.pauseAt(new Date(time.getTime()+1400));
  await page.goto('/');
  const expected:(string|null)[]=Array(6).fill(null);
  const slots=()=>page.evaluate(()=>[1,2,3].flatMap(id=>
    ['', '-backup'].map(suffix=>localStorage.getItem('duskvarn-v1-'+id+suffix))));
  for(const [i,name] of files.entries()){
    const buffer=await readFile(new URL('./fixtures/carnets-historiques/'+name+'.json',import.meta.url));
    const raw=buffer.toString();
    await page.locator('#manage-saves').tap();
    await page.locator('#carnet-import').setInputFiles({name:name+'.json',mimeType:'application/json',buffer});
    await expect(page.locator('#carnet-message')).toContainText('Partie importée dans le carnet '+(i+1));
    expected[i*2]=raw;
    expect(await slots()).toEqual(expected);
    const row=page.locator('#carnet-list section').nth(i);
    await row.getByRole('button',{name:'Reprendre',exact:true}).tap();
    // L’horloge est gelée : aucun pas simulé entre la reprise et la pause.
    await page.locator('#pause').tap();
    const download=page.waitForEvent('download');
    await page.locator('#export').tap();
    expect(await readFile((await (await download).path())!,'utf8')).toBe(raw);
    expect(await slots()).toEqual(expected);
    if(i<files.length-1)await page.reload();
  }
});
