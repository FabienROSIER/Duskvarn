import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectPassiveNoticeSlot,type NoticeRect,type NoticeSlotRequest} from '../src/passive-notice-slot.ts';

const rect=(left:number,top:number,right:number,bottom:number):NoticeRect=>({left,top,right,bottom});
function safe(request:NoticeSlotRequest){
 const answer=selectPassiveNoticeSlot(request);
 assert.equal(answer.kind,'slot');
 if(answer.kind!=='slot')throw Error(answer.reason);
 const r=answer.rect,v=request.viewport;
 assert.ok(r.left>=v.left+6&&r.top>=v.top+6&&r.right<=v.right-6&&r.bottom<=v.bottom-6);
 assert.equal(r.right-r.left,Math.max(44,request.size.width));
 assert.equal(r.bottom-r.top,Math.max(44,request.size.height));
 for(const b of [...request.obstacles,...request.protectedRects!]){
  assert.ok(r.right<=b.left-6||r.left>=b.right+6||r.bottom<=b.top-6||r.top>=b.bottom+6,
   'notice slot intersects expanded obstacle '+JSON.stringify(b));
 }
 return r;
}
const portrait:NoticeSlotRequest={
 viewport:rect(0,0,320,480),
 obstacles:[rect(8,7,312,126),rect(222,185,312,319),rect(8,388,92,472),rect(155,328,312,474)],
 protectedRects:[rect(140,185,180,300)],
 size:{width:216,height:44},preferred:{x:8,y:231}
};
const landscape:NoticeSlotRequest={
 viewport:rect(0,0,844,390),
 obstacles:[rect(8,7,570,60),rect(566,65,836,382),rect(8,299,92,382),rect(110,337,200,382)],
 protectedRects:[rect(390,130,450,224)],
 size:{width:240,height:44},preferred:{x:300,y:197}
};
const desktop:NoticeSlotRequest={
 viewport:rect(0,0,1280,720),
 obstacles:[rect(15,14,335,76),rect(884,14,1213,103),rect(1221,14,1265,58),
  rect(955,109,1265,705),rect(15,660,237,706)],
 protectedRects:[rect(610,300,670,380),rect(578,414,700,475)],
 size:{width:162,height:44},preferred:{x:559,y:459}
};

