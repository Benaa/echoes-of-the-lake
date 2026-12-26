import {blocked,sweepMove} from './collision.mjs?v=10';
// Deterministic crowd simulation for the original illustrated terrace.
// Coordinates are continuous; decisions choose destinations rather than adding jitter.
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const between=(rng,a,b)=>a+(b-a)*rng();
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const angleTo=(dx,dz)=>Math.atan2(dx,dz);
const TURN=1.65;
const TERRACE={xmin:-14.75,xmax:14.75,zmin:-9.65,zmax:11.25};
const PIER={xmin:-3.8,xmax:3.8,zmin:11.25,zmax:19.1};
export function isNpcWalkable(x,z){
 return Number.isFinite(x)&&Number.isFinite(z)&&
 ((x>=TERRACE.xmin&&x<=TERRACE.xmax&&z>=TERRACE.zmin&&z<=TERRACE.zmax)||
 (x>=PIER.xmin&&x<=PIER.xmax&&z>=PIER.zmin&&z<=PIER.zmax));
}
function rngFor(seed){
 let state=seed>>>0;
 return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
}
function randomPoint(rng){
 if(rng()<.13)return{x:between(rng,-2.8,2.8),z:between(rng,12.4,18.3)};
 return{x:between(rng,-13.6,13.6),z:between(rng,-8.6,10.5)};
}
function away(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
const free=(x,z)=>isNpcWalkable(x,z)&&!blocked(x,z,0);
function straight(a,b){
 const n=Math.max(1,Math.ceil(away(a,b)/.20));
 for(let k=1;k<=n;k++){const f=k/n;if(!free(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;}
 return true;
}
function route(a,b){
 if(!free(b.x,b.z))return [];
 if(straight(a,b))return [b];
 // Small deterministic grid route, then simplify to visible waypoints.
 const grid=[],size=.75;
 for(let z=-9;z<=18.75;z+=size)for(let x=-14.25;x<=14.25;x+=size)if(free(x,z))grid.push({x,z,key:Math.round(x/size)+','+Math.round(z/size)});
 // Only nearby grid nodes need line tests.
 const find=p=>grid.filter(q=>away(p,q)<2).sort((u,v)=>away(p,u)-away(p,v)).find(q=>straight(p,q));
 const start=find(a),end=find(b);if(!start||!end)return [];
 const map=new Map(grid.map(q=>[q.key,q])),open=[start],score=new Map([[start.key,0]]),parent=new Map(),seen=new Set();
 while(open.length){
  open.sort((u,v)=>(score.get(u.key)+away(u,end))-(score.get(v.key)+away(v,end)));
  const u=open.shift();if(seen.has(u.key))continue;seen.add(u.key);
  if(u===end){
   const path=[b];let q=u;while(q!==start){path.unshift(q);q=parent.get(q.key);}path.unshift(start);
   const compact=[];let last=a;
   for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!straight(last,path[j]))j--;compact.push(path[j]);last=path[j];i=j+1;}
   return compact;
  }
  const [ix,iz]=u.key.split(',').map(Number);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const v=map.get((ix+dx)+','+(iz+dz));if(!v||seen.has(v.key)||!straight(u,v))continue;
   const d=score.get(u.key)+away(u,v);if(d<(score.get(v.key)??Infinity)){score.set(v.key,d);parent.set(v.key,u);open.push(v);}
  }
 }
 return [];
}
function makeState(i,total){
 const rng=rngFor(0x71a4c529+Math.imul(0x9e3779b9,i+1));
 // The golden angle creates a legible, evenly spaced ensemble on entry.
 const angle=i*2.39996323;
 const rad=6.9+((i*3)%7)*1.03;
 const x=Math.cos(angle)*rad,z=Math.sin(angle)*rad*.67;
 return {i,x,z,y:0,heading:Math.atan2(-x,-z),aim:Math.atan2(-x,-z),speed:0,phase:0,activity:'idle',remaining:between(rng,.8,4.0),rng,walkSpeed:between(rng,.8,1.35),path:[],after:'look',partner:-1};
}
export function createNpcSimulation(cast){
 if(!Array.isArray(cast))throw new TypeError('Expected cast array');
 let states=[];
 function reset(){
  states=[];
  for(let i=0;i<cast.length;i++){
   const n=makeState(i,cast.length);
   for(let tries=0;tries<120&&(!free(n.x,n.z)||blocked(n.x,n.z,0,{people:states})||Math.hypot(n.x,n.z-8)<1.1);tries++){
    const p=randomPoint(n.rng);n.x=p.x;n.z=p.z;
   }
   states.push(n);
  }
  return states.map(n=>snapshot(n));
 }
 reset();
 function snapshot(n){
  return {i:n.i,x:n.x,z:n.z,y:0,heading:n.heading,moving:n.speed>.045,
   activity:n.activity,phase:n.phase,speed:n.speed};
 }
 function rest(n,activity,duration,aim=n.heading){
  n.activity=activity;n.remaining=duration;n.aim=aim;n.path=[];n.speed=0;n.partner=-1;
 }
 function choose(n,opts){
  const r=n.rng();
  if(r<.44){
   let target=randomPoint(n.rng);
   // Choose some local strolls rather than always crossing the whole stage.
   if(n.z<10.5&&n.rng()<.5){
    const ang=n.rng()*TAU,d=between(n.rng,1.8,6.6);
    target={x:clamp(n.x+Math.cos(ang)*d,-13.8,13.8),z:clamp(n.z+Math.sin(ang)*d,-8.8,10.6)};
   }
   if(away(target,n)<.6)target=randomPoint(n.rng);
   n.path=route(n,target);if(!n.path.length){rest(n,'look',between(n.rng,1,3));return;}n.activity='walk';n.after=n.rng()<.23?'dance':'look';n.remaining=30;
   n.partner=-1;return;
  }
  if(r<.67){
   // Pair nearby resting NPCs in a conversation. Both stop and face one another.
   const peers=states.filter(o=>o.i!==n.i&&o.i!==opts.playerIndex&&o.activity!=='walk'&&o.activity!=='dance'&&o.activity!=='talk'&&away(o,n)>1.1&&away(o,n)<4.0);
   if(peers.length){
    const p=peers[Math.floor(n.rng()*peers.length)],d=between(n.rng,3.8,6.7);
    rest(n,'talk',d,angleTo(p.x-n.x,p.z-n.z));
    rest(p,'talk',d,angleTo(n.x-p.x,n.z-p.z));n.partner=p.i;p.partner=n.i;return;
   }
   rest(n,'look',between(n.rng,2.4,5.6),wrap(n.heading+between(n.rng,-.95,.95)));return;
  }
  if(r<.81){rest(n,'dance',between(n.rng,3.0,5.8),wrap(n.heading+between(n.rng,-.6,.6)));return;}
  if(r<.94){rest(n,'look',between(n.rng,2.5,6.8),wrap(n.heading+between(n.rng,-1.0,1.0)));return;}
  rest(n,'idle',between(n.rng,3.0,8.0));
 }
 function advanceNpc(n,dt,opts){
  n.phase+=dt;
  if(n.activity==='walk'){
   const target=n.path[0];
   if(!target){rest(n,n.after,between(n.rng,2,5));return;}
   const dx=target.x-n.x,dz=target.z-n.z,d=Math.hypot(dx,dz);
   if(d<.045){
    n.path.shift();n.speed=0;
    if(!n.path.length)rest(n,n.after,between(n.rng,2.8,6.0),wrap(n.heading+between(n.rng,-.35,.35)));
   }else{
    n.aim=angleTo(dx,dz);
    const delta=wrap(n.aim-n.heading);
    // Start and stop gently; slow while turning. A small near-target brake prevents overshoot.
    const desired=Math.min(n.walkSpeed,Math.sqrt(2*1.35*d))*(.30+.70*Math.max(0,Math.cos(delta)));
    n.speed+=clamp(desired-n.speed,-1.65*dt,1.05*dt);
    const travel=Math.min(d,n.speed*dt);
    const people=states.filter(o=>o.i!==opts.playerIndex&&o.i!==n.i);
    if(opts.player)people.push({...opts.player,i:opts.playerIndex});
    const p=sweepMove(n,dx/d*travel,dz/d*travel,0,(x,z)=>free(x,z)&&!blocked(x,z,0,{people,ignore:n.i}));
    const moved=away(p,n);n.x=p.x;n.z=p.z;
    if(moved<.002&&travel>.005){n.stuck=(n.stuck||0)+dt;if(n.stuck>.7){n.stuck=0;rest(n,'look',between(n.rng,1.5,3));}}else n.stuck=0;
   }
  }else{
   n.speed=0;n.remaining-=dt;
   // If the player selects a conversation partner, end the paired activity calmly.
   if(n.partner===opts.playerIndex){n.partner=-1;n.remaining=Math.min(n.remaining,1);}
   if(n.remaining<=0)choose(n,opts);
  }
  const diff=wrap(n.aim-n.heading);
  n.heading=wrap(n.heading+clamp(diff,-TURN*dt,TURN*dt));
 }
 function step(dt,{playerIndex=-1,player=null,playing=false}={}){
  const running=playing===true;
  const delta=Number.isFinite(dt)?clamp(dt,0,.1):0;
  // Menus show an unchanging ensemble. When the game is paused, call with playing:true and dt:0.
  if(running&&delta>0)for(const n of states){if(n.i!==playerIndex)advanceNpc(n,delta,{playerIndex,player});}
  return states.filter(n=>!running||n.i!==playerIndex).map(n=>snapshot(n));
 }
 return {step,reset};
}

