import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Group } from 'three';
import { createHeroDisplay } from '../src/heros-display.ts';

test('garde le secours en marchant puis monte le modèle une fois à l’arrêt',async()=>{
  const carrier=new Group(), fallback=new Group(), authored=new Group();carrier.add(fallback);
  const slot=createHeroDisplay(carrier,[fallback]);
  slot.tick(false);
  await slot.load(async()=>authored);
  assert.equal(fallback.visible,true);
  assert.equal(authored.parent,null);
  assert.equal(slot.tick(false),null);
  assert.equal(slot.tick(true),authored);
  assert.equal(fallback.visible,false);
  assert.equal(authored.parent,carrier);
  slot.tick(true);
  assert.equal(carrier.children.filter(ob=>ob===authored).length,1);
});
test('un échec laisse la géométrie de secours et ne bloque pas la scène',async()=>{
  const carrier=new Group(), fallback=new Group();carrier.add(fallback);
  const slot=createHeroDisplay(carrier,[fallback]);
  await slot.load(async()=>{throw Error('Asset absent');});
  assert.equal(slot.tick(true),null);
  assert.equal(fallback.visible,true);
  assert.equal(carrier.children.length,1);
});
test('un chargement au titre prépare le modèle pour le premier rendu sûr',async()=>{
  const carrier=new Group(), fallback=new Group(), authored=new Group();carrier.add(fallback);
  const slot=createHeroDisplay(carrier,[fallback]);await slot.load(async()=>authored);
  assert.equal(slot.tick(true),authored);
  assert.equal(fallback.visible,false);
});
