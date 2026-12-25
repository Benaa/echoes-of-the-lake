export const cast=[
['Lead','Voice','聲','#e7c780'],['Averroes','Shadow','影','#9d2c3b'],['Beauvoir','Pear','梨','#d6e6ba'],['Bohr','Branch','枝','#528d6b'],['Copernicus','Clothes','衣','#ca7949'],['Darwin','Paper Moon','紙','#bfd8dd'],['Faraday','Song','歌','#c34548'],['Fermat','Answer','答','#ef8253'],['Hilbert','Return','返','#536ca2'],['Hooke','Moon','月','#8f9cce'],['Hume','Warm','暖','#d4904a'],['Laplace','Joy','樂','#bd7289'],['Linnaeus','Wait','等','#749987'],['Popper','Sweet','盈','#efc2b9'],['Russell','Listen','聽','#7a66a1'],['Turing','Jade','玉','#39a394'],['Volta','Ink','點','#53616b']
].map(([id,name,han,color],i)=>({id,name,han,color,i}));
export const locations=[{id:'pavilion',x:0,z:-5},{id:'school',x:-12,z:5},{id:'lake',x:12,z:7},{id:'garden',x:2,z:16}];
export const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
export function newGame(index=0){if(!cast[index])index=0;return {index,x:0,z:8,year:0,coins:12,gifts:0,meet:[],rings:[],dances:0,poems:0,flight:false,stage:0}}
export function advance(g,dt,dx=0,dz=0){dt=limit(dt,0,.1);const mag=Math.hypot(dx,dz)||1;const speed=g.flight?11:6;g.x=limit(g.x+dx/mag*speed*dt,-25,25);g.z=limit(g.z+dz/mag*speed*dt,-19,25);if(!g.flight){g.z=limit(g.z,-10.3,20.2);g.x=limit(g.x,g.z>11.8?-4.5:-15.3,g.z>11.8?4.5:15.3)}g.year=limit(g.year+dt/60,0,120);return g}
export function timeTravel(g,year){g.year=limit(Number(year)||0,0,120);return g}
export function act(g,npc,action){if(!cast[npc]||npc===g.index)return false; if(!g.meet.includes(npc))g.meet.push(npc);if(action==='gift'){if(g.coins<1)return false;g.coins--;g.gifts++}else if(action==='wedding'){if(!g.rings.includes(npc))g.rings.push(npc)}else if(action==='dance'){g.dances++}else if(action!=='meet')return false;return true}
export function poem(g,correct){if(correct){g.poems++;g.coins+=2;return true}return false}
export function age(g){return 18+Math.floor(g.year)}
export function npcPosition(i,t){let a=i*2.399963,r=7.8+(i%4)*2.1;return {x:Math.cos(a)*r+Math.sin(t*.20+i)*1.0,z:Math.sin(a)*(r*.64)+.1+Math.cos(t*.17+i)*.85}}
