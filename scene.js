/* Kadal Raasa: fishing boats at sunrise, the sea below them, the shop front at night, then a film of the dining room.
   Everything is driven by scroll position (state.s, measured in stops; -1 is the surface, 0 the first fish). */
(function(){
'use strict';
var api=window.KRScene={ready:false};
if(!window.THREE||!window.KR_A)return;
var T=THREE,A=window.KR_A,canvas=document.getElementById('world');
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var gl;try{gl=new T.WebGLRenderer({canvas:canvas,antialias:!matchMedia("(pointer: coarse)").matches,powerPreference:'high-performance'})}catch(e){return}
gl.setClearColor(0x04100f,1);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.0;
var cam=new T.PerspectiveCamera(42,1,.05,60),W=1,H=1,wide=true;

/* ---------- textures: all inlined so WebGL may read them ---------- */
var pending=0,done=0;
function tex(uri,o){o=o||{};var t=new T.Texture(),im=new Image();pending++;im.onload=im.onerror=function(){t.needsUpdate=true;done++;api.progress=done/pending;if(o.cb)o.cb(t)};im.src=uri;t.image=im;
  if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(o.srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());if(o.ch)t.channel=o.ch;return t}
function bin(s,C){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)}
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x))},mix=function(a,b,t){return a+(b-a)*t},sm=function(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ================= THE SEA ================= */
var sea=new T.Scene(),uT={value:0},uFade={value:1};
var NOISE='float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}'+
 'float caus(vec2 p,float t){float a=ns(p*1.7+t*.35),b=ns(p*2.3-t*.28+7.);return pow(1.-abs(a-b),9.);}';
/* water behind everything: the school photo, light shafts, depth */
var uDeep={value:0},uAsp={value:1};
var water=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:uT,m:{value:tex(A.school)},deep:uDeep,asp:uAsp},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:'varying vec2 v;uniform float t,deep,asp;uniform sampler2D m;'+NOISE+
 'void main(){vec2 c=v-.5;c.x*=asp/1.333;float z=.62-.05*deep;vec2 q=c*z+.5+vec2(.02*sin(t*.07),.10-deep*.09);q+=.004*vec2(ns(v*9.+t*.4),ns(v*9.-t*.3));'+
 'vec3 s=texture2D(m,clamp(q,.01,.99)).rgb;float l=dot(s,vec3(.3,.5,.2));vec3 k=mix(vec3(.004,.028,.032),vec3(.05,.42,.42),smoothstep(.08,.8,l));k=mix(k,s*vec3(.35,.8,.75),.22);'+
 'float up=smoothstep(-.1,1.1,v.y);vec3 base=mix(vec3(.004,.022,.024),vec3(.02,.24,.24),up*up);k=mix(k,base,clamp(.25+deep*.35,0.,.93));'+
 'float an=(v.x-.35+ (1.-v.y)*.35)*asp;float ray=ns(vec2(an*5.,t*.12))*ns(vec2(an*11.+4.,t*.17));k+=vec3(.16,.40,.36)*ray*pow(up,1.6)*(1.-.65*deep);'+
 'float vg=smoothstep(1.25,.3,length((v-.5)*vec2(1.5,1.3)));k*=mix(.35,1.,vg);k+=(h2(v*800.+t)-.5)*.018;gl_FragColor=vec4(k,1.);}'})) ;
water.frustumCulled=false;water.renderOrder=-10;sea.add(water);

