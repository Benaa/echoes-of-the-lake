// Hardware-independent polygon renderer of the same Three.js 3D scene.
// All polygons are world-space meshes; the camera is fully perspective/orbitable.
// The compact CPU path reduces sphere/tube detail and rasterizes flat-lit faces.
import * as T from './vendor/three.module.min.js';
const rgb=(color)=>{const h=color.getHex();return[(h>>16)&255,(h>>8)&255,h&255]};
const lerp=(a,b,t)=>a+(b-a)*t;
const near=.18;
const light=new T.Vector3(-.35,.86,.37).normalize();
const fogColor=[192,211,194];
function clipNear(points){
 const out=[]; for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],ina=a[2]>=near,inb=b[2]>=near;
  if(ina)out.push(a); if(ina!==inb){const t=(near-a[2])/(b[2]-a[2]);out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),near]);}
 }return out;
}
export function cameraProject(point,w,h,fov){
 if(point[2]<near)return null;const f=h/(2*Math.tan(fov*Math.PI/360));
 return [w/2+point[0]*f/point[2],h/2-point[1]*f/point[2]];
}
export function createSoftwareRenderer(ctx){
 let width=1,height=1;
 const geometryCache=new WeakMap(),meshCache=new WeakMap(),proxyCache=new Map();
 const projectVec=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),normal=new T.Vector3(),normalMat=new T.Matrix3();
 function lowGeo(geometry){
  const type=geometry.type,p=geometry.parameters||{};let key,make;
  if(type==='SphereGeometry'){key='sphere:'+p.radius;make=()=>new T.SphereGeometry(p.radius,8,5);}
  else if(type==='CylinderGeometry'){key=['cyl',p.radiusTop,p.radiusBottom,p.height].join(':');make=()=>new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,8);}
  else if(type==='ConeGeometry'){key=['cone',p.radius,p.height].join(':');make=()=>new T.ConeGeometry(p.radius,p.height,7);}
  else if(type==='TorusGeometry'){key=['torus',p.radius,p.tube].join(':');make=()=>new T.TorusGeometry(p.radius,p.tube,4,14);}
  else if(type==='LatheGeometry'){key=null;const g=new T.LatheGeometry(p.points,9);return g;}
  // Tube geometries carry fine decorative ribs; a lower radial count is enough in CPU mode.
  else if(type==='TubeGeometry'){return new T.TubeGeometry(p.path,Math.min(p.tubularSegments,7),p.radius,3,p.closed);}
  if(!make)return geometry;if(!proxyCache.has(key))proxyCache.set(key,make());return proxyCache.get(key);
 }
 function dataFor(g){
  if(geometryCache.has(g))return geometryCache.get(g);
  const source=lowGeo(g),p=source.attributes.position,c=source.attributes.color,ix=source.index?.array||null;
  const vertices=[];for(let i=0;i<p.count;i++)vertices.push([p.getX(i),p.getY(i),p.getZ(i)]);
  const faces=[];for(let i=0;i<(ix?.length||p.count);i+=3){
   const ia=ix?ix[i]:i,ib=ix?ix[i+1]:i+1,ic=ix?ix[i+2]:i+2;
   let a=vertices[ia],b=vertices[ib],d=vertices[ic];
   v1.set(...a);v2.set(...b).sub(v1);v3.set(...d).sub(v1);normal.crossVectors(v2,v3);if(normal.lengthSq()<1e-14)continue;normal.normalize();
   let color=null;if(c){const t=new T.Color().setRGB((c.getX(ia)+c.getX(ib)+c.getX(ic))/3,(c.getY(ia)+c.getY(ib)+c.getY(ic))/3,(c.getZ(ia)+c.getZ(ib)+c.getZ(ic))/3);color=rgb(t);}
   faces.push({i:[ia,ib,ic],normal:normal.toArray(),color});
  }
  g.computeBoundingSphere();const result={vertices,faces,sphere:g.boundingSphere};geometryCache.set(g,result);return result;
 }
 function viewPoint(x,y,z,m){const e=m.elements;return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],-(e[2]*x+e[6]*y+e[10]*z+e[14])]}
 function worldFaces(mesh,data){
  const old=meshCache.get(mesh),ele=mesh.matrixWorld.elements;
  if(old&&old.matrix.every((a,i)=>a===ele[i]))return old;
  const wv=data.vertices.map(v=>{projectVec.set(...v).applyMatrix4(mesh.matrixWorld);return projectVec.toArray()});
  const material=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
  const color=material.userData?.softwareColor|| (material.color?rgb(material.color):[180,180,180]);
  normalMat.getNormalMatrix(mesh.matrixWorld);
  const colorFaces=data.faces.map(face=>{
   normal.set(...face.normal).applyMatrix3(normalMat).normalize();
   let d=Math.max(0,normal.dot(light)),shade=.60+d*.42+(normal.y+.3)*.035;
   if(material.isMeshBasicMaterial||material.emissiveIntensity>1)shade=1.05;
   const source=face.color||color;return source.map((c,i)=>Math.min(255,c*shade+(i===0?8:3)));
  });
  const result={matrix:[...ele],wv,colorFaces};meshCache.set(mesh,result);return result;
 }
 function resize(w,h){width=w;height=h;}
 function render(scene,camera,now){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const m=camera.matrixWorldInverse,f=height/(2*Math.tan(camera.fov*Math.PI/360));
  const vp=point=>[width/2+point[0]*f/point[2],height/2-point[1]*f/point[2]];
  const sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#e3dfc5');sky.addColorStop(.57,'#b4d2c3');sky.addColorStop(1,'#78928f');
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  const drawQueue=[];
  function addMesh(mesh){
   if(!mesh.isMesh||!mesh.geometry||mesh.userData.softwareSkip)return;
   const mat=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
   if(!mat||!mat.visible||mat.transparent&&mat.opacity<.85)return;
   if(mesh.geometry.type==='PlaneGeometry'&&mesh.scale.x<3&&mesh.geometry.parameters?.width<3)return; // soft shadow plane
   const data=dataFor(mesh.geometry);if(!data.sphere)return;
   projectVec.copy(data.sphere.center).applyMatrix4(mesh.matrixWorld);
   const center=viewPoint(projectVec.x,projectVec.y,projectVec.z,m);
   const ele=mesh.matrixWorld.elements,scale=Math.max(Math.hypot(ele[0],ele[1],ele[2]),Math.hypot(ele[4],ele[5],ele[6]),Math.hypot(ele[8],ele[9],ele[10])),radius=data.sphere.radius*scale;
   if(center[2]+radius<near||center[2]-radius>230)return;
   if(center[2]>radius&&f*radius/(center[2]-radius)<.7)return;
   if(center[2]>radius&& (Math.abs(center[0])*f>width*.5*center[2]+radius*(f+width*.5)||Math.abs(center[1])*f>height*.5*center[2]+radius*(f+height*.5)))return;
   const world=worldFaces(mesh,data);
   const views=world.wv.map(v=>viewPoint(v[0],v[1],v[2],m));
   for(let j=0;j<data.faces.length;j++){
    const face=data.faces[j],p=face.i.map(i=>views[i]);if(p.every(a=>a[2]<near))continue;
    const clipped=p.every(a=>a[2]>=near)?p:clipNear(p);if(clipped.length<3)continue;
    const screen=clipped.map(vp);if(screen.every(a=>a[0]<0)||screen.every(a=>a[0]>width)||screen.every(a=>a[1]<0)||screen.every(a=>a[1]>height))continue;
    const [a,b,c]=screen;const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(cross)<.25||cross>0&&mat.side!==T.DoubleSide)continue;
    const depth=clipped.reduce((n,a)=>n+a[2],0)/clipped.length, fog=1-Math.exp(-depth*depth*.00018);
    const color=world.colorFaces[j].map((c,k)=>Math.round(lerp(c,fogColor[k],fog)));
    drawQueue.push({screen,depth,color,water:mesh.userData.water,ground:mesh.userData.groundOrder});
   }
  }
  scene.traverseVisible(addMesh);
  // Start with the lake surface and its moving highlights, then draw geometry back-to-front.
  const path=screen=>{ctx.beginPath();ctx.moveTo(...screen[0]);for(let i=1;i<screen.length;i++)ctx.lineTo(...screen[i]);ctx.closePath()};
  const water=ctx.createLinearGradient(0,height*.22,0,height);water.addColorStop(0,'#a8c8b3');water.addColorStop(.7,'#6a9691');water.addColorStop(1,'#476d73');for(const item of drawQueue.filter(x=>x.water)){const screen=item.screen;path(screen);ctx.fillStyle=water;ctx.fill();}
  ctx.strokeStyle='#d5ecdd55';ctx.lineWidth=.9;
  for(let i=0;i<200;i++){
   const x=((i*43.3)%145)-72.5+Math.sin(now*.33+i)*.4,z=((i*37.7)%145)-72.5;
   const a=viewPoint(x,-.83,z,m),b=viewPoint(x+1.5+(i%4)*.5,-.83,z,m);if(a[2]<near||b[2]<near)continue;
   const p=vp(a),q=vp(b);if(p[0]<-50||p[0]>width+50||p[1]<0||p[1]>height)continue;
   ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();
  }
  const drawFace=item=>{path(item.screen);ctx.fillStyle='rgb('+item.color.join(',')+')';ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.48;ctx.stroke();};
  const fixed=drawQueue.filter(x=>!x.water&&x.ground!==undefined);
  fixed.sort((a,b)=>a.ground-b.ground||b.depth-a.depth);fixed.forEach(drawFace);
  const sceneFaces=drawQueue.filter(x=>!x.water&&x.ground===undefined);
  sceneFaces.sort((a,b)=>b.depth-a.depth);sceneFaces.forEach(drawFace);
 }
 return {resize,render,dispose(){}};
}
