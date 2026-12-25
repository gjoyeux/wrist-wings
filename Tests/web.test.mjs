import test from 'node:test';
import assert from 'node:assert/strict';
import {FlightGame,LEVELS,terrainAt,uprightFlip} from '../docs/game.mjs';
test('launch, steer, fuel and reload',()=>{
 const g=new FlightGame();
 assert.equal(g.phase,'ready');g.shoot();g.dropBomb();assert.equal(g.ammo,50);assert.equal(g.bombs,8);
 g.launch();for(let i=0;i<90;i++)g.step(1/30,15);
 assert.ok(g.p.x>200&&g.p.y<115&&g.fuel<100);
 g.shoot();g.shoot();assert.equal(g.ammo,49);g.dropBomb();g.dropBomb();assert.equal(g.bombs,7);
 g.p={x:100,y:130};g.heading=0;assert.ok(g.land());assert.equal(g.phase,'ready');assert.equal(g.ammo,50);assert.equal(g.bombs,8);
});
test('all levels clear, preserve score/lives and win',()=>{
 const g=new FlightGame();g.launch();
 const bomb=x=>({p:{x,y:g.ground(x)-3},v:{x:0,y:0},life:1,bomb:true,enemy:false});
 for(let i=0;i<LEVELS.length;i++){
  const n=g.hangars.length;assert.equal(g.level,i);
  for(const h of g.hangars){while(h.hp>0){g.shots=[bomb(h.x)];g.step(1/30,0)}}
  assert.equal(g.remaining,0);assert.equal(g.phase,i===LEVELS.length-1?'won':'cleared');
  const score=g.score;assert.ok(score>=n*100);assert.equal(g.lives,3);
  if(g.phase==='cleared'){g.launch();assert.equal(g.phase,'flying');assert.equal(g.score,score);assert.equal(g.bombs,8)}
 }
 assert.equal(g.score,1300);
});
test('mountain collision and turret hazard',()=>{
 const g=new FlightGame();g.phase='cleared';g.launch();assert.equal(g.level,1);
 assert.equal(terrainAt(1,320),71);g.p={x:320,y:80};g.step(.01,0);assert.equal(g.lives,2);assert.equal(g.phase,'ready');
 g.launch();g.p={x:790,y:80};g.immunity=0;
 const t=g.hangars.find(h=>h.kind===1);t.cooldown=0;g.step(.01,0);assert.ok(g.shots.some(s=>s.enemy));
 g.shots=[{p:{...g.p},v:{x:0,y:0},life:1,bomb:false,enemy:true}];g.step(.01,0);assert.equal(g.lives,1);
});
test('upright sprite on either heading and after full looping',()=>{
 assert.equal(uprightFlip(0),1);assert.equal(uprightFlip(Math.PI),-1);assert.equal(uprightFlip(2*Math.PI),1);
 const g=new FlightGame();g.launch();g.p={x:100,y:65};
 for(let a=0;a<=360;a+=5)g.step(1/30,a);
 assert.ok(Math.abs(g.heading)<.25);
 assert.equal(uprightFlip(g.heading),1);
});
test('three lives, invalid input and large delta',()=>{
 const g=new FlightGame();for(let i=0;i<3;i++){g.launch();g.crash()}assert.equal(g.lives,0);assert.equal(g.phase,'lost');
 const h=new FlightGame();h.launch();const p={...h.p};h.step(NaN,0);h.step(.1,NaN);assert.deepEqual(h.p,p);h.step(100,0);assert.ok(h.elapsed<=.05);
});
