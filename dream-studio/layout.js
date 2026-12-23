// Centralized room geometry in world metres. Keep marker, model placement and
// collision footprints aligned in both normal and mirrored rooms.
export const ROOM_SCALE={x:1.28,y:1.08,z:1.25};
export const SIGN_MOUNT={x:0,y:3.30,z:-3.40,width:3.28,height:.47,depth:.085};
export const FIXED_RACKS=Object.freeze([
 {x:-4.55,z:-1.0},{x:4.55,z:-1.0},{x:-4.55,z:1.47},{x:4.55,z:1.47}
]);
export const FIXED_LAMPS=Object.freeze([
 // All lamps stand on existing side rack tops; no freestanding pedestals.
 {x:-4.55,z:-1.37},{x:4.55,z:-1.37},{x:-4.55,z:1.80},{x:4.55,z:1.80}
]);
export const FIXED_PLANTS=Object.freeze([{x:-4.55,z:-3.54},{x:4.55,z:-3.54}]);
export function equipmentPosition(e,mirror=false){
 let [x,y,z]=e.pos;
 const deskGroup=['desk','computer','interface','mixer','monitorL','monitorR','headphones','chair'];
 if(deskGroup.includes(e.id)){
  z-=.92;if(e.id==='mixer'){x=0;y=1.23;z=-2.75}
  if(e.id==='interface'){x=-2.15;y=1.22}
  if(e.id==='headphones')x=2.16;if(e.id==='chair')x=.72;
 }else{
  x*=ROOM_SCALE.x;z*=ROOM_SCALE.z;
  if(e.id==='table')z-=.30;
  if(['panel','trap'].includes(e.id))y*=ROOM_SCALE.y;
  if(e.id==='panel')y=3.60;
  // Full drum kit (inc. stool and cymbal stands), with space away from desk,
  // side racks, wall and decorative plants. Flip only x in mirrored rooms.
  if(e.id==='drums'){x=3.90;y=.65;z=-3.55}
  if(e.id==='midi')x=-3.90;
  if(e.id==='guitar')x=-4.65;
 }
 if(mirror&&!['monitorL','monitorR','interface','mixer','computer','headphones'].includes(e.id))x=-x;
 return [x,y,z];
}
export function fixedFootprints(pad=0){
 let racks=FIXED_RACKS.map(r=>({name:'rack',x:r.x*ROOM_SCALE.x,z:r.z*ROOM_SCALE.z,w:.47+pad,d:1.52+pad}));
 let plants=FIXED_PLANTS.map(r=>({name:'plant',x:r.x*ROOM_SCALE.x,z:r.z*ROOM_SCALE.z,w:.50+pad,d:.49+pad}));
 return [...racks,...plants];
}
export const STATIC_SIGN_CLEARANCE=.47;
export function overlaps(a,b,gap=0){return Math.abs(a.x-b.x)<a.w+b.w+gap&&Math.abs(a.z-b.z)<a.d+b.d+gap;}
