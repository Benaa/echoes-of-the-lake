// Build volumetric 3D character meshes and wrap textures from our original
// front/back character artwork. The 3D surface has depth and can be seen
// from any angle; no camera-facing sprite or abrupt front/back swapping.
import * as T from './vendor/three.module.min.js';
const FRONTS=[[40,30,330,891],[410,25,350,894],[810,28,345,895],[1230,25,365,894]];
const BACKS=[[60,30,320,895],[448,20,325,900],[854,20,340,900],[1245,20,350,900]];
const types=[3,0,1,3,0,1,2,2,3,1,2,0,3,1,0,3,2];
const H=768,W=512,HEIGHT=2.76;
let readyPromise;
const image=url=>new Promise((resolve,reject)=>{let a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=url});
function extract(img,bounds){
 const [x,y,w,h]=bounds,canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=H;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,x,y,w,h,0,0,w,H);
 const data=ctx.getImageData(0,0,w,H).data;
 // Largest connected mask separates the intended silhouette from detached
 // matte-edge specks in the generated image.
 const mask=new Uint8Array(w*H),visited=new Uint8Array(w*H),queue=new Int32Array(w*H);
 for(let i=0;i<mask.length;i++)mask[i]=data[i*4+3]>=150?1:0;
 let best=[];
 for(let i=0;i<mask.length;i++){
  if(!mask[i]||visited[i])continue;
  let head=0,tail=0;queue[tail++]=i;visited[i]=1;
  while(head<tail){const k=queue[head++],x=k%w,y=Math.floor(k/w);
   for(const n of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<H-1?k+w:-1]) if(n>=0&&mask[n]&&!visited[n]){visited[n]=1;queue[tail++]=n;}
  }
  if(tail>best.length)best=Array.from(queue.subarray(0,tail));
 }
 const left=new Int32Array(H).fill(w),right=new Int32Array(H).fill(-1);
 for(const k of best){const x=k%w,y=Math.floor(k/w);left[y]=Math.min(left[y],x);right[y]=Math.max(right[y],x);}
 let min=0,max=H-1;while(min<H&&right[min]<0)min++;while(max>min&&right[max]<0)max--;
 function row(v){
  let y=Math.max(min,Math.min(max,Math.round(min+(max-min)*v)));
  while(right[y]<left[y]&&y>min)y--;
  return {y,left:left[y],right:right[y],width:Math.max(1,right[y]-left[y])};
 }
 function sample(v,x){
  const r=row(v);let xx=Math.max(r.left,Math.min(r.right,Math.round(r.left+r.width*x)));
  let k=(r.y*w+xx)*4;
  if(data[k+3]<120){let mid=(r.left+r.right)/2;while(Math.abs(xx-mid)>1&&data[k+3]<120){xx+=xx>mid?-1:1;k=(r.y*w+xx)*4;}}
  return [data[k],data[k+1],data[k+2]];
 }
 return {row,sample,ratio:w/H};
}
function generateType(front,back,type){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');
 const pixels=ctx.createImageData(W,H),v=pixels.data;
 // The cylindrical wrap uses side blending; front and rear are actual
 // image-space textures from our original concept art.
 for(let y=0;y<H;y++){const fy=y/(H-1);
  for(let x=0;x<W;x++){let theta=x/W*Math.PI*2,side=Math.sin(theta),cos=Math.cos(theta);
   const f=front.sample(fy,.5+.49*side),b=back.sample(fy,.5-.49*side);
   let w=Math.max(0,Math.min(1,.5+cos*1.9));w=w*w*(3-2*w);
   const k=(y*W+x)*4;for(let j=0;j<3;j++)v[k+j]=Math.round(f[j]*w+b[j]*(1-w));v[k+3]=255;
  }
 }
 ctx.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=T.RepeatWrapping;
 function geometry(rings,segments){
  const positions=[],uvs=[],indices=[];
  for(let j=0;j<=rings;j++){const h=j/rings,fy=1-h,fr=front.row(fy),br=back.row(fy);
   const rw=Math.max(.035,(fr.width*front.ratio/FRONTS[type][2]+br.width*back.ratio/BACKS[type][2])*.50*HEIGHT*.52);
   // Head/neck, torso and skirt have different depths, and the rear hair
   // has its own extending surface profile. No flat image plane.
   const ratio=h>.79?.76:h>.66?.64:h>.38?.46:.60;
   const rz=Math.max(.045,rw*ratio);
   const rad=(j===0||j===rings)?.70:1;
   for(let i=0;i<=segments;i++){const u=i/segments,theta=u*Math.PI*2;
    const px=Math.sin(theta)*rw*rad,pz=Math.cos(theta)*rz*rad;
    positions.push(px,HEIGHT*h,pz);uvs.push(u,h);
    if(i&&j){let a=j*(segments+1)+i,b=a-1,c=a-segments-1,d=c-1;indices.push(a,b,c,b,d,c);}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
 }
 return {map,geometry:geometry(60,40),softwareGeometry:geometry(25,20)};
}
export function warmCharacterArt(){
 return readyPromise??=(Promise.all([image('art/faithful-avatars.webp'),image('art/faithful-backs.webp')]).then(([front,back])=>FRONTS.map((b,i)=>generateType(extract(front,b),extract(back,BACKS[i]),i))));
}
export function makeCharacterVolume(person,assets){
 const a=assets[types[person.i]],tint=new T.Color(person.color).lerp(new T.Color(0xffffff),.89);
 const material=new T.MeshStandardMaterial({map:a.map,color:tint,roughness:.88,metalness:0,side:T.DoubleSide});
 material.userData.bakedLighting=true;material.userData.textureColor=true;
 const mesh=new T.Mesh(a.geometry,material);mesh.userData.softwareGeometry=a.softwareGeometry;return mesh;
}
