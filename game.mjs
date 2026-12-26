import {cameraBehind} from './collision.mjs?v=10';
import {createWorldRenderer} from './world3d.mjs?v=10';
import {createNpcSimulation} from './npc.mjs?v=10';
import {mountStory} from './story.mjs?v=10';import {createPlayCounter} from './counter.mjs';import {COUNTER_ENDPOINT} from './counter-config.mjs';
import {cast,locations,newGame,advance,timeTravel,act,poem,age,moveRelative,toggleFlight,flightBounds,limit} from './core.mjs?v=10';import {dict,tr,caseText} from './i18n.mjs?v=10';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],c=$('#world'),ctx=c.getContext('2d');const readPref=(k,f)=>{try{return localStorage.getItem(k)??f}catch{return f}};const savePref=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};let lang=readPref('echo-lang','cs');if(!dict[lang])lang='cs';let selected=cast.findIndex(a=>a.id===readPref('echo-character','Lead'));if(selected<0)selected=0;let g=newGame(selected),playing=false,paused=false,near=-1,target=null,keys=new Set(),last=performance.now(),w=innerWidth,h=innerHeight,now=0,camX=0,camZ=4,camY=0,notice='',effect=null,poemIndex=0,answered=false,stage=0;
let story=null,playCount=null;
let world3d=null,active3d=false,sceneReady=false,sceneFailed=false,forceFrame=true;
const npcs=createNpcSimulation(cast);
const menuCamera={position:{x:0,y:8.5,z:24.5},target:{x:0,y:2.1,z:2.5}};
const view={yaw:.22,pitch:.28,distance:11};let followBehind=false;
function resetCamera(){view.yaw=followBehind?cameraBehind(g.heading):.22;view.pitch=.28;view.distance=w<680?12:11;}
function cameraButton(){const b=$('#cameraReset');b.setAttribute('aria-pressed',String(followBehind));b.setAttribute('aria-label',t(followBehind?'cameraFree':'cameraBehind'));b.title=t(followBehind?'cameraFree':'cameraBehind');b.textContent=followBehind?'◉':'◎';}
function toggleCamera(){followBehind=!followBehind;resetCamera();cameraButton();forceFrame=true;}
function refreshMode(){
 const label=$('#renderMode');label.hidden=!playing||!world3d;label.textContent=world3d?t(world3d.mode==='gpu'?'world3d':'software3d'):'';
}
const sceneMessages={
 cs:['Načítání 3D světa…','3D svět se nepodařilo načíst. Obnov stránku.'],
 en:['Loading the 3D world…','Could not load the 3D world. Reload the page.'],
 de:['3D-Welt wird geladen…','3D-Welt konnte nicht geladen werden. Lade die Seite neu.'],
 es:['Cargando el mundo 3D…','No se pudo cargar el mundo 3D. Recarga la página.']
};
function sceneStatus(){
 const status=$('#sceneStatus');status.hidden=sceneReady;status.textContent=sceneMessages[lang][sceneFailed?1:0];
 $('#start').disabled=!sceneReady;
}
async function bootWorld(){
 try{
  world3d=createWorldRenderer({canvas:$('#world3d'),overlay:ctx,cast,locations});
  world3d.resize(w,h);
  await world3d.ready;
  active3d=true;forceFrame=true;
 }catch(e){sceneFailed=true;sceneStatus();console.error('World initialization failed',e)}
}
function openScene(){
 if(sceneReady)return;
 sceneReady=true;document.body.dataset.sceneState='ready';sceneStatus();
}
$('#cameraReset').onclick=toggleCamera;$('#scenicToggle').onclick=()=>{document.body.classList.toggle('scenic');$('#scenicToggle').textContent=t(document.body.classList.contains('scenic')?'showUI':'hideUI')};
const t=k=>tr(lang,k);
function renderCount(){const el=$('#playCount');el.textContent=playCount===null?t('countPending'):t('played')+': '+new Intl.NumberFormat(lang).format(playCount);}
const counter=createPlayCounter({endpoint:COUNTER_ENDPOINT,onCount:n=>{playCount=n;renderCount()}});
function startStory(){
 if(story)return;const wasPaused=paused;keys.clear();paused=true;
 story=mountStory({host:document.body,lang,autoplay:true,onClose:()=>{story=null;paused=wasPaused;keys.clear();localize()}});
}
$('#storyStart').onclick=startStory;$('#storyFromGame').onclick=startStory;
function localize(){document.documentElement.lang=lang;$('#language').value=lang;$('#subtitle').textContent=t('subtitle');all('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));all('[data-aria-i]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.ariaI)));$('#caseText').replaceChildren(...caseText[lang].map(s=>Object.assign(document.createElement('p'),{textContent:s})));$('#pause').textContent=t(paused?'resume':'pause');$('#fly').textContent=t(g.flight?'land':'fly');refreshHUD();renderPoem(false);renderCount();story?.setLanguage(lang);refreshMode();$('#scenicToggle').hidden=!playing;$('#scenicToggle').textContent=t(document.body.classList.contains('scenic')?'showUI':'hideUI');sceneStatus();cameraButton()}
$('#language').addEventListener('change',e=>{lang=e.target.value;savePref('echo-lang',lang);localize()});
cast.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.dataset.index=i;b.setAttribute('aria-pressed',String(i===selected));const han=document.createElement('span');han.className='han';han.style.color=a.color;han.textContent=a.han;const lab=document.createElement('span');lab.textContent=a.id;const sub=document.createElement('small');sub.textContent=a.name;lab.append(sub);b.append(han,lab);b.addEventListener('click',()=>{selected=i;savePref('echo-character',a.id);all('#cast button').forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.index===i)))});$('#cast').append(b)});
$('#start').onclick=()=>{if(!sceneReady)return;g=newGame(selected);playing=true;paused=false;target=null;effect=null;notice='';npcs.reset();resetCamera();camX=g.x;camZ=g.z;camY=g.y;
 forceFrame=true;
 savePref('echo-character',cast[selected].id);$('#intro').hidden=true;$('#hud').hidden=false;$('#storyFromGame').hidden=false;void counter.recordStart({language:lang,character:cast[selected].id});localize()};