test('passif 320×480 : rail sous le HUD, ni personnage/ouvrage, ni joystick, ni caméra couvert',()=>{
 assert.deepEqual(safe(portrait),rect(8,135,224,179));
});
test('passif 844×390 : le paysage garde panneau et commandes, sans empiéter sur l’aperçu',()=>{
 assert.deepEqual(safe(landscape),rect(300,230,540,274));
});
test('passif 1280×720 : libère le fantôme, stocks, Pause et catalogue',()=>{
 assert.deepEqual(safe(desktop),rect(559,481,721,525));
});
test('emplacement initial conservé, puis ancre précédente sûre prioritaire même si la préférence redevient libre',()=>{
 const q={...desktop,protectedRects:[],preferred:{x:500,y:500}};
 assert.deepEqual(safe(q),rect(500,500,662,544));
 const p=safe({...q,previous:{x:559,y:481}});
 assert.deepEqual(p,rect(559,481,721,525));
 assert.deepEqual(safe({...q,preferred:{x:505,y:501},previous:{x:p.left,y:p.top}}),p);
});
test('rotation/réduction : invalide l’ancienne ancre réellement hors cadre, sans revenir à une ancre non sûre',()=>{
 const old=safe(desktop);
 const rotated=safe({...landscape,previous:{x:old.left,y:old.top}});
 assert.deepEqual(rotated,safe(landscape));
 const reduced=safe({...portrait,previous:{x:rotated.left,y:rotated.top}});
 assert.deepEqual(reduced,safe(portrait));
 const resized={...portrait,size:{width:216,height:50},previous:{x:reduced.left,y:reduced.top}};
 const result=selectPassiveNoticeSlot(resized);
 // L’ancien rail de 47px ne suffit plus ; s’il existe une autre place, elle doit contenir le texte entier.
 if(result.kind==='slot')assert.notDeepEqual(safe(resized),reduced);
 else assert.equal(result.reason,'no-space');
});
test('rectangles partiellement hors de la zone sûre : marge et position relatives, pas de coordonnées supposées à zéro',()=>{
 const q:NoticeSlotRequest={viewport:rect(10,20,210,150),size:{width:44,height:44},preferred:{x:16,y:26},
  obstacles:[rect(-100,-100,70,200),rect(500,200,550,250)],protectedRects:[]};
 assert.deepEqual(safe(q),rect(76,26,120,70));
});
test('fente exacte : 6px aux bords bloquants et 44px minimum même pour un texte court',()=>{
 const q:NoticeSlotRequest={viewport:rect(0,0,104,56),size:{width:20,height:30},preferred:{x:8,y:6},
  obstacles:[rect(0,0,24,56),rect(80,0,104,56)],protectedRects:[]};
 assert.deepEqual(safe(q),rect(30,6,74,50));
 assert.deepEqual(selectPassiveNoticeSlot({...q,obstacles:[rect(0,0,24.01,56),q.obstacles[1]]}),{kind:'no-safe',reason:'no-space'});
});
test('aucun espace pour le rectangle complet : résultat explicite et jamais une taille réduite',()=>{
 assert.deepEqual(selectPassiveNoticeSlot({...portrait,size:{width:320,height:200}}),{kind:'no-safe',reason:'no-space'});
 assert.deepEqual(selectPassiveNoticeSlot({...portrait,obstacles:[portrait.viewport]}),{kind:'no-safe',reason:'no-space'});
});
test('projection inconnue ou invalide : ne pas ignorer le danger',()=>{
 assert.deepEqual(selectPassiveNoticeSlot({...portrait,protectedRects:null}),{kind:'no-safe',reason:'unknown-projection'});
 for(const bad of [rect(Number.NaN,0,30,30),rect(0,0,Infinity,30),rect(20,10,10,20),rect(2,3,2,4)]){
  assert.deepEqual(selectPassiveNoticeSlot({...portrait,protectedRects:[bad]}),{kind:'no-safe',reason:'invalid-rect'});
  assert.deepEqual(selectPassiveNoticeSlot({...portrait,obstacles:[bad]}),{kind:'no-safe',reason:'invalid-rect'});
 }
 assert.deepEqual(selectPassiveNoticeSlot({...portrait,viewport:rect(0,0,0,480)}),{kind:'no-safe',reason:'invalid-rect'});
 assert.deepEqual(selectPassiveNoticeSlot({...portrait,size:{width:NaN,height:44}}),{kind:'no-safe',reason:'invalid-size'});
 assert.deepEqual(selectPassiveNoticeSlot({...portrait,size:{width:44,height:0}}),{kind:'no-safe',reason:'invalid-size'});
});
test('bornage des données de sécurité : aucune troncature d’une longue liste',()=>{
 assert.deepEqual(selectPassiveNoticeSlot({...portrait,obstacles:Array(33).fill(rect(0,0,1,1)),protectedRects:[]}),{kind:'no-safe',reason:'too-many-rects'});
});
test('déterminisme, égalité stable, ordre d’obstacles indifférent, aucune mutation',()=>{
 const q:NoticeSlotRequest={viewport:rect(0,0,200,100),size:{width:44,height:44},
  obstacles:[rect(90,-20,110,130),rect(-10,-10,0,1)],protectedRects:[],preferred:{x:78,y:28}};
 assert.deepEqual(safe(q),rect(40,28,84,72));
 const frozen=Object.freeze({...q,viewport:Object.freeze(q.viewport),size:Object.freeze(q.size),
  obstacles:Object.freeze(q.obstacles.map(b=>Object.freeze(b))),protectedRects:Object.freeze([]),preferred:Object.freeze(q.preferred!)});
 assert.deepEqual(safe(frozen),safe(q));
 assert.deepEqual(safe({...q,obstacles:[...q.obstacles].reverse()}),safe(q));
 assert.deepEqual(safe({...q,previous:{x:Infinity,y:NaN}}),safe(q));
});
test('sans préférence : ancre historique en bas-centre, projection connue vide explicite',()=>{
 const q:NoticeSlotRequest={viewport:rect(0,0,320,480),size:{width:80,height:44},obstacles:[],protectedRects:[]};
 assert.deepEqual(safe(q),rect(120,430,200,474));
});
