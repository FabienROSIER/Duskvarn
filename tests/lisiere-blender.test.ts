import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {newWorld,step,attack} from '../src/world.ts';
import {lisiereSite} from '../src/bete-lisiere.ts';

const source=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Bête visible authentiquement Blender, et aucune primitive de secours',()=>{
  const section=source('src/render.ts').split('function syncLisiere(')[1].split('function syncPatelle')[0];
  assert.ok(!section.includes('IcosahedronGeometry')&&!section.includes('ConeGeometry'),'l’ancien corps et les cônes procéduraux rendent encore la Bête');
  assert.match(source('src/render.ts'),/makeLisiereBlender/);
});
test('GLB original exact, trois pièces neutres, morphs et atlas',()=>{
  const asset=new URL('../src/assets/bete-lisiere.glb',import.meta.url);
  assert.ok(existsSync(asset),'GLB original absent');
  const raw=readFileSync(asset);
  assert.equal(raw.length,88952);
  assert.equal(createHash('sha256').update(raw).digest('hex'),'19291ac49cbb687fcb780af1c51f2df64980fbb9e8f22f34dd9dfec31d53db74');
  const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
  assert.equal(j.materials.length,1);assert.equal(j.images.length,1);
  assert.deepEqual(j.scenes[0].nodes,[0,1,2]);
  assert.deepEqual(j.nodes.map((n:any)=>n.name),['LisiereCorps','LisiereCollerette','LisiereMandibules']);
  for(const [i,count] of [636,182,64].entries()){
    const n=j.nodes[i], m=j.meshes[n.mesh], p=m.primitives[0];
    assert.ok(!n.translation&&!n.rotation&&!n.scale);assert.equal(m.primitives.length,1);
    assert.equal(p.material,0); assert.equal(j.accessors[p.indices].count/3,count);
    assert.ok(p.attributes.NORMAL!==undefined&&p.attributes.TEXCOORD_0!==undefined);
    if(i>0){assert.deepEqual(m.extras.targetNames,[i===1?'Alerte':'Pince']);assert.deepEqual(m.weights,[0]); assert.ok(p.targets[0].NORMAL!==undefined&&p.targets[0].POSITION!==undefined);}
    else assert.equal(p.targets,undefined);
  }
  assert.equal(j.animations,undefined);
});
async function protocol(){
  const m=await import('../src/lisiere-display.ts').catch(()=>undefined);
  assert.ok(m,'contrôleur de pose et garde visuelle absents');
  return m;
}
function world(){
  const s=newWorld(42);s.t=930;s.dawn=true;Object.assign(s.player,lisiereSite(s)!);return s;
}
test('alerte proportionnelle au warning natif et pince déclenchée exclusivement par impact confirmé',async()=>{
  const {createLisierePose}=await protocol(),pose=createLisierePose(),s=world(),site=lisiereSite(s)!;
  const sample=(dt=0)=>pose(s,site,true,dt,false);
  assert.deepEqual(sample(),{alert:0,pinch:0});
  step(s,.25,{x:0,z:0});
  assert.equal(sample().alert,s.lisiere!.warning/1.35);assert.equal(sample().pinch,0);
  for(let i=0;i<5;i++)step(s,.25,{x:0,z:0});
  assert.equal(s.lisiereImpact,1);assert.deepEqual(sample(),{alert:0,pinch:1});
  assert.ok(sample(.05).pinch<1);assert.equal(sample(1).pinch,0);
  assert.equal(sample().pinch,0);
  const old=s.player.hp;step(s,.25,{x:0,z:0});assert.equal(s.player.hp,old);
  assert.equal(sample().pinch,0);
});
test('réinitialise baseline en changeant carnet, site ou visibilité, aucun impact au chargement/absence',async()=>{
  const {createLisierePose}=await protocol(),pose=createLisierePose(),s=world(),site=lisiereSite(s)!;
  s.lisiereImpact=8;assert.equal(pose(s,site,true,0,false).pinch,0);
  s.lisiereImpact=9;assert.equal(pose(s,site,true,0,false).pinch,1);
  assert.equal(pose(s,site,false,0,false).pinch,0);
  s.lisiereImpact=10;assert.equal(pose(s,site,true,0,false).pinch,0);
  s.lisiereImpact=11;assert.equal(pose(s,{x:site.x+1,z:site.z},true,0,false).pinch,0);
  const s2=world();s2.lisiereImpact=12;assert.equal(pose(s2,site,true,0,false).pinch,0);
  s2.lisiereImpact=13;assert.equal(pose(s2,site,true,0,true).pinch,1);
  assert.equal(pose(s2,site,true,.05,true).pinch,1);assert.equal(pose(s2,site,true,1,true).pinch,0);
  s2.lisiereImpact=2;assert.equal(pose(s2,site,true,0,false).pinch,0);
});
test('coup porté, refus et cooldown ne lancent jamais Pince',async()=>{
  const {createLisierePose}=await protocol(),pose=createLisierePose(),s=world(),site=lisiereSite(s)!;
  pose(s,site,true,0,false);assert.equal(attack(s).ok,true);assert.equal(pose(s,site,true,0,false).pinch,0);
  assert.equal(attack(s).ok,false);assert.equal(pose(s,site,true,0,false).pinch,0);
  s.lisiere={warning:0,rest:0};s.fight=0;s.player.x+=9;assert.equal(attack(s).ok,false);
  assert.equal(pose(s,site,true,0,false).pinch,0);
});
test('garde ciblée ne bloque que le voisinage menaçant, sans mutation du monde',async()=>{
  const {lisiereAssetBarrier}=await protocol(),s=world(),site=lisiereSite(s)!;
  const old=JSON.stringify(s);
  assert.equal(lisiereAssetBarrier(s,false,false),true);assert.equal(JSON.stringify(s),old);
  assert.equal(lisiereAssetBarrier(s,true,false),false);
  assert.equal(lisiereAssetBarrier(s,false,true),false);
  s.player.x=site.x+5.1;assert.equal(lisiereAssetBarrier(s,false,false),false);
  s.player.x=site.x+4.9;assert.equal(lisiereAssetBarrier(s,false,false),true);
  s.lisiere={warning:0,rest:60};assert.equal(lisiereAssetBarrier(s,false,false),false);
  s.lisiere={warning:0,rest:10.01};assert.equal(lisiereAssetBarrier(s,false,false),true);
  s.dawn=false;assert.equal(lisiereAssetBarrier(s,false,false),false);
});
test('barrière UI avant chaque pas, reprise volontaire, statut persistant et retry au menu existant',()=>{
  const main=source('src/main.ts'),html=source('index.html');
  assert.match(main,/function identifiedBorrowBusy\(\)\{return !!identifiedBorrow&&\(!!identifiedBorrowSave\|\|identifiedBorrow\.busy\(\)\);\}/);assert.match(main,/while\(lag>=SIM_DT\)\{\s*if\(identifiedBorrowBusy\(\)\|\|guardLisiere\(\)\)break;\s*const pre=/);assert.match(main,/if\(identifiedBorrow\)stepExpeditionSession\(identifiedBorrow\.session,SIM_DT,helm,move,keys\.has\('shift'\)\);\s*else if\(borrowedOrdinary\)stepExpeditionSession\(borrowedOrdinary\.session,SIM_DT,helm,move,keys\.has\('shift'\)\);\s*else if\(session\.excursion\|\|s\.nav\.mode==='sailing'\)stepClochesSession\(session,SIM_DT,helm,move\);\s*else step\(s,SIM_DT,move,keys\.has\('shift'\),helm\);/);
  assert.match(main,/function pause\(\)\{\s*if\(identifiedAdventureLab&&identifiedRecovery\)\{menu\.hidden=false;return;\}\s*if\(ordinaryUiBlocked\(\)&&!borrowedOrdinary\?\.conflict\(\)\)return;[^}]*if\(!menu.hidden&&guardLisiere\(\)\)return;/);
  assert.match(main,/function blocked\(ignoreAlpineReservation=false\)\{return ordinaryUiBlocked\(ignoreAlpineReservation\)[^}]*lisiereBlocked\(\)/);
  assert.match(html,/id="lisiere-model-warning"[^>]*role="status"/);
  assert.match(main,/\$\('retry-models'\)\.hidden=[^;]*!lisiereBlocked\(\)/);
});
test('chargement borné : déblocage sur panne/transport suspendu, ressource tardive éliminée sans remonter le modèle',async()=>{
  const mod=await import('../src/lisiere-blender.ts');
  assert.equal(typeof mod.lisiereDeadline,'function','délai de chargement absent');
  let finish!:(a:{dispose:()=>void})=>void,disposed=0;
  const late=new Promise<{dispose:()=>void}>(resolve=>{finish=resolve;});
  await assert.rejects(mod.lisiereDeadline(()=>late,5),/Délai/);
  finish({dispose(){disposed++;}});await late;await Promise.resolve();
  assert.equal(disposed,1);
  const retry={dispose(){disposed++;}};
  assert.equal(await mod.lisiereDeadline(()=>Promise.resolve(retry),50),retry);
  assert.equal(disposed,1);
  await assert.rejects(mod.lisiereDeadline(()=>Promise.reject(Error('transport')),50),/transport/);
});
test('seul le bouquet exact co-localisé reçoit une hauteur de dégagement visuelle, retour immédiat hors visibilité',async()=>{
  const mod=await protocol();
  assert.equal(typeof mod.lisiereReedHeight,'function','dégagement du bouquet absent');
  const s=world(),site=lisiereSite(s)!;
  assert.equal(mod.lisiereReedHeight('reeds',site,site),.27);
  assert.equal(mod.lisiereReedHeight('reeds',{x:site.x+.01,z:site.z},site),1);
  assert.equal(mod.lisiereReedHeight('rocks',site,site),1);
  assert.equal(mod.lisiereReedHeight('reeds',site,null),1);
  assert.match(source('src/render.ts'),/matrix\.scale\(tmpScale\.set\(1,reedHeight,1\)\)/);
});
test('en petit format le réessai est proposé directement en haut de la pause de sécurité',()=>{
  const html=source('index.html');
  assert.match(html,/id="lisiere-model-warning"[^\n]*\n[^\n]*id="retry-lisiere"[^\n]*\n[^\n]*id="save-conflict"/);
  assert.match(source('src/main.ts'),/\$\('retry-lisiere'\)\.onclick=\(\)=>scene\.retryModels\(\)/);
});
test('FileLoader Three : après timeout le même URL reste dédupliqué, le retry distinct aboutit et la réponse tardive est libérée',async()=>{
 const {FileLoader}=await import('three');const mod=await import('../src/lisiere-blender.ts');
 const g=globalThis as any,previousFetch=g.fetch,previousProgress=g.ProgressEvent;const url='https://example.test/lisiere-hang.glb';let complete!:(r:Response)=>void,oldDisposed=0,freshDisposed=0;const transports:string[]=[];const pending=new Promise<Response>(resolve=>{complete=resolve;});
 g.ProgressEvent??=class extends Event{constructor(type:string,init?:object){super(type);Object.assign(this,init);}};
 g.fetch=(request:Request)=>{transports.push(request.url);return request.url===url?pending:Promise.resolve(new Response('fresh'));};
 let same:Promise<unknown>|undefined;
 try{
  const stale=mod.lisiereDeadline(async()=>{await new FileLoader().loadAsync(url);return {dispose(){oldDisposed++;}};},5);
  await assert.rejects(stale,/Délai/);
  same=new FileLoader().loadAsync(url);assert.deepEqual(transports,[url],'Three joins an already pending URL');
  const retryUrl=(mod as any).lisiereRetryUrl?.(url,2)??url;
  const fresh=await mod.lisiereDeadline(async()=>{assert.equal(await new FileLoader().loadAsync(retryUrl),'fresh');return {dispose(){freshDisposed++;}};},50);
  assert.deepEqual(transports,[url,url+'?retry=2']);assert.equal(oldDisposed,0);
  complete(new Response('old'));assert.equal(await same,'old');await Promise.resolve();await Promise.resolve();assert.equal(oldDisposed,1);
  fresh.dispose();assert.equal(freshDisposed,1);
 }finally{complete(new Response('old'));if(same)await same.catch(()=>{});g.fetch=previousFetch;if(previousProgress===undefined)delete g.ProgressEvent;else g.ProgressEvent=previousProgress;}
});
