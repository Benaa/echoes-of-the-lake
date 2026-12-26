// Original articulated reconstruction from the character design atlas. All
// garments, hair, limbs and facial geometry are original 3D surfaces, not
// billboard sprites or a wrapped whole-body portrait. Identity interpretation
// is documented separately; the article does not identify every costume.
import * as T from './vendor/three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), TAU=Math.PI*2;
const P=(skirt,outer,trim,sash,hair,skin,style,ornament,age=0)=>({skirt,outer,trim,sash,hair,skin,style,ornament,age});
export const designs=Object.freeze({
 Lead:P(0x8795a5,0xaab7c1,0xd5c29b,0x897a59,0xd6d0cc,0xf0cbb0,'silver-swirl','moon',2),
 Averroes:P(0x702d42,0xd1beb6,0xc3a475,0x8c293a,0x201c24,0xecc6b3,'long-black','branches'),
 Beauvoir:P(0x8b8b59,0xa6a27a,0xd6c493,0x4a6551,0x342820,0xeac4a9,'high-bun','flowers'),
 Bohr:P(0x8c7183,0x9e905f,0xe2c46f,0x4f7754,0x27232a,0xf0c9b0,'long-black','gold'),
 Copernicus:P(0x85383a,0xb47740,0xd5aa60,0x843d39,0x57392c,0xe6b59b,'high-bun','gold'),
 Darwin:P(0x9b4a47,0xae6053,0xdab46c,0xc69b51,0xc1b8b4,0xecc6ae,'silver-curls','gold',1),
 Faraday:P(0xa34b41,0xc58b77,0xe2cbb0,0x54715d,0x302529,0xeac3a8,'long-black','flowers'),
 Fermat:P(0xa1393c,0xa9383c,0xe0b14b,0xb79a48,0x823329,0xf0c7ae,'red-long','gold'),
 Hilbert:P(0x375c63,0x75849d,0xc0c0b7,0x7d8c91,0x3d2927,0xe7bfa7,'long-black','none'),
 Hooke:P(0x9693af,0xb9b5c5,0xdac6be,0x88748d,0xc4bdc8,0xf0cbb8,'silver-swirl','flowers',1),
 Hume:P(0x785568,0xb49848,0xe2c36d,0x945358,0xbdb9ad,0xb88366,'silver-braid','blossoms',1),
 Laplace:P(0x815260,0xb78391,0xd6b9b4,0xc3a690,0x4c302d,0xeec3ae,'high-bun','flowers'),
 Linnaeus:P(0x72784d,0x9a9d77,0xcebd8b,0x928354,0xbaaa88,0xecc9af,'blonde-long','leaves'),
 Popper:P(0x93869f,0x9c94aa,0xdad1ba,0xbcaa8e,0xb8b3c2,0xecc6b4,'silver-braid','gold',1),
 Russell:P(0x8493a3,0xe0d4b8,0xc6bcac,0x5d6576,0x27232c,0xefd0be,'long-black','none'),
 Turing:P(0x4e7778,0x7ea3a0,0xcdd1b7,0x508686,0xbbc5c6,0xf0c8b3,'silver-long','gold',1),
 Volta:P(0x586b6a,0x6c485b,0xc8b79e,0xb8a587,0x30262e,0xeac4ad,'long-black','none'),
 'Jakub (guest)':P(0x743541,0xab657c,0x98a18a,0x28252c,0x252326,0xe8c5a6,'plain-bun','none')
});
const mats=new Map(),geom=new Map();
function material(color,opts={}){return new T.MeshStandardMaterial({color,roughness:.8,metalness:0,...opts});}
const mat=color=>{if(!mats.has(color))mats.set(color,material(color));return mats.get(color)};
function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
function ball(p,m,x,y,z,sx,sy=sx,sz=sx){const k='sphere';if(!geom.has(k))geom.set(k,new T.SphereGeometry(1,20,14));const o=mesh(p,geom.get(k),m,x,y,z);o.scale.set(sx,sy,sz);return o;}
function segment(p,m,a,b,r1,r2=r1){const d=b.clone().sub(a);const o=mesh(p,new T.CylinderGeometry(r2,r1,d.length(),12,1),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
function tube(p,m,points,r=.014){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(8,points.length*4),r,6,false),m);}
function fabricMap(color,ornament,pattern=1){
 // Original silk weave and embroidered botanical medallions. The broad strokes
 // remain legible on a small in-game character, with restrained underlighting.
 if(typeof document==='undefined')return null;
 const key=`${color}:${ornament}:${pattern}`;if(mats.has(key))return mats.get(key);
 const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 g.fillStyle=hex(color);g.fillRect(0,0,256,512);
 const shading=g.createLinearGradient(0,0,256,0);
 shading.addColorStop(0,'rgba(24,12,16,.14)');shading.addColorStop(.21,'rgba(255,230,196,.08)');shading.addColorStop(.51,'rgba(26,12,16,.08)');shading.addColorStop(.74,'rgba(255,230,196,.07)');shading.addColorStop(1,'rgba(24,12,16,.14)');g.fillStyle=shading;g.fillRect(0,0,256,512);
 for(let x=0;x<256;x++){const s=Math.sin(x*.31)*.036+Math.sin(x*.073)*.038+Math.cos(x*2.7)*.014;g.fillStyle=s>0?`rgba(255,235,209,${s})`:`rgba(31,13,22,${-s})`;g.fillRect(x,0,1,512);}
 for(let y=0;y<512;y+=3){g.fillStyle=y%2?'rgba(246,219,192,.023)':'rgba(30,14,22,.020)';g.fillRect(0,y,256,1);}
 if(pattern){
  const rgb=colorChannels(color),a=colorChannels(ornament),brightness=rgb[0]*.3+rgb[1]*.6+rgb[2]*.1,contrast=Math.abs(brightness-(a[0]*.3+a[1]*.6+a[2]*.1));
  g.strokeStyle=hex(ornament)+(contrast>65?'b8':'9c');g.fillStyle=hex(ornament)+(contrast>65?'aa':'88');g.lineCap='round';g.lineJoin='round';
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){
   const x=i*128+37+(j%2)*38,y=j*132+36,flip=(i+j)%2?-1:1;
   g.lineWidth=2.6;g.beginPath();g.moveTo(x-3*flip,y+84);g.bezierCurveTo(x-36*flip,y+49,x+38*flip,y+15,x+19*flip,y-6);g.bezierCurveTo(x+2*flip,y-30,x-28*flip,y-15,x-12*flip,y+5);g.bezierCurveTo(x-2*flip,y+18,x+13*flip,y+4,x+2*flip,y-3);g.stroke();
   g.lineWidth=1.4;g.beginPath();g.moveTo(x+13*flip,y+36);g.bezierCurveTo(x+49*flip,y+22,x+60*flip,y+53,x+37*flip,y+62);g.bezierCurveTo(x+21*flip,y+70,x+19*flip,y+50,x+29*flip,y+46);g.stroke();
   for(let k=0;k<5;k++){const a=k*TAU/5;g.beginPath();g.ellipse(x+19*flip+7*Math.cos(a),y-6+7*Math.sin(a),6.5,3.8,a,0,TAU);g.fill();}
   for(let k=0;k<3;k++){
    const xx=x+(8+k*11)*flip,yy=y+24+k*19;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+17*flip,yy-14,xx+23*flip,yy+1);g.quadraticCurveTo(xx+9*flip,yy+7,xx,yy);g.fill();
   }
   g.strokeStyle=hex(ornament)+'74';g.lineWidth=.85;g.beginPath();g.arc(x+19*flip,y-6,13,0,TAU);g.stroke();g.strokeStyle=hex(ornament)+(contrast>65?'b8':'9c');
  }
 }
 g.fillStyle='rgba(20,10,16,.08)';g.fillRect(0,0,256,2);g.fillRect(0,510,256,2);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping;
 const m=material(0xffffff,{map:t,side:T.DoubleSide,roughness:.82});mats.set(key,m);return m;
}

