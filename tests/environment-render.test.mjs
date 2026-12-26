import test from 'node:test';
import assert from 'node:assert/strict';
import {cast,locations,newGame} from '../core.mjs';
// Headless software-render smoke test: keep real Three.js geometry/depth pipeline;
// replace only browser Canvas surface and async artwork loading with in-memory stand-ins.
let frameHash=0,frameCount=0;
function pixels(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4).fill(255)};}
const gradient={addColorStop(){}};
function context(){return new Proxy({
 createImageData:pixels,getImageData:(_x,_y,w,h)=>pixels(w,h),
 createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
 putImageData(image){let hash=0;for(let i=0;i<image.data.length;i+=7)hash=(Math.imul(hash,33)+image.data[i])>>>0;frameHash=hash;frameCount++;},
 measureText:()=>({width:100})
},{get(target,key){return key in target?target[key]:()=>{};}});}
globalThis.Image=class{set src(_url){}};
globalThis.document={createElement(){const ctx=context();return {width:64,height:64,getContext:()=>ctx}}};
globalThis.devicePixelRatio=1;
const {createWorldRenderer}=await import('../world3d.mjs');
test('real scene runs the geometry and CPU renderer at two camera angles and supports projection',()=>{
 const overlay=context(),canvas={hidden:false,getContext:()=>null,addEventListener(){}};
 const renderer=createWorldRenderer({canvas,overlay,cast,locations});
 assert.equal(renderer.mode,'software');
 renderer.resize(200,150);
 const g=newGame(0);
 const base={avatars:[{i:0,x:0,z:8,y:0,heading:Math.PI,player:true}],playing:true,g,camX:0,camZ:8,camY:0,translate:k=>k};
 renderer.render({...base,now:0,view:{yaw:0,pitch:.42,distance:11}});
 assert.ok(frameCount>0);const first=frameHash;
 assert.ok(renderer.pointForScreen(100,75));
 renderer.render({...base,now:1.2,view:{yaw:Math.PI*.82,pitch:.44,distance:15}});
 assert.notEqual(frameHash,first);
 renderer.dispose();
});
