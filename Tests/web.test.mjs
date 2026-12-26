import test from 'node:test';
import assert from 'node:assert/strict';
import {Pitch,FlightGame,LEVELS,terrainAt,uprightFlip,weatherAt} from '../docs/game.mjs';
test('launch, steer, fuel and reload',()=>{
 const g=new FlightGame();
 assert.equal(g.phase,'ready');g.shoot();g.dropBomb();assert.equal(g.ammo,50);assert.equal(g.bombs,8);
 g.launch();for(let i=0;i<90;i++)g.step(1/30,15);
 assert.ok(g.p.x>200&&g.p.y<115&&g.fuel<100);
 g.shoot();g.shoot();assert.equal(g.ammo,49);g.dropBomb();g.dropBomb();assert.equal(g.bombs,7);
 g.p={x:100,y:130};g.heading=0;assert.ok(g.land());assert.equal(g.phase,'servicing');for(let i=0;i<280;i++)g.step(.05,0);assert.equal(g.phase,'servicing');assert.equal(g.ammo,50);assert.equal(g.bombs,8);
});
test('all levels clear, preserve score/lives and win',()=>{
 const g=new FlightGame();g.launch();
 const bomb=x=>({p:{x,y:g.ground(x)-3},v:{x:0,y:0},life:1,bomb:true,enemy:false});
 for(let i=0;i<LEVELS.length;i++){
  if(g.moon){
   assert.equal(g.remaining,5);assert.ok(!g.land());g.immunity=0;assert.ok(!g.damage());
   g.step(.01,0);
   for(const r of g.rivals){g.shots=[{...bomb(r.p.x),p:{...r.p}}];g.step(.001,0)}
   assert.equal(g.phase,'flying');
   for(const r of [...g.rings]){g.p={x:r.x-1,y:r.y};g.heading=0;g.step(.05,0)}
  }
  const n=g.hangars.length;assert.equal(g.level,i);
  for(const h of g.hangars){while(h.hp>0){g.shots=[bomb(h.x)];g.step(1/30,0)}}
  assert.equal(g.remaining,0);assert.equal(g.phase,i===LEVELS.length-1?'won':'cleared');
  const score=g.score;assert.ok(score>=n*100);assert.equal(g.lives,3);
  if(g.phase==='cleared'){g.launch();assert.equal(g.phase,'flying');assert.equal(g.score,score);assert.equal(g.bombs,8)}
 }
 assert.equal(g.score,3050);
 g.lives=2;g.guided=1;g.rankStart=2850;g.launch();
 assert.deepEqual([g.phase,g.round,g.level,g.score,g.lives,g.rank,g.guided,g.remaining],['flying',2,0,3050,2,'PILOT',1,3]);
 assert.ok(Math.abs(g.raidTimer-14.72)<1e-8);
 g.round=6;g.phase='won';g.launch();
 assert.equal(g.round,7);assert.equal(g.raidTimer,9.6);
 assert.equal(new FlightGame().round,1);
});
test('mountain collision and turret hazard',()=>{
 const g=new FlightGame();g.phase='cleared';g.launch();assert.equal(g.level,1);
 assert.equal(terrainAt(1,320),71);g.p={x:320,y:80};g.immunity=0;g.step(.01,0);assert.equal(g.health,2);assert.equal(g.lives,3);assert.equal(g.phase,'flying');
 g.p={x:790,y:80};g.immunity=0;
 const t=g.hangars.find(h=>h.kind===1);t.cooldown=0;g.step(.01,0);assert.ok(g.shots.some(s=>s.enemy));
 g.shots=[{p:{...g.p},v:{x:0,y:0},life:1,bomb:false,enemy:true}];g.step(.01,0);assert.equal(g.health,1);assert.equal(g.lives,3);
});
test('upright sprite on either heading and after full looping',()=>{
 assert.equal(uprightFlip(0),1);assert.equal(uprightFlip(Math.PI),-1);assert.equal(uprightFlip(2*Math.PI),1);
 const g=new FlightGame();g.launch();g.p={x:100,y:65};
 for(let a=0;a<=360;a+=5)g.step(1/30,a);
 assert.ok(Math.abs(g.heading)<.25);
 assert.equal(uprightFlip(g.heading),1);
});
test('three lives, invalid input and large delta',()=>{
 const g=new FlightGame();for(let i=0;i<3;i++){g.launch();g.crash();for(let j=0;j<33;j++)g.step(.05,0)}assert.equal(g.lives,0);assert.equal(g.phase,'lost');
 const h=new FlightGame();h.launch();const p={...h.p};h.step(NaN,0);h.step(.1,NaN);assert.deepEqual(h.p,p);h.step(100,0);assert.ok(h.elapsed<=.05);
});