function cloth(color,accent,pattern=1){return fabricMap(color,accent,pattern)||material(color,{side:T.DoubleSide});}
const brocadeOrder=['Lead','Fermat','Bohr','Darwin','Hooke','Turing','Averroes','Beauvoir','Copernicus','Faraday','Hilbert','Hume','Laplace','Linnaeus','Popper','Russell','Volta','Jakub (guest)'];
let brocadeImage;
export function characterTexturesReady(){return brocadeImage?.catch(()=>null)||Promise.resolve(null);}
function atlasSilk(person,base){
 if(typeof document==='undefined'||typeof Image==='undefined')return base;
 const index=brocadeOrder.indexOf(person.id);if(index<0)return base;
 const key='brocade:'+person.id;if(mats.has(key))return mats.get(key);
 const m=base.clone();mats.set(key,m);
 brocadeImage??=new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src='art/brocade-samples.webp';});
 brocadeImage.then(img=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.drawImage(img,(index%6)*128,Math.floor(index/6)*256,128,256,0,0,128,256);
 // Symmetric repetition softens the cloth seams while retaining hand-painted folds.
 const tile=document.createElement('canvas');tile.width=256;tile.height=256;const ctx=tile.getContext('2d');ctx.drawImage(c,0,0);ctx.translate(256,0);ctx.scale(-1,1);ctx.drawImage(c,0,0);
 const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,1);m.map=tex;m.color.setHex(0xffffff);m.needsUpdate=true;}).catch(()=>{});
 return m;
}
function hairMaterial(color){
 const key='hair:'+color;if(mats.has(key))return mats.get(key);
 const m=material(color,{roughness:.66,side:T.DoubleSide});
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=192;c.height=256;const g=c.getContext('2d'),im=g.createImageData(c.width,c.height),base=colorChannels(color),silvery=(base[0]+base[1]+base[2])/3>145;
  let n=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const line=x+1.5*Math.sin(y*.038+x*.041)+.52*Math.cos(y*.11+x*.15);
   const fine=Math.sin(line*2.57)*.048+Math.cos(line*.97)*.034,band=.09*Math.sin(line*.35)+.052*Math.cos(line*.17),sheen=.06*Math.sin(y/c.height*Math.PI)*(1+.4*Math.sin(line*.11));
   const val=.91+fine+band+sheen,high=silvery?6:9;
   im.data[n++]=Math.min(255,Math.max(0,base[0]*val+high*Math.max(0,band)));
   im.data[n++]=Math.min(255,Math.max(0,base[1]*val+high*Math.max(0,band)));
   im.data[n++]=Math.min(255,Math.max(0,base[2]*val+high*Math.max(0,band)));
   im.data[n++]=255;
  }
  g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;m.map=t;m.color.setHex(0xffffff);
 }
 mats.set(key,m);return m;
}

