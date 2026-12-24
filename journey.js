/* The same journey as scene.js, played from ready-made frames instead of live 3D.
   Phones and tablets always use this: it scrolls evenly and skips a 2 MB download.
   A laptop switches to it when its graphics are too slow for the live sea, or when WebGL is off. */
window.KRJourney=(function(){
'use strict';
var D=document,on=false,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(pointer: coarse)').matches;
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x))},sm=function(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function start(){
  if(on)return;on=true;
  var deep=D.getElementById('deep'),reel=D.getElementById('reel'),veil=D.getElementById('veil'),world=D.getElementById('world'),box=D.getElementById('journey');
  var stops=[].slice.call(box.querySelectorAll('.stop')),mid=[],end=0,vw=0,s=-1,to=-1,last=0,time=0,vis='',dark='';
  var sea=KRFilm(deep,{base:'film/sea',n:KR_N.sea}),inside=window.KRScene&&KRScene.film||KRFilm(reel,{base:'film/inside',n:KR_N.inside});
  if(window.KRScene&&KRScene.stop)s=KRScene.stop();
  function measure(){vw=innerWidth;var H=innerHeight,top=box.offsetTop;mid=stops.map(function(e){return top+e.offsetTop+(e.offsetHeight-H)/2});mid[0]=0;end=top+box.offsetHeight+20;read()}
  function read(){var y=scrollY,i=0;while(i<mid.length-2&&y>mid[i+1])i++;to=clamp(i+(y-mid[i])/Math.max(1,mid[i+1]-mid[i]),0,mid.length-1)-1;if(to>1.5)inside.start()}
  function set(el,k,v){if(el.style[k]!==v)el.style[k]=v}
  function draw(){
    var film=s>=5.93,p=(s+1)/7;
    /* the sea keeps breathing while nobody scrolls */
    if(!calm&&s<-.97)p=Math.max(p,(.5-.5*Math.cos(time*.55))*4/98);
    if(s<6.05)sea.at(p);if(film)inside.at((KRGlide(Math.max(6,s))-6)/6);
    set(deep,'visibility',s<6.05?'visible':'hidden');set(reel,'visibility',film?'visible':'hidden');if(film)set(reel,'opacity',sm(5.93,6.02,s).toFixed(2));
    set(veil,'opacity',(s<4.62?sm(4.3,4.6,s):1-sm(4.7,5.02,s)).toFixed(2))}
  function loop(n){requestAnimationFrame(loop);var dt=Math.min(.05,(n-last)/1000||.016);last=n;if(scrollY>end||D.hidden)return;time+=dt;var d=to-s;
    if(Math.abs(d)<.0005){if(s>-.97||calm){if(s!==to){s=to;draw()}return}s=to}else s+=d*(calm?1:1-Math.exp(-dt*12));draw()}
  set(world,'display','none');measure();sea.start();draw();
  addEventListener('scroll',read,{passive:true});addEventListener('load',measure);
  addEventListener('resize',function(){if(touch&&innerWidth===vw)return;measure()});
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(measure);
  requestAnimationFrame(loop);
  (function wait(){if(sea.ready)D.documentElement.classList.add('loaded');else setTimeout(wait,60)})()}
if(touch)start();
return{start:start,on:function(){return on}}})();
