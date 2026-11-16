import * as THREE from './assets/3d/vendor/three.module.js';
const VERSION='mc-v43-interactive-3d';
const base=new URL('./',import.meta.url);
const asset=Promise.all([
 fetch(new URL(`mc-anvil-geometry-v43.json?v=${VERSION}`,base)).then(r=>{if(!r.ok)throw Error('Anvil metadata unavailable');return r.json();}),
 fetch(new URL(`mc-anvil-geometry-v43.bin?v=${VERSION}`,base)).then(async r=>{if(!r.ok)throw Error('Anvil geometry unavailable');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();})
]).then(([meta,buffer])=>({meta,buffer}));
export function warmAnvilFrames(){return asset;}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const identity=new THREE.Quaternion(),up=new THREE.Vector3(0,0,1),right=new THREE.Vector3(1,0,0);
export class MCSequencePlayer{
 constructor(canvas,{layout=null,onFrame=()=>{},interactive=false,autoRotate=false}={}){
  this.canvas=canvas;this.layout=layout;this.onFrame=onFrame;this.interactive=interactive;this.autoRotate=autoRotate;
  this.current=-1;this.progress=interactive?1:0;this.target=this.progress;this.allowSpin=true;this.yaw=0;this.pitch=0;this.velocity=0;this.orbit=new THREE.Quaternion();this.dragging=false;this.aligning=false;this.raf=0;this.lastTime=0;this.cache=new Map();this.motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
  this.renderer.setClearColor(0x000000,0);this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.12;
  this.scene=new THREE.Scene();this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);this.camera.up.set(0,0,1);
  this.scene.add(new THREE.HemisphereLight(0xffffff,0x9299a4,1.45));
  for(const [color,power,pos] of [[0xffffff,2.7,[-3,-4,5]],[0xffffff,1.5,[3,2,3]],[0xdde5ef,.65,[3,-4,-1]]]){const l=new THREE.DirectionalLight(color,power);l.position.set(...pos);this.scene.add(l);}
  this.material=new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(.64,.67,.70),metalness:.12,roughness:.58});
  this.white={value:1};this.material.onBeforeCompile=shader=>{shader.uniforms.uMCWhite=this.white;shader.fragmentShader='uniform float uMCWhite;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.0),uMCWhite);');};this.material.customProgramCacheKey=()=> 'mc43-white-emblem';
  this.pivot=new THREE.Group();this.root=new THREE.Group();this.pivot.add(this.root);this.scene.add(this.pivot);
  this.mesh=new THREE.Mesh(new THREE.BufferGeometry(),this.material);this.mesh.frustumCulled=false;this.root.add(this.mesh);
  this.ready=asset.then(({meta,buffer})=>{this.meta=meta;this.buffer=buffer;this.kick();return meta;});
  this.resize=new ResizeObserver(()=>this.kick());this.resize.observe(canvas);
  this.visibility=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;this.kick();});this.visibility.observe(canvas);
  this.bindDrag();
 }
 data(name){const m=this.meta.meshes[name];return {spec:m,positions:new Int16Array(this.buffer,m.v.offset,m.v.count),indices:new Uint16Array(this.buffer,m.f.offset,m.f.count)};}
 geometry(name){
  if(this.cache.has(name)){const g=this.cache.get(name);this.cache.delete(name);this.cache.set(name,g);return g;}
  const d=this.data(name),positions=Float32Array.from(d.positions,v=>v/this.meta.quantization),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(positions,3));g.setIndex(new THREE.BufferAttribute(d.indices,1));g.computeVertexNormals();g.userData.smooth=d.spec.smooth;this.cache.set(name,g);
  for(const [key,old] of this.cache)if(this.cache.size>12&&key!==name&&key!=='logo'&&key!=='native'){this.cache.delete(key);old.dispose();}
  return g;
 }
 native(p){
  if(!this.nativeData){this.nativeData=['native-crown','native-waist','native-final'].map(n=>Float32Array.from(this.data(n).positions,v=>v/this.meta.quantization));const g=this.geometry('native-crown').clone();g.userData.smooth=true;this.cache.set('native',g);this.nativeGeometry=g;}
  const depth=smooth((p-.76)/.20),feet=smooth((p-.88)/.11);
  if(this.nativeDepth!==depth||this.nativeFeet!==feet){const [a,b,c]=this.nativeData,pos=this.nativeGeometry.attributes.position.array;for(let i=0;i<pos.length;i++)pos[i]=a[i]+depth*(b[i]-a[i])+feet*(c[i]-b[i]);this.nativeGeometry.attributes.position.needsUpdate=true;this.nativeGeometry.computeVertexNormals();this.nativeDepth=depth;this.nativeFeet=feet;}
  return this.nativeGeometry;
 }
 async setProgress(value,{respectReducedMotion=true,allowSpin=true,resetOrbit=false}={}){
  const data=this.meta||await this.ready;let p=clamp(Number(value)||0);if(respectReducedMotion&&this.motion.matches)p=p<=0?0:1;
  this.target=p;this.allowSpin=allowSpin;
  if(resetOrbit){this.yaw=this.pitch=this.velocity=0;this.orbit.identity();this.aligning=false;this.progress=p;}
  if(!this.interactive)this.progress=p;
  this.kick();return true;
 }
 bindDrag(){
  if(!this.interactive)return;const c=this.canvas;c.style.touchAction='pan-y';c.tabIndex=0;c.setAttribute('role','img');
  c.addEventListener('pointerdown',e=>{if(e.button!==0||!this.canSpin())return;this.dragging=true;this.pointer=e.pointerId;this.startX=this.lastX=e.clientX;this.startY=this.lastY=e.clientY;this.lastPointerTime=e.timeStamp;this.velocity=0;c.setPointerCapture(e.pointerId);c.style.cursor='grabbing';this.kick();});
  c.addEventListener('pointermove',e=>{if(!this.dragging||e.pointerId!==this.pointer)return;const dx=e.clientX-this.lastX,dy=e.clientY-this.lastY,dt=Math.max(8,e.timeStamp-this.lastPointerTime);this.yaw+=dx*.009;if(e.pointerType!=='touch')this.pitch=clamp(this.pitch+dy*.006,-1.1,1.1);this.velocity=clamp(dx*.009/dt*1000,-1.2,1.2);this.lastX=e.clientX;this.lastY=e.clientY;this.lastPointerTime=e.timeStamp;if(e.cancelable&&Math.abs(e.clientX-this.startX)>Math.abs(e.clientY-this.startY))e.preventDefault();this.kick();});
  const release=e=>{if(e.pointerId!==this.pointer)return;this.dragging=false;this.lastRelease=performance.now();c.style.cursor=this.canSpin()?'grab':'default';this.kick();};c.addEventListener('pointerup',release);c.addEventListener('pointercancel',release);
  c.addEventListener('keydown',e=>{if(!this.canSpin())return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home'){this.yaw=this.pitch=0;}else if(e.key==='ArrowLeft')this.yaw-=.15;else if(e.key==='ArrowRight')this.yaw+=.15;else this.pitch=clamp(this.pitch+(e.key==='ArrowUp'?-.1:.1),-1.1,1.1);this.kick();}});
 }
 canSpin(){return this.interactive&&this.allowSpin&&this.target>=.999&&this.progress>=.998&&!this.aligning;}
 kick(){if(!this.raf&&!this.destroyed)this.raf=requestAnimationFrame(t=>this.tick(t));}
 tick(now){
  this.raf=0;if(!this.meta||this.destroyed)return;const rect=this.canvas.getBoundingClientRect();if(!rect.width||!rect.height||this.visible===false||document.hidden){this.lastTime=0;return;}
  const dt=this.lastTime?Math.min(.05,(now-this.lastTime)/1000):1/60;this.lastTime=now;
  if(this.interactive){
   const returning=!this.allowSpin||this.target<.999;
   if(returning&&this.orbit.angleTo(identity)>.003){this.aligning=true;this.dragging=false;this.velocity=0;this.orbit.slerp(identity,1-Math.exp(-dt/.14));this.progress=1;}
   else if(returning){this.aligning=false;this.orbit.identity();this.yaw=this.pitch=0;this.progress+=(this.target-this.progress)*(1-Math.exp(-dt/.10));if(Math.abs(this.target-this.progress)<.0003)this.progress=this.target;}
   else{
    this.aligning=false;this.progress+=(this.target-this.progress)*(1-Math.exp(-dt/.10));if(Math.abs(this.target-this.progress)<.0003)this.progress=this.target;
    if(!this.dragging){this.velocity*=Math.exp(-dt/ .32);this.yaw+=this.velocity*dt;if(this.autoRotate&&!this.motion.matches&&now-(this.lastRelease||0)>900)this.yaw+=dt*.14;}
    this.yaw=((this.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;this.orbit.setFromAxisAngle(up,this.yaw).multiply(new THREE.Quaternion().setFromAxisAngle(right,this.pitch));
   }
  }
  this.draw(this.progress,rect);const moving=Math.abs(this.progress-this.target)>.0001||this.aligning||this.dragging||Math.abs(this.velocity)>.001||(this.canSpin()&&this.autoRotate&&!this.motion.matches);if(moving)this.kick();else this.lastTime=0;
 }
 draw(p,rect=this.canvas.getBoundingClientRect()){
  const f=Math.round(p*(this.meta.count-1)),frame=f+1,g=frame<113?this.geometry('logo'):frame<265?this.geometry(String(frame)):this.native(p);
  this.white.value=1-smooth((p-.10)/.30);this.mesh.geometry=g;if(this.material.flatShading===g.userData.smooth){this.material.flatShading=!g.userData.smooth;this.material.needsUpdate=true;}
  const continuous=p*329,lo=Math.floor(continuous),hi=Math.min(329,lo+1),u=continuous-lo,a=this.meta.transforms[lo],b=this.meta.transforms[hi];
  this.root.quaternion.fromArray(a.q).slerp(new THREE.Quaternion().fromArray(b.q),u);this.root.scale.setScalar(a.s+(b.s-a.s)*u);this.root.position.fromArray(a.t).lerp(new THREE.Vector3().fromArray(b.t),u);this.pivot.quaternion.copy(this.orbit);
  const box=this.layout?.({frame:f,bounds:this.meta.bounds[f],width:rect.width,height:rect.height,meta:this.meta})||{side:Math.min(rect.width,rect.height),cx:rect.width/2,cy:rect.height/2,imageCX:.5,imageCY:.5};
  const units=2.6/box.side,x0=box.cx+box.side*(.5-(box.imageCX??.5)),y0=box.cy+box.side*(.5-(box.imageCY??.5)),cx=(rect.width/2-x0)*units,cz=(y0-rect.height/2)*units;
  this.camera.left=-rect.width*units/2;this.camera.right=rect.width*units/2;this.camera.top=rect.height*units/2;this.camera.bottom=-rect.height*units/2;this.camera.position.set(cx,-7,cz);this.camera.lookAt(cx,0,cz);this.camera.updateProjectionMatrix();
  this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));const w=Math.round(rect.width),h=Math.round(rect.height);if(this.drawWidth!==w||this.drawHeight!==h){this.renderer.setSize(w,h,false);this.drawWidth=w;this.drawHeight=h;}
  this.renderer.render(this.scene,this.camera);this.current=f;this.canvas.dataset.frame=String(f);this.canvas.dataset.mode=this.aligning?'returning':this.canSpin()?'interactive':'morph';this.canvas.dataset.yaw=this.yaw.toFixed(3);this.canvas.style.cursor=this.interactive?(this.dragging?'grabbing':this.canSpin()?'grab':'default'):'default';this.onFrame(f);
 }
 destroy(){this.destroyed=true;cancelAnimationFrame(this.raf);this.resize.disconnect();this.visibility.disconnect();for(const g of this.cache.values())g.dispose();this.material.dispose();this.renderer.dispose();}
}
