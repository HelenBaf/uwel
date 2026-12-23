// Camera pose and collision bounds, browser-independent.
export const normalizeAngle=a=>((a%360)+360)%360;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const EYE_HEIGHT=1.65;
export function startPose(){return {x:0,z:2.80,y:EYE_HEIGHT,yaw:0,pitch:0}}
export function eyeFov(aspect,wide,zoom=1){const horizontal=wide?106:78;let v=2*Math.atan(Math.tan(horizontal*Math.PI/360)/Math.max(.3,aspect))*180/Math.PI;return clamp(clamp(v,wide?51:37,wide?91:73)/zoom,30,109)}
export function lookDirection(yaw,pitch=0){let a=yaw*Math.PI/180,p=pitch*Math.PI/180;return [Math.sin(a)*Math.cos(p),Math.sin(p),-Math.cos(a)*Math.cos(p)]}
export function turn(pose,yaw,pitch){return {...pose,yaw:normalizeAngle(yaw),pitch:clamp(pitch,-68,65)}}
export function walk(pose,fwd,side,blocked=[]){let [x,_,z]=lookDirection(pose.yaw),dx=x*fwd+(-z)*side,dz=z*fwd+x*side;
let nx=clamp(pose.x+dx,-5.90,5.90),nz=clamp(pose.z+dz,-4.55,4.55);
const collision=(x,z)=>blocked.some(b=>Math.abs(x-b.x)<b.w&&Math.abs(z-b.z)<b.d);
if(collision(nx,pose.z))nx=pose.x;if(collision(nx,nz))nz=pose.z;return {...pose,x:nx,z:nz,y:EYE_HEIGHT}}
export function facePoint(pose,target){let dx=target[0]-pose.x,dz=target[2]-pose.z,dy=target[1]-pose.y;return turn(pose,Math.atan2(dx,-dz)*180/Math.PI,Math.atan2(dy,Math.hypot(dx,dz))*180/Math.PI)}
