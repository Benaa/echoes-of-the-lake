// Shared collision volumes in world coordinates (character body, not camera).
// The dimensions match the existing pavilion, furniture, rails and island trees.
const R=.40,H=2.1;
const volumes=[];
const box=(x,z,hx,hz,minY,maxY)=>volumes.push({x,z,hx,hz,minY,maxY});
const circle=(x,z,r,minY,maxY)=>volumes.push({x,z,r,minY,maxY});
const px=1.125,pz=.963,py=.936,zz=-5.7;
const pb=(x,z,hx,hz,y0,y1)=>box(x*px,zz+z*pz,hx*px,hz*pz,y0*py,y1*py);
for(const x of [-4.6,4.6])for(const z of [-3.1,3.1])circle(x*px,zz+z*pz,.35,0,4.75);
for(const x of [-4.25,4.25])pb(x,1.8,.40,1.58,0,.78);
for(const x of [-3.4,3.4])pb(x,-2.77,.27,.27,0,1.1);
// Back lattice and moon frame; the open front and stair access remain traversable.
for(const s of [-1,1])pb(s*3.12,-3.11,1.55,.18,0,3.1);
pb(0,-3.11,1.7,.18,0,3.35);
for(const s of [-1,1]) {
 for(const z of [-2.5,-1.7,-.9])pb(s*4.45,z,.07,.07,0,4);
 // Side railings follow the rise of each individual stair tread.
 for(const off of [-.84,.84])for(let k=0;k<12;k++)pb(s*5.2+off,8.15-k*.42,.10,.245,.15+k*.263,1.2+k*.263);
}
for(const z of [-3.3,3.3])pb(0,z,5.3,.19,3.05,4.42);
for(const x of [-4.6,4.6])pb(x,0,.30,3.7,3.0,3.53);
// Keep flying avatars outside the solid gallery floor and roof; walkers use floorHeight for the stairs.
const overhead=[
 {x:0,z:zz,hx:5.4*px,hz:3.5*pz,minY:3.12*py,maxY:3.36*py},
 {x:0,z:zz,hx:6.7*px,hz:4.55*pz,minY:5.25*py,maxY:7.45*py}
];
for(const x of [-12.5,12.5])box(x,6.4,.43,1.36,0,.55);
for(const [x,z] of [[-16.65,-7.3],[16.65,-7.3],[-16.95,4.7],[16.95,4.7],[-12.2,12.85],[12.2,12.85],[-4.7,18.55],[4.7,18.55]])circle(x,z,.52,0,5.18);
box(0,-10.65,15.3,.13,0,1.4);
for(const s of [-1,1]){
 box(s*15.3,-6.95,.13,3.7,0,1.4);box(s*15.3,9.89,.13,2.29,0,1.4);
 box(s*4.9,16.45,.13,4.05,0,1.4);
}
box(0,20.5,5,.13,0,1.4);
for(const cx of [-27,27])for(let i=0;i<13;i++){
 const a=i*2.399963,rad=Math.sqrt((i+.5)/13)*8.1;
 const x=cx+Math.cos(a)*rad,z=-8+Math.sin(a)*rad*1.6;
 circle(x,z,.32,-.9,6.5);
}
// Boat poles and canopy, above lake level.
for(const cx of [-8.55,-1.45]){
 for(const off of [-1.85,1.85])circle(cx+off,-27.5,.12,-.4,3.1);
 box(cx,-27.5,1.85,.13,2.15,3.1);
}
function intersects(v,x,z,y,r=R){
 if(y>=v.maxY-.015||y+H<=v.minY+.015)return false;
 if(v.r!==undefined)return Math.hypot(x-v.x,z-v.z)<v.r+r;
 const dx=Math.max(0,Math.abs(x-v.x)-v.hx),dz=Math.max(0,Math.abs(z-v.z)-v.hz);
 return Math.hypot(dx,dz)<r;
}
export function blocked(x,z,y=0,{flight=false,people=[],ignore=-1,radius=R}={}){
 if(volumes.some(v=>intersects(v,x,z,y,radius)))return true;
 if(flight&&overhead.some(v=>intersects(v,x,z,y,radius)))return true;
 return people.some(p=>p.i!==ignore&&Math.abs((p.y||0)-y)<H&&Math.hypot(p.x-x,p.z-z)<radius+R-.07);
}
// Small substeps prevent tunnelling even at maximum flight speed. Slide along an obstacle rather than stop both axes.
export function sweepMove(pos,dx,dz,dy,allowed){
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dz,dy)/.10)),p={x:pos.x,z:pos.z,y:pos.y||0};
 for(let i=0;i<count;i++){
  const x=p.x+dx/count,z=p.z+dz/count,y=p.y+dy/count;
  if(allowed(x,z,y)){Object.assign(p,{x,z,y});continue;}
  if(allowed(x,p.z,p.y))p.x=x;
  if(allowed(p.x,z,p.y))p.z=z;
  if(allowed(p.x,p.z,y))p.y=y;
 }
 return p;
}
export const cameraBehind=heading=>heading+Math.PI;