/* real animals: photo cut-outs on a bending, bulging sheet, lit by moving caustics */
function animal(key,w,h,o){
  var g=new T.PlaneGeometry(w,h,o.seg||56,24),m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
   uniforms:{t:uT,m:{value:tex(A[key])},fog:{value:0},al:{value:1},amp:{value:o.amp},k:{value:o.k||3},sp:{value:o.sp||3},bulge:{value:o.bulge||.12},mode:{value:o.mode||0},sz:{value:new T.Vector2(w,h)},tint:{value:new T.Vector3().fromArray(o.tint||[1,1,1])}},
   vertexShader:'varying vec2 v;varying vec3 wp;varying float sh;uniform float t,amp,k,sp,bulge,mode;uniform vec2 sz;void main(){v=uv;vec3 p=position;float x=uv.x,y=uv.y;'+
    'float tail=1.-x;float d;if(mode<.5){d=amp*pow(tail,1.6)*sin(tail*k-t*sp);p.z+=d;sh=cos(tail*k-t*sp)*pow(tail,1.6);}'+
    'else if(mode<1.5){float a=1.-y;float w=pow(a,2.);p.x+=amp*w*sin(a*k-t*sp);p.z+=amp*1.4*w*cos(a*k*.8-t*sp*.8);float pu=1.+.035*sin(t*sp*.9);p.xy*=mix(pu,1.,a);sh=0.;}'+
    'else{float e=abs(x-.5)*2.;p.z+=amp*e*e*sin(t*sp+x*9.);p.y+=amp*.5*e*sin(t*sp*1.3+x*14.);sh=0.;}'+
    'p.z+=bulge*(1.-pow(abs(y-.5)*2.,2.))*(1.-pow(abs(x-.5)*2.,2.));vec4 q=modelMatrix*vec4(p,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
   fragmentShader:'varying vec2 v;varying vec3 wp;varying float sh;uniform float t,fog,al;uniform sampler2D m;uniform vec3 tint;'+NOISE+
    'void main(){vec4 c=texture2D(m,v);if(c.a<.02)discard;vec3 k=c.rgb*tint;float li=.62+.55*smoothstep(.1,.95,v.y);k*=li;k+=c.rgb*vec3(.55,.95,.85)*caus(wp.xy*1.5,t)*.75*smoothstep(.25,.9,v.y);k*=1.+.18*sh;'+
    'k=mix(k,k*vec3(.55,.95,.92),.16+fog*.6);k=mix(k,vec3(.012,.13,.135),fog);gl_FragColor=vec4(k,c.a*al);}'});
  var q=new T.Mesh(g,m);q.userData.m=m;return q}
/* the 3D scanned sea bass (koduva), bent by a swimming wave */
var fv=bin(A.fishg.v,Float32Array),fi=bin(A.fishg.i,Uint16Array),fb=new T.InterleavedBuffer(fv,8),fg=new T.BufferGeometry();
fg.setAttribute('position',new T.InterleavedBufferAttribute(fb,3,0));fg.setAttribute('normal',new T.InterleavedBufferAttribute(fb,3,3));fg.setAttribute('uv',new T.InterleavedBufferAttribute(fb,2,6));fg.setIndex(new T.BufferAttribute(fi,1));
function gt(k,s){var t=tex(A[k],{srgb:s});t.flipY=false;return t}
var fishM=new T.MeshStandardMaterial({map:gt('fishc',1),normalMap:gt('fishn'),roughnessMap:gt('fishr'),metalnessMap:null,metalness:.25,roughness:.55});
fishM.onBeforeCompile=function(s){s.uniforms.t=uT;
  s.vertexShader='uniform float t;varying vec3 vW;attribute float ph;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float tl=clamp((.22-position.z)/.54,0.,1.);transformed.x+=.055*pow(tl,1.7)*sin(tl*4.2-t*5.+ph);vec4 ww=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nww=instanceMatrix*ww;\n#endif\nvW=(modelMatrix*ww).xyz;');
  s.fragmentShader='uniform float t;varying vec3 vW;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=.8+1.5*caus(vW.xy*2.2+vW.z,t);float fd=smoothstep(2.6,12.,length(vW-cameraPosition));outgoingLight=mix(outgoingLight,vec3(.004,.05,.052),fd);\n#include <opaque_fragment>')};
fg.setAttribute('ph',new T.BufferAttribute(new Float32Array(fv.length/8),1));
var bass=new T.Mesh(fg,fishM);bass.scale.setScalar(3.1);var bassG=new T.Group();bass.position.set(0,-.44,0);bassG.add(bass);sea.add(bassG);
var N=26,ig=fg.clone();ig.setAttribute('ph',new T.InstancedBufferAttribute(new Float32Array(N).map(function(){return Math.random()*6.28}),1));
var shoal=new T.InstancedMesh(ig,fishM,N);shoal.frustumCulled=false;sea.add(shoal);
var sd=[];for(var i=0;i<N;i++)sd.push({a:Math.random()*6.28,r:3.4+Math.random()*3.6,y:(Math.random()-.5)*3.6,s:.9+Math.random()*.9,v:.09+Math.random()*.05});
sea.add(new T.HemisphereLight(0xbff5ee,0x06201f,2.3));var sun=new T.DirectionalLight(0xe6fff6,3.6);sun.position.set(-1.5,5,3);sea.add(sun);
var animals=[
 {at:1,m:animal('a_seer',3.5,.92,{amp:.24,k:3.4,sp:4.6,bulge:.2}),dir:1},
 {at:2,m:animal('a_prawn',2.7,1.045,{amp:.09,k:3,sp:3.2,bulge:.22,tint:[1.08,1.02,.95]}),dir:1},
 {at:3,m:animal('a_crab',2.7,1.485,{amp:.07,k:3,sp:2.6,mode:2,bulge:.24,tint:[1.12,1.12,1.12]}),dir:1},
 {at:4,m:animal('a_squid',2.15,2.343,{amp:.20,k:3.6,sp:2.2,mode:1,bulge:.24,seg:30,tint:[1.35,1.3,1.25]}),dir:1}];
