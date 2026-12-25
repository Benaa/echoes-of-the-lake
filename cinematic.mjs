// A high-detail original illustrated stage with perspective-aware animated characters.
// This remains fully playable without WebGL or hardware acceleration.
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const pic=(url)=>{const a=new Image();a.src=url;return a};
const TAU=Math.PI*2;
const paletteHue='#39a394';
const rgba=(hex)=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
export function makeCinematic({ctx,cast,locations}){
 const terrace=pic('art/faithful-terrace.jpg'),pavilion=pic('art/faithful-pavilion.jpg'),landscape=terrace,avatar=pic('art/faithful-avatars.webp'),backs=pic('art/faithful-backs.webp'),bird=pic('art/faithful-crane.webp');
 const sprites=new Map();let W=1,H=1,sceneX=0,sceneY=0,sceneW=1,sceneH=1,mode='terrace';
 let lastCamX=0,lastCamZ=4;
 const ready=()=>terrace.complete&&terrace.naturalWidth>0&&pavilion.complete&&pavilion.naturalWidth>0&&avatar.complete&&avatar.naturalWidth>0&&backs.complete&&backs.naturalWidth>0;
 // Distinct costumes and hair silhouettes; colour choices are interpretive except the documented red/gold Answer costume.
 const types=[3,0,1,3,0,1,2,2,3,1,2,0,3,1,0,3,2];
 const frontBounds=[[40,30,330,891],[410,25,350,894],[810,28,345,895],[1230,25,365,894]];
 const backBounds=[[60,30,320,895],[448,20,325,900],[854,20,340,900],[1245,20,350,900]];
 function buildSprite(i,back=false){
  const key=i+':'+back;if(sprites.has(key))return sprites.get(key);
  const a=cast[i],type=types[i],img=back&&backs.naturalWidth?backs:avatar;
  const [sx,sy,sw,sh]=(back&&backs.naturalWidth?backBounds:frontBounds)[type];
  const c=document.createElement('canvas');c.width=Math.round(sw*.60);c.height=Math.round(sh*.60);const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,sx,sy,sw,sh,0,0,c.width,c.height);
  const p=g.getImageData(0,0,c.width,c.height),arr=p.data;let [r1,g1,b1]=rgba(a.color),lum=.2126*r1+.7152*g1+.0722*b1,norm=lum||1;
  for(let n=0;n<arr.length;n+=4){if(arr[n+3]<8)continue;let y=Math.floor(n/4/c.width);if(y<c.height*.25)continue;let r=arr[n],gg=arr[n+1],b=arr[n+2];
   const light=.2126*r+.7152*gg+.0722*b;let t=(type===2?.08:type===1?.15:.27)*cap((Math.max(r,gg,b)-Math.min(r,gg,b))/24,0,1);
   // Preserve the model's original silhouette, shading and embroidered detail.
   arr[n]=cap(r*(1-t)+r1/norm*light*t,0,255);arr[n+1]=cap(gg*(1-t)+g1/norm*light*t,0,255);arr[n+2]=cap(b*(1-t)+b1/norm*light*t,0,255);
  }
  g.putImageData(p,0,0);sprites.set(key,c);return c;
 }
 function resize(w,h){W=w;H=h}
 function extent(camX,camZ){
  const mobile=W/H<1.10;
  let S=mobile?W/1672:Math.max(W/1672,H/941);
  if(!mobile)S*=1.055;
  sceneW=1672*S;sceneH=941*S;
  sceneX=(W-sceneW)/2-(mobile?0:cap(camX*1.9,-28,28));
  sceneY=mobile?(H-sceneH)*.51:(H-sceneH)/2-(camZ-4)*.20;
 }
 function stage(x,z,y=0){
  let d=cap((z+11)/23,0,1.13);
  const px=sceneX+sceneW*(.50+(x-lastCamX*.35)/16*(.26+.19*d));
  const py=sceneY+sceneH*(.575+.36*d)-sceneH*y*.057;
  const h=sceneH*(.11+.285*d*d);
  return {x:px,y:py,h,d};
 }
 function pointForScreen(x,y){
  let d=cap(((y-sceneY)/sceneH-.575)/.36,0,1.13);
  return {x:cap(((x-sceneX)/sceneW-.5)*16/(.26+.19*d)+lastCamX*.35,-25,25),z:cap(d*23-11,-11,20)};
 }
 function label(x,y,s,size=13,color='#fff4d8'){
  ctx.font='500 '+size+'px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.strokeStyle='#182a26db';ctx.strokeText(s,x,y);ctx.fillStyle=color;ctx.fillText(s,x,y)
 }
 function glow(x,y,r,alpha){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,209,111,'+alpha+')');g.addColorStop(.3,'rgba(255,170,55,'+alpha*.5+')');g.addColorStop(1,'#ff912900');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 function ring(x,y,r,opacity){ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle='#d9f3dd';ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(x,y,r,r*.18,0,0,TAU);ctx.stroke();ctx.restore()}
 function crane(t){
  let x=sceneX+sceneW*(.5+.40*Math.sin(t*.17)),y=sceneY+sceneH*(.20+.035*Math.sin(t*.86));
  if(bird.complete&&bird.naturalWidth){
    const fromLeft=Math.cos(t*.17)>0;const phase=.5+.5*Math.sin(t*5.1);const size=sceneW*(.18+.08*(.5+.5*Math.sin(t*.09)));const ih=size*.667;
    ctx.save();ctx.translate(x,y);if(!fromLeft)ctx.scale(-1,1);
    ctx.globalAlpha=phase;ctx.drawImage(bird,0,0,600,400,-size/2,-ih*.65,size,ih);
    ctx.globalAlpha=1-phase;ctx.drawImage(bird,600,0,600,400,-size/2,-ih*.56,size,ih);
    ctx.restore();return
  }
  const s=sceneH*.047;ctx.save();ctx.translate(x,y);if(Math.cos(t*.17)<0)ctx.scale(-1,1);
  ctx.strokeStyle='#272e2a99';ctx.fillStyle='#fffbec';ctx.lineWidth=1;
  const wingPhase=Math.sin(t*5.1),a=wingPhase*.78;
  ctx.beginPath();ctx.ellipse(0,0,s*.61,s*.18,-.09,0,TAU);ctx.fill();ctx.stroke();
  for(let side of [-1,1]){ctx.beginPath();ctx.moveTo(-s*.14,0);ctx.quadraticCurveTo(-s*.55,side*s*.78*(1+.4*a),-s*1.32,side*s*.30*(1+.5*a));ctx.lineTo(-s*.7,side*s*.15);ctx.quadraticCurveTo(-s*.26,side*s*.06,0,0);ctx.closePath();ctx.fill();ctx.fillStyle='#263a37';ctx.beginPath();ctx.moveTo(-s*1.32,side*s*.30*(1+.5*a));ctx.lineTo(-s*.86,side*s*.38*(1+.2*a));ctx.lineTo(-s*.74,side*s*.17);ctx.closePath();ctx.fill();ctx.fillStyle='#fffbec'}
  ctx.lineWidth=s*.095;ctx.strokeStyle='#faf9e9';ctx.beginPath();ctx.moveTo(s*.37,0);ctx.quadraticCurveTo(s*.7,-s*.2,s*.98,-s*.13);ctx.stroke();ctx.fillStyle='#f8efd9';ctx.beginPath();ctx.ellipse(s*1.03,-s*.13,s*.14,s*.10,0,0,TAU);ctx.fill();ctx.strokeStyle='#c19b66';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(s*1.15,-s*.13);ctx.lineTo(s*1.44,-s*.12);ctx.stroke();ctx.restore()
 }
 function animateArt(now){
  const mobile=W/H<1.10;
  if(mobile&&landscape.complete&&landscape.naturalWidth){let s=Math.max(W/landscape.naturalWidth,H/landscape.naturalHeight);ctx.drawImage(landscape,(W-landscape.naturalWidth*s)/2,(H-landscape.naturalHeight*s)/2,landscape.naturalWidth*s,landscape.naturalHeight*s)}
  ctx.drawImage(mode==='pavilion'?pavilion:terrace,sceneX,sceneY,sceneW,sceneH);
  // The actual source world uses soft mist and round paper lanterns.
  if(mode==='terrace'){
    for(let i=0;i<35;i++){let xx=sceneX+sceneW*(.015+.96*((i*17%43)/43));let yy=sceneY+sceneH*(.433+.085*((i*7%43)/43));if((xx-sceneX)/sceneW>.20&&(xx-sceneX)/sceneW<.30|| (xx-sceneX)/sceneW>.83&&(xx-sceneX)/sceneW<.93)continue;ring(xx+Math.sin(now*.33+i)*sceneW*.006,yy,sceneW*(.005+(i%7)*.0015),.05+.12*(.5+.5*Math.sin(now*1.4+i*1.17)))}
  }
  ctx.save();ctx.globalCompositeOperation='screen';
  let lights=mode==='pavilion'?[[.045,.33],[.956,.32],[.307,.275],[.44,.276],[.56,.277],[.69,.274]]:[[.238,.05],[.887,.055]];
  for(const [x,y] of lights)glow(sceneX+sceneW*x,sceneY+sceneH*y,sceneH*.08,.14+.055*Math.sin(now*.9+x*29));ctx.restore();
  if(mode==='terrace')crane(now);
 }
 const prev=new Map();
 function drawAvatar(n,g,now,playing,effect){
   const a=cast[n.i],flying=!!(playing&&n.player&&g.flight);
   const dancing=!!playing&&(n.activity==='dance'||(effect?.until>now&&effect.action==='dance'&&(n.player||effect.npc===n.i)));
   const talking=!!playing&&n.activity==='talk';
   const old=prev.get(n.i),dt=old?cap(now-old.time,0,.1):0;
   // Compare world positions (not projected screen coordinates) so camera easing cannot
   // make perfectly still characters walk or switch directions.
   const inferredSpeed=old&&dt>0?Math.hypot(n.x-old.x,n.z-old.z)/dt:0;
   const moving=!!playing&&!flying&&(typeof n.moving==='boolean'?n.moving:inferredSpeed>.12);
   const smoothing=1-Math.exp(-dt*7);
   const motion=playing?(old?.motion??0)+((moving?1:0)-(old?.motion??0))*smoothing:0;
   const dance=playing?(old?.dance??0)+((dancing?1:0)-(old?.dance??0))*smoothing:0;
   const talk=playing?(old?.talk??0)+((talking?1:0)-(old?.talk??0))*smoothing:0;
   const heading=Number.isFinite(n.heading)?n.heading:old?.heading??0;
   const phase=Number.isFinite(n.phase)?n.phase:now;
   const altitude=Number.isFinite(n.y)?n.y:n.player&&Number.isFinite(g.y)?g.y:flying?3.5+Math.sin(now*1.7)*.2:0;
   const p=stage(n.x,n.z,altitude),shadow=stage(n.x,n.z);
   // One coherent sprite orientation per role. No frame-by-frame left/right mirroring.
   // In the selection menu everybody faces the audience, perfectly still.
   const sprite=buildSprite(n.i,!!(playing&&n.player));
   prev.set(n.i,{x:n.x,z:n.z,time:now,motion,dance,talk,heading});
   const bob=playing?(Math.sin(phase*6.6+n.i)*p.h*.009*motion+Math.sin(phase*3.2+n.i)*p.h*.003*dance):0;
   const sway=playing?(Math.sin(phase*5.2+n.i)*.013*motion+Math.sin(phase*2.6+n.i)*.047*dance+Math.sin(phase*2.0+n.i)*.019*talk):0;
   let h=p.h*(n.player?1.16:1),wid=h*sprite.width/sprite.height;
   // Very subtle, continuous foreshortening while walking; the character never flips.
   if(playing&&!n.player)wid*=1-.06*motion*Math.abs(Math.sin(heading));
   ctx.save();ctx.translate(shadow.x,shadow.y);
   let grad=ctx.createRadialGradient(0,0,0,0,0,wid*.42);grad.addColorStop(0,'#1b281b95');grad.addColorStop(.55,'#1b281b40');grad.addColorStop(1,'#1b281b00');ctx.scale(1,.22);ctx.fillStyle=grad;ctx.fillRect(-wid*.42,-wid*.42,wid*.84,wid*.84);ctx.restore();
   if(n.player){ctx.save();ctx.strokeStyle='#fff0b7';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(shadow.x,shadow.y+1,wid*.38,wid*.075,0,0,TAU);ctx.stroke();ctx.restore()}
   ctx.save();ctx.translate(p.x,p.y+bob);ctx.rotate(sway);
   ctx.drawImage(sprite,-wid*.50,-h,wid,h);ctx.restore();
   label(p.x,p.y-h-8,a.name,n.player?16:12,n.player?'#ffe9b0':'#fff5dc');
 }
 function draw({avatars,now,playing,g,camX,camZ,effect,translate}){
  if(!ready())return false;
  lastCamX=camX;lastCamZ=camZ;extent(camX,camZ);ctx.clearRect(0,0,W,H);animateArt(now);
  for(const n of avatars){const p=stage(n.x,n.z);if(p.x<sceneX-sceneW*.06||p.x>sceneX+sceneW*1.06)continue;drawAvatar(n,g,now,playing,effect)}
  if(playing){
   for(const loc of locations){const p=stage(loc.x,loc.z);label(p.x,p.y+10,translate(loc.id),12,'#ffe9bc')}
   if(effect?.until>now){const n=avatars.find(a=>a.i===effect.npc);if(n){let p=stage((n.x+g.x)/2,(n.z+g.z)/2,2.1),t=3-(effect.until-now);for(let i=0;i<19;i++){let a=i*2.399963+t*.8,r=(8+t*21)*(1+i%3*.15);glow(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.55,7,Math.max(0,.70*(1-t/3)))}label(p.x,p.y-22-t*8,translate({meet:'met',gift:'gifted',wedding:'married',dance:'danced'}[effect.action]),17,'#ffe5af')}}
  }
  // Vignetting preserves legibility without flattening the warm scene.
  const v=ctx.createRadialGradient(W/2,H*.54,H*.24,W/2,H*.54,Math.max(W,H)*.70);v.addColorStop(0,'transparent');v.addColorStop(1,'#1a2a2630');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  return true;
 }
 return {resize,draw,pointForScreen,ready,setMode(next){mode=next==='pavilion'?'pavilion':'terrace'},get mode(){return mode}};
}
