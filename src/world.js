import * as T from 'three';
import {kit,rng,canvas,radial,mat} from './core.js';

export function ground(ctx){
 const {tile,box,mesh,rod}=kit(ctx.scene),rand=rng(84622);
 // Paint directional dusk light, low-frequency shadow and fine aggregate into the road surface.
 function pavement(walk){
  let tex=canvas(512,2048,(c,w,h)=>{
   const image=c.createImageData(w,h),data=image.data;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const k=(j*w+i)*4,u=i/w,v=j/h*6.283185;
     const val=(rand()+rand()-1)*(walk?16:26)+Math.cos(v*3+u*4)*3+Math.cos(v*5+u*8)*2+Math.sin(v*11-u*7)*1.6-16*Math.pow(Math.abs(u-.5)*2,5);
     const base=walk?[123,113,141]:[97,90,126];data[k]=base[0]+val;data[k+1]=base[1]+val;data[k+2]=base[2]+val;data[k+3]=255;
   }c.putImageData(image,0,0);
   if(walk){c.lineWidth=1.8;for(let j=0;j<h;j+=128){c.fillStyle='#30203b50';c.fillRect(0,j,w,2);c.fillStyle='#eee4ef48';c.fillRect(0,j+2,w,1);for(let i=(j/128%2)*128;i<w;i+=256){c.fillStyle='#281d393f';c.fillRect(i,j,1.7,128);c.fillStyle='#fff5ff40';c.fillRect(i+2,j,1,128)}}}
   else {for(let i=0;i<45;i++){c.strokeStyle='#2e234328';c.beginPath();let x=rand()*w,y=rand()*h;c.moveTo(x,y);for(let k=0;k<15;k++){x+=(rand()-.5)*9;y+=rand()*6;c.lineTo(x,y)}c.stroke()}}
  });tex.wrapT=T.RepeatWrapping;tex.repeat.y=walk?8:5;tex.anisotropy=8;return new T.MeshBasicMaterial({map:tex});
 }
 tile(-11.4,-.035,-38,37.45,220,0x595271);tile(0,0,-38,6.7,149,pavement(false));
 const slabs=pavement(true);
 for(const side of [-1,1]){
  const chunks=side===1?[[-36,112]]:[[-36,39],[45,112]];
  for(const [a,b] of chunks){const end=side===1?7.45:6.11,w=end-3.35;
   box(side*(3.35+w/2),.045,-(a+b)/2,w,.14,b-a,0x746b81);tile(side*(3.35+w/2),.12,-(a+b)/2,w,b-a,slabs);
   box(side*3.445,.099,-(a+b)/2,.19,.09,b-a,0xa19aaf);tile(side*3.365,.145,-(a+b)/2,.03,b-a,0xc7c0d1);
   tile(side*3.266,.003,-(a+b)/2,.145,b-a,0x5d566e);tile(side*3.03,.004,-(a+b)/2,.09,b-a,0xbab1c6);
   for(let s=a;s<b;s+=1.9)tile(side*3.445,.146,-s,.188,.018,0x5f5c74);
   for(let s=a+4;s<b;s+=8){tile(side*3.23,.01,-s,.19,.58,0x393547);for(let j=0;j<8;j++)tile(side*3.23,.011,-s-.23+j*.065,.17,.022,0x77718a)}
  }
 }
 tile(-16,0,-42,25.32,6,0x69637d);for(const z of [-38.96,-45.04]){tile(-15,.004,z,22,.077,0xbbadc0);box(-17,.067,z+(z>-42?.7:-.7),22,.13,1.2,0x968ba2)}
 box(7.34,-.73,-38,.28,1.68,200,0x393148);box(7.44,.012,-38,.2,.2,190,0x76667b);
 for(let i=0;i<11;i++)tile(-2.8+i*.56,.009,-42,.355,3.05,0xccc5d3);
 for(const s of [39.47,44.53])tile(0,.009,-s,5.97,.22,0xbab2c6);
 const cover=canvas(256,256,c=>{c.translate(128,128);c.fillStyle='#383248';c.beginPath();c.arc(0,0,127,0,7);c.fill();c.strokeStyle='#716780';for(let r of [25,29,55,97,112,116,124]){c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}for(let i=0;i<40;i++){c.rotate(Math.PI/20);c.fillStyle='#574e69';c.fillRect(-3,37,6,69)}c.fillStyle='#8c7f95';c.font='bold 22px serif';c.fillText('川',-11,8)});
 const man=new T.MeshBasicMaterial({map:cover,alphaTest:.5});for(let s=-12;s<96;s+=15.8)tile(.64*Math.sin(s),.009,-s,.82,.82,man);
 const warm=radial(0xffb37b,.36,true),pool=radial(0xffc391,.2,true),cool=radial(0x9ccfff,.22,true),shade=radial(0x1a1237,.63);
 for(let s=-11;s<108;s+=20){tile(5.47,.154,-s,4.1,9.5,warm);tile(2.48,.012,-s,5.9,10,pool);tile(-2.43,.012,-s-5,5.9,9,cool)}
 tile(-2.3,.018,-10.4,6.3,15.7,cool);tile(-2.7,.013,-31,5.1,10,pool);
 for(let s of [14,33,58,79])tile(6.25,.158,-s,2.35,3.4,shade);
 for(let s of [7,22,39,61,85])tile(6.3,.158,-s,2.5,3.2,shade);
 // Close the route with painted railings and shrub beds, not an open edge.
 for(const s of [-11.5,91]){
   for(const x of [-2.36,0,2.36]){box(x,.64,-s,2.13,.36,.145,0xe6dbbb);for(let j=-2;j<3;j++)box(x+j*.39,.64,-s+.077,.17,.36,.01,0xd45748).rotation.z=-.44;for(const dx of [-.75,.75]){box(x+dx,.3,-s,.076,.63,.08,0x3b3649);box(x+dx,.05,-s,.27,.1,.5,0x302c42)}}
   for(let x=-8;x<=9;x+=1.6)box(x,.64,-s-(s<0?-2:2),1.64,1.27,.83,0x26283c,true);
 }
 ctx.block(-20,-92,10,-90.5);ctx.block(-20,11,10,13);ctx.block(-13,-45,-10,-39);
}