animals.forEach(function(a){sea.add(a.m)});
var trev=[];for(i=0;i<5;i++){var q=animal('a_trevally',1.5,.755,{amp:.12,k:3.2,sp:5+i*.4,bulge:.1});q.userData.o={x:i*1.7-3.6,y:Math.sin(i*2.1)*.9,z:-4.4-i*.8};trev.push(q);sea.add(q)}
/* bubbles and drifting specks */
var pn=420,pp=new Float32Array(pn*3),ps=new Float32Array(pn);for(i=0;i<pn;i++){pp[i*3]=(Math.random()-.5)*12;pp[i*3+1]=(Math.random()-.5)*8;pp[i*3+2]=-Math.random()*10+2.4;ps[i]=Math.random()}
var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('s',new T.BufferAttribute(ps,1));var uRush={value:0},uPx={value:1};
var specks=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:uT,rush:uRush,px:uPx},
 vertexShader:'attribute float s;uniform float t,rush,px;varying float a,b;void main(){vec3 p=position;b=step(.8,s);p.y=mod(p.y+t*(b>.5?.55+s*.4:.05)+rush*(2.+s*5.)+4.,8.)-4.;p.x+=.15*sin(t*.6+s*40.);p.z=mod(p.z+rush*1.5+7.6,10.)-7.6;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(b>.5?26.*s:8.*s+2.)/max(.6,-q.z);a=smoothstep(9.,2.,-q.z)*smoothstep(.3,1.2,-q.z);}',
 fragmentShader:'varying float a,b;void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.;if(d>1.)discard;float o=b>.5?(smoothstep(1.,.85,d)*smoothstep(.55,.95,d)*.7+.5*smoothstep(.35,.0,length(c-vec2(-.15,-.18))*2.)):.32*(1.-d);gl_FragColor=vec4(vec3(.72,1.,.95)*o*a,1.);}'}));
specks.frustumCulled=false;sea.add(specks);

/* ================= THE SURFACE: a real sunrise photo with moving water ================= */
var surf=new T.Scene(),uLine={value:-.2},uZoom={value:0},uHz={value:new T.Vector2(1,1)},uOff={value:0};
var surfM=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:uT,m:{value:tex(A.ocean)},line:uLine,zoom:uZoom,k:uHz,off:uOff,asp:uAsp,mxy:{value:new T.Vector2()}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'varying vec2 v;uniform float t,line,zoom,off,asp;uniform vec2 k,mxy;uniform sampler2D m;'+NOISE+
 'void main(){float wx=v.x*asp;float ln=line+.018*sin(wx*3.1+t*1.3)+.011*sin(wx*7.3-t*1.9)+.006*sin(wx*17.+t*2.6);float up=v.y-ln;if(up<-.004)discard;'+
 /* the photo, held on the boats while the camera moves in */
 'vec2 c=vec2(.475+off,.50);vec2 q=c+(v-vec2(.5,.5))*k*(1.-zoom*.34)+mxy*.006;q.y+=zoom*.01;'+
 'float hz=.655-(q.x-.5)*.026*-1.;float d=clamp((hz-q.y)/.62,0.,1.);float sea=smoothstep(.0,.012,hz-q.y);'+
 'float bt=1.-smoothstep(.55,1.,length((q-vec2(.475,.535))/vec2(.165,.062)));'+
 'float sw=sin(q.x*9.+t*.75+d*7.)*.0032*(.35+d*2.2)+sin(q.x*4.-t*.5+d*13.)*.0024*(.3+d*2.);'+
 'vec2 r=vec2(ns(vec2(q.x*46./(.25+d*2.),q.y*190./(.35+d*1.6)-t*.9)),ns(vec2(q.x*38./(.25+d*2.)+9.,q.y*170./(.35+d*1.6)+t*.8)))-.5;'+
 'vec2 g=vec2(0.,sw)+r*vec2(.0035,.006)*(.25+d*2.4)*(1.-bt);vec2 w=q+g*sea;'+
 /* clouds drift very slowly */
 'w.x+=(1.-sea)*.006*sin(t*.05+q.y*3.);vec3 a=texture2D(m,clamp(w,.002,.998)).rgb;'+
 'float br=dot(a,vec3(.33));a+=sea*(1.-bt)*smoothstep(.36,.78,br)*vec3(1.,.72,.58)*(ns(vec2(q.x*150./(.4+d),q.y*420./(.5+d)-t*2.4))-.42)*.2;'+
 'a*=mix(1.,.90,smoothstep(.25,.0,v.y));'+
 /* wet lens edge as the camera goes under */
 'float e=smoothstep(.05,.0,up);a=mix(a,a*vec3(.45,.8,.82)+vec3(.02,.09,.10),e*.85);a+=vec3(.55,.72,.72)*smoothstep(.0045,.0,abs(up-.001))*.28;float al=smoothstep(-.004,.001,up);gl_FragColor=vec4(a,al);}'}));