// Fluted silk shells with smooth radial profiles, uneven draped hems, tapered
// embroidered panels and separately posed sleeve/overskirt layers.
function profileRows(profile,subdiv=2){
 if(subdiv<=1)return profile;
 const rows=[];
 for(let i=0;i<profile.length-1;i++){
  const a=profile[Math.max(0,i-1)],b=profile[i],c=profile[i+1],d=profile[Math.min(profile.length-1,i+2)];
  for(let k=0;k<subdiv;k++){
   const t=k/subdiv,r=Math.max(.001,cubic(a[0],b[0],c[0],d[0],t));
   const y=Math.max(Math.min(b[1],c[1]),Math.min(Math.max(b[1],c[1]),cubic(a[1],b[1],c[1],d[1],t)));
   const amp=Math.max(0,cubic(a[2]??.02,b[2]??.02,c[2]??.02,d[2]??.02,t));rows.push([r,y,amp]);
  }
 }
 rows.push(profile.at(-1));return rows;
}
export function garmentSurface(profile,{segments=32,folds=9,depth=.82,frontLift=0,start=0,end=TAU,drape=0,hemWave=.018,fan=1,topNotch=0,sleeveDrop=0,outerSide=1,subdiv=2,heightRange}={}){
 const p=[],uv=[],ix=[],rows=profileRows(profile,subdiv),middle=(start+end)/2;
 const [minY,maxY]=heightRange??[Math.min(...profile.map(r=>r[1])),Math.max(...profile.map(r=>r[1]))];
 for(let j=0;j<rows.length;j++){
  const [radius,y,amp=.02]=rows[j],uvT=j/(rows.length-1),t=limit01((y-minY)/(maxY-minY||1)),span=1-(1-fan)*(1-t)**2;
  for(let i=0;i<=segments;i++){
   const u=i/segments,a=middle+(start+(end-start)*u-middle)*span;
   const flute=amp*(Math.cos(folds*a+(.4-t*1.1))+.22*Math.sin((folds+5)*a+t*2.7));
   const r=Math.max(.001,radius+flute),front=Math.max(0,Math.cos(a));
   const lift=frontLift*front**3.15*(1-t)**1.12;
   const foldHem=hemWave*(Math.sin(a*3.1+.6)+.48*Math.sin(a*folds+.4))*(1-t)**2.1;
   const sag=-sleeveDrop*(.12+.88*Math.max(0,outerSide*Math.sin(a))**2.5)*(1-t)**2.3;
   const top=-topNotch*front**9*t**4.5;
   p.push(Math.sin(a)*r,y+lift+foldHem+sag+top+drape*Math.sin(a)*Math.sin(t*Math.PI),Math.cos(a)*r*depth);
   uv.push(u,uvT);
   if(i&&j){const q=j*(segments+1)+i;ix.push(q,q-1,q-segments-1,q-1,q-segments-2,q-segments-1);}
  }
 }
 return surfaceFromArrays(p,uv,ix);
}
function shell(p,profile,m,opts={}){
 const span=Math.abs((opts.end??TAU)-(opts.start??0)),hi=opts.segments??Math.max(18,Math.round(40*span/TAU)),lo=Math.max(10,Math.min(20,Math.round(19*span/TAU)));
 const options={...opts,segments:hi};
 const o=mesh(p,garmentSurface(profile,options),m);
 o.userData.softwareGeometry=garmentSurface(profile,{...options,segments:lo,subdiv:1});
 o.userData.drapery=true;return o;
}
function trimPanel(group,profile,face,edge,opts,{width=.026,rim=.007}={}){
 opts={...opts,heightRange:opts.heightRange??[Math.min(...profile.map(r=>r[1])),Math.max(...profile.map(r=>r[1]))]};
 shell(group,profile,edge,opts);
 const inner=profile.map(([r,y,a],i)=>[r+rim,y+(i===0?width:0)-(i===profile.length-1?width*.38:0),a]);
 const offset=Math.min(.028,Math.abs((opts.end??TAU)-(opts.start??0))*.06);
 shell(group,inner,face,{...opts,start:(opts.start??0)+offset,end:(opts.end??TAU)-offset});
}
function bodyStrip(p,mat,points,widths,offset=0){
 // A tapered strip is attached to the curved garment and rotates with its
 // owner; it never faces the camera. Used for silk wrap collars and sash tails.
 const v=[],uv=[],ix=[];
 for(let i=0;i<points.length;i++){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],q=points[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,w=widths[i]??widths[0],nx=-dy/len,ny=dx/len;
  for(const s of [-1,1]){v.push(q.x+s*nx*w,q.y+s*ny*w,q.z+offset);uv.push(s<0?0:1,i/(points.length-1));}
  if(i){const k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1);}
 }
 return mesh(p,surfaceFromArrays(v,uv,ix),mat);
}
function makeSkirt(body,d,{guest=false,short=false,robe,outer,sash,lining}){
 const lower=new T.Group();body.add(lower);const drapes=[];
 const lift=short?.73:0;
 const hem=[[.392,.10,.018],[.432,.23,.033],[.411,.42,.040],[.375,.65,.033],[.323,.96,.023],[.269,1.23,.015],[.224,1.46,.006]];
 const baseOpts={depth:.83,frontLift:lift,folds:11,hemWave:.025,heightRange:[.10,1.46]};
 shell(lower,hem,robe,baseOpts);
 shell(lower,[[.401,.105,.019],[.430,.17,.025],[.444,.235,.034]],lining,{...baseOpts,hemWave:.025});
 if(!guest){
  // Separate silk layers drape along the sides; modest narrow gold/cream
  // edging follows their curving hem instead of a flat gold stripe.
  for(const side of [-1,1]){
   const pivot=new T.Group();pivot.position.y=1.44;lower.add(pivot);pivot.userData.drapeIndex=side;drapes.push(pivot);const layer=new T.Group();layer.position.y=-1.44;pivot.add(layer);
   const start=side>0?.19:Math.PI+.09,end=side>0?Math.PI-.09:TAU-.19;
   const panel=[[.444,.235,.030],[.458,.45,.038],[.380,.78,.027],[.292,1.13,.018],[.240,1.46,.007]];
   trimPanel(layer,panel,outer,lining,{start,end,depth:.91,frontLift:short?.66:.18,drape:side*.065,folds:7,hemWave:.040,fan:.92},{width:.036,rim:.007});
  }
  if(short){
   // Answer's recognizable red-gold layered crossed front and high uneven
   // hem exposes the lower legs, as in the actual Fermat reference.
   for(const side of [-1,1]){
    const pivot=new T.Group();pivot.position.y=1.44;lower.add(pivot);pivot.userData.drapeIndex=side*2;drapes.push(pivot);const panelGroup=new T.Group();panelGroup.position.y=-1.44;pivot.add(panelGroup);
    const angles=side>0?[.23,1.03]:[-1.03,-.23];
    const p=[[.443,.34+.04*side,.025],[.425,.54,.035],[.352,.83,.021],[.277,1.19,.014],[.239,1.455,.005]];
    trimPanel(panelGroup,p,lining,robe,{start:angles[0],end:angles[1],depth:.94,frontLift:.38,folds:6,hemWave:.055,drape:side*.055,fan:.58},{width:.040,rim:.009});
   }
   const tab=[[.397,.66,.010],[.353,.88,.012],[.275,1.19,.008],[.236,1.475,.003]];
   trimPanel(lower,tab,robe,lining,{start:-.238,end:.238,depth:.96,frontLift:.028,folds:6,fan:.22,hemWave:.01},{width:.028,rim:.006});
  }else{
   const tab=[[.418,.235,.015],[.415,.43,.024],[.337,.83,.016],[.269,1.28,.010],[.237,1.47,.004]];
   trimPanel(lower,tab,robe,lining,{start:-.245,end:.245,depth:.91,frontLift:.025,folds:7,fan:.43,hemWave:.015},{width:.042,rim:.008});
  }
  // Slim flowing sash ends on jade/slate and wrapped robes.
  if(!short&&d.style!=='silver-braid'){
   const pts=[V(-.045,1.46,.226),V(-.049,1.26,.258),V(-.085,1.02,.302),V(-.071,.78,.338)];
   bodyStrip(lower,lining,pts,[.037,.034,.032,.006],.011);
   bodyStrip(lower,cloth(d.sash,d.trim,0),pts,[.026,.024,.021,.003],.015);
  }
 }
 return {lower,drapes};
}
function makeTorso(body,d,{open=false,guest=false,person,outer,sash,lining,gold,skin}){
 if(open){
  // Actual sculpted shoulders and décolletage under a fitted open bodice;
  // no horizontal skin-coloured sphere spanning both shoulders.
  shell(body,[[.207,1.56,.002],[.247,1.72,.003],[.280,1.85,.002],[.272,1.91,.001],[.202,1.975,.001],[.116,2.027,.001],[.079,2.082,0]],skin,{depth:.67,segments:28,folds:3,hemWave:0});
  shell(body,[[.228,1.405,.003],[.234,1.57,.004],[.257,1.74,.005],[.289,1.843,.005],[.287,1.915,.002]],outer,{depth:.69,segments:32,folds:5,topNotch:.046,hemWave:0,heightRange:[1.405,1.927]});
  shell(body,[[.290,1.877,.001],[.293,1.914,.002],[.290,1.927,.001]],lining,{depth:.70,segments:32,folds:5,topNotch:.043,hemWave:0,heightRange:[1.405,1.927]});
 }else{
  shell(body,[[.229,1.40,.003],[.235,1.55,.004],[.260,1.72,.005],[.291,1.843,.004],[.285,1.927,.002],[.151,2.016,.001]],outer,{depth:.69,segments:32,folds:4,hemWave:0});
  const collarA=[V(-.120,2.00,.102),V(-.178,1.916,.151),V(-.093,1.810,.196),V(.022,1.708,.201),V(.115,1.565,.152)];
  const collarB=[V(.115,2.004,.103),V(.177,1.91,.154),V(.090,1.824,.198),V(.004,1.747,.208)];
  for(const [pts,widths] of [[collarA,[.023,.030,.031,.029,.022]],[collarB,[.025,.030,.030,.024]]]){
   bodyStrip(body,lining,pts,widths,.010);
   bodyStrip(body,cloth(guest?d.trim:d.outer,d.trim,0),pts,widths.map(w=>w*.65),.014);
  }
 }
 // The broad silk waist sash with two finely rounded piping edges.
 shell(body,[[.231,1.365,.002],[.245,1.408,.002],[.246,1.545,.002],[.235,1.57,.002]],sash,{depth:.83,folds:4,segments:30,hemWave:0});
 if(!guest){
  shell(body,[[.240,1.384,.001],[.247,1.412,.001]],lining,{depth:.84,folds:4,segments:28,hemWave:0});
  shell(body,[[.248,1.532,.001],[.241,1.556,.001]],lining,{depth:.84,folds:4,segments:28,hemWave:0});
  if(person.id==='Fermat'||person.id==='Copernicus')for(let i=0;i<3;i++)ball(body,gold,0,1.425+i*.043,.207,.013,.014,.008);
 }
 segment(body,skin,V(0,1.99,0),V(0,2.15,0),.077,.065);
}
function makeSleeve(arm,elbow,side,d,{open,guest,person,outer,lining,skin}){
 // Anatomical upper arm and forearm remain independent for animation.
 segment(arm,skin,V(0,-.01,0),V(0,-.35,0),.079,.057);
 ball(arm,skin,0,-.026,0,open?.058:.071,open?.062:.071,open?.055:.067);
 segment(elbow,skin,V(0,.012,0),V(0,-.35,0),.058,.043);
 const honey=person.id==='Hume',fitted=person.id==='Fermat';
 if(honey){
  // The gold shoulder cloth has a hanging pointed sleeve on the upper arm,
  // leaving the warm-skinned avatar's forearm uncovered like the reference.
  shell(arm,[[.151,-.27,.018],[.147,-.16,.014],[.124,-.07,.008]],lining,{depth:.76,folds:5,sleeveDrop:.16,outerSide:side,hemWave:.015});
  shell(arm,[[.156,-.24,.017],[.15,-.14,.012],[.128,-.06,.006]],outer,{depth:.78,folds:5,sleeveDrop:.15,outerSide:side,hemWave:.016});
  shell(arm,[[.130,-.10,.004],[.129,-.065,.003]],lining,{depth:.84,folds:4,hemWave:0});
 }else{
  const cuffRadius=guest?.137:fitted?.145:open?.166:.199;
  const drop=guest?.035:fitted?.075:open?.135:.19;
  // Both parts overlap at the elbow, eliminating the old disconnected
  // upper/lower rectangular sleeve bands during flight and movement.
  const upperProfile=[[.104,-.363,.010],[.118,-.23,.012],[.126,-.10,.009],[open?.117:guest?.110:.113,open?-.065:.025,.002]];
  shell(arm,upperProfile,outer,{depth:.92,folds:5,hemWave:.012});
  if(open)shell(arm,[[.126,-.122,.004],[.122,-.069,.003]],lining,{depth:.92,folds:4,hemWave:0});
  const lowerProfile=[[cuffRadius,-.337,.018],[cuffRadius*.93,-.235,.015],[.123,-.115,.009],[.104,.022,.003]];
  const options={depth:.85,folds:6,sleeveDrop:drop,outerSide:side,hemWave:.012,heightRange:[-.337,.022]};
  shell(elbow,lowerProfile,outer,options);
  const c=[ [cuffRadius+.007,-.344,.017],[cuffRadius*.98+.007,-.292,.017] ];
  shell(elbow,c,lining,{...options,hemWave:.013});
  // A shorter inside silk lining visible at the hanging pointed opening.
  shell(elbow,[[cuffRadius-.014,-.333,.015],[cuffRadius*.93-.013,-.273,.014]],lining,{...options,sleeveDrop:drop*.95});
 }
 // Slim palm, curled separate fingers, and thumb; no mitten silhouette.
 ball(elbow,skin,0,-.385,.004,.046,.078,.031);
 for(let j=0;j<4;j++){
  const xx=(j-1.5)*.017,yy=-.439+(j===0?.016:j===3?.008:0);
  const finger=ball(elbow,skin,xx,yy,.008,.0085,.039-(j===0?.008:0),.009);finger.rotation.x=.12;
 }
 const thumb=ball(elbow,skin,side*.037,-.372,.022,.013,.031,.013);thumb.rotation.z=-side*.24;
}
function makeLegs(body,skin,d,short,guest){
 const legs=[],knees=[];
 for(const side of [-1,1]){
  const thigh=new T.Group();thigh.position.set(side*.123,1.36,0);body.add(thigh);legs.push(thigh);
  const knee=new T.Group();knee.position.y=-.65;thigh.add(knee);knees.push(knee);
  if(short){
   shell(thigh,[[.061,-.65,.001],[.074,-.46,.002],[.094,-.22,.002],[.095,.02,.001]],skin,{depth:.84,folds:2,segments:20,hemWave:0});
   ball(knee,skin,0,0,0,.061,.061,.055);
   shell(knee,[[.037,-.55,.001],[.047,-.43,.001],[.066,-.24,.002],[.061,-.08,.002],[.058,.01,.001]],skin,{depth:.85,folds:2,segments:20,hemWave:0});
  }else{segment(thigh,skin,V(0,0,0),V(0,-.65,0),.09,.064);segment(knee,skin,V(0,0,0),V(0,-.55,0),.064,.047);}
  const sole=mat(guest?0x593a42:0x735542),upper=mat(guest?0x755b59:d.trim);
  ball(knee,sole,0,-.601,.072,.088,.034,.141);
  ball(knee,upper,0,-.572,.083,.086,.055,.132);
  ball(knee,mat(guest?0x8c6f65:d.trim),0,-.55,.140,.072,.026,.065);
 }
 return {legs,knees};
}

