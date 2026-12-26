import test from 'node:test';
import assert from 'node:assert/strict';

test('web entry point renders the real campaign and accepts button input',async()=>{
 let frame,angle;
 const nodes=new Map();
 class Element {
   constructor(){this.style={};this.clientWidth=416;this.listeners={};this.textContent='';this.disabled=false;this.hidden=false;this.width=300;this.height=160;}
   addEventListener(name,fn){this.listeners[name]=fn}
   setPointerCapture(){}
   focus(){}
   getContext(){return new Proxy({}, {get:(_,key)=>key==='rotate'?a=>{angle=a}:key==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true})}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
 globalThis.document={getElementById:get,hidden:false,addEventListener(){}};
 globalThis.window=new Element();
 globalThis.HTMLButtonElement=Element;
 globalThis.localStorage={getItem(){return '0'},setItem(){}};
 globalThis.requestAnimationFrame=f=>{frame=f};
 await import('../docs/play.mjs');
 assert.equal(get('level').textContent,'R1 · 1/3 Green Valley');assert.equal(get('remaining').textContent,3);assert.equal(get('panel').hidden,false);assert.equal(get('airHP').value,3);assert.equal(get('baseHP').value,3);assert.equal(get('raidAlert').hidden,true);assert.equal(get('weatherText').textContent,'CLEAR');
 assert.equal(get('watch').style.height,'496px');
 get('launch').listeners.click();
 get('model').value='42';get('model').listeners.change();
 assert.equal(get('watch').style.width,'374px');
 assert.equal(get('watch').style.height,'446px');
 assert.equal(get('flight').height,250);
 get('preview').clientWidth=187;window.listeners.resize();
 assert.equal(get('preview').style.height,'223px');
 assert.equal(get('panel').hidden,true);assert.equal(get('fire').disabled,false);
 get('fire').listeners.click();get('bomb').listeners.click();
 assert.equal(get('ammo').textContent,49);assert.equal(get('bombs').textContent,7);

 let now=performance.now();
 const advance=n=>{while(n--)frame(now+=50)};
 get('land').listeners.click();advance(30);
 assert.equal(get('pit').hidden,false);assert.equal(get('go').disabled,false);assert.equal(get('ammo').textContent,49);
 document.hidden=true;advance(65);document.hidden=false;
 assert.equal(get('pit').hidden,false);assert.equal(get('go').disabled,false);
 advance(71);assert.ok(get('pitStage').textContent.startsWith('REFUEL'));assert.equal(get('ammo').textContent,50);
 get('go').listeners.click();now=performance.now();assert.equal(get('pit').hidden,true);
 const key=(event,code)=>window.listeners[event]({code,preventDefault(){}});
 key('keydown','ArrowUp');
 advance(2);assert.ok(angle<-.25);
 advance(22);assert.ok(Math.cos(angle)>.75);
 key('keyup','ArrowUp');
 key('keydown','KeyT');key('keyup','KeyT');
 advance(24);assert.ok(Math.cos(angle)<-.9);
 key('keyup','ArrowUp');
 const before=Math.sin(angle);
 get('up').listeners.pointerdown({pointerId:1,preventDefault(){}});
 advance(2);assert.ok(Math.sin(angle)<before);
 get('up').listeners.pointerup({pointerId:1});
 const high=Math.sin(angle);
 key('keydown','ArrowDown');advance(2);
 assert.ok(Math.sin(angle)>high);
 key('keyup','ArrowDown');
 advance(12);assert.ok(Math.abs(Math.sin(angle))<.001);assert.ok(Math.cos(angle)<0);

 key('keydown','ArrowDown');
 get('down').listeners.pointerdown({pointerId:2,preventDefault(){}});
 get('turn').listeners.click();advance(6);
 window.listeners.keydown({code:'ArrowDown',repeat:true,preventDefault(){}});
 key('keydown','ArrowUp');advance(9);
 assert.ok(Math.sin(angle)<-.2);
 key('keyup','ArrowUp');key('keyup','ArrowDown');
 get('down').listeners.pointercancel({pointerId:2});advance(9);
 assert.ok(Math.cos(angle)>.999);
 // A newer command replaces the old one even when its finger is still down.
 get('up').listeners.pointerdown({pointerId:8,preventDefault(){}});
 advance(25);
 key('keydown','ArrowDown');advance(5);
 assert.ok(Math.sin(angle)>0);
 key('keyup','ArrowDown');advance(12);
 assert.ok(Math.abs(Math.sin(angle))<.001);
 get('up').listeners.lostpointercapture({pointerId:8});
 const ammo=get('ammo').textContent;
 get('fire').listeners.pointerdown({button:0,preventDefault(){}});
 advance(15);get('fire').listeners.click({detail:1,pointerType:'touch'});
 assert.equal(get('ammo').textContent,ammo-1);
 for(let i=0;i<8;i++){
  const code=i%2?'ArrowDown':'ArrowUp';
  key('keydown',code);advance(25);key('keyup',code);
  assert.ok(Math.cos(angle)>.75);
 }
});
