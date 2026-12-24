/* Scroll-driven film: a folder of numbered frames drawn on a canvas.
   KRFilm(canvas, {base:'film/table', n:{l:97,p:97}}) -> {at(0..1), size(), first, ready} */
window.KRFilm=function(cv,o){
  var x=cv.getContext('2d',{alpha:false}),set='',im=[],n=0,W=0,H=0,cur=-1,shown='',started=false,self={on:0,ready:false,share:0},ver=0;
  function url(i){return o.base+'-'+set+'/'+('00'+i).slice(-3)+'.webp'}
  function load(){
    var my=++ver,q=[],seen={},got=0;im=new Array(n);self.ready=false;
    [16,8,4,2,1].forEach(function(s){for(var i=0;i<n;i+=s)if(!seen[i]){seen[i]=1;q.push(i)}if(!seen[n-1]){seen[n-1]=1;q.push(n-1)}});
    var first=q.length>12?Math.ceil(n/8):q.length;
    function next(){if(my!==ver||!q.length)return;
      /* fetch what the visitor is looking at first */
      var c=cur*(n-1),b=0;if(got>first&&cur>=0){var bd=1e9;q.forEach(function(i,k){var d=Math.abs(i-c);if(d<bd){bd=d;b=k}})}
      var i=q.splice(b,1)[0];if(o.n.skip&&o.n.skip(i)){got++;return next()}var m=new Image();m.decoding='async';m.onload=function(){if(my!==ver)return;im[i]=m;got++;self.share=got/n;if(got>=4)self.ready=true;if(cur>=0&&Math.abs(i-cur*(n-1))<17){shown='';draw(1)}next()};m.onerror=function(){got++;next()};m.src=url(i)}
    for(var k=0;k<6;k++)next()}
  function near(i,d){for(var k=0;k<n;k++){var j=i+k*d;if(j<0||j>=n)break;if(im[j])return j}return -1}
  function put(m,a){var s=Math.max(W/m.width,H/m.height),w=m.width*s,h=m.height*s;if(!self.on){self.on=1;cv.style.opacity=1}x.globalAlpha=a;x.drawImage(m,(W-w)/2,(H-h)/2,w,h)}
  var idle;
  function draw(still){var f=cur*(n-1),a=near(Math.floor(f+1e-4),-1),b=near(Math.ceil(f-1e-4),1);if(a<0)a=b;if(b<0)b=a;if(a<0)return;
    var t=a===b?0:(f-a)/(b-a);if(b-a>2)t=t<.5?0:1;/* no double pictures while frames are still arriving */t=still===1?Math.round(t):Math.max(0,Math.min(1,(t-.3)/.4));var key=a+'|'+b+'|'+t.toFixed(2);if(key===shown)return;shown=key;put(im[a],1);if(t>0&&b!==a)put(im[b],t);
    for(var k=1;k<5;k++){[a-k,b+k].forEach(function(j){if(im[j]&&im[j].decode&&!im[j].d){im[j].d=1;im[j].decode().catch(function(){})}})}}
  self.start=function(){if(started)return;started=true;self.size(true)};
  self.size=function(force){var r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75),w=Math.round((r.width||innerWidth)*d),h=Math.round((r.height||innerHeight)*d);if(w!==W||h!==H){W=cv.width=w;H=cv.height=h;x.imageSmoothingQuality='high';shown=''}
    var s=W/H>.95?'l':'p';if(started&&(s!==set)){set=s;n=o.n[s];load()}if(cur>=0)draw()};
  if(cv.id!=='reel')cv.style.opacity=0;
  self.at=function(p){p=Math.max(0,Math.min(1,p));if(!started)self.start();if(p!==cur){cur=p;draw();clearTimeout(idle);idle=setTimeout(function(){draw(1)},160)/* when the scroll stops, rest on one sharp frame */}};
  addEventListener('resize',function(){self.size()});return self};
