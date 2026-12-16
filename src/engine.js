import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';
import { MAP, EXTRACTION } from './world.js';

const WORLD_SCALE=3.2;
const mat = (color, roughness=.86, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const M = {
  asphalt:mat('#343a3b'), concrete:mat('#777a72'), curb:mat('#a5a397'), grass:mat('#555b43'),
  glass:mat('#263b43',.24,.45), darkGlass:mat('#101c23',.2,.5), brick:mat('#82796c'),
  plaster:mat('#b0a18a'), white:mat('#b9b8ae'), roof:mat('#454943'), metal:mat('#303a3c',.35,.7),
  roadLine:mat('#d4c99d'), foliage:mat('#394b35'), trunk:mat('#514333'),
  uniform:mat('#4b5944'), vest:mat('#303b31'), skin:mat('#98785e'), boots:mat('#242721'),
  tire:mat('#17191a'), red:mat('#873e32'), blue:mat('#344b58'), cream:mat('#b3a68c'),
  gun:mat('#202521',.35,.65), light:mat('#e5d6a4',.25,.1)
};
function box(parent,x,y,z,w,h,d,material,cast=true) {
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
 mesh.position.set(x,y,z); mesh.castShadow=cast; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function cylinder(parent,x,y,z,r1,r2,h,material,segments=8) {
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);
 mesh.position.set(x,y,z); mesh.castShadow=true; parent.add(mesh); return mesh;
}
function makeBuilding(scene,x,z,seed) {
 const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
 const mansion=seed%11===0, shop=seed%7===0&&!mansion, floors=mansion?2:(seed%3===0?3:seed%4===0?1:2), h=floors*2.35;
 const palette=[M.brick,M.plaster,M.white,mat('#8d8c7d'),mat('#746f66'),mat('#a18e77')];
 const base=palette[seed%palette.length];
 g.scale.set(mansion?1.04:shop?1.02:.9,.42,mansion?1.04:shop?1.02:.9);
 box(g,0,h/2,0,.96,h,.96,base);
 box(g,0,h+.08,0,1.08,.16,1.08,M.roof);
 for(let floor=0;floor<floors;floor++) for(let side=-1;side<=1;side+=2){
  const yy=.72+floor*2.35;
  box(g,side*.27,yy,.493,.22,.78,.025,M.glass,false);
  box(g,side*.27,yy,.515,.24,.045,.035,M.metal,false);
  box(g,side*.27,yy-.4,.57,.31,.045,.16,M.concrete,false);
  box(g,side*.27,yy,.52,.035,.8,.035,M.white,false);
  if(mansion){box(g,side*.42,yy-.1,.62,.06,.9,.06,M.white,false);box(g,side*.27,yy-.48,.64,.38,.045,.25,M.metal,false);}
 }
 box(g,0,.62,.505,.25,1.18,.035,M.darkGlass,false); box(g,0,.15,.54,.43,.08,.08,M.metal,false);
 if(mansion){
  for(const side of [-.34,.34]) cylinder(g,side,.8,.62,.055,.055,1.6,M.white,10);
  box(g,0,1.62,.65,.95,.12,.2,M.white,false); box(g,0,.12,.88,1.4,.12,.5,M.concrete,false);
  for(const side of [-.8,.8]){box(g,side,.28,.86,.08,.56,.08,M.white,false);cylinder(g,side,.62,.86,.12,.12,.12,M.white,10);}
 }
 if(shop){box(g,0,1.35,.64,1.05,.18,.12,M.red,false);box(g,0,1.55,.7,1.1,.06,.2,M.white,false);}
 if(seed%3===0){cylinder(g,.25,h+.48,-.2,.22,.22,.65,M.metal,12);box(g,-.25,h+.22,.15,.32,.35,.32,M.metal);}
 if(seed%2===0) box(g,-.25,1.6,.55,.28,.22,.2,M.metal,false);
 // small entrance steps and low garden wall
 box(g,0,.08,.72,.58,.12,.42,M.concrete,false);
}
function makeVehicle(scene,x,z,kind,color) {
 const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g); g.scale.setScalar(.62);
 const body=mat(color,.48,.22), windows=M.darkGlass;
 const isVan=kind==='van', isTruck=kind==='truck', isBus=kind==='bus';
 const length=isBus?3.25:isTruck?2.55:isVan?1.85:1.55, width=isBus?1.05:isTruck?1.0:.78;
 box(g,0,.52,0,width,.48,length,body); box(g,0,.91,-.12,width*.92,.43,length*(isTruck?.35:isBus?.82:.48),windows);
 if(isTruck) box(g,0,.86,.82,width,.42,.9,mat('#656b66'));
 if(isBus){for(let i=0;i<4;i++)box(g,0,.82,-.9+i*.55,width+.02,.44,.035,windows,false);box(g,0,.22,.12,width,.08,length*.88,M.metal,false);}
 for(const zw of [-length*.34,length*.34]) for(const xw of [-width*.54,width*.54]){const wheel=cylinder(g,xw,.32,zw,.19,.19,.13,M.tire,12);wheel.rotation.z=Math.PI/2;const hub=cylinder(g,xw*1.04,.32,zw,.08,.08,.135,M.metal,10);hub.rotation.z=Math.PI/2;}
 for(const xl of [-.24,.24]){box(g,xl,.59,-length/2-.012,.14,.12,.025,M.light,false);box(g,xl,.55,length/2+.012,.14,.1,.025,M.red,false);}
 box(g,-width/2-.04,.85,-.15,.06,.12,.22,M.metal,false);box(g,width/2+.04,.85,-.15,.06,.12,.22,M.metal,false);
 return g;
}
function makePerson(scene,x,z,kind='civilian',seed=0) {
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.set(.42,.32,.42);scene.add(g);
 const civilian=kind==='civilian';
 const shirt=civilian?[mat('#5d6662'),mat('#806b55'),mat('#414f59'),mat('#8b8170'),mat('#a34e35')][seed%5]:M.uniform;
 const pants=civilian?mat(['#343b3b','#51483d','#303b45'][seed%3]):mat('#343d32');
 const legs=[],arms=[];
 // Anatomical legs with rounded joints, boots and articulated hips.
 for(const side of [-1,1]){
  const hip=new THREE.Group();hip.position.set(side*.115,.88,0);g.add(hip);
  const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.34,4,8),pants);thigh.position.y=-.22;thigh.castShadow=true;hip.add(thigh);
  const knee=new THREE.Mesh(new THREE.SphereGeometry(.076,10,8),pants);knee.position.y=-.43;hip.add(knee);
  const shin=new THREE.Mesh(new THREE.CapsuleGeometry(.062,.31,4,8),pants);shin.position.y=-.62;shin.castShadow=true;hip.add(shin);
  box(hip,0,-.84,.055,.15,.13,.3,M.boots);
  legs.push(hip);
 }
 // Natural torso silhouette, neck and head shared by civilian and soldier rigs.
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.43,5,10),shirt);torso.position.set(0,1.25,0);torso.castShadow=true;g.add(torso);
 const pelvis=new THREE.Mesh(new THREE.BoxGeometry(.34,.2,.22),pants);pelvis.position.set(0,.91,0);g.add(pelvis);
 cylinder(g,0,1.55,0,.075,.075,.16,M.skin,10);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.145,16,12),M.skin);head.position.set(0,1.72,0);head.scale.set(.9,1.12,.95);head.castShadow=true;g.add(head);
 // Ears, nose and eyes give the face readable human features at game distance.
 for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),M.skin);ear.position.set(side*.14,1.72,0);g.add(ear);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.014,6,6),mat('#171817',.4));eye.position.set(side*.052,1.75,.13);g.add(eye);}
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.027,8,6),M.skin);nose.position.set(0,1.70,.145);g.add(nose);
 if(!civilian){
  const vest=new THREE.Mesh(new THREE.CapsuleGeometry(.195,.34,4,8),M.vest);vest.position.set(0,1.25,.035);g.add(vest);
  box(g,0,1.47,0,.4,.12,.31,M.uniform); // helmet
  box(g,0,1.12,.2,.28,.22,.06,M.metal,false);
 } else {
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8),mat(['#28231e','#49372b','#1c2020'][seed%3]));hair.position.set(0,1.82,-.012);hair.scale.set(1, .55, 1);g.add(hair);
  if(seed%3===0)box(g,0,1.86,0,.31,.045,.31,mat('#4a4035'),false);
 }
 // Shoulder joints and tapered arms, with visible hands.
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.24,1.43,0);g.add(shoulder);
  const sleeve=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.3,4,8),shirt);sleeve.position.y=-.2;sleeve.castShadow=true;shoulder.add(sleeve);
  const forearm=new THREE.Mesh(new THREE.CapsuleGeometry(.052,.27,4,8),civilian?M.skin:shirt);forearm.position.set(0,-.48,.025);shoulder.add(forearm);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.055,8,8),M.skin);hand.position.set(0,-.67,.04);shoulder.add(hand);arms.push(shoulder);
 }
 if(!civilian){box(arms[1],0,-.44,.2,.42,.065,.065,M.gun);box(arms[1],.16,-.44,.2,.1,.08,.08,M.gun);}
 g.userData={legs,arms,kind,phase:seed*.73};return g;
}
export class Renderer {
 constructor(canvas){
  this.canvas=canvas; this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5)); this.renderer.shadowMap.enabled=true;
  this.renderer.shadowMap.type=THREE.PCFSoftShadowMap; this.renderer.outputColorSpace=THREE.SRGBColorSpace;
  this.renderer.toneMapping=THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure=1.12;
  this.scene=new THREE.Scene(); this.scene.background=new THREE.Color('#a9b6b8'); this.scene.fog=new THREE.Fog('#a9b6b8',18,52);
  this.camera=new THREE.PerspectiveCamera(76,1,.06,90); this.scene.add(this.camera);
  this.clock=new THREE.Clock(); this.people=[]; this.soldiers=[]; this.hostileById=new Map(); this.vehicles=[]; this.traffic=[]; this.obstacles=[]; this.world=new THREE.Group(); this.world.scale.setScalar(WORLD_SCALE); this.scene.add(this.world); this.buildWorld(); this.resize();
  this.weapon=this.buildWeapon(); this.camera.add(this.weapon); this.camera.position.set(0,1.66,0);
  this.scene.add(new THREE.HemisphereLight('#dce8ee','#555344',2.0));
  const sun=new THREE.DirectionalLight('#fff0d2',3.1); sun.position.set(-12,24,-8); sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=24;sun.shadow.camera.bottom=-24;this.scene.add(sun);
 }
 buildWorld(){
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(MAP[0].length+8,MAP.length+8),M.asphalt);ground.rotation.x=-Math.PI/2;ground.position.set(MAP[0].length/2-.5,-.04,MAP.length/2-.5);ground.receiveShadow=true;this.world.add(ground);
  const roadMat=mat('#414647'),stripe=M.roadLine,walk=[];
  for(let z=0;z<MAP.length;z++) for(let x=0;x<MAP[z].length;x++){
   const tile=MAP[z][x];
   if(tile==='0'||tile==='2'||tile==='3')walk.push([x,z]);
   if(tile==='1'){box(this.world,x,.012,z,1,.035,1,M.concrete,false);makeBuilding(this.world,x,z,x*17+z*31);}
   else {const near=(MAP[z][x-1]==='1'||MAP[z][x+1]==='1'||MAP[z-1]?.[x]==='1'||MAP[z+1]?.[x]==='1');if(near){if(MAP[z][x-1]==='1')box(this.world,x-.44,.018,z,.12,.04,.96,M.concrete,false);if(MAP[z][x+1]==='1')box(this.world,x+.44,.018,z,.12,.04,.96,M.concrete,false);if(MAP[z-1]?.[x]==='1')box(this.world,x,.018,z-.44,.96,.04,.12,M.concrete,false);if(MAP[z+1]?.[x]==='1')box(this.world,x,.018,z+.44,.96,.04,.12,M.concrete,false);}}
  }
  for(let z=1;z<MAP.length-1;z++)for(let x=1;x<MAP[0].length-1;x++)if(MAP[z][x]==='0'&&z%4===0&&x%2===0)box(this.world,x,.012,z,.12,.018,.55,stripe,false);
  // Street lamps, trees and planted verges.
  const props=walk.filter(([x,z])=>x>2&&z>2&&(x+z)%7===0).slice(0,18);
  for(const [x,z] of props){this.obstacles.push({x:x+.36,z,radius:.24});cylinder(this.world,x+.36,.68,z,.045,.045,1.35,M.metal,8);box(this.world,x+.58,1.34,z,.5,.08,.12,M.metal,false);const lamp=new THREE.PointLight('#f2d9a2',.22,5);lamp.position.set(x+.58,1.3,z);this.world.add(lamp);if((x+z)%2===0){this.obstacles.push({x:x-.4,z,radius:.48});cylinder(this.world,x-.4,.8,z,.12,.12,1.6,M.trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.75,1),M.foliage);crown.position.set(x-.4,1.9,z);crown.castShadow=true;this.world.add(crown);}}
  // Parked cars and service vehicles in lay-bys.
  const slots=walk.filter(([x,z])=>x>3&&z>3&&x<MAP[0].length-3&&z<MAP.length-3&&(x*3+z*5)%13===0);
  const colors=['#777c77','#8a4939','#344d5c','#b4a98d','#282e30','#9a9b91'];
  slots.slice(0,5).forEach(([x,z],i)=>{const px=x+(i%2?.25:-.25);this.obstacles.push({x:px,z,radius:i===3?.72:.52});this.vehicles.push(makeVehicle(this.world,px,z,['van','truck','car','bus','car'][i],colors[i%colors.length]));});
  // Moving traffic follows long, open street lanes in both directions.
  const lanes=[1,7,11,15].filter(z=>MAP[z]&&MAP[z].slice(1,-1).split('').every(t=>t==='0'));
  lanes.slice(0,4).forEach((z,i)=>{const vehicle=makeVehicle(this.world,i%2?MAP[0].length-2:1.5,z,i===0?'bus':i===1?'truck':i===2?'van':'car',colors[(i+2)%colors.length]);vehicle.rotation.y=i%2?-Math.PI/2:Math.PI/2;this.traffic.push({mesh:vehicle,z,min:1.5,max:MAP[0].length-1.5,speed:.62+i*.1,reverse:i%2===1,offset:i*3.1});});
  // Pedestrians have individual jobs: walking, market vending, street maintenance and carrying supplies.
  const crowd=walk.filter(([x,z])=>x>2&&z>2&&(x*7+z*3)%5===0).slice(0,Math.min(16,walk.length));
  crowd.forEach(([x,z],i)=>{
   const task=['walk','vendor','worker','porter'][i%4],px=x+(i%3-.9)*.22,pz=z+(i%2-.5)*.35,p=makePerson(this.world,px,pz,'civilian',i);
   p.userData.task=task;this.people.push({mesh:p,origin:p.position.clone(),phase:i*1.7,task,axis:i%2?'x':'z',range:.12+i%3*.04});
   if(task==='vendor'){
    box(this.world,px,.27,pz+.72,.9,.08,.42,mat('#5b4030'));for(const side of [-.38,.38])box(this.world,px+side,.14,pz+.72,.07,.28,.07,M.trunk);
    box(this.world,px,.7,pz+.72,1.08,.06,.58,mat(i%2?'#9a4735':'#536a54'),false);
    for(let n=0;n<3;n++)box(this.world,px-.28+n*.28,.36,pz+.72,.16,.12,.16,mat(['#c49b45','#6c8a4d','#a45b3b'][n]),false);
   } else if(task==='worker'){
    cylinder(this.world,px+.5,.3,pz+.35,.12,.12,.6,M.metal,8);box(this.world,px+.5,.62,pz+.35,.5,.08,.35,mat('#c49b45'),false);
   } else if(task==='porter'){
    box(p,.0,1.82,0,.36,.3,.28,mat('#8b765b'));
   }
  });
  // Distant block silhouettes suggest a city continuing beyond the playable streets.
  for(let i=0;i<7;i++){const h=2.8+(i%3)*1.1;box(this.world,-2.8+i*.8,h/2,-3.2,.7,h,.7,mat(i%2?'#777c78':'#666e6b'),false);}
 }
 buildWeapon(kind='rifle'){
  const g=new THREE.Group(),long=kind==='shotgun'?1.02:kind==='smg'?.48:.72;
  box(g,0,0,0,.16,.18,long,M.gun);box(g,0,.04,-long*.58,.07,.07,long*.78,M.metal);
  box(g,0,.13,-.12,.11,.08,.22,M.gun);box(g,0,-.17,.12,.12,.28,.18,M.gun);
  box(g,0,.09,.05,.05,.05,.2,M.metal);box(g,.02,-.1,-long*.5,.04,.04,.3,M.metal);
  if(kind==='smg'){box(g,0,.2,-.06,.1,.08,.12,M.metal);box(g,0,-.21,.08,.1,.22,.12,M.gun);}
  if(kind==='shotgun'){const barrel=cylinder(g,0,.035,-.63,.045,.045,.88,M.metal,10);barrel.rotation.x=Math.PI/2;box(g,0,-.19,.18,.13,.25,.22,M.trunk);}
  const flash=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),new THREE.MeshBasicMaterial({color:'#ffd477'}));flash.position.set(0,.04,-long*1.05);flash.visible=false;g.add(flash);g.userData.flash=flash;
  g.position.set(.34,-.3,-.58);g.rotation.set(-.08,-.1,0);return g;
 }
 selectWeapon(kind){if(this.currentWeapon===kind)return;this.camera.remove(this.weapon);this.weapon=this.buildWeapon(kind);this.camera.add(this.weapon);this.currentWeapon=kind;}
 resize(){const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
 render(game){
  const p=game.player;this.camera.position.set(p.x*WORLD_SCALE,1.66,p.y*WORLD_SCALE);
  this.camera.rotation.order='YXZ';this.camera.rotation.y=-Math.PI/2-p.angle;
  const t=game.time||0;this.selectWeapon(game.weapon||'rifle');
  const moving=!!game.moving,recoil=game.muzzleFlash||0,reloading=!!game.reloading;
  this.weapon.position.y=-.3+(moving?Math.sin(t*10)*.012:0)+recoil*.18+(reloading?-.15:0);
  this.weapon.position.x=.34+(moving?Math.cos(t*5)*.008:0);
  this.weapon.rotation.x=-.08-recoil*.9+(reloading?Math.sin(t*9)*.22:0);this.weapon.userData.flash.visible=recoil>.025;
  for(const enemy of game.enemies||[]){let soldier=this.hostileById.get(enemy.id);if(!soldier){soldier=makePerson(this.world,enemy.x,enemy.y,'hostile',enemy.id);this.hostileById.set(enemy.id,soldier);this.soldiers.push(soldier);}soldier.visible=!!enemy.alive;if(enemy.alive){soldier.position.set(enemy.x,0,enemy.y);soldier.rotation.y=Math.atan2(p.x-enemy.x,p.y-enemy.y);const phase=t*8+enemy.id;for(let i=0;i<2;i++){soldier.userData.legs[i].rotation.x=Math.sin(phase)*.42;soldier.userData.arms[i].rotation.x=-.18-Math.sin(phase)*.18;}}}
  this.people.forEach((person,i)=>{const m=person.mesh,phase=t*2+person.phase;if(person.task==='walk'||person.task==='porter'){const drift=Math.sin(t*.25+person.phase)*person.range;m.position[person.axis]=person.origin[person.axis]+drift;}else m.position.y=Math.sin(t*2+person.phase)*.012;for(let j=0;j<2;j++){m.userData.legs[j].rotation.x=(person.task==='walk'||person.task==='porter')?Math.sin(phase)*.48:0;m.userData.arms[j].rotation.x=person.task==='worker'?Math.sin(t*4+person.phase)*.55:person.task==='vendor'?Math.sin(t*2+person.phase)*.24:Math.sin(phase+Math.PI)*.1;}});
  this.traffic.forEach(v=>{const span=v.max-v.min,progress=(t*v.speed+v.offset)%span;v.mesh.position.x=v.reverse?v.max-progress:v.min+progress;v.mesh.position.z=v.z;});
  this.renderer.render(this.scene,this.camera);
 }
}