test('aircraft damage, grace, repair and exhausted health',()=>{
 const g=new FlightGame();g.launch();g.immunity=0;
 assert.ok(g.damage());assert.equal(g.health,2);
 assert.equal(g.damage(),false);assert.equal(g.health,2);
 g.immunity=0;g.damage();assert.equal(g.health,1);
 g.p={x:100,y:130};g.heading=0;assert.ok(g.land());assert.equal(g.phase,'servicing');for(let i=0;i<280;i++)g.step(.05,0);assert.equal(g.health,3);
 g.launch();for(let i=0;i<3;i++){g.immunity=0;g.damage()}
 assert.equal(g.phase,'crashing');for(let i=0;i<33;i++)g.step(.05,0);
 assert.equal(g.phase,'ready');assert.equal(g.lives,2);assert.equal(g.health,3);
});
test('raid warning, intercept bonus, persistent base damage and base loss',()=>{
 const g=new FlightGame();g.launch();g.p={x:150,y:60};g.raidTimer=0;g.step(.01,0);
 assert.ok(g.raidWarning);
 g.shots=[{p:{...g.raid.p},v:{x:0,y:0},life:1,bomb:false,enemy:false}];g.step(.01,0);
 assert.equal(g.raid,null);assert.equal(g.score,75);assert.equal(g.baseHP,3);
 g.raid={p:{x:100.1,y:24}};g.step(.01,0);assert.equal(g.baseHP,2);
 g.p={x:100,y:130};g.heading=0;assert.ok(g.land());assert.equal(g.phase,'servicing');for(let i=0;i<280;i++)g.step(.05,0);assert.equal(g.baseHP,2);
 g.launch();g.p={x:150,y:60};
 for(let i=0;i<2;i++){g.raid={p:{x:100.1,y:24}};g.step(.01,0)}
 assert.equal(g.baseHP,0);assert.equal(g.phase,'lost');assert.equal(g.lossReason,'base');assert.equal(g.lives,3);
});

test('weather cycle, bounded drift and paused flight',()=>{
 for(let level=0;level<6;level++){
   assert.equal(weatherAt(level,0).name,'CLEAR');assert.equal(weatherAt(level,4).name,['RAIN','SNOW','DUST','RAIN','RAIN','CLEAR'][level]);
   assert.equal(weatherAt(level,18).name,'CLEAR');assert.equal(weatherAt(level,28).name,['RAIN','SNOW','DUST','RAIN','RAIN','CLEAR'][level]);
   for(let t=0;t<48;t+=.1){const w=weatherAt(level,t);assert.ok(Math.abs(w.dx)<=7&&Math.abs(w.dy)<=2.4)}
 }
 const g=new FlightGame();g.launch();g.p={x:200,y:50};g.heading=0;g.elapsed=5;
 g.step(.01,0);const w=weatherAt(0,5.01);
 assert.ok(Math.abs(g.p.x-(200+(46+w.dx)*.01))<1e-8);
 assert.ok(Math.abs(g.p.y-(50+w.dy*.01))<1e-8);
 g.phase='ready';const elapsed=g.elapsed;g.step(.05,0);assert.equal(g.elapsed,elapsed);
});

