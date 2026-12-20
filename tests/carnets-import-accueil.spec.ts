import {readFile} from 'node:fs/promises';
import {expect,test,type Locator,type Page} from '@playwright/test';
import {newWorld,place,serialize} from '../src/world.ts';

test.use({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const key=(id:number)=>'duskvarn-v1-'+id;
const empty=[null,null,null,null,null,null];
const snapshots=(p:Page)=>p.evaluate(()=>[1,2,3].flatMap(id=>
  ['', '-backup'].map(suffix=>localStorage.getItem('duskvarn-v1-'+id+suffix))));
const title=(p:Page)=>p.getByRole('dialog',{name:'Mes sauvegardes'});
const importLabel=(dialog:Locator)=>dialog.getByText('Importer un carnet',{exact:true});
const sourceFile=(seed:number)=>({name:'carnet-'+seed+'.json',mimeType:'application/json',buffer:Buffer.from(serialize(newWorld(seed)))});

async function upload(page:Page,control:Locator,file:ReturnType<typeof sourceFile>|[]){
  const chooser=page.waitForEvent('filechooser');
  await control.tap();
  await (await chooser).setFiles(file);
}
async function onScreen(p:Page,ids:string[]){
  const viewport=p.viewportSize()!;
  for(const id of ids){
    const control=p.locator('#'+id);
    await expect(control).toBeVisible();
    const box=(await control.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(viewport.width+1);
    expect(box.y+box.height).toBeLessThanOrEqual(viewport.height+1);
    expect(await control.evaluate(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(x+width/2,y+height/2));
    })).toBe(true);
  }
}
async function open(page:Page){
  await page.getByRole('button',{name:'Mes sauvegardes',exact:true}).tap({timeout:6000});
  const dialog=title(page);
  await expect(dialog).toBeVisible();
  return dialog;
}
async function denyNextWrite(page:Page,slot:number){
  await page.evaluate(key=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(name,value){
      if(name===key){
        Storage.prototype.setItem=original;
        throw new DOMException('Écriture de ce carnet refusée','QuotaExceededError');
      }
      return original.call(this,name,value);
    };
  },key(slot));
}

test('320×568 : un vrai export du Goulet se restaure à l’accueil vierge, sans créer de partie provisoire',async({browser,page,baseURL},info)=>{
  const donor=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce',acceptDownloads:true});
  let exported:ReturnType<typeof sourceFile>;
  try{
    const source=await donor.newPage(),s=newWorld(233),site={x:147,z:6};
    Object.assign(s,{t:1571.8833333333134,region:'shoal',axe:true,dawn:true,shoalVisited:true,shoalReserveSeen:true,
      nav:{version:1,dock:'shoal',mode:'moored'},bag:{bois:14,pierre:9,fibre:6,baies:2}});
    s.visits.ruins=true;
    Object.assign(s.player,site,{hp:95,temp:37});
    expect(place(s,'toit',site,0).ok).toBe(true);
    expect(place(s,'feu',site,0).ok).toBe(true);
    await source.addInitScript(raw=>localStorage.setItem('duskvarn-v1-1',raw),serialize(s));
    await source.goto(baseURL!);
    await open(source);
    const download=source.waitForEvent('download');
    await title(source).getByRole('button',{name:'Exporter',exact:true}).tap();
    const downloaded=await download;
    exported={name:downloaded.suggestedFilename(),mimeType:'application/json',buffer:await readFile((await downloaded.path())!)};
  }finally{await donor.close();}
  const raw=exported.buffer.toString();
  expect(JSON.parse(raw)).toMatchObject({seed:233,version:2,bag:{bois:7,pierre:6,fibre:3,baies:2},voyage:{region:'shoal',reserveSeen:true}});
  expect(JSON.parse(raw).buildings.map((b:{kind:string})=>b.kind)).toEqual(['toit','feu']);

  await page.setViewportSize({width:320,height:568});
  await page.goto('/');
  await onScreen(page,['start','preview-island','manage-saves']);
  await page.screenshot({path:info.outputPath('accueil-vierge-320.png')});
  await expect(page.locator('#continue')).toBeHidden();
  expect(await snapshots(page)).toEqual(empty);
  let dialog=await open(page);
  await upload(page,importLabel(dialog),[]);
  await dialog.getByRole('button',{name:'Fermer',exact:true}).tap();
  await expect(dialog).toBeHidden();
  expect(await snapshots(page)).toEqual(empty);
  await onScreen(page,['start','preview-island','manage-saves']);

  dialog=await open(page);
  await upload(page,importLabel(dialog),{...exported,buffer:Buffer.from('pas un carnet')});
  await expect(dialog.getByRole('status')).toContainText('invalide');
  expect(await snapshots(page)).toEqual(empty);
  await denyNextWrite(page,1);
  await upload(page,importLabel(dialog),exported);
  await expect(dialog.getByRole('status')).toContainText(/stockage|enregistrer/i);
  expect(await snapshots(page)).toEqual(empty);
  await upload(page,importLabel(dialog),exported);
  const first=dialog.locator('#carnet-list section').first();
  await expect(first).toContainText('Graine 233');
  await expect(first).toContainText('Goulet noir');
  const [imported,...otherCopies]=await snapshots(page);
  expect(JSON.parse(imported!)).toEqual(JSON.parse(raw));
  expect(otherCopies).toEqual(empty.slice(1));
  await expect(page.locator('#intro')).toBeVisible();
  await page.screenshot({path:info.outputPath('restauration-carnet-320.png')});
  await first.getByRole('button',{name:'Reprendre',exact:true}).tap();
  await expect(page.locator('#intro')).toBeHidden();
  await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('1');
});