export function trees(ctx){
 const rand=rng(772), {rod,box,tile}=kit(ctx.scene);
 const crowns=[];
 // Every canopy is made from small ragged clusters of leaves painted onto crossed planes.
 for(let k=0;k<4;k++){
  const map=canvas(384,320,(c,w,h)=>{
   for(let i=0;i<235;i++){
    const angle=rand()*6.28,r=Math.sqrt(rand())*(.7+Math.sin(5*angle+k)*.077+Math.sin(9*angle)*.065);
    const x=w/2+Math.cos(angle)*w/2*r,y=h/2+Math.sin(angle)*h/2*r;
    const lum=rand()*12+18*(1-y/h);
    for(let l=0;l<42;l++){
     const a=rand()*6.28,rad=rand()*28,b=lum+rand()*16;
     c.fillStyle=`rgb(${9+b*.67},${14+b*.86},${26+b*.94})`;c.beginPath();c.ellipse(x+rad*Math.cos(a),y+rad*Math.sin(a),3+rand()*8,1.8+rand()*3,a+rand(),0,7);c.fill();
    }
   }
  });crowns.push(new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.41}));
 }
 const dark=radial(0x120f2d,.81,false,true),dapple=radial(0x201833,.42);
 const cards=new T.PlaneGeometry(1,1),bark=0x342736;
 function tree(x,s,scale,near){
  const h=scale*(3.15+rand()*.78),z=-s,bend=(rand()-.5)*.65;
  if(near){ctx.block(x-.32,z-.32,x+.32,z+.32);tile(x,.159,z,1.31,1.53,0x323037);for(const q of [-1,1]){box(x+.7*q,.175,z,.11,.12,1.68,0x776681);box(x,.175,z+.8*q,1.31,.12,.09,0x776681)}
   tile(x,.16,z,3.5,4,dark);tile(x-1,.155,z,5,6,dapple);tile(1.96,.017,z+1,6.2,7.5,dapple);
   for(let l=0;l<58;l++){const a=rand()*6.28,r=.24+rand()*.43,xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r;rod([xx,.16,zz],[xx+Math.sin(a)*.12,.24+rand()*.19,zz+.04],.02,0x414438,.01,3)}
  }
  rod([x,.04,z],[x+bend*.37,h*.6,z],.22*scale,bark,.72,9,true);rod([x+bend*.37,h*.59,z],[x+bend,h*1.33,z+.27],.155*scale,bark,.27,8,true);
  for(let j=0;j<(near?10:6);j++){
   const a=j*2.4+s,l=(.42+rand()*2.21)*scale,dx=l*Math.cos(a),dz=l*Math.sin(a),cy=h+scale*(1.76-l*.53+rand()*1.24),xx=x+bend+dx,zz=z+dz;
   if(near){const p=[x+bend*.65+dx*.65,h*.69+.61+rand()*.57,z+dz*.65];rod([x+bend*.36,h*(.56+rand()*.21),z],p,.095*scale,bark,.64,6,true);rod(p,[xx,cy,zz],.062*scale,bark,.24,5,true);rod(p,[xx-.4,cy-.35,zz+.32],.047*scale,bark,.12,4,true)}
   for(let k=0;k<(near?4:2);k++){
    const card=new T.Mesh(cards,crowns[(j+k)%4]);card.position.set(xx,cy+rand()*.32,zz);card.rotation.set((k===3?1.34:rand()*.98-.46),a+k*1.25,rand()*.54-.27,'YXZ');card.scale.set((2.86+rand())*scale,(1.64+rand())*scale,1);ctx.scene.add(card);
   }
  }
 }
 [-6,3.5,18.7,26.2,36.5,46.5,55.4,66,75,88,97].forEach((s,i)=>tree(i===1?5.53:4.9+rand()*.56,s,i===1?1.31:.87+rand()*.29,true));
 for(let s=-46;s<144;s+=9+rand()*4)tree(30.08,s,.84+rand()*.25,false);
 const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xe9ad5c}),112),temp=new T.Object3D();leaves.frustumCulled=false;ctx.scene.add(leaves);
 const seeds=Array.from({length:112},()=>[rand()*6,rand()*100-10,rand()*6.28,rand()*.043+.019]);
 ctx.tick(t=>{seeds.forEach(([x,s,r,k],i)=>{temp.position.set(x+Math.sin(t*.6+r)*1.16, .18+((r*19+7-(t*.46)%7)%7),-s+Math.cos(t*.28+r)*1.52);temp.rotation.set(r+t,r-t*2,t*.7);temp.scale.set(k,.006,k*.5);temp.updateMatrix();leaves.setMatrixAt(i,temp.matrix)});leaves.instanceMatrix.needsUpdate=true});
}

