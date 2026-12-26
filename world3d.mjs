import * as T from './vendor/three.module.min.js';
import {createSoftwareRenderer} from './software3d.mjs';
import {makeCharacterRig,poseCharacterRig} from './character-rig.mjs';
import {islandHeight} from './core.mjs';
import {cliffPoint,generateCliff,shoreBoundary,shoreHeight,generateShore,generateDeck,generateDeckBand,forestSamples,lakeRippleColor,layoutNameplates} from './environment-geometry.mjs';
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
 atlas.wood.repeat.set(6,4);atlas.rock.repeat.set(1,1);atlas.red.repeat.set(1,3);atlas.roof.repeat.set(5,3);
 for(const m of atlasMaterials)applyAtlas(m,'wood');
 for(const m of cliffMaterials)applyAtlas(m,'rock');
 for(const m of roofMaterials)applyAtlas(m,'roof');
 for(const m of [materials.red,materials.dark])applyAtlas(m,'red');
 applyAtlas(materials.tile,'roof');applyAtlas(materials.rock,'rock');applyAtlas(materials.wood,'wood');
 return atlas;
}).catch(e=>{console.warn('Material atlas unavailable',e.message);return null;});
function applyAtlas(material,name){if(!atlas)return;material.map=atlas[name];material.color.setHex(name==='red'?0xeac6b1: name==='wood'?0xf0d4bc:name==='rock'?(material.userData.rockTint??0xffffff):0xffffff);material.userData.textureColor=true;material.userData.softwareColor=null;material.needsUpdate=true;}
const natureMaterials=new Map();let nature;
const naturePromise=new Promise((resolve,reject)=>{let a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src='art/faithful-nature.webp'}).then(img=>{
 const crop=(col,row)=>{let c=document.createElement('canvas'),size=Math.floor(Math.min(img.width,img.height)/2);c.width=c.height=size;let g=c.getContext('2d');g.drawImage(img,col*size,row*size,size,size,0,0,size,size);let t=new CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=4;return t};
 nature={water:crop(0,0),grass:crop(1,0),leaf:crop(0,1),bark:crop(1,1)};
 nature.water.repeat.set(40,40);nature.grass.repeat.set(4,4);nature.leaf.repeat.set(1.5,1.5);nature.bark.repeat.set(1,2);
 for(const [m,name] of natureMaterials)applyNature(m,name);
 return nature;
}).catch(()=>null);
function applyNature(m,name){natureMaterials.set(m,name);if(!nature)return;m.map=nature[name];m.color.setHex(name==='leaf'?(m.userData.natureTint??0xdbe0cb):name==='bark'?0xc5ac87:name==='water'?0xc9d9e3:name==='grass'?0xb9c69e:0xffffff);m.userData.textureColor=true;m.needsUpdate=true;}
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
function surfaceGeometry(data){
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(data.positions,3));
 if(data.uvs)g.setAttribute('uv',new Float32BufferAttribute(data.uvs,2));
 if(data.colors)g.setAttribute('color',new Float32BufferAttribute(data.colors,3));
 g.setIndex(data.indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// Hipped Chinese roof: connected slope surfaces, layered green tile, red/green underside.
function roof(parent,x,y,z,halfX,halfZ,rise,material=materials.tile){
 const steps=12,across=24,verts=[],colors=[],indices=[],uvs=[];
 const ridge=halfX*.68;
 const height=(t,u)=>y+rise*Math.pow(1-t,1.58)+.23*Math.pow(t,6)+Math.pow(Math.abs(u),5)*Math.pow(t,4)*.67;
 function p(side,t,u){
   const a=ridge+(halfX-ridge)*t,b=t*halfZ;
   return side===0?V(x+u*a,height(t,u),z+b):
          side===1?V(x+a,height(t,u),z-u*b):
          side===2?V(x-u*a,height(t,u),z-b):V(x-a,height(t,u),z+u*b);
 }
 const edgeMat=mat(0x496a62,{roughness:.65});
 for(let side=0;side<4;side++){
   const off=verts.length/3;
   for(let j=0;j<=steps;j++){let t=Math.max(.006,j/steps);for(let i=0;i<=across;i++){let u=-1+2*i/across;let a=p(side,t,u);verts.push(a.x,a.y,a.z);uvs.push(i/across,t);let shade=.78+.15*t+.025*Math.cos(i*.9);colors.push(shade,shade,shade);if(j&&i){let k=off+j*(across+1)+i;indices.push(k,k-across-1,k-1,k-1,k-across-1,k-across-2)}}}
   // Curved ridges, substantial edge timber, dark green eaves; avoid gold-plated whole roof.
   for(const u of [-1,1]){const points=[];for(let j=0;j<=9;j++){let a=p(side,Math.max(.018,j/9),u);a.y+=.045;points.push(a)}tube(parent,edgeMat,points,.115);}
   const edge=[];for(let i=0;i<=20;i++)edge.push(p(side,1,-1+i/10));
   tube(parent,materials.red,edge,.09);
   const narrower=edge.map(a=>a.clone().sub(V(0,.14,0)));
   tube(parent,edgeMat,narrower,.085);
   // Rounded tile cap ends are spaced more densely along the long faces.
   const count=side%2?18:32;
   for(let i=0;i<=count;i++){const a=p(side,1,-1+i*2/count),b=p(side,.95,-1+i*2/count);bar(parent,edgeMat,a,b,.055);}
 }
 const g=surfaceGeometry({positions:verts,uvs,colors,indices});
 const roofMat=mat(0x87a095,{vertexColors:true,side:DoubleSide,roughness:.86});roofMaterials.add(roofMat);applyAtlas(roofMat,'roof');mesh(parent,g,roofMat);
 bar(parent,edgeMat,V(x-ridge-.1,y+rise+.12,z),V(x+ridge+.1,y+rise+.12,z),.16);
 for(const sign of [-1,1]){
  const ends=[V(x+sign*(ridge-.35),y+rise+.08,z),V(x+sign*(ridge+.13),y+rise+.17,z),V(x+sign*(ridge+.32),y+rise+.51,z),V(x+sign*(ridge+.19),y+rise+.84,z)];
  tube(parent,edgeMat,ends,.145);
  tube(parent,materials.gold,ends.map(a=>a.clone().add(V(0,.045,0))),.032);
 }
}

function makeLantern(p,x,y,z,glow){
 const g=new Group();g.position.set(x,y,z);p.add(g);
 sphere(g,materials.lantern,0,0,0,.37,.35,.37);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const points=[];for(let j=0;j<=6;j++){let t=j/6*Math.PI,rr=Math.sin(t)*.37;points.push(V(Math.cos(a)*rr,Math.cos(t)*.35,Math.sin(a)*rr))}tube(g,materials.gold,points,.011)}
 cylinder(g,materials.gold,0,.38,0,.15,.07);cylinder(g,materials.gold,0,-.38,0,.12,.07);
 bar(g,materials.gold,V(0,-.40,0),V(0,-.69,0),.026);
 for(let i=0;i<5;i++){let a=i*1.257;bar(g,materials.gold,V(Math.cos(a)*.045,-.54,Math.sin(a)*.045),V(Math.cos(a)*.05,-.76,Math.sin(a)*.05),.012)}
 let sprite=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending}));sprite.scale.set(1.7,1.7,1);g.add(sprite);return g
}
function rail(p,a,b,lanterns,glow,withLamps=false){
 let d=b.clone().sub(a),L=d.length(),n=Math.ceil(L/2.2);
 for(let i=0;i<=n;i++){let v=a.clone().addScaledVector(d,i/n);box(p,materials.red,v.x,.61,v.z,.18,1.3,.18);box(p,materials.gold,v.x,1.29,v.z,.24,.10,.24);if(withLamps&&i%4===0){cylinder(p,materials.red,v.x,2.25,v.z,.25,3.8);cylinder(p,materials.gold,v.x,.32,v.z,.40,.22);cylinder(p,materials.gold,v.x,4.14,v.z,.32,.20);const lamp=makeLantern(p,v.x,4.62,v.z,glow);lamp.scale.setScalar(1.93);lanterns.push(lamp);}}
 for(let yy of [.40,.99,1.13])bar(p,materials.red,V(a.x,yy,a.z),V(b.x,yy,b.z),yy===1.13?.095:.065);
}
function makeCandelabra(p,x,y,z,glow,scale=1){
 const g=new Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);
 cylinder(g,materials.gold,0,.07,0,.19,.12);cylinder(g,materials.gold,0,.51,0,.049,.85);
 for(const side of [-1,0,1]){
  const xx=side*.19,yy=.93+(side===0?.12:0);
  bar(g,materials.gold,V(0,.76,0),V(xx,yy-.12,0),.035);
  cylinder(g,materials.gold,xx,yy-.08,0,.095,.06);
  cylinder(g,materials.red,xx,yy+.06,0,.046,.30);
  sphere(g,materials.lantern,xx,yy+.27,0,.04,.095,.045);
 }
 const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending}));sprite.position.set(0,1.2,0);sprite.scale.set(1.15,1.15,1);g.add(sprite);
 return g;
}
function makePillarLantern(p,x,z,glow){
 const g=new Group();g.position.set(x,0,z);p.add(g);
 const base=mat(0x794229),ochre=mat(0xb86739),ring=mat(0xd0a05a,{metalness:.18});
 cylinder(g,base,0,.12,0,.48,.25,.43);
 cylinder(g,ochre,0,.35,0,.43,.27,.34);
 cylinder(g,ring,0,.56,0,.345,.09,.31);
 cylinder(g,ochre,0,1.98,0,.265,2.9,.215);
 cylinder(g,base,0,3.43,0,.31,.14,.29);
 cylinder(g,ochre,0,3.60,0,.30,.22,.44);
 cylinder(g,ring,0,3.72,0,.43,.08,.42);
 sphere(g,materials.lantern,0,4.34,0,.66,.63,.66);
 const rib=mat(0x9b472a,{roughness:.79});
 for(let i=0;i<8;i++){const a=i*Math.PI/4,pts=[];for(let j=0;j<=10;j++){let t=j/10*Math.PI,r=Math.sin(t)*.66;pts.push(V(Math.cos(a)*r,4.34+Math.cos(t)*.63,Math.sin(a)*r))}tube(g,rib,pts,.012);}
 cylinder(g,ring,0,4.99,0,.15,.075,.09);
 mesh(g,new ConeGeometry(.085,.18,8),materials.gold,0,5.09,0);
 const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.31,depthWrite:false,blending:T.AdditiveBlending}));sprite.position.set(0,4.34,0);sprite.scale.set(2.35,2.35,1);g.add(sprite);
 return g;
}
function makePagoda(parent,x,z,scale,lanterns,glow){
 const p=new Group();p.position.set(x,0,z);p.scale.set(scale*1.25,scale*1.04,scale*1.07);parent.add(p);
 box(p,materials.stone,0,-.085,0,11.3,.17,7.9);
 box(p,materials.wood,0,.012,0,10.8,.030,7.4);
 // Thin red-edged threshold; preserve existing walking elevations.
 box(p,materials.red,0,.02,3.55,10.8,.055,.10);
 for(let x of [-4.6,4.6])for(let z of [-3.1,3.1]){
   cylinder(p,materials.stone,x,.12,z,.31,.23);
   cylinder(p,materials.red,x,2.60,z,.20,4.85);
   cylinder(p,materials.dark,x,.78,z,.255,.17);cylinder(p,materials.gold,x,.90,z,.247,.07);
   cylinder(p,materials.jade,x,4.62,z,.232,.28);cylinder(p,materials.gold,x,4.78,z,.25,.055);
   cylinder(p,materials.gold,x,4.92,z,.27,.12);
   box(p,materials.gold,x,5.08,z,.75,.19,.55);
   box(p,materials.red,x,5.30,z,.95,.20,.63);
 }
 for(let z of [-3.1,3.1])box(p,materials.red,0,5.02,z,10.0,.38,.35);
 for(let x of [-4.6,4.6])box(p,materials.red,x,5.02,0,.35,.38,6.7);
 for(let i=0;i<3;i++){let z=3.71+i*.27;box(p,materials.wood,0,.021-i*.008,z,4.45+i*.08,.045,.30)}
 box(p,materials.wood,0,3.25,0,10.8,.22,7.0);
 for(let x of [-4.6,0,4.6]){box(p,materials.jade,x,3.18,0,.6,.35,7.4);if(x!==0)for(let z of [-3.1,3.1])cylinder(p,materials.red,x,4.25,z,.15,2.1)}
 for(let z of [-3.3,3.3]){box(p,materials.jade,0,3.25,z,10.5,.4,.32);for(let x=-4.6;x<=4.6;x+=1.2){box(p,materials.red,x,3.85,z,.13,1.1,.13);box(p,materials.gold,x,4.38,z,.18,.09,.18)}box(p,materials.red,0,4.23,z,10.6,.18,.18);box(p,materials.red,0,3.72,z,10.6,.10,.10)}
 for(let side of [-1,1]){for(let k=0;k<12;k++){let yy=.15+k*.263,zz=8.15-k*.42;box(p,materials.wood,side*5.2,yy,zz,1.85,.17,.48);box(p,materials.dark,side*5.2-.84,yy-.07,zz,.12,.25,.5);box(p,materials.dark,side*5.2+.84,yy-.07,zz,.12,.25,.5)}
  // Visible continuous external stair stringers under the same collision-aligned treads.
  for(let off of [-.84,.84]){
   const xx=side*5.2+off;
   const a=V(xx,.035,8.35),b=V(xx,2.95,3.43),d=b.clone().sub(a);
   const beam=box(p,materials.red,0,0,0,.20,.27,d.length());
   beam.position.copy(a).add(b).multiplyScalar(.5);beam.quaternion.setFromUnitVectors(V(0,0,1),d.normalize());
  }
  for(let off of [-.84,.84]){let xx=side*5.2+off;bar(p,materials.red,V(xx,.98,8.15),V(xx,4.32,3.48),.09);for(let k=0;k<=11;k+=2){let yy=.15+k*.263,zz=8.15-k*.42;box(p,materials.red,xx,yy+.48,zz,.12,.98,.12)}}}
 const moon=mesh(p,new T.TorusGeometry(1.53,.145,10,64),materials.jade,0,1.65,-3.11);
 const moonGold=mesh(p,new T.TorusGeometry(1.45,.046,8,50),materials.gold,0,1.65,-2.97);
 // Gold ring against dark jade frame, like the source's moon opening.
 for(let sign of [-1,1]){
  sphere(p,materials.gold,sign*1.65,2.91,-2.95,.10);
  const pts=[];for(let k=0;k<9;k++){const a=k/8*Math.PI*1.5,rr=.15+.12*k/8;pts.push(V(sign*(1.73+Math.cos(a)*rr),2.79+Math.sin(a)*rr,-2.96));}tube(p,materials.gold,pts,.025);
 }
 for(let side of [-1,1])for(let x=1.75;x<4.5;x+=.42){bar(p,materials.red,V(side*x,.5,-3.12),V(side*x,3.1,-3.12),.045);bar(p,materials.red,V(side*x,.5,-3.13),V(side*Math.min(4.5,x+.42),1.2,-3.13),.04);}
 // Broad deep overhang and alternating brackets: exposed red timber painted teal and gold.
 box(p,materials.red,0,5.36,0,12.4,.22,8.55);
 box(p,materials.jade,0,5.23,0,11.8,.13,8.27);
 for(let x=-6.10;x<=6.1;x+=.39){for(let z of [-3.88,3.88]){
  box(p,materials.red,x,5.44,z,.18,.18,1.05);
  box(p,materials.dark,x,5.34,z,.15,.13,.61);
 }}
 roof(p,0,5.38,0,6.7,4.55,2.05);
 for(let x of [-3.4,0,3.4]){
  bar(p,materials.dark,V(x,5.10,3.35),V(x,4.40,3.35),.022);
  lanterns.push(makeLantern(p,x,4.00,3.35,glow));
 }
 // Green and red architectural bracket band, small brass studs and decorative lattice.
 for(const zz of [-3.35,3.35]){
  box(p,materials.jade,0,4.87,zz,10.7,.25,.35);
  box(p,materials.red,0,5.02,zz,10.7,.15,.4);
  for(let x=-4.9;x<=4.9;x+=.52){
   box(p,materials.red,x,5.15,zz,.29,.26,.76);
   box(p,materials.jade,x,4.99,zz,.33,.13,.63);
   box(p,materials.gold,x,5.08,zz+(zz>0?.24:-.24),.095,.095,.12);
   box(p,materials.dark,x,4.80,zz,.22,.11,.44);
  }
 }
 for(let sign of [-1,1]){for(let k=0;k<6;k++){let x=sign*(1.68+k*.43);box(p,materials.red,x,.65,-3.11,.40,.65,.14);box(p,materials.jade,x,.78,-3.00,.30,.40,.045);
  for(let j=0;j<4;j++){let y=1.03+j*.53;bar(p,materials.red,V(x-.20,y,-3.10),V(x+.20,y+.53,-3.10),.026);bar(p,materials.red,V(x+.20,y,-3.10),V(x-.20,y+.53,-3.10),.026);}
 }}
 for(let side of [-1,1]){
  // Horizontal benches under the stairway, teal seats with red/gilded trim.
  box(p,materials.red,side*4.25,.58,1.8,.68,.12,3.05);
  box(p,materials.jade,side*4.25,.69,1.8,.74,.15,3.16);
  for(let z of [.58,3.02]){box(p,materials.dark,side*4.25,.25,z,.58,.47,.37);box(p,materials.gold,side*4.25,.13,z,.68,.09,.44);}
 }
 // Repeated diamond/fretwork panels above lower red-green casework.
 for(let side of [-1,1])for(let q=0;q<5;q++){
  const xx=side*(1.80+q*.53),zz=-3.10;
  box(p,materials.red,xx,.58,zz,.49,.59,.13);box(p,materials.jade,xx,.58,zz+.08,.34,.40,.025);
  for(let yy of [1.02,1.70,2.38]){
   const pp=[V(xx-.245,yy,zz+.035),V(xx,yy+.31,zz+.035),V(xx+.245,yy,zz+.035),V(xx,yy-.31,zz+.035),V(xx-.245,yy,zz+.035)];
   for(let k=0;k<4;k++)bar(p,materials.red,pp[k],pp[k+1],.026);
  }
  bar(p,materials.red,V(xx-.265,.87,zz),V(xx-.265,3.1,zz),.032);
 }
 for(let xx of [-3.4,3.4]){makeCandelabra(p,xx,.045,-2.77,glow,.76);makeCandelabra(p,xx,3.37,2.90,glow,.82);}
 // Architectural screens, without obstructing the open front.
 for(let x of [-4.45,4.45])for(let z of [-2.5,-1.7,-.9]){box(p,materials.dark,x,2.65,z,.10,2.5,.1);box(p,materials.gold,x,3.55,z,.13,.05,.80)}
}
function ground(o,order){o.userData.groundOrder=order;return o}
function pavilionDeck(parent,lanterns,glow){
 const tx=woodTexture();tx.repeat.set(5,3);const decking=mat(0xfbe0b3,{map:tx,roughness:.92});const side=mat(0x825239);
 decking.userData.softwareColor=[180,112,78];atlasMaterials.add(decking);applyAtlas(decking,'wood');
 const terracotta=mat(0xa5664d,{roughness:.93}),lower=mat(0x845341,{roughness:.9}),middle=mat(0xa77158,{roughness:.88}),bandMat=mat(0xe4ab51,{roughness:.62,metalness:.12});
 // Rounded stone terrace rising out of the water in three tiers, with rectangular timber stage atop.
 ground(mesh(parent,surfaceGeometry(generateDeck({rx:19.2,rz:14.8,yTop:-.57,yBottom:-1.22,exponent:4.7})),lower),0);
 ground(mesh(parent,surfaceGeometry(generateDeck({rx:18.75,rz:14.40,yTop:-.32,yBottom:-.67,exponent:4.7})),middle),1);
 ground(mesh(parent,surfaceGeometry(generateDeck({rx:18.3,rz:14.0,yTop:-.09,yBottom:-.41,exponent:4.7})),terracotta),1);
 // The three concentric yellow/gold bands lie on the stone rim, below the wood floor.
 for(let i=0;i<3;i++)ground(mesh(parent,surfaceGeometry(generateDeckBand({rx:17.92-i*.18,rz:13.63-i*.18,width:.075,y:-.082+i*.001,exponent:4.7})),bandMat),1);
 // Deck extends slightly beyond the walkable rectangle so a character's foot remains on wood.
 ground(box(parent,side,0,-.17,.72,31.0,.22,23.1),1);
 ground(box(parent,decking,0,-.035,.74,31.0,.115,23.1),2);
 // Deep red beveled visual edge.
 for(let z of [-10.80,12.27]){box(parent,materials.red,0,.008,z,31.08,.085,.11);box(parent,materials.gold,0,.057,z,31.08,.022,.035);}
 for(let x of [-15.5,15.5]){box(parent,materials.red,x,.008,.74,.11,.085,23.1);}
 ground(box(parent,side,0,-.46,16.3,10.4,.60,8.8),0);ground(box(parent,decking,0,-.06,16.3,10.2,.16,8.8),2);
 for(let j=-13;j<=13;j+=6.5){for(let z of [-9.7,10.5]){cylinder(parent,materials.dark,j,-1.15,z,.26,1.9);cylinder(parent,materials.gold,j,-.7,z,.37,.11)}} 
 for(let i=-15;i<16;i+=2.0){box(parent,materials.dark,i,-.39,12.25,.25,.45,.30)}
 // Rear and side balconies of the stage retain their railings; the foreground terrace is
 // open to lake views, with discrete pilasters and gold lines instead of a tall fence.
 const a=V(-15.3,0,-10.65),b=V(15.3,0,-10.65);
 rail(parent,a,b,lanterns,glow);
 for(let sign of [-1,1]){
  rail(parent,V(sign*15.3,0,-10.65),V(sign*15.3,0,-3.25),lanterns,glow);
  rail(parent,V(sign*15.3,0,7.6),V(sign*15.3,0,12.18),lanterns,glow);
 }
 rail(parent,V(-4.9,0,12.4),V(-4.9,0,20.5),lanterns,glow);
 rail(parent,V(4.9,0,12.4),V(4.9,0,20.5),lanterns,glow);
 rail(parent,V(-4.9,0,20.5),V(4.9,0,20.5),lanterns,glow);
 const pillarPositions=[[-16.65,-7.3],[16.65,-7.3],[-16.95,4.7],[16.95,4.7],[-12.2,12.85],[12.2,12.85],[-4.7,18.55],[4.7,18.55]];
 for(const [x,z] of pillarPositions)makePillarLantern(parent,x,z,glow);
 makePagoda(parent,0,-5.7,.90,lanterns,glow);
 // Stone garden and ornamental teal benches clear of the main playable stage.
 for(let x of [-12.5,12.5]){box(parent,materials.red,x,.38,6.4,.77,.13,2.7);box(parent,materials.jade,x,.45,6.4,.85,.18,2.7);for(let z of [5.36,7.44]){box(parent,materials.dark,x,.22,z,.52,.45,.28);box(parent,materials.gold,x,.08,z,.60,.09,.39);}}
 return pillarPositions;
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
const mountainMats=[];
function mountainMaterial(kind){
 if(!mountainMats[kind]){
  const m=mat(0xacc5ba,{vertexColors:true,roughness:1,flatShading:false,side:DoubleSide});m.userData.rockTint=[0x87bbaa,0xc3c8a9,0x92b5cd][kind%3];cliffMaterials.add(m);applyAtlas(m,'rock');mountainMats[kind]=m;
 }
 return mountainMats[kind];
}
function mountain(parent,x,z,h,r,kind=0,seed=1,trees=false){
 const params={x,z,height:h,radius:r,kind,seed};
 const g=surfaceGeometry(generateCliff(params,{sides:34,levels:20})),m=mountainMaterial(kind);
 const o=mesh(parent,g,m);
 o.userData.softwareGeometry=surfaceGeometry(generateCliff(params,{sides:19,levels:12}));
 if(trees){
  for(let k=0;k<2;k++){
   const a=(seed*.93+k*3.1)%(Math.PI*2),t=k===0?.92:.65;
   const [px,py,pz]=cliffPoint(params,a,t);
   // Aerial pines on actual cliff shoulders, never arbitrary floating shapes.
   distantTree(parent,px,pz,2.7+rnd()*2.2,py-.70,k%2===0);
  }
 }
}
function distantTree(p,x,z,H,base=0,pine=false){
 const bend=(rnd()-.5)*H*.26;
 const trunkA=V(x,base,z),trunkB=V(x+bend,base+H*.66,z+H*.025);
 bar(p,materials.stem,trunkA,trunkB,H*.036);
 let branches=pine?3:2;
 for(let i=0;i<branches;i++){
  const a=i*2.399+rnd()*.8,t=pine?.56+i*.13:.65+i*.11;
  const branch=V(x+bend*t,base+H*t,z),end=V(x+bend+Math.cos(a)*H*.22,base+H*(t+.14),z+Math.sin(a)*H*.22);
  bar(p,materials.stem,branch,end,H*.017);
  mesh(p,lowGeo,i%2?materials.leaf:materials.leaf2,end.x,end.y,end.z,H*.24,H*(pine?.085:.19),H*.21);
 }
 mesh(p,lowGeo,materials.leaf2,x+bend,base+H*.91,z,H*.17,H*(pine?.08:.14),H*.16);
}
function makeDistantShelter(p,a,glow){
 const R=shoreBoundary(a)+3.6,x=Math.cos(a)*R,z=Math.sin(a)*R,y=shoreHeight(a,R);
 const g=new Group();g.position.set(x,y,z);g.rotation.y=-a-Math.PI/2;p.add(g);
 box(g,materials.wood,0,.16,0,4.6,.33,3.2);
 for(let xx of [-1.8,1.8])for(let zz of [-1.2,1.2]){cylinder(g,materials.red,xx,1.35,zz,.10,2.5);}
 box(g,materials.red,0,2.50,0,4.20,.20,3.15);roof(g,0,2.58,0,2.6,1.98,.93);
 // Narrow boardwalk towards the water, a small landmark visible across the lake.
 box(g,materials.wood,0,-.03,4.4,1.3,.14,6.5);
}
function createLandscape(env,glow){
 const grass=mat(0xd9d0ab,{side:DoubleSide,vertexColors:true,roughness:1});applyNature(grass,'grass');
 // A single continuous rolling, textured shoreline surrounds the lake. It lies beyond
 // the documented gameplay bounds, so it cannot produce invisible landing obstacles.
 const shore=mesh(env,surfaceGeometry(generateShore({sides:120,levels:16})),grass);
 shore.userData.softwareGeometry=surfaceGeometry(generateShore({sides:80,levels:10}));
 // Asymmetrical nearer steep jade pillars; broad fluted peaks have rounded shoulders.
 for(let i=0;i<22;i++){
  const a=i/22*Math.PI*2+.09+(rnd()-.5)*.11,R=11.8+rnd()*12;
  const d=(65+R*1.68+18)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))+rnd()*12;
  const height=27+rnd()*34+(i%7===0?13:0),kind=i%3,seed=71+i*13;
  mountain(env,Math.cos(a)*d,Math.sin(a)*d,height,R,kind,seed,i%2===0);
 }
 // Deliberately offset the distant ridgeline for the layered, misty silhouettes of the references.
 for(let i=0;i<18;i++){
  const a=(i+.52)/18*Math.PI*2,R=16+rnd()*18;
  const d=(65+R*1.6+45)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
  mountain(env,Math.cos(a)*d,Math.sin(a)*d,26+rnd()*35,R,(i+2)%3,333+i*7,false);
 }
 // Wooded foothills scattered along real rolling surface, not floating over the water.
 for(let i=0;i<64;i++){
  const a=i/64*Math.PI*2+.025*Math.sin(i*2.7),d=shoreBoundary(a)+2.4+rnd()*18;
  const x=Math.cos(a)*d,z=Math.sin(a)*d,H=2.2+rnd()*4.1;
  distantTree(env,x,z,H,shoreHeight(a,d)-.025,i%3!==0);
 }
 // Woodland masses on the water's far bank: clustered irregular crowns, not golf-course emptiness.
 const forestMats=[0x739275,0x95ac72,0x8caa86,0x587f74].map(c=>{const m=mat(c,{roughness:1});m.userData.natureTint=c;applyNature(m,'leaf');return m});
 for(const t of forestSamples()){
  const m=forestMats[t.tone],h=t.h;
  const bend=Math.sin(t.x*2+t.z)*h*.13;
  bar(env,materials.stem,V(t.x,t.y,t.z),V(t.x+bend,t.y+h*.78,t.z+h*.09),h*.037);
  // Overlapping irregular, flattened foliage masses, with a split open trunk.
  for(let j=0;j<4;j++){
   const a=t.x*.3+t.z*.6+j*2.39,rr=h*(.12+j*.027);
   const cx=t.x+bend+Math.cos(a)*rr,cz=t.z+Math.sin(a)*rr,cy=t.y+h*(.68+j*.082);
   if(j<2)bar(env,materials.stem,V(t.x+bend*.55,t.y+h*.51,t.z),V(cx,cy,cz),h*.015);
   mesh(env,lowGeo,j%2?m:forestMats[(t.tone+1)%4],cx,cy,cz,h*(.27+j*.01),h*(.15+j*.017),h*(.24+j*.012));
  }
 }
 makeDistantShelter(env,Math.PI*.57,glow);
 for(let side of [-1,1]){
  const cx=side*27,islandMat=mat(0xc0c298,{side:DoubleSide,roughness:1});applyNature(islandMat,'grass');islandMesh(env,cx,islandMat);
  for(let i=0;i<13;i++){
   const a=i*2.399963,rad=Math.sqrt((i+.5)/13)*8.1,x=cx+Math.cos(a)*rad,z=-8+Math.sin(a)*rad*1.6;
   if(i%4===0)tree(env,x,z,2.8+rnd()*2.2,false,islandHeight(x,z)-.06);
   else distantTree(env,x,z,2.2+rnd()*2.7,islandHeight(x,z)-.06,i%2===0);
  }
  // Small shore stones accent the natural waterline while preserving island geometry.
  for(let i=0;i<12;i++){
   const a=i/12*Math.PI*2,rr=.94+rnd()*.045,x=cx+Math.cos(a)*10.8*rr,z=-8+Math.sin(a)*17.7*rr;
   mesh(env,lowGeo,materials.rock,x,islandHeight(x,z)-.1,z,.7+rnd()*.4,.26+rnd()*.31,.48+rnd()*.42);
  }
 }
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
  const i=(y*w+x)*4,rgb=lakeRippleColor(x/w,y/h);
  a.data[i]=rgb[0];a.data[i+1]=rgb[1];a.data[i+2]=rgb[2];a.data[i+3]=255;
 }c.putImageData(a,0,0)});diffuse.repeat.set(23,31);
 const m=mat(0xffffff,{map:diffuse,roughness:.27,metalness:.10,normalMap:normal,normalScale:new Vector2(.27,.27)});
 m.userData.bakedLighting=true;
 return {mat:m,normal,diffuse};
}
// Decorative wedding craft inspired by the documented small gold/red lake platforms.
function weddingBoats(scene,glow){
 const p=new Group();p.position.set(-5,-.60,-27.5);scene.add(p);
 const hull=mat(0xbb8642),rim=mat(0x9a4935),cloth=mat(0xb84538,{side:DoubleSide,roughness:.84});
 for(const cx of [-3.55,3.55]){
  mesh(p,new CylinderGeometry(1,.83,1,32),hull,cx,-.06,0,3.20,.55,1.44);
  mesh(p,new CylinderGeometry(1,1,1,32),rim,cx,.27,0,3.26,.11,1.48);
  box(p,materials.wood,cx,.34,0,4.35,.10,2.07);
  for(const off of [-1.85,1.85]){bar(p,materials.dark,V(cx+off,.34,0),V(cx+off,3.6,0),.075);makeLantern(p,cx+off,2.30,.025,glow).scale.setScalar(.45);}
  const vertices=[],indices=[],uvs=[];
  // Suspended red cloth garland, sagging gracefully between poles.
  for(let i=0;i<=18;i++){const t=i/18,x=cx-1.85+t*3.7,y=3.56-Math.sin(Math.PI*t)*.44;
   vertices.push(x,y,0,x,y-.19-.10*Math.sin(t*Math.PI),.055);uvs.push(t,1,t,0);if(i){const q=i*2;indices.push(q-2,q,q-1,q,q+1,q-1);}}
  mesh(p,surfaceGeometry({positions:vertices,uvs,indices}),cloth);
  for(let off of [-1.38,1.38]){
   mesh(p,new LatheGeometry([new Vector2(.1,0),new Vector2(.24,.09),new Vector2(.28,.34),new Vector2(.22,.51),new Vector2(.15,.55)],12),materials.red,cx+off,.39,.62);
   cylinder(p,materials.dark,cx+off,.97,.62,.18,.06);
  }
 }
 box(p,materials.wood,0,.35,0,2.85,.13,.91);
 for(let side of [-1,1])for(let x of [-1.25,1.25])box(p,materials.red,x,.67,side*.4,.10,.64,.10);
 return p;
}
function reflectionSurface(scene,pillars){
 // At water level these low-alpha tapered streaks mimic the warm lanterns' mirrored color.
 // Unlike a camera-facing sprite, their footprints stay fixed in world coordinates.
 const tx=canvasTex(64,160,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'rgba(255,136,68,0)');grad.addColorStop(.15,'rgba(255,130,50,.20)');grad.addColorStop(.5,'rgba(255,173,66,.56)');grad.addColorStop(.85,'rgba(235,111,52,.16)');grad.addColorStop(1,'rgba(235,111,52,0)');
  c.fillStyle=grad;c.beginPath();c.ellipse(w/2,h/2,w*.46,h*.48,0,0,Math.PI*2);c.fill();
  for(let y=5;y<h;y+=6){
   const width=w*(.12+.55*Math.sin(y/h*Math.PI))*(.62+rnd()*.37),x=w/2+(rnd()-.5)*w*.22;
   c.fillStyle='rgba(255,212,135,'+(.10+rnd()*.25)+')';c.fillRect(x-width/2,y,width,1+rnd()*2);
  }
 });
 tx.wrapS=tx.wrapT=T.ClampToEdgeWrapping;
 const material=new MeshBasicMaterial({map:tx,color:0xffe6c6,transparent:true,opacity:.61,depthWrite:false,side:DoubleSide});
 for(const [x,z] of pillars){
  // Rim reflections must start outward from the stone ledge; the deck depth masks overlap.
  let dir=V(x,0,z-.5).normalize();
  const g=new Group();g.position.set(x+dir.x*3.0,-.844,z+dir.z*3.0);g.rotation.y=Math.atan2(dir.x,dir.z);scene.add(g);
  const o=mesh(g,new T.PlaneGeometry(2.3,9.3),material);o.rotation.x=-Math.PI/2;o.userData.water=true;
 }
 return material;
}
function avatarModel(a,shadow){
 const g=new Group(),rig=makeCharacterRig(a);g.add(rig.body);
 const shade=new Mesh(new T.PlaneGeometry(1.6,1.6),new MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,opacity:.84}));shade.rotation.x=-Math.PI/2;shade.position.y=.02;g.add(shade);
 const ring=mesh(g,new T.TorusGeometry(.55,.018,6,36),new MeshBasicMaterial({color:0xffe6a1,transparent:true,opacity:.65}),0,.04,0);ring.rotation.x=-Math.PI/2;ring.visible=false;
 return {g,...rig,ring,shade,px:null,pz:null};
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
export function createWorldRenderer({canvas,overlay,cast,locations,detail=false}){
 let renderer,mode='gpu';
 try{const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!context)throw new Error('WebGL2 unavailable');renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;}
 catch(_){mode='software';renderer=createSoftwareRenderer(overlay,detail?{maxWidth:980,maxHeight:580}:undefined);}
 canvas.hidden=mode!=='gpu';
 const scene=new T.Scene();scene.background=new Color(0xf4e7c7);scene.fog=new T.FogExp2(0xe7d9bb,.0070);
 const camera=new T.PerspectiveCamera(47,1,.1,350);
 scene.add(new T.HemisphereLight(0xffebd0,0x647f7b,1.80));
 const sun=new T.DirectionalLight(0xffdfac,2.25);sun.position.set(-25,40,16);scene.add(sun);
 const fill=new T.DirectionalLight(0xb6d4da,.76);fill.position.set(13,10,-35);scene.add(fill);
 const glow=glowTex(),shadow=shadowTexture();
 const lanternPaper=canvasTex(128,128,(c,w,h)=>{let a=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let b=(y*w+x)*4,v=y/(h-1),rib=.5+.5*Math.cos(x/w*Math.PI*16),ring=.5+.5*Math.cos(y/h*Math.PI*20),light=Math.sin(v*Math.PI);a.data[b]=218+35*light-25*rib;a.data[b+1]=29+74*light-17*rib-4*ring;a.data[b+2]=24+22*light; a.data[b+3]=255;}c.putImageData(a,0,0)});materials.lantern.map=lanternPaper;materials.lantern.color.setHex(0xffffff);materials.lantern.emissive.setHex(0xb03718);materials.lantern.emissiveIntensity=.42;materials.lantern.userData.bakedLighting=true;materials.lantern.needsUpdate=true;

 const water=waterMaterial();const sea=mesh(scene,new T.PlaneGeometry(420,420,30,30),water.mat,0,-.85,0);sea.rotation.x=-Math.PI/2;sea.userData.water=true;
 const env=new Group();scene.add(env);createLandscape(env,glow);
 const lanterns=[],pillars=pavilionDeck(scene,lanterns,glow);weddingBoats(scene,glow);
 const reflectedLanterns=reflectionSurface(scene,pillars);
 if(mode==='gpu')batchStatic(scene,lanterns);
 const avatars=cast.map(a=>avatarModel(a,shadow));avatars.forEach(a=>scene.add(a.g));
 const crane=craneModel();scene.add(crane.group);
 const stars=new Group();scene.add(stars);
 const effectGeo=new T.SphereGeometry(.055,6,5),effectMat=new MeshBasicMaterial({color:0xffe1a3,transparent:true,opacity:.9});
 for(let i=0;i<18;i++)mesh(stars,effectGeo,effectMat,0,0,0);
 let width=1,height=1;
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0);
 const pos=V(0,0,0),projection=V(0,0,0);
 function resize(w,h){width=w;height=h;camera.aspect=w/h;camera.updateProjectionMatrix();mode==='gpu'?renderer.setSize(w,h,false):renderer.resize(w,h)}
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();if(mode==='gpu'){renderer.dispose();mode='software';renderer=createSoftwareRenderer(overlay,detail?{maxWidth:980,maxHeight:580}:undefined);renderer.resize(width,height);canvas.hidden=true;}});
 function projectLabel(x,y,z,text,size=13,color='#fff4d8'){
  projection.set(x,y,z).project(camera);if(projection.z>1||projection.z<-1||Math.abs(projection.x)>1.02||Math.abs(projection.y)>1.02)return null;
  const px=(projection.x*.5+.5)*width,py=(-projection.y*.5+.5)*height;
  overlay.font='500 '+size+'px Georgia, serif';
  return {x:px,y:py,text,size,color,w:overlay.measureText(text).width+8,h:size+6};
 }
 function drawLabel({x,y,text,size,color,anchorX=x,anchorY=y}){
  if(Math.hypot(x-anchorX,y-anchorY)>8){
   overlay.beginPath();overlay.moveTo(anchorX,anchorY);overlay.lineTo(x,y+size*.35);overlay.lineWidth=1;overlay.strokeStyle='rgba(255,235,194,.50)';overlay.stroke();
  }
  overlay.font='500 '+size+'px Georgia, serif';overlay.textAlign='center';overlay.textBaseline='middle';overlay.lineJoin='round';overlay.lineWidth=2.7;overlay.strokeStyle='rgba(25,40,33,.88)';overlay.strokeText(text,x,y);overlay.fillStyle=color;overlay.fillText(text,x,y);
 }
 function label(...args){const p=projectLabel(...args);if(p)drawLabel(p);}

 function render({avatars:positions,now,playing,g,camX,camZ,camY=0,view={yaw:0,pitch:.32,distance:11},effect,translate,dt=.033,storyMode=false,cameraShot,cameraPosition,cameraTarget}){
  const angle=view.yaw,dist=view.distance,tilt=view.pitch,offset=Math.cos(tilt)*dist;
  const focusY=camY+1.65;
  camera.position.set(camX+Math.sin(angle)*offset,Math.max(1.0,focusY+Math.sin(tilt)*dist),camZ+Math.cos(angle)*offset);
  if(cameraPosition&&cameraTarget){camera.position.set(cameraPosition.x,cameraPosition.y,cameraPosition.z);camera.lookAt(cameraTarget.x,cameraTarget.y,cameraTarget.z);}else if(cameraShot?.position&&cameraShot?.target){camera.position.fromArray(cameraShot.position);camera.lookAt(...cameraShot.target);}else camera.lookAt(camX,focusY,camZ);camera.updateMatrixWorld();
  const headingEase=1-Math.exp(-Math.max(0,dt)*9);
  water.normal.offset.set(now*.003,now*.002);water.mat.map.offset.set(now*.0018,now*.002);
  reflectedLanterns.opacity=.57+Math.sin(now*.88)*.044;
  lanterns.forEach((l,i)=>{l.rotation.z=Math.sin(now*.67+i)*.033});
  for(const a of avatars)a.g.visible=false;
  for(const n of positions){let a=avatars[n.i];a.g.visible=true;a.g.position.set(n.x,0,n.z);a.ring.visible=!!n.player;
   const moving=!!n.moving,aim=Number.isFinite(n.heading)?n.heading:a.body.rotation.y;
   let diff=Math.atan2(Math.sin(aim-a.body.rotation.y),Math.cos(aim-a.body.rotation.y));a.body.rotation.y+=diff*headingEase;
   const dancing=n.activity==='dance'||(effect?.until>now&&effect.action==='dance'&&(n.player||effect.npc===n.i));
   const talking=n.activity==='talk'||!!n.speaking,flying=(n.player&&g.flight)||!!n.flying;
   const phase=Number.isFinite(n.phase)?n.phase:now;
   a.body.position.y=(n.y||0)+(flying?Math.sin(now*1.5)*.045:Math.sin(phase*(moving?8:1.8)+n.i)*(moving?.025:.007));
   poseCharacterRig(a,{phase,now,moving,flying,dancing,talking,vowing:n.activity==='vow',speaker:!!n.speaking,speechAmount:n.speechAmount||0,looking:n.activity==='look',age:g.year,i:n.i});
   a.shade.visible=!flying;a.ring.visible=!!n.player&&!flying;
   a.px=n.x;a.pz=n.z;
  }
  crane.group.position.set(Math.sin(now*.16)*29,7.9+Math.sin(now*1.7)*.30,-18+Math.cos(now*.12)*7);crane.group.rotation.y=now*.15+Math.PI/2;
  crane.wings.forEach((wing,k)=>wing.rotation.z=Math.sin(now*4.8)*(k===0?-1:1)*.52);
  let active=playing&&effect?.until>now;stars.visible=!!active;
  if(active){let n=positions.find(n=>n.i===effect.npc),t=3-(effect.until-now);if(n){let ax=(g.x+n.x)/2,az=(g.z+n.z)/2;stars.children.forEach((o,i)=>{let angle=i*2.399963+t*.8,r=.18+t*.43;o.position.set(ax+Math.cos(angle)*r,2.8+t*.3+(i%4)*.12,az+Math.sin(angle)*r);o.scale.setScalar(Math.max(.12,1-t/3))})}}
  overlay.clearRect(0,0,width,height);
  renderer.render(scene,camera,now);
  const nameplates=[];
  for(const n of positions){if(!n.player&&Math.hypot(n.x-g.x,n.z-g.z)>45)continue;const a=avatars[n.i];const p=projectLabel(n.x,(storyMode?2.83:2.96)+a.body.position.y,n.z,cast[n.i].guest?'Jakub (guest)':cast[n.i].id+' · '+cast[n.i].name,n.player?16:n.speaking?14:12,n.player||n.speaking?'#ffe5aa':'#f8f2d5');if(p)nameplates.push({...p,id:n.i,priority:n.player||n.speaking?2:0});}
  const arranged=layoutNameplates(nameplates,width,height);
  for(const p of arranged.slice().reverse())drawLabel(p);
  if(playing&&!storyMode)for(const loc of locations)label(loc.x,.3,loc.z,translate(loc.id),12,'#fcdfb4');
  if(active){let n=positions.find(n=>n.i===effect.npc);if(n)label((g.x+n.x)/2,4.0+(g.y||0),(g.z+n.z)/2,translate({meet:'met',gift:'gifted',wedding:'married',dance:'danced'}[effect.action]),17,'#ffe5a1')}
 }
 function pointForScreen(x,y,altitude=0){plane.constant=-altitude;ray.setFromCamera(new Vector2(2*x/width-1,1-2*y/height),camera);return ray.ray.intersectPlane(plane,pos)?{x:pos.x,z:pos.z}:null}
 function setBackdrop(url){if(!url)return;new T.TextureLoader().load(url,t=>{t.colorSpace=T.SRGBColorSpace;scene.background=t},undefined,()=>{})}
 return {resize,render,pointForScreen,setBackdrop,get mode(){return mode},dispose:()=>renderer.dispose()}
}
