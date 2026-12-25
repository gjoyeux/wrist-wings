import test from 'node:test';
import assert from 'node:assert/strict';
import {FlightGame} from '../docs/game.mjs';
test('launch, steer, fuel and reload',()=>{
 const g=new FlightGame();
 assert.equal(g.phase,'ready');g.shoot();g.dropBomb();assert.equal(g.ammo,50);assert.equal(g.bombs,8);
 g.launch();for(let i=0;i<90;i++)g.step(1/30,15);
 assert.ok(g.p.x>200&&g.p.y<115&&g.fuel<100);
 g.shoot();g.shoot();assert.equal(g.ammo,49);g.dropBomb();g.dropBomb();assert.equal(g.bombs,7);
 g.p={x:100,y:130};g.heading=0;assert.ok(g.land());assert.equal(g.phase,'ready');assert.equal(g.ammo,50);assert.equal(g.bombs,8);
});
test('ground objectives, score and victory',()=>{
 const g=new FlightGame();g.launch();
 const bomb=x=>({p:{x,y:139},v:{x:0,y:0},life:1,bomb:true});
 g.shots=[bomb(460)];g.step(1/30,0);assert.equal(g.remaining,2);assert.equal(g.score,100);
 g.shots=[bomb(925)];g.step(1/30,0);assert.equal(g.remaining,2);assert.equal(g.hangars[2].hp,1);
 g.shots=[bomb(925),bomb(715)];g.step(1/30,0);assert.equal(g.phase,'won');assert.equal(g.score,300);
});
test('life depletion and no actions after game over',()=>{
 const g=new FlightGame();for(let i=0;i<3;i++){g.launch();g.crash()}
 assert.equal(g.lives,0);assert.equal(g.phase,'lost');const p={...g.p};g.step(.03,40);g.shoot();assert.deepEqual(g.p,p);assert.equal(g.shots.length,0);
});
test('invalid input and suspension do not advance simulation',()=>{
 const g=new FlightGame();g.launch();const p={...g.p};g.step(NaN,0);g.step(.1,NaN);assert.deepEqual(g.p,p);g.step(100,0);assert.ok(g.elapsed<=.05);
});
