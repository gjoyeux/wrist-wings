// The same fictional arcade rules as App/FlightGame.swift.
export const WORLD = 1120, GROUND = 142, RUNWAY = 100;
export const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export class FlightGame {
  constructor() {
    this.phase='ready'; this.p={x:RUNWAY,y:GROUND-6}; this.heading=0; this.fuel=100;
    this.ammo=50; this.bombs=8; this.lives=3; this.score=0; this.elapsed=0; this.immunity=0;
    this.cooldown=0; this.bombCooldown=0; this.shots=[]; this.sparks=[];
    this.hangars=[{x:460,hp:1},{x:715,hp:1},{x:925,hp:2}];
    this.rivals=[{p:{x:650,y:58},phase:0,hp:1},{p:{x:880,y:38},phase:2.4,hp:1}];
  }
  get remaining(){return this.hangars.filter(h=>h.hp>0).length}
  get canLand(){return this.phase==='flying'&&Math.abs(this.p.x-RUNWAY)<52&&this.p.y>112&&Math.abs(Math.sin(this.heading))<.60}
  launch(){if(this.phase!=='ready')return; this.phase='flying';this.p={x:RUNWAY,y:126};this.heading=-.16;this.immunity=1.5}
  resetPlane(){this.p={x:RUNWAY,y:GROUND-6};this.heading=0;this.fuel=100;this.ammo=50;this.bombs=8;this.shots=[];this.cooldown=0;this.bombCooldown=0}
  land(){if(!this.canLand)return false;this.resetPlane();this.phase='ready';return true}
  spark(p){this.sparks.push({p:{...p},life:.45})}
  crash(){if(this.phase!=='flying')return;this.lives--;this.spark(this.p);if(this.lives<=0){this.phase='lost';this.shots=[]}else{this.resetPlane();this.phase='ready'}}
  shoot(){if(this.phase!=='flying'||this.ammo<=0||this.cooldown>0)return;this.ammo--;this.cooldown=.17;const dx=Math.cos(this.heading),dy=Math.sin(this.heading);this.shots.push({p:{x:this.p.x+dx*10,y:this.p.y+dy*10},v:{x:dx*225,y:dy*225},life:.8,bomb:false})}
  dropBomb(){if(this.phase!=='flying'||this.bombs<=0||this.bombCooldown>0)return;this.bombs--;this.bombCooldown=.30;this.shots.push({p:{x:this.p.x,y:this.p.y+5},v:{x:Math.cos(this.heading)*36,y:Math.max(10,Math.sin(this.heading)*36)},life:3,bomb:true})}
  step(delta,crownDegrees){if(this.phase!=='flying'||!Number.isFinite(delta)||!Number.isFinite(crownDegrees))return;
    const dt=clamp(delta,0,.05);
    this.elapsed+=dt;this.cooldown-=dt;this.bombCooldown-=dt;this.immunity-=dt;
    const target=-crownDegrees*Math.PI/180;
    this.heading=wrap(this.heading+clamp(wrap(target-this.heading),-3.4*dt,3.4*dt));
    const speed=61+Math.sin(this.heading)*8;
    this.p.x=clamp(this.p.x+Math.cos(this.heading)*speed*dt,8,WORLD-8);
    this.p.y=Math.max(10,this.p.y+Math.sin(this.heading)*speed*dt);
    this.fuel=Math.max(0,this.fuel-dt*1.35);
    if(this.p.y>=GROUND-5){if(!this.land())this.crash();return}
    if(this.fuel<=0){this.crash();return}
    this.rivals.forEach((r,i)=>{if(r.hp<=0)return;const t=this.elapsed*.52+r.phase;r.p={x:(i===0?650:880)+105*Math.sin(t),y:51+20*Math.cos(t*1.3)}});
    if(this.immunity<=0&&this.rivals.some(r=>r.hp>0&&distance(this.p,r.p)<11)){this.crash();return}
    for(const s of this.shots){if(s.bomb)s.v.y+=dt*110;s.p.x+=s.v.x*dt;s.p.y+=s.v.y*dt;s.life-=dt}
    for(const s of this.shots.filter(s=>s.life>0)){
      if(s.bomb&&s.p.y>=GROUND-3){
        for(const h of this.hangars.filter(h=>h.hp>0&&Math.abs(h.x-s.p.x)<=23)){h.hp--;if(h.hp===0)this.score+=100}
        this.spark({x:s.p.x,y:GROUND-4});s.life=0
      }else if(!s.bomb){
        const r=this.rivals.find(r=>r.hp>0&&distance(s.p,r.p)<9);
        if(r){r.hp=0;this.score+=50;this.spark(r.p);s.life=0}
        if(s.p.y>=GROUND)s.life=0
      }
    }
    this.shots=this.shots.filter(s=>s.life>0&&s.p.x>=-5&&s.p.x<=WORLD+5&&s.p.y>=-20);
    for(const s of this.sparks)s.life-=dt;this.sparks=this.sparks.filter(s=>s.life>0);
    if(!this.remaining)this.phase='won';
  }
}