test('sustained pitch stays within 40 degrees in either direction',()=>{
 for(const side of [0,Math.PI])for(const delta of [-5,5]){
  const p=new Pitch();
  let h=side;
  for(let i=0;i<72;i++){
   p.move(delta,h,i*40);
   const next=-p.target*Math.PI/180;
   assert.ok(Math.cos(next-side)>.76 && Math.sin(next)*delta<0);
   h=Math.atan2(Math.sin(next),Math.cos(next));
  }
  p.move(delta,side+Math.PI,4000);
  assert.ok(Math.sin(-p.target*Math.PI/180)*delta<0);
 }
 assert.equal(new Pitch().target,8);
});
test('neutral clears the ceiling in either direction and settles level',()=>{
 for(const heading of [0,Math.PI]){
  const p=new Pitch(),g=new FlightGame();
  g.launch();g.p={x:240,y:10};g.heading=heading;
  p.move(5,heading,0);
  for(let i=0;i<45;i++)g.step(1/30,p.command(g.heading,g.p.y,i*1000/30));
  assert.ok(g.p.y>=26 && Math.abs(Math.sin(g.heading))<.001);
  assert.equal(uprightFlip(g.heading),uprightFlip(heading));
 }
});
test('play all missions at 30 Hz using only launch, pitch, fire and bomb inputs',()=>{
 const g=new FlightGame();
 for(const drops of [[235,397,520,531,542],[247,449,526,538,630],[129,225,237,340,436,536,548,620],[170,276,384,493,604],[144,250,358,368,466,573],[]]){
  g.launch();
  const pitch=new Pitch(),hold=g.level>=4?55:96;
  for(let i=0;i<905 && g.phase==='flying';i++){
   if(i<hold)pitch.move(120/30,g.heading,i*1000/30,true);
   else {pitch.direction=0;g.shoot()}
   if(drops.includes(i))g.dropBomb();
   g.step(1/30,pitch.command(g.heading,g.p.y,i*1000/30));
  }
  if(!g.moon)assert.equal(g.remaining,0);
 }
 assert.equal(g.phase,'won');
 assert.equal(g.lives,3);
 assert.equal(g.score,3090); // Five missions and four saucers and two rings
 assert.equal(g.health,3);
});

test('GO is immediate and keeps only earned inventory at every stage',()=>{
 for(const [seconds,ammo,bombs,fuel,hp] of [[0,10,0,20,1],[1,10,0,20,1],[2,10,0,20,1],[3.5,30,4,20,1],[5,50,8,20,1],[7,50,8,60,1],[9,50,8,100,1],[12,50,8,100,2],[14,50,8,100,3],[16,50,8,100,3]]){
  const g=new FlightGame();g.launch();g.p={x:201,y:30};
  assert.ok(!g.land());g.p.x=200;g.ammo=10;g.bombs=0;g.fuel=20;g.health=1;
  assert.ok(g.land());
  for(let i=0;i<seconds*20;i++)g.step(.05,0);
  assert.equal(g.phase,'servicing');assert.ok(Math.abs(g.elapsed-seconds)<1e-6);
  if(seconds===1)assert.ok(g.p.x>100&&g.p.x<200&&g.p.y>30&&g.p.y<132);
  if(seconds>=2)assert.deepEqual(g.p,{x:100,y:132});
  const x=g.p.x;g.launch();
  assert.equal(g.phase,'flying');assert.equal(g.p.x,x);
  assert.deepEqual([g.ammo,g.bombs,g.health],[ammo,bombs,hp]);
  assert.ok(Math.abs(g.fuel-fuel)<1e-6);
 }
});
test('a raid can end a mission during approach',()=>{
 const g=new FlightGame();g.launch();g.baseHP=1;g.raid={p:{x:101,y:24}};
 g.land();g.step(.05,0);g.launch();
 assert.equal(g.phase,'lost');assert.equal(g.lossReason,'base');
});
test('a shot already in flight still scores while landing',()=>{
 const g=new FlightGame();g.launch();g.raid={p:{x:180,y:24}};
 g.shots=[{p:{x:180,y:24},v:{x:0,y:0},life:1,bomb:false,enemy:false}];
 g.land();g.step(.05,0);assert.equal(g.score,75);assert.equal(g.phase,'servicing');
});
test('patrol and raider climb from intact hangars only',()=>{
 const g=new FlightGame();g.launch();const r=g.rivals[0];
 assert.equal(r.p.x,g.hangars[0].x);const y=r.p.y;
 g.p={x:r.home-105,y:42};g.raidTimer=0;g.step(.05,0);
 assert.ok(r.p.y<y&&r.p.y>y-4&&g.raid.p.y>y-4);
 g.hangars[1].hp=0;g.step(.05,0);assert.equal(g.rivals[1].hp,0);
 g.hangars[0].hp=0;g.step(.05,0);assert.equal(r.hp,1);
});
test('tank advances slowly, stops, warns and repeats only after cooldown',()=>{
 const g=new FlightGame();g.launch();for(let i=0;i<90;i++)g.step(1/30,8);
 assert.deepEqual(g.tanks,[460]);g.step(.05,8);assert.equal(g.tanks[0],459.7);
 for(const bomb of [true,false]){
  g.tanks=[250];g.shots=[{p:{x:250,y:g.ground(250)-2},v:{x:0,y:0},bomb,life:1}];
  g.step(.01,0);assert.equal(g.tanks.length,0);
 }
 assert.equal(g.score,80);
 g.tanks=[190.1];g.step(.05,0);assert.equal(g.tanks[0],190);assert.ok(g.tankWarning);
 const advance=n=>{while(n--){g.p={x:100,y:60};g.step(.05,0)}};
 g.raidTimer=100;
 advance(79);assert.equal(g.pulseX,null);
 advance(21);assert.ok(Math.abs(g.pulseX-145)<1e-6);
 advance(19);assert.equal(g.baseHP,3);advance(1);assert.equal(g.baseHP,2);
 assert.deepEqual(g.tanks,[190]);assert.equal(g.pulseX,null);
 advance(319);assert.equal(g.baseHP,2);g.baseHP=1;advance(1);
 assert.equal(g.phase,'lost');assert.equal(g.lossReason,'base');
});

