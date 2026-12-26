// Original procedural geometries, made from scratch for the educational reconstruction.
// The pavilion and limestone formations are spatial interpretation, not recovered source models.
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
const smooth=t=>t*t*(3-2*t);
const hash=(n,s)=>{const a=Math.sin(n*127.1+s*311.7)*43758.5453123;return a-Math.floor(a);};
const profiles=[
 [1,.93,.84,.77,.72,.69,.66,.64,.62,.60,.59,.56,.52,.45,.28,.09],
 [1,.95,.89,.82,.77,.75,.73,.71,.70,.68,.67,.64,.61,.57,.45,.27],
 [1,.89,.78,.70,.62,.58,.54,.52,.50,.49,.48,.42,.35,.29,.17,.025]
];
function profileAt(t,kind){const a=profiles[kind%profiles.length],p=clamp(t,0,1)*(a.length-1),i=Math.floor(p);return mix(a[i],a[Math.min(i+1,a.length-1)],p-i);}
export function cliffPoint({x=0,z=0,height,radius,seed=1,kind=0},a,t){
 const r=radius, phase=hash(1,seed)*TAU, leanX=(hash(2,seed)-.5)*r*.9, leanZ=(hash(3,seed)-.5)*r*.82;
 // Persistent vertical fluting rather than jittering each horizontal ring.
 const ribs=1+.14*Math.sin(a*3+phase)+.085*Math.cos(a*7-phase)+.037*Math.sin(a*13+phase*.6);
 const shoulders=1+.10*Math.sin(t*7.9+phase)*Math.cos(a*2-phase);
 const slope=profileAt(t,kind)*ribs*shoulders;
 const crest=t>.79?smooth((t-.79)/.21)*(.045*Math.sin(a*2+phase)+.033*Math.cos(a*5-phase)):0;
 const shelf=.017*Math.sin(t*22+a*3+phase)*Math.sin(t*Math.PI);
 return [
   x+Math.cos(a)*r*slope+leanX*t,
   -.94+height*(t+crest+shelf),
   z+Math.sin(a)*r*slope+leanZ*t
 ];
}
export function generateCliff(params,{sides=30,levels=18}={}){
 const positions=[],uvs=[],colors=[],indices=[],cols=sides+1;
 const phase=hash(1,params.seed??1)*TAU;
 for(let j=0;j<=levels;j++){
  const t=j/levels;
  for(let i=0;i<=sides;i++){
   const a=i/sides*TAU,[x,y,z]=cliffPoint(params,a,t);
   positions.push(x,y,z);uvs.push(i/sides,t);
   // Subtle variations emphasize vertical tonal fissures and a pale ridge crest.
   const band=.80+.115*Math.sin(a*7+phase)+.043*Math.cos(a*13-phase)+.065*t+.034*Math.sin(t*12+a*2);
   const variation=clamp(band,.55,1);
   const warm=(params.kind??0)===1?.018:0;
   colors.push(clamp(variation+warm,0,1),variation,clamp(variation+.022,0,1));
   if(i&&j){
    const q=j*cols+i, p=q-1, low=q-cols, lowp=q-cols-1;
    indices.push(q,low,p,p,low,lowp);
   }
  }
 }
 // The broad peak closes to an irregular small high point; no open tube visible from flight.
 const center=positions.length/3, peak=cliffPoint(params,0,1);
 positions.push(params.x??0,peak[1]+params.height*.018,params.z??0);
 uvs.push(.5,1);colors.push(.96,.96,.985);
 for(let i=0;i<sides;i++)indices.push(center,levels*cols+i+1,levels*cols+i);
 return {positions,uvs,colors,indices};
}
// The non-walkable shore deliberately begins outside the playable +/-65 square.
// The nested terrain rings are genuine 3D geometry visible from all camera headings.
export function shoreBoundary(a,playLimit=65){
 const sector=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
 return (playLimit+7)/sector+2.5*Math.sin(3*a-.7)+1.5*Math.cos(7*a+.2);
}
export function shoreHeight(a,radial,playLimit=65){
 const d=radial-shoreBoundary(a,playLimit);
 if(d<=0)return -.85+d*.12;
 const rise=smooth(clamp(d/10,0,1));
 const lobes=.53+.25*Math.sin(a*5-.8)+.14*Math.sin(a*11+1.6)+.08*Math.sin(a*17);
 const hills=2.2+5.9*lobes+2.1*Math.sin(d*.24+a*5)+1.2*Math.sin(d*.45-a*3);
 return -.85+rise*(hills+Math.max(0,d-15)*.15);
}
export function generateShore({sides=100,levels=14,width=48,playLimit=65}={}){
 const positions=[],uvs=[],colors=[],indices=[];
 for(let j=0;j<=levels;j++){
  const d=-2+(width+2)*j/levels;
  for(let i=0;i<=sides;i++){
   const a=i/sides*TAU,radial=shoreBoundary(a,playLimit)+d;
   const x=Math.cos(a)*radial,z=Math.sin(a)*radial,y=shoreHeight(a,radial,playLimit);
   positions.push(x,y,z);uvs.push(x/42,z/42);
   const q=.83+.11*Math.sin(a*8+d*.19);
   colors.push(clamp(q+.06,0,1),clamp(q+.07,0,1),clamp(q-.035,0,1));
   if(i&&j){const k=j*(sides+1)+i;indices.push(k,k-1,k-sides-1,k-1,k-sides-2,k-sides-1);}
  }
 }
 return {positions,uvs,colors,indices};
}
// A softly rounded rectangular stone terrace gives the documented circular impression
// while retaining the existing rectangular navigable timber floor and its boundaries.
export function deckPoint(a,rx,rz,exponent=4){
 const c=Math.cos(a),s=Math.sin(a),p=2/exponent;
 return [Math.sign(c)*Math.pow(Math.abs(c),p)*rx,Math.sign(s)*Math.pow(Math.abs(s),p)*rz];
}
export function generateDeck({rx,rz,yTop,yBottom,zCenter=.5,sides=84,exponent=4}){
 const positions=[0,yTop,zCenter],uvs=[.5,.5],indices=[];
 for(let i=0;i<=sides;i++){const a=i/sides*TAU,[x,z]=deckPoint(a,rx,rz,exponent);positions.push(x,yTop,z+zCenter);uvs.push(x/(2*rx)+.5,z/(2*rz)+.5);}
 for(let i=0;i<sides;i++)indices.push(0,i+2,i+1);
 // Separate vertical vertices keep the lip crisp and prevent averaged normals.
 const sideStart=positions.length/3;
 for(let i=0;i<=sides;i++){
  const [x,z]=deckPoint(i/sides*TAU,rx,rz,exponent);
  positions.push(x,yTop,z+zCenter,x,yBottom,z+zCenter);uvs.push(i/sides,1,i/sides,0);
  if(i){
   const q=sideStart+i*2,p=q-2;
   indices.push(p,q,p+1,q,q+1,p+1);
  }
 }
 return {positions,uvs,indices};
}
export function generateDeckBand({rx,rz,width=.06,y=.028,zCenter=.5,sides=96,exponent=4}){
 const positions=[],uvs=[],indices=[];
 for(let i=0;i<=sides;i++){
  const a=i/sides*TAU,[x,z]=deckPoint(a,rx,rz,exponent),[u,v]=deckPoint(a,rx-width,rz-width,exponent);
  positions.push(x,y,z+zCenter,u,y,v+zCenter);uvs.push(i/sides,1,i/sides,0);
  if(i){const q=i*2,p=q-2;indices.push(p,p+1,q,q,p+1,q+1);}
 }
 return {positions,uvs,indices};
}

