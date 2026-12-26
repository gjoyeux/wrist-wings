import {Pitch,FlightGame,WORLD,RUNWAY,LEVELS,uprightFlip} from './game.mjs?v=0110';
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
const keys=new Set();
let steering=null;
function steer(source,input){
 if(game.phase!=='flying')return;
 steering={source,input};
 pitch.direction=0;
}
function release(source){
 if(steering?.source!==source)return;
 steering=null;
 pitch.direction=0;
}
function bindAction(id,action){
 const button=$(id);
 button.addEventListener('pointerdown',e=>{
  if(button.disabled||e.button!==0)return;
  e.preventDefault();action();
 });
 button.addEventListener('click',e=>{if(!e?.detail&&!e?.pointerType)action()});
}
let lastPhase='ready';
function launch(){if(game.phase==='flying')return;if(game.phase==='lost')game=new FlightGame();resetInput();pitch=new Pitch();game.launch();last=performance.now();canvas.focus({preventScroll:true});render()}
$('launch').addEventListener('click',launch);
$('go').addEventListener('click',launch);
function land(){if(game.land())resetInput();render()}
$('land').addEventListener('click',land);
for(const [id,action] of [['fire',()=>game.shoot()],['bomb',()=>game.dropBomb()]]){bindAction(id,()=>{action();render()})}
for(const id of ['up','down']){
  const b=$(id);
  const input=id==='up'?1:-1;
  b.addEventListener('pointerdown',e=>{
   if(b.disabled||e.button>0)return;
   e.preventDefault();b.setPointerCapture(e.pointerId);
   steer(e.pointerId,input);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
   b.addEventListener(event,e=>release(e.pointerId));
  }
  b.addEventListener('click',e=>{
   if(e.detail===0&&!e.pointerType&&game.phase==='flying'&&!steering){
    pitch.move(input*15,game.steeringHeading,performance.now());
   }
  });
}
function turn(){
 if(!game.beginTurn())return;
 steering=null;
 pitch=new Pitch(false);
}
canvas.addEventListener('click',turn);
bindAction('turn',turn);
window.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','Space','KeyB','KeyL','KeyT','Enter'].includes(e.code))return;
  if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(e.code)){if(e.repeat)e.preventDefault();return}
  e.preventDefault(); if(e.code==='Enter'&&!e.repeat)launch();
  if(e.code==='KeyT'&&!e.repeat)turn();
  if(e.code==='KeyL'&&!e.repeat)land();
  if(e.repeat)return;
  if(e.code.startsWith('Arrow'))steer(e.code,e.code==='ArrowUp'?1:-1);
  else keys.add(e.code)
});
window.addEventListener('keyup',e=>{keys.delete(e.code);release(e.code)});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(game.phase==='flying'&&!steering)pitch.move(-Math.sign(e.deltaY)*12,game.steeringHeading,performance.now())},{passive:false});
function resetInput(){keys.clear();steering=null;pitch.direction=0}
window.addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{resetInput();last=performance.now()});
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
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
 {sky:'#df9d61',horizon:'#ffe1a4',far:'#c28d68',near:'#a45d43',ground:'#8d503c',edge:'#efb46f',dark:'#663d37'},
 {sky:'#4896cf',horizon:'#f6deb9',far:'#82b3bf',near:'#277fa1',ground:'#186892',edge:'#fff',dark:'#23738d'},
 {sky:'#302956',horizon:'#a590be',far:'#72668b',near:'#494464',ground:'#383343',edge:'#80a9ad',dark:'#242039'},
 {sky:'#090d24',horizon:'#241945',far:'#514e75',near:'#706a8d',ground:'#8986a1',edge:'#c5c6e0',dark:'#52556c'}
];
function burst(x,y,t){
 ctx.save();
 for(let i=0;i<4;i++){
  const age=t-i*.055;
  if(age<0)continue;
  const r=3+age*7,cx=x+(i%2?1:-1)*(2+i+age*5),cy=y-age*21-i;
  ctx.globalAlpha=.54*(1-t/.9);
  rect(cx-r,cy-r*.6,r*2,r*1.3,'#384354');
  rect(cx-r*.65,cy-r,r*1.3,r*1.8,'#657182');
  rect(cx-r*.45,cy-r,r,.4*r,'#b4bcc0');
 }
 if(t<.42){
  ctx.globalAlpha=1-t/.42;
  for(let i=0;i<9;i++){
   const a=i*2.4,r=4+t*(28+i*3);
   rect(x+Math.cos(a)*r,y+Math.sin(a)*r+45*t*t,2,2,i%2?'#ff8b38':'#fff3aa');
  }
  const r=2+8*Math.sin(t/.42*Math.PI);
  rect(x-r,y-r*.6,2*r,1.2*r,'#ff5426');
  rect(x-r*.65,y-r,1.3*r,2*r,'#ffb235');
  rect(x-r*.45,y-r*.45,.9*r,.9*r,'#fffad1');
 }
 ctx.restore();
}
function exhaust(x,y,a,time,flying){
 for(let i=0;i<3;i++){
  const age=((time*(flying?2:1)+i/3)%1),size=1+age*3;
  const d=7-age*(flying?31:16);
  ctx.save();ctx.globalAlpha=.55*(1-age);
  rect(x+d*Math.cos(a)-size/2,y+d*Math.sin(a)-4-age*7,size,size,'#e2edf0');
  ctx.restore();
 }
}
function crew(home,t,stage){
 const walk=Math.min(1,(t-1.5)*1.6),beat=Math.floor(t*7)%2;
 const ink='#172538',gold='#ffca54',white='#f3f6de';
 for(const side of [-1,1]){
  const x=home+side*(34-19*walk),y=141;
  const shirt=side<0?gold:'#5aeaff',arm=beat+(side===1?1:0);
  rect(x-3,y-10,6,7,ink);rect(x-2,y-9,4,5,shirt);
  rect(x-2,y-13,4,4,'#ffce9c');rect(x-3,y-15,6,3,shirt);rect(x-4,y-13,8,1,ink);
  rect(x-3-beat,y-4,2,4,ink);rect(x+1+beat,y-4,2,4,ink);
  rect(x-side*5-1,y-7-arm,5,2,shirt);
  const hand=x-side*6;
  if(stage===1){rect(hand-3,y-6-arm,6,5,'#9b5e39');rect(hand-2,y-5-arm,4,1,gold)}
  if(stage===2){rect(x+side*6-3,y-7,6,7,'#ec5844');rect(x+side*6-2,y-9,4,2,ink);rect(hand-1,y-7,2,7,ink);rect(x-6,y-1,13,1,ink)}
  if(stage===3){rect(hand,y-12+beat*3,2,6,white);rect(hand-1,y-13+beat*3,4,2,white);if(beat)rect(hand-side*3,y-15,2,2,gold)}
 }
}
function render(){
  const camera=Math.min(Math.max(game.p.x-W*.47,0),WORLD-W), rx=x=>x-camera;
  const pal=PALETTES[game.level];
  const grad=ctx.createLinearGradient(0,0,0,142);grad.addColorStop(0,pal.sky);grad.addColorStop(1,pal.horizon);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  if(!game.moon){
  ctx.fillStyle=game.level===2?'#fff0b0':'#fff4cf';ctx.beginPath();ctx.arc(W*.82-camera*.04,27,13,0,Math.PI*2);ctx.fill();
  for(let i=0;i<8;i++){const x=((i*181+45)-camera*.22)%W;rect(x,18+(i%3)*15,21,3,'#ffffff8a');rect(x+5,15+(i%3)*15,12,4,'#ffffffa0')}
  }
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
  const home=rx(RUNWAY);
        const ink='#222941',sea='#126995',width=W
        const time = game.elapsed
        if(game.level == 3){
            rect(0,104,width,56,sea)
            rect(0,105,width,2,'#79efff')
            for(let i=0;i<38;i++) {
                const d = i
                const x = rx(37*d+5*Math.sin(time*2+d))
                rect(x,114+21*Math.sin(d*7)+12,18,1,'#79efff')
                rect(x+15,145+3*Math.cos(time+d),12,2,'white')
            }
            rect(home-72,139,145,5,ink)
            rect(home-64,144,122,6,ink)
            rect(home-56,150,106,2,'red')
            rect(home-70,138,140,2,'#7f92ab')
            rect(home-29,109,3,14,ink)
            rect(home-34,113,13,3,'white')
            rect(home-37,117,18,6,ink)
            rect(home-35,118,12,2,'#79efff')
            if(game.pilot){
                rect(rx(376),141,18,3,'#ffda54')
            }
            for(const h of game.hangars.filter(a=>a.hp>0)) {
                const x = rx(h.x)
                rect(x-21,136,42,4,ink)
                rect(x-17,140,34,4,ink)
                rect(x-13,144,26,2,'red')
                rect(x-19,135,38,2,'#ff963d')
                rect(x-7,126,14,9,'#7f92ab')
                rect(x-8,125,16,3,'#ff963d')
                rect(x-5,129,9,2,ink)
                rect(x,115,2,10,ink)
                rect(x+2,116,7,4,'#ff963d')
                if(h.kind == 1){
                    rect(x-16,130,4,6,'#091228')
                }
            }
            for(const tank of game.tanks) {
                const x = rx(tank)
                rect(x-11,137,22,4,'#ff639e')
                rect(x-8,141,16,3,ink)
                rect(x-4,132,9,5,'white')
                rect(x-15,143,6,1,'#79efff')
            }
        }
        for(const cloud of game.clouds) {
            const x = rx(cloud.x), y = cloud.y
            const glow = Math.sin(time*4+cloud.x) > 0.65 ? 'white' : '#a8c6ff'
            rect(x-28,y-3,56,8,ink)
            rect(x-23,y-7,46,16,ink)
            rect(x-16,y-10,32,21,ink)
            rect(x-9,y-14,17,5,ink)
            rect(x-6,y-13,12,3,glow)
            rect(x-12,y-10,21,4,'#7965a8')
            rect(x-22,y-7,12,4,'#7965a8')
            rect(x+10,y-9,9,5,'#7965a8')
            rect(x+17,y-5,8,3,'#7965a8')
            rect(x-26,y-3,6,2,glow)
            rect(x-18,y+6,10,2,'#7965a8')
            rect(x+6,y+7,10,2,'#7965a8')
            rect(x,y-5,5,4,'#ffe651')
            rect(x-3,y-1,5,4,'#ffe651')
            rect(x-5,y+3,10,3,glow)
            rect(x,y+6,3,4,'#ffe651')
            rect(x-3,y+10,4,4,'#ffe651')
        }
        for(const ring of game.rings) {
            const x = rx(ring.x), y = ring.y
            for(const side of [-1.0,1.0]) {
                rect(x+side*9-2,y-9,4,18,'#ff901c')
                rect(x+side*9-1,y-8,2,16,'#ffe651')
                rect(x+side*7-2,y-14,4,6,'#ffe651')
                rect(x+side*7-2,y+8,4,6,'#ff901c')
                rect(x-6,y+side*15-2,12,4,'#ff901c')
                rect(x-4,y+side*15-1,8,2,'#ffe651')
            }
            const glint = y+7*Math.sin(time*4+ring.x)
            rect(x-12,glint,7,1,'white')
            rect(x-9,glint-3,1,7,'white')
        }
        if(game.moon){
            for(let i=0;i<54;i++) {
                const d = i
                rect(width*(0.5+0.49*Math.sin(d*23)),50+47*Math.cos(d*19),1,1,'white')
            }
            const earth = width*0.75
            rect(earth-13,15,26,28,'#3878e6')
            rect(earth-16,20,32,18,'#3878e6')
            rect(earth-11,19,14,7,'#8aed6e')
            rect(earth-4,26,8,10,'#8aed6e')
            rect(earth+5,31,9,5,'#8aed6e')
            rect(earth-9,15,18,3,'white')
            for(const r of game.rivals.filter(a=>a.hp>0)) {
                const x = rx(r.p.x), y = r.p.y
                rect(x-7,y-10,14,9,'#79efff')
                rect(x-5,y-8,10,7,'#8aed6e')
                rect(x-3,y-6,2,3,'#091228')
                rect(x+2,y-6,2,3,'#091228')
                rect(x-13,y-1,26,4,'#9053ce')
                rect(x-9,y+3,18,3,'#7f92ab')
                rect(x-5,y+6,10,2,'#79efff')
                for(const light of [-9.0,0.0,9.0]) {
                    rect(x+light-1,y,3,2,Math.sin(time*8+light) > 0 ? '#ffda54' : 'white')
                }
            }
        }
  rect(home-43,139,86,3,'#ffffff73');for(let i=-3;i<=3;i++)rect(home+i*11-3,140,6,1,'#fff');
  rect(home-31,125,18,14,'#87f7b888');rect(home-28,129,12,10,sky);rect(home-32,123,20,3,game.baseHP===0?'#687078':game.baseHP===1?'#ff6464':green);
  for(let i=0;i<3;i++)rect(home-31+i*6,119,5,2,i<game.baseHP?green:'#593333');
  if(game.level!==3)for(const h of game.hangars){const x=rx(h.x),y=game.ground(h.x);if(h.hp>0){
    if(h.kind===1){rect(x-9,y-5,18,5,'#4b3432');rect(x-6,y-9,12,4,orange);rect(x-2,y-14,4,9,'#522f30');rect(x-2,y-14,2,5,'#fff0bc');if(h.hp>1)rect(x-7,y-10,14,2,'#bf633e')}
    else {rect(x-11,y-10,22,10,'#995334');rect(x-13,y-12,26,3,orange);rect(x-5,y-7,10,7,'#2a3840');rect(x+7,y-17,2,5,'#7c4131');if(h.hp>1)rect(x-7,y-18,14,6,'#cb8053')}
   }else{rect(x-10,y-3,20,3,'#66757c');rect(x-7,y-7,4,4,'#607075')}}
  if(game.pulseX!==null){
    const x=rx(game.pulseX);
    rect(x-3,127,6,5,'#ff639e');rect(x+3,129,6,2,'#fff');
  }
  if(game.level!==3)for(const tank of game.tanks){
    const x=rx(tank),y=game.ground(tank),pink='#ff639e';
    rect(x-8,y-4,16,4,'#101523');rect(x-7,y-7,14,4,pink);
    rect(x-4,y-10,8,4,pink);rect(x-13,y-9,11,2,pink);
    for(const dx of [-5,0,5])rect(x+dx-1,y-3,2,2,'#a6bacf');
  }
  if(!game.moon)for(const r of game.rivals.filter(r=>r.hp>0))plane(rx(r.p.x),r.p.y,r.phase===0?Math.PI:r.p.y>36?Math.PI+.48:Math.cos(r.phase*.55)>0?Math.PI:0,orange);
  if(game.raid){const a=game.raid.p;plane(rx(a.x),a.y,a.y>24?Math.PI+.48:Math.PI,'#f66070');rect(rx(a.x)-2,a.y-13,4,3,'#f32856')}
  const flutter = Math.sin(game.elapsed*8)
  if(!game.moon){
  const wind = game.weather.dx < 0 ? -1.0 : 1.0
  rect(home-43,121,2,21,'black')
  for(let i=0;i<4;i++) {
      const d = i
      const drop = Math.abs(game.weather.dx) < 1 ? d*2 : d*flutter
      rect(home-43+wind*d*3,121+drop,3,4,i%2 == 0 ? 'red' : 'white')
  }
  }
  if(game.crate){
      const x = rx(260), y = game.crateY
      rect(x-6,y-15,12,4,'white')
      rect(x-9,y-12,18,4,'white')
      rect(x-2,y-15,4,7,'red')
      rect(x-6,y-8,1,6,'black')
      rect(x+5,y-8,1,6,'black')
      rect(x-6,y-4,12,10,'black')
      rect(x-5,y-3,10,8,'yellow')
      rect(x-1,y-3,2,8,'red')
  }
  if(game.pilot){
      const x = rx(385), y = game.ground(385)
      rect(x-3,y-10,6,10,'black')
      rect(x-3,y-10,6,6,'cyan')
      rect(x-2,y-14,4,4,'orange')
      rect(x-3,y-16,6,3,'white')
      rect(x+3,y-11+flutter*2,4,2,'cyan')
      rect(x-1,y-25,2,5,'yellow')
      rect(x-1,y-19,2,2,'yellow')
  }
  if(game.salute > 0){
      for(const side of [-1,1]) {
          const x = home+side*22
          rect(x-3,132,6,10,'black')
          rect(x-2,132,4,6,'cyan')
          rect(x-2,128,4,4,'orange')
          rect(x+3,130+flutter*2,4,2,'cyan')
          rect(x+4,126+flutter*2,6,3,'yellow')
      }
  }
  if(game.phase ==='crashing'){
      const x = rx(game.p.x), y = game.p.y
      if(game.fall < 0.7){
          for(let i=1;i<=5;i++) {
              const d = i
              rect(x+Math.sin(d+game.fall*12)*3,y-d*5,d+2,d+2,'gray')
          }
      } else {
          burst(x,y,game.fall-0.7)
      }
  }
  for(const s of game.sparks)burst(rx(s.p.x),s.p.y,.9-s.life);
  for(const s of game.shots)if(s.enemy&&s.v.y===0){
    rect(rx(s.p.x)-4,s.p.y-2,9,4,'#e32655');
    rect(rx(s.p.x)-2,s.p.y-1,5,2,'#fff6ab');
  }else rect(rx(s.p.x)-1,s.p.y-1,s.enemy?3:s.bomb?3:2,s.enemy?5:s.bomb?4:2,s.enemy?'#f32856':s.guided?'cyan':s.bomb?orange:'#f7f5cf');
  if(game.phase==='flying'||(game.phase==='servicing'&&(game.pitStage===0||game.pitStage===4))){
    exhaust(rx(game.p.x),game.p.y,game.heading,game.elapsed,game.phase==='flying');
  }
  if(game.phase!=='lost'&&(game.phase!=='crashing'||game.fall<.7)){ctx.save();if(game.phase==='flying'&&game.immunity>0&&Math.floor(game.immunity*10)%2===0)ctx.globalAlpha=.55;plane(rx(game.p.x),game.p.y,game.heading,green);ctx.restore()}
  if(game.phase==='servicing'&&game.service>=1.5)crew(home,game.service,game.pitStage);
  const mapScale=(W-14)/WORLD;rect(7,154,W-14,4,'#060c17');if(game.moon)for(const r of game.rivals)if(r.hp)rect(7+r.p.x*mapScale,154,3,4,'cyan');rect(7+RUNWAY*mapScale,154,2,4,green);for(const h of game.hangars.filter(h=>h.hp>0))rect(7+h.x*mapScale,154,2,4,orange);for(const x of game.tanks)rect(7+x*mapScale,152,3,6,"#ff639e");if(game.raid)rect(7+game.raid.p.x*mapScale,152,3,6,'#f32856');rect(7+game.p.x*mapScale,153,2,6,'#fff');
  $('objective').textContent=game.moon?'UFO':game.level===3?'SHIPS':'BASES';
  $('level').textContent='R'+game.round+' · '+(game.level+1)+'/'+LEVELS.length+' '+game.levelName;$('lives').textContent=game.lives;$('score').textContent=String(game.score).padStart(4,'0');$('remaining').textContent=game.remaining;$('best').textContent=best;$('fuel').value=game.fuel;$('ammo').textContent=game.ammo;$('bombs').textContent=game.bombs;
  $('weatherText').textContent=game.moon?game.bonusTime+'s':game.level===4?'STORM':game.weather.name;$('airHP').value=game.health;$('baseHP').value=game.baseHP;$('airHealthText').textContent=game.health+'/3';$('baseHealthText').textContent=game.baseHP+'/3';
  const pit=game.phase==='servicing';
  $('raidAlert').hidden=!(game.raidWarning||game.tankWarning)||(!pit&&game.phase!=='flying');
  $('raidAlert').textContent=game.tankWarning?'TANK · '+Math.ceil(game.tankCountdown)+' s'+(game.raidWarning?' + RAID':''):'⚠ AIRFIELD UNDER THREAT';
  $('rank').textContent=game.moon?'◎'+(5-game.rings.length)+'/5':game.rank;
  const low=game.fuel<15&&game.phase==='flying';
  if(low||game.phase==='crashing')$('weatherText').textContent=game.fuel<=0?'EMPTY':low?'LOW FUEL':'CRASH';
  $('weatherText').style.color=low&&Math.sin(game.elapsed*8)>0?'#ff5366':'';
  if(game.guided)$('bombs').textContent='G'+game.guided;
  $('heading').textContent=String(Math.round(((-game.heading*180/Math.PI)%360+360)%360)).padStart(3,'0')+'°';
  const flying=game.phase==='flying';$('panel').hidden=flying||pit||game.phase==="crashing";$('up').disabled=$('down').disabled=!flying;$('fire').disabled=!flying||game.ammo===0;$('bomb').disabled=!flying||game.bombs+game.guided===0;$('land').disabled=!game.canLand;
  $('turn').disabled=!flying||!!game.turnSide;
  $('pit').hidden=!pit;$('controls').hidden=pit;
  if(pit){
    $('pitStage').textContent=game.pitLabel+(game.service<14?' · '+(14-game.service).toFixed(1)+' s':' · FULL');
    $('pitBar').value=game.pitProgress;
    $('stock').textContent='AMMO '+game.ammo+'  B '+game.bombs+'  F '+Math.floor(game.fuel)+'%';
  }else if(!flying){
    $('panelKicker').textContent=game.phase==='won'?'ROUND '+game.round+' COMPLETE':game.phase==='cleared'?'MISSION COMPLETE':game.phase==='lost'?'MISSION FAILED':'FLIGHT READY';
    $('panelTitle').textContent=game.phase==='won'?'Victory!':game.phase==='cleared'?'Next: '+LEVELS[game.level+1].name:game.phase==='lost'?(game.lossReason==='base'?'Airfield lost':'Game over'):game.levelName;
    $('panelText').textContent=game.phase==='ready'?'Clear orange objectives. Tap the sky to turn back and land at the green base.':game.phase==='won'?'Green Valley · Faster raids and fire':game.phase==='cleared'&&game.level===4?'30s · Rings +50 · UFOs +100':game.phase==='cleared'&&game.level===3?'Dodge the electric clouds':game.score+' points · Best '+best;
    $('launch').textContent=game.phase==='ready'?'TAKE OFF ↗':game.phase==='cleared'?'NEXT MISSION ↗':game.phase==='won'?'ROUND '+(game.round+1)+' ↗':'RETRY ↗'
  }
}
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(!document.hidden&&['servicing','crashing'].includes(game.phase))game.step(dt,0);
  else if(!document.hidden&&game.phase==='flying'){
    const input=steering?.input??0;
    const rate=input*Math.sin(game.steeringHeading)>0?220:120;
    pitch.move(input*rate*dt,game.steeringHeading,now,true);
    if(keys.has('Space'))game.shoot();if(keys.has('KeyB'))game.dropBomb();
    const wasTurning=game.turnSide;
    game.step(dt,pitch.command(game.steeringHeading,game.p.y,now));
    if(!wasTurning&&game.turnSide){steering=null;pitch=new Pitch(false)}
  }
  if(game.score>best){best=game.score;try{localStorage.setItem('wrist-wings-best',String(best))}catch{}}
  if(game.phase!==lastPhase&&game.phase!=='flying'){resetInput()}
  lastPhase=game.phase;render();requestAnimationFrame(frame)
}
render();requestAnimationFrame(frame);
