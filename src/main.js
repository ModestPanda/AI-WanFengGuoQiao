import * as T from 'three';
import {skyAndRiver,batch} from './core.js';
import {ground,trees,traffic} from './world.js';
import {town} from './town.js';
import {shops} from './shops.js';
import {street} from './street.js';
import {soundscape} from './sound.js';
const $=id=>document.getElementById(id);
const view=$('scene'),pad=$('stick');
const hidden=(id,yes)=>$(id).classList.toggle('ghost',yes);
let tipTimer;
function note(msg){$('notice').textContent=msg;$('notice').style.opacity=1;clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('notice').style.opacity=0,2050)}
async function main(){
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setClearColor(0xe39ba9);scene.fog=new T.FogExp2(0xc38cb0,.0113);
 const camera=new T.PerspectiveCamera(68,1,.042,260);camera.rotation.order='YXZ';
 const light=new T.HemisphereLight(0xd6d9ff,0xb096c4,1.73);scene.add(light);
 const sun=new T.DirectionalLight(0xffd5cb,1.18);sun.position.set(14,12,-26);scene.add(sun);
 let mode=0,scale=1;
 function resize(){const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.fov=camera.aspect<1?78:Math.min(75,Math.max(61,66+(1.77-camera.aspect)*7));camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((mode===1?3150000:mode===2?850000:2073600)/(w*h)))*(mode===0?scale:1));renderer.setSize(w,h,false)}
 addEventListener('resize',()=>{resize();if(paused)renderer.render(scene,camera)});resize();
 const boxes=[],ticks=[];
 const ctx={scene,block:(x,z,u,v)=>boxes.push([Math.min(x,u)-.237,Math.min(z,v)-.237,Math.max(x,u)+.237,Math.max(z,v)+.237]),tick:fn=>ticks.push(fn),batch,trainX:0};
 const skyReady=skyAndRiver(ctx);ground(ctx);shops(ctx);town(ctx);street(ctx);trees(ctx);traffic(ctx);batch(scene);await skyReady;
 const sound=soundscape();
 let yaw=0,pitch=0,x=0,z=0,groundY=0,t=0,steps=0,zone='',showPlace=0,paused=false,firstMove=0,customHide=false;
 const keys=new Set();let finger=null,drag=null,hover=null,stickX=0,stickY=0;
 const locked=()=>document.pointerLockElement===view;
 function reset(){x=.24;z=1.1;yaw=-.018;pitch=.158;groundY=0;steps=0;firstMove=t;zone='';customHide=false;hidden('hud',false);hidden('hint',false);hidden('mobile',false)}
 reset();
 function clear(){keys.clear();drag=hover=null;finger=null;stickX=stickY=0;pad.firstElementChild.style.transform=''}
 function pause(p){
   paused=p;
   if(p&&locked())document.exitPointerLock();
   $('notice').style.opacity=0;clear();$('menu').hidden=!p;hidden('hud',p||customHide);
   $('mwhere').textContent=zone;sound.pause(p);
   (p?$('resume'):view).focus({preventScroll:true});
 }
 function engaged(){sound.start();if(!firstMove)firstMove=t||.01}
 function orient(dx,dy){const sens=2.39/Math.max(560,innerWidth);yaw-=dx*sens;pitch=T.MathUtils.clamp(pitch-dy*sens,-1.37,1.52)}
 // Hover works even in embedded browsers that disallow pointer lock. Reset the
 // previous position when crossing a toolbar or returning from a different tab.
 view.onpointerleave=()=>{hover=null};
 view.onpointermove=e=>{
   if(paused||locked())return;
   if(e.pointerType==='mouse'){
     if(hover)orient(e.clientX-hover.x,e.clientY-hover.y);
     hover={x:e.clientX,y:e.clientY};
   }else if(drag&&drag.id===e.pointerId){
     orient(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;
   }
 };
 view.onpointerdown=e=>{
   if(paused||e.button!==0)return;
   engaged();
   if(e.pointerType==='mouse'){
     if(!locked())lockMouse();
   }else if(!drag){
     drag={x:e.clientX,y:e.clientY,id:e.pointerId};view.setPointerCapture(e.pointerId);
   }
 };
 view.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 function lockUnavailable(){if(!paused&&!locked())note('当前窗口不支持锁定，移动鼠标仍可环视')}
 async function lockMouse(){
   try{await view.requestPointerLock()}catch{lockUnavailable()}
 }
 document.addEventListener('pointerlockerror',lockUnavailable);
 document.addEventListener('pointerlockchange',()=>{
   hover=null;
   if(locked()){
     if(paused)document.exitPointerLock();
     else note('鼠标已锁定 · 按 Esc 暂停并释放');
   }else if(!paused)pause(true);
 });
 // Only relative mouse events are usable while locked; never count them twice.
 document.addEventListener('mousemove',e=>{
   if(!paused&&locked())orient(e.movementX,e.movementY);
 });
 function joystick(e){if(finger!==e.pointerId)return;const b=pad.getBoundingClientRect(),u=e.clientX-b.left-b.width/2,v=e.clientY-b.top-b.height/2,f=Math.max(Math.hypot(u,v),41);stickX=u/f;stickY=-v/f;pad.firstElementChild.style.transform=`translate(${stickX*34}px,${-stickY*34}px)`}
 pad.onpointerdown=e=>{engaged();finger=e.pointerId;pad.setPointerCapture(finger);joystick(e)};pad.onpointermove=joystick;pad.onlostpointercapture=()=>{stickX=stickY=0;finger=null;pad.firstElementChild.style.transform=''};
 const draw=()=>renderer.render(scene,camera);
 function photo(){if(paused)return;engaged();draw();const link=document.createElement('a');link.download=`晚风过桥-${zone}-${Date.now()}.png`;link.href=view.toDataURL('image/png');link.click();$('flash').animate([{opacity:.55},{opacity:0}],{duration:310});sound.shutter();note('已拍摄 · '+zone)}
 function toggleSound(){sound.toggle();$('sound').classList.toggle('mute',!sound.enabled);$('sound').setAttribute('aria-pressed',String(sound.enabled));note(sound.enabled?'环境音已开启':'环境音已关闭')}
 async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('当前窗口不支持全屏，可试用 F11')}}
 $('photo').onclick=photo;$('fullscreen').onclick=full;$('sound').onclick=toggleSound;$('pause').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);$('reset').onclick=()=>{reset();pause(false)};
 $('help').onclick=()=>{$('keys').hidden=!$('keys').hidden};$('quality').onclick=()=>{mode=(mode+1)%3;scale=1;resize();$('quality').textContent='画质 · '+['自动','高清','流畅'][mode];draw()};
 addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;const code=e.code;
   if(code==='Escape'){if(!e.repeat)pause(!paused);return}if(paused)return;
   if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(code)){e.preventDefault();if(!e.repeat)engaged();keys.add(code)}
   if(e.repeat)return;
   if(code==='KeyP')photo();if(code==='KeyM')toggleSound();if(code==='KeyF')full();if(code==='KeyH'){customHide=!customHide;hidden('hud',customHide);if(customHide)$('notice').style.opacity=0}
 });
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&firstMove&&!paused)pause(true)});
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 function blocked(a,b){return a>6.94||a< -9.68||b>10.72||b< -90.22||boxes.some(([l,f,r,k])=>a>l&&a<r&&b>f&&b<k)}
 function walking(dt){
   let u=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stickX,v=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+stickY;
   const mag=Math.hypot(u,v),speed=held('ShiftLeft','ShiftRight')||Math.hypot(stickX,stickY)>.9?3.76:2.08;
   const stride=dt*speed/Math.max(1,mag),dx=(u*Math.cos(yaw)-v*Math.sin(yaw))*stride,dz=(-v*Math.cos(yaw)-u*Math.sin(yaw))*stride;
   const a=x,b=z;
   if(!blocked(x+dx,z))x+=dx;if(!blocked(x,z+dz))z+=dz;
   const d=Math.hypot(a-x,b-z);steps+=d/.91;
   const high=x>3.35||(x< -3.35&&(z> -39||z< -45));groundY+=((high?.12:0)-groundY)*(1-Math.exp(-dt*17));
   camera.position.set(x,1.65+groundY+Math.sin(steps*Math.PI*2)*.014,z);camera.rotation.set(pitch,yaw,0,'YXZ');
   const area=z< -70?'岚川铁道桥':z< -43?'北町书街':z< -23?'灯屿小路':'岚川二丁目';
   if(area!==zone){zone=area;$('place').textContent=area;showPlace=t+5;hidden('location',false)}
   if(t>showPlace&&t>firstMove+3)hidden('location',true);
   if(t>firstMove+6){hidden('hint',true);hidden('mobile',true)}
   for(const fn of ticks)fn(t,dt);sound.update(t,x,z,ctx.trainX,steps);
 }
 let last=performance.now(),frames=0,span=0,started=0;
 const debug=new URLSearchParams(location.search).has('test');
 if(debug){window.walkTest={pose:(xx,zz,y,p)=>{x=xx;z=zz;yaw=y;pitch=p;walking(0);draw()},read:()=>({x,z,yaw,pitch,zone,paused,frames,t,scale,draws:renderer.info.render.calls,tris:renderer.info.render.triangles,blocked:blocked(x,z),boxes:boxes.length,moving:ctx.trainX}),blocked,step:dt=>{if(!paused){t+=dt;walking(dt)}},render:draw};}
 function frame(now){
  const elapsed=(now-last)*.001,dt=Math.min(.12,Math.max(0,elapsed));last=now;
  if(!paused&&!document.hidden){t+=dt;walking(dt);draw();frames++;span+=elapsed;started++;
   if(started===1){$('loading').remove()}
   if(span>=2.5){if(!mode&&started>20&&frames/span<27&&scale>.64){scale=Math.max(.64,scale*.84);resize()}frames=0;span=0}
  }requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
main().catch(e=>{console.error(e);$('loading').querySelector('small').textContent='未能启动，请使用支持 WebGL 的新版 Edge 或 Chrome 打开。 '+e.message});
