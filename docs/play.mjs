import {Pitch,FlightGame,WORLD,RUNWAY,LEVELS,uprightFlip} from './game.mjs?v=052';
let game=new FlightGame(), pitch=new Pitch(), last=performance.now(), best=0;
try{best=Number(localStorage.getItem('wrist-wings-best'))||0}catch{}
const $=id=>document.getElementById(id);
const canvas=$('flight'),ctx=canvas.getContext('2d'),H=160;
let W;
function sizeWatch(){
  const compact=$('model').value==='42';
  const [width,height]=compact?[374,446]:[416,496];
  const watch=$('watch'),preview=$('preview');
  const zoom=Math.min(1,preview.clientWidth/width);
  Object.assign(watch.style,{width:width+'px',height:height+'px',transform:'scale('+zoom+')'});
  preview.style.height=height*zoom+'px';
  canvas.width=width-16;
  canvas.height=height-196;
  W=canvas.width*H/canvas.height;
  const scale=canvas.height/H;
  ctx.setTransform(scale,0,0,scale,0,0);
}
sizeWatch();
$('model').addEventListener('change',()=>{sizeWatch();render()});
window.addEventListener('resize',()=>{sizeWatch();render()});
const green='#87f7b8',orange='#ffa252',sky='#091426';
const keys=new Set(), held=new Set();
let lastPhase='ready';
function launch(){if(game.phase==='flying')return;if(game.phase==='won'||game.phase==='lost')game=new FlightGame();resetInput();pitch=new Pitch();game.launch();last=performance.now();canvas.focus({preventScroll:true});render()}
$('launch').addEventListener('click',launch);
function land(){if(game.land())resetInput();render()}
$('land').addEventListener('click',land);
for(const [id,action] of [['fire',()=>game.shoot()],['bomb',()=>game.dropBomb()]]){$(id).addEventListener('click',()=>{action();render()})}
for(const id of ['up','down']){
  const b=$(id);
  b.addEventListener('pointerdown',e=>{if(b.disabled)return;e.preventDefault();b.setPointerCapture(e.pointerId);held.add(id)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>{held.delete(id);pitch.direction=0});
  b.addEventListener('click',e=>{if(e.detail===0&&game.phase==='flying'){pitch.direction=0;pitch.move(id==='up'?15:-15,game.steeringHeading,performance.now())}})
}
function turn(){
 if(!game.beginTurn())return;
 held.clear();keys.delete('ArrowUp');keys.delete('ArrowDown');
 pitch=new Pitch(false);
}
canvas.addEventListener('click',turn);
$('turn').addEventListener('click',turn);
window.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','Space','KeyB','KeyL','KeyT','Enter'].includes(e.code))return;
  if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(e.code))return;
  e.preventDefault(); if(e.code==='Enter'&&!e.repeat)launch();
  if(e.code==='KeyT'&&!e.repeat)turn();
  if(e.code==='KeyL'&&!e.repeat)land();
  if(!e.repeat)keys.add(e.code)
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code.startsWith('Arrow'))pitch.direction=0});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(game.phase==='flying')pitch.move(-Math.sign(e.deltaY)*12,game.steeringHeading,performance.now())},{passive:false});
function resetInput(){keys.clear();held.clear();pitch.direction=0}
window.addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{resetInput();last=performance.now()});
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
// Project the fuselage along the heading and both wings across it.
function depthTurn(x,y){
 const yaw=Math.PI*game.turnTime/.6;
 const axis=game.turnSide*Math.cos(yaw),depth=Math.sin(yaw);
 const span=15*depth,scale=1-.18*depth,ink='#192832',cream='#f8eaca';
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const nose=11*axis,tail=-12*axis,wing=3*axis;
 rect(nose-1,-4,2,8,cream);
 for(const side of [-1,1]){
  const strut=wing+side*span*.72;
  rect(strut-1,-6,2,10,ink);
  rect(4*axis+side*4*depth-1,4,2,4,ink);
  rect(4*axis+side*4*depth-2,7,4,3,ink);
 }
 for(const h of [-8,3]){
  const width=7*Math.abs(axis)+span;
  rect(wing-width,h,2*width,3,green);
  rect(wing-width,h,2*width,1,cream);
 }
 rect(Math.min(nose,tail)-2,-2,Math.abs(nose-tail)+5,5,green);
 rect(-4,-4,8,4,ink);
 rect(tail-2-6*depth,-1,4+12*depth,2,cream);
 rect(tail-1,-6,3,8,green);
 rect(tail-1,-6,3,1,cream);
 ctx.restore();
}
function plane(x,y,a,tint){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(1,uprightFlip(a));
 // Hand-drawn pixel biplane: swept tail, fabric wings, cockpit, braces, single profile wheel and tail skid.
 const trim=tint===green?'#267c69':'#ac5133',cream='#f8eaca',ink='#192832';
 poly([[-13,-1],[-9,-3],[-1,-3],[3,-4],[10,-3],[13,-1],[11,2],[4,3],[-5,2],[-13,1]],ink);
 poly([[-12,-1],[-6,-2],[3,-3],[10,-2],[12,0],[9,2],[-5,1]],tint);
 poly([[-12,-1],[-13,-6],[-10,-6],[-7,-1]],tint);
 rect(-13,0,6,1,cream);rect(-9,2,3,1,trim);
 rect(-4,-7,14,2,ink);rect(-5,-8,14,2,cream);rect(-4,-7,14,1,tint);
 rect(-5,3,15,2,ink);rect(-5,3,14,1,cream);rect(-3,4,11,1,tint);
 rect(-2,-6,1,8,'#996e47');rect(6,-6,1,8,'#996e47');
 rect(0,-4,4,2,ink);rect(2,-5,2,1,'#e6b18c');
 rect(10,-2,3,4,trim);rect(13,-4,1,8,cream);
 poly([[1,2],[4,2],[5,7],[3,7]],ink);poly([[8,2],[9,2],[5,7],[4,7]],ink);
 ctx.fillStyle=ink;ctx.beginPath();ctx.arc(4,7,2.7,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=cream;ctx.beginPath();ctx.arc(4,7,1.1,0,Math.PI*2);ctx.fill();
 poly([[-12,1],[-11,1],[-12,4],[-14,4]],ink);
 ctx.restore()}
const PALETTES=[
 {sky:'#69b8cb',horizon:'#e4e6c6',far:'#709d99',near:'#447d69',ground:'#3b6248',edge:'#8eb568',dark:'#294937'},
 {sky:'#719abb',horizon:'#d9e7e8',far:'#a0b7c9',near:'#536f8b',ground:'#596c79',edge:'#e4edf0',dark:'#3a5262'},
 {sky:'#df9d61',horizon:'#ffe1a4',far:'#c28d68',near:'#a45d43',ground:'#8d503c',edge:'#efb46f',dark:'#663d37'}
];
function render(){
  const camera=Math.min(Math.max(game.p.x-W*.47,0),WORLD-W), rx=x=>x-camera;
  const pal=PALETTES[game.level];
  const grad=ctx.createLinearGradient(0,0,0,142);grad.addColorStop(0,pal.sky);grad.addColorStop(1,pal.horizon);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=game.level===2?'#fff0b0':'#fff4cf';ctx.beginPath();ctx.arc(W*.82-camera*.04,27,13,0,Math.PI*2);ctx.fill();
  for(let i=0;i<8;i++){const x=((i*181+45)-camera*.22)%W;rect(x,18+(i%3)*15,21,3,'#ffffff8a');rect(x+5,15+(i%3)*15,12,4,'#ffffffa0')}
  for(const [color,factor,base,amp] of [[pal.far,.35,102,17],[pal.near,.64,126,12]]){
    ctx.beginPath();ctx.moveTo(0,160);
    for(let x=0;x<=W;x+=4)ctx.lineTo(x,base+amp*Math.sin((x+camera*factor)*.023)+amp*.45*Math.cos((x+camera*factor)*.064));
    ctx.lineTo(W,160);ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=2)ctx.lineTo(x,game.ground(x+camera));ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle=pal.ground;ctx.fill();
  for(let x=0;x<=W;x+=2){const y=game.ground(x+camera);rect(x,y,2,2,pal.edge);if((Math.floor(x+camera)%11)<2)rect(x,y+5,2,3,pal.dark)}
  // Ambient weather sits behind gameplay sprites and leaves HUD/terrain readable.
  const w=game.weather, t=game.elapsed;
  if(w.name!=='CLEAR'){
    ctx.save();ctx.globalAlpha=w.name==='DUST'?.18:.10;ctx.fillStyle=w.name==='DUST'?'#dca95e':'#334f70';ctx.fillRect(0,0,W,115);ctx.restore();
    for(let i=0;i<32;i++){
      const drift=w.name==='DUST'?32:w.name==='RAIN'?12:5;
      const fall=w.name==='RAIN'?63:w.name==='SNOW'?13:5;
      const x=((i*43.7+t*drift+W*20)%W+W)%W, y=(i*19.1+t*fall)%128;
      if(w.name==='RAIN')poly([[x,y],[x+1,y],[x-3,y+7],[x-4,y+7]],'#d0e6f4a8');
      else if(w.name==='SNOW')rect(x,y,i%3===0?2:1,2,'#ffffffc0');
      else rect(x,y,3+i%5,1,'#f9d49aaf');
    }
  }
  const home=rx(RUNWAY);rect(home-43,139,86,3,'#ffffff73');for(let i=-3;i<=3;i++)rect(home+i*11-3,140,6,1,'#fff');
  rect(home-31,125,18,14,'#87f7b888');rect(home-28,129,12,10,sky);rect(home-32,123,20,3,game.baseHP===0?'#687078':game.baseHP===1?'#ff6464':green);
  for(let i=0;i<3;i++)rect(home-31+i*6,119,5,2,i<game.baseHP?green:'#593333');
  for(const h of game.hangars){const x=rx(h.x),y=game.ground(h.x);if(h.hp>0){
    if(h.kind===1){rect(x-9,y-5,18,5,'#4b3432');rect(x-6,y-9,12,4,orange);rect(x-2,y-14,4,9,'#522f30');rect(x-2,y-14,2,5,'#fff0bc');if(h.hp>1)rect(x-7,y-10,14,2,'#bf633e')}
    else {rect(x-11,y-10,22,10,'#995334');rect(x-13,y-12,26,3,orange);rect(x-5,y-7,10,7,'#2a3840');rect(x+7,y-17,2,5,'#7c4131');if(h.hp>1)rect(x-7,y-18,14,6,'#cb8053')}
   }else{rect(x-10,y-3,20,3,'#66757c');rect(x-7,y-7,4,4,'#607075')}}
  if(game.pulseX!==null){
    const x=rx(game.pulseX);
    rect(x-3,127,6,5,'#ff639e');rect(x+3,129,6,2,'#fff');
  }
  for(const tank of game.tanks){
    const x=rx(tank),y=game.ground(tank),pink='#ff639e';
    rect(x-8,y-4,16,4,'#101523');rect(x-7,y-7,14,4,pink);
    rect(x-4,y-10,8,4,pink);rect(x-13,y-9,11,2,pink);
    for(const dx of [-5,0,5])rect(x+dx-1,y-3,2,2,'#a6bacf');
  }
  for(const r of game.rivals.filter(r=>r.hp>0))plane(rx(r.p.x),r.p.y,r.phase===0?Math.PI:r.p.y>36?Math.PI+.48:Math.cos(r.phase*.55)>0?Math.PI:0,orange);
  if(game.raid){const a=game.raid.p;plane(rx(a.x),a.y,a.y>24?Math.PI+.48:Math.PI,'#f66070');rect(rx(a.x)-2,a.y-13,4,3,'#f32856')}
  for(const s of game.shots)rect(rx(s.p.x)-1,s.p.y-1,s.enemy?3:s.bomb?3:2,s.enemy?5:s.bomb?4:2,s.enemy?'#f32856':s.bomb?orange:'#f7f5cf');
  for(const s of game.sparks){const radius=4+(.45-s.life)*23;ctx.save();ctx.globalAlpha=s.life/.45;rect(rx(s.p.x)-radius,s.p.y-1,radius*2,2,orange);rect(rx(s.p.x)-1,s.p.y-radius,2,radius*2,orange);ctx.restore()}
  if(game.phase!=='lost'){ctx.save();if(game.phase==='flying'&&game.immunity>0&&Math.floor(game.immunity*10)%2===0)ctx.globalAlpha=.55;if(game.turnSide)depthTurn(rx(game.p.x),game.p.y);else plane(rx(game.p.x),game.p.y,game.heading,green);ctx.restore()}
  const mapScale=(W-14)/WORLD;rect(7,154,W-14,4,'#060c17');rect(7+RUNWAY*mapScale,154,2,4,green);for(const h of game.hangars.filter(h=>h.hp>0))rect(7+h.x*mapScale,154,2,4,orange);for(const x of game.tanks)rect(7+x*mapScale,152,3,6,"#ff639e");if(game.raid)rect(7+game.raid.p.x*mapScale,152,3,6,'#f32856');rect(7+game.p.x*mapScale,153,2,6,'#fff');
  $('level').textContent=(game.level+1)+'/'+LEVELS.length+' '+game.levelName;$('lives').textContent=game.lives;$('score').textContent=String(game.score).padStart(4,'0');$('remaining').textContent=game.remaining;$('best').textContent=best;$('fuel').value=game.fuel;$('ammo').textContent=game.ammo;$('bombs').textContent=game.bombs;
  $('weatherText').textContent=game.weather.name;$('airHP').value=game.health;$('baseHP').value=game.baseHP;$('airHealthText').textContent=game.health+'/3';$('baseHealthText').textContent=game.baseHP+'/3';
  $('raidAlert').hidden=!(game.raidWarning||game.tankWarning)||game.phase!=='flying';
  $('raidAlert').textContent=game.tankWarning?'TANK · '+Math.ceil(game.tankCountdown)+' s'+(game.raidWarning?' + RAID':''):'⚠ AIRFIELD UNDER THREAT';
  $('heading').textContent=String(Math.round(((-game.heading*180/Math.PI)%360+360)%360)).padStart(3,'0')+'°';
  const flying=game.phase==='flying';$('panel').hidden=flying;$('up').disabled=$('down').disabled=!flying;$('fire').disabled=!flying||game.ammo===0;$('bomb').disabled=!flying||game.bombs===0;$('land').disabled=!game.canLand;
  $('turn').disabled=!flying||!!game.turnSide;
  $('launch').disabled=game.phase==='servicing';
  if(game.phase==='servicing'){
    $('panelKicker').textContent='AT HOME';
    $('panelTitle').textContent='Refuel & reload';
    $('panelText').textContent='Repairing aircraft and replenishing supplies';
    $('launch').textContent=Math.ceil(game.service)+' s';
  }else if(!flying){
    $('panelKicker').textContent=game.phase==='won'?'CAMPAIGN COMPLETE':game.phase==='cleared'?'MISSION COMPLETE':game.phase==='lost'?'MISSION FAILED':'FLIGHT READY';
    $('panelTitle').textContent=game.phase==='won'?'Victory!':game.phase==='cleared'?'Next: '+LEVELS[game.level+1].name:game.phase==='lost'?(game.lossReason==='base'?'Airfield lost':'Game over'):game.levelName;
    $('panelText').textContent=game.phase==='ready'?'Clear orange objectives. Tap the sky to turn back and land at the green base.':game.score+' points · Best '+best;
    $('launch').textContent=game.phase==='ready'?'TAKE OFF ↗':game.phase==='cleared'?'NEXT MISSION ↗':'RETRY ↗'
  }
}
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(!document.hidden&&game.phase==='servicing')game.step(dt,0);
  else if(!document.hidden&&game.phase==='flying'){
    const up=keys.has('ArrowUp')||held.has('up'),down=keys.has('ArrowDown')||held.has('down');
    if(up&&down)pitch.direction=0;
    const input=Number(up)-Number(down);
    const rate=input*Math.sin(game.steeringHeading)>0?220:120;
    pitch.move(input*rate*dt,game.steeringHeading,now,true);
    if(keys.has('Space'))game.shoot();if(keys.has('KeyB'))game.dropBomb();
    game.step(dt,pitch.command(game.steeringHeading,game.p.y,now));
    if(game.score>best){best=game.score;try{localStorage.setItem('wrist-wings-best',String(best))}catch{}}
  }
  if(game.phase!==lastPhase&&game.phase!=='flying'){resetInput()}
  lastPhase=game.phase;render();requestAnimationFrame(frame)
}
render();requestAnimationFrame(frame);
