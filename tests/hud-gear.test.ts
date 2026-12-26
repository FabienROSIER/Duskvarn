import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,stock,assemble,place} from '../src/world.ts';
const html=()=>readFileSync(new URL('../index.html',import.meta.url),'utf8');
const body=()=>readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
const css=()=>readFileSync(new URL('../src/hud.css',import.meta.url),'utf8');
const load=()=>import('../src/hud-gear.ts');
const empty={axe:{armed:false},pic:{owned:false,improved:false},cape:{owned:false,improved:false},inactive:false};
const all={axe:{armed:true,lame:true,axe2:true,actual:'Hache2',baseStatus:'blender',packStatus:'blender'},pic:{owned:true,improved:true,actual:'Pic',status:'blender',visible:false},cape:{owned:true,improved:true,actual:'Veste',status:'blender',visible:true},inactive:false};
const labels=(items:{kind:string;level:string;state:string}[])=>items.map(({kind,level,state})=>[kind,level,state]);
test('no acquired equipment: no slot despite stale models or orphan upgrades',async()=>{
 const {gearHud}=await load();assert.deepEqual(gearHud(empty),[]);
 assert.deepEqual(gearHud({...empty,axe:{...all.axe,armed:false},pic:{...all.pic,owned:false},cape:{...all.cape,owned:false}}),[]);
});
test('the exact native ownership tiers distinguish axe base/I/II, Pic I/II and cape I/II',async()=>{
 const {gearHud}=await load();const s=newWorld(42);s.bag={bois:80,pierre:80,fibre:80,baies:0};assert.ok(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok);
 const pay=(id:string)=>assert.ok(assemble(s,id).ok,id);pay('axe');for(let i=0;i<16;i++)pay('planche');for(let i=0;i<12;i++)pay('corde');pay('pic');pay('cape');
 const native=()=>({axe:{armed:s.axe,lame:stock(s).lame,axe2:stock(s).axe2},pic:{owned:!!stock(s).pic,improved:!!stock(s).pick2},cape:{owned:!!stock(s).cape,improved:!!stock(s).jacket2},inactive:false});
 assert.deepEqual(labels(gearHud(native())),[['axe','base','attente'],['pic','I','attente'],['cape','I','attente']]);pay('lame');assert.equal(gearHud(native())[0].level,'I');pay('bench2');pay('axe2');pay('pick2');pay('jacket2');
 assert.deepEqual(labels(gearHud(native())),[['axe','II','attente'],['pic','II','attente'],['cape','II','attente']]);
 assert.deepEqual(gearHud(native()).map(o=>o.icon),['woodcut-axe2','woodcut-pick2','woodcut-jacket2']);
});
test('owned exact mounted model: axe readiness is not hand visibility; pic must explicitly be visible and cape actually worn',async()=>{
 const {gearHud}=await load();assert.deepEqual(labels(gearHud(all)),[['axe','II','3D prête'],['pic','II','rangé'],['cape','II','portée']]);
 const visible=gearHud({...all,pic:{...all.pic,visible:true},cape:{...all.cape,visible:false}});
 assert.deepEqual(labels(visible),[['axe','II','3D prête'],['pic','II','en main'],['cape','II','non visible']]);
 assert.match(visible[0].description,/Hache II acquise.*3D prête/);assert.doesNotMatch(visible[0].description,/en main|rangée/);
 assert.ok(visible[1].description.includes('Pic II acquis'));
 assert.equal(gearHud({...all,pic:{...all.pic,visible:undefined}})[1].state,'non visible');
});
test('base or I model remains explicitly provisional despite native II ownership, even when visible',async()=>{
 const {gearHud}=await load();const fallback={...all,axe:{...all.axe,actual:'base',packStatus:'indisponible'},pic:{...all.pic,actual:'base',visible:true},cape:{...all.cape,actual:'base'}};
 assert.deepEqual(labels(gearHud(fallback)),[['axe','II','base provis.'],['pic','II','I en main'],['cape','II','I portée']]);
 assert.equal(gearHud({...fallback,axe:{...fallback.axe,actual:'Hache1'},pic:{...fallback.pic,visible:false},cape:{...fallback.cape,visible:false}}).map(i=>i.state).join('|'),'I provis.|I rangé|I non visible');
});
test('missing, untrusted or mismatched renderer version cannot be advertised as ready or visible',async()=>{
 const {gearHud}=await load();const failed={...all,axe:{...all.axe,actual:'none',baseStatus:'indisponible',packStatus:'indisponible'},pic:{...all.pic,actual:'none',visible:true,status:'indisponible'},cape:{...all.cape,actual:'none',status:'indisponible'}};
 assert.deepEqual(gearHud(failed).map(i=>i.state),['indispo.','indispo.','indispo.']);
 const wrong={...all,axe:{...all.axe,lame:false,axe2:false},pic:{...all.pic,improved:false,visible:true},cape:{...all.cape,improved:false}};
 assert.deepEqual(gearHud(wrong).map(i=>i.state),['attente','attente','attente']);
 assert.deepEqual(gearHud({...all,pic:{...all.pic,status:'chargement',visible:true},cape:{...all.cape,status:undefined}}).slice(1).map(i=>i.state),['attente','attente']);
});
test('inactive maritime or excursion context keeps ownership but never claims worn/ready gear',async()=>{
 const {gearHud}=await load();assert.deepEqual(labels(gearHud({...all,inactive:true})),[['axe','II','hors usage'],['pic','II','hors usage'],['cape','II','hors usage']]);
});
test('HUD strip has only three non-interactive prehidden owned slots, real global engravings, unchanged attack badge',()=>{
 const h=html(),strip=h.match(/<div id="gear-strip"[^>]*>([\s\S]*?)<\/div>/)?.[1];assert.ok(strip,'dedicated gear strip');
 for(const id of ['axe','pic','cape'])assert.match(strip,new RegExp('<span id="pack-'+id+'"[^>]*hidden'));
 assert.doesNotMatch(strip,/<button|tabindex|role="button"|<a\b/);assert.equal((h.match(/id="pack-axe"/g)||[]).length,1);
 for(const id of ['axe','axe2','pic','pick2','cape','jacket2'])assert.ok(h.indexOf('id="woodcut-'+id+'"')<h.indexOf('<dialog id="workshop"'));
 assert.match(h,/<small id="axe-level-badge" aria-hidden="true" hidden><\/small>/);
 assert.match(css(),/#gear-strip\s*\{[^}]*pointer-events:none/);assert.match(css(),/#gear-strip[^\n]*\{[^}]*font-size:11px/);
});
test('new native gear HUD syncs before early excursion branch and after real render without fake dataset writes',()=>{
 const m=body();assert.match(m,/import \{gearHud\} from '\.\/hud-gear\.ts'/);
 assert.match(m,/function syncHudInventory\(\)[\s\S]*?syncGearHud\(/);assert.match(m,/syncMountedAxeUi\(\);[\s\S]*?syncGearHud\(true\)/);
 assert.match(m,/picVisible==='oui'/);assert.match(m,/cape==='blender'/);assert.doesNotMatch(m,/dataset\.picVisible='oui'|dataset\.cape='blender'/);
});
test('la ligne informative se replie seulement devant les panneaux natifs visibles de navigation ou câble, sans effacer le résumé acquis',()=>{
 const s=css();assert.match(s,/body:has\(#voyage-bar:not\(\[hidden\]\),#voyage-expand:not\(\[hidden\]\),#cable-panel:not\(\[hidden\]\)\) #gear-strip\s*\{\s*display:none\s*\}/);
 assert.match(body(),/items\.map\(g=>g\.description\)\.concat\('Bois '/);
 assert.doesNotMatch(s,/#gear-strip[^\n]*~[^\n]*(?:voyage-bar|cable-panel)[^\n]*display:none/);
});
