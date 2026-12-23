import * as T from './vendor/three.module.min.js';
/* Canvas renderer for browsers with no WebGL. The same live 3D geometry,
camera, room layout, and lights drive the perspective fallback. */
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3(),P=new T.Vector3(),V=new T.Vector3(),AB=new T.Vector3(),AC=new T.Vector3(),K=new T.Vector3(-.4,1,.55).normalize();
const textureCache=new WeakMap();
const clamp=(v,a=0,b=255)=>Math.max(a,Math.min(b,v));
export class SoftwareRenderer{
constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');this.shadowMap={};this.ratio=1;this.bg='#090b10';this.toneMappingExposure=1;}
setPixelRatio(v){this.ratio=Math.min(v,1)}
setClearColor(v){this.bg='#'+new T.Color(v).getHexString()}
setSize(w,h,css=true){let factor=Math.min(this.ratio,1050/Math.max(w,h));let W=Math.round(w*factor),H=Math.round(h*factor);if(this.domElement.width!==W||this.domElement.height!==H){this.domElement.width=W;this.domElement.height=H}if(css){this.domElement.style.width=w+'px';this.domElement.style.height=h+'px'}}
render(scene,camera){const c=this.ctx,w=this.domElement.width,h=this.domElement.height;if(!w||!h)return;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);let faces=[],lights=[];const canCache=scene.userData.hasPhotoPets===true;const cacheKey=canCache?[w,h,scene.userData.renderRevision||0,...camera.matrixWorldInverse.elements.map(v=>Math.round(v*10000)),...camera.projectionMatrix.elements.map(v=>Math.round(v*10000))].join(','):null;const reuse=canCache&&this.roomCache?.key===cacheKey;scene.traverseVisible(o=>{if((o.isPointLight||o.isSpotLight)&&o.intensity>0)lights.push({position:o.getWorldPosition(new T.Vector3()),color:o.color,intensity:o.intensity})});
let cp=camera.position;function project(v){P.copy(v).project(camera);return [(P.x+1)*w/2,(1-P.y)*h/2,P.z]}
function clipNear(verts){const near=camera.near*1.03;let out=[];for(let i=0;i<verts.length;i++){let a=verts[i],b=verts[(i+1)%verts.length],inside=a.depth>=near,next=b.depth>=near;if(inside)out.push(a);if(inside!==next){let t=(near-a.depth)/(b.depth-a.depth);out.push({p:a.p.clone().lerp(b.p,t),depth:near,uv:[a.uv[0]+(b.uv[0]-a.uv[0])*t,a.uv[1]+(b.uv[1]-a.uv[1])*t],lit:(a.lit??1)+((b.lit??1)-(a.lit??1))*t,shade:a.shade&&b.shade?a.shade.map((v,k)=>v+(b.shade[k]-v)*t):null})}}return out}
function vert(p,i,uv,map,lit=1,shade=null){return {p:p.clone(),shade,depth:-P.copy(p).applyMatrix4(camera.matrixWorldInverse).z,uv:uv?[uv.getX(i)*(map?.repeat.x??1),1-uv.getY(i)*(map?.repeat.y??1)]:[0,0],lit}}
scene.traverseVisible(o=>{
 if(!o.isMesh||!o.material||!o.geometry?.attributes.position||(reuse&&!o.userData.dynamicPet))return;let g=o.geometry,m=o.material;if(Array.isArray(m))m=m[0];if(m.visible===false||m.opacity===0)return;
 const pos=g.attributes.position,idx=g.index,uv=g.attributes.uv,world=o.matrixWorld,sz=idx?idx.count:pos.count;let soft=o.userData.smooth&&g.attributes.normal,normalMatrix=soft?new T.Matrix3().getNormalMatrix(world):null;const lightAt=i=>{if(!soft)return 1;let n=new T.Vector3().fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normalMatrix);return .48+.57*Math.max(0,n.dot(K))+.11*Math.max(0,n.y)};
 const base=m.color||new T.Color(0xffffff),rgb=[base.r,base.g,base.b],texture=m.map?.image, useTexture=texture&&typeof texture.getContext==='function';
 const softColors=soft?new Map():null;
 function vertexColor(i,p){if(softColors?.has(i))return softColors.get(i);let n=new T.Vector3().fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normalMatrix),h=.48+.55*Math.max(0,n.dot(K))+.10*Math.max(0,n.y),v=rgb.map(x=>x*h);for(let l of lights){V.subVectors(l.position,p);let di=V.length(),q=l.intensity*.11/(1+di*di)*Math.max(0,n.dot(V.normalize()));v[0]+=rgb[0]*l.color.r*q;v[1]+=rgb[1]*l.color.g*q;v[2]+=rgb[2]*l.color.b*q}
 if(m.emissiveIntensity>0&&m.emissive){v[0]+=m.emissive.r*m.emissiveIntensity*.3;v[1]+=m.emissive.g*m.emissiveIntensity*.3;v[2]+=m.emissive.b*m.emissiveIntensity*.3}
 const result=v.map(x=>Math.round(clamp(Math.pow(Math.max(0,x),1/2.2)*255)));softColors.set(i,result);return result;
 }
 // Box/plane faces retain their paired triangles and use actual projection.
 for(let j=0;j<sz;j+=3){let i0=idx?idx.getX(j):j,i1=idx?idx.getX(j+1):j+1,i2=idx?idx.getX(j+2):j+2;
 A.fromBufferAttribute(pos,i0).applyMatrix4(world);B.fromBufferAttribute(pos,i1).applyMatrix4(world);C.fromBufferAttribute(pos,i2).applyMatrix4(world);AB.subVectors(B,A);AC.subVectors(C,A);N.crossVectors(AB,AC).normalize();V.subVectors(cp,A);if(N.dot(V)<0&&m.side!==T.DoubleSide)continue;
 const arch=o.userData.archSurface===true;
 function shadeAt(p){let baseLight=.33+.49*Math.max(0,N.dot(K))+.09*Math.max(0,N.y),v=rgb.map(x=>x*baseLight);for(let l of lights){V.subVectors(l.position,p);let di=V.length(),q=l.intensity*.19/(1+di*di)*Math.max(.08,N.dot(V.normalize()));v[0]+=rgb[0]*l.color.r*q;v[1]+=rgb[1]*l.color.g*q;v[2]+=rgb[2]*l.color.b*q}return v.map(x=>Math.round(clamp(Math.pow(Math.max(0,x),1/2.2)*255)))}
 let verts=clipNear([vert(A,i0,uv,m.map,lightAt(i0),soft?vertexColor(i0,A):arch?shadeAt(A):null),vert(B,i1,uv,m.map,lightAt(i1),soft?vertexColor(i1,B):arch?shadeAt(B):null),vert(C,i2,uv,m.map,lightAt(i2),soft?vertexColor(i2,C):arch?shadeAt(C):null)]);if(verts.length<3)continue;
 let centroid=A.clone().add(B).add(C).multiplyScalar(1/3),illum=.48+.57*Math.max(0,N.dot(K))+.11*Math.max(0,N.y),rs=rgb.map(x=>x*illum);
 if(m.emissiveIntensity>0&&m.emissive){rs[0]+=m.emissive.r*m.emissiveIntensity*.36;rs[1]+=m.emissive.g*m.emissiveIntensity*.36;rs[2]+=m.emissive.b*m.emissiveIntensity*.36}
 for(let l of lights){V.subVectors(l.position,centroid);let di=V.length();let p=l.intensity*.16/(1+di*di)*Math.max(.15,N.dot(V.normalize()));rs[0]+=rgb[0]*l.color.r*p;rs[1]+=rgb[1]*l.color.g*p;rs[2]+=rgb[2]*l.color.b*p}
 if(m.isMeshBasicMaterial&&!useTexture)rs=rgb;let color='rgb('+rs.map(v=>Math.round(clamp(Math.pow(Math.max(0,v),1/2.2)*255))).join(',')+')';
 for(let k=1;k<verts.length-1;k++){let vs=[verts[0],verts[k],verts[k+1]],ps=vs.map(q=>project(q.p)),[a,b,d]=ps;
 if(Math.max(a[0],b[0],d[0])<0||Math.min(a[0],b[0],d[0])>w||Math.max(a[1],b[1],d[1])<0||Math.min(a[1],b[1],d[1])>h)continue;
 let det=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(Math.abs(det)<.09)continue;
 let depth=(a[2]+b[2]+d[2])/3;
 faces.push({a,b,d,depth,color,dynamic:!!o.userData.dynamicPet,texture:useTexture?texture:null,uv:useTexture&&uv?vs.map(q=>q.uv):null,inv:vs.map(q=>1/q.depth),smooth:soft?vs.map(q=>Math.pow(q.lit/Math.max(.35,illum),.45)):null,alpha:m.opacity??1,shade:rs.map(v=>Math.round(clamp(Math.pow(Math.max(0,v),1/2.2)*255))),unlit:m.isMeshBasicMaterial||texture?.height===270,transparent:m.transparent,staticRaster:o.userData.staticRaster===true,vertexShade:soft||arch?vs.map(q=>q.shade):null,tint:rgb.map(v=>Math.pow(v,1/2.2))}); }

 }});
 // CPU depth-buffered rasterization. This avoids painter-order clipping
 // on long walls, floor planks, rugs and overlapping studio equipment.
 let data=c.createImageData(w,h),out=data.data,zbuffer=new Float32Array(w*h);if(reuse){out.set(this.roomCache.pixels);zbuffer.set(this.roomCache.depth)}else zbuffer.fill(2);
 let bg=scene.background?.isColor?scene.background.getHex():new T.Color(this.bg).getHex(),br=bg>>16&255,bgC=bg>>8&255,bb=bg&255;
 if(!reuse)for(let i=0;i<out.length;i+=4){out[i]=br;out[i+1]=bgC;out[i+2]=bb;out[i+3]=255}
 faces.sort((a,b)=>Number(a.dynamic)-Number(b.dynamic)||Number(a.transparent)-Number(b.transparent)||b.depth-a.depth);let saved=reuse;
 for(let f of faces){
 if(canCache&&!saved&&f.dynamic){this.roomCache={key:cacheKey,pixels:new Uint8ClampedArray(out),depth:new Float32Array(zbuffer)};saved=true;}
 let [a,b,d]=[f.a,f.b,f.d],x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],d[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],d[1])));
 let den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(Math.abs(den)<.01)continue;
 let tex=null,tw=0,th=0;
 if(f.texture&&f.uv){
 let original=f.texture,revision=original.__textureRevision||0,level=0;
 if(!f.transparent){let density=0;let p=[f.a,f.b,f.d];for(let i=0;i<3;i++){let j=(i+1)%3,du=(f.uv[i][0]-f.uv[j][0])*original.width,dv=(f.uv[i][1]-f.uv[j][1])*original.height,ds=Math.max(1,Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]));density=Math.max(density,Math.hypot(du,dv)/ds)}level=Math.max(0,Math.min(5,Math.floor(Math.log2(Math.max(1,density)))))}
 let entry=textureCache.get(original);if(!entry||entry.revision!==revision){entry={revision,levels:{}};textureCache.set(original,entry)}
 if(!entry.levels[level]){let sc=1/(2**level),width=Math.max(1,Math.round(original.width*sc)),height=Math.max(1,Math.round(original.height*sc)),source=original;if(level>0){source=document.createElement('canvas');source.width=width;source.height=height;let ctx=source.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(original,0,0,width,height)}entry.levels[level]={width,height,data:source.getContext('2d').getImageData(0,0,width,height).data}}
 let m=entry.levels[level];tw=m.width;th=m.height;tex=m.data;
 }

 const [sr,sg,sb]=f.shade;const uv=f.uv;
 for(let y=y0;y<=y1;y++){let u=((b[1]-d[1])*(x0+.5-d[0])+(d[0]-b[0])*(y+.5-d[1]))/den,v=((d[1]-a[1])*(x0+.5-d[0])+(a[0]-d[0])*(y+.5-d[1]))/den,du=(b[1]-d[1])/den,dv=(d[1]-a[1])/den;
 for(let x=x0;x<=x1;x++,u+=du,v+=dv){let t=1-u-v;if(u<-.0001||v<-.0001||t<-.0001)continue;let z=u*a[2]+v*b[2]+t*d[2],pi=y*w+x;if(z>zbuffer[pi]+.000001)continue;
 let intensity=f.smooth?u*f.smooth[0]+v*f.smooth[1]+t*f.smooth[2]:1;let r=sr*intensity,g=sg*intensity,bl=sb*intensity,alpha=f.alpha;if(f.vertexShade){let q=f.vertexShade;r=u*q[0][0]+v*q[1][0]+t*q[2][0];g=u*q[0][1]+v*q[1][1]+t*q[2][1];bl=u*q[0][2]+v*q[1][2]+t*q[2][2]}if(tex){let pu=u*f.inv[0],pv=v*f.inv[1],pt=t*f.inv[2],sum=pu+pv+pt;let uu=(pu*uv[0][0]+pv*uv[1][0]+pt*uv[2][0])/sum,vv=(pu*uv[0][1]+pv*uv[1][1]+pt*uv[2][1])/sum;let tx=Math.min(tw-1,Math.floor(((uu%1+1)%1)*tw)),ty=Math.min(th-1,Math.floor(((vv%1+1)%1)*th)),ti=(ty*tw+tx)*4;alpha*=tex[ti+3]/255;if(f.unlit){r=tex[ti]*f.tint[0];g=tex[ti+1]*f.tint[1];bl=tex[ti+2]*f.tint[2]}else{r=r*(.24+.91*tex[ti]/255);g=g*(.24+.91*tex[ti+1]/255);bl=bl*(.24+.91*tex[ti+2]/255)}}
 if(alpha<.02)continue;let k=pi*4;out[k]=r*alpha+out[k]*(1-alpha);out[k+1]=g*alpha+out[k+1]*(1-alpha);out[k+2]=bl*alpha+out[k+2]*(1-alpha);if(!f.transparent||alpha>.95)zbuffer[pi]=z;
 }}
 }
 if(canCache&&!saved)this.roomCache={key:cacheKey,pixels:new Uint8ClampedArray(out),depth:new Float32Array(zbuffer)};
 // Filmic contrast and lens-edge falloff for compatibility renderer.
 const cr=Array.from({length:256},(_,i)=>Math.pow(i/255,1.11)*261),cg=Array.from({length:256},(_,i)=>Math.pow(i/255,1.13)*255),cb=Array.from({length:256},(_,i)=>Math.pow(i/255,1.16)*251);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){let k=(yy*w+xx)*4,rx=(xx/w-.5)*2,ry=(yy/h-.5)*2,vig=1-.09*Math.min(1,(rx*rx+ry*ry)/1.7);out[k]=cr[out[k]]*vig;out[k+1]=cg[out[k+1]]*vig;out[k+2]=cb[out[k+2]]*vig;}
 c.putImageData(data,0,0);
 c.globalAlpha=1;
}
dispose(){this.roomCache=null;}
}
