import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutNameplates} from '../environment-geometry.mjs';

const overlaps=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2 && Math.abs(a.y-b.y)<(a.h+b.h)/2;
test('clustered nameplates do not overlap and keep the speaking avatar anchored',()=>{
 const labels=Array.from({length:8},(_,id)=>({id,x:210+(id%3)*8,y:160+(id%2)*2,w:118,h:17,priority:id===3?2:0}));
 const result=layoutNameplates(labels,500,350);
 assert.equal(result.length,8);
 const primary=result.find(x=>x.id===3);
 assert.equal(primary.x,labels[3].x);assert.equal(primary.y,labels[3].y);
 for(let i=0;i<result.length;i++)for(let j=i+1;j<result.length;j++)assert.equal(overlaps(result[i],result[j]),false);
 assert.deepEqual(result,layoutNameplates(labels,500,350));
});
test('nameplates stay inside a narrow viewport and preserve their leader anchors',()=>{
 const labels=[{id:0,x:3,y:9,w:102,h:18,priority:1},{id:1,x:6,y:12,w:120,h:18,priority:0},{id:2,x:295,y:172,w:99,h:18,priority:0}];
 const result=layoutNameplates(labels,300,180);
 for(const label of result){assert.equal(label.anchorX,labels[label.id].x);assert.equal(label.anchorY,labels[label.id].y);assert.ok(label.x-label.w/2>=2);assert.ok(label.x+label.w/2<=298);assert.ok(label.y-label.h/2>=2);assert.ok(label.y+label.h/2<=178);}
 for(let i=0;i<result.length;i++)for(let j=i+1;j<result.length;j++)assert.equal(overlaps(result[i],result[j]),false);
});