// Smooth anatomically contoured, fully three-dimensional heads. The UV art is
// generated from colour/curvature parameters, not taken from any screenshot.
const HEAD_MIN=-.201,HEAD_MAX=.238;
const HEAD_PROFILE=[
 [-.201,.010,.025,.023],[-.189,.043,.063,.020],[-.172,.084,.099,.009],
 [-.146,.115,.126,.003],[-.108,.134,.142,-.003],[-.055,.156,.151,-.008],
 [ .005,.165,.153,-.009],[ .061,.169,.151,-.011],[ .113,.165,.145,-.009],
 [ .159,.152,.130,-.003],[ .195,.123,.110,.004],[ .222,.072,.064,.007],[ .238,.002,.003,.008]
];
const FACE_SHAPES={
 oval:{jaw:.97,cheek:1,nose:1,brow:1},
 slender:{jaw:.84,cheek:.95,nose:1.05,brow:.98},
 round:{jaw:1.06,cheek:1.04,nose:.92,brow:1.02},
 mature:{jaw:1.01,cheek:.98,nose:1.12,brow:1.01},
 angular:{jaw:.99,cheek:.97,nose:1.12,brow:1.04}
};
const SHAPES_BY_PERSON={
 Lead:'mature',Averroes:'slender',Beauvoir:'round',Bohr:'oval',Copernicus:'angular',
 Darwin:'oval',Faraday:'round',Fermat:'slender',Hilbert:'angular',Hooke:'oval',
 Hume:'mature',Laplace:'round',Linnaeus:'oval',Popper:'slender',Russell:'angular',
 Turing:'mature',Volta:'oval','Jakub (guest)':'round'
};
const limit01=x=>Math.max(0,Math.min(1,x));
const cubic=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
const gauss=(x,s)=>Math.exp(-((x/s)**2));
function contour(y,shape='oval'){
 y=Math.max(HEAD_MIN,Math.min(HEAD_MAX,y));
 let j=0;while(j<HEAD_PROFILE.length-2&&y>HEAD_PROFILE[j+1][0])j++;
 const b=HEAD_PROFILE[j],c=HEAD_PROFILE[j+1],a=HEAD_PROFILE[Math.max(0,j-1)],d=HEAD_PROFILE[Math.min(HEAD_PROFILE.length-1,j+2)],t=(y-b[0])/(c[0]-b[0]||1);
 let rx=Math.max(.001,cubic(a[1],b[1],c[1],d[1],t)),rz=Math.max(.001,cubic(a[2],b[2],c[2],d[2],t)),center=cubic(a[3],b[3],c[3],d[3],t);
 const spec=FACE_SHAPES[shape]||FACE_SHAPES.oval;
 const jaw=Math.max(0,1-Math.abs((y+.14)/.11)),cheek=Math.max(0,1-Math.abs(y/.14));
 rx*=1+(spec.jaw-1)*jaw+(spec.cheek-1)*cheek;
 if(y>.075)rx*=1+(spec.brow-1)*Math.min(1,(y-.075)/.07);
 return {rx,rz,center};
}
function facialRelief(x,y,f,shape='oval'){
 const spec=FACE_SHAPES[shape]||FACE_SHAPES.oval,ax=Math.abs(x);
 const bridge=.019*gauss(x,.030)*gauss(y-.042,.079),
       tip=.050*gauss(x,.027)*gauss(y+.018,.031),
       alae=.014*gauss(ax-.025,.017)*gauss(y+.039,.016),
       sockets=-.011*gauss(ax-.074,.038)*gauss(y-.052,.027),
       cheeks=.009*gauss(ax-.098,.041)*gauss(y+.023,.046),
       muzzle=.012*gauss(x,.064)*gauss(y+.100,.035),
       chin=.007*gauss(x,.047)*gauss(y+.158,.025);
 return (spec.nose*(bridge+tip+alae)*f**7+(sockets+cheeks+muzzle+chin)*f**3);
}
export function faceDepthAt(x,y,shape='oval'){
 const {rx,rz,center}=contour(y,shape),r=Math.max(-.998,Math.min(.998,x/rx)),f=Math.sqrt(Math.max(0,1-r*r));
 return center+rz*f+facialRelief(x,y,f,shape);
}
function surfaceFromArrays(p,uv,ix){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function headGeometry(shape='oval',{sides=48,levels=36}={}){
 const p=[],uv=[],ix=[];
 for(let j=0;j<=levels;j++){
  const t=j/levels,y=HEAD_MIN+(HEAD_MAX-HEAD_MIN)*t,{rx,rz,center}=contour(y,shape);
  for(let i=0;i<=sides;i++){
   const a=-Math.PI+i/sides*TAU,x=rx*Math.sin(a),cos=Math.cos(a),f=Math.max(0,cos);
   p.push(x,y,center+rz*cos+facialRelief(x,y,f,shape));uv.push(i/sides,t);
   if(i&&j){const q=j*(sides+1)+i;ix.push(q,q-1,q-sides-1,q-1,q-sides-2,q-sides-1);}
  }
 }
 return surfaceFromArrays(p,uv,ix);
}
function colorChannels(color){return[(color>>16)&255,(color>>8)&255,color&255];}
function faceMaterial(color,shape,style){
 const key='face:'+color+':'+shape+':'+style;
 if(mats.has(key))return mats.get(key);
 const m=material(color,{side:T.DoubleSide,roughness:.80});
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=192;c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height),base=colorChannels(color);
  // Fine porcelain/peach shading, warmth on cheekbones and a small brow shadow.
  // Broad painted features survive downsampling better than harsh white spheres.
  let n=0;
  for(let row=0;row<c.height;row++){
   const y=HEAD_MAX-(HEAD_MAX-HEAD_MIN)*row/(c.height-1),{rx}=contour(y,shape);
   for(let col=0;col<c.width;col++){
    const a=-Math.PI+col/(c.width-1)*TAU,f=Math.max(0,Math.cos(a)),x=rx*Math.sin(a),ax=Math.abs(x);
    const blush=gauss(ax-.098,.043)*gauss(y+.013,.050)*f**2*(style==='red-long'?1.0:.68);
    const under=gauss(ax-.074,.044)*gauss(y-.026,.020)*f**3;
    const temple=gauss(ax-.140,.025)*gauss(y-.07,.095);
    const lipWarm=gauss(x,.051)*gauss(y+.103,.032)*f**4;
    const spec=.0035*Math.sin(col*.18+row*.13)+.002*Math.sin(col*.53+row*.29);
    const highlight=gauss(x,.041)*gauss(y-.045,.14)*f**5;
    const noseSide=gauss(ax-.030,.017)*gauss(y+.006,.065)*f**6;
    const nostril=gauss(ax-.016,.011)*gauss(y+.049,.014)*f**8;
    const hollow=gauss(ax-.110,.033)*gauss(y+.083,.055)*f**2;
    const bridge=gauss(x,.017)*gauss(y-.015,.074)*f**6;
    let r=base[0]*(.98+spec-.047*temple-.025*under-.045*noseSide-.085*nostril-.035*hollow)+9*highlight+10*bridge+13*blush+10*lipWarm,
        g=base[1]*(.98+spec-.049*temple-.046*under-.061*noseSide-.12*nostril-.049*hollow)+8*highlight+9*bridge-5*blush-6*lipWarm,
        b=base[2]*(.99+spec-.033*temple-.043*under-.053*noseSide-.10*nostril-.041*hollow)+7*highlight+8*bridge-2*blush-5*lipWarm;
    im.data[n++]=Math.max(0,Math.min(255,r));im.data[n++]=Math.max(0,Math.min(255,g));im.data[n++]=Math.max(0,Math.min(255,b));im.data[n++]=255;
   }
  }
  ctx.putImageData(im,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;m.map=map;m.color.setHex(0xffffff);
 }
 mats.set(key,m);return m;
}
function faceFeatureMaterial(color){
 const key='feature:'+color;if(!mats.has(key))mats.set(key,material(color,{side:T.DoubleSide,roughness:.8}));
 const m=mats.get(key);m.userData.fineDetail=true;return m;
}
// A lens-shaped patch conforming to the actual curved 3D face. It is not a
// camera-facing eye sticker; the surface is visible from every head angle.
function facePatch(shape,cx,halfWidth,lower,upper,{columns=16,rows=4,offset=.003,convex=.003}={}){
 const p=[],uv=[],ix=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
  const t=i/columns,u=2*t-1,v=j/rows,x=cx+halfWidth*u,lo=lower(u),hi=upper(u),y=lo+(hi-lo)*v;
  const bulge=convex*Math.max(0,1-u*u)*Math.sin(v*Math.PI);
  p.push(x,y,faceDepthAt(x,y,shape)+offset+bulge);uv.push(t,v);
  if(i&&j){const q=j*(columns+1)+i;ix.push(q,q-1,q-columns-1,q-1,q-columns-2,q-columns-1);}
 }
 return surfaceFromArrays(p,uv,ix);
}
function faceRibbon(p,shape,m,points,widths,offset=.006){
 const v=[],uv=[],ix=[];
 for(let i=0;i<points.length;i++){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],x=points[i][0],y=points[i][1],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1,w=widths[i]??widths[0],nx=-dy/length,ny=dx/length;
  for(let k of [-1,1]){const xx=x+k*w*nx,yy=y+k*w*ny;v.push(xx,yy,faceDepthAt(xx,yy,shape)+offset);uv.push(i/(points.length-1),k<0?0:1);}
  if(i){const q=i*2;ix.push(q-2,q,q-1,q-1,q,q+1);}
 }
 return mesh(p,surfaceFromArrays(v,uv,ix),m);
}
function irisMaterial(d){
 const dark=d.skin<0xd0a489?0x352220:d.hair>0x9f9f9f?0x504348:0x493028;
 const key='iris:'+dark;if(mats.has(key))return mats.get(key);
 const m=material(0xf1dfd4,{side:T.DoubleSide,roughness:.64});m.userData.fineDetail=true;
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');
  const sclera=g.createLinearGradient(0,0,0,64);sclera.addColorStop(0,'#ae8077');sclera.addColorStop(.24,'#e1cfc3');sclera.addColorStop(.6,'#f1e4d7');sclera.addColorStop(1,'#e9c7bc');g.fillStyle=sclera;g.fillRect(0,0,128,64);
  // Iris is drawn vertically longer in UV coordinates so the small real-world
  // almond lens has a round dark iris, not an exaggerated white ping-pong eye.
  g.fillStyle='#2e2023';g.beginPath();g.ellipse(64,34,21,31,0,0,TAU);g.fill();
  g.fillStyle='#'+dark.toString(16).padStart(6,'0');g.beginPath();g.ellipse(64,35,18,28,0,0,TAU);g.fill();
  g.strokeStyle='rgba(173,125,94,.34)';g.lineWidth=.9;
  for(let i=0;i<32;i++){const a=i/32*TAU;g.beginPath();g.moveTo(64+Math.cos(a)*12,35+Math.sin(a)*19);g.lineTo(64+Math.cos(a)*17,35+Math.sin(a)*27);g.stroke();}
  g.fillStyle='#1f181a';g.beginPath();g.ellipse(64,33,12,24,0,0,TAU);g.fill();
  g.fillStyle='#f8eee0';g.beginPath();g.ellipse(58,21,3.8,5.1,.15,0,TAU);g.fill();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;m.map=map;m.color.setHex(0xffffff);
 }
 mats.set(key,m);return m;
}
function lipMaterial(color,skin,upper){
 const key='lip:'+color+':'+skin+':'+upper;if(mats.has(key))return mats.get(key);
 const m=material(color,{side:T.DoubleSide,roughness:.72});m.userData.fineDetail=true;
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=128;c.height=40;const g=c.getContext('2d'),im=g.createImageData(c.width,c.height),base=colorChannels(color),edge=colorChannels(skin);
  let n=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const u=x/(c.width-1),v=1-y/(c.height-1),outer=upper?v:1-v;
   const fade=limit01((1-outer)/.32)*Math.pow(Math.sin(u*Math.PI),.27),sheen=upper?0:.10*gauss(u-.51,.20)*gauss(v-.42,.22);
   const inner=.045*gauss(outer,.22);
   for(let q=0;q<3;q++)im.data[n++]=edge[q]*(1-fade)+base[q]*fade*(1-inner+sheen);
   im.data[n++]=255;
  }
  g.putImageData(im,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;m.map=map;m.color.setHex(0xffffff);
 }
 mats.set(key,m);return m;
}
function makeFacialFeatures(head,person,d,shape){
 const skin=mat(d.skin),gold=mat(d.trim),guest=person.id==='Jakub (guest)',eyeStates=[];
 const lash=faceFeatureMaterial(0x443034),closedMat=faceFeatureMaterial(0x6a4447),lowerLid=faceFeatureMaterial(0xb77c73);
 const brow=faceFeatureMaterial(d.hair>0x9b9b9b?0x746370:d.hair>=0x773322&&d.hair<0x9c463e?0x6a332d:0x483337);
 for(const side of [-1,1]){
  const ear=ball(head,skin,side*.164,-.020,-.006,.029,.052,.025);
  ear.rotation.y=side*.16;
  ball(head,mat(d.skin>0xd0a090?0xd39b88:0xb57360),side*.171,-.020,.012,.007,.022,.005);
  if(!guest){
   const pendant=ball(head,gold,side*.174,-.067,.014,.010,.022,.010);
   ball(head,mat(person.id==='Turing'?0x9fb9a9:0xe2cdc0),side*.174,-.093,.014,.010,.014,.010);
  }
  const cx=side*.074,hw=.0385,cy=.047,tilt=u=>side*u*.0048;
  const arch=u=>Math.max(0,1-u*u)**.76;
  const upper=u=>cy+tilt(u)+.0118*arch(u);
  const lower=u=>cy+tilt(u)-.0083*arch(u);
  const open=new T.Group();head.add(open);
  const eye=mesh(open,facePatch(shape,cx,hw,lower,upper,{convex:.0035,offset:.006}),irisMaterial(d));
  // Restrained upper liner and a tapered outer lash, as in the visual references.
  const up=[],low=[],upW=[],lowW=[],shut=[],shutW=[];
  for(let k=0;k<=16;k++){const u=-1+k/8,x=cx+hw*u;up.push([x,upper(u)]);low.push([x,lower(u)]);upW.push(.00065+.0021*arch(u)+.00065*Math.max(0,side*u));lowW.push(.0006+.0009*arch(u));
   shut.push([x,cy+tilt(u)-.0065*arch(u)]);shutW.push(.0009+.0023*arch(u));
  }
  faceRibbon(open,shape,lash,up,upW,.009);
  faceRibbon(open,shape,lowerLid,low,lowW,.008);
  const closed=new T.Group();head.add(closed);faceRibbon(closed,shape,closedMat,shut,shutW,.008);closed.visible=false;
  eyeStates.push({open,closed});
  const browPoints=[],browW=[];
  for(let k=0;k<=12;k++){const t=k/12,x=side*(.033+.086*t),y=.094+.016*Math.sin(t*Math.PI)-.011*t;browPoints.push([x,y]);browW.push(.0009+.0036*Math.max(0,Math.sin(t*Math.PI)**.65));}
  faceRibbon(head,shape,brow,browPoints,browW,.005);
 }
 const mouthCenter=-.103,hw=.041,edge=u=>Math.max(0,1-u*u)**.64;
 const middle=u=>mouthCenter+.0022*Math.cos(u*Math.PI)-.0018*(Math.abs(u)**2);
 const top=u=>middle(u)+(.0064+.0042*gauss(Math.abs(u)-.27,.20))*edge(u);
 const bottom=u=>middle(u)-.0097*edge(u);
 const upperColor=guest?0xb68073:person.id==='Fermat'?0xa83c43:d.skin<0xd0a090?0x986052:0xa85d66;
 const lowerColor=guest?0xc89482:person.id==='Fermat'?0xc75b60:d.skin<0xd0a090?0xb57767:0xc48380;
 // Six conforming mouth shapes are cached in independent groups so both
 // rasterizers display the same geometry. The actual soundtrack amplitude
 // chooses the shape during the documentary; a silent listener keeps closed lips.
 const mouthStates=[];
 for(let k=0;k<=5;k++){
  const g=new T.Group();if(k===0)head.add(g);g.visible=k===0;
  const open=k/5,upper=u=>middle(u)+.0065*open*edge(u),lower=u=>middle(u)-.020*open*edge(u);
  const lipTop=u=>top(u)+.0065*open*edge(u),lipBottom=u=>bottom(u)-.020*open*edge(u);
  if(k)mesh(g,facePatch(shape,0,hw,lower,upper,{columns:18,rows:4,offset:.0068,convex:.0006}),faceFeatureMaterial(0x513039));
  mesh(g,facePatch(shape,0,hw,upper,lipTop,{columns:18,rows:3,offset:.0077,convex:.002}),lipMaterial(upperColor,d.skin,true));
  mesh(g,facePatch(shape,0,hw,lipBottom,lower,{columns:18,rows:3,offset:.0077,convex:.003}),lipMaterial(lowerColor,d.skin,false));
  if(k===0){const mouthLine=[],weights=[];for(let j=0;j<=16;j++){const u=-1+j/8;mouthLine.push([u*hw,middle(u)]);weights.push(.0004+.0006*edge(u));}faceRibbon(g,shape,faceFeatureMaterial(guest?0x9d7065:0x8c4c54),mouthLine,weights,.010);}
  mouthStates.push(g);
 }
 if(d.ornament==='moon'){
  const pts=[],w=[];for(let i=0;i<=10;i++){let a=Math.PI*.10+i/10*Math.PI*.80;pts.push([.017*Math.cos(a),.145-.014*Math.sin(a)]);w.push(.0038*Math.max(.45,Math.sin(a)));}
  faceRibbon(head,shape,faceFeatureMaterial(0xd0a84a),pts,w,.0047);
 }
 return {eyeStates,mouthStates};
}