test('tank pulses and weather continue after service completion',()=>{
 const g=new FlightGame();g.launch();g.tanks=[190];g.tankCountdown=1;g.land();
 for(let i=0;i<350;i++)g.step(.05,0);
 assert.equal(g.baseHP,1);assert.equal(g.weather.name,'RAIN');
 assert.equal(g.phase,'servicing');assert.equal(g.pitLabel,'READY');
});
test('cruise, fuel and recovery from full pitch',()=>{
 const g=new FlightGame();g.launch();g.heading=0;
 for(let i=0;i<20;i++)g.step(.05,0);
 assert.ok(Math.abs(g.p.x-146)<1e-6&&Math.abs(g.fuel-99)<1e-6);
 g.heading=-40*Math.PI/180;
 for(let i=0;i<5;i++)g.step(1/30,0);
 assert.ok(Math.abs(g.heading)<.001);
 g.p={x:8,y:10};g.step(.01,0);assert.deepEqual(g.p,{x:18,y:16});
 g.p.x=1112;g.step(.01,0);assert.equal(g.p.x,1102);
});

test('one 2D profile turn holds altitude and accepts immediate pitch on either exit',()=>{
 for(const heading of [-.6,Math.PI-.6])for(const y of [16,68,124])for(const hz of [20,30,60]){
  const g=new FlightGame();g.launch();g.heading=heading;g.p={x:100,y};g.elapsed=5;
  assert.ok(g.beginTurn());assert.ok(!g.beginTurn());
  for(let i=0;i<hz*.3;i++){
   g.step(1/hz,-40);
   assert.equal(g.p.y,y);
  }
  assert.equal(g.turnSide,0);assert.ok(Math.abs(g.p.x-100)<1e-6);
  assert.equal(uprightFlip(g.heading),-uprightFlip(heading));
  const p=new Pitch(false);
  p.move(y===16?-12:12,g.heading,700,true);
  g.step(1/hz,p.command(g.heading,y,700));
  assert.ok(y===16?g.p.y>y:g.p.y<y);
 }
});

test('long holds and wheel bursts never bank unconsumed pitch',()=>{
 for(const held of [true,false]){
  const p=new Pitch(false);
  for(let i=0;i<600;i++)p.move(4,0,i,held);
  assert.equal(p.target,4);
  p.move(-4,0,601,held);
  assert.equal(p.target,-4);
 }
});

