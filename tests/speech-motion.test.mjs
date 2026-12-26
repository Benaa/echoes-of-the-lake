import test from 'node:test';
import assert from 'node:assert/strict';
import {cast} from '../core.mjs';
import {makeCharacterRig,poseCharacterRig} from '../character-rig.mjs';
import {storyFrame} from '../story3d.mjs';
import {speechAmountAt} from '../speech-envelope.mjs';
test('mouth opens in measured speech and closes when not speaking',()=>{
 const rig=makeCharacterRig(cast[7]);
 const active=()=>rig.mouthStates.findIndex(x=>x.visible);
 assert.equal(active(),0);
 poseCharacterRig(rig,{phase:1,talking:true,speaker:true,speechAmount:.9});assert.ok(active()>=4);
 poseCharacterRig(rig,{phase:1.04,talking:true,speaker:true,speechAmount:.35});assert.ok(active()>0&&active()<4);
 poseCharacterRig(rig,{phase:1.08,talking:true,speaker:false,speechAmount:1});assert.equal(active(),0);
 assert.equal(rig.mouthStates.filter(x=>x.visible).length,1);
});
test('measured mouth envelope has silence, dynamics and bounded interpolation',()=>{
 for(let chapter=0;chapter<8;chapter++){
  const values=Array.from({length:400},(_,i)=>speechAmountAt(chapter,i/25));
  assert.ok(values.every(x=>Number.isFinite(x)&&x>=0&&x<=1));assert.ok(values.some(x=>x>.45));assert.ok(values.some(x=>x===0));
 }
 assert.equal(speechAmountAt(-1,5),0);assert.equal(speechAmountAt(0,-1),0);
});
test('only actual documentary speaker receives measured mouth motion; reduced motion remains still',()=>{
 const cue={actor:'Volta',kind:'paraphrase'};const frames=Array.from({length:50},(_,i)=>storyFrame(1,.5,cue,.5,2+i/25));
 assert.ok(frames.some(f=>f.avatars.some(a=>a.speaking&&a.speechAmount>.25)));
 assert.ok(frames.every(f=>f.avatars.every(a=>a.speaking||!a.speechAmount)));
 assert.ok(storyFrame(1,.5,cue,.5,6,true).avatars.every(a=>!a.speechAmount));
});