surfM.frustumCulled=false;surf.add(surfM);

/* ================= THE SHOP FRONT (owner's photo). Behind the door is the first frame of the dining room film ================= */
var shop=new T.Scene();shop.background=new T.Color(0x050404);
var IN={eye:new T.Vector3(0,1.56,-.3),to:new T.Vector3(0,1.3,-5)};
var roomT={},roomG=new T.PlaneGeometry(5,5),roomM=new T.Mesh(roomG,new T.MeshBasicMaterial({toneMapped:false}));
/* the picture sits in the middle; its edges stretch outwards so floor and ceiling fill the doorway */
(function(u){for(var i=0;i<u.count;i++)u.setXY(i,u.getX(i)*5-2,u.getY(i)*5-2)})(roomG.attributes.uv);
(function(){var f=new T.Vector3().subVectors(IN.to,IN.eye).normalize();roomM.position.copy(IN.eye).addScaledVector(f,5);roomM.lookAt(IN.eye)})();shop.add(roomM);
function roomFit(){var k=wide?'l':'p';if(!roomT[k])roomT[k]=tex(A['room_'+k],{srgb:1,cb:function(){roomM.material.needsUpdate=true}});roomM.material.map=roomT[k];var h=10*Math.tan((wide?42:54)*Math.PI/360),a=wide?1200/675:540/972;roomM.scale.set(h*a,h,1);roomM.material.needsUpdate=true}
/* photo front: door hole cut out, separate door leaf that swings open */
var PX=.00449,pw=1536*PX,ph=1898*PX,doorX0=669,doorX1=881,doorY0=806,doorY1=1296;
var storeT=tex(A.store),uDoor={value:0};
var frontFS='varying vec2 v;uniform float t,al;uniform sampler2D m;uniform vec4 hole;'+NOISE+
 'void main(){vec2 p=vec2(v.x*1536.,(1.-v.y)*1898.);if(p.x>hole.x&&p.x<hole.z&&p.y>hole.y&&p.y<hole.w)discard;vec3 c=texture2D(m,v).rgb;'+
 'float led=step(p.y,436.)*step(270.,p.y)*smoothstep(.45,.75,c.r)*smoothstep(.35,.7,c.g);float f=.55+.9*step(.35,fract(h2(floor(p/9.))+t*.45));c*=mix(1.,f,led);'+
 'float sg=step(430.,p.y)*step(p.y,672.)*step(100.,p.x)*step(p.x,1475.)*smoothstep(.35,.8,max(c.r,max(c.g,c.b)));c*=1.+sg*(.16+.10*sin(t*1.7));'+
 'float e=smoothstep(0.,.13,v.x)*smoothstep(1.,.87,v.x)*smoothstep(1.,.93,v.y)*smoothstep(0.,.10,v.y);gl_FragColor=vec4(c*e*al,1.);}';
