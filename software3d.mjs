// Hardware-independent textured triangle rasterizer of the same Three.js 3D meshes.
// Perspective-correct UV interpolation, depth buffer, clipped triangles, lighting
// and atmospheric fog. It does not use a fixed background or camera-facing people.
import * as T from './vendor/three.module.min.js';
const rgb=color=>{const h=color.getHex();return[(h>>16)&255,(h>>8)&255,h&255]};
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const near=.18,light=new T.Vector3(-.35,.86,.37).normalize(),fogColor=[222,223,203];
function clipNear(points){
 const out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],ina=a[2]>=near,inb=b[2]>=near;
 if(ina)out.push(a);if(ina!==inb){const t=(near-a[2])/(b[2]-a[2]);out.push(a.map((x,k)=>k===2?near:lerp(x,b[k],t)));}}
 return out;
}
export function cameraProject(point,w,h,fov){if(point[2]<near)return null;const f=h/(2*Math.tan(fov*Math.PI/360));return[w/2+point[0]*f/point[2],h/2-point[1]*f/point[2]]}
export function createSoftwareRenderer(ctx,{maxWidth=760,maxHeight=510}={}){
 let width=1,height=1,RW=1,RH=1,buffer,zbuffer,frame,rgba;
 const rasterCanvas=document.createElement('canvas'),out=rasterCanvas.getContext('2d',{alpha:false});
 const geometryCache=new WeakMap(),meshCache=new WeakMap(),textureCache=new WeakMap(),proxyCache=new Map();
 const v=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3();
 function lowGeo(geometry){
  const type=geometry.type,p=geometry.parameters||{};let key,make;
  if(type==='SphereGeometry'){key='sphere:'+p.radius;make=()=>new T.SphereGeometry(p.radius,10,7);}
  else if(type==='CylinderGeometry'){key=['cyl',p.radiusTop,p.radiusBottom,p.height].join(':');make=()=>new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,10);}
  else if(type==='ConeGeometry'){key=['cone',p.radius,p.height].join(':');make=()=>new T.ConeGeometry(p.radius,p.height,8);}
  else if(type==='TorusGeometry'){key=['torus',p.radius,p.tube].join(':');make=()=>new T.TorusGeometry(p.radius,p.tube,4,16);}
  else if(type==='LatheGeometry')return new T.LatheGeometry(p.points,10);
  else if(type==='TubeGeometry')return new T.TubeGeometry(p.path,Math.min(p.tubularSegments,7),p.radius,4,p.closed);
  if(!make)return geometry;if(!proxyCache.has(key))proxyCache.set(key,make());return proxyCache.get(key);
 }
 function dataFor(g){
  if(geometryCache.has(g))return geometryCache.get(g);
  const source=lowGeo(g),p=source.attributes.position,c=source.attributes.color,uv=source.attributes.uv,n=source.attributes.normal,ix=source.index?.array||null;
  const vertices=[];for(let i=0;i<p.count;i++)vertices.push([p.getX(i),p.getY(i),p.getZ(i),uv?.getX(i)||0,uv?.getY(i)||0,n?.getX(i)||0,n?.getY(i)||0,n?.getZ(i)||0]);
  const faces=[];for(let i=0;i<(ix?.length||p.count);i+=3){
   const ia=ix?ix[i]:i,ib=ix?ix[i+1]:i+1,ic=ix?ix[i+2]:i+2,a=vertices[ia],b=vertices[ib],d=vertices[ic];
   v1.set(a[0],a[1],a[2]);v2.set(b[0],b[1],b[2]).sub(v1);v3.set(d[0],d[1],d[2]).sub(v1);normal.crossVectors(v2,v3);if(normal.lengthSq()<1e-14)continue;normal.normalize();
   let color=null;if(c)color=rgb(new T.Color().setRGB((c.getX(ia)+c.getX(ib)+c.getX(ic))/3,(c.getY(ia)+c.getY(ib)+c.getY(ic))/3,(c.getZ(ia)+c.getZ(ib)+c.getZ(ic))/3));
   faces.push({i:[ia,ib,ic],normal:normal.toArray(),color});
  }
  g.computeBoundingSphere();const result={vertices,faces,sphere:g.boundingSphere};geometryCache.set(g,result);return result;
 }
 function texture(map){
  if(!map)return null;const old=textureCache.get(map);if(old&&old.version===map.version)return old;
  const source=map.image; if(!source?.width||!source?.height)return null;
  const levels=[];let last=source,w=source.width,h=source.height;
  while(true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.drawImage(last,0,0,w,h);levels.push({pixels:g.getImageData(0,0,w,h).data,w,h});if(w<=16&&h<=16)break;last=c;w=Math.max(1,w>>1);h=Math.max(1,h>>1);}
  const obj={version:map.version,levels,w:levels[0].w,h:levels[0].h,map};textureCache.set(map,obj);return obj;
 }
 function worldFaces(mesh,data,mat){
  const old=meshCache.get(mesh),ele=mesh.matrixWorld.elements,signature=mat.uuid+':'+mat.version+':'+(mat.map?.version||0);
  if(old&&old.signature===signature&&old.matrix.every((a,i)=>a===ele[i]))return old;
  const wv=data.vertices.map(a=>{v.set(a[0],a[1],a[2]).applyMatrix4(mesh.matrixWorld);return v.toArray()});
  nm.getNormalMatrix(mesh.matrixWorld);const vertexLight=data.vertices.map(a=>{normal.set(a[5],a[6],a[7]).applyMatrix3(nm).normalize();
   return mat.userData.bakedLighting?.94+.10*Math.max(0,normal.dot(light)):mat.isMeshBasicMaterial||mat.emissiveIntensity>1?1.06:.68+.39*Math.max(0,normal.dot(light))+.04*normal.y;});
  const base=mat.map?(mat.color?rgb(mat.color):[255,255,255]):(mat.userData?.softwareColor|| (mat.color?rgb(mat.color):[180,180,180]));
  const colors=data.faces.map(face=>face.color?face.color.map((c,k)=>c*base[k]/255):base);
  const result={matrix:[...ele],signature,wv,vertexLight,colors};meshCache.set(mesh,result);return result;
 }
 function viewPoint(x,y,z,m){const e=m.elements;return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],-(e[2]*x+e[6]*y+e[10]*z+e[14])]}
 function resize(w,h){
  width=w;height=h;const s=Math.min(1,maxWidth/w,maxHeight/h);RW=Math.max(160,Math.round(w*s));RH=Math.max(120,Math.round(h*s));
  rasterCanvas.width=RW;rasterCanvas.height=RH;frame=out.createImageData(RW,RH);rgba=frame.data;buffer=new Uint32Array(rgba.buffer);zbuffer=new Float32Array(RW*RH);
 }
 const pack=(r,g,b)=>0xff000000|(Math.min(255,b|0)<<16)|(Math.min(255,g|0)<<8)|Math.min(255,r|0);
 function raster(tri,base,tex,mat,f,transparent=false){
  const ps=tri.map(p=>{const z=1/p[2];return[RW/2+p[0]*f*z,RH/2-p[1]*f*z,z,p[3]*z,p[4]*z,p[5]*z]});
  let [a,b,c]=ps;
  let area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(area)<(mat.userData.fineDetail?.001:.20)||area>0&&mat.side!==T.DoubleSide)return;
  if(area<0){const t=b;b=c;c=t;area=-area;}
  const minx=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxx=Math.min(RW-1,Math.ceil(Math.max(a[0],b[0],c[0]))),
  miny=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxy=Math.min(RH-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  if(minx>maxx||miny>maxy)return;
  const d0x=b[1]-c[1],d0y=c[0]-b[0],d1x=c[1]-a[1],d1y=a[0]-c[0],d2x=a[1]-b[1],d2y=b[0]-a[0],invA=1/area;
  const depth=3/(a[2]+b[2]+c[2]),fog=1-Math.exp(-depth*depth*.000045),mix=1-fog;
  const fr=fog*fogColor[0],fg=fog*fogColor[1],fb=fog*fogColor[2],
   br=base[0]*mix,bg=base[1]*mix,bb=base[2]*mix;
  const map=tex?.map,rx=map?.repeat.x||1,ry=map?.repeat.y||1,ox=map?.offset.x||0,oy=map?.offset.y||0;
  let tl=null;if(tex){const ua=tri[0],ub=tri[1],uc=tri[2],uvArea=Math.abs((ub[3]-ua[3])*(uc[4]-ua[4])-(ub[4]-ua[4])*(uc[3]-ua[3]))*rx*ry*tex.w*tex.h;const lod=clamp(Math.floor(Math.log2(Math.max(1,Math.sqrt(uvArea/area))))-1,0,tex.levels.length-1);tl=tex.levels[lod];}
  let w0=(d0x*(minx+.5-b[0])+d0y*(miny+.5-b[1]))*invA,w1=(d1x*(minx+.5-c[0])+d1y*(miny+.5-c[1]))*invA,w2=(d2x*(minx+.5-a[0])+d2y*(miny+.5-a[1]))*invA;
  const sx0=d0x*invA,sx1=d1x*invA,sx2=d2x*invA,sy0=d0y*invA,sy1=d1y*invA,sy2=d2y*invA;
  for(let y=miny;y<=maxy;y++,w0+=sy0,w1+=sy1,w2+=sy2){
   let u=w0,vv=w1,ww=w2,idx=y*RW+minx;
   for(let x=minx;x<=maxx;x++,idx++,u+=sx0,vv+=sx1,ww+=sx2){
    if(u<-.00001||vv<-.00001||ww<-.00001)continue;
    const zi=u*a[2]+vv*b[2]+ww*c[2];if(zi<=zbuffer[idx]||zi<=0)continue;
    const z=1/zi,shade=(u*a[5]+vv*b[5]+ww*c[5])*z;
    let r=br*shade+fr,g=bg*shade+fg,bv=bb*shade+fb,alpha=1;
    if(tex){
     let tu=(u*a[3]+vv*b[3]+ww*c[3])*z*rx+ox,tv=(u*a[4]+vv*b[4]+ww*c[4])*z*ry+oy;
     tu=map.wrapS===T.RepeatWrapping?tu-Math.floor(tu):clamp(tu,0,.999999);tv=map.wrapT===T.RepeatWrapping?tv-Math.floor(tv):clamp(tv,0,.999999);
     if(map.flipY)tv=1-tv;
     const tx=Math.min(tl.w-1,Math.max(0,(tu*tl.w)|0)),ty=Math.min(tl.h-1,Math.max(0,(tv*tl.h)|0)),k=(ty*tl.w+tx)*4;
     alpha=tl.pixels[k+3]/255*mat.opacity;if(alpha<.06)continue;
     r=br*tl.pixels[k]/255*shade+fr;g=bg*tl.pixels[k+1]/255*shade+fg;bv=bb*tl.pixels[k+2]/255*shade+fb;
    }
    if(transparent&&alpha<.995){const old=buffer[idx];r=r*alpha+(old&255)*(1-alpha);g=g*alpha+((old>>8)&255)*(1-alpha);bv=bv*alpha+((old>>16)&255)*(1-alpha);}
    buffer[idx]=pack(r,g,bv);if(!transparent||mat.depthWrite)zbuffer[idx]=zi;
   }
  }
 }
 function render(scene,camera,now){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);zbuffer.fill(0);
  const m=camera.matrixWorldInverse,f=RH/(2*Math.tan(camera.fov*Math.PI/360));
  for(let y=0;y<RH;y++){let t=y/RH;buffer.fill(pack(lerp(252,161,t),lerp(235,192,t),lerp(200,177,t)),y*RW,(y+1)*RW);}
  const opaque=[],transparent=[],glow=[];
  scene.traverseVisible(mesh=>{
   if(mesh.isSprite){glow.push(mesh);return;}
   if(!mesh.isMesh||!mesh.geometry||mesh.userData.softwareSkip)return;
   const mat=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;if(!mat||!mat.visible)return;
   const data=dataFor(mesh.userData.softwareGeometry||mesh.geometry);if(!data.sphere)return;
   v.copy(data.sphere.center).applyMatrix4(mesh.matrixWorld);const center=viewPoint(v.x,v.y,v.z,m),e=mesh.matrixWorld.elements,
   radius=data.sphere.radius*Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]));
   if(center[2]+radius<near||center[2]-radius>230)return;
   if(center[2]>radius&&f*radius/(center[2]-radius)<(mat.userData.fineDetail?.25:.7))return;
   if(center[2]>radius&&(Math.abs(center[0])*f>RW*.5*center[2]+radius*(f+RW*.5)||Math.abs(center[1])*f>RH*.5*center[2]+radius*(f+RH*.5)))return;
   const entry={mesh,mat,data,depth:center[2]};(mat.transparent?transparent:opaque).push(entry);
  });
  const draw=({mesh,mat,data},trans)=>{
   const world=worldFaces(mesh,data,mat),tex=texture(mat.map);
   const views=world.wv.map((q,i)=>[...viewPoint(q[0],q[1],q[2],m),data.vertices[i][3],data.vertices[i][4],world.vertexLight[i]]);
   for(let j=0;j<data.faces.length;j++){
    const p=data.faces[j].i.map(i=>views[i]);if(p.every(a=>a[2]<near))continue;
    const clipped=p.every(a=>a[2]>=near)?p:clipNear(p);if(clipped.length<3)continue;
    for(let i=1;i<clipped.length-1;i++)raster([clipped[0],clipped[i],clipped[i+1]],world.colors[j],tex,mat,f,trans);
   }
  };
  opaque.sort((a,b)=>a.depth-b.depth);for(const q of opaque)draw(q,false);
  transparent.sort((a,b)=>b.depth-a.depth);for(const q of transparent)draw(q,true);
  out.putImageData(frame,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(rasterCanvas,0,0,width,height);
  for(const sprite of glow){v.setFromMatrixPosition(sprite.matrixWorld);const p=viewPoint(v.x,v.y,v.z,m),screen=cameraProject(p,width,height,camera.fov);if(!screen)continue;
   const r=clamp(height*1.1/p[2],4,100);if(screen[0]<-r||screen[0]>width+r||screen[1]<-r||screen[1]>height+r)continue;
   const px=Math.round(screen[0]*RW/width),py=Math.round(screen[1]*RH/height);if(px>=0&&px<RW&&py>=0&&py<RH&&zbuffer[py*RW+px]>1/p[2]+.025)continue;
   ctx.save();ctx.globalAlpha=sprite.material.opacity;let gr=ctx.createRadialGradient(screen[0],screen[1],0,screen[0],screen[1],r);gr.addColorStop(0,'#ffd08d7a');gr.addColorStop(.3,'#ffb25a42');gr.addColorStop(1,'#ffab4b00');ctx.fillStyle=gr;ctx.fillRect(screen[0]-r,screen[1]-r,r*2,r*2);ctx.restore();
  }
 }
 return{resize,render,dispose(){}};
}
