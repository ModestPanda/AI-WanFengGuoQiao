import * as T from 'three';
import skyURL from '../assets/evening.jpg';
export const rng = (seed=12345) => () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function canvas(w,h,draw){const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h); const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const cache=new Map();
export function mat(color,lit=false){
  if(color.isMaterial)return color;
  const id=lit+':'+color;if(!cache.has(id))cache.set(id,new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({color}));return cache.get(id);
}
const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry(), cylinders=new Map();
export function kit(root){
  function mesh(geo,color,x,y,z,lit){const m=new T.Mesh(geo,mat(color,lit));m.position.set(x,y,z);root.add(m);return m}
  function box(x,y,z,w,h,d,color,lit=false){const m=mesh(cube,color,x,y,z,lit);m.scale.set(w,h,d);return m}
  function tile(x,y,z,w,d,color){const m=mesh(plane,color,x,y,z);m.scale.set(w,d,1);m.rotation.x=-Math.PI/2;return m}
  function rod(a,b,r,color,tip=1,n=7,lit=false){const k=tip+','+n;if(!cylinders.has(k))cylinders.set(k,new T.CylinderGeometry(tip,1,1,n)); const m=mesh(cylinders.get(k),color,0,0,0,lit),u=new T.Vector3(...a),v=new T.Vector3(...b);m.position.lerpVectors(u,v,.5);m.scale.set(r,u.distanceTo(v),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return m}
  return {mesh,box,tile,rod};
}
export function radial(hex,opacity=1,blend=false,hard=false){
  const map=canvas(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.5,hard?'#ffffffd8':'#ffffff67');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
  return new T.MeshBasicMaterial({map,color:hex,transparent:true,depthWrite:false,opacity,blending:blend?T.AdditiveBlending:T.NormalBlending});
}
// Batch static geometry into spatial cells. Retain material boundaries on printed or animated surfaces.
export function batch(scene){
  scene.updateMatrixWorld(true);const groups=new Map();
  const collect=o=>{
    if(!o.visible||o.userData.dynamic||o.isInstancedMesh)return;
    for(const a of o.children)collect(a);
    const m=o.material,g=o.geometry;
    if(!o.isMesh||!m||Array.isArray(m)||o.children.length||(!m.isMeshBasicMaterial&&!m.isMeshLambertMaterial)||!g.attributes.normal||!g.attributes.uv||g.attributes.color||m.vertexColors||!m.visible||o.matrixWorld.determinant()<=0)return;
    const plain=!m.map&&!m.transparent&&!m.alphaMap&&!m.wireframe&&!m.envMap&&!m.polygonOffset&&!m.aoMap&&(!m.emissive||m.emissive.getHex()===0);
    const cell=plain?`${Math.floor(o.matrixWorld.elements[14]/42)}:${o.matrixWorld.elements[12]>24?1:0}`:'';
    const key=plain?`${m.type}:${m.side}:${m.fog}:${cell}`:`${m.uuid}:${o.renderOrder}`;
    if(!groups.has(key))groups.set(key,{list:[],plain});groups.get(key).list.push(o);
  };collect(scene);
  for(const [key,{list,plain}] of groups){if(list.length<2)continue;
    const base=list[0],material=plain?base.material.clone():base.material;
    if(plain){material.vertexColors=true;material.color.set(0xffffff)}
    let verts=0,inds=0;
    for(const {geometry:g} of list){verts+=g.attributes.position.count;inds+=g.index?.count??g.attributes.position.count}
    const pos=new Float32Array(verts*3),nor=new Float32Array(verts*3),attr=new Float32Array(verts*(plain?3:2)),idx=verts>65535?new Uint32Array(inds):new Uint16Array(inds);
    let p=0,i=0;const v=new T.Vector3(),nm=new T.Matrix3();
    for(const o of list){const g=o.geometry,a=g.attributes,cc=o.material.color;nm.getNormalMatrix(o.matrixWorld);
      for(let j=0;j<a.position.count;j++){
        v.fromBufferAttribute(a.position,j).applyMatrix4(o.matrixWorld).toArray(pos,(p+j)*3);
        v.fromBufferAttribute(a.normal,j).applyNormalMatrix(nm).toArray(nor,(p+j)*3);
        if(plain)cc.toArray(attr,(p+j)*3);else{attr[2*(p+j)]=a.uv.getX(j);attr[2*(p+j)+1]=a.uv.getY(j)}
      }
      if(g.index){for(const j of g.index.array)idx[i++]=j+p}else{for(let j=0;j<a.position.count;j++)idx[i++]=j+p}
      p+=a.position.count;o.removeFromParent();
    }
    const g=new T.BufferGeometry();g.setIndex(new T.BufferAttribute(idx,1));g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute(plain?'color':'uv',new T.BufferAttribute(attr,plain?3:2));
    const combined=new T.Mesh(g,material);combined.renderOrder=base.renderOrder;scene.add(combined);
  }
}
export async function skyAndRiver(ctx){
  const atlas=await new T.TextureLoader().loadAsync(skyURL);atlas.wrapS=T.RepeatWrapping;atlas.minFilter=T.LinearFilter;atlas.generateMipmaps=false;
  const uniforms={atlas:{value:atlas},clock:{value:0}};
  const skyFn=`uniform sampler2D atlas;uniform float clock;varying vec3 world;
    vec3 sky(vec3 d){float lon=atan(d.x,-d.z)*.159154943+.5; float a=asin(clamp(d.y,-1.,1.));
    return texture2D(atlas,vec2(lon+.000065*clock,clamp(1.-(1.5707963-a)/1.74,.003,.999))).rgb;}`;
  const dome=new T.Mesh(new T.SphereGeometry(230,42,30),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 world;void main(){world=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader:skyFn+`void main(){vec3 d=normalize(world);vec3 c=sky(d);c=mix(c,vec3(.68,.45,.58),smoothstep(.0,.21,-d.y)); gl_FragColor=vec4(c,1.);}` }));
  dome.frustumCulled=false;dome.renderOrder=-500;ctx.scene.add(dome);
  const water=new T.Mesh(new T.PlaneGeometry(21.6,310),new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 world; void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:skyFn+`
    float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
    void main(){
      vec3 r=world-cameraPosition;float dist=length(r);vec3 e=normalize(r);vec2 uv=world.xz;float t=clock*.65;
      float a=noise(uv*vec2(4.,1.3)+vec2(t,t*.55));float b=noise(uv*vec2(14.,2.7)-vec2(t*1.65,t*.18)+a*1.5);
      float k=noise(uv*vec2(34.,7.)+b*1.2+vec2(t,t));float wave=(a*.48+b*.78+k*.53-.89);
      vec3 d=normalize(vec3(e.x+wave*.075,-e.y+wave*.32,e.z+wave*.079));
      vec3 skyLight=sky(d); float h=world.y+d.y*(28.9-world.x)/max(.001,d.x);
      float z=world.z+d.z*(28.9-world.x)/max(.001,d.x);
      float windows=smoothstep(.73,.8,noise(vec2(floor(z*1.18),floor(h*.85))))*step(1.,h);
      vec3 town=vec3(.205,.154,.298)+windows*vec3(.56,.33,.24)+vec3(.1,.05,.1)*a;
      float edge=3.2+noise(vec2(floor(z/8.),0.))*7.9;
      float horizon=smoothstep(edge-2.,edge+2.,h+wave*3.5);
      vec3 c=mix(town,skyLight,horizon*.8+.2);
      float glint=pow(max(0.,cos(z*.56)),50.)*(.06+smoothstep(.4,.95,k));
      c=c*vec3(.81,.60,.84)+vec3(.059,.037,.094)+glint*vec3(.97,.62,.34);
      c+=smoothstep(.53,.82,wave)*vec3(.66,.4,.39);c=mix(c,vec3(.67,.405,.59),smoothstep(20.,100.,dist)*.87);
      gl_FragColor=vec4(c,1.);
    }`}));water.rotation.x=-Math.PI/2;water.position.set(18.1,-1.25,-32);ctx.scene.add(water);ctx.tick(t=>uniforms.clock.value=t);
}