// Stable forests are placed on the actual terrain rather than floating over it.
export function forestSamples(){
 const trees=[];
 for(let i=0;i<140;i++){
  const a=i/140*TAU+(hash(i,811)-.5)*.045;
  const r=shoreBoundary(a)+3.3+hash(i,812)*24;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  trees.push({x,y:shoreHeight(a,r)-.015,z,h:2.4+hash(i,813)*4.6,tone:Math.floor(hash(i,814)*4)});
 }
 return trees;
}

// A seamless, original palette of horizontal water ripples with warm sky glints.
// Periodic phase modulation breaks the long lines into gently irregular reflection streaks.
export function lakeRippleColor(u,v){
 const x=u*TAU,y=v*TAU;
 const wave=Math.sin(9*y+1.5*Math.sin(3*x+2*y)+.95*Math.cos(5*x-3*y));
 const cross=Math.sin(17*y-3*x+1.1*Math.sin(5*x+2*y));
 const swell=Math.sin(3*y+x+.35*Math.cos(5*x));
 const crest=Math.pow(Math.max(0,wave),5)*(.18+.82*Math.sin(3*x+2*y)**2);
 const trough=Math.max(0,-wave)*.58;
 const glint=crest*.62+Math.max(0,cross)*.19;
 return [clamp(137+80*glint-40*trough+15*swell,0,255),clamp(155+59*glint-30*trough+11*swell,0,255),clamp(160+34*glint-25*trough+7*swell,0,255)];
}

// Place projected nameplates near their own head; the current speaker or player
// gets first choice, crowded labels are staggered and retain a short leader.
export function layoutNameplates(labels,width,height){
 const placed=[],margin=2;
 const sorted=[...labels].sort((a,b)=>(b.priority||0)-(a.priority||0)||a.id-b.id);
 for(const label of sorted){
  const w=Math.min(label.w,width-2*margin),h=Math.min(label.h,height-2*margin);
  if(w<=0||h<=0)continue;
  const anchorX=label.x,anchorY=label.y;
  let best=null,bestCost=Infinity;
  for(let row=0;row<=8;row++){
   for(const dy of row===0?[0]:[-row*(h+2),row*(h+2)]){
    for(const dx of [0,-.17*w,.17*w,-.52*w,.52*w]){
     const x=clamp(anchorX+dx,margin+w/2,width-margin-w/2),y=clamp(anchorY+dy,margin+h/2,height-margin-h/2);
     let overlap=0;
     for(const other of placed){const iw=Math.max(0,(w+other.w)/2-Math.abs(x-other.x)),ih=Math.max(0,(h+other.h)/2-Math.abs(y-other.y));overlap+=iw*ih;}
     const cost=overlap*10000+(x-anchorX)**2+1.14*(y-anchorY)**2;
     if(cost<bestCost){bestCost=cost;best={...label,w,h,x,y,anchorX,anchorY};}
     if(cost===0)break;
    }
    if(bestCost===0)break;
   }
   if(bestCost===0)break;
  }
  placed.push(best);
 }
 return placed;
}
