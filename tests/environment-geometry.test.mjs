import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCliff,cliffPoint,shoreBoundary,shoreHeight,generateShore,deckPoint,generateDeck,generateDeckBand} from '../environment-geometry.mjs';

function verifyMesh(d){
 assert.ok(d.positions.length>8);
 assert.equal(d.positions.length%3,0);
 const n=d.positions.length/3;
 assert.equal(d.uvs.length,n*2);
 if(d.colors)assert.equal(d.colors.length,n*3);
 for(const a of [d.positions,d.uvs,d.colors||[]])assert.ok(a.every(Number.isFinite));
 assert.ok(d.indices.every(i=>Number.isInteger(i)&&i>=0&&i<n));
 assert.equal(d.indices.length%3,0);
}
function faceNormal(g,i){
 const [a,b,c]=g.indices.slice(i,i+3).map(k=>g.positions.slice(k*3,k*3+3));
 const u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);
 return {n:[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],p:a};
}
test('closed, finite steep cliff meshes and matching reduced geometry preserve the same 3D surface',()=>{
 for(let kind=0;kind<3;kind++){
  const p={x:90,z:-16,height:65,radius:14,seed:75,kind};
  const hi=generateCliff(p,{sides:34,levels:20}),lo=generateCliff(p,{sides:18,levels:10});
  verifyMesh(hi);verifyMesh(lo);
  assert.ok(lo.indices.length<hi.indices.length/2);
  assert.deepEqual(hi.positions.slice(0,3),lo.positions.slice(0,3));
  assert.deepEqual(hi.positions.slice(0,3),cliffPoint(p,0,0));
  const top=Math.max(...hi.positions.filter((_,i)=>i%3===1)),bottom=Math.min(...hi.positions.filter((_,i)=>i%3===1));
  assert.ok(top-bottom>p.height*.95);
  // A consistent majority of the side faces point out rather than into the mountain.
  let outward=0,total=0;
  for(let i=0;i<hi.indices.length-34*3;i+=3){
   const {n,p:a}=faceNormal(hi,i);if(Math.hypot(n[0],n[2])<1e-8)continue;
   total++;if(n[0]*(a[0]-p.x)+n[2]*(a[2]-p.z)>0)outward++;
  }
  assert.ok(outward/total>.82);
 }
});
test('shoreline has all camera headings and lies beyond the existing +/-65 flight limits',()=>{
 const shore=generateShore({sides:120,levels:16});verifyMesh(shore);
 for(let i=0;i<shore.positions.length;i+=3){
  const [x,y,z]=shore.positions.slice(i,i+3);
  assert.ok(Math.max(Math.abs(x),Math.abs(z))>65);
 }
 for(let i=0;i<360;i+=3){const a=i/180*Math.PI,r=shoreBoundary(a);assert.ok(Math.abs(shoreHeight(a,r)+.85)<1e-9);assert.ok(shoreHeight(a,r+12)>-.85);}
 // Face normals point up on the rolling shoreline, not down under the surface.
 let n=0,up=0;for(let i=0;i<shore.indices.length;i+=3){const a=faceNormal(shore,i).n;if(Math.abs(a[1])>1e-8){n++;if(a[1]>0)up++;}}
 assert.equal(up,n);
});
test('rounded stone tiers support the unchanged rectangular walking floor and gold inlay faces upward',()=>{
 const rx=18.3,rz=14,exponent=4.7;
 for(const x of [-15.3,15.3])for(const z of [-10.3,11.8])assert.ok((Math.abs(x)/rx)**exponent+(Math.abs(z-.5)/rz)**exponent<1);
 assert.deepEqual(deckPoint(0,rx,rz,exponent),[rx,0]);
 const podium=generateDeck({rx,rz,yTop:-.09,yBottom:-.41,exponent});verifyMesh(podium);
 for(let i=0;i<84*3;i+=3)assert.ok(faceNormal(podium,i).n[1]>0);
 const band=generateDeckBand({rx:17.92,rz:13.63,y:-.082,width:.075,exponent});verifyMesh(band);
 for(let i=0;i<band.indices.length;i+=3)assert.ok(faceNormal(band,i).n[1]>0);
});
test('forest roots sit on the rolling shoreline, outside the flight bounds',async()=>{
 const {forestSamples}=await import('../environment-geometry.mjs');const trees=forestSamples();
 assert.equal(trees.length,140);assert.deepEqual(trees,forestSamples());
 for(const t of trees){const a=Math.atan2(t.z,t.x),r=Math.hypot(t.x,t.z);
 assert.ok(Math.max(Math.abs(t.x),Math.abs(t.z))>65);
 assert.ok(Math.abs(t.y-shoreHeight(a,r))<.03);
 assert.ok(t.h>1.5&&t.h<8);assert.ok(t.tone>=0&&t.tone<4);}
});

test('original continuous lake ripple texture repeats seamlessly and has meaningful tonal variation',async()=>{
 const {lakeRippleColor}=await import('../environment-geometry.mjs');
 const l=[];for(let i=0;i<64;i++){const u=i/64,v=(i*17%64)/64;const c=lakeRippleColor(u,v);assert.ok(c.every(x=>Number.isFinite(x)&&x>=0&&x<=255));l.push(c[0]);for(let k=0;k<3;k++){assert.ok(Math.abs(c[k]-lakeRippleColor(u+1,v)[k])<1e-8);assert.ok(Math.abs(c[k]-lakeRippleColor(u,v+1)[k])<1e-8)}}
 assert.ok(Math.max(...l)-Math.min(...l)>55);
});
