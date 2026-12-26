import test from 'node:test';
import assert from 'node:assert/strict';
import {blocked,sweepMove,cameraBehind} from '../collision.mjs';
import {cast,newGame,advance} from '../core.mjs';
import {createNpcSimulation} from '../npc.mjs';
test('behind camera is antiparallel to facing direction',()=>{
 for(const a of [-2,-1,0,1,2,Math.PI]){const b=cameraBehind(a);assert.ok(Math.abs(Math.sin(a)+Math.sin(b))<1e-10);assert.ok(Math.abs(Math.cos(a)+Math.cos(b))<1e-10);}
});
test('benches, rail and pillars block continuous walking, high flight stays free',()=>{
 assert.ok(blocked(12.5,6.4));assert.ok(blocked(5.175,-8.6853));assert.ok(blocked(0,-10.65));assert.ok(!blocked(12.5,6.4,8,{flight:true}));
 const p=sweepMove({x:10,z:6.4,y:0},5,0,0,(x,z,y)=>!blocked(x,z,y));
 assert.ok(p.x<11.8 && p.x>10);
 const g=newGame();g.x=10;g.z=6.4;for(let i=0;i<20;i++)advance(g,.1,1,0);
 assert.ok(g.x<11.8&&g.x>10);assert.ok(!blocked(g.x,g.z,g.y));
});
test('NPCs never enter static obstacle or walk through each other',()=>{
 const sim=createNpcSimulation(cast);
 for(let i=0;i<1000;i++){
 const a=sim.step(.1,{playerIndex:0,player:newGame(0),playing:true});
 for(const n of a){assert.ok(!blocked(n.x,n.z,n.y),JSON.stringify(n));assert.ok(!blocked(n.x,n.z,n.y,{people:a,ignore:n.i,radius:.399}));}
 }
});
