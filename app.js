(function(){
'use strict';
var D=document,$=function(s,r){return(r||D).querySelector(s)},$$=function(s,r){return[].slice.call((r||D).querySelectorAll(s))},root=D.documentElement;
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=function(x,a,b){return Math.max(a,Math.min(b,x))};

/* ---------- menu, copied from the restaurant's printed card (names cleaned up) ---------- */
var MENU=[
 ['Seafood','கடல் உணவு','prawnthokku',0,[['Prawn Masala',200],['Prawn Pepper',220],['Squid Masala',170],['Squid Pepper',190],['Crab Masala',250],['Vanjaram Fry',200],['Fish 65',180],['Nethili Fry',150]]],
 ['Meals and biryani','சாப்பாடு, பிரியாணி','biryani',0,[['Non-Veg Meals',130],['Fish Meals',230],['Chicken Meals',200],['Mutton Meals',250],['Mappillai Virunthu',600],['Chicken Biriyani, seeraga samba',200],['Plain Biriyani, seeraga samba',150]]],
 ['Chicken and mutton','சிக்கன், மட்டன்','thali',0,[['Mutton Masala',250],['Mutton Pepper',260],['Chicken Masala',180],['Chicken Pepper',190],['Chicken 65, boneless',200],['Mutton Kola Urundai',200],['Chicken Kola Urundai',200],['Double Omelette',50]]],
 ['Dosa and idly','தோசை, இட்லி','karidosa',0,[['Idly',15],['Plain Dosa',60],['Egg Dosa','80 / 100'],['Onion Dosa',80],['Ghee Dosa',90],['Uttappam',50],['Egg Uttappam',80],['Onion Uttappam',80],['Chicken Kari Dosa',190],['Chilli Chicken Dosa',160],['Madurai Mutton Kari Dosa',240],['Squid Dosa',150],['Prawn Dosa',180],['Plain Roast',90],['Ghee Roast',110]]],
 ['Parotta','பரோட்டா','bunparotta',0,[['Parotta',20],['Bun Parotta',30],['Nool Parotta',30],['Nei Parotta',30],['Ezhai Parotta',200],['Dum Parotta',200],['Egg Kothu Parotta',160],['Chicken Kothu Parotta',210],['Prawn Kothu Parotta',240],['Mutton Kothu Parotta',250],['Chapathi',60],['Egg Lappa',150],['Chicken Lappa',200]]],
 ['Rice and noodles','ரைஸ், நூடுல்ஸ்','thali',0,[['Egg Rice or Noodles',160],['Chicken Rice or Noodles',175],['Chicken Schezwan Rice',185],['Chicken Schezwan Noodles',185],['Prawn Rice or Noodles',210],['Chilli Chicken Rice',160],['Chilli Chicken Noodles',160],['Chilli Schezwan Chicken',170],['Mixed Rice or Noodles',230],['Veg Rice or Noodles',160],['Veg Schezwan',170],['Garlic Rice or Noodles',170]]],
 ['Chinese','சைனீஸ்','squidfry',0,[['Chilli Egg',160],['Chilli Chicken',190],['Chicken Manchurian',190],['Chicken Schezwan',195],['Garlic Chicken',195],['Ginger Chicken',195],['Pepper Chicken',200]]],
 ['Drinks','பானங்கள்','crabsoup',0,[['Karumbu Juice: lemon, mint or ginger',50],['Elaneer Payasam',80]]]];
/* rows that have their own photo */
var SHOT={'Crab Masala':['crabmasala',0],'Squid Pepper':['squidfry',0],'Squid Masala':['squidthokku',0],'Vanjaram Fry':['vanjaram',0],'Prawn Masala':['prawnthokku',0],'Fish Meals':['leaf',0],'Chicken Kari Dosa':['karidosa',0],'Bun Parotta':['bunparotta',0]};
MENU[5][2]=MENU[6][2]=MENU[7][2]='tray';
var ta=false,cur=0,tabs=$('.tabs'),list=$('#list'),shot=$('#shot'),cap=$('.board figcaption');
function photo(k,cut,name){if(shot.dataset.k!==k){shot.dataset.k=k;var n=shot.cloneNode();n.src='img/'+k+'.webp';n.className=cut?'cut':'';n.alt='';shot.replaceWith(n);shot=n}cap.textContent=name}
function open(i,focus){cur=i;var m=MENU[i];$$('button',tabs).forEach(function(b,j){b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1;if(j===i&&focus){b.focus();tabs.scrollTo({left:b.offsetLeft-40,behavior:calm?'auto':'smooth'})}});
 list.innerHTML='';m[4].forEach(function(r,n){var d=D.createElement('div');d.className='it';d.style.setProperty('--i',n);d.innerHTML='<strong></strong><span class="p"></span><button type="button"></button>';$('strong',d).textContent=r[0];$('.p',d).textContent='₹'+r[1];var b=$('button',d);function lab(){var q=bag[r[0]]?bag[r[0]].q:0;b.textContent=q?q+(ta?' சேர்த்தது':' added'):(ta?'சேர்':'Add');b.className=q?'on':'';b.setAttribute('aria-label','Add '+r[0])}lab();b.onclick=function(){add(r[0],r[1]);lab()};
  var see=function(){var s=SHOT[r[0]];s?photo(s[0],s[1],r[0]):photo(m[2],m[3],ta?m[1]:m[0])};d.onpointerenter=see;b.onfocus=see;list.appendChild(d)});photo(m[2],m[3],ta?m[1]:m[0])}
MENU.forEach(function(m,i){var b=D.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=m[0];b.onclick=function(){open(i,1)};b.onkeydown=function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){e.preventDefault();open((cur+k+MENU.length)%MENU.length,1)}};tabs.appendChild(b)});

