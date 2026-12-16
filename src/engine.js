import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';
import { MAP, EXTRACTION } from './world.js';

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
 const palette=[M.brick,M.plaster,M.white,mat('#8d8c7d'),mat('#746f66')];
 const base=palette[seed%palette.length], floors=seed%3===0?3:seed%4===0?1:2, h=floors*2.35;
 box(g,0,h/2,0,.96,h,.96,base);
 box(g,0,h+.08,0,1.08,.16,1.08,M.roof);
 // facade pilasters, recessed windows, balconies and entrance
 for(let floor=0;floor<floors;floor++) for(let side=-1;side<=1;side+=2){
   const yy=.72+floor*2.35;
   box(g,side*.27,yy,.493,.22,.78,.025,M.glass,false);
   box(g,side*.27,yy,.515,.24,.045,.035,M.metal,false);
   box(g,side*.27,yy-.4,.57,.31,.045,.16,M.concrete,false);
   box(g,side*.27,yy,.52,.035,.8,.035,M.white,false);
 }
 box(g,0,.62,.505,.25,1.18,.035,M.darkGlass,false);
 box(g,0,.15,.54,.43,.08,.08,M.metal,false);
 // roof water tank and HVAC
 if(seed%3===0){ cylinder(g,.25,h+.48,-.2,.22,.22,.65,M.metal,12); box(g,-.25,h+.22,.15,.32,.35,.32,M.metal); }
 // exterior AC units
 if(seed%2===0) box(g,-.25,1.6,.55,.28,.22,.2,M.metal,false);
}
function makeVehicle(scene,x,z,kind,color) {
 const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
 const body=mat(color,.48,.22), windows=M.darkGlass;
 const isVan=kind==='van', isTruck=kind==='truck';
 const length=isTruck?2.25:isVan?1.85:1.55, width=isTruck?.88:.78;
 box(g,0,.52,0,width,.48,length,body);
 box(g,0,.91,-.12,width*.92,.43,length*(isTruck?.35:.48),windows);
 if(isTruck) box(g,0,.86,.72,width,.42,.72,mat('#656b66'));
 for(const zWheel of [-length*.34,length*.34]) for(const xWheel of [-width*.54,width*.54]){
   const wheel=cylinder(g,xWheel,.32,zWheel,.19,.19,.13,M.tire,12); wheel.rotation.z=Math.PI/2;
   const hub=cylinder(g,xWheel*1.04,.32,zWheel,.08,.08,.135,M.metal,10); hub.rotation.z=Math.PI/2;
 }
 for(const xLight of [-.24,.24]){box(g,xLight,.59,-length/2-.012,.14,.12,.025,M.light,false);box(g,xLight,.55,length/2+.012,.14,.1,.025,M.red,false);}
 box(g,-width/2-.04,.85,-.15,.06,.12,.22,M.metal,false);box(g,width/2+.04,.85,-.15,.06,.12,.22,M.metal,false);
 return g;
}
function makePerson(scene,x,z,kind='civilian',seed=0) {
 const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
 const civilian=kind==='civilian', shirt=civilian?[mat('#5d6662'),mat('#806b55'),mat('#414f59'),mat('#8b8170')][seed%4]:M.uniform;
 const legs=box(g,-.12,.43,0,.16,.82,.2,M.boots); box(g,.12,.43,0,.16,.82,.2,M.boots);
 box(g,0,1.12,0,.52,.72,.3,shirt);
 if(!civilian){box(g,0,1.15,.17,.4,.5,.08,M.vest);box(g,0,1.51,0,.43,.12,.34,M.uniform);cylinder(g,0,1.7,0,.19,.2,.23,M.uniform,10);}
 else {cylinder(g,0,1.7,0,.15,.15,.32,M.skin,10);}
 cylinder(g,0,1.53,0,.14,.14,.12,M.skin,10);
 // arms and hands
 box(g,-.34,1.12,0,.14,.62,.15,shirt).rotation.z=-.12;
 box(g,.34,1.12,0,.14,.62,.15,shirt).rotation.z=.12;
 if(!civilian){box(g,.35,1.12,.23,.48,.07,.07,M.gun);box(g,.52,1.12,.23,.12,.09,.09,M.gun);}
 return g;
}
export class Renderer {
 constructor(canvas){
  this.canvas=canvas; this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5)); this.renderer.shadowMap.enabled=true;
  this.renderer.shadowMap.type=THREE.PCFSoftShadowMap; this.renderer.outputColorSpace=THREE.SRGBColorSpace;
  this.renderer.toneMapping=THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure=1.12;
  this.scene=new THREE.Scene(); this.scene.background=new THREE.Color('#a9b6b8'); this.scene.fog=new THREE.Fog('#a9b6b8',18,52);
  this.camera=new THREE.PerspectiveCamera(76,1,.06,90); this.scene.add(this.camera);
  this.clock=new THREE.Clock(); this.people=[]; this.soldiers=[]; this.hostileById=new Map(); this.vehicles=[]; this.buildWorld(); this.resize();
  this.weapon=this.buildWeapon(); this.camera.add(this.weapon); this.camera.position.set(0,1.66,0);
  this.scene.add(new THREE.HemisphereLight('#dce8ee','#555344',2.0));
  const sun=new THREE.DirectionalLight('#fff0d2',3.1); sun.position.set(-12,24,-8); sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=24;sun.shadow.camera.bottom=-24;this.scene.add(sun);
 }
 buildWorld(){
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(MAP[0].length+8,MAP.length+8),M.asphalt);ground.rotation.x=-Math.PI/2;ground.position.set(MAP[0].length/2-.5,-.04,MAP.length/2-.5);ground.receiveShadow=true;this.scene.add(ground);
  const roadMat=mat('#414647'), sidewalk=mat('#898980'), stripe=M.roadLine;
  const walk=[];
  for(let z=0;z<MAP.length;z++) for(let x=0;x<MAP[z].length;x++){
   const tile=MAP[z][x];
   if(tile==='0'||tile==='2'||tile==='3') walk.push([x,z]);
   if(tile==='1') makeBuilding(this.scene,x,z,x*17+z*31);
   else {
    // pavement strips and occasional curb stones along the block edges
    if((x+z)%3===0){box(this.scene,x,.025,z,.94,.05,.94,roadMat,false);}
   }
  }
  // painted road centre dashes and junction markings
  for(let z=1;z<MAP.length-1;z++) for(let x=1;x<MAP[0].length-1;x++){
   if(MAP[z][x]==='0' && z%4===0 && x%2===0) box(this.scene,x,.012,z,.12,.018,.55,stripe,false);
  }
  // street lamps, trees and bins along walkable edges
  const props=walk.filter(([x,z])=>x>2&&z>2&&(x+z)%7===0).slice(0,18);
  for(const [x,z] of props){
   cylinder(this.scene,x+.36,2.1,z,.045,.045,4.2,M.metal,8);
   box(this.scene,x+.58,4.12,z,.5,.08,.12,M.metal,false);
   const lamp= new THREE.PointLight('#f2d9a2',.22,5);lamp.position.set(x+.58,4,z);this.scene.add(lamp);
   if((x+z)%2===0){cylinder(this.scene,x-.4,.8,z,.12,.12,1.6,M.trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.75,1),M.foliage);crown.position.set(x-.4,1.9,z);crown.castShadow=true;this.scene.add(crown);}
  }
  // Distinct civilian traffic and parked vehicles in open street pockets.
  const slots=walk.filter(([x,z])=>x>3&&z>3&&x<MAP[0].length-3&&z<MAP.length-3&&(x*3+z*5)%11===0);
  const vehicleColors=['#777c77','#8a4939','#344d5c','#b4a98d','#282e30'];
  slots.slice(0,Math.min(7,slots.length)).forEach(([x,z],i)=>this.vehicles.push(makeVehicle(this.scene,x+(i%2?.25:-.25),z,i%4===0?'van':i%5===0?'truck':'car',vehicleColors[i%vehicleColors.length])));
  const crowd=walk.filter(([x,z])=>x>2&&z>2&&(x*7+z*3)%5===0).slice(0,Math.min(13,walk.length));
  crowd.forEach(([x,z],i)=>{const p=makePerson(this.scene,x+(i%3-.9)*.22,z+(i%2-.5)*.35,'civilian',i);this.people.push({mesh:p,origin:p.position.clone(),phase:i*1.7});});
 }
 buildWeapon(){
  const g=new THREE.Group();
  box(g,0,0,0,.16,.18,.72,M.gun);box(g,0,.04,-.42,.07,.07,.62,M.metal);
  box(g,0,.13,-.12,.11,.08,.22,M.gun);box(g,0,-.17,.12,.12,.28,.18,M.gun);
  box(g,0,.09,.05,.05,.05,.2,M.metal);box(g,.02,-.1,-.4,.04,.04,.3,M.metal);
  g.position.set(.34,-.3,-.58);g.rotation.set(-.08,-.1,0);return g;
 }
 resize(){const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
 render(game){
  const p=game.player;this.camera.position.set(p.x,1.66,p.y);
  this.camera.rotation.order='YXZ';this.camera.rotation.y=Math.PI/2-p.angle;
  const t=game.time||0;this.weapon.position.y=-.3+(game.moving?Math.sin(t*10)*.012:0);
  this.weapon.visible=true;
  for(const enemy of game.enemies||[]){ let soldier=this.hostileById.get(enemy.id); if(!soldier){ soldier=makePerson(this.scene,enemy.x,enemy.y,'hostile',enemy.id); this.hostileById.set(enemy.id,soldier); this.soldiers.push(soldier); } soldier.visible=!!enemy.alive; if(enemy.alive){ soldier.position.set(enemy.x,0,enemy.y); soldier.rotation.y=Math.atan2(p.x-enemy.x,p.y-enemy.y); } }
  this.people.forEach((p,i)=>{p.mesh.position.x=p.origin.x+Math.sin(t*.22+p.phase)*.32;p.mesh.position.z=p.origin.z+Math.cos(t*.18+p.phase)*.25;});
  this.renderer.render(this.scene,this.camera);
 }
}