// Each lock is a tapered, elliptical 3D swept surface with a transported local
// frame and longitudinal strands. The taper creates separated flowing tips,
// avoiding the former blunt rectangular block of parallel round tubes.
export function taperedLockGeometry(points,widths,{segments=23,sides=12,flat=.58,twist=.0}={}){
 const curve=new T.CatmullRomCurve3(points.map(q=>q?.isVector3?q.clone():V(...q)),false,'centripetal');
 const p=[],uv=[],ix=[];let wide=V(1,0,0);
 const radiusAt=t=>{const a=t*(widths.length-1),i=Math.floor(a);return widths[i]*(1-a%1)+widths[Math.min(i+1,widths.length-1)]*(a%1)};
 for(let j=0;j<=segments;j++){
  const t=j/segments,center=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
  wide.addScaledVector(tangent,-wide.dot(tangent));
  if(wide.lengthSq()<1e-8){wide=V(0,0,1).addScaledVector(tangent,-tangent.z);if(wide.lengthSq()<1e-8)wide=V(0,1,0).addScaledVector(tangent,-tangent.y);}
  wide.normalize();const lateral=wide.clone().applyAxisAngle(tangent,twist*Math.sin(Math.PI*t)),normal=tangent.clone().cross(lateral).normalize(),r=Math.max(.0015,radiusAt(t));
  for(let i=0;i<=sides;i++){
   const a=i/sides*TAU,rib=1+.025*Math.cos(a*4+t*5)+.013*Math.sin(a*7-t*9),xx=Math.cos(a)*r*rib,zz=Math.sin(a)*r*flat*rib;
   const q=center.clone().addScaledVector(lateral,xx).addScaledVector(normal,zz);
   p.push(q.x,q.y,q.z);uv.push(i/sides,t);
   if(i&&j){const q=j*(sides+1)+i;ix.push(q,q-1,q-sides-1,q-1,q-sides-2,q-sides-1);}
  }
 }
 return surfaceFromArrays(p,uv,ix);
}
function hairLock(p,m,points,widths,options={}){
 const o=mesh(p,taperedLockGeometry(points,widths,options),m);
 o.userData.hairLock=true;
 o.userData.softwareGeometry=taperedLockGeometry(points,widths,{...options,segments:options.softwareSegments??10,sides:8});
 return o;
}
function hairCapGeometry(style,sides=48,levels=16){
 const v=[],uv=[],ix=[],longBlack=style==='long-black';
 for(let j=0;j<=levels;j++){const t=j/levels;
  for(let i=0;i<=sides;i++){
   const a=i/sides*TAU,f=(1-Math.cos(a))/2,front=Math.max(0,Math.cos(a));
   // Sculpted irregular part and temple contour; above the eyebrows at the front,
   // descending towards the nape at the rear.
   const part=.11*Math.cos(a*2-.45)*front**3+.035*Math.cos(5*a+1.1)*front,
         bottom=(longBlack?1.19:1.10)+.91*f-part,
         phi=t*bottom,groove=1+.024*Math.cos(a*31+t*3)+.011*Math.cos(a*47-t*8);
   v.push(.190*Math.sin(phi)*Math.sin(a)*groove,.022+.258*Math.cos(phi),-.004+.199*Math.sin(phi)*Math.cos(a)*groove);
   uv.push(i/sides,1-t);
   if(i&&j){const q=j*(sides+1)+i;ix.push(q,q-1,q-sides-1,q-1,q-sides-2,q-sides-1);}
  }
 }
 return surfaceFromArrays(v,uv,ix);
}
function hairCap(p,m,style){
 const o=mesh(p,hairCapGeometry(style),m);o.userData.softwareGeometry=hairCapGeometry(style,26,10);return o;
}
function createBun(head,hair,d,large=false){
 const center=V(0,.255,-.075),sx=large?.126:.106,sy=large?.109:.092,sz=large?.126:.110;
 const bun=ball(head,hair,center.x,center.y,center.z,sx,sy,sz);bun.rotation.z=.16;
 // Braided, folded strands over the top of the solid smooth knot.
 for(let k=0;k<4;k++){
  const a=.48+k*.72,side=k%2?-1:1;
  const pts=[];
  for(let j=0;j<=6;j++){
   const t=j/6,ang=a+side*t*2.35;
   pts.push(V(center.x+Math.sin(ang)*sx*(.74+.13*Math.sin(Math.PI*t)),
              center.y+sy*(.32+.67*Math.sin(Math.PI*t)),
              center.z+Math.cos(ang)*sz*(.72+.14*Math.sin(Math.PI*t))));
  }
  hairLock(head,hair,pts,[.017,.034,.036,.023,.005],{segments:14,softwareSegments:7,sides:10,flat:.52,twist:.35});
 }
}
function frontSweeps(head,hair,d,person){
 const id=person.id,style=d.style,silver=style.includes('silver'),shadow=id==='Averroes',red=style==='red-long';
 if(shadow){
  // The straight dark fringe and face-framing strands in the kiss scenes.
  for(let i=0;i<5;i++){
   const x=(i-2)*.034,tip=.106+(i%2)*.005+Math.abs(i-2)*.004;
   hairLock(head,hair,[V(x*.72,.206,.098),V(x,.177,.147),V(x*1.04,.139,.160),V(x*1.08,tip,.151)],[.018,.027,.023,.003],{segments:12,softwareSegments:7,sides:10,flat:.43});
  }
  for(const s of [-1,1])hairLock(head,hair,[V(s*.108,.199,.110),V(s*.153,.135,.101),V(s*.167,.052,.076),V(s*.163,-.112,.065)],[.025,.035,.029,.005],{segments:15,softwareSegments:8,sides:10,flat:.50});
  return;
 }
 if(style==='silver-swirl'){
  // Large interlaced pale waves, especially important for the documented Voice closeup.
  for(let k=0;k<3;k++){
   const o=k*.022;
   hairLock(head,hair,[V(.065+o,.231,-.015),V(.020+o,.219,.119),V(-.078+o,.166,.171),V(-.145+o*.26,.094,.112),V(-.166,.021,.027)],[.023,.047,.049,.040,.008],{segments:20,softwareSegments:10,flat:.62,twist:.28});
  }
  for(let k=0;k<2;k++){
   const o=k*.024;hairLock(head,hair,[V(.034-o,.233,.026),V(.101-o,.205,.135),V(.159-o*.30,.129,.114),V(.174,.048,.045)],[.017,.043,.039,.006],{segments:17,softwareSegments:9,flat:.53,twist:-.22});
  }
  return;
 }
 // Deep central part and sweeping tapering temples; varied root and lock widths
 // distinguish the red-haired Answer and the other character families.
 for(const s of [-1,1])for(let k=0;k<(silver?3:2);k++){
  const o=k*.024,x0=red?.005:.028;
  hairLock(head,hair,[V(s*(x0+o*.24),.232-o*.21,.031+o*.2),V(s*(.055+o),.211-o*.32,.128),
    V(s*(.114+o*.38),.157-o*.43,.147),V(s*(.163+o*.07),.077-o*.25,.094),V(s*.177,-.018+o*.3,-.004)],
   [.014,.036+o*.12,.041,.028,.004],{segments:18,softwareSegments:9,flat:.57,twist:s*.18});
 }
}
function hangingLock(head,hair,{anchor,points,widths,flat=.55,twist=.0,segments=22,face=false,index=0}){
 const g=new T.Group();g.position.copy(anchor);g.userData.hairFlutter=face?.37:1;g.userData.lockIndex=index;head.add(g);
 hairLock(g,hair,points,widths,{segments,softwareSegments:10,sides:12,flat,twist});
 return g;
}
function createBraid(head,hair,d,front=false,index=0){
 const s=front?-1:1,g=new T.Group();g.position.set(s*.115,.045,front?.015:-.13);g.userData.hairFlutter=front?.47:.79;g.userData.lockIndex=index;head.add(g);
 const len=front?.98:1.13;
 const curve=new T.CatmullRomCurve3([V(0,0,0),V(s*.105,-.23,front?.16:-.085),V(s*.095,-.50,front?.26:-.16),V(s*.045,-.78,front?.25:-.20),V(s*.035,-len,front?.20:-.21)]);
 for(let part=0;part<3;part++){
  const points=[];
  for(let j=0;j<=36;j++){
   const t=j/36,c=curve.getPoint(t),ang=t*TAU*5.7+part/3*TAU,r=.042*(1-t*.58);
   points.push(c.add(V(Math.cos(ang)*r,0,Math.sin(ang)*r)));
  }
  hairLock(g,hair,points,[.022,.032,.031,.024,.015,.003],{segments:42,softwareSegments:24,sides:8,flat:.90});
 }
 const tip=curve.getPoint(.96);const tie=ball(g,mat(d.trim),tip.x,tip.y,tip.z,.032,.015,.030);
 return g;
}
function hairOrnaments(head,d,person){
 const style=d.ornament;
 if(style==='none'||style==='moon')return;
 const twig=mat(style==='branches'?0x33262b:0x9b7955),gold=mat(0xcbb06b);
 if(style==='branches'||style==='blossoms'||style==='leaves'){
  // Shadow's dark branching crown and Honey's flowering silver crown are
  // deliberate, reference-specific silhouettes, not generic fantasy horns.
  const count=style==='branches'?5:4;
  for(let i=0;i<count;i++){
   const shift=(i-(count-1)/2)*.045,s=i%2?-1:1;
   const a=V(shift,.219,-.095),b=V(shift+s*.032,.342,-.12),c=V(shift+s*.061,.445+(i%3)*.035,-.13);
   tube(head,twig,[a,b,c],style==='branches'?.008:.006);
   for(let j=0;j<2;j++){
    const t=.42+j*.29,root=b.clone().lerp(c,t),end=root.clone().add(V(s*(.049+j*.011),.026+j*.018,-.015+.025*j));
    tube(head,twig,[root,root.clone().lerp(end,.5),end],.0044);
    if(style!=='branches'){
     if(style==='leaves'){const leaf=ball(head,mat(0xb5a168),end.x,end.y,end.z,.017,.031,.009);leaf.rotation.z=s*.67;}
     else for(let k=0;k<4;k++){const a=k*TAU/4;ball(head,mat(0xda9c82),end.x+Math.cos(a)*.010,end.y+Math.sin(a)*.011,end.z,.012,.013,.009);}
    }
   }
  }
  if(style==='branches')for(let s of [-1,1]){
   const gem=ball(head,mat(0x87515a),s*.081,.254,-.077,.018);
   tube(head,mat(0x7d343e),[V(s*.086,.242,-.073),V(s*.129,.166,-.038),V(s*.169,.012,.012)],.006);
  }
  return;
 }
 // Braided gold pin and tiny petalled ornaments. Answer has red accents.
 segment(head,gold,V(-.132,.229,-.091),V(.193,.285,-.091),.008,.010);
 const color=style==='flowers'?(person.id==='Faraday'?0xeac09b:0xe9d1b3):person.id==='Fermat'?0xbe7953:0xccaa66;
 for(let i=0;i<2;i++){
  const xx=-.105+i*.047,yy=.254+i*.020,zz=-.062;
  ball(head,gold,xx,yy,zz,.010);
  for(let k=0;k<5;k++){const a=k*TAU/5;ball(head,mat(color),xx+Math.cos(a)*.013,yy+Math.sin(a)*.014,zz,.013,.010,.008);}
 }
 if(person.id==='Fermat'||person.id==='Copernicus'){tube(head,gold,[V(-.142,.249,-.081),V(-.161,.181,-.041),V(-.167,.135,-.025)],.0037);ball(head,mat(0xaa5b3e),-.167,.13,-.025,.009);}
}
function makeHair(head,d,hair,person){
 const hairs=[],style=d.style,id=person.id,silver=style.includes('silver'),long=style.includes('long')||style==='silver-curls'||style==='silver-swirl';
 hairCap(head,hair,style);frontSweeps(head,hair,d,person);
 const bunNeeded=style.includes('bun')||style.includes('swirl')||style==='silver-braid'||style==='red-long'||id==='Bohr'||id==='Turing';
 if(bunNeeded)createBun(head,hair,d,style==='silver-swirl'||id==='Fermat');
 if(style==='silver-braid'){
  hairs.push(createBraid(head,hair,d,id==='Hume',0));
  // One shorter waved lock beside the braid avoids a rigid helmet outline.
  hairs.push(hangingLock(head,hair,{anchor:V(.115,.021,-.085),points:[V(0,.055,0),V(.060,-.19,-.028),V(.085,-.37,-.08),V(.045,-.67,-.12)],widths:[.018,.050,.041,.007],flat:.60,index:1}));
 } else if(long){
  let baseLength=style==='red-long'?1.46:style==='long-black'?1.39:style==='silver-curls'?1.12:style==='silver-swirl'?.95:1.31;
  if(id==='Bohr')baseLength=1.30;
  const count=style==='silver-swirl'?4:6,wave=style==='silver-curls'?.122:style==='red-long'?.082:silver?.075:.055;
  for(let k=0;k<count;k++){
   const off=(k-(count-1)/2),x=off*(style==='silver-swirl'?.039:.046),len=baseLength*(.80+.20*Math.cos(off*.69))+.073*Math.sin(k*2.3),curve=wave*Math.sin(k*1.83+id.length*.7);
   const p=[V(0,.04,0),V(x*.34,-.27,-.052),V(x*.47+curve,-.58,-.125),V(x*.48+curve*.8,-.85,-.16+off*.018),V(x*.70-curve*1.15,-len,-.22+off*.035)];
   hairs.push(hangingLock(head,hair,{anchor:V(x,.03-(Math.abs(off)*.012),-.126),points:p,widths:[.032,.050+.001*(count-Math.abs(off)),.051,.039,.017,.002],flat:style==='silver-curls'?.78:.54,twist:off*.13,index:k}));
  }
  if(style==='silver-curls'||style==='silver-long'){
   // A broad S-wave falls over the shoulder, not as six identical straight ropes.
   const s=style==='silver-curls'?-1:1,anchor=V(s*.126,.037,-.014);
   hairs.push(hangingLock(head,hair,{anchor,points:[V(0,.03,0),V(s*.085,-.19,.115),V(s*.035,-.37,.206),V(s*.100,-.56,.235),V(s*.022,-.79,.258),V(s*.075,-1.03,.22)],widths:[.031,.057,.061,.048,.030,.003],flat:.80,twist:s*.50,face:true,index:count}));
  }
  if(id==='Averroes'||id==='Hilbert'||id==='Volta')for(let side of [-1,1]){
   // Slender face-framing tapes leave the face visible and end at unequal heights.
   hairs.push(hangingLock(head,hair,{anchor:V(side*.152,.025,.02),points:[V(0,0,0),V(side*.03,-.20,.045),V(side*.055,-.48,.13),V(side*.03,-.83+.07*side,.17)],widths:[.013,.028,.023,.004],flat:.57,face:true,index:count+side}));
  }
 } else if(id==='Beauvoir'||id==='Copernicus'){
  // A short tapered tail under the formal high knot.
  hairs.push(hangingLock(head,hair,{anchor:V(0,.08,-.14),points:[V(0,.02,0),V(.015,-.22,-.035),V(-.052,-.47,-.085),V(.038,-.67,-.135)],widths:[.032,.060,.045,.002],flat:.62,index:0}));
 }
 hairOrnaments(head,d,person);
 return hairs;
}

