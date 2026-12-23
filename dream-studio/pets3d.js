// Photographic 2.5D characters inside the real 3D room. No sculpted dog meshes.
// Each character uses multi-angle photographs and a gait synchronized to travel.
import * as T from './vendor/three.module.min.js';
const {sin,cos,PI,atan2,hypot}=Math;
const sprites=new Map(),frameLoad=new Map();
function loadPhoto(name){if(frameLoad.has(name))return frameLoad.get(name);let a={ready:false,image:null};frameLoad.set(name,a);let im=new Image();im.onload=()=>{a.ready=true;a.image=im};im.onerror=()=>{a.error=true};im.src='./photo-pets/'+name+'.webp?v=11';return a}
function warm(name){for(let elev of ['low','high'])for(let dir=0;dir<5;dir++)for(let phase=0;phase<4;phase++)loadPhoto(name+'-'+elev+'-'+dir+'-'+phase)}
function manifest(name){if(sprites.has(name))return sprites.get(name);let a={ready:false,data:null};sprites.set(name,a);fetch('./photo-pets/'+name+'.json?v=11').then(r=>r.json()).then(d=>{a.data=d;a.ready=true;warm(name)}).catch(()=>warm(name));return a}
export function spriteView(relative,elevation){const angle=atan2(sin(relative),cos(relative));return {dir:Math.min(4,Math.round(Math.abs(angle)/(PI/4))),flip:angle>0&&Math.abs(angle)>PI/8&&Math.abs(angle)<7*PI/8,elev:elevation>PI*.205?'high':'low'}}
const cameraUp=new T.Vector3(),target=new T.Vector3();
export class Spitz {
 constructor(color,seed,x,z,shadowTex,high=true){this.seed=seed;this.modelName=color==='gold'?'porshik':'balu';this.root=new T.Group();this.root.position.set(x,0,z);this.root.name=color==='gold'?'Поршик':'Балу';this.group=new T.Group();this.root.add(this.group);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;this.canvas=canvas;this.ctx=canvas.getContext('2d');this.tex=new T.CanvasTexture(canvas);this.tex.colorSpace=T.SRGBColorSpace;this.tex.anisotropy=4;this.tex.generateMipmaps=true;this.mat=new T.MeshBasicMaterial({map:this.tex,color:0xffffff,transparent:true,alphaTest:.045,depthWrite:true,side:T.DoubleSide,toneMapped:false});
 this.sprite=new T.Mesh(new T.PlaneGeometry(1,1,4,5),this.mat);this.sprite.userData.photoPet=true;this.sprite.userData.dynamicPet=true;this.sprite.userData.staticRaster=true;this.sprite.castShadow=false;this.sprite.receiveShadow=false;this.sprite.visible=false;this.root.add(this.sprite);this.meta=manifest(this.modelName);
 if(shadowTex){let s=new T.Mesh(new T.PlaneGeometry(.70,.48),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.74}));s.rotation.x=-PI/2;s.position.y=.047;s.userData.staticRaster=true;s.userData.dynamicPet=true;s.visible=false;this.root.add(s);this.shadow=s}
 this.attention=0;this.speed=.38+this.random()*.09;this.velocity=0;this.target=null;this.pause=1.8+this.random()*1.4;this.travel=0;this.walking=false;this.phase=this.random()*7;this.current='';this.headTilt=0;this.greeting=0;
 }
 renderArt(camera,mode){const p=this.root.position,dx=camera.position.x-p.x,dz=camera.position.z-p.z,az=atan2(dx,dz)-this.group.rotation.y,elevation=atan2(camera.position.y-p.y,hypot(dx,dz));let view=spriteView(az,elevation);
 let phase=this.walking?1+Math.floor(this.travel/.055)%3:0;
 // The gait uses real image frames, at a phase proportional to actual distance
 // traveled. Idle and attention use separate standing poses.
 let key=this.modelName+'-'+view.elev+'-'+view.dir+'-'+phase,a=loadPhoto(key);
 if(!a.ready){let fallback=this.modelName+'-low-'+view.dir+'-0';a=loadPhoto(fallback);if(!a.ready)return;key=fallback}
 const id=key+':'+view.flip;if(id!==this.current){this.current=id;let im=a.image;this.ctx.clearRect(0,0,512,512);this.ctx.save();if(view.flip){this.ctx.translate(512,0);this.ctx.scale(-1,1)}this.ctx.drawImage(im,0,0,512,512);this.ctx.restore();this.canvas.__textureRevision=(this.canvas.__textureRevision||0)+1;this.tex.needsUpdate=true}
 const height=.59*(view.elev==='high'?1.05:1),width=height;this.sprite.scale.set(width,height,1);this.sprite.quaternion.copy(camera.quaternion);cameraUp.set(0,1,0).applyQuaternion(camera.quaternion);
 // Render feet anchored on real floor with gentle breathing and walk bounce.
 const bob=this.greeting>0?Math.sin(this.greeting*7)*.012:this.walking?Math.max(0,sin(this.travel*PI/.055))*.008:sin(this.phase*1.2)*.002;
 this.sprite.position.copy(cameraUp.multiplyScalar(height*.44+bob));this.sprite.position.y+=.025;this.sprite.visible=true;if(this.greeting>0)this.sprite.rotateZ(Math.sin(this.greeting*4)*.035);
 // A subtle chest/coat breathing deformation while standing, fixed paws.
 let attr=this.sprite.geometry.attributes.position;for(let i=0;i<attr.count;i++){let u=this.sprite.geometry.attributes.uv.getX(i),v=this.sprite.geometry.attributes.uv.getY(i),f=Math.max(0,v-.18)*.012;let breath=sin(this.phase*2.2)*(this.walking?.35:1);attr.setX(i,(u-.5)*(1+f*breath));attr.setY(i,v-.5+f*breath*.45)}attr.needsUpdate=true;
 if(this.shadow){this.shadow.visible=true;this.shadow.rotation.z=-this.group.rotation.y;this.shadow.scale.set(1+this.velocity*.10,.86,1)}
 }
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296}
 choose(blocked,other){let p=this.root.position;for(let k=0;k<32;k++){let x=-5.4+this.random()*10.8,z=-4.0+this.random()*8;if(hypot(x-p.x,z-p.z)<1.1||blocked(x,z)||other&&hypot(x-other.x,z-other.z)<.66)continue;this.target=[x,z];return}this.target=null;this.pause=.8}
 greet(pose){this.pause=4.2;this.attention=4.2;this.greeting=2.5;this.target=null;this.velocity=0;this.walking=false;this.group.rotation.y=atan2(pose.x-this.root.position.x,pose.z-this.root.position.z);return this.root.name;}
 step(dt,blocked,other){let p=this.root.position;this.phase+=dt;this.attention=Math.max(0,this.attention-dt);this.greeting=Math.max(0,this.greeting-dt);
 if(this.pause>0){this.pause-=dt;this.velocity*=Math.max(0,1-dt*7);this.walking=false;return}
 if(!this.target)this.choose(blocked,other);if(!this.target)return;let dx=this.target[0]-p.x,dz=this.target[1]-p.z,d=hypot(dx,dz);if(d<.13){this.target=null;this.pause=.8+this.random()*2.8;this.velocity=0;this.walking=false;return}
 let a=atan2(dx,dz),cur=this.group.rotation.y,delta=atan2(sin(a-cur),cos(a-cur));this.group.rotation.y+=delta*Math.min(1,dt*6);
 // Decelerate when turning or arriving, rather than slide sideways.
 let desired=this.speed*Math.min(1,d/.35)*(Math.abs(delta)>.65?.24:1);this.velocity+=(desired-this.velocity)*Math.min(1,dt*4);
 let step=Math.min(d,this.velocity*dt),nx=p.x+sin(this.group.rotation.y)*step,nz=p.z+cos(this.group.rotation.y)*step;
 if(blocked(nx,nz)||other&&hypot(nx-other.x,nz-other.z)<.45){this.target=null;this.pause=.18+this.random()*.6;this.velocity=0;this.walking=false;return}
 p.x=nx;p.z=nz;this.travel+=step;this.walking=this.velocity>.055;
 }
}