var frontV='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var frontU={m:{value:storeT},t:uT,al:{value:1},hole:{value:new T.Vector4(doorX0,doorY0,doorX1,doorY1)}};
var front=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.ShaderMaterial({uniforms:frontU,vertexShader:frontV,fragmentShader:frontFS}));
var fx=(768-(doorX0+doorX1)/2)*PX,fy=(doorY1-949)*PX;front.position.set(fx,fy,.12);shop.add(front);
var night=new T.Mesh(new T.PlaneGeometry(40,24),new T.MeshBasicMaterial({color:0x050404}));night.position.set(0,2,.1);
/* the night plane needs the same hole */
night.material.onBeforeCompile=function(s){s.vertexShader='varying vec2 q;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nq=(modelMatrix*vec4(position,1.)).xy;');s.fragmentShader='varying vec2 q;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(abs(q.x)<'+((doorX1-doorX0)/2*PX).toFixed(3)+'&&q.y<'+((doorY1-doorY0)*PX).toFixed(3)+'&&q.y>-.01)discard;')};shop.add(night);
var dw=(doorX1-doorX0)*PX,dh=(doorY1-doorY0)*PX,dg=new T.PlaneGeometry(dw,dh),du=dg.attributes.uv;for(i=0;i<4;i++)du.setXY(i,mix(doorX0,doorX1,du.getX(i))/1536,1-mix(doorY1,doorY0,du.getY(i))/1898);dg.translate(dw/2,dh/2,0);
var door=new T.Mesh(dg,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{m:{value:storeT},o:uDoor},vertexShader:frontV,fragmentShader:'varying vec2 v;uniform sampler2D m;uniform float o;void main(){vec3 c=texture2D(m,v).rgb;vec2 p=vec2(v.x*1536.,(1.-v.y)*1898.);float fr=1.-step(684.,p.x)*step(p.x,868.)*step(822.,p.y)*step(p.y,1270.);gl_FragColor=vec4(c,mix(1.,mix(.30,1.,fr),o));}'}));
door.position.set(-dw/2,0,.11);shop.add(door);

/* ---------- camera path in the shop: s = 5 is the street ---------- */
var key=[[5,[0,1.95,7.3],[0,2.2,0],0],[5.55,[0,1.72,3.0],[0,1.62,-2],0],[6,[0,1.56,-.3],[0,1.3,-5],0]];
var eye=new T.Vector3(),tgt=new T.Vector3(),st={s:-1,target:-1,mx:0,my:0,side:0};
function path(s){var i=0;while(i<key.length-2&&s>key[i+1][0])i++;var a=key[i],b=key[i+1],t=clamp((s-a[0])/(b[0]-a[0]),0,1),p=key[Math.max(0,i-1)],n=key[Math.min(key.length-1,i+2)];
  function cr(j,k){var P=p[j][k],Q=a[j][k],U=b[j][k],V=n[j][k],t2=t*t,t3=t2*t,m0=(U-P)/2,m1=(V-Q)/2;return(2*t3-3*t2+1)*Q+(t3-2*t2+t)*m0+(-2*t3+3*t2)*U+(t3-t2)*m1}
  eye.set(cr(1,0),cr(1,1),cr(1,2));tgt.set(cr(2,0),cr(2,1),cr(2,2));st.side=mix(a[3],b[3],sm(0,1,t))}
/* linger at each stop */
function dwell(s){var i=Math.floor(s),f=s-i;return i+mix(f,f*f*(3-2*f),.55)}

function place(p,v){/* one animal: p<0 still in the deep, 0 centre stage, >0 swimming past the lens */
  var o=v.m,c=p<0?-p:p,u=o.material.uniforms,X=wide?1.05:0,Y=wide?-.02:.78,sc=wide?1:.60*clamp(W/H/.46,.8,1.35);o.visible=c<.98;if(!o.visible)return;
  var e=p<0?sm(0,1,c):c*c;
  if(p<0)o.position.set(X-3.4*e*v.dir,Y+.5*e,-e*8);else o.position.set(X+3.8*e*v.dir*(wide?1:.8),Y+.25*e,e*2.1);
  var by=Math.sin(uT.value*.8+v.at)*.05;o.position.y+=by;o.scale.setScalar(sc);
  o.rotation.set(st.my*.10,(p<0?-.5*e:.75*e)*v.dir+st.mx*.32+Math.sin(uT.value*.5+v.at)*.10,Math.sin(uT.value*.6+v.at)*.03);
  u.fog.value=p<0?clamp(e*1.15,0,1):0;u.al.value=p<0?1-sm(.8,.98,c):1-sm(.45,.9,c)}
