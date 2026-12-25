import test from 'node:test';
import assert from 'node:assert/strict';

test('web entry point renders the real campaign and accepts button input',async()=>{
 const nodes=new Map();
 class Element {
   constructor(){this.listeners={};this.textContent='';this.disabled=false;this.hidden=false;this.width=300;this.height=160;}
   addEventListener(name,fn){this.listeners[name]=fn}
   focus(){}
   getContext(){return new Proxy({}, {get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true})}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
 globalThis.document={getElementById:get,hidden:false,addEventListener(){}};
 globalThis.window={addEventListener(){}};
 globalThis.HTMLButtonElement=Element;
 globalThis.localStorage={getItem(){return '0'},setItem(){}};
 globalThis.requestAnimationFrame=()=>{};
 await import('../docs/play.mjs');
 assert.equal(get('level').textContent,'1/3 Green Valley');assert.equal(get('remaining').textContent,3);assert.equal(get('panel').hidden,false);assert.equal(get('airHP').value,3);assert.equal(get('baseHP').value,3);assert.equal(get('raidAlert').hidden,true);assert.equal(get('weatherText').textContent,'CLEAR');
 get('launch').listeners.click();
 assert.equal(get('panel').hidden,true);assert.equal(get('fire').disabled,false);
 get('fire').listeners.click();get('bomb').listeners.click();
 assert.equal(get('ammo').textContent,49);assert.equal(get('bombs').textContent,7);
});
