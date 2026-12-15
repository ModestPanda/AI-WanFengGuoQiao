// Synthesized wind, moving train, footfalls and a shutter, all local.
export function soundscape(){
 let ac,master,air,rail,wind,rumble,noise,enabled=true,paused=false,lastStep=0;
 function gain(parent,n){const g=ac.createGain();g.gain.value=n;g.connect(parent);return g}
 function hiss(parent,kind,freq,q,level,loop=true){
   const source=ac.createBufferSource();source.buffer=noise;source.loop=loop;const filter=ac.createBiquadFilter();filter.frequency.value=freq;filter.type=kind;filter.Q.value=q;source.connect(filter);const out=gain(parent,level);filter.connect(out);source.start(0,Math.random()*2);return {out,filter,source};
 }
 function start(){
   if(!enabled||paused)return;
   try{if(!ac){ac=new AudioContext();master=gain(ac.destination,.54);noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     wind=hiss(master,'bandpass',384,.71,.055);air=hiss(master,'bandpass',2450,1,.016);
     rail=gain(master,0);rumble=hiss(rail,'lowpass',164,.8,.77);hiss(rail,'bandpass',980,1.7,.052);
     for(const freq of [89,94,182,371]){const o=ac.createOscillator();o.frequency.value=freq;o.connect(gain(rail,.008));o.start()}
   }if(ac.state==='suspended')ac.resume().catch(()=>{});master.gain.setTargetAtTime(.54,ac.currentTime,.05)}catch{enabled=false}
 }
 function silence(){if(ac)master.gain.setTargetAtTime(0,ac.currentTime,.025)}
 function pulse(freq,level,dur,delay=0){if(!ac||!enabled||paused)return;const {out,source}=hiss(master,'bandpass',freq,1.1,0,false),t=ac.currentTime+delay;out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(level,t+.009);out.gain.exponentialRampToValueAtTime(.0001,t+dur);source.stop(t+dur+.01)}
 return {start, get enabled(){return enabled},toggle(){enabled=!enabled;enabled?start():silence()},pause(p){paused=p;p?silence():start()},shutter(){pulse(2800,.23,.076);pulse(1140,.23,.095,.078)},
   update(t,x,z,train,steps){if(!ac||paused||!enabled)return;
     const now=ac.currentTime;
     air.out.gain.setTargetAtTime(.011+Math.max(x,0)*.005,now,.3);
     wind.filter.frequency.setTargetAtTime(388+64*Math.sin(t*.41)+22*Math.sin(t*1.31),now,.22);
     const d=Math.hypot(x-train,z+84);rail.gain.setTargetAtTime(Math.max(0,1-d/69)**2*(.71+.14*Math.sin(t*23)),now,.15);
     if(Math.floor(steps)!==lastStep){lastStep=Math.floor(steps);pulse(148+Math.random()*51,.32,.2);pulse(1340,.066,.16,.016)}
   }};
}
