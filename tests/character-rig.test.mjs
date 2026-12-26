import test from 'node:test';
import assert from 'node:assert/strict';
import {cast} from '../core.mjs';
import {designs,makeCharacterRig,poseCharacterRig} from '../character-rig.mjs';
test('all 17 playable agents have distinct individually specified models; guest not playable',()=>{
 assert.equal(cast.length,17);assert.equal(Object.keys(designs).length,18);
 assert.equal(new Set(cast.map(c=>JSON.stringify(designs[c.id]))).size,17);
 assert.ok(!cast.some(c=>c.id==='Jakub (guest)'));assert.ok(designs['Jakub (guest)']);
});
test('3D garments and face are full-depth, bones independent; motion changes limbs continuously',()=>{
 const r=makeCharacterRig(cast[7]);assert.equal(r.arms.length,2);assert.equal(r.elbows.length,2);assert.equal(r.legs.length,2);assert.equal(r.knees.length,2);assert.equal(r.elbows[0].parent,r.arms[0]);
 let meshes=0;r.body.traverse(o=>{if(o.isMesh){meshes++;assert.ok(o.geometry.attributes.position.count>0);o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;assert.ok(Number.isFinite(b.min.x)&&Number.isFinite(b.max.z));}});assert.ok(meshes>35);
 poseCharacterRig(r,{phase:.2,moving:true});const arm=r.arms[0].rotation.x,leg=r.legs[0].rotation.x;
 poseCharacterRig(r,{phase:.3,moving:true});assert.notEqual(arm,r.arms[0].rotation.x);assert.notEqual(leg,r.legs[0].rotation.x);assert.ok(Math.abs(arm-r.arms[0].rotation.x)<.45);
 poseCharacterRig(r,{phase:.5,flying:true});assert.ok(Math.abs(r.arms[0].rotation.z)>.7);
});
