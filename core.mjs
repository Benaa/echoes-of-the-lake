import {blocked,sweepMove} from './collision.mjs?v=10';
export const cast=[
['Lead','Voice','聲','#e7c780'],['Averroes','Shadow','影','#9d2c3b'],['Beauvoir','Pear','梨','#d6e6ba'],['Bohr','Branch','枝','#528d6b'],['Copernicus','Clothes','衣','#ca7949'],['Darwin','Paper Moon','紙','#bfd8dd'],['Faraday','Song','歌','#c34548'],['Fermat','Answer','答','#ef8253'],['Hilbert','Return','返','#536ca2'],['Hooke','Moon','月','#8f9cce'],['Hume','Warm','暖','#d4904a'],['Laplace','Joy','樂','#bd7289'],['Linnaeus','Wait','等','#749987'],['Popper','Sweet','盈','#efc2b9'],['Russell','Listen','聽','#7a66a1'],['Turing','Jade','玉','#39a394'],['Volta','Ink','點','#53616b']
].map(([id,name,han,color],i)=>({id,name,han,color,i}));
export const locations=[{id:'pavilion',x:0,z:-5},{id:'school',x:-12,z:5},{id:'lake',x:12,z:7},{id:'garden',x:2,z:16}];
export const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
export function newGame(index=0){if(!cast[index])index=0;return {index,x:0,y:0,z:8,altitude:0,heading:Math.PI,year:0,coins:12,gifts:0,meet:[],rings:[],dances:0,poems:0,flight:false,stage:0}}
export const flightBounds={x:65,z:65,maxY:32};
export function walkable(x,z){
 return (Math.abs(x)<=15.3&&z>=-10.3&&z<=11.8)||(Math.abs(x)<=4.5&&z>=11.5&&z<=20.2)||
   ([-27,27].some(cx=>((x-cx)/9.6)**2+((z+8)/16.7)**2<=1));
}
function groundFallback(x,z){return{x:limit(x,z>11.8?-4.5:-15.3,z>11.8?4.5:15.3),z:limit(z,-10.3,20.2)}}
export function moveRelative(dx,dz,yaw=0){return{dx:dx*Math.cos(yaw)+dz*Math.sin(yaw),dz:dz*Math.cos(yaw)-dx*Math.sin(yaw)}}
// Two side stairs ascend naturally to the pavilion gallery.
export function islandHeight(x,z){
 const cx=x<0?-27:27,dx=(x-cx)/10.8,dz=(z+8)/17.7,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx),edge=1+.035*Math.sin(a*5)+.028*Math.cos(a*3);
 if(r>edge)return -.85;
 return -.85+2.35*Math.pow(Math.max(0,1-r/edge),.68)+.17*Math.sin(dx*4.4)*Math.sin(dz*3.2)*(1-r/edge);
}
export function floorHeight(x,z,previous=0){
 if([-27,27].some(cx=>((x-cx)/9.6)**2+((z+8)/16.7)**2<=1))return islandHeight(x,z);
 const stair=Math.abs(Math.abs(x)-5.85)<=1.05&&z>=-2.75&&z<=2.46;
 if(stair){
  const step=limit((2.148-z)/.40446,0,11),height=.936*(.15+step*.263)+.08;
  if(Math.abs(height-previous)<=.75)return height;
 }
 if(previous>=2.1&&Math.abs(x)<=6.4&&z>=-9.2&&z<=-2.45)return 3.14;
 return 0;
}
export function toggleFlight(g){
 if(g.flight){if(!walkable(g.x,g.z)||blocked(g.x,g.z,floorHeight(g.x,g.z,g.y)))return false;g.flight=false;g.altitude=floorHeight(g.x,g.z,g.y);}
 else{g.flight=true;g.altitude=Math.max(4.5,g.y);}
 return true;
}
export function advance(g,dt,dx=0,dz=0,vertical=0,{people=[],lockHeading=false}={}){
 dt=limit(dt,0,.1);const mag=Math.hypot(dx,dz)||1,speed=g.flight?11:6;
 g.y=Number.isFinite(g.y)?g.y:0;
 if(!g.flight&&!walkable(g.x,g.z))Object.assign(g,groundFallback(g.x,g.z));
 const nx=limit(g.x+dx/mag*speed*dt,-flightBounds.x,flightBounds.x),nz=limit(g.z+dz/mag*speed*dt,-flightBounds.z,flightBounds.z);
 const options={flight:g.flight,people,ignore:g.index};
 if(g.flight)g.altitude=limit(Math.max(2.2,g.altitude||4.5)+vertical*9*dt,2.2,flightBounds.maxY);
 const goalY=g.flight?g.y+(g.altitude-g.y)*(1-Math.exp(-dt*3.4)):g.y;
 const allowed=(x,z,y)=> (g.flight||walkable(x,z))&&!blocked(x,z,g.flight?y:floorHeight(x,z,g.altitude||0),options);
 const p=sweepMove(g,nx-g.x,nz-g.z,goalY-g.y,allowed);
 g.x=p.x;g.z=p.z;
 if(!lockHeading&&Math.hypot(dx,dz)>.001){const desired=Math.atan2(dx,dz);const delta=Math.atan2(Math.sin(desired-g.heading),Math.cos(desired-g.heading));g.heading+=delta*(1-Math.exp(-dt*9));}
 if(g.flight){g.y=p.y;if(Math.abs(goalY-p.y)>.001)g.altitude=g.y;}
 else {g.altitude=floorHeight(g.x,g.z,g.altitude||0);g.y+=(g.altitude-g.y)*(1-Math.exp(-dt*3.4));if(g.altitude===0&&g.y<.03)g.y=0;}
 g.year=limit(g.year+dt/60,0,120);return g;
}
export function timeTravel(g,year){g.year=limit(Number(year)||0,0,120);return g}
export function act(g,npc,action){if(!cast[npc]||npc===g.index)return false; if(!g.meet.includes(npc))g.meet.push(npc);if(action==='gift'){if(g.coins<1)return false;g.coins--;g.gifts++}else if(action==='wedding'){if(!g.rings.includes(npc))g.rings.push(npc)}else if(action==='dance'){g.dances++}else if(action!=='meet')return false;return true}
export function poem(g,correct){if(correct){g.poems++;g.coins+=2;return true}return false}
export function age(g){return 18+Math.floor(g.year)}
export function npcPosition(i,t){let a=i*2.399963,r=7.8+(i%4)*2.1;return {x:Math.cos(a)*r+Math.sin(t*.20+i)*1.0,z:Math.sin(a)*(r*.64)+.1+Math.cos(t*.17+i)*.85}}