test('844×390 : départ et carte restent accessibles ; aucun carnet plein ne peut être remplacé',async({page},info)=>{
  await page.goto('/');
  await onScreen(page,['start','preview-island','manage-saves']);
  await page.screenshot({path:info.outputPath('accueil-vierge-844.png')});
  // An unreadable primary and a backup-only carnet also reserve their slot.
  const first=sourceFile(11).buffer.toString(),backup=sourceFile(33).buffer.toString();
  const initial=[first,first,'carnet 22 illisible',null,null,backup];
  await page.evaluate(raws=>raws.forEach((v,i)=>{
    if(v!==null)localStorage.setItem('duskvarn-v1-'+(Math.floor(i/2)+1)+(i%2?'-backup':''),v);
  }),initial);
  await page.reload();
  await onScreen(page,['continue','start','manage-saves']);
  const dialog=await open(page);
  await upload(page,importLabel(dialog),sourceFile(44));
  await expect(dialog.getByRole('status')).toContainText('Aucun emplacement libre');
  expect(await snapshots(page)).toEqual(initial);
  await page.screenshot({path:info.outputPath('restauration-carnets-pleins-844.png')});
  await dialog.getByRole('button',{name:'Fermer',exact:true}).tap();
  await onScreen(page,['continue','start','manage-saves']);
});

test('Pause : un import non écrit ne reprend pas une autre partie',async({page})=>{
  await page.goto('/');
  await page.locator('#start').tap();
  await page.locator('#pause').tap();
  const before=await snapshots(page);
  const importer=page.locator('#pause-panel').getByText('Importer un carnet',{exact:true});
  await denyNextWrite(page,2);
  await upload(page,importer,sourceFile(44));
  await expect(page.locator('#pause-panel')).toBeVisible();
  await expect(page.locator('#pause-feedback')).toContainText(/stockage|enregistrer/i);
  await expect(page.locator('#slots')).toHaveValue('1');
  expect(await snapshots(page)).toEqual(before);
  await upload(page,importer,sourceFile(44));
  await expect(page.locator('#pause-panel')).toBeHidden();
  await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('2');
  const after=await snapshots(page);
  expect(after.slice(0,2)).toEqual(before.slice(0,2));
  expect(JSON.parse(after[2]!).seed).toBe(44);
});