$('#change').onclick=()=>{document.body.classList.remove('scenic');$('#scenicToggle').hidden=true;playing=false;paused=false;target=null;keys.clear();forceFrame=true;npcs.reset();$('#intro').hidden=false;$('#hud').hidden=true;$('#storyFromGame').hidden=true;refreshMode()};
$('#pause').onclick=()=>{paused=!paused;keys.clear();$('#pause').textContent=t(paused?'resume':'pause')};
$('#aboutButton').onclick=()=>$('#about').showModal();all('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());$('#fly').onclick=()=>{if(!playing||paused)return;if(!toggleFlight(g)){notice='landWater';refreshHUD();return;}notice='';target=null;$('#fly').textContent=t(g.flight?'land':'fly');refreshHUD()};
$('#time').oninput=e=>{timeTravel(g,e.target.value);refreshHUD()};
const keymap={w:'up',a:'left',s:'down',d:'right',arrowup:'up',arrowleft:'left',arrowdown:'down',arrowright:'right',q:'turnLeft',r:'turnRight',' ':'rise',shift:'fall'};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!playing||story||document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;if(keymap[k]&&(k!==' '&&k!=='shift'||g.flight)){e.preventDefault();target=null;keys.add(keymap[k])}if(!e.repeat&&k==='e')interact('meet');if(!e.repeat&&k==='f')$('#fly').click();if(!e.repeat&&k==='h')$('#scenicToggle').click()});
addEventListener('keyup',e=>keys.delete(keymap[e.key.toLowerCase()]));addEventListener('blur',()=>keys.clear());all('[data-move]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);target=null;keys.add(b.dataset.move)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(b.dataset.move)))});
all('[data-act]').forEach(b=>b.onclick=()=>interact(b.dataset.act));
function interact(action){if(!playing||paused||story)return;if(near<0){notice='far';refreshHUD();return}if(act(g,near,action)){effect={action,npc:near,until:performance.now()/1000+3};notice={meet:'met',gift:'gifted',wedding:'married',dance:'danced'}[action]}else notice='noGift';refreshHUD()}
function refreshHUD(){if(!playing)return;let dialog=$('#gameDialogue');dialog.hidden=!effect||effect.until<=now;if(!dialog.hidden){dialog.textContent=cast[effect.npc].name+' · '+t('dialogueLabel')+': '+t({meet:'lineMeet',gift:'lineGift',dance:'lineDance',wedding:'lineWedding'}[effect.action])}$('#avatarName').textContent=cast[g.index].name;$('#yearLabel').textContent=t('year')+' '+Math.floor(g.year);$('#ageMeter').style.width=g.year/1.2+'%';$('#statsText').textContent=t('age')+' '+age(g)+' · '+t('coins')+' '+g.coins+' · '+t('rings')+' '+g.rings.length;$('#time').value=Math.floor(g.year);$('#timeValue').textContent=Math.floor(g.year);$('#nearName').textContent=near>=0?cast[near].name:t('far');$('#distance').textContent=near>=0?t('nearby'):'';all('[data-act]').forEach(b=>b.disabled=near<0||paused);$('#flightControls').hidden=!g.flight;$('#altitudeText').hidden=!g.flight;$('#altitudeText').textContent=t('altitude')+': '+g.y.toFixed(1)+' m';$('#notice').textContent=notice?t(notice):'';$('#quests').textContent='';[[g.meet.length>=3,'goal1',Math.min(g.meet.length,3)+'/3'],[g.gifts>0,'goal2',''],[g.rings.length>0,'goal3',''],[g.poems>0,'goal4','']].forEach(([ok,k,n])=>{let div=document.createElement('div');div.textContent=(ok?'✓':'○')+' '+t(k)+' '+n;$('#quests').append(div)})}
const verses=[['月照湖＿','水',['雲','水','山'],'moon · lake · water'],['花開＿下','月',['月','風','火'],'flower · moon'],['風過青＿','山',['聲','山','夜'],'wind · green mountains'],['＿映清波','影',['花','影','鳥'],'reflection · clear waves']];
function renderPoem(reset=true){if(reset){answered=false;$('#poemResult').textContent=''}const [line,correct,opts,hint]=verses[poemIndex%verses.length];$('#verse').textContent=line;$('#poemHint').textContent='★'.repeat(stage+1)+(stage>=2?'  '+t('hint'+(poemIndex%verses.length)):'')+(stage===4?' · '+correct:'');$('#modelStage').value=stage;let el=$('#answers');el.replaceChildren();opts.forEach(o=>{let b=document.createElement('button');b.textContent=o;b.disabled=answered;b.onclick=()=>{if(answered)return;if(o===correct){answered=true;poem(g,true);$('#poemResult').textContent=t('correct');renderPoem(false);refreshHUD()}else $('#poemResult').textContent=t('wrong')};el.append(b)})}
$('#poetry').onclick=()=>{renderPoem();$('#poemDialog').showModal()};$('#modelStage').oninput=e=>{stage=+e.target.value;renderPoem(false)};$('#nextPoem').onclick=()=>{poemIndex++;renderPoem()};
function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,2);c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);world3d?.resize(w,h);forceFrame=true}addEventListener('resize',resize);resize();
let drag=null;
c.addEventListener('contextmenu',e=>e.preventDefault());
c.addEventListener('pointerdown',e=>{if(!playing||paused||story||!active3d)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch{}drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:e.button===2};});
c.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;if(drag.moved){if(followBehind){g.heading-=dx*.006;view.yaw=cameraBehind(g.heading);}else view.yaw-=dx*.006;view.pitch=limit(view.pitch+dy*.004,-.05,1.10);drag.lastX=e.clientX;drag.lastY=e.clientY;target=null;}});
c.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;if(moved||!playing||paused)return;
 const hit=world3d?.pointForScreen(e.clientX,e.clientY,g.flight?g.y:0);if(hit){target={x:limit(hit.x,-flightBounds.x,flightBounds.x),z:limit(hit.z,-flightBounds.z,flightBounds.z)};keys.clear();}
});
c.addEventListener('pointercancel',()=>{drag=null});
c.addEventListener('wheel',e=>{if(!playing||paused||story)return;e.preventDefault();view.distance=limit(view.distance+Math.sign(e.deltaY)*1.1,4,32)},{passive:false});
let lastDraw=0,lastHUD=0;
function loop(ms){
 const dt=limit((ms-last)/1000,0,.1);last=ms;now=ms/1000;
 const running=playing&&!paused&&!story&&!document.querySelector('dialog[open]');
 let movement=false;
 if(running){
  const turn=(Number(keys.has('turnLeft'))-Number(keys.has('turnRight')))*dt*1.35;
  if(followBehind){g.heading+=turn;view.yaw=cameraBehind(g.heading);}else view.yaw+=turn;
  let dx=Number(keys.has('right'))-Number(keys.has('left')),dz=Number(keys.has('down'))-Number(keys.has('up'));
  const r=moveRelative(dx,dz,view.yaw);dx=r.dx;dz=r.dz;
  if(target){dx=target.x-g.x;dz=target.z-g.z;if(Math.hypot(dx,dz)<.35){target=null;dx=0;dz=0}}
  const ox=g.x,oz=g.z;
  const people=npcs.step(0,{playerIndex:g.index,player:g,playing:true});
  advance(g,dt,dx,dz,Number(keys.has('rise'))-Number(keys.has('fall')),{people,lockHeading:followBehind&&!target});
  if(followBehind)view.yaw=cameraBehind(g.heading);
  movement=Math.hypot(g.x-ox,g.z-oz)>.001;
  if(target&&!movement&&Math.hypot(dx,dz)>.35)target=null;
  const ease=1-Math.exp(-dt*7);if(followBehind){camX=g.x;camZ=g.z;camY=g.y;}else{camX+=(g.x-camX)*ease;camZ+=(g.z-camZ)*ease;camY+=(g.y-camY)*ease;}
 }
 const people=npcs.step(running?dt:0,{playerIndex:g.index,player:g,playing});
 if(playing)people.push({i:g.index,x:g.x,z:g.z,y:g.y,heading:g.heading,moving:movement,activity:'player',phase:now,player:true});
 if(active3d&&world3d&&!story){
  // Every screen uses the same final 3D world. The menu is a stable wide camera,
  // not a second renderer or a stretched illustration.
  const interval=playing?48:100;
  if(forceFrame||!sceneReady||world3d.mode==='gpu'||ms-lastDraw>=interval){
   try{
    world3d.render({avatars:people,now,playing,g,camX,camZ,camY,view,effect,translate:t,dt,followBehind,
     ...(!playing?{cameraPosition:menuCamera.position,cameraTarget:menuCamera.target}:{} )});
    lastDraw=ms;forceFrame=false;openScene();
   }catch(e){active3d=false;sceneFailed=true;sceneReady=false;document.body.dataset.sceneState='loading';sceneStatus();console.error('3D render failed',e)}
  }
 }
 if(playing){let best=Infinity,previous=near;near=-1;for(const n of people){if(n.player)continue;const d=Math.hypot(n.x-g.x,n.z-g.z,(n.y||0)-g.y);if(d<best&&d<4.2){best=d;near=n.i;}}if(previous!==near||ms-lastHUD>=250){refreshHUD();lastHUD=ms;}}
 requestAnimationFrame(loop);
}
localize();void counter.refresh();requestAnimationFrame(loop);requestAnimationFrame(()=>void bootWorld());
