import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,useCarrelet,worldCarreletStatus} from '../src/world.ts';

test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const key='duskvarn-v1-';
function legacyV4(){
  const s=newWorld(233);
  s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;s.t=1100;
  s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
  Object.assign(s.player,s.chart.docks.shoal.land);
  const site=worldCarreletStatus(s)?.site;
  if(!site)throw Error('Site du carrelet absent');
  Object.assign(s.player,site.block);
  expect(useCarrelet(s,'lift').ok).toBe(true);
  const bytes=serialize(s);
  expect(JSON.parse(bytes).version).toBe(4);
  expect(restore(bytes)?.carrelet?.state.block.place).toBe('held');
  return bytes;
}
const current=(seed:number)=>serialize(newWorld(seed));
const future=JSON.stringify({...JSON.parse(current(73)),version:99,opaqueProgress:{counter:8}});
const row=(p:Page,id:number)=>p.locator('#carnet-list section').nth(id-1);
const bytes=(p:Page)=>p.evaluate(key=>[1,2,3].flatMap(id=>['','-backup'].map(s=>localStorage.getItem(key+id+s))),key);
async function seed(p:Page,raws:(string|null)[]){
  await p.addInitScript(({key,raws})=>{
    if(localStorage.getItem('prepared'))return;
    localStorage.setItem('prepared','1');
    raws.forEach((v,i)=>{if(v!==null)localStorage.setItem(key+(Math.floor(i/2)+1)+(i%2?'-backup':''),v);});
  },{key,raws});
  await p.goto('/');
}
async function shown(p:Page){
  await p.locator('#manage-saves').tap();
  await expect(p.locator('#carnets')).toBeVisible();
}
async function protectedRow(p:Page,id:number){
  const protectedOne=row(p,id);
  await expect(protectedOne).toContainText('Version plus récente');
  await expect(protectedOne).toContainText('Rouvre ce carnet avec une version plus récente du jeu.');
  const text=protectedOne.getByText('Rouvre ce carnet avec une version plus récente du jeu.');
  await expect(text).toBeInViewport();
  expect((await text.boundingBox())!.width).toBeLessThan(320);
  expect(await protectedOne.getByRole('button').count()).toBe(0);
}
test('ne reprend pas son secours v4 et ne réécrit pas le principal réellement non pris en charge',async({page},info)=>{
  const originals=[future,legacyV4(),null,null,null,null];
  await seed(page,originals);
  // On .85 the introductory Continue button is shown; exercise the real loss, not an internal stub.
  if(await page.locator('#continue').isVisible())await page.locator('#continue').tap();
  expect(await bytes(page),'les six copies doivent rester intactes après tentative de reprise').toEqual(originals);
  await expect(page.locator('#continue')).toBeHidden();
  await shown(page);await protectedRow(page,1);
  await page.screenshot({path:info.outputPath('carnet-version-recente-320.png')});
  await page.locator('#close-carnets').tap();
  await page.locator('#start').tap();
  await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('2');
  await page.locator('#slots').selectOption('1');
  await expect(page.locator('#slots')).toHaveValue('2');
  await expect(page.locator('#pause-feedback')).toContainText('version plus récente');
  await page.reload();
  expect((await bytes(page)).slice(0,2)).toEqual(originals.slice(0,2));
});
test('le secours futur protège aussi un principal lisible et permet de reprendre le carnet suivant',async({page})=>{
  const originals=[legacyV4(),future,current(52),null,null,null];
  await seed(page,originals);
  await shown(page);await protectedRow(page,1);
  await expect(row(page,2)).toContainText('Graine 52');
  expect(await bytes(page)).toEqual(originals);
  await page.locator('#close-carnets').tap();
  await page.locator('#continue').tap();
  await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('2');
  await page.locator('#slots').selectOption('1');
  await expect(page.locator('#slots')).toHaveValue('2');
  expect((await bytes(page)).slice(0,2)).toEqual(originals.slice(0,2));
});
test('un fichier récent reçoit un diagnostic distinct et un fichier compatible va dans le premier carnet libre',async({page})=>{
  const originals=[future,legacyV4(),null,null,null,null];
  await seed(page,originals);await shown(page);
  const upload=(raw:string)=>page.locator('#carnet-import').setInputFiles({
    name:'carnet.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  await upload(future);
  await expect(page.locator('#carnet-message')).toContainText('version plus récente');
  expect(await bytes(page)).toEqual(originals);
  await upload(current(91));
  await expect(page.locator('#carnet-message')).toContainText('carnet 2');
  expect(await bytes(page)).toEqual([future,originals[1],current(91),null,null,null]);
});

function withFutureCapability(){
  const old=newWorld(73);
  old.buildings.push({id:'pose-1',kind:'porte',x:old.spawn.x,z:old.spawn.z+3,a:0});
  old.serial=1;
  const raw=serialize(old);
  expect(JSON.parse(raw)).toMatchObject({version:6,baseVersion:1});
  return JSON.stringify({...JSON.parse(raw),requires:['future-progress.v1'],futureProgress:{turn:7}});
}
for(const principal of [true,false])test('capacité v6 inconnue protège '+(principal?'le principal':'le secours')+' et laisse le carnet voisin disponible',async({page})=>{
  const capability=withFutureCapability();
  const originals=[principal?capability:legacyV4(),principal?legacyV4():capability,current(52),null,null,null];
  await seed(page,originals);await shown(page);await protectedRow(page,1);
  await expect(row(page,2)).toContainText('Graine 52');
  expect(await bytes(page)).toEqual(originals);
  await page.locator('#close-carnets').tap();await page.locator('#continue').tap();
  await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('2');
  await page.locator('#slots').selectOption('1');
  await expect(page.locator('#slots')).toHaveValue('2');
  await expect(page.locator('#pause-feedback')).toContainText('version plus récente');
  expect((await bytes(page)).slice(0,2)).toEqual(originals.slice(0,2));
});
test('l’import refuse le v6 à capacité inconnue sans toucher le premier emplacement libre',async({page})=>{
  const originals=[current(52),null,null,null,null,null];
  await seed(page,originals);await shown(page);
  const upload=(raw:string)=>page.locator('#carnet-import').setInputFiles({
    name:'carnet.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  await upload(withFutureCapability());
  await expect(page.locator('#carnet-message')).toContainText('version plus récente');
  expect(await bytes(page)).toEqual(originals);
  await upload(JSON.stringify({...JSON.parse(withFutureCapability()),requires:{unsupported:true}}));
  await expect(page.locator('#carnet-message')).toContainText('Sauvegarde invalide ou incompatible');
  expect(await bytes(page)).toEqual(originals);
  await upload(current(91));
  await expect(page.locator('#carnet-message')).toContainText('carnet 2');
  expect(await bytes(page)).toEqual([originals[0],null,current(91),null,null,null]);
});
