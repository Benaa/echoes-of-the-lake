import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {cast} from '../core.mjs';
import {designs,makeCharacterRig,poseCharacterRig,headGeometry,faceDepthAt,taperedLockGeometry,garmentSurface} from '../character-rig.mjs';

const triangles=g=>(g.index?.count||g.attributes.position.count)/3;
function validGeometry(g){
 const p=g.attributes.position;assert.ok(p.count>3);
 assert.ok([...p.array].every(Number.isFinite));
 if(g.index)assert.ok(g.index.array.every(i=>i>=0&&i<p.count));
 if(g.attributes.uv)assert.equal(g.attributes.uv.count,p.count);
}
function ring(g,section,sides){
 const pos=g.attributes.position,first=section*(sides+1),points=[];
 for(let i=0;i<sides;i++)points.push(new T.Vector3(pos.getX(first+i),pos.getY(first+i),pos.getZ(first+i)));
 const center=points.reduce((s,p)=>s.add(p),new T.Vector3()).divideScalar(points.length);
 return Math.max(...points.map(p=>p.distanceTo(center)));
}

test('head has an anatomically raised nasal bridge, smooth finite 3D geometry and distinct profiles',()=>{
 assert.ok(faceDepthAt(0,-.02,'oval')>faceDepthAt(.052,-.02,'oval')+.035);
 const a=headGeometry('oval'),b=headGeometry('slender'),lo=headGeometry('oval',{sides:28,levels:23});
 for(const g of [a,b,lo]){validGeometry(g);g.computeBoundingBox();assert.ok(g.boundingBox.max.z-g.boundingBox.min.z>.25);}
 assert.notDeepEqual([...a.attributes.position.array.slice(0,2000)],[...b.attributes.position.array.slice(0,2000)]);
 assert.ok(triangles(lo)<triangles(a)*.5);
});
test('tapered hair lock has a 3D cross-section, curved depth and separated pointed ends',()=>{
 const g=taperedLockGeometry([[0,.05,0],[.04,-.45,-.08],[-.12,-.82,-.18],[.16,-1.30,-.24]],[.03,.057,.044,.002],{segments:24,sides:12});
 validGeometry(g);
 assert.ok(ring(g,12,12)>.035);
 assert.ok(ring(g,24,12)<.004);
 g.computeBoundingBox();assert.ok(g.boundingBox.max.z-g.boundingBox.min.z>.20);
});
test('drapery has a real, uneven raised front hem and curved tapered layers',()=>{
 const profile=[[.40,.1,.02],[.43,.30,.03],[.32,.90,.02],[.23,1.45,.006]];
 const g=garmentSurface(profile,{segments:40,frontLift:.70,folds:11,hemWave:.025});
 validGeometry(g);
 const p=g.attributes.position;
 assert.ok(p.getY(0)-p.getY(20)>.6);
 assert.ok(Math.abs(p.getX(9)-p.getX(10))>.005);
 const tab=garmentSurface(profile,{segments:20,start:-.35,end:.35,fan:.25});
 validGeometry(tab);
 assert.ok(Math.abs(tab.attributes.position.getX(20)-tab.attributes.position.getX(0))<.09);
});
test('all 17 full-depth avatar rigs preserve cast and CPU proxy bounds; documentary guest remains unplayable',()=>{
 assert.equal(cast.length,17);assert.equal(Object.keys(designs).length,18);
 let meshes=0,proxies=0;const faceShapes=new Set(),styles=new Set();
 for(const a of cast){
  const rig=makeCharacterRig(a);faceShapes.add(rig.shape);styles.add(rig.design.style);
  assert.equal(rig.arms.length,2);assert.equal(rig.legs.length,2);assert.equal(rig.eyeStates.length,2);
  assert.ok(rig.face.userData.faceSurface);
  rig.body.traverse(o=>{assert.ok(!o.isSprite,'no billboard sprites on the character');
   if(!o.isMesh)return;meshes++;validGeometry(o.geometry);
   if(o.userData.softwareGeometry){proxies++;validGeometry(o.userData.softwareGeometry);assert.ok(triangles(o.userData.softwareGeometry)<=triangles(o.geometry));}
  });
 }
 assert.ok(faceShapes.size>=4);assert.ok(styles.size>=7);
 assert.ok(proxies>150);
 // Same-bone geometry compaction retains separate articulation while controlling GPU draw calls.
 assert.ok(meshes<1400);
 assert.ok(!cast.some(a=>a.id==='Jakub (guest)'));
});
test('Fermat and Voice have individual silhouettes, separate cloth/hair motion and natural blink',()=>{
 const answer=makeCharacterRig(cast.find(a=>a.id==='Fermat')), voice=makeCharacterRig(cast.find(a=>a.id==='Lead'));
 assert.equal(answer.design.style,'red-long');assert.equal(voice.design.style,'silver-swirl');
 assert.ok(answer.hairs.length>=5);assert.ok(answer.drapes.length>=4);assert.notEqual(answer.shape,voice.shape);
 for(const d of answer.drapes)assert.ok(Math.abs(d.position.y-1.44)<1e-8);
 poseCharacterRig(answer,{phase:.10,now:.10,flying:true});
 const hair=answer.hairs.map(h=>h.rotation.x),drapes=answer.drapes.map(h=>h.rotation.z);
 poseCharacterRig(answer,{phase:.33,now:.33,flying:true});
 assert.notDeepEqual(answer.hairs.map(h=>h.rotation.x),hair);
 assert.notDeepEqual(answer.drapes.map(h=>h.rotation.z),drapes);
 assert.ok(answer.arms[0].rotation.z<-.7);assert.ok(answer.arms[1].rotation.z>.7);
 poseCharacterRig(answer,{phase:5,now:5,i:0});
 assert.ok(answer.eyeStates.every(e=>!e.open.visible&&e.closed.visible));
 poseCharacterRig(answer,{phase:0,now:0,i:0});
 assert.ok(answer.eyeStates.every(e=>e.open.visible&&!e.closed.visible));
});