test('both edges trigger a single level turn and fly back in',()=>{
 for(const side of [-1,1]){
  const g=new FlightGame();g.launch();g.p={x:side===1?1095:25,y:60};
  g.heading=side===1?0:Math.PI;
  g.step(1/30,side===1?0:180);
  assert.equal(g.turnSide,side);
  for(let i=0;i<15;i++)g.step(1/30,side===1?180:0);
  assert.equal(g.turnSide,0);assert.equal(g.p.y,60);
  assert.ok(g.p.x>25&&g.p.x<1095);
 }
});
test('aircraft share a cooldown and airborne bomb hits score once',()=>{
 for(const red of [false,true]){
  const g=new FlightGame();g.launch();g.p={x:360,y:50};g.immunity=0;
  if(red)g.raid={p:{x:450,y:65}};
  g.step(.01,0);assert.equal(g.shots.length,1);
  assert.equal(g.shots[0].v.x,-85);assert.equal(g.shots[0].v.y,0);
  const target=red?g.raid:g.rivals[0];
  g.shots.push({p:{...target.p},v:{x:0,y:0},bomb:true,life:1});
  g.step(.01,0);assert.equal(g.shots.length,1);assert.equal(g.score,red?75:50);
  assert.equal(g.sparks.length,1);assert.ok(!g.shots.some(s=>s.bomb));
  for(let i=0;i<30;i++)g.step(1/30,0);
  assert.equal(g.sparks.length,0);assert.equal(g.score,red?75:50);
 }
});
test('no shots from parked patrols, aircraft fire respects immunity',()=>{
 const g=new FlightGame();g.launch();g.p={x:347,y:60};g.immunity=0;
 g.step(.01,0);assert.equal(g.shots.length,0);
 g.p={x:360,y:60};g.immunity=1;g.step(.01,0);assert.equal(g.shots.length,0);
});

test('rescue, bonus guidance, promotions and empty-tank crash',()=>{
 const g=new FlightGame();g.launch();g.heading=0;
 g.p={x:260,y:20};g.step(.01,0);g.step(.01,0);
 assert.equal(g.guided,2);assert.ok(!g.crate);
 g.p={x:385,y:120};g.step(.01,0);g.step(.01,0);
 assert.equal(g.score,100);assert.equal(g.rank,'PILOT');
 g.p={x:402,y:40};g.ammo=g.bombs=0;g.dropBomb();g.step(.01,0);
 assert.equal(g.guided,1);assert.equal(g.shots[0].v.x,90);
 for(let i=0;i<30;i++)g.step(.05,0);
 assert.equal(g.hangars[0].hp,0);
 g.score=300;assert.equal(g.rank,'ACE');g.score=600;assert.equal(g.rank,'LEGEND');
 g.fuel=.01;g.step(.05,0);g.launch();assert.equal(g.phase,'crashing');
 const y=g.p.y;g.step(.05,0);assert.ok(g.p.y>y);
 for(let i=0;i<33;i++)g.step(.05,0);
 assert.equal(g.phase,'ready');assert.equal(g.rank,'CADET');assert.equal(g.lives,2);
 assert.ok(!g.crate&&!g.pilot&&!g.guided);
});

test('carrier service, electric ceiling and lunar timeout',()=>{
 const g=new FlightGame();g.level=2;g.phase='cleared';g.launch();
 assert.equal(g.levelName,'Coral Sea');assert.ok(g.land());g.launch();
 g.phase='cleared';g.launch();g.immunity=0;g.heading=0;g.p={x:325,y:50};
 g.step(.01,0);assert.equal(g.health,3);g.p.y=38;g.step(.01,0);
 assert.equal(g.health,2);assert.equal(g.p.y,55);
 g.phase='cleared';g.launch();assert.equal(g.bonusTime,30);
 for(let i=0;i<600;i++)g.step(.05,0);
 assert.equal(g.phase,'won');assert.equal(g.lives,3);assert.equal(g.remaining,5);
 assert.equal(g.baseHP,3);assert.equal(g.shots.length,0);
 g.launch();assert.equal(g.round,2);assert.equal(g.level,0);
});

test('ring misses, reverse passes and cloud clearance',()=>{
 const g=new FlightGame();g.level=3;g.phase='cleared';g.launch();g.immunity=0;
 for(const c of g.clouds){
  for(const offset of [-16,16]){
   g.p={x:c.x,y:c.y+offset};g.heading=0;g.step(.01,0);
   assert.equal(g.health,3);
  }
 }
 g.phase='cleared';g.launch();
 const cross=(side,offset)=>{
  g.p={x:195-side,y:76+offset};g.heading=side>0?0:Math.PI;
  g.step(.05,0);
 };
 cross(1,16);assert.equal(g.score,0);
 cross(-1,0);assert.equal(g.score,50);
 cross(1,0);assert.equal(g.score,50);assert.equal(g.rings.length,4);
});