/* ---------- order list, sent as a WhatsApp message by the visitor ---------- */
var bag={},bagB=$('#bag'),dlg=$('#order');
function add(n,p){bag[n]=bag[n]||{q:0,p:p};bag[n].q++;bagUp(1)}
function bagUp(pop){var q=0,s=0,a=[];Object.keys(bag).forEach(function(k){if(bag[k].q<1){delete bag[k];return}q+=bag[k].q;s+=bag[k].q*parseInt(bag[k].p,10);a.push(bag[k].q+' x '+k)});bagB.hidden=!q;$('b',bagB).textContent=q;if(pop&&!calm){bagB.classList.remove('pop');void bagB.offsetWidth;bagB.classList.add('pop')}
 var u=$('ul',dlg);u.innerHTML='';Object.keys(bag).forEach(function(k){var l=D.createElement('li');l.innerHTML='<span></span><span class="qty"><button type="button" aria-label="One less">−</button><span></span><button type="button" aria-label="One more">+</button></span><b></b>';l.firstChild.textContent=k;$('.qty span',l).textContent=bag[k].q;l.lastChild.textContent='₹'+bag[k].q*parseInt(bag[k].p,10);var b=$$('button',l);b[0].onclick=function(){bag[k].q--;bagUp();open(cur)};b[1].onclick=function(){bag[k].q++;bagUp();open(cur)};u.appendChild(l)});
 $('.sum',dlg).textContent='Total about ₹'+s;$('#wa').href='https://wa.me/919677989602?text='+encodeURIComponent('Hello Kadal Raasa, I would like to order:\n'+a.join('\n')+'\nTotal about ₹'+s);if(!q&&dlg.open)dlg.close()}
bagB.onclick=function(){dlg.showModal()};dlg.onclick=function(e){if(e.target===dlg)dlg.close()};
open(0);

/* ---------- headings rise word by word ---------- */
function split(h){[].slice.call(h.childNodes).forEach(function(n){if(n.nodeType===3){var f=D.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){if(!w.trim()){f.appendChild(D.createTextNode(w));return}var s=D.createElement('span'),i=D.createElement('i');s.className='ch';i.textContent=w;s.appendChild(i);f.appendChild(s)});n.replaceWith(f)}else if(n.nodeType===1&&!n.classList.contains('ch'))split(n)});if(h.matches('.rise'))$$('.ch',h).forEach(function(c,i){c.style.setProperty('--i',i)})}
$$('.rise').forEach(split);
var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('in',e.isIntersecting||(e.target.classList.contains('in')&&!e.target.closest('.stop')))})},{threshold:.2});$$('.rise').forEach(function(h){io.observe(h)});

/* ---------- Tamil / English ---------- */
$$('[data-ta]').forEach(function(e){if(!e.closest('.wheel'))e.dataset.en=e.textContent});
$('#lang').onclick=function(){ta=!ta;this.textContent=ta?'English':'தமிழ்';this.lang=ta?'en':'ta';this.setAttribute('aria-label',ta?'Show the page in English':'Show the page in Tamil');$$('[data-ta]').forEach(function(e){if(e.closest('.wheel'))return;e.textContent=ta?e.dataset.ta:e.dataset.en;e.lang=ta?'ta':'en';if(e.matches('.rise'))split(e)});$$('button',tabs).forEach(function(b,i){b.textContent=MENU[i][ta?1:0]});open(cur);var d=items[Math.max(0,shown)].dataset;if(!d.pr)$('.pr',plate).textContent=ta?'இன்றைய விலை கேளுங்கள்':'Ask today’s price'};