var dummy=new T.Object3D(),camDir=new T.Vector3();
var FROM=5.93;/* the film takes over here */
function draw(){
  var s=st.s<0?st.s:dwell(st.s),t=uT.value;api.s=s;
  if(s>=FROM&&film){film.at((KRGlide(Math.max(6,st.s))-6)/6);reel.style.opacity=sm(FROM,6.02,s).toFixed(3);reel.style.visibility='visible'}else if(reel&&reel.style.visibility!=='hidden')reel.style.visibility='hidden';
  if(s>6.05){api.dark=0;veil.style.opacity=0;return}
  if(s<4.62){
    uDeep.value=clamp(Math.max(0,s)*.42,0,1.6)*(1-sm(4.05,4.6,s))-sm(4.1,4.6,s)*.6;uRush.value=sm(4.05,4.62,s)*3.2+Math.max(0,s)*.16;
    cam.clearViewOffset();cam.fov=42;cam.updateProjectionMatrix();cam.position.set(st.mx*.16,st.my*.08+sm(4.1,4.62,s)*2.0,4.6);cam.lookAt(st.mx*.05,sm(4.1,4.62,s)*3.4,0);
    var b=s,e=b<0?0:b*b,pre=clamp(-b,0,1);bassG.visible=b<.99&&b>-.75;if(bassG.visible){var bx=wide?1.0:0,by=wide?.05:.62;bassG.position.set(bx+4.2*e*(wide?1:.8)-2.6*pre,by+Math.sin(t*.7)*.06+.3*e-.9*pre,1.6*e-5*pre);bassG.rotation.set(st.my*.12,1.12+st.mx*.35+Math.sin(t*.4)*.10+.4*e,Math.sin(t*.6)*.04);bassG.scale.setScalar(wide?1:.60*clamp(W/H/.46,.8,1.35))}
    for(var i=0;i<N;i++){var d=sd[i],a=d.a+t*d.v;dummy.position.set(Math.cos(a)*d.r*1.35,d.y+Math.sin(t*.3+i)*.2+.4,-5.2+Math.sin(a)*d.r*.75-s*.5);dummy.rotation.set(0,-a+(Math.sin(a)>-2?0:0),0);dummy.rotation.y=Math.atan2(-Math.sin(a)*1.35,Math.cos(a)*.75);dummy.scale.setScalar(d.s);dummy.updateMatrix();shoal.setMatrixAt(i,dummy.matrix)}shoal.instanceMatrix.needsUpdate=true;
    animals.forEach(function(v){place(s-v.at,v)});
    trev.forEach(function(q,i){var o=q.userData.o,k=((o.x+t*.42+s*2.2+9)%15)-7.5;q.position.set(k,o.y+Math.sin(t*.5+i)*.12+.5,o.z);q.material.uniforms.fog.value=.40+.09*i;q.rotation.y=.12*Math.sin(t*.4+i)});
    if(s<-.02){var k=clamp(s+1,0,1);uZoom.value=sm(0,.8,k);uLine.value=mix(-.09,1.12,Math.pow(sm(.30,.96,k),1.25));surfM.material.uniforms.mxy.value.set(st.mx,-st.my);cam.position.y+=mix(1.2,0,sm(.3,1,k));cam.updateMatrixWorld()}
    gl.autoClear=true;gl.render(sea,cam);if(s<-.02){gl.autoClear=false;gl.render(surf,cam);gl.autoClear=true}api.dark=sm(4.3,4.6,s)}
  else{
    path(Math.max(5,s));uDoor.value=sm(5.45,5.8,s);door.rotation.y=-1.75*sm(5.45,5.85,s);frontU.al.value=1;
    var k=s>6.2?1:.5;cam.position.set(eye.x+st.mx*.07*k,eye.y-st.my*.04*k,eye.z);
    cam.fov=wide?42:mix(58,54,sm(5.5,6,s));cam.clearViewOffset();
    if(wide){cam.setViewOffset(W,H,st.side*W*.17,0,W,H)}else cam.setViewOffset(W,H,0,H*.06*(1-sm(5.6,6,s)),W,H);
    cam.updateProjectionMatrix();cam.lookAt(tgt);cam.updateMatrixWorld();
    gl.render(shop,cam);api.dark=1-sm(4.7,5.02,s)}
  veil.style.opacity=api.dark.toFixed(3)}
