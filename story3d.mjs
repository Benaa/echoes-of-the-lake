// Camera choreography and actors for the documentary, using the game's own
// true 3-D meshes, lighting, terrain, and CPU/GPU render paths.
// All pre-game scenes are explicitly symbolic reconstructions.
import {cast} from './core.mjs?v=10';
import {speechAmountAt} from './speech-envelope.mjs?v=10';
export const STORY_GUEST={id:'Jakub (guest)',name:'',i:17,guest:true,color:'#ab657c'};
export const STORY_CAST=[...cast,STORY_GUEST];
const P=(id,x,z,activity='idle',heading=0)=>({id,x,z,activity,heading});
const wedding=[
 P('Hooke',-1.6,5.8,'dance',Math.PI/2),P('Averroes',1.6,5.8,'dance',-Math.PI/2),
 P('Jakub (guest)',5.7,7.8,'look',-.4),P('Lead',0,2.7,'talk',0),
 P('Bohr',-4.8,3.5,'talk',.4),P('Volta',5.0,3.6,'talk',-.3),
 P('Beauvoir',-7.9,6.1,'dance',.5),P('Faraday',8.2,6.1,'dance',-.5),
 P('Turing',-10.1,8.5,'look',.5),P('Darwin',10.2,8.4,'look',-.5),
 P('Fermat',-11.8,4.9,'look',.7),P('Hilbert',11.7,4.9,'look',-.7),
 P('Laplace',-4.65,8.2,'dance',.45),P('Linnaeus',-2.0,9.5,'talk',1),
 P('Hume',1.6,9.6,'talk',-1),P('Russell',3.65,10.1,'look',-.45),
 P('Popper',-6.1,10.5,'look',.35),P('Copernicus',9.6,10.5,'talk',-.3)
];
export const STORY_SCENES=[
 {actors:[P('Lead',0,5.6,'talk'),P('Volta',-3.1,5.1,'look',.7),P('Bohr',3.1,5.4,'look',-.7),P('Hilbert',.4,2.5,'idle')],focus:[0,1.65,5.1],wide:[.2,6.4,18.3],arc:.42},
 {actors:[P('Volta',-1.6,6.0,'talk'),P('Lead',1.7,5.9,'talk',-.6),P('Faraday',4.4,4.6,'look',-.6),P('Darwin',-4.5,4.1,'look',.6)],focus:[0,1.75,5.8],wide:[6.5,5.4,16.9],arc:-.45},
 {actors:[P('Laplace',0,5.9,'talk'),P('Beauvoir',-3.2,6.5,'dance',.6),P('Faraday',3.2,6.5,'dance',-.6),P('Hume',-5.0,4.0,'talk',.8),P('Russell',5.3,4.2,'talk',-.8),P('Volta',-.4,2.6,'look')],focus:[0,1.5,5.0],wide:[.1,7.8,21.5],arc:.44},
 {actors:[P('Lead',-1.5,5.5,'talk'),P('Hume',1.2,4.6,'look',-.6),P('Turing',3.8,5.8,'look',-.7),P('Bohr',-4.1,5.5,'look',.7)],focus:[-.1,1.6,5.4],wide:[-7,5.9,16.5],arc:.48},
 {actors:[P('Lead',0,6.0,'talk'),P('Hooke',-3.2,5.8,'look',.7),P('Averroes',3.2,5.7,'look',-.7)],focus:[0,1.8,6],wide:[.7,4.7,14.7],arc:.28},
 {actors:wedding,focus:[0,1.7,6.4],wide:[.1,9.0,24.5],arc:-.42},
 {actors:[P('Hilbert',1.6,5.6,'talk'),P('Averroes',-1.7,5.7,'talk',.7),P('Copernicus',4.9,4.9,'look',-.6),P('Lead',-4.7,3.8,'look',.6),P('Volta',0,1.8,'idle')],focus:[0,1.65,5],wide:[7.0,6.1,18.4],arc:.48},
 {actors:[],focus:[0,2.4,3.7],wide:[10.0,13.2,31],arc:.53}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=x=>x*x*(3-2*x);
const xyz=(a)=>({x:a[0],y:a[1],z:a[2]});
const blend=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
const pick=(id)=>STORY_CAST.findIndex(a=>a.id===id);
export function storyFrame(chapter,progress,cue,cueProgress=0,local=0,reduced=false){
 const scene=STORY_SCENES[chapter]||STORY_SCENES[0],p=clamp(progress,0,1);
 let focus=[...scene.focus],wide=[...scene.wide],cameraActor=cue?.actor||'';
 // The visiting scientist appears only in the wedding, and is framed briefly
 // as the factual narration mentions visitors in its final sentences.
 if(chapter===5&&cue?.kind==='fact'&&cueProgress>=.5841&&cueProgress<.6819)cameraActor=STORY_GUEST.id;
 const subject=scene.actors.find(a=>a.id===cameraActor);
 const vow=chapter===5&&cue?.kind==='excerpt'&&cue?.actor==='Hooke';
 if(vow){focus=[0,1.9,5.8];wide=[.30,2.65,1.15];}
 else if(subject){
  // A medium close-up rather than a static distant shot. During a spoken cue
  // the camera pushes in gradually and holds the face, robe, and nameplate.
  const shift=Math.sin(local*.22+chapter)*.24;
  focus=[subject.x,2.01,subject.z];
  const off=subject.id===STORY_GUEST.id?.25:chapter%2===0?.73:-.73;
  const dolly=reduced?0:smooth(clamp(cueProgress,0,1))*.29;
  wide=[subject.x+off+shift,2.65,subject.z+3.55-dolly];
 }else if(!reduced){
  const dx=wide[0]-focus[0],dz=wide[2]-focus[2],d=Math.hypot(dx,dz),a=Math.atan2(dx,dz)+(smooth(p)-.5)*scene.arc;
  wide=[focus[0]+Math.sin(a)*d,wide[1]+.45*Math.sin(p*Math.PI),focus[2]+Math.cos(a)*d];
 }
 const avatars=scene.actors.map((a,i)=>{
  const idx=pick(a.id),speaking=!cue?.silent&&cue?.actor===a.id;
  const phase=reduced?0:local;
  const talk=!!speaking,speechAmount=talk&&!reduced?speechAmountAt(chapter,local):0,act=talk?'talk':a.activity;
  const offset=a.activity==='dance'&&!reduced&&!speaking?.12*Math.sin(local*.72+i*1.6):0;
  let heading=a.heading;
  if(speaking||subject?.id===a.id)heading=Math.atan2(wide[0]-a.x,wide[2]-a.z);
  else if(act==='dance'&&!reduced)heading+=Math.sin(local*.55+i)*.12;
  if(vow&&['Hooke','Averroes'].includes(a.id))return {i:idx,x:a.id==='Hooke'?-.76:.76,z:5.8,y:0,heading:a.id==='Hooke'?Math.PI/2:-Math.PI/2,activity:'vow',moving:false,phase,speaking:talk,speechAmount};
  if(vow&&a.id==='Lead')return {i:idx,x:-3.2,z:3.1,y:0,heading:1.1,activity:'look',moving:false,phase,speaking:false};
  return {i:idx,x:a.x+offset,z:a.z,y:0,heading,activity:act,moving:false,phase,speaking:talk,speechAmount};
 });
 return {avatars,cameraPosition:xyz(wide),cameraTarget:xyz(focus),focus:{x:focus[0],z:focus[2]}};
}
export function createStoryDirector(host,{onFallback=()=>{}}={}){
 const surface=document.createElement('div');surface.className='el-three-stage';surface.hidden=true;
 const canvas=document.createElement('canvas'),overlay=document.createElement('canvas');
 canvas.className='el-three-canvas';overlay.className='el-three-overlay';
 canvas.setAttribute('aria-hidden','true');overlay.setAttribute('aria-hidden','true');
 surface.append(canvas,overlay);host.append(surface);
 const context=overlay.getContext('2d',{alpha:true});
 let renderer=null,ready=false,disposed=false,failed=false,observer=null,width=0,height=0,prevWall=0,lastChapter=-1,previous=null;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 const resize=()=>{
  if(!renderer||disposed)return;
  const box=host.getBoundingClientRect();
  const nativeW=Math.max(160,Math.round(box.width)),nativeH=Math.max(120,Math.round(box.height));
  const reduction=renderer.mode==='software'?Math.min(1,980/nativeW,580/nativeH):1;
  const w=Math.round(nativeW*reduction),h=Math.round(nativeH*reduction);
  if(w===width&&h===height)return;
  width=w;height=h;
  const d=renderer.mode==='gpu'?Math.min(devicePixelRatio||1,1.35):1;
  overlay.width=Math.round(w*d);overlay.height=Math.round(h*d);
  context.setTransform(d,0,0,d,0,0);
  renderer.resize(w,h);
 };
 const fallback=err=>{if(disposed||failed)return;failed=true;surface.hidden=true;renderer?.dispose();renderer=null;onFallback(err);};
 // Importing dynamically keeps article/voice data usable in Node tests and
 // avoids initializing any WebGL scene before the user presses Play.
 import('./world3d.mjs?v=10').then(async ({createWorldRenderer})=>{
  if(disposed)return;renderer=createWorldRenderer({canvas,overlay:context,cast:STORY_CAST,locations:[],detail:true});resize();await renderer.ready;if(disposed)return;ready=true;
  if(typeof ResizeObserver==='function'){observer=new ResizeObserver(resize);observer.observe(host);}
 }).catch(fallback);
 function render(chapter,p,cue,cueProgress,local,playing,globalTime=0){
  if(!renderer||!ready||disposed||failed)return false;
  const now=performance.now();
  const changed=chapter!==lastChapter;
  const minInterval=renderer.mode==='software'?100:33;
  const frame=storyFrame(chapter,p,cue,cueProgress,local,reduced);
  if(!changed&&!playing&&previous&&previous.globalTime===globalTime)return true;
  if(!changed&&playing&&now-prevWall<minInterval)return true;
  resize();
  let shot={...frame};
  const dt=prevWall?clamp((now-prevWall)/1000,0,.4):.04;
  // Ease between the wide composition and active-speaker close-ups. Chapter
  // boundaries and user seeks are deliberate cuts.
  if(!changed&&previous&&Math.abs(globalTime-previous.globalTime)<2&&!reduced){
   const f=1-Math.exp(-dt*2.7);
   for(const k of ['cameraPosition','cameraTarget'])shot[k]=xyz(blend(Object.values(previous[k]),Object.values(frame[k]),f));
  }
  try{
   renderer.render({avatars:shot.avatars,now:globalTime,playing:false,g:{x:shot.focus.x,z:shot.focus.z,y:0,flight:false},camX:shot.focus.x,camZ:shot.focus.z,camY:0,view:{yaw:0,pitch:.32,distance:11},effect:null,translate:k=>k,dt,storyMode:true,cameraPosition:shot.cameraPosition,cameraTarget:shot.cameraTarget});
   surface.hidden=false;prevWall=now;lastChapter=chapter;previous={...shot,globalTime};return true;
  }catch(e){fallback(e);return false;}
 }
 return {render,dispose(){disposed=true;observer?.disconnect();renderer?.dispose();renderer=null;surface.remove();},get mode(){return renderer?.mode||'loading';}};
}