/* ---------- the dish wheel ---------- */
var menu=$('#menu'),stage=$('.stage'),items=$$('.wheel li'),n=items.length,plate=$('.plate'),pos=0,shown=-1,W=innerWidth,H=innerHeight;
function goal(){var r=menu.getBoundingClientRect();return clamp(-r.top/(r.height-stage.offsetHeight),0,1)*(n-1)}
function go(i){i=clamp(i,0,n-1);var top=menu.getBoundingClientRect().top+scrollY;scrollTo({top:top+i/(n-1)*(menu.offsetHeight-stage.offsetHeight)+1,behavior:calm?'auto':'smooth'})}
$('#next').onclick=function(){go(Math.round(goal())+1)};$('#prev').onclick=function(){go(Math.round(goal())-1)};
var dx=0,sx=null;$('#table').addEventListener('pointerdown',function(e){sx=e.clientX});addEventListener('pointerup',function(e){if(sx==null)return;var d=e.clientX-sx;sx=null;if(Math.abs(d)>40)go(Math.round(goal())+(d<0?1:-1))});
var table=KRFilm($('#table'),{base:'film/table',n:KR_N.table});
function paint(force){table.at(KRGlide(pos)/(n-1));
 var k=clamp(Math.round(pos),0,n-1);if(k!==shown||force){shown=k;var d=items[k].dataset;$('h2 span',plate).textContent=d.ta;$('h2 b',plate).textContent=d.en;$('.pr',plate).textContent=d.pr||(ta?'இன்றைய விலை கேளுங்கள்':'Ask today’s price');if(!calm){plate.classList.remove('sw');void plate.offsetWidth;plate.classList.add('sw')}}}
/* fetch the table film a little before it is needed */
new IntersectionObserver(function(e,o){if(e[0].isIntersecting){table.start();o.disconnect()}},{rootMargin:'250% 0px'}).observe(menu);

/* ---------- per-frame page motion ---------- */
var pins=$$('#journey .stop').map(function(s,i){return{s:s,t:$('.say',s),i:i}}),book=$('.book'),card=$('#card'),bar=$('header'),par=$$('.frame,.pic'),ly=-1;
var lt=0,touch=matchMedia('(pointer: coarse)').matches,vw=innerWidth;
function frame(now){requestAnimationFrame(frame);var dt=Math.min(.05,((now||0)-lt)/1000||.016);lt=now||0;var y=scrollY,g=goal();var moving=Math.abs(g-pos)>.0005||y!==ly;if(!moving)return;ly=y;
 pins.forEach(function(p){if(!p.t)return;var r=p.s.getBoundingClientRect(),d=r.height-H,q=-r.top/d;if(r.bottom<0||r.top>H){return}
  var o,yy=0;if(p.i===0){o=1-clamp((q-.25)/.5,0,1);yy=-q*90}else o=clamp((H*.52-r.top)/(H*.3),0,1)*clamp((r.bottom-H*.5)/(H*.28),0,1);
  p.t.style.setProperty('--o',o.toFixed(3));p.t.style.setProperty('--y',(calm?0:yy).toFixed(1)+'px');p.t.style.visibility=o<.01?'hidden':'visible'});
 pos+=(g-pos)*(calm?1:1-Math.exp(-dt*11));var mr=menu.getBoundingClientRect();if(mr.top<H&&mr.bottom>0)paint();
 var c=card.getBoundingClientRect();if(!calm&&!touch)book.style.setProperty('--rx',(-34*clamp((c.top-H*.12)/(H*.75),0,1)).toFixed(2)+'deg');
 var tl=$('#love').getBoundingClientRect().top;bar.style.transform=c.top<60&&tl>60?'translateY(-120%)':'';
 par.forEach(function(f){var r=f.getBoundingClientRect();if(r.bottom>0&&r.top<H)f.style.setProperty('--py',(calm?0:-14*clamp((H-r.top)/(H+r.height),0,1)).toFixed(2)+'%')})}
addEventListener('resize',function(){if(touch&&innerWidth===vw)return;vw=W=innerWidth;H=innerHeight;ly=-1});if(!items.length)return;shown=-1;(function(){var d=items[0].dataset;$('h2 span',plate).textContent=d.ta;$('h2 b',plate).textContent=d.en;$('.pr',plate).textContent=d.pr||'Ask today’s price'})();frame();

/* scores count up once */
var so=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;so.unobserve(e.target);if(calm)return;var v=+e.target.dataset.n,t0=performance.now();(function f(t){var k=clamp((t-t0)/1300,0,1);e.target.textContent=(v*(1-Math.pow(1-k,3))).toFixed(1);if(k<1)requestAnimationFrame(f)})(t0)})});$$('.scores b').forEach(function(b){so.observe(b)});

function stills(){var K={0:'ocean',6:'karaikal',8:'crabmasala',9:'prawnthokku',10:'leaf',11:'tray',12:'squidthokku'};$$('#journey .pin').forEach(function(p,i){if(!K[i])return;var m=new Image();m.src='img/'+K[i]+'.webp';m.alt='';m.className='still';p.prepend(m)})}
/* loader; if 3D cannot start, show the plain page */
var t0=Date.now();(function w(){var k=window.KRScene;if(root.classList.contains('loaded'))return;root.style.setProperty('--p',k&&k.progress?Math.max(.1,k.progress):.3);if(Date.now()-t0>20000){root.classList.add('no3d');stills();return}setTimeout(w,120)})();
})();