var veil=document.getElementById('veil'),reel=document.getElementById('reel'),film=window.KRFilm?KRFilm(reel,{base:'film/inside',n:window.KR_N.inside}):null;api.film=film;

/* ---------- size, scroll, loop ---------- */
var stops=[].slice.call(document.querySelectorAll('#journey .stop')),mid=[],endY=0,q=1;
/* phones: draw fewer pixels, the picture is soft water anyway */
var touch=matchMedia('(pointer: coarse)').matches,vw=0;
function ratio(){return Math.min(devicePixelRatio||1,touch||W<700?1.15:1.5)*q}
function size(){vw=innerWidth;W=innerWidth;H=canvas.clientHeight||innerHeight;wide=W/H>.95;var pr=ratio();gl.setPixelRatio(pr);gl.setSize(W,H,false);cam.aspect=W/H;uAsp.value=W/H;var pa=1538/959,sa=W/H;uHz.value.set(sa>pa?1:sa/pa,sa>pa?pa/sa:1);if(sa>pa)uHz.value.multiplyScalar(.95);else uHz.value.multiplyScalar(.92);roomFit();uPx.value=pr*H/90*.9;
  mid=stops.map(function(e){return e.offsetTop+(e.offsetHeight-H)/2+(document.getElementById('journey').offsetTop||0)});mid[0]=0;endY=document.getElementById('journey').offsetHeight+20;read()}
function read(){var y=scrollY,i=0;while(i<mid.length-2&&y>mid[i+1])i++;st.target=clamp(i+(y-mid[i])/Math.max(1,mid[i+1]-mid[i]),0,mid.length-1)-1;if(film&&st.target>2.2)film.start()}
/* the address bar of a phone changes the height while scrolling: nothing needs to be rebuilt for that */
addEventListener('resize',function(){if(touch&&innerWidth===vw)return;size()});addEventListener('scroll',read,{passive:true});addEventListener('load',size);
addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;st.tx=(e.clientX/W-.5)*2;st.ty=(e.clientY/H-.5)*2},{passive:true});st.tx=st.ty=0;
var dead=false;api.stop=function(){dead=true;return st.s};
var last=0,off=false,slow=0,skipd=0;
function loop(n){requestAnimationFrame(loop);if(window.KR_FROZEN||dead)return;var dt=Math.min(.05,(n-last)/1000||.016);last=n;off=scrollY>endY;if(off||document.hidden)return;
  /* water that nobody is scrolling through can move at half the frame rate on a phone */
  if(touch&&Math.abs(st.target-st.s)<.002&&st.s<6&&(skipd^=1))return;if(skipd){skipd=0;dt=Math.min(.05,dt*2)}else if(dt>.034)slow++;else slow=Math.max(0,slow-1);
  if(slow>14&&st.s<6){slow=0;if(q>.8){q-=.25;gl.setPixelRatio(ratio());gl.setSize(W,H,false)}else return KRJourney.start()}/* still too slow: play the frames instead */
  uT.value+=calm?0:dt;var k=calm?1:1-Math.exp(-dt*11);st.s+=(st.target-st.s)*k;st.mx+=((calm?0:st.tx)-st.mx)*.05;st.my+=((calm?0:st.ty)-st.my)*.05;draw();}
api.jump=function(s,t){st.s=st.target=s;if(t!=null)uT.value=t;draw()};api.state=st;api.info=function(){return{calls:gl.info.render.calls,tris:gl.info.render.triangles,wide:wide,s:st.s}};api.cam=cam;api.gl=gl;
size();api.ready=true;
/* send every picture and shader to the graphics chip while the loading screen is up, not during the scroll */
function warm(){[sea,surf,shop].forEach(function(sc){sc.traverse(function(o){var v=o.visible;if(!v){o.visible=true;(warm.l=warm.l||[]).push(o)}var m=o.material;if(!m)return;Object.keys(m).forEach(function(k){if(m[k]&&m[k].isTexture)gl.initTexture(m[k])});if(m.uniforms)Object.keys(m.uniforms).forEach(function(k){var x=m.uniforms[k].value;if(x&&x.isTexture&&x.image)gl.initTexture(x)})});gl.compile(sc,cam);gl.autoClear=true;gl.render(sc,cam)});(warm.l||[]).forEach(function(o){o.visible=false})}
(function wait(){if(done>=pending){warm();document.documentElement.classList.add('loaded');api.loaded=true;size();requestAnimationFrame(loop)}else setTimeout(wait,80)})();
})();
