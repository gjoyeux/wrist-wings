import {FlightGame,WORLD,RUNWAY,GROUND} from './game.mjs';
let game=new FlightGame(), crown=0, last=performance.now(), best=0;
try{best=Number(localStorage.getItem('wrist-wings-best'))||0}catch{}
const $=id=>document.getElementById(id);
const canvas=$('flight'),ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
const green='#87f7b8',orange='#ffa252',sky='#091426';
const keys=new Set(), held=new Set();
let lastPhase='ready';
function launch(){if(game.phase==='flying')return;if(game.phase!=='ready')game=new FlightGame();crown=8;game.launch();last=performance.now();canvas.focus({preventScroll:true});render()}
$('launch').addEventListener('click',launch);
function land(){if(game.land())crown=0;render()}
$('land').addEventListener('click',land);
for(const [id,action] of [['fire',()=>game.shoot()],['bomb',()=>game.dropBomb()]]){$(id).addEventListener('click',()=>{action();render()})}
for(const id of ['left','right']){
  const b=$(id);
  b.addEventListener('pointerdown',e=>{if(b.disabled)return;e.preventDefault();b.setPointerCapture(e.pointerId);held.add(id)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>held.delete(id));
  b.addEventListener('click',e=>{if(e.detail===0&&game.phase==='flying')crown+=(id==='left'?15:-15)})
}
window.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Space','KeyB','KeyL','Enter'].includes(e.code))return;
  if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(e.code))return;
  e.preventDefault(); if(e.code==='Enter'&&!e.repeat)launch();
  if(e.code==='KeyL'&&!e.repeat)land();keys.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('wheel',e=>{e.preventDefault();if(game.phase==='flying')crown-=Math.sign(e.deltaY)*12},{passive:false});
window.addEventListener('blur',()=>{keys.clear();held.clear()});
document.addEventListener('visibilitychange',()=>{keys.clear();held.clear();last=performance.now()});
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function plane(x,y,a,tint){ctx.save();ctx.translate(x,y);ctx.rotate(a);
for(const [x,y,w,h] of [[-9,-2,16,4],[-7,-5,2,6],[-3,-6,9,2],[-3,3,9,2],[0,-5,2,9],[7,-3,2,6],[9,-5,1,10],[-5,2,2,4],[4,2,2,4]])rect(x,y,w,h,tint);
rect(0,-2,3,2,'#fff');ctx.restore()}
function render(){
  const camera=Math.min(Math.max(game.p.x-W*.47,0),WORLD-W), rx=x=>x-camera;
  rect(0,0,W,H,sky);
  for(let i=0;i<38;i++){const x=(i*97+53)%1120,y=(i*37+11)%75+12;rect(rx(x),y,1,1,'#ffffff38')}
  ctx.beginPath();ctx.moveTo(0,145);for(let x=0;x<=W;x+=4)ctx.lineTo(x,113+10*Math.sin((x+camera)*.018)+6*Math.sin((x+camera)*.045));ctx.lineTo(W,145);ctx.closePath();ctx.fillStyle='#173041';ctx.fill();
  rect(0,GROUND,W,18,'#1f3a40');rect(0,GROUND,W,1,'#87f7b8c0');
  for(let x=0;x<W+9;x+=9)rect(x-camera%9,150,3,1,'#87f7b833');
  const home=rx(RUNWAY);rect(home-43,139,86,3,'#ffffff73');for(let i=-3;i<=3;i++)rect(home+i*11-3,140,6,1,'#fff');
  rect(home-31,125,18,14,'#87f7b888');rect(home-28,129,12,10,sky);rect(home-32,123,20,3,green);
  for(const h of game.hangars){const x=rx(h.x);if(h.hp>0){rect(x-11,132,22,10,'#ffa252b0');rect(x-13,130,26,3,orange);rect(x-5,135,10,7,sky);if(h.hp>1)rect(x-7,124,14,6,'#ffa252aa');rect(x+7,125,2,5,orange)}else{rect(x-10,139,20,3,'#66757c');rect(x-7,135,4,4,'#607075')}}
  for(const r of game.rivals.filter(r=>r.hp>0))plane(rx(r.p.x),r.p.y,Math.PI,orange);
  for(const s of game.shots)rect(rx(s.p.x)-1,s.p.y-1,s.bomb?3:2,s.bomb?4:2,s.bomb?orange:green);
  for(const s of game.sparks){const radius=4+(.45-s.life)*23;ctx.save();ctx.globalAlpha=s.life/.45;rect(rx(s.p.x)-radius,s.p.y-1,radius*2,2,orange);rect(rx(s.p.x)-1,s.p.y-radius,2,radius*2,orange);ctx.restore()}
  if(game.phase!=='lost')plane(rx(game.p.x),game.p.y,game.heading,green);
  const mapScale=(W-14)/WORLD;rect(7,154,W-14,4,'#060c17');rect(7+RUNWAY*mapScale,154,2,4,green);for(const h of game.hangars.filter(h=>h.hp>0))rect(7+h.x*mapScale,154,2,4,orange);rect(7+game.p.x*mapScale,153,2,6,'#fff');
  $('lives').textContent=game.lives;$('score').textContent=String(game.score).padStart(4,'0');$('remaining').textContent=game.remaining;$('best').textContent=best;$('fuel').value=game.fuel;$('ammo').textContent=game.ammo;$('bombs').textContent=game.bombs;
  $('heading').textContent=String(Math.round(((-game.heading*180/Math.PI)%360+360)%360)).padStart(3,'0')+'°';
  const flying=game.phase==='flying';$('panel').hidden=flying;$('left').disabled=$('right').disabled=!flying;$('fire').disabled=!flying||game.ammo===0;$('bomb').disabled=!flying||game.bombs===0;$('land').disabled=!game.canLand;
  if(!flying){
    $('panelKicker').textContent=game.phase==='won'?'MISSION COMPLETE':game.phase==='lost'?'MISSION FAILED':'FLIGHT READY';
    $('panelTitle').textContent=game.phase==='won'?'Victory!':game.phase==='lost'?'Game over':'Wrist Wings';
    $('panelText').textContent=game.phase==='ready'?'Take off, clear the orange objectives and return to the green runway to refuel.':game.score+' points · Best '+best;
    $('launch').textContent=game.phase==='ready'?'TAKE OFF ↗':'RETRY ↗'
  }
}
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(!document.hidden&&game.phase==='flying'){
    const left=keys.has('ArrowLeft')||held.has('left'),right=keys.has('ArrowRight')||held.has('right');
    crown+=((left?1:0)-(right?1:0))*140*dt;crown=((crown+180)%360+360)%360-180;
    if(keys.has('Space'))game.shoot();if(keys.has('KeyB'))game.dropBomb();
    game.step(dt,crown);
    if(game.score>best){best=game.score;try{localStorage.setItem('wrist-wings-best',String(best))}catch{}}
  }
  if(game.phase!==lastPhase&&game.phase!=='flying'){crown=0;keys.clear();held.clear()}
  lastPhase=game.phase;render();requestAnimationFrame(frame)
}
render();requestAnimationFrame(frame);