export function traffic(ctx){
 const {box,rod,tile}=kit(ctx.scene); const shadow=radial(0x120f29,.86,false,true);
 for(const [s,col] of [[21.45,0xada9c7],[59.12,0xd1bcae],[-7.2,0x6b7097]]){
  const x=-7.2,z=-s;tile(x,.145,z,5.77,3.15,shadow);ctx.block(x-1.84,z-.83,x+1.88,z+.83);
  box(x,.84,z,3.73,.83,1.67,col,true);box(x-.29,1.4,z,2.97,.91,1.63,col,true);box(x-.19,1.83,z,2.91,.12,1.66,col,true);
  box(x+1.19,1.48,z,.09,.76,1.59,0x44405d).rotation.z=.27;
  box(x+1.87,.56,z,.16,.21,1.69,0x494456);box(x+1.97,.61,z,.016,.23,.48,0xdcb66b);box(x+1.88,.9,z,.03,.24,.93,0x282539);
  for(const f of [-1,1]){
   for(const u of [-1.28,1.22]){rod([x+u,.47,z+f*.6],[x+u,.47,z+f*.88],.354,0x1a1827,1,16);rod([x+u,.47,z+f*.875],[x+u,.47,z+f*.895],.212,0x88849d,1,14,true);rod([x+u,.47,z+f*.894],[x+u,.47,z+f*.9],.094,0x474154,1,12)}
   box(x+1.88,.93,z+f*.62,.055,.23,.33,0xffebca);box(x+1.9,.93,z+f*.796,.05,.22,.052,0xea9d52);
   for(const u of [-1.23,-.32,.62]){box(x+u,1.473,z+f*.824,.84,.62,.028,0x292438);box(x+u,1.49,z+f*.847,.781,.531,.02,0x514e70);box(x+u-.22,1.04,z+f*.85,.18,.043,.023,0x292836)}
   box(x+.96,1.25,z+f*.946,.16,.157,.208,0x45425c);
  }
 }
 // Girder bridge and an illuminated commuter train. Merge each carriage once, then instance the convoy.
 const z=-84;box(3,5.94,z,155,.78,4.05,0x434360,true);
 for(const dx of [-10.3,9.6,21.7,34]){box(dx,2.1,z,1.83,7.2,3.4,0x635a72,true);box(dx,5.15,z,3.2,.87,3.91,0x564860,true)}
 for(const f of [-1,1]){box(4,6.28,z+f*1.96,154,.16,.25,0x776d85,true);box(4,6.04,z+f*2.04,154,.055,.05,0x9391a5);box(4,7.05,z+f*1.93,154,.059,.065,0x433749);for(let i=-64;i<76;i+=1.8)box(i,6.65,z+f*1.93,.043,.83,.053,0x3e3247)}
 for(let i=-54;i<76;i+=17){box(i,9.38,z-1.8,.147,6.28,.148,0x28273d);box(i,12.16,z,.153,.13,4.37,0x28273d)}
 box(0,11.85,z,158,.042,.036,0x30243b);
 const train=new T.Group();train.userData.dynamic=true;train.position.z=z;ctx.scene.add(train);
 const cars=new T.Scene(),b=kit(cars).box;
 b(0,8,0,12.14,2.98,2.79,0xe2d8c9,true);b(0,9.53,0,11.89,.16,2.66,0xa6a1ac,true);b(0,6.52,0,12.19,.46,2.54,0x332e40);
 for(let f of [-1,1]){
   b(0,7.28,1.412*f,12.14,.31,.049,0x1da4a4);b(0,7.06,1.411*f,12.14,.074,.05,0x246683);
   for(let j=-5;j<=5;j++){b(j*1.066,8.35,f*1.42,.975,1.29,.077,0x534e61);b(j*1.066,8.35,f*1.469,.865,1.12,.035,0xffdfad);b(j*1.066+.18,8.35,f*1.5,.034,1.14,.032,0x997976);if(j%3===0)b(j*1.066-.15,7.94,f*1.505,.29,.32,.03,0x8f6b65)}
   b(f*6.09,8.5,0,.1,1.28,2.58,0x32364a);b(f*6.18,7.5,1,.14,.23,.25,0xfff7da);b(f*6.18,7.5,-1,.14,.23,.25,0xfff7da);
 }
 ctx.batch(cars);for(let j=0;j<5;j++){const g=new T.Group();for(const o of cars.children)g.add(o.clone());g.position.x=-j*12.48;train.add(g)}
 ctx.tick(t=>{train.position.x=((t+21)%27)*9.8-79;ctx.trainX=train.position.x-25;train.visible=train.position.x<135});
}
