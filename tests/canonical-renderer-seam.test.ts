import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as T from 'three';
import massif from '../experiments/massif-native-render/fixtures.json' with {type:'json'};import dent from '../experiments/dent-render-lab/fixtures.json' with {type:'json'};
import {readNativeMassifCampSave,readNativeDentSave,saveExpedition} from '../src/expedition-save.ts';import {presentationNativeMassif} from '../src/expedition-massif.ts';import {presentationNativeDent} from '../src/expedition-dent.ts';import {massifShoreBytes} from '../src/massif-native-terrain.ts';
test('the actual renderer source retains one WebGLRenderer, one actor and skiff, adds explicitly admitted standard/LAB/candidate host with same Scene and actual alpin camera/actor frame',()=>{
 const s=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8'),main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 assert.equal((s.match(/new T\.WebGLRenderer\(/g)??[]).length,1);assert.equal((s.match(/const skiff=makeSkiff\(\)/g)??[]).length,1);assert.equal((s.match(/const entity=makePlayer\(\)/g)??[]).length,1);assert.equal((s.match(/makeBlenderHero\(asset/g)??[]).length,1);
 assert.match(s,/import\.meta\.env\.DEV\s*&&\s*import\.meta\.env\.MODE==='alpine-lab'/);assert.match(s,/createCanonicalAlpineHost\(\{reader:labReader,scene:stage,actorCarrier:entity\.model,boatGroup:skiff\.group/);
 const post=readFileSync(new URL('../src/coastal-finish.ts',import.meta.url),'utf8');
 assert.match(s,/function renderWorld\(\)\{[^}]*finish\.draw\(stage,lens\);/);
 assert.match(s,/finish=coastalFinish\(renderer\)/);
 assert.match(post,/renderer\.setRenderTarget\(sceneBuffer\);\s*renderer\.render\(stage,lens\);/);
 assert.match(post,/pass\(material,screen\);/);
 assert.match(post,/mix\(c,vec3\(\.012,\.014,\.019\),ink\(uv\)\*\.49\)/,"reduce black ink blend exactly by half, without shrinking edge sampling or changing the grade");
 assert.doesNotMatch(post,/new T\.WebGLRenderer|requestAnimationFrame/);
 const draw=s.slice(s.indexOf('function drawAlpine('),s.indexOf('function labAlpineHost('));assert.ok(draw.length>100);assert.match(draw,/alpineActorGround=v\.height/);assert.match(draw,/animateActors\(s,p,h,dt/);assert.match(draw,/skiffWaterSpans\(waterSlices,skiff\.group\.matrixWorld/);assert.match(draw,/renderWorld\(\)/);assert.doesNotMatch(draw,/new T\.WebGLRenderer|requestAnimationFrame|stepExpeditionSession|saveExpedition|makePlayer\(|makeSkiff\(/);
 assert.match(s,/alpineActorGround\?alpineActorGround\(x,z\):worldHeight\(liveSeed,x,z\)/);assert.match(s,/supportHeight:cloches\|\|sailing\?undefined:visualFootSupport\(s\)/);assert.match(main,/const alpineLabEnabled=import\.meta\.env\.DEV&&import\.meta\.env\.MODE==='alpine-lab'&&new URLSearchParams\(location\.search\)\.get\('alpine-lab'\)==='1'/);assert.match(main,/const alpineCandidateEnabled=import\.meta\.env\.PROD&&\(import\.meta\.env\.MODE==='alpine-candidate'\|\|import\.meta\.env\.MODE==='duskvarn-union-candidate'\)/);assert.match(main,/const alpineReleaseEnabled=import\.meta\.env\.PROD&&import\.meta\.env\.MODE==='production';/);assert.match(main,/if\(alpineEnabled\)void import\('\.\/alpine-app\.ts'\)/);assert.doesNotMatch(main,/createCanonicalNativeDentAdmission|drawAlpine/,'one main renderer; actual owner only in explicitly gated module');
});
test('native shoreline encoded texture scope extends exactly the same sea for Massif, actual native bytes, clears back to exact ordinary shader/uniforms/scale',async()=>{
 const api=await import('../src/canonical-alpine-sea.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND')return null;throw e;});assert.ok(api,'canonical native sea scope required');
 const ocean=new T.Mesh(new T.PlaneGeometry(10,10)),frag='uniform float uTime;\nvoid main(){float a=0.;vec2 p=vec2(0.); float ed=0.; float d=max(0.,ed);gl_FragColor=vec4(d);}',oldUniform={value:1},mat=new T.ShaderMaterial({uniforms:{uTime:oldUniform},fragmentShader:frag});ocean.scale.set(2,3,4);const scale=ocean.scale.clone(),sea=api.createCanonicalAlpineSea(ocean,mat);
 try{const r=readNativeMassifCampSave(massif['317-camp']);assert.equal(r.kind,'composite');assert.ok('session'in r);const v=presentationNativeMassif(r.session)!,raw=saveExpedition(r.session);assert.ok(sea.sync(r.session,v));assert.equal(ocean.scale.y,7.199999999999999);assert.equal(ocean.scale.x,2);assert.equal(mat.uniforms.uTime,oldUniform);assert.notEqual(mat.fragmentShader,frag);const a=mat.uniforms.uAlpineTideA!.value,b=mat.uniforms.uAlpineTideB!.value;assert.ok(a instanceof T.DataTexture&&b instanceof T.DataTexture);assert.deepEqual(a.image.data,massifShoreBytes(v.dent));assert.deepEqual(b.image.data,massifShoreBytes(v.site));assert.equal(saveExpedition(r.session),raw);assert.ok(sea.sync(r.session,v));assert.equal(mat.uniforms.uAlpineTideA!.value,a);assert.equal(mat.uniforms.uAlpineTideB!.value,b);
 let disposed=0;a.addEventListener('dispose',()=>disposed++);b.addEventListener('dispose',()=>disposed++);sea.clear();assert.deepEqual(ocean.scale.toArray(),scale.toArray());assert.equal(mat.fragmentShader,frag);assert.deepEqual(Object.keys(mat.uniforms),['uTime']);assert.equal(disposed,2);
 const d=readNativeDentSave(dent[0].approachDay);assert.equal(d.kind,'composite');assert.ok('session'in d);const dv=presentationNativeDent(d.session)!;assert.ok(sea.sync(d.session,dv));assert.equal(ocean.scale.y,scale.y);assert.deepEqual(mat.uniforms.uAlpineTideA!.value.image.data,massifShoreBytes(dv.site));assert.equal(mat.uniforms.uAlpineOnB!.value,0);sea.clear();assert.equal(mat.fragmentShader,frag);
 }finally{sea.clear();mat.dispose();ocean.geometry.dispose();}
});

test('current .141 ordinary floor/window/station/scierie/casier/A3/assises receipts remain bound to the same actual draw and alpine admission remains gated',()=>{
 const s=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8'),main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 assert.match(s,/const alpineLab=import\.meta\.env\.DEV\s*&&\s*import\.meta\.env\.MODE==='alpine-lab'\s*&&\s*options\.alpineLab===true/);
 assert.match(s,/const labReader=alpineLab\?createCanonicalLabReader\(\):undefined/);
 assert.match(s,/\.\.\.\(labReader\?\{labAlpineHost\}:\{\}\)/);
 const ordinary=s.slice(s.indexOf('function draw(s:State'),s.indexOf('function aim('));
 assert.ok(ordinary.includes('groundState=s;'));assert.ok(ordinary.includes('sawmillMoveWitness.clear();delete canvas.dataset.scierieMovePreview;'));// The same render transaction restores legacy manual/J6 callbacks and seals only the actual frame; A5/A6 add their own cleanup inside nested finally blocks.
 assert.match(ordinary,/let j6Drawn=false;try\{try\{renderWorld\(\);j6Drawn=!renderer\.getContext\(\)\.isContextLost\(\);\}finally\{if\(eligible&&mesh&&oldAfter\)mesh\.onAfterRender=oldAfter;endJ6\?\.\(j6Drawn\);endConstructionClues\(j6Drawn\);/);
 assert.match(ordinary,/const endConstructionClues=constructionClueDisplay\.beginFrame\(renderer,lens\);[\s\S]*?const endAssist=assist&&assistParts\.length\?assistWitness\.begin\(s,assist\.key,preview,assistParts,renderer,lens\):undefined;\s*if\(!endAssist\)clearAssistFrame\(\);/);
 assert.match(ordinary,/endConstructionClues\(j6Drawn\);const drawnClues=constructionClueDisplay\.drawnClues\(\);if\(drawnClues\.length\)canvas\.dataset\.constructionClues=JSON\.stringify\(drawnClues\);else delete canvas\.dataset\.constructionClues;/);
 assert.match(ordinary,/if\(endAssist&&ag&&assist\)\{const visible=constructionAssistCanvasHit\(ag,assistParts\);if\(endAssist\(j6Drawn&&ghost===ag,visible\)\)canvas\.dataset\.constructionAssistPreview=JSON\.stringify\(\{kind:ag\.kind,pose:\{\.\.\.ag\.p,a:ag\.a\},choice:assist\.choice,parts:assistParts\.length\}\);else clearAssistFrame\(\);\}\}\}finally\{if\(mooredEligible\)mooredMesh\.onAfterRender=mooredAfter;if\(localWitness&&localAfter\)localWitness\.onAfterRender=localAfter;\}/);assert.match(ordinary,/if\(renderedManual&&mesh&&key&&mg===ghost\)[\s\S]*?manualDeckFrame=\{owner:s,key,mesh,geometry:mesh\.geometry\}[\s\S]*?sawmillMoveWitness\.seal\(\);crateMoveWitness\.seal\(\);\s*benchAssiseFrameOwner=renderer\.getContext\(\)\.isContextLost\(\)\?undefined:s;/);assert.match(ordinary,/floorSnapshotOwner!==s\|\|floorKey!==floorMountSnapshot/);
 // Actual canvas hit: unchanged center rule for every non-wall preview; only
 // a single authored wall mesh may additionally prove a visible mesh-ray hit.
 const assistHit=s.slice(s.indexOf('function constructionAssistCanvasHit('),s.indexOf('function syncGhost('));
 assert.match(assistHit,/const center=screenOfPoint\(v3\(g\.p\.x,preview\.position\.y\+\.06,g\.p\.z\)\);\s*if\(!center\)return false;\s*if\(document\.elementFromPoint\(center\.x,center\.y\)===canvas\)return true;\s*if\(g\.kind!=='mur'\|\|parts\.length!==1\|\|parts\[0\]!==wallGhost\)return false;/);
 assert.match(assistHit,/mesh\.updateWorldMatrix\(true,false\);[\s\S]*?screenOfPoint\(v3\(x,y,z\)\.applyMatrix4\(mesh\.matrixWorld\)\);if\(!p\)return false;/);
 assert.match(assistHit,/for\(const fy of \[\.25,\.5,\.75\]\)for\(const fx of \[\.25,\.5,\.75\]\)\{[\s\S]*?if\(x<rect\.left\|\|x>=rect\.right\|\|y<rect\.top\|\|y>=rect\.bottom\|\|document\.elementFromPoint\(x,y\)!==canvas\)continue;\s*assistVisibilityNdc\.set\([\s\S]*?\);\s*assistVisibilityRay\.setFromCamera\(assistVisibilityNdc,lens\);\s*if\(assistVisibilityRay\.intersectObject\(mesh,false\)\.length\)return true;\s*\}\s*return false;/);
 assert.match(s,/constructionAssistReady\(s:State,key:object\)\{const g=ghost;return !dead&&!document\.hidden&&groundState===s&&!!g&&g\.assist\?\.key===key&&g\.valid&&assistWitness\.ready\(s,key,preview,constructionAssistParts\(g\)\);\}/);
 // Delayed construction confirmation cannot borrow a previous receipt or
 // outlive the single frame, including early returns or thrown renders.
 const mainFrame=main.slice(main.indexOf('function frame(now:number)'));
 assert.match(mainFrame,/const primaryClick=ordinaryPrimaryClick\.beginFrame\(\);\s*try\{/);
 assert.match(mainFrame,/else scene\.draw\(s,dt,rendered\);[\s\S]*?if\(primaryClick\)\{\s*const facts=ordinaryPrimaryClickFacts\(primaryClick\.at\),drawn=!!facts&&scene\.constructionAssistReady\(s,facts\.ticket\);\s*if\(ordinaryPrimaryClick\.consume\(primaryClick,facts,drawn\)\)applyBuild\(\);\s*else if\(facts&&facts\.ticket===primaryClick\.ticket&&!drawn\)feedback\('Attends l’aperçu 3D exact\.',false\);\s*\}/);
 assert.match(mainFrame,/requestAnimationFrame\(frame\);\s*\}finally\{ordinaryPrimaryClick\.endFrame\(\);\}\s*\}/);
 assert.match(s,/setGhost\(kind:Kind\|null,p:Point\|null,a:number,valid:boolean,floorId\?:string\|null,move\?:\{owner:State;id:string;plan\?:BuildingMovePlan\},manualDeck\?:object,assist\?:\{key:object;choice:'primary'\|'alternative'\}\)\{clearManualDeckFrame\(\);sawmillMoveWitness\.clear\(\)/);
 const actors=s.slice(s.indexOf('function animateActors('),s.indexOf('function drawTitle('));assert.match(actors,/gearVisualStatus\(!!s\.atelier\?\.pic/);assert.match(actors,/gearVisualStatus\(!!s\.atelier\?\.cape/);assert.match(actors,/supportHeight:cloches\|\|sailing\?undefined:visualFootSupport\(s\)/);
 const title=s.slice(s.indexOf('function drawTitle('),s.indexOf('function cleanCloches('));assert.match(title,/if\(alpineShown\)clearAlpineDisplay\(\);\s*benchAssiseDisplay\.clear\(\);benchAssiseFrameOwner=undefined;benchAssiseFrameKey=benchAssisePreviewKey=\x27\x27;\s*if\(j6Lab\)j6Runtime\?\.clear\(\);\s*crateMoveWitness\.clear\(\);delete canvas\.dataset\.casierMovePreview;\s*clearFloorSnapshot\(\);/);
 const cloches=s.slice(s.indexOf('function drawCloches('),s.indexOf('function clearAlpineDisplay('));assert.match(cloches,/if\(alpineShown\)clearAlpineDisplay\(\);\s*clearFloorSnapshot\(\);\s*clearWindowIIUpgrade\(\)/);
 const alpin=s.slice(s.indexOf('function drawAlpine('),s.indexOf('function labAlpineHost('));assert.match(alpin,/if\(entering\)\{[\s\S]*groundState=undefined;ghost=null;/);assert.match(alpin,/if\(entering\)\{[\s\S]*clearFloorSnapshot\(\);clearWindowIIUpgrade\(\);sawmillMoveWitness\.clear\(\);delete canvas\.dataset\.scierieMovePreview;crateMoveWitness\.clear\(\);delete canvas\.dataset\.casierMovePreview;clearManualDeckFrame\(\);benchAssiseDisplay\.clear\(\);benchAssiseFrameOwner=undefined;/);
 assert.match(s,/if\(labReader\)labReader.dispose\(model\);else releaseStaticModel\(model\)/);assert.match(s,/labHost\?\.dispose\(\);clearAlpineDisplay\(\);\s*benchAssiseDisplay\.clear\(\);benchAssiseAsset\.dispose\(\);clearAssistFrame\(\);constructionClueDisplay\.dispose\(\);\s*if\(j6Lab\)j6Runtime\?\.dispose\(\);\s*sawmillMoveWitness\.dispose\(\)/);
 assert.match(main,/scene=makeRenderer\(canvas,\{\.\.\.\(j6FeatureEnabled\?\{j6Lab:true as const\}:\{\}\),\.\.\.\(alpineEnabled\?\{alpineLab:true\}:\{\}\)\}\)/);assert.match(main,/if\(alpineEnabled\)void import\('\.\/alpine-app\.ts'\)/);assert.doesNotMatch(main,/drawAlpine|createCanonicalNativeDentAdmission/);
});

test('locked alpine overlay permits the browser native command gesture only, never ordinary input or movement',async()=>{
 const api=await import('../src/alpine-app.ts');const allow=api.alpineNativeCommandDefault;
 assert.equal(typeof allow,'function');
 for(const type of ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup'])assert.equal(allow({type},'repair'),true);
 for(const type of ['click','pointermove','touchmove','wheel','input','change'])assert.equal(allow({type},'repair'),false);
 for(const type of ['pointerdown','touchstart','touchend'])for(const action of [undefined,'up','down','left','right','enter-dent','resume-0'])assert.equal(allow({type},action),false);
 assert.equal(allow({type:'keydown',key:'Enter'},'repair'),true);
 assert.equal(allow({type:'keyup',key:' '},'repair'),true);
 assert.equal(allow({type:'keydown',key:'Enter',repeat:true},'repair'),false);
 assert.equal(allow({type:'keydown',key:'e'},'repair'),false);
 const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 assert.match(main,/if\(event\.cancelable&&!alpineApp\?\.nativeCommandDefault\(event\)\)event\.preventDefault\(\);event\.stopImmediatePropagation\(\);/);
});

test('Cité : si le propriétaire refuse l’annulation en pause, une commande de reprise reste accessible sans confirmer',async()=>{
 const {alpineCiteControls}=await import('../src/alpine-app.ts');
 assert.deepEqual(alpineCiteControls(true,false),{cancelLabel:'Reprendre',cancelDisabled:false,confirmDisabled:true,cancelAction:'resume'});
 assert.deepEqual(alpineCiteControls(true,true),{cancelLabel:'Reprendre',cancelDisabled:true,confirmDisabled:true,cancelAction:'resume'});
 assert.deepEqual(alpineCiteControls(false,false),{cancelLabel:'Revenir au chantier',cancelDisabled:false,confirmDisabled:false,cancelAction:'cancel'});
 assert.deepEqual(alpineCiteControls(false,true),{cancelLabel:'Revenir au chantier',cancelDisabled:true,confirmDisabled:true,cancelAction:'cancel'});
});



test('coastal render scale reacts to sustained slow frames and recovers only after a stable fast window; canvas coordinates stay native',async()=>{
 const {createCoastalRenderBudget}=await import('../src/coastal-finish.ts');
 const quality=createCoastalRenderBudget();let now=0;
 const frame=(duration:number)=>quality.sample(now+=duration);
 assert.equal(quality.pixels(),320000,'start at a cautious budget, not a particular device class');
 assert.deepEqual(quality.dimensions(320,480),{width:320,height:480},'small frame retains its native pixels');
 assert.ok(quality.dimensions(1280,720).width*quality.dimensions(1280,720).height<=321000);
 frame(16);frame(120);frame(16);assert.equal(quality.pixels(),320000,'one stall is not a quality change');
 for(let i=0;i<8;i++)frame(85);assert.equal(quality.pixels(),180000,'sustained slow rendering gets the tested low budget');
 const small=quality.dimensions(1280,720);assert.ok(Math.abs(small.width/small.height-1280/720)<.01);assert.ok(small.width*small.height<=181000);
 for(let i=0;i<110;i++)frame(16);assert.equal(quality.pixels(),180000,'avoid immediately oscillating back');
 frame(3000);assert.equal(quality.pixels(),180000,'tab suspension neither downgrades nor upgrades');
 for(let i=0;i<600;i++)frame(16);assert.equal(quality.pixels(),320000,'fast capacity restores detail');
 for(let i=0;i<120;i++)frame(16);assert.equal(quality.pixels(),720000);
 for(let i=0;i<120;i++)frame(16);assert.equal(quality.pixels(),4200000);
 assert.deepEqual(quality.dimensions(1280,720),{width:1280,height:720},'cap never changes the CSS viewport or picks');
});
