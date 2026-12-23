import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {moulinRetryUrl,moulinRotation,newMoulinAssetSlot,rackBoardPose} from '../src/lab-moulin-visual.ts';
test('la pose des 12 planches est native et la rotation suit seulement la dose réellement dépensée',()=>{
 assert.deepEqual(rackBoardPose(11),[0,.6211,.115]);
 assert.equal(moulinRotation(0,25,25,false),0);
 assert.equal(moulinRotation(0,25,26,true),0);
 assert.equal(moulinRotation(0,25,26,false),2.5);
 assert.equal(moulinRotation(3,25,0,false),3);
});
test('un chargement expiré ne monte rien, et est libéré après le vrai réessai distinct',async()=>{
 const done:((value:{model:string;dispose():void})=>void)[]=[];let disposed=0;
 const slot=newMoulinAssetSlot(attempt=>new Promise(resolve=>{done[attempt]=resolve;}),9);
 assert.equal(moulinRetryUrl('https://example.test/Moulin.glb?build=da',2),'https://example.test/Moulin.glb?build=da&retry=2');
 await slot.request();assert.equal(slot.status(),'erreur');assert.equal(slot.model(),undefined);
 const retry=slot.request(true);await Promise.resolve();
 done[1]({model:'ancien',dispose(){disposed++;}});done[2]({model:'nouveau',dispose(){disposed++;}});await retry;
 assert.equal(slot.status(),'blender');assert.equal(slot.model(),'nouveau');assert.equal(disposed,1);
 slot.dispose();assert.equal(disposed,2);
});
