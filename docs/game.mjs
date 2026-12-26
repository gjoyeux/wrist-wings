// Platform-neutral fictional arcade rules; see SPEC.md.
export const WORLD=1120, GROUND=142, RUNWAY=100;
export const clamp=(x,lo,hi)=>Math.min(Math.max(x,lo),hi);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const uprightFlip=heading=>Math.cos(heading)<0?-1:1;
export class Pitch {
 target=8;
 direction=0;
 last=-Infinity;
 launching=true;
 constructor(launching=true){this.launching=launching}
 command(heading,y,now){
  if(this.direction && (this.held || now-this.last<180))return this.target;
  if(this.launching && y>96)return uprightFlip(heading)>0?8:172;
  this.launching=false;
  this.direction=0;
  const dive=y<26?18:0;
  return uprightFlip(heading)>0 ? -dive : 180+dive;
 }
 move(delta,heading,now,held=false){
  if(!delta)return;
  this.launching=false;
  const current=-heading*180/Math.PI;
  this.direction=Math.sign(delta);
  const side=uprightFlip(heading);
  this.held=held;
  this.last=now;
  const level=side>0?0:180;
  const offset=wrap((current-level)*Math.PI/180)*180/Math.PI;
  this.target=level+clamp(offset+clamp(side*delta,-30,30),-40,40);
 }
}
// Fictional, bounded arcade weather; only affects player translation, not projectiles.
export function weatherAt(level,elapsed){
 const cycle=((elapsed%24)+24)%24;
 if(level===5||cycle<4||cycle>=18)return {name:'CLEAR',dx:0,dy:0};
 const wave=Math.sin(elapsed*1.6),lift=Math.cos(elapsed*1.1);
 return [{name:'RAIN',dx:5*wave,dy:1.2*lift},{name:'SNOW',dx:3*wave,dy:2.4*lift},{name:'DUST',dx:7*wave,dy:1.7*lift}][level>=3?0:level];
}
export const LEVELS=[
 {name:'Green Valley',theme:'valley',terrain:[[0,142],[165,142],[240,132],[320,142],[410,142],[500,133],[580,142],[740,142],[830,132],[930,142],[1120,142]],targets:[[460,1,0],[715,1,0],[925,2,0]],rivals:2},
 {name:'Alpine Pass',theme:'alpine',terrain:[[0,142],[170,142],[245,119],[320,71],[390,112],[445,142],[515,142],[590,113],[650,60],[710,103],[780,142],[930,142],[1010,95],[1120,120]],targets:[[480,1,0],[790,1,1],[920,2,0],[1060,1,1]],rivals:2},
 {name:'Desert Canyon',theme:'desert',terrain:[[0,142],[172,142],[250,104],[330,104],[390,143],[500,143],[555,96],[640,96],[720,142],[800,142],[880,103],[950,103],[1020,142],[1120,142]],targets:[[290,1,1],[455,2,0],[610,1,1],[775,1,0],[930,2,1],[1060,1,0]],rivals:3},
 {"name":"Coral Sea","theme":"sea","terrain":[[0,142],[1120,142]],"targets":[[355,1,0],[515,1,1],[680,1,0],[845,1,1],[1020,1,0]],"rivals":3},
 {"name":"Thunder Pass","theme":"storm","terrain":[[0,142],[180,142],[330,130],[435,109],[490,139],[655,133],[750,100],[820,140],[990,124],[1120,142]],"targets":[[330,1,0],[490,1,1],[655,1,0],[820,1,1],[990,1,0]],"rivals":3},
 {"name":"Moon Rush","theme":"moon","terrain":[[0,142],[170,142],[245,112],[370,146],[505,123],[610,143],[750,117],[885,146],[990,112],[1120,142]],"targets":[],"rivals":5}
];
export function terrainAt(level,x){const a=LEVELS[level].terrain;for(let i=1;i<a.length;i++){if(x<=a[i][0]){const [x0,y0]=a[i-1],[x1,y1]=a[i];return y0+(y1-y0)*clamp((x-x0)/(x1-x0),0,1)}}return a.at(-1)[1]}
export class FlightGame{
 round=1;
 get delayScale(){return 1-.08*Math.min(this.round-1,5)}
 guided=0; rankStart=0; salute=0;
 get rank(){const n=this.score-this.rankStart;return n>=600?'LEGEND':n>=300?'ACE':n>=100?'PILOT':'CADET'}
 get crateY(){return Math.min(this.ground(260)-8,18+7*this.elapsed)}
 constructor(){this.level=0;this.lives=3;this.score=0;this.phase='ready';this.loadLevel()}
 loadLevel(){
  this.rings=this.moon?[{x:195,y:76},{x:340,y:46},{x:515,y:92},{x:695,y:56},{x:895,y:79}]:[];
  this.crate=this.pilot=!this.moon;this.salute=0;this.airCooldown=0;this.elapsed=0;this.sparks=[];this.baseHP=3;this.raid=null;this.raidTimer=[16,14,12][Math.min(2,this.level)]*this.delayScale;this.lossReason=null;this.hangars=LEVELS[this.level].targets.map(([x,hp,kind],i)=>({x,hp,kind,cooldown:1.5+i*.48}));this.tanks=[];this.tankTimer=3;this.tankCountdown=6;this.service=0;
  this.rivals=this.hangars.filter(h=>!h.kind).slice(0,LEVELS[this.level].rivals)
   .map(h=>({home:h.x,p:{x:h.x,y:this.ground(h.x)-8},phase:0,hp:1}));
  if(this.moon)this.rivals=[240,425,605,790,975].map(home=>({home,p:{x:home,y:70},phase:1,hp:1}));
  this.resetPlane()}
 get moon(){return this.level===5}
 get clouds(){return this.level===4?[{x:325,y:36},{x:595,y:57},{x:875,y:45}]:[]}
 get bonusTime(){return Math.max(0,Math.ceil(30-this.elapsed))}
 get weather(){return weatherAt(this.level,this.elapsed)}
 get tankWarning(){return this.tanks[0]===RUNWAY+90&&this.tankCountdown<=6}
 get pulseX(){return this.tankWarning&&this.tankCountdown<=2?RUNWAY+45*this.tankCountdown:null}
 get raidWarning(){return this.raid!==null}
 get levelName(){return LEVELS[this.level].name}
 get remaining(){return (this.moon?this.rivals:this.hangars).filter(h=>h.hp>0).length}
 ground(x){return terrainAt(this.level,x)}
 get canLand(){return !this.moon&&this.phase==='flying'&&Math.abs(this.p.x-RUNWAY)<=100}
 turnSide=0;
 turnTime=0;
 get steeringHeading(){return this.turnSide ? (this.turnSide>0?Math.PI:0) : this.heading}
 beginTurn(){
  if(this.phase!=='flying'||this.turnSide)return false;
  this.turnSide=uprightFlip(this.heading);
  this.turnTime=0;
  this.heading=this.turnSide>0?0:Math.PI;
  return true;
 }
 launch(){
  if(this.phase==='servicing'){
   const side=this.service<2?this.arrival.side:1;
   this.salute=this.service>=14?1.5:0;this.phase='flying';this.p.y=Math.min(126,this.p.y);
   this.heading=side>0?-.16:Math.PI+.16;this.immunity=1.5;
   return;
  }
  if(this.phase==='won'||this.phase==='cleared'){
   if(this.phase==='won'){this.round++;this.level=0}else this.level++;
   this.loadLevel();this.phase='ready';
  }
  if(this.phase!=='ready')return;this.phase='flying';this.p={x:RUNWAY,y:126};this.turnSide=0;this.heading=-.16;this.immunity=1.5}
 resetPlane(){this.p={x:RUNWAY,y:GROUND-10};this.health=3;this.turnSide=0;this.heading=0;this.fuel=100;this.ammo=50;this.bombs=8;this.shots=[];this.cooldown=0;this.bombCooldown=0;this.immunity=0}
 get pitStage(){return this.service<2?0:this.service<5?1:this.service<9?2:this.service<14?3:4}
 get pitLabel(){return ['LANDING','RELOAD','REFUEL','REPAIR','READY'][this.pitStage]}
 get pitProgress(){
  const i=this.pitStage,limits=[0,2,5,9,14];
  return i===4?1:(this.service-limits[i])/(limits[i+1]-limits[i]);
 }
 land(){
  if(!this.canLand)return false;
  this.phase='servicing';this.service=0;this.turnSide=0;
  this.arrival={...this.p,side:this.p.x>RUNWAY?-1:this.p.x<RUNWAY?1:uprightFlip(this.heading),
   ammo:this.ammo,bombs:this.bombs,fuel:this.fuel,health:this.health};
  return true;
 }
 advancePit(dt){
  const a=this.arrival;
  this.service=Math.min(14,this.service+dt);
  for(const edge of [2,5,9,14])if(Math.abs(this.service-edge)<1e-8)this.service=edge;
  const t=this.service;
  const u=Math.min(1,t/2),glide=Math.min(1,t/1.5);
  this.p.x=a.x+(RUNWAY-a.x)*u*(2-u);
  this.p.y=132+(Math.min(132,a.y)-132)*(1-glide)**2;
  this.heading=(a.side<0?Math.PI:0)+a.side*.2*(1-glide);
  const load=clamp((t-2)/3,0,1);
  this.ammo=a.ammo+Math.floor((50-a.ammo)*load+1e-8);
  this.bombs=a.bombs+Math.floor((8-a.bombs)*load+1e-8);
  this.fuel=a.fuel+(100-a.fuel)*clamp((t-5)/4,0,1);
  this.health=a.health+Math.floor((3-a.health)*clamp((t-9)/5,0,1)+1e-8);
 }
 damage(){if(this.moon||this.phase!=='flying'||this.immunity>0)return false;this.health--;this.spark(this.p);this.immunity=1.1;if(this.health<=0)this.crash();return true}
 spark(p){this.sparks.push({p:{...p},life:.9})}
 crash(){if(this.phase!=='flying')return;this.lives--;
  this.rankStart=this.score;this.guided=0;this.salute=0;
  this.phase='crashing';this.fall=0;this.startY=this.p.y;this.turnSide=0;
 }
 fallStep(dt){
  this.fall+=dt;
  const t=Math.min(1,this.fall/.7);
  this.p.y=this.startY+(this.ground(this.p.x)-5-this.startY)*t*t;
  this.heading+=dt*5;
  if(this.fall<1.6)return;
  this.sparks=[];
  if(this.lives<=0){this.phase='lost';this.lossReason='aircraft';this.shots=[]}else{this.resetPlane();this.phase='ready'}}
 shoot(){if(this.phase!=='flying'||this.ammo<=0||this.cooldown>0)return;this.ammo--;this.cooldown=.17;const dx=Math.cos(this.heading),dy=Math.sin(this.heading);this.shots.push({p:{x:this.p.x+dx*10,y:this.p.y+dy*10},v:{x:dx*225,y:dy*225},life:.8,bomb:false,enemy:false})}
 dropBomb(){if(this.phase!=='flying'||this.bombs+this.guided<=0||this.bombCooldown>0)return;const guided=this.guided>0;if(guided)this.guided--;else this.bombs--;this.bombCooldown=.30;this.shots.push({p:{x:this.p.x,y:this.p.y+5},v:{x:Math.cos(this.heading)*36,y:Math.max(10,Math.sin(this.heading)*36)},life:3,guided,bomb:true,enemy:false})}
 hit(h){h.hp--;this.spark({x:h.x,y:this.ground(h.x)-6});if(h.hp===0)this.score+=100}
 airFire(origin,side){
  const gap=(this.p.x-origin.x)*side;
  if(this.moon||this.airCooldown>0||this.immunity>0||gap<70||gap>115)return;
  this.shots.push({p:{x:origin.x+side*13,y:origin.y},v:{x:85*side,y:0},life:1.6,bomb:false,enemy:true});
  this.airCooldown=3.5*this.delayScale;
 }
 step(delta,crownDegrees){
  if(this.phase==='crashing'&&Number.isFinite(delta)){this.fallStep(clamp(delta,0,.05));return}
  const parked=this.phase==='servicing';
  if((!parked&&this.phase!=='flying')||!Number.isFinite(delta)||!Number.isFinite(crownDegrees))return;
  const dt=clamp(delta,0,.05);this.elapsed+=dt;this.airCooldown-=dt;this.cooldown-=dt;this.bombCooldown-=dt;this.immunity-=dt;
  const from={...this.p};
  if(parked)this.advancePit(dt);
  else{
   if(this.turnSide){
    const start=this.turnTime;
    this.turnTime=Math.min(.3,start+dt);
    const omega=Math.PI/.3;
    const dx=this.turnSide*46*(Math.sin(omega*this.turnTime)-Math.sin(omega*start))/omega;
    this.p.x=clamp(this.p.x+dx,18,WORLD-18);
    if(this.turnTime>=.15-1e-9)this.heading=this.steeringHeading;
    if(this.turnTime>=.3-1e-9)this.turnSide=0;
   }else{
    const target=-crownDegrees*Math.PI/180;
    this.heading=wrap(this.heading+clamp(wrap(target-this.heading),-4.2*dt,4.2*dt));
    const speed=46+Math.sin(this.heading)*5,w=this.weather;
    this.p.x=clamp(this.p.x+(Math.cos(this.heading)*speed+w.dx)*dt,18,WORLD-18);
    this.p.y=Math.max(16,this.p.y+(Math.sin(this.heading)*speed+w.dy)*dt);
    const right=Math.cos(this.heading)>0;
    if(dt>0&&(right?this.p.x>=WORLD-24:this.p.x<=24))this.beginTurn();
   }
   this.salute=Math.max(0,this.salute-dt);
   if(this.crate&&distance(this.p,{x:260,y:this.crateY})<=17){this.crate=false;this.guided+=2}
   if(this.pilot&&Math.abs(this.p.x-385)<=18&&this.ground(385)-this.p.y<=32){this.pilot=false;this.score+=100}
   if(this.moon&&this.p.x!==from.x){
    const i=this.rings.findIndex(r=>{
     const t=(r.x-from.x)/(this.p.x-from.x);
     return t>0&&t<=1&&Math.abs(from.y+t*(this.p.y-from.y)-r.y)<=13;
    });
    if(i>=0){this.rings.splice(i,1);this.score+=50}
   }
   const cloud=this.clouds.find(c=>Math.hypot((this.p.x-c.x)/29,(this.p.y-c.y)/13)<=1);
   if(cloud&&this.damage()){
    if(this.phase!=='flying')return;
    this.p.y=Math.max(16,cloud.y+(this.p.y<cloud.y?-19:19));
   }
   this.fuel=Math.max(0,this.fuel-dt);
   if(this.p.y>=this.ground(this.p.x)-5){if(Math.abs(this.p.x-RUNWAY)<52&&Math.abs(Math.sin(this.heading))<.6&&this.land())return;this.damage();if(this.phase!=='flying')return;this.p.y=this.ground(this.p.x)-15;this.heading=Math.cos(this.heading)>=0?-.45:Math.PI+.45}if(this.fuel<=0){this.crash();return}
  }
  const base=this.hangars.find(h=>!h.kind&&h.hp>0);
  if(!this.tanks.length){
   this.tankTimer-=dt;
   if(base&&this.tankTimer<=1e-8)this.tanks.push(base.x);
  }else if(this.tanks[0]>RUNWAY+90){
   this.tanks[0]=Math.max(RUNWAY+90,this.tanks[0]-6*dt);
  }else{
   this.tankCountdown-=dt;
   if(this.tankCountdown<=1e-8){
    this.spark({x:RUNWAY,y:135});this.baseHP--;this.tankCountdown=16;
   }
  }
  if(this.baseHP<=0){this.phase='lost';this.lossReason='base';this.shots=[];return}
  for(const r of this.rivals){
   if(r.hp<=0)continue;
   if(this.moon){
    r.p={x:r.home+35*Math.sin(this.elapsed*1.6+r.home),y:68+29*Math.sin(this.elapsed*2+r.home)};
    continue;
   }
   if(!r.phase){
    if(!this.hangars.some(h=>h.x===r.home&&h.hp>0)){r.hp=0;continue}
    if(Math.abs(this.p.x-r.home)>110)continue;
   }
   r.phase+=dt;
   const x=r.home-90*Math.sin(r.phase*.55);
   r.p={x,y:Math.min(this.ground(x)-8,Math.max(36,this.ground(r.home)-8-48*r.phase))};
  }
  if(!parked&&this.rivals.some(r=>r.hp>0&&distance(this.p,r.p)<11)){this.damage();if(this.phase!=='flying')return}
  if(!this.raid){this.raidTimer-=dt;if(base&&this.raidTimer<=1e-8)this.raid={p:{x:base.x,y:this.ground(base.x)-8}}}
  if(this.raid){this.raid.p.x-=32*dt;this.raid.p.y=Math.max(24,this.raid.p.y-50*dt);if(this.raid.p.x<=RUNWAY){this.baseHP--;this.spark({x:RUNWAY,y:125});this.raid=null;this.raidTimer=[18,16,14][Math.min(2,this.level)]*this.delayScale;if(this.baseHP<=0){this.phase='lost';this.lossReason='base';this.shots=[];return}}}
  if(this.raid)this.airFire(this.raid.p,-1);
  for(const r of this.rivals)if(r.hp>0&&r.phase>0){
   this.airFire(r.p,r.p.y>36||Math.cos(r.phase*.55)>0?-1:1);
  }
  for(const [i,h] of this.hangars.entries())if(h.kind===1&&h.hp>0){h.cooldown-=dt;if(h.cooldown<=0&&Math.abs(this.p.x-h.x)<170){h.cooldown=4.5;this.shots.push({p:{x:h.x,y:this.ground(h.x)-14},v:{x:i%2?14:-14,y:-68},life:2,bomb:false,enemy:true})}}
  for(const s of this.shots){if(s.guided){
   let dx=Infinity;
   for(const h of this.hangars)if(h.hp>0&&Math.abs(h.x-s.p.x)<Math.abs(dx))dx=h.x-s.p.x;
   if(Math.abs(dx)<=72)s.v.x=clamp(dx*8,-90,90);
  }
  if(s.bomb)s.v.y+=dt*110;
  s.p.x+=s.v.x*dt;s.p.y+=s.v.y*dt;s.life-=dt}
  for(const s of this.shots.filter(s=>s.life>0)){
   if(s.enemy){if(!parked&&distance(s.p,this.p)<8){this.damage();s.life=0;if(this.phase!=='flying')return}if(s.p.y>=this.ground(s.p.x))s.life=0;continue}
   const impact=s.bomb&&s.p.y>=this.ground(s.p.x)-3;
   const tank=this.tanks.findIndex(x=>impact?Math.abs(x-s.p.x)<=23:!s.bomb&&Math.hypot(x-s.p.x,this.ground(x)-5-s.p.y)<9);
   if(tank>=0){this.tanks.splice(tank,1);this.tankTimer=20;this.tankCountdown=6;this.score+=40;this.spark(s.p);s.life=0;if(!impact)continue}
   if(impact){for(const h of this.hangars.filter(h=>h.hp>0&&Math.abs(h.x-s.p.x)<=23))this.hit(h);this.spark({x:s.p.x,y:this.ground(s.p.x)-4});s.life=0}
   else {if(this.raid&&distance(s.p,this.raid.p)<10){this.spark(this.raid.p);this.raid=null;this.raidTimer=[18,16,14][Math.min(2,this.level)]*this.delayScale;this.score+=75;s.life=0;continue}const r=this.rivals.find(r=>r.hp>0&&(!s.bomb||r.phase>0)&&distance(s.p,r.p)<9);if(r){r.hp=0;this.score+=this.moon?100:50;this.spark(r.p);s.life=0}
    else if(!s.bomb){const h=this.hangars.find(h=>h.hp>0&&Math.abs(h.x-s.p.x)<12&&s.p.y>=this.ground(h.x)-14&&s.p.y<=this.ground(h.x));if(h){this.hit(h);s.life=0}}
    if(s.p.y>=this.ground(s.p.x))s.life=0}
  }
  this.shots=this.shots.filter(s=>s.life>0&&s.p.x>=-5&&s.p.x<=WORLD+5&&s.p.y>=-20);for(const s of this.sparks)s.life-=dt;this.sparks=this.sparks.filter(s=>s.life>0);
  if((!this.remaining&&!this.rings.length)||(this.moon&&this.elapsed>=30-1e-8))this.phase=this.level+1===LEVELS.length?'won':'cleared';
 }
}
