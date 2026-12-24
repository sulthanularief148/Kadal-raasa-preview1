/* Scroll-driven film: a folder of numbered frames drawn on a canvas.
   KRFilm(canvas, {base:'film/table', n:{l:97,p:97}}) -> {at(0..1), size(), start()}

   Built to stay smooth on phones:
   - frames are downloaded small and unpacked away from the main thread (createImageBitmap)
   - only the frames around the current position, plus every 8th one, stay unpacked
   - the canvas is never larger than the frame itself; the browser stretches it for free
   - a phone's address bar sliding in and out does not resize anything */
(function(){
/* The frames ease in and out of every stop. Scrolling through those slow ends one by one feels stuck,
   so KRGlide(u) skips quickly through them: something always moves while the visitor scrolls. */
var INV=[];(function(){for(var i=0;i<=200;i++){var y=i/200,a=0,b=1;for(var k=0;k<24;k++){var m=(a+b)/2;if(m*m*m*(m*(6*m-15)+10)<y)a=m;else b=m}INV.push((a+b)/2)}INV[0]=0;INV[200]=1})();
window.KRGlide=function(u){var i=Math.floor(u),f=u-i,g=.45*f+.55*f*f*(3-2*f),x=g*200,j=Math.min(199,Math.floor(x));return i+INV[j]+(INV[j+1]-INV[j])*(x-j)};

window.KRFilm=function(cv,o){
  var x=cv.getContext('2d',{alpha:false,desynchronized:false}),set='',n=0,W=0,H=0,cur=-1,shown='',started=false,ver=0,idle,vw=0;
  var blobs=[],bmp=[],busy=[],jobs=0,coarse=matchMedia('(pointer: coarse)').matches,KEEP=coarse?9:12,self={ready:false};
  function url(i){return o.base+'-'+set+'/'+('00'+i).slice(-3)+'.webp'}
  function skip(i){return o.n.skip&&o.n.skip(i)}
  function want(i){return i%8===0||i===n-1||Math.abs(i-cur*(n-1))<=KEEP}
  function drop(b){if(b&&b.close)b.close()}

  /* download order: every 16th frame, then 8th, 4th ... and what the visitor is near first */
  function load(){
    var my=++ver,q=[],seen={},got=0;bmp.forEach(drop);blobs=new Array(n);bmp=new Array(n);busy=new Array(n);self.ready=false;
    [16,8,4,2,1].forEach(function(s){for(var i=0;i<n;i+=s)if(!seen[i]){seen[i]=1;if(!skip(i))q.push(i)}if(!seen[n-1]){seen[n-1]=1;q.push(n-1)}});
    function next(){if(my!==ver||!q.length)return;var b=0;
      if(got>14&&cur>=0){var c=cur*(n-1),bd=1e9;for(var k=0;k<q.length;k++){var d=Math.abs(q[k]-c);if(d<bd){bd=d;b=k}}}
      var i=q.splice(b,1)[0];
      function ok(v){if(my!==ver)return;blobs[i]=v;got++;pump();next()}
      function img(){var m=new Image();m.onload=function(){ok(m)};m.onerror=function(){got++;next()};m.src=url(i)}
      /* opened straight from disk, fetch is not allowed: use plain images */
      if(location.protocol==='file:'||!window.createImageBitmap)img();
      else fetch(url(i)).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(ok,function(){got++;next()})}
    for(var k=0;k<6;k++)next()}

  /* unpack the closest missing frames, two at a time, and let go of the far ones */
  function pump(){
    if(!n)return;var c=Math.max(0,cur)*(n-1),my=ver;
    for(var i=0;i<n;i++)if(bmp[i]&&!want(i)&&Math.abs(i-c)>KEEP+4){drop(bmp[i]);bmp[i]=null}
    while(jobs<2){var b=-1,bd=1e9;for(i=0;i<n;i++)if(blobs[i]&&!bmp[i]&&!busy[i]&&want(i)){var d=Math.abs(i-c);if(d<bd){bd=d;b=i}}if(b<0)return;
      (function(i){busy[i]=1;jobs++;var s=blobs[i],p=window.createImageBitmap?createImageBitmap(s):(s.decode?s.decode().then(function(){return s}):Promise.resolve(s));
        p.then(function(m){jobs--;if(my!==ver){drop(m);return pump()}busy[i]=0;bmp[i]=m;self.ready=true;if(cur>=0&&Math.abs(i-cur*(n-1))<9)draw();pump()},function(){jobs--;if(my===ver)blobs[i]=null;pump()})})(b)}}

  function near(i,d){for(;i>=0&&i<n;i+=d)if(bmp[i])return i;return -1}
  function put(m,a){if(!put.w)fit(m);var s=Math.max(cv.width/m.width,cv.height/m.height),w=m.width*s,h=m.height*s;x.globalAlpha=a;x.drawImage(m,(cv.width-w)/2,(cv.height-h)/2,w,h)}
  /* canvas pixels: the part of the frame that is visible, at the frame's own size */
  function fit(m){put.w=1;var s=Math.max(W/m.width,H/m.height),w=Math.round(W/s),h=Math.round(H/s);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;x.imageSmoothingQuality='low'}}
  function draw(still){if(!n||!W)return;var f=cur*(n-1),a=near(Math.floor(f+1e-4),-1),b=near(Math.ceil(f-1e-4),1);if(a<0)a=b;if(b<0)b=a;if(a<0)return;
    var t=a===b?0:(f-a)/(b-a);t=(b-a>2||still===1)?Math.round(t):Math.max(0,Math.min(1,(t-.25)/.5));
    var key=a+'|'+b+'|'+t.toFixed(2);if(key===shown)return;shown=key;
    if(t<1)put(bmp[a],1);if(t>0&&b!==a)put(bmp[b],t);
    if(!self.on){self.on=1;if(cv.id!=='reel')cv.style.opacity=1}}
  if(cv.id!=='reel')cv.style.opacity=0;

  self.start=function(){if(started)return;started=true;self.size()};
  self.size=function(){var r=cv.getBoundingClientRect(),w=r.width||innerWidth,h=r.height||innerHeight;
    if(w!==W||h!==H){W=w;H=h;put.w=0;shown=''}
    var s=W/H>.95?'l':'p';if(started&&s!==set){set=s;n=o.n[s];load()}if(cur>=0)draw()};
  self.at=function(p){p=Math.max(0,Math.min(1,p));if(!started)self.start();if(p===cur)return;cur=p;draw();pump();
    clearTimeout(idle);idle=setTimeout(function(){draw(1)},140)/* when the scroll stops, rest on one sharp frame */};
  vw=innerWidth;addEventListener('resize',function(){if(coarse&&innerWidth===vw)return;vw=innerWidth;self.size()});
  return self};
})();
