import test from 'node:test';
import assert from 'node:assert/strict';
import {cast} from '../core.mjs';
import {makeCharacterRig} from '../character-rig.mjs';
test('fine face surfaces retained by rasterizer at medium camera distance',()=>{
 const rig=makeCharacterRig(cast.find(a=>a.id==='Fermat'));
 let detailed=0;rig.head.traverse(o=>{if(o.isMesh&&o.material.userData.fineDetail)detailed++});
 assert.ok(detailed>=8);
});