// Merge only adjacent static meshes within the same articulated bone and the
// same material. Preserve independent limbs, eyes, hair locks, and dress pivots.
// The CPU proxy is merged separately from reduced geometry, avoiding expensive
// high-detail triangles in the software renderer and preserving real 3D depth.
const cpuProxyCache=new WeakMap();
function reducedGeometry(g){
 if(cpuProxyCache.has(g))return cpuProxyCache.get(g);
 const p=g.parameters||{};let r=g;
 if(g.type==='SphereGeometry')r=new T.SphereGeometry(p.radius,10,7);
 else if(g.type==='CylinderGeometry')r=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,10,1,p.openEnded);
 else if(g.type==='ConeGeometry')r=new T.ConeGeometry(p.radius,p.height,8,1,p.openEnded);
 else if(g.type==='TorusGeometry')r=new T.TorusGeometry(p.radius,p.tube,4,16);
 else if(g.type==='LatheGeometry')r=new T.LatheGeometry(p.points,10);
 else if(g.type==='TubeGeometry')r=new T.TubeGeometry(p.path,Math.min(p.tubularSegments,7),p.radius,4,p.closed);
 cpuProxyCache.set(g,r);return r;
}
function mergeLocalGeometry(objects,software=false){
 const pieces=objects.map(o=>{
  o.updateMatrix();
  const base=software?(o.userData.softwareGeometry||reducedGeometry(o.geometry)):o.geometry;
  const g=base.clone();g.applyMatrix4(o.matrix);return g;
 });
 const out=new T.BufferGeometry(),keys=Object.keys(pieces[0].attributes);
 for(const key of keys){
  const count=pieces.reduce((n,g)=>n+g.attributes[key].array.length,0),buf=new Float32Array(count);let off=0;
  for(const g of pieces){buf.set(g.attributes[key].array,off);off+=g.attributes[key].array.length;}
  out.setAttribute(key,new T.Float32BufferAttribute(buf,pieces[0].attributes[key].itemSize));
 }
 let n=0,v=0;const len=pieces.reduce((sum,g)=>sum+(g.index?.count||g.attributes.position.count),0),indices=new Uint32Array(len);
 for(const g of pieces){
  if(g.index){for(let i=0;i<g.index.count;i++)indices[n++]=g.index.array[i]+v;}
  else for(let i=0;i<g.attributes.position.count;i++)indices[n++]=i+v;
  v+=g.attributes.position.count;
  g.dispose();
 }
 out.setIndex(new T.BufferAttribute(indices,1));out.computeBoundingSphere();return out;
}
function compactRigMeshes(root){
 function visit(group){
  for(const child of [...group.children])if(!child.isMesh&&child.children?.length)visit(child);
  const buckets=new Map();
  for(const o of group.children){
   if(!o.isMesh||o.userData.faceSurface||Array.isArray(o.material)||!o.visible)continue;
   const low=o.userData.softwareGeometry||reducedGeometry(o.geometry);
   const attrs=g=>Object.keys(g.attributes).sort().map(k=>k+g.attributes[k].itemSize).join(',');
   const key=o.material.uuid+':'+attrs(o.geometry)+':'+attrs(low);
   if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);
  }
  for(const objects of buckets.values()){
   if(objects.length<3)continue;
   const g=mergeLocalGeometry(objects,false),proxy=mergeLocalGeometry(objects,true),o=mesh(group,g,objects[0].material);
   o.userData.softwareGeometry=proxy;o.userData.compactBoneMeshes=objects.length;
   if(objects.some(a=>a.userData.hairLock))o.userData.hairLock=true;
   if(objects.some(a=>a.userData.drapery))o.userData.drapery=true;
   objects.forEach(a=>a.removeFromParent());
  }
 }
 visit(root);
}

