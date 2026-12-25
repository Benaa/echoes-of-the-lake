import * as T from './vendor/three.module.min.js';
import {createSoftwareRenderer} from './software3d.mjs';
import {warmCharacterArt,makeCharacterVolume} from './character-art.mjs';
import {islandHeight} from './core.mjs';
const characterAssets=warmCharacterArt().catch(error=>{console.warn('Character art unavailable',error.message);return null;});
const {Vector3,Color,Mesh,Group,MeshStandardMaterial,MeshBasicMaterial,CanvasTexture,BoxGeometry,CylinderGeometry,SphereGeometry,ConeGeometry,LatheGeometry,Vector2,TubeGeometry,CatmullRomCurve3,BufferGeometry,Float32BufferAttribute,DoubleSide,RepeatWrapping,MathUtils}=T;
const clamp=MathUtils.clamp;
const rnd=(function(){let s=197;return()=>{s=(s*48271)%2147483647;return s/2147483647}})();
const V=(x,y,z)=>new Vector3(x,y,z);
const palette={
 red:0x9b4838, dark:0x6a4538, wood:0x9c5e40, gold:0xcfa45e, tile:0x668177, jade:0x527a72, skin:0xe7bd92,hair:0x292a2b
};
function mat(c,options={}){return new MeshStandardMaterial({color:c,roughness:.72,metalness:.02,...options})}
const materials={
 red:mat(palette.red),dark:mat(palette.dark),wood:mat(palette.wood),gold:mat(palette.gold,{metalness:.38,roughness:.38}),
 tile:mat(palette.tile,{roughness:.8,side:DoubleSide}),stone:mat(0x9b9c84),jade:mat(palette.jade),skin:mat(palette.skin,{roughness:.85}),hair:mat(palette.hair),black:mat(0x252324),
 white:mat(0xfaf0d7),lantern:mat(0xe74c25,{emissive:0xf28831,emissiveIntensity:1.75,roughness:.43}),
 pink:mat(0xe4b7aa),pink2:mat(0xc87e82),leaf:mat(0x355d49),leaf2:mat(0x779367),stem:mat(0x60513b),rock:mat(0x7f9082)
};
const atlasMaterials=new Set(),cliffMaterials=new Set(),roofMaterials=new Set();
let atlas;
const atlasPromise=new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src='art/faithful-materials.webp'}).then(img=>{
 const crop=(col,row)=>{const c=document.createElement('canvas'),size=Math.floor(Math.min(img.width,img.height)/2);c.width=c.height=size;const g=c.getContext('2d');g.drawImage(img,col*size,row*size,size,size,0,0,size,size);const t=new CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=4;return t};
 atlas={wood:crop(0,0),rock:crop(1,0),red:crop(0,1),roof:crop(1,1)};
 atlas.wood.repeat.set(6,4);atlas.rock.repeat.set(1,1);atlas.red.repeat.set(1,3);atlas.roof.repeat.set(3,2);
 for(const m of atlasMaterials)applyAtlas(m,'wood');
 for(const m of cliffMaterials)applyAtlas(m,'rock');
 for(const m of roofMaterials)applyAtlas(m,'roof');
 for(const m of [materials.red,materials.dark])applyAtlas(m,'red');
 applyAtlas(materials.tile,'roof');applyAtlas(materials.rock,'rock');applyAtlas(materials.wood,'wood');
 return atlas;
}).catch(e=>{console.warn('Material atlas unavailable',e.message);return null;});
function applyAtlas(material,name){if(!atlas)return;material.map=atlas[name];material.color.setHex(name==='red'?0xeac6b1: name==='wood'?0xf0d4bc:0xffffff);material.userData.textureColor=true;material.userData.softwareColor=null;material.needsUpdate=true;}
const natureMaterials=new Map();let nature;
const naturePromise=new Promise((resolve,reject)=>{let a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src='art/faithful-nature.webp'}).then(img=>{
 const crop=(col,row)=>{let c=document.createElement('canvas'),size=Math.floor(Math.min(img.width,img.height)/2);c.width=c.height=size;let g=c.getContext('2d');g.drawImage(img,col*size,row*size,size,size,0,0,size,size);let t=new CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=4;return t};
 nature={water:crop(0,0),grass:crop(1,0),leaf:crop(0,1),bark:crop(1,1)};
 nature.water.repeat.set(28,28);nature.grass.repeat.set(4,4);nature.leaf.repeat.set(1.5,1.5);nature.bark.repeat.set(1,2);
 for(const [m,name] of natureMaterials)applyNature(m,name);
 return nature;
}).catch(()=>null);
function applyNature(m,name){natureMaterials.set(m,name);if(!nature)return;m.map=nature[name];m.color.setHex(name==='leaf'?0xdbe0cb:name==='bark'?0xc5ac87:0xffffff);m.userData.textureColor=true;m.needsUpdate=true;}
applyNature(materials.leaf,'leaf');applyNature(materials.leaf2,'leaf');applyNature(materials.stem,'bark');
const boxGeo=new BoxGeometry(1,1,1),sphereGeo=new SphereGeometry(1,18,12),cylGeo=new CylinderGeometry(1,1,1,14),coneGeo=new ConeGeometry(1,1,8);
function mesh(parent,geo,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const o=new Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
const box=(p,m,x,y,z,sx,sy,sz)=>mesh(p,boxGeo,m,x,y,z,sx,sy,sz);
const sphere=(p,m,x,y,z,sx,sy,sz)=>mesh(p,sphereGeo,m,x,y,z,sx,sy,sz);
const cylinder=(p,m,x,y,z,r,h,r2=r)=>mesh(p,r===r2?cylGeo:new CylinderGeometry(r2/r,1,1,14),m,x,y,z,r,h,r);
function bar(p,m,a,b,r=.09){const d=b.clone().sub(a);const o=cylinder(p,m,0,0,0,r,d.length());o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function tube(p,m,points,r=.07){if(points.length===2)return bar(p,m,points[0],points[1],r);const g=new TubeGeometry(new CatmullRomCurve3(points),Math.max(10,points.length*3),r,5,false);return mesh(p,g,m)}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=4;return t}
function woodTexture(){return canvasTex(256,512,(c,w,h)=>{
 c.fillStyle='#bb7754';c.fillRect(0,0,w,h);
 for(let i=0;i<90;i++){let x=rnd()*w, y=rnd()*h;c.strokeStyle=i%4?'#65382135':'#e6a47838';c.lineWidth=.5+rnd()*3;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+Math.sin(i)*13,y+70,x+Math.cos(i)*8,y+160,x,y+250);c.stroke();}
 for(let j=0;j<4;j++){let x=j*w/4;c.fillStyle='#5e382d';c.fillRect(x,0,2,h);c.fillStyle='#e7b580';c.fillRect(x+2,0,1,h);let y=(j*173)%h;c.fillStyle='#805030';c.fillRect(x,y,w/4,2)}
})}
function silkTexture(){return canvasTex(256,512,(c,w,h)=>{
 c.fillStyle='#efe4d5';c.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=3){c.fillStyle=i%2?'#ffffff16':'#705b4220';c.fillRect(i,0,1,h)}
 for(let i=0;i<h;i+=3){c.fillStyle='#55442d10';c.fillRect(0,i,w,1)}
 for(let row=0;row<8;row++)for(let col=0;col<4;col++){const x=col*64+(row%2)*32,y=row*64; c.strokeStyle='#c1a06f60';c.lineWidth=1.5;
 c.beginPath();c.arc(x,y,13,.2,Math.PI*1.6);c.arc(x+5,y+5,8,Math.PI,0);c.stroke();}
})}
let sharedSilk;
function shadowTexture(){return canvasTex(64,64,(c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,'rgba(24,28,21,.48)');g.addColorStop(.4,'rgba(24,28,21,.32)');g.addColorStop(1,'rgba(24,28,21,0)');c.fillStyle=g;c.fillRect(0,0,w,h)})}
function glowTex(){return canvasTex(96,96,(c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,209,116,.85)');g.addColorStop(.22,'rgba(255,146,47,.35)');g.addColorStop(1,'rgba(255,111,25,0)');c.fillStyle=g;c.fillRect(0,0,w,h)})}
const goldParts=[];
function roof(parent,x,y,z,halfX,halfZ,rise,material=materials.tile){
 // Four separately curved roof surfaces, joined by upturned hips.
 const steps=13,across=24,verts=[],colors=[],indices=[],uvs=[];
 const col=new Color(material.color);
 const height=(t,u)=>y+rise*Math.pow(1-t,1.52)+.39*Math.pow(t,6)+Math.pow(Math.abs(u),5)*Math.pow(t,4)*.50;
 function p(side,t,u){
   const ridge=halfX*.68,a=ridge+(halfX-ridge)*t,b=t*halfZ;
   return side===0?V(x+u*a,height(t,u),z+b):
          side===1?V(x+a,height(t,u),z-u*b):
          side===2?V(x-u*a,height(t,u),z-b):V(x-a,height(t,u),z+u*b);
 }
 for(let side=0;side<4;side++){
   const off=verts.length/3;
   for(let j=0;j<=steps;j++){let t=Math.max(.018,j/steps);for(let i=0;i<=across;i++){let u=-1+2*i/across;let a=p(side,t,u);verts.push(a.x,a.y,a.z);uvs.push(i/across,t);let shade=.82+.10*t+.035*Math.cos(i*.7);colors.push(shade,shade,shade);if(j&&i){let k=off+j*(across+1)+i;indices.push(k,k-across-1,k-1,k-1,k-across-1,k-across-2)}}}
   for(let i=0;i<=across;i+=2){const u=-1+2*i/across;const points=[];for(let j=1;j<=6;j++){let a=p(side,j/6,u);a.y+=.035;points.push(a)}tube(parent,i===0||i===across?materials.gold:materials.dark,points,i===0||i===across?.105:.032)}
   const edge=[];for(let i=0;i<=10;i++)edge.push(p(side,1,-1+i/5));tube(parent,materials.gold,edge,.09);
 }
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(verts,3));g.setAttribute('uv',new Float32BufferAttribute(uvs,2));g.setAttribute('color',new Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();const roofMat=mat(0x87a095,{vertexColors:true,side:DoubleSide,roughness:.86});roofMaterials.add(roofMat);applyAtlas(roofMat,'roof');mesh(parent,g,roofMat);
 bar(parent,materials.tile,V(x-halfX*.7,y+rise+.10,z),V(x+halfX*.7,y+rise+.10,z),.16); for(const sign of [-1,1]){tube(parent,materials.tile,[V(x+sign*halfX*.68,y+rise,z),V(x+sign*halfX*.75,y+rise+.12,z),V(x+sign*halfX*.78,y+rise+.55,z)],.13);}
}
function makeLantern(p,x,y,z,glow){
 const g=new Group();g.position.set(x,y,z);p.add(g);
 sphere(g,materials.lantern,0,0,0,.30,.39,.30);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const points=[];for(let j=0;j<=6;j++){let t=j/6*Math.PI,rr=Math.sin(t)*.30;points.push(V(Math.cos(a)*rr,Math.cos(t)*.39,Math.sin(a)*rr))}tube(g,materials.gold,points,.011)}
 cylinder(g,materials.gold,0,.38,0,.15,.07);cylinder(g,materials.gold,0,-.38,0,.12,.07);
 bar(g,materials.gold,V(0,-.40,0),V(0,-.69,0),.026);
 for(let i=0;i<5;i++){let a=i*1.257;bar(g,materials.gold,V(Math.cos(a)*.045,-.54,Math.sin(a)*.045),V(Math.cos(a)*.05,-.76,Math.sin(a)*.05),.012)}
 let sprite=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending}));sprite.scale.set(2.2,2.2,1);g.add(sprite);return g
}
function rail(p,a,b,lanterns,glow,withLamps=false){
 let d=b.clone().sub(a),L=d.length(),n=Math.ceil(L/2.2);
 for(let i=0;i<=n;i++){let v=a.clone().addScaledVector(d,i/n);box(p,materials.red,v.x,.61,v.z,.18,1.3,.18);box(p,materials.gold,v.x,1.29,v.z,.24,.10,.24);if(withLamps&&i%4===0){cylinder(p,materials.red,v.x,2.25,v.z,.25,3.8);cylinder(p,materials.gold,v.x,.32,v.z,.40,.22);cylinder(p,materials.gold,v.x,4.14,v.z,.32,.20);const lamp=makeLantern(p,v.x,4.62,v.z,glow);lamp.scale.setScalar(1.93);lanterns.push(lamp);}}
 for(let yy of [.40,.99,1.13])bar(p,materials.red,V(a.x,yy,a.z),V(b.x,yy,b.z),yy===1.13?.095:.065);
}
function makePagoda(parent,x,z,scale,lanterns,glow){
 const p=new Group();p.position.set(x,0,z);p.scale.set(scale*1.25,scale*1.04,scale*1.07);parent.add(p);
 box(p,materials.stone,0,.17,0,11.3,.34,7.9);
 box(p,materials.wood,0,.39,0,10.8,.14,7.4);
 for(let x of [-4.6,0,4.6])for(let z of [-3.1,3.1]){
   cylinder(p,materials.stone,x,.57,z,.31,.25);
   cylinder(p,materials.red,x,2.85,z,.20,4.5);
   cylinder(p,materials.gold,x,1.08,z,.23,.09);
   cylinder(p,materials.gold,x,4.92,z,.27,.12);
   box(p,materials.gold,x,5.08,z,.75,.19,.55);
   box(p,materials.red,x,5.30,z,.95,.20,.63);
 }
 for(let z of [-3.1,3.1])box(p,materials.red,0,5.02,z,10.0,.38,.35);
 for(let x of [-4.6,4.6])box(p,materials.red,x,5.02,0,.35,.38,6.7);
 for(let i=0;i<5;i++){let z=3.85+i*.42;box(p,materials.stone,0,.36-i*.06,z,4.6+i*.10,.11,.44)}
 box(p,materials.wood,0,3.25,0,10.8,.22,7.0);
 for(let x of [-4.6,0,4.6]){box(p,materials.jade,x,3.18,0,.6,.35,7.4);for(let z of [-3.1,3.1])cylinder(p,materials.red,x,4.25,z,.15,2.1)}
 for(let z of [-3.3,3.3]){box(p,materials.jade,0,3.25,z,10.5,.4,.32);for(let x=-4.6;x<=4.6;x+=1.2){box(p,materials.red,x,3.85,z,.13,1.1,.13);box(p,materials.gold,x,4.38,z,.18,.09,.18)}box(p,materials.red,0,4.23,z,10.6,.18,.18);box(p,materials.red,0,3.72,z,10.6,.10,.10)}
 for(let side of [-1,1]){for(let k=0;k<12;k++){let yy=.15+k*.263,zz=8.15-k*.42;box(p,materials.wood,side*5.2,yy,zz,1.85,.17,.48);box(p,materials.dark,side*5.2-.84,yy-.07,zz,.12,.25,.5);box(p,materials.dark,side*5.2+.84,yy-.07,zz,.12,.25,.5)}
  for(let off of [-.84,.84]){let xx=side*5.2+off;bar(p,materials.red,V(xx,.98,8.15),V(xx,4.32,3.48),.09);for(let k=0;k<=11;k+=2){let yy=.15+k*.263,zz=8.15-k*.42;box(p,materials.red,xx,yy+.48,zz,.12,.98,.12)}}}
 const moon=mesh(p,new T.TorusGeometry(1.45,.10,8,50),materials.gold,0,1.65,-3.11);moon.rotation.z=Math.PI/2;
 for(let side of [-1,1])for(let x=1.75;x<4.5;x+=.42){bar(p,materials.red,V(side*x,.5,-3.12),V(side*x,3.1,-3.12),.045);bar(p,materials.red,V(side*x,.5,-3.13),V(side*Math.min(4.5,x+.42),1.2,-3.13),.04);}
 box(p,materials.red,0,5.47,0,11.1,.35,7.9);for(let x=-5.4;x<=5.4;x+=.5){for(let z of [-3.65,3.65])box(p,materials.dark,x,5.53,z,.18,.18,1.35);}roof(p,0,5.31,0,6.7,4.55,2.05);
 for(let x of [-3.4,0,3.4]){
  bar(p,materials.dark,V(x,5.10,3.35),V(x,4.40,3.35),.022);
  lanterns.push(makeLantern(p,x,4.00,3.35,glow));
 }
 // Green and red architectural bracket band, small brass studs and decorative lattice.
 for(const zz of [-3.35,3.35]){
  box(p,materials.jade,0,4.87,zz,10.7,.25,.35);
  box(p,materials.red,0,5.02,zz,10.7,.15,.4);
  for(let x=-4.9;x<=4.9;x+=.52){box(p,materials.red,x,5.14,zz,.28,.22,.70);box(p,materials.gold,x,5.08,zz+.05,.095,.095,.12);}
 }
 for(let sign of [-1,1]){for(let k=0;k<6;k++){let x=sign*(1.68+k*.43);box(p,materials.red,x,.65,-3.11,.40,.65,.14);box(p,materials.jade,x,.78,-3.00,.30,.40,.045);
  for(let j=0;j<4;j++){let y=1.03+j*.53;bar(p,materials.red,V(x-.20,y,-3.10),V(x+.20,y+.53,-3.10),.026);bar(p,materials.red,V(x+.20,y,-3.10),V(x-.20,y+.53,-3.10),.026);}
 }}
 for(let side of [-1,1]){box(p,materials.dark,side*4.25,.25,1.8,.65,.35,2.1);box(p,materials.jade,side*4.25,.45,1.8,.65,.13,2.1);}
 // Architectural screens, without obstructing the open front.
 for(let x of [-4.45,4.45])for(let z of [-2.5,-1.7,-.9]){box(p,materials.dark,x,2.65,z,.10,2.5,.1);box(p,materials.gold,x,3.55,z,.13,.05,.80)}
}
function ground(o,order){o.userData.groundOrder=order;return o}
function pavilionDeck(parent,lanterns,glow){
 const tx=woodTexture();tx.repeat.set(5,3);const decking=mat(0xfbe0b3,{map:tx,roughness:.92});const side=mat(0x825239);
 decking.userData.softwareColor=[180,112,78];atlasMaterials.add(decking);applyAtlas(decking,'wood');
 ground(mesh(parent,new CylinderGeometry(1,1,1,96),side,0,-.42,.5,17.4,.60,13.2),0);
 ground(mesh(parent,new CylinderGeometry(1,1,1,96),mat(0xa86b52),0,-.09,.5,17.3,.16,13.1),1);
 ground(box(parent,decking,0,-.06,.5,30.2,.15,21.8),2);
 for(let r of [15.9,16.3]){const edge=mesh(parent,new T.TorusGeometry(1,.009,5,96),materials.gold,0,.025,.5,r,r*.75,1);edge.rotation.x=-Math.PI/2}
 ground(box(parent,side,0,-.46,16.3,10.4,.60,8.8),0);ground(box(parent,decking,0,-.06,16.3,10.2,.16,8.8),2);
 for(let j=-13;j<=13;j+=6.5){for(let z of [-9.7,10.5]){cylinder(parent,materials.dark,j,-1.15,z,.26,1.9);cylinder(parent,materials.gold,j,-.7,z,.37,.11)}}
 for(let i=-15;i<16;i+=2.0){box(parent,materials.dark,i,-.39,12.25,.25,.45,.30)}
 const a=V(-15.9,0,-10.9),b=V(15.9,0,-10.9),c=V(15.9,0,12.0),d=V(-15.9,0,12.0);
 rail(parent,a,b,lanterns,glow,true);rail(parent,a,d,lanterns,glow,true);rail(parent,b,c,lanterns,glow,true);
 rail(parent,d,V(-5.3,0,12),lanterns,glow);rail(parent,V(5.3,0,12),c,lanterns,glow);
 rail(parent,V(-4.9,0,12.4),V(-4.9,0,20.5),lanterns,glow,true);rail(parent,V(4.9,0,12.4),V(4.9,0,20.5),lanterns,glow,true);rail(parent,V(-4.9,0,20.5),V(4.9,0,20.5),lanterns,glow);
 makePagoda(parent,0,-5.7,.90,lanterns,glow);
 // Stone garden and ornamental trees on both sides.
 for(let x of [-12.5,12.5]){box(parent,materials.jade,x,.45,6.4,.68,.18,2.2);for(let z of [5.55,7.25])box(parent,materials.dark,x,.22,z,.52,.45,.28);}
}
const lowGeo=new T.IcosahedronGeometry(1,1);
function tree(p,x,z,H,blossom=false,base=0){
 const trunkA=V(x,base,z),trunkB=V(x+.07*H,base+H*.55,z-.07*H),trunkC=V(x+.16*H,base+H*.83,z-.025*H);
 tube(p,materials.stem,[trunkA,trunkB,trunkC],H*.037);
 for(let i=0;i<5;i++){
  const ang=i*2.399+rnd()*.6,side=.20+rnd()*.17,t=.45+i*.073;
  const branch=V(x+H*.10*t,base+H*t,z-H*.05),end=V(x+Math.cos(ang)*H*side,base+H*(t+.14),z+Math.sin(ang)*H*side);
  tube(p,materials.stem,[branch,branch.clone().lerp(end,.55).add(V(0,-H*.018,0)),end],H*.017);
  const c=blossom?materials.pink:(i%3?materials.leaf:materials.leaf2);
  mesh(p,lowGeo,c,end.x,end.y,end.z,H*.25,H*.10,H*.19);
  mesh(p,lowGeo,c,end.x+H*.09,end.y+H*.07,end.z-H*.05,H*.17,H*.075,H*.18);
 }
 mesh(p,lowGeo,materials.leaf2,trunkC.x,trunkC.y,trunkC.z,H*.18,H*.09,H*.17);
}
function mountain(parent,x,z,h,r,shade){
 let verts=[],cols=[],inds=[],uvs=[],n=22,levels=14;const base=new Color(shade),rockCol=new Color(0xc0c7a8);let phase=rnd()*6.28,leanX=(rnd()-.5)*r*.75,leanZ=(rnd()-.5)*r*.65;
 const profile=[1,.94,.78,.59,.56,.47,.42,.24,.015];
 for(let j=0;j<levels;j++){let t=j/(levels-1),y=-1+h*t;for(let i=0;i<n;i++){let a=i*Math.PI*2/n;let u=t*(profile.length-1),shape=profile[Math.floor(u)]*(1-u%1)+profile[Math.min(profile.length-1,Math.floor(u)+1)]*(u%1);let f=shape*(.87+.20*Math.sin(a*3+phase)+.09*Math.cos(a*5+phase))*(.94+rnd()*.13);verts.push(x+Math.cos(a)*r*f+leanX*t,y+(j===0||j===levels-1?0:(rnd()-.5)*h*.035),z+Math.sin(a)*r*f+leanZ*t);uvs.push(i/n,t);let c=base.clone().lerp(rockCol,Math.max(0,Math.sin(a*2.7+j*.55)*.32+t*.09));c.multiplyScalar(.75+rnd()*.30);cols.push(.85+c.r*.12,.85+c.g*.12,.85+c.b*.12);if(j){let q=j*n+i,prev=j*n+(i+n-1)%n;inds.push(q,prev,q-n,prev,prev-n,q-n)}}}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(verts,3));g.setAttribute('uv',new Float32BufferAttribute(uvs,2));g.setAttribute('color',new Float32BufferAttribute(cols,3));g.setIndex(inds);g.computeVertexNormals();const rockMat=mat(0x9fbeb4,{vertexColors:true,roughness:1,flatShading:false,side:DoubleSide});cliffMaterials.add(rockMat);applyAtlas(rockMat,'rock');mesh(parent,g,rockMat);
 // A few pines rooted on actual lower ring vertices, rather than floating shapes.
 for(let k=0;k<2;k++){const j=3+k*2,i=Math.floor(rnd()*n),v=(j*n+i)*3;tree(parent,verts[v],verts[v+2],2.1+rnd()*3,false,verts[v+1]-.65);}
}
function islandMesh(scene,cx,grass){
 const verts=[],uv=[],ix=[],N=48,R=14;
 for(let j=0;j<=R;j++){const r=j/R;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,edge=1+.035*Math.sin(a*5)+.028*Math.cos(a*3),x=cx+Math.cos(a)*10.8*r*edge,z=-8+Math.sin(a)*17.7*r*edge;verts.push(x,islandHeight(x,z),z);uv.push((x-cx)/21.6+.5,(z+8)/35.4+.5);if(i&&j){const q=j*(N+1)+i;ix.push(q,q-1,q-N-1,q-1,q-N-2,q-N-1)}}}
 const geom=new BufferGeometry();geom.setAttribute('position',new Float32BufferAttribute(verts,3));geom.setAttribute('uv',new Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals();geom.computeBoundingSphere();mesh(scene,geom,grass);
}
function waterMaterial(){
 const normal=canvasTex(128,128,(c,w,h)=>{const a=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=(y*w+x)*4;let wave=Math.sin(x*.21+y*.32)+.6*Math.cos(x*.56-y*.27);a.data[q]=128+wave*11;a.data[q+1]=128+Math.cos(y*.28-x*.44)*21;a.data[q+2]=248;a.data[q+3]=255}c.putImageData(a,0,0)});
 normal.colorSpace=T.NoColorSpace;normal.repeat.set(42,42);
 const diffuse=canvasTex(256,256,(c,w,h)=>{const a=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,xx=x/w*Math.PI*2,yy=y/h*Math.PI*2;
  const n=Math.sin(xx*2+Math.sin(yy*4)*.5+yy*12)*.46+Math.sin(xx*6-yy*8)*.21+Math.sin(xx*3+yy*15)*.15+(rnd()-.5)*.11;
  a.data[i]=158+34*n;a.data[i+1]=188+27*n;a.data[i+2]=177+30*n;a.data[i+3]=255;
 }c.putImageData(a,0,0)});diffuse.repeat.set(24,24);
 const m=mat(0xffffff,{map:diffuse,roughness:.35,metalness:.17,normalMap:normal,normalScale:new Vector2(.32,.32)});
 m.userData.bakedLighting=true;applyNature(m,'water');
 return {mat:m,normal,diffuse};
}
function avatarModel(a,shadow){
 const g=new Group(),body=new Group();g.add(body);
 const robe=mat(a.color,{roughness:.72,map:sharedSilk||(sharedSilk=silkTexture())}),trim=mat(new Color(a.color).lerp(new Color(0xf1d3a0),.57),{metalness:.18,roughness:.56});
 const dark=mat(new Color(a.color).multiplyScalar(.57));
 const skirtShape=[new Vector2(.49,.12),new Vector2(.46,.22),new Vector2(.33,.90),new Vector2(.28,1.15),new Vector2(.28,1.19)];
 mesh(body,new LatheGeometry(skirtShape,20),robe,0,0,0);
 mesh(body,new LatheGeometry([new Vector2(.48,.12),new Vector2(.49,.18),new Vector2(.46,.24)],20),trim);
 const torso=mesh(body,new LatheGeometry([new Vector2(.27,1.04),new Vector2(.32,1.30),new Vector2(.39,1.51),new Vector2(.32,1.63),new Vector2(.20,1.69)],18),robe);
 cylinder(body,trim,0,1.13,0,.285,.10);
 // Folded silk lapel and embroidered sash.
 bar(body,trim,V(-.25,1.59,.23),V(.12,1.23,.33),.036);
 bar(body,trim,V(.25,1.59,.23),V(-.12,1.23,.33),.036);
 bar(body,dark,V(0,1.1,.29),V(.04,.31,.43),.029);
 for(let i=0;i<3;i++)sphere(body,materials.gold,.10,1.06-i*.045,.29,.025);
 sphere(body,materials.black,-.18,.10,.06,.17,.10,.25);sphere(body,materials.black,.18,.10,.06,.17,.10,.25);
 cylinder(body,materials.skin,0,1.68,0,.12,.22);
 const head=new Group();head.position.y=1.94;body.add(head);
 sphere(head,materials.skin,0,-.015,0,.237,.322,.232);
 sphere(head,materials.skin,-.265,-.015,0,.062,.105,.05);sphere(head,materials.skin,.265,-.015,0,.062,.105,.05);
 sphere(head,materials.hair,0,.14,-.045,.25,.218,.245);
 sphere(head,materials.hair,0,.27,-.11,.14,.12,.13);
 sphere(head,trim,0,.28,-.152,.125,.045,.126);
 for(let side of [-1,1]){
  sphere(head,materials.white,side*.091,.024,.219,.045,.023,.019);
  sphere(head,materials.black,side*.091,.024,.234,.017,.020,.008);
  bar(head,materials.hair,V(side*.037,.108,.237),V(side*.15,.105,.215),.015);
 }
 sphere(head,materials.skin,0,-.038,.248,.041,.052,.045);
 bar(head,mat(0xb87565),V(-.068,-.143,.224),V(.068,-.143,.224),.014);
 const hairs=[];
 for(let side of [-1,1]){const h=new Group();head.add(h);h.position.set(side*.20,.09,-.10);
  const pts=[V(0,.05,0),V(side*.05,-.25,-.02),V(side*.07,-.48,-.10),V(side*.02,-.67,-.13)];
  tube(h,materials.hair,pts,.052);hairs.push(h);
 }
 const longHair=new Group();head.add(longHair);longHair.position.set(0,.01,-.16);
 for(let i=-1;i<=1;i++)tube(longHair,materials.hair,[V(i*.095,.06,0),V(i*.11,-.28,-.055),V(i*.12,-.57,-.12),V(i*.11,-.86,-.14)],.072);
 longHair.traverse(o=>{if(o.isMesh)o.userData.softwareSkip=true});hairs.push(longHair);
 if(a.i%3===0){bar(head,materials.gold,V(-.18,.31,-.10),V(.29,.31,-.10),.018);sphere(head,materials.gold,.29,.31,-.10,.052)}
 const arms=[];
 for(let side of [-1,1]){
  let arm=new Group();arm.position.set(side*.33,1.53,0);body.add(arm);
  let sleeve=mesh(arm,new CylinderGeometry(.145,.245,.60,14),robe,0,-.28,0);
  cylinder(arm,trim,0,-.57,0,.232,.08);
  sphere(arm,materials.skin,0,-.66,0,.09,.15,.08);
  arm.rotation.z=side*.19;arms.push(arm)
 }
 const shade=new Mesh(new T.PlaneGeometry(1.6,1.6),new MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,opacity:.84}));shade.rotation.x=-Math.PI/2;shade.position.y=.02;g.add(shade);
 const ring=mesh(g,new T.TorusGeometry(.55,.018,6,36),new MeshBasicMaterial({color:0xffe6a1,transparent:true,opacity:.65}),0,.04,0);ring.rotation.x=-Math.PI/2;ring.visible=false;
 body.scale.setScalar(1.25);
 return {g,body,head,arms,hairs,ring,shade,px:null,pz:null}
}
function craneModel(){
 const group=new Group(),white=materials.white,black=materials.black;
 sphere(group,white,0,0,0,.53,.27,1.03);sphere(group,black,0,.04,-.83,.20,.13,.50);
 tube(group,white,[V(0,.05,.60),V(0,.29,.89),V(0,.63,1.24),V(0,.63,1.61)],.095);
 sphere(group,white,0,.63,1.65,.17,.15,.24);sphere(group,mat(0xae342d),0,.76,1.64,.11,.034,.14);sphere(group,black,.12,.66,1.78,.036,.035,.03);
 const beak=mesh(group,new ConeGeometry(.074,.52,8),mat(0x998253),0,.61,1.99);beak.rotation.x=Math.PI/2;
 const wings=[];
 for(let side of [-1,1]){
  let wing=new Group();wing.position.set(side*.35,.05,0);group.add(wing);
  const pts=[V(0,0,.48),V(side*1.25,.02,.37),V(side*2.30,.04,-.22),V(side*2.36,.00,-.75),V(side*1.15,.02,-.64),V(0,0,-.46)];
  const gg=new BufferGeometry().setFromPoints(pts);gg.setIndex([0,1,4,0,4,5,1,2,3,1,3,4]);gg.computeVertexNormals();mesh(wing,gg,mat(0xf6f0dc,{side:DoubleSide,roughness:.84}));
  for(let i=0;i<5;i++){let f=i/5,xx=side*(1.34+.91*f);const geo=new BufferGeometry().setFromPoints([V(xx,.028,-.01-f*.25),V(xx+side*.24,.025,-.18-f*.14),V(xx+side*.05,.03,-.74-f*.06)]);geo.setIndex([0,1,2]);geo.computeVertexNormals();mesh(wing,geo,mat(0x263336,{side:DoubleSide}));}
  wings.push(wing)
 }
 return {group,wings}
}
// Batch static meshes with identical material/attributes into a small number of GPU draw calls.
// Leave lanterns, water, actors and crane as individually animated objects.
function batchStatic(scene,animated){
 scene.updateMatrixWorld(true);const groups=new Map(),skip=new Set(animated);
 scene.traverse(o=>{
  if(!o.isMesh||o.userData.water||Array.isArray(o.material)||o.material.transparent)return;
  for(let p=o;p;p=p.parent)if(skip.has(p))return;
  const keys=Object.keys(o.geometry.attributes).sort(),key=o.material.uuid+':'+keys.map(k=>k+o.geometry.attributes[k].itemSize).join(',');
  if(!groups.has(key))groups.set(key,{material:o.material,keys,objects:[]});groups.get(key).objects.push(o);
 });
 for(const {material,keys,objects} of groups.values()){
  if(objects.length<3)continue;
  const chunks=objects.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);return g;});
  const merged=new BufferGeometry();
  for(const k of keys){const len=chunks.reduce((n,g)=>n+g.attributes[k].array.length,0),array=new Float32Array(len);let off=0;for(const g of chunks){array.set(g.attributes[k].array,off);off+=g.attributes[k].array.length;}merged.setAttribute(k,new Float32BufferAttribute(array,chunks[0].attributes[k].itemSize));}
  merged.computeBoundingSphere();scene.add(new Mesh(merged,material));objects.forEach(o=>o.removeFromParent());chunks.forEach(g=>g.dispose());
 }
}
export function createWorldRenderer({canvas,overlay,cast,locations}){
 let renderer,mode='gpu';
 try{const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!context)throw new Error('WebGL2 unavailable');renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;}
 catch(_){mode='software';renderer=createSoftwareRenderer(overlay);}
 canvas.hidden=mode!=='gpu';
 const scene=new T.Scene();scene.background=new Color(0xf4e7c7);scene.fog=new T.FogExp2(0xdad7b8,.012);
 const camera=new T.PerspectiveCamera(47,1,.1,350);
 scene.add(new T.HemisphereLight(0xfff0d7,0x597c79,2.05));
 const sun=new T.DirectionalLight(0xffe2b1,2.7);sun.position.set(-25,40,16);scene.add(sun);
 const fill=new T.DirectionalLight(0xbeded9,1.00);fill.position.set(13,10,-35);scene.add(fill);
 const glow=glowTex(),shadow=shadowTexture();
 const lanternPaper=canvasTex(128,128,(c,w,h)=>{let a=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let b=(y*w+x)*4,v=y/(h-1),rib=.5+.5*Math.cos(x/w*Math.PI*16),ring=.5+.5*Math.cos(y/h*Math.PI*20),light=Math.sin(v*Math.PI);a.data[b]=232+20*light-18*rib;a.data[b+1]=65+104*light-18*rib-6*ring;a.data[b+2]=35+43*light; a.data[b+3]=255;}c.putImageData(a,0,0)});materials.lantern.map=lanternPaper;materials.lantern.color.setHex(0xffffff);materials.lantern.emissive.setHex(0xe06f25);materials.lantern.emissiveIntensity=.65;materials.lantern.userData.bakedLighting=true;materials.lantern.needsUpdate=true;

 const water=waterMaterial();const sea=mesh(scene,new T.PlaneGeometry(420,420,30,30),water.mat,0,-.85,0);sea.rotation.x=-Math.PI/2;sea.userData.water=true;
 const env=new Group();scene.add(env);
 // Distant curved amphitheater of limestone towers and mid-distance rocky shore.
 for(let i=0;i<28;i++){const a=-Math.PI+.10+i/27*Math.PI*1.98;const R=79+(i%4)*18;const h=22+rnd()*43;mountain(env,Math.cos(a)*R,Math.sin(a)*R,h,12+rnd()*15,i%3===0?0x9fbeb4:0x80afa1)}
 for(let i=0;i<10;i++){let side=i%2===0?-1:1;mountain(env,side*(54+rnd()*20),-32-i*5,25+rnd()*32,10+rnd()*15,i%3===0?0x8db6a6:0x87a9a0)}
 for(let side of [-1,1]){
  const cx=side*27,grass=mat(0xc0c298,{side:DoubleSide});applyNature(grass,'grass');islandMesh(env,cx,grass);
  for(let i=0;i<17;i++){const a=i*2.399963,rad=Math.sqrt((i+.5)/17)*8.1,x=cx+Math.cos(a)*rad,z=-8+Math.sin(a)*rad*1.6;tree(env,x,z,2.0+rnd()*3.4,false,islandHeight(x,z)-.06);}
 }
 const lanterns=[];pavilionDeck(scene,lanterns,glow);
 if(mode==='gpu')batchStatic(scene,lanterns);
 const avatars=cast.map(a=>avatarModel(a,shadow));avatars.forEach(a=>scene.add(a.g));
 characterAssets.then(assets=>{if(!assets)return;avatars.forEach((a,i)=>{const volume=makeCharacterVolume(cast[i],assets);volume.scale.setScalar(.83);for(const child of a.body.children)child.visible=false;a.body.add(volume);a.volume=volume;});});
 const crane=craneModel();scene.add(crane.group);
 const stars=new Group();scene.add(stars);
 const effectGeo=new T.SphereGeometry(.055,6,5),effectMat=new MeshBasicMaterial({color:0xffe1a3,transparent:true,opacity:.9});
 for(let i=0;i<18;i++)mesh(stars,effectGeo,effectMat,0,0,0);
 let width=1,height=1;
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0);
 const pos=V(0,0,0),projection=V(0,0,0);
 function resize(w,h){width=w;height=h;camera.aspect=w/h;camera.updateProjectionMatrix();mode==='gpu'?renderer.setSize(w,h,false):renderer.resize(w,h)}
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();if(mode==='gpu'){renderer.dispose();mode='software';renderer=createSoftwareRenderer(overlay);renderer.resize(width,height);canvas.hidden=true;}});
 function label(x,y,z,text,size=13,color='#fff4d8'){
  projection.set(x,y,z).project(camera);if(projection.z>1||projection.z<-1||Math.abs(projection.x)>1.12||Math.abs(projection.y)>1.12)return;
  const px=(projection.x*.5+.5)*width,py=(-projection.y*.5+.5)*height;
  overlay.font='500 '+size+'px Georgia, serif';overlay.textAlign='center';overlay.textBaseline='middle';overlay.lineJoin='round';overlay.lineWidth=2.7;overlay.strokeStyle='rgba(25,40,33,.88)';overlay.strokeText(text,px,py);overlay.fillStyle=color;overlay.fillText(text,px,py);
 }
 function render({avatars:positions,now,playing,g,camX,camZ,camY=0,view={yaw:0,pitch:.32,distance:11},effect,translate,dt=.033}){
  const angle=view.yaw,dist=view.distance,tilt=view.pitch,offset=Math.cos(tilt)*dist;
  const focusY=camY+1.65;
  camera.position.set(camX+Math.sin(angle)*offset,Math.max(1.0,focusY+Math.sin(tilt)*dist),camZ+Math.cos(angle)*offset);
  camera.lookAt(camX,focusY,camZ);camera.updateMatrixWorld();
  const headingEase=1-Math.exp(-Math.max(0,dt)*9);
  water.normal.offset.set(now*.003,now*.002);water.mat.map.offset.set(now*.0018,now*.002);
  lanterns.forEach((l,i)=>{l.rotation.z=Math.sin(now*.67+i)*.033});
  for(const a of avatars)a.g.visible=false;
  for(const n of positions){let a=avatars[n.i];a.g.visible=true;a.g.position.set(n.x,0,n.z);a.ring.visible=!!n.player;
   const moving=!!n.moving,aim=Number.isFinite(n.heading)?n.heading:a.body.rotation.y;
   let diff=Math.atan2(Math.sin(aim-a.body.rotation.y),Math.cos(aim-a.body.rotation.y));a.body.rotation.y+=diff*headingEase;
   const dancing=n.activity==='dance'||(effect?.until>now&&effect.action==='dance'&&(n.player||effect.npc===n.i));
   const talking=n.activity==='talk',flying=n.player&&g.flight;
   const phase=Number.isFinite(n.phase)?n.phase:now;
   a.body.position.y=(n.y||0)+(flying?Math.sin(now*1.5)*.045:Math.sin(phase*(moving?8:1.8)+n.i)*(moving?.025:.007));
   a.body.rotation.z=dancing?Math.sin(phase*3)*.10:moving?Math.sin(phase*5)*.019:0;a.body.rotation.x=flying?.12: moving?.035:0; if(a.volume){const flutter=1+(flying?.018:.007)*Math.sin(phase*2.7+n.i);a.volume.scale.set(.83*flutter,.83,.83/flutter);}
   a.head.rotation.y=n.activity==='look'?Math.sin(phase*.9)*.26:talking?Math.sin(phase*1.15)*.055:0;
   a.shade.visible=!flying;a.ring.visible=!!n.player&&!flying;
   a.arms.forEach((arm,k)=>{const side=k===0?-1:1;arm.rotation.z=side*(flying?1.04:dancing?.65:talking?.30:.19)+Math.sin(phase*(moving?6.6:2.2)+k*Math.PI+n.i)*(moving?.12: .035);arm.rotation.x=Math.sin(phase*(moving?6.6:2.2)+k*Math.PI+n.i)*(moving?.24:talking?.13:.025)});
   a.hairs.forEach((hair,k)=>{hair.rotation.z=Math.sin(now*1.8+n.i+k)*.08;hair.rotation.x=flying?.24:Math.sin(now*1.1+k)*.07});
   a.px=n.x;a.pz=n.z;
  }
  crane.group.position.set(Math.sin(now*.16)*29,7.9+Math.sin(now*1.7)*.30,-18+Math.cos(now*.12)*7);crane.group.rotation.y=now*.15+Math.PI/2;
  crane.wings.forEach((wing,k)=>wing.rotation.z=Math.sin(now*4.8)*(k===0?-1:1)*.52);
  let active=playing&&effect?.until>now;stars.visible=!!active;
  if(active){let n=positions.find(n=>n.i===effect.npc),t=3-(effect.until-now);if(n){let ax=(g.x+n.x)/2,az=(g.z+n.z)/2;stars.children.forEach((o,i)=>{let angle=i*2.399963+t*.8,r=.18+t*.43;o.position.set(ax+Math.cos(angle)*r,2.8+t*.3+(i%4)*.12,az+Math.sin(angle)*r);o.scale.setScalar(Math.max(.12,1-t/3))})}}
  overlay.clearRect(0,0,width,height);
  renderer.render(scene,camera,now);
  for(const n of positions){if(!n.player&&Math.hypot(n.x-g.x,n.z-g.z)>45)continue;const a=avatars[n.i];label(n.x,3.15+a.body.position.y,n.z,cast[n.i].id+' · '+cast[n.i].name,n.player?16:12,n.player?'#ffe5aa':'#f8f2d5')}
  if(playing)for(const loc of locations)label(loc.x,.3,loc.z,translate(loc.id),12,'#fcdfb4');
  if(active){let n=positions.find(n=>n.i===effect.npc);if(n)label((g.x+n.x)/2,4.0+(g.y||0),(g.z+n.z)/2,translate({meet:'met',gift:'gifted',wedding:'married',dance:'danced'}[effect.action]),17,'#ffe5a1')}
 }
 function pointForScreen(x,y,altitude=0){plane.constant=-altitude;ray.setFromCamera(new Vector2(2*x/width-1,1-2*y/height),camera);return ray.ray.intersectPlane(plane,pos)?{x:pos.x,z:pos.z}:null}
 function setBackdrop(url){if(!url)return;new T.TextureLoader().load(url,t=>{t.colorSpace=T.SRGBColorSpace;scene.background=t},undefined,()=>{})}
 return {resize,render,pointForScreen,setBackdrop,get mode(){return mode},dispose:()=>renderer.dispose()}
}