export function makeCharacterRig(person){
 const d=designs[person.id]||designs.Lead,body=new T.Group(),guest=person.id==='Jakub (guest)';
 const open=person.id==='Fermat'||person.id==='Hume'||person.id==='Darwin',short=person.id==='Fermat';
 const skin=mat(d.skin),hair=hairMaterial(d.hair),gold=mat(d.trim);
 const robe=atlasSilk(person,cloth(d.skirt,d.trim,guest?0:1)),
       outer=cloth(d.outer,d.trim,guest?0:1),
       sash=cloth(d.sash,d.trim,guest?0:1),
       lining=cloth(d.trim,d.outer,0);
 const {lower,drapes}=makeSkirt(body,d,{guest,short,robe,outer,sash,lining});
 makeTorso(body,d,{open,guest,person,outer,sash,lining,gold,skin});
 const shape=SHAPES_BY_PERSON[person.id]||'oval',head=new T.Group();
 head.position.y=2.221;head.scale.set(.91,.935,.91);body.add(head);
 const key='head:'+shape,loKey=key+':cpu';
 if(!geom.has(key))geom.set(key,headGeometry(shape));
 if(!geom.has(loKey))geom.set(loKey,headGeometry(shape,{sides:28,levels:23}));
 const face=mesh(head,geom.get(key),faceMaterial(d.skin,shape,d.style));
 face.userData.softwareGeometry=geom.get(loKey);face.userData.faceSurface=true;
 const {eyeStates,mouthStates}=makeFacialFeatures(head,person,d,shape),hairs=makeHair(head,d,hair,person);
 const arms=[],elbows=[];
 for(const side of [-1,1]){
  const arm=new T.Group();arm.position.set(side*.28,1.91,0);arm.rotation.z=side*.19;body.add(arm);arms.push(arm);
  const elbow=new T.Group();elbow.position.y=-.34;arm.add(elbow);elbows.push(elbow);
  makeSleeve(arm,elbow,side,d,{open,guest,person,outer,lining,skin});
 }
 const {legs,knees}=makeLegs(body,skin,d,short,guest);
 compactRigMeshes(body);
 return {body,head,arms,elbows,legs,knees,hairs,lower,design:d,drapes,eyeStates,mouthStates,face,shape};
}
export function poseCharacterRig(rig,{phase,now=phase,moving=false,flying=false,dancing=false,talking=false,vowing=false,speaker=false,speechAmount=0,looking=false,age=0,i=0}={}){
 const t=phase??0,clock=now??t,walk=Math.sin(t*7.5+i),other=Math.cos(t*7.5+i),tilt=flying?.12:moving?.027:0;
 rig.body.rotation.x=tilt;rig.body.rotation.z=dancing?Math.sin(t*3)*.07:moving?walk*.012:0;
 rig.body.position.y+=moving?.020*Math.abs(other):0;
 rig.head.rotation.y=looking?Math.sin(t*.9)*.26:talking?.07*Math.sin(t*1.15):0;
 rig.head.rotation.x=vowing?-.04:talking?.035*Math.sin(t*2.2):0;
 rig.arms.forEach((arm,k)=>{const s=k===0?-1:1,op=k===0?1:-1;arm.rotation.z=s*(flying?.92:dancing?.49:talking?.27:.16)+.028*Math.sin(t*2.3+k);arm.rotation.x=moving?op*walk*.30:dancing?.20*Math.sin(t*3+k):talking?-.16+.12*Math.sin(t*3+k):.018*Math.sin(t*1.9+k);rig.elbows[k].rotation.x=flying?-.18:moving?-.11-.12*Math.max(0,op*walk):talking?-.32-(speaker?.28:0)+.16*Math.sin(t*2.8+k):-.04;if(vowing){arm.rotation.z=s*.13;arm.rotation.x=-.58-.04*Math.sin(t*2.1);rig.elbows[k].rotation.x=-.33;}});
 rig.legs.forEach((leg,k)=>{const s=k===0?1:-1;leg.rotation.x=flying?.10+Math.sin(t*2+k)*.10:moving?s*walk*.23:0;rig.knees[k].rotation.x=moving?Math.max(0,-s*walk)*.33:flying?.18:0;});
 // Independently tapered locks respond at their roots with differing phases.
 // Their silhouettes separate gently in flight instead of rotating a single block.
 rig.hairs.forEach((h,k)=>{const amount=h.userData.hairFlutter??1,index=h.userData.lockIndex??k;h.rotation.z=amount*Math.sin(clock*1.8+i+index*.93)*(flying?.10:.036);h.rotation.x=amount*(flying?.17+.070*Math.sin(clock*1.35+index*.76):.026*Math.sin(clock*1.1+index));});
 rig.lower.rotation.y=moving?walk*.025:dancing?Math.sin(t*3)*.035:0;rig.lower.rotation.z=flying?.035*Math.sin(t*2.2):0;
 rig.drapes?.forEach((panel,k)=>{const s=panel.userData.drapeIndex??(k%2?1:-1);panel.rotation.y=(flying?.065:moving?.024:.008)*Math.sin(t*(flying?2.1:4.7)+k*1.8);panel.rotation.z=(flying?.044:moving?.018:.007)*Math.sin(t*2.5+k*1.2)*Math.sign(s);panel.rotation.x=flying?.075+.031*Math.sin(t*2.0+k):moving?.01*Math.sin(t*4.5+k):0;});
 // A brief deterministic blink; both lashes conform to the front head surface.
 const blink=((clock+i*.47)%5.1+5.1)%5.1,closed=blink>4.91&&blink<5.055;
 rig.eyeStates?.forEach(eye=>{eye.open.visible=!closed;eye.closed.visible=closed;});
 const mouth=speaker?Math.round(5*limit01(speechAmount)):0;
 rig.mouthStates?.forEach((shape,k)=>{const active=k===mouth;shape.visible=active;if(active&&!shape.parent)rig.head.add(shape);else if(!active&&shape.parent)shape.removeFromParent();});
}
