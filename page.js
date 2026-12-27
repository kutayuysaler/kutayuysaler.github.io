{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*(3-2*t);

const tall=()=>innerWidth<=820||innerWidth<innerHeight;
// the order that runs through the whole page
const FAB={Moss:{frame:'#73766a',frame2:'#94968a',head:'#696c60',head2:'#888b7e',line:'#5c6054',cush:'#b3a688',cush2:'#cfc5ab',throw:'#c4b99f',throw2:'#e0d8c5',ink:'#4f5a49',it:'Muschio'},
 Flax:{frame:'#b0a491',frame2:'#cbc1b0',head:'#a69a86',head2:'#c0b5a3',line:'#857a66',cush:'#7f8577',cush2:'#a2a796',throw:'#6a7064',throw2:'#8d9385',ink:'#6f6146',it:'Lino'},
 Slate:{frame:'#6a7177',frame2:'#8a9196',head:'#60676d',head2:'#7f868b',line:'#545b61',cush:'#c0b9ab',cush2:'#d9d3c6',throw:'#cdc6b8',throw2:'#e5dfd3',ink:'#465562',it:'Ardesia'},
 Garnet:{frame:'#65383c',frame2:'#85585b',head:'#5a3135',head2:'#77494d',line:'#5a3337',cush:'#b99a86',cush2:'#d2b8a6',throw:'#cdbba7',throw2:'#e4d6c5',ink:'#6a2f37',it:'Granata'}};
const order={fabric:'Moss',bed:'Fern',size:'180 × 200',on:[],k:{Pebble:1,Fern:1,Willow:1,Cedar:1},after:[]},tell=()=>order.on.forEach(f=>f());
// the invented price list: 90, 160, 180 and 200 cm wide
const LIST={Pebble:[1055,1285,1405,1505],Fern:[1345,1645,1785,1915],Willow:[1705,2085,2265,2435],Cedar:[2125,2585,2825,3035]},five=x=>Math.round(x/5)*5,euro=(x,d=0)=>'€'+x.toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});

// ---------- the bed and the scroll story
{
 const view=$('view'),cv=$('bed'),wire=$('wire'),dot=$('dot'),chaps=[...document.querySelectorAll('.chap')],N=chaps.length;
 let bed=null;try{bed=window.makeBed(cv,Math.min(innerWidth,innerHeight)<700);if(bed)bed.scale=1}catch(e){console.warn(e)}
 $('swatches').innerHTML=Object.entries(FAB).map(([n,f],i)=>`<span><input type="radio" name="fab" id="fab${n}" value="${n}"${i?'':' checked'}><label for="fab${n}"><i style="--a:${f.frame}"></i>${n}</label></span>`).join('');
 $('swatches').addEventListener('change',e=>{order.fabric=e.target.value;tell()});
 // down feathers come out of the pillows
 const fluff=(x,y,n,wide=60,high=130)=>{if(calm)return;for(let i=0;i<n;i++){const f=document.createElementNS('http://www.w3.org/2000/svg','svg');f.setAttribute('viewBox','0 0 32 32');f.setAttribute('class','fluff');f.innerHTML='<path d="M3 29C3 13 13 3 29 3c0 16-10 25-24 24" fill="#fff"/><path d="M3 29L21 11" stroke="#cfcdc4" stroke-width="1.4" fill="none"/>';view.append(f);const a=(Math.random()-.5)*wide,u=high*(.5+Math.random()*.7),k=.5+Math.random()*.7,q=Math.random()*360,s=Math.random()<.5?-1:1,T=(dx,dy,r)=>`translate(${x-13+dx}px,${y-13+dy}px) rotate(${q+r*s}deg) scale(${k})`;f.animate([{transform:T(0,0,0),opacity:0},{transform:T(a,-u*.8,60),opacity:1,offset:.16,easing:'ease-in-out'},{transform:T(a*1.5+34*s,-u*.45,130),opacity:1,offset:.42,easing:'ease-in-out'},{transform:T(a*1.5-26*s,u*.1,70),opacity:1,offset:.7,easing:'ease-in-out'},{transform:T(a*1.9+20*s,u*.7,150),opacity:0}],{duration:2600+Math.random()*1900,delay:Math.random()*160,fill:'both'}).onfinish=()=>f.remove()}};
 if(!bed){view.classList.add('still')}else{
 order.on.push(()=>{bed.paint(FAB[order.fabric]);start()});bed.paint(FAB[order.fabric],1);
 const O=bed.closed,E=[0,.34,.74,1.14,1.5],mid=i=>bed.base[i]+E[i]+bed.heights[i]/2,rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
 // yaw, pitch, distance, height looked at, layer offsets, dimming, background. Layers you have already met stay half lit
 const st=(y,p,d,t,o,f,b)=>[y,p,d,t,...o,...[0,1,2,3,4].map(i=>f<0||f===i?0:i>f?.42:.78),...rgb(b)];
 const S=[st(.6,.33,8.4,.56,O,-1,'#e3e2dd'),st(-.62,.3,7.7,.5,O,-1,'#e3e2dd'),st(.5,.3,9.2,mix(1.25,mid(4),.35),E,4,'#dfe0dc'),st(-.45,.34,8.4,mix(1.25,mid(3),.6),E,3,'#e2dfd8'),st(.62,.34,8,mix(1.25,mid(2),.7),E,2,'#e1e0da'),st(-.55,.2,7.8,mix(1.25,mid(1),.75),E,1,'#e2e0dc'),st(.55,.36,8.2,mix(1.25,mid(0),.8),E,0,'#dedfd9'),st(-.6,.33,7.8,.52,O,-1,'#e3e2dd')];
 let cur=null,prog=0,raw=0,yaw=0,vy=0,press=0,vp=0,hold=0,at=[0,0],aim=[0,0],on=false,t0=0,drop=0,landed=false,last=0,visible=true,slow=0,seen=0;
 const where=()=>{const c=innerHeight/2,m=chaps.map(x=>{const r=x.getBoundingClientRect();return r.top+r.height/2});let i=0;while(i<N-2&&m[i+1]<c)i++;const gap=m[i+1]-m[i],free=Math.min(gap,innerHeight*1.28);return i+clamp((c-m[i]-(gap-free)/2)/free,0,1)};
 // the free space next to the words, for every chapter; the bed is always scaled to fit it whole
 let R=[];const room=()=>{const w=innerWidth,h=Math.min(innerHeight,$('svh').offsetHeight||innerHeight),H=cv.clientHeight,bar=$('bar').offsetHeight,phone=w<=820;R=chaps.map((c,i)=>{const d=c.firstElementChild,L=d.getBoundingClientRect().left,t=d.offsetHeight,x=Math.max(18,L*.55),wide=[...d.children].reduce((m,e)=>Math.max(m,e.offsetWidth),0),low=h-(phone?bar:0)-14,b=tall()?[18,w-18,i?(phone?18:bar+18):t+14,i?low-t-44:low]:[L+wide+(i?64:24),Math.min(w-x,L+1300),bar+22,h-34];return[b[0]/w*2-1,b[1]/w*2-1,1-b[3]/H*2,1-b[2]/H*2]})};room();addEventListener('resize',()=>{room();start()});if(document.fonts)document.fonts.ready.then(room);
 const state=p=>{const i=Math.min(Math.floor(p),S.length-2),t=smooth(clamp((p-i-.2)/.6,0,1)),a=[...S[i],...R[i]],b=[...S[i+1],...R[i+1]];return a.map((v,k)=>mix(v,b[k],t))};
 let ring=0,pos=0,to=0,turned=0,front=0;const NEED=['Today it was a bed.','Parcels nobody can trace?','A café that guesses what to buy?','An app people give up on?','A factory that runs on paper?','A shop with three price lists?','Stock counted by hand?','Numbers nobody trusts?'];
 const TURN=.8;function frame(now){
  if(!visible){on=false;return}requestAnimationFrame(frame);
  const dt=Math.min((now-last)/1000||.016,.05);last=now;if(!t0)t0=drop=now;const T=(now-t0)/1000;
  const p=where(),goal=state(p),k=calm||!cur?1:1-Math.exp(-dt*9);cur=cur?cur.map((v,i)=>mix(v,goal[i],k)):goal;prog=p;
  vp+=((hold-press)*170-vp*11)*dt;press+=vp*dt;if(press<.003)at=aim;else at=at.map((v,i)=>mix(v,aim[i],1-Math.exp(-dt*12)));if(!drag){vy+=(-raw*3.2-vy*3.4)*dt;raw+=vy*dt}const lim=TURN*Math.tanh(raw/TURN);yaw=calm?lim:mix(yaw,lim,1-Math.exp(-dt*22))
  const portrait=tall(),end=N-1,a=cv.clientWidth/cv.clientHeight,first=clamp(1-p*1.6,0,1),final=clamp(1-(end-p)*1.6,0,1),whole=clamp(1-Math.max(p-1,0)*1.6,0,1),hero=Math.max(whole,final);
  // the last chapter: your bed drops together again
  if(p>end-.55&&!landed&&chaps[end].getBoundingClientRect().top<innerHeight*(portrait?.35:.5)){landed=true;drop=now;if(!calm)setTimeout(()=>{const q=bed.project(0,1,-.5);fluff(q[0],q[1],9,cv.clientWidth*.42,cv.clientHeight*.4)},1150)}
  if(p<end-1)landed=false;
  let{dist,sx,sy}=bed.fit(cur[0]+yaw,cur[1],cur[3],cur.slice(4,9),cur.slice(17,21));
  bed.offsets=cur.slice(4,9);bed.dim=cur.slice(9,14);bed.squash=[1,1,1,1,1];
  const D=(now-drop)/1000;
  // the last word: the bed becomes one of many things on a carousel, and each comes to the front in turn
  const open=final>.55&&landed&&(calm||D>1.9);ring=calm?+open:clamp(ring+dt*(open?.7:-2.6),0,1);const e=smooth(ring);bed.wide=e;bed.self=bed.orbit=null;
  if(e>0){const n=bed.things+1,cam=cur[0]+yaw;if(open&&!drag&&!calm&&ring===1&&now-turned>2700){turned=now;to=Math.round(to)+1}if(!drag)pos=calm?to:mix(pos,to,1-Math.exp(-dt*3.4));
   const F=bed.fit(cam,cur[1],cur[3],cur.slice(4,9),cur.slice(17,21),2.2);dist=mix(dist,F.dist,e);sx=mix(sx,F.sx,e);sy=mix(sy,F.sy,e);
   const put=i=>{const a=cam+(i-pos)/n*Math.PI*2,f=Math.pow(Math.max(Math.cos(a-cam),0),8),s=i?1.62*e*(1+.3*f):mix(1,.43*(1+.34*f),e),r=1.72*(i?mix(.35,1,e):e),up=calm?0:.035*(1+Math.sin(now*.0013+i*1.9));return[Math.sin(a)*r,(i?.05:0)+(up+.05*f)*e,Math.cos(a)*r,s,i===3?cam+.3+.5*Math.sin(a-cam):i?a+.5:mix(0,a+.6,e)]};
   bed.self=put(0);bed.orbit=Array.from({length:n-1},(_,i)=>put(i+1));const w=((Math.round(pos)%n)+n)%n;if(w!==front){front=w;const q=$('need');q.textContent=NEED[w];q.classList.remove('sw');void q.offsetWidth;q.classList.add('sw')}}
  else{pos=to=0;turned=now;if(front){front=0;$('need').textContent=NEED[0]}}
  const show=Math.max(first,final),wait=final>0&&!landed;let falling=false;
  if(!calm&&show>0&&(wait||D<2.2)){falling=true;for(let i=1;i<5;i++){const s=wait?-1:D-.1-i*.17;let h=s<0?1:Math.max(0,1-s/.42);h=h*h;bed.offsets[i]+=h*(portrait?.22+i*.13:2.6+i*.5)*show;const b=s-.42;if(b>0)bed.squash[i]=1-.045*Math.exp(-b*7)*Math.cos(b*22)*show*(i===1?0:1)}}
  const bg='#'+cur.slice(14,17).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');view.style.backgroundColor=bg;
  if(portrait)chaps.forEach(c=>c.style.setProperty('--veil',bg));
  scene={yaw:cur[0]+yaw+(calm?0:.05*Math.sin(T*.45)*first+.16*Math.sin((now-drop)/1000*.5)*(landed?final:0)),pitch:cur[1],dist,ty:cur[3],sx,sy,bg,press:[at[0],at[1],press,.21]};
  const rest=T>3&&!falling&&!drag&&!bed.painting&&Math.abs(vp)+Math.abs(press)<.0004&&Math.abs(yaw)+Math.abs(raw)<.002&&!first&&!final&&cur.every((v,i)=>Math.abs(v-goal[i])<(i<14||i>16?.0006:.4)),size=cv.clientWidth+'x'+cv.clientHeight;if(!(rest&&was===size)){bed.render(scene);drawn++}was=rest?size:'';
  // a thin line ties the words to their layer
  const i=Math.round(p),L=chaps[i]&&chaps[i].dataset.layer,near=Math.abs(p-i);
  if(L&&L!=='all'&&!portrait&&near<.32){const h=chaps[i].querySelector('h2'),l=+L,y=bed.base[l]+bed.offsets[l]+(l===4?.06:bed.heights[l]/2),q=[[-.9,1.02],[.9,1.02],[-.9,-1.02]].map(c=>bed.project(l===4?c[0]*.9:c[0],y,l===4&&c[1]>0?.5:c[1])).sort((a,b)=>a[0]-b[0])[0],range=document.createRange();range.selectNodeContents(h);const lines=[...range.getClientRects()],f=lines[0],X=f.right+22,Y=f.top+f.height*.55,o=clamp((.32-near)/.14,0,1);
   if(q[0]-X>40){wire.setAttribute('d',`M${X} ${Y}H${mix(X,q[0],.5)}L${q[0]} ${q[1]}`);dot.setAttribute('cx',q[0]);dot.setAttribute('cy',q[1]);wire.style.opacity=dot.style.opacity=o}else wire.style.opacity=dot.style.opacity=0}
  else wire.style.opacity=dot.style.opacity=0;
  if(T>2&&bed.scale>.55){seen++;slow+=dt>.024?1:0;if(seen===50){if(slow>30)bed.scale*=.87;seen=slow=0}}
 }
 let scene=null,drag=null,was='',drawn=0;cv.addEventListener('webglcontextlost',()=>{view.classList.add('still')});
 var start=()=>{if(!on&&visible){on=true;cur=null;raw=yaw=vy=press=vp=0;last=performance.now();requestAnimationFrame(frame)}};
 const inview=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?inview.add(e.target):inview.delete(e.target));visible=inview.size>0;start()});chaps.forEach(c=>io.observe(c));
 const spot=e=>{const r=cv.getBoundingClientRect();return scene?bed.hit(e.clientX-r.left,e.clientY-r.top,scene):null};
 cv.addEventListener('pointermove',e=>{if(drag&&drag.pos!=null){pos=drag.pos-(e.clientX-drag.x)/150;to=pos;cv.style.cursor='grabbing';return}
  if(ring>.5){hold=0;cv.style.cursor='grab';return}
  if(drag){const dx=e.clientX-drag.x;drag.far=Math.max(drag.far,Math.abs(dx));raw=clamp(drag.y+dx*.0052,-2.2,2.2);const n=e.timeStamp;if(n>drag.t){vy=mix(vy,clamp((e.clientX-drag.lx)*.0052/((n-drag.t)/1000),-2.4,2.4),.4);drag.t=n;drag.lx=e.clientX}}
  const h=spot(e);if(h){aim=h;hold=drag?(drag.far<8?.085:0):.035}else hold=0;cv.style.cursor=drag?'grabbing':h?'pointer':'grab'});
 cv.addEventListener('pointerdown',e=>{if(e.button)return;if(ring>.5){drag={x:e.clientX,pos};cv.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')e.preventDefault();return}const h=spot(e);if(h){aim=h;hold=.085;fluff(e.clientX,e.clientY,2)}raw=TURN*Math.atanh(clamp(yaw/TURN,-.98,.98));drag={x:e.clientX,y:raw,far:0,t:e.timeStamp,lx:e.clientX};cv.setPointerCapture(e.pointerId);vy=0;if(e.pointerType==='mouse')e.preventDefault()});
 const up=e=>{if(drag&&drag.pos!=null){to=Math.round(pos+Math.sign(pos-drag.pos)*.2);turned=performance.now();drag=null;return}if(drag&&e.timeStamp-drag.t>80)vy=0;drag=null;hold=0};addEventListener('pointerup',up);addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{hold=0});
 window.__bed=()=>({ring,pos,front,off:bed.offsets.slice(),yaw,raw,p:prog,scene,scale:bed.scale,drawn,press,landed});
 start()}
}

// ---------- the bar: five steps, and one button to the next stop
{
 const B=$('bar'),W=['Look it up','Ask the price','Get it made','Get a call','Check the results'],
 stops=[['top',0,'Order a bed'],['choose',0,'Next: look it up'],['s1',1,'See the site'],['website',1,'Ask a question'],['questions',1,'Next: the price'],['s2',2,'See your quote'],['quotes',2,'Where prices come from'],['prices',2,'Next: get it made'],['s3',3,'Deliver it'],['tools',3,'Next: get a call'],['s4',4,'See the list'],['contacts',4,'Next: the results'],['s5',5,'See the numbers'],['results',5,'After hours'],['side',5,'Your bed is ready'],['ready',6,'Write to me']].map(([id,step,go])=>({id,el:$(id),step,go}));
 const go=i=>{aim=i;look();const s=stops[i],r=s.el.getBoundingClientRect(),c=s.el.classList.contains('chap'),bar=innerWidth>820?B.offsetHeight:0;scrollTo({top:Math.max(0,scrollY+r.top+(c?(tall()?r.height-innerHeight:(r.height-innerHeight)/2):-bar)),behavior:calm?'auto':'smooth'})};
 $('steps').innerHTML=W.map((w,i)=>`<li><a href="#s${i+1}">${w}</a></li>`).join('');
 let now=-1,aim=-1,quiet=0;const lis=[...$('steps').children];
 const look=()=>{const c=innerHeight*.55;let i=0;stops.forEach((s,k)=>{if(s.el.getBoundingClientRect().top<=c)i=k});if(aim>=0){clearTimeout(quiet);quiet=setTimeout(()=>{aim=-1;look()},140);i=aim}if(i!==now){now=i;const s=stops[i];
   $('gStep').textContent=s.step>5?'Your bed is ready':s.step?W[s.step-1]:'Your bed in '+order.fabric.toLowerCase();$('gName').textContent=s.step>5?'Thank you for coming':s.step?`Step ${s.step} of 5`:'Five steps to go';$('gNext').textContent=s.go;$('gNext').className=s.step>5?'call':'fill';B.classList.toggle('end',s.step>5);
   lis.forEach((l,k)=>{l.className=k+1===s.step?'now':k+1<s.step?'past':'';l.firstChild.toggleAttribute('aria-current',k+1===s.step)})}
  B.classList.toggle('on',scrollY>innerHeight*.5)};
 addEventListener('scroll',look,{passive:true});addEventListener('resize',look);
 ['wheel','touchstart'].forEach(n=>addEventListener(n,()=>{aim=-1},{passive:true}));
 $('gNext').addEventListener('click',()=>now===stops.length-1?location.assign('https://www.linkedin.com/in/kutayuysaler'):go(now+1));
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const i=stops.findIndex(s=>'#'+s.id===a.getAttribute('href'));if(i<0)return;e.preventDefault();go(i);history.replaceState(null,'',a.getAttribute('href'))}));
 const tone=()=>{document.documentElement.style.setProperty('--fab',FAB[order.fabric].ink);$('readyH').textContent=`Your bed in ${order.fabric.toLowerCase()} is ready`};
 order.on.push(()=>{now=-1;look();tone()});look();tone();
}

// ---------- 2024 and today
{
 const r=$('cmpRange'),box=$('cmp'),btn=$('swap'),say=$('cmpSay'),film=$('homeFilm');let run=0,x=0,near=false,side=null;
 // today's home page plays its film, the page of 2024 stands still
 const roll=()=>{if(calm)return;if(near&&x>1){if(film.paused)film.play().catch(()=>{})}else film.pause()};
 film.addEventListener('playing',()=>box.classList.add('live'));
 const set=v=>{x=v;r.value=v;box.style.setProperty('--x',v+'%');const s=v<50;if(s!==side){side=s;say.innerHTML=s?'<b>September 2024.</b> “We design Dreams”':'<b>Today.</b> “Handmade luxury beds and mattresses, built one by one.”';btn.textContent=s?'Show today’s home page':'Show the 2024 page again'}roll()};
 const to=(v,ms=1100)=>{const id=++run,from=x,s=performance.now();if(calm)return set(v);const go=n=>{if(id!==run)return;const t=clamp((n-s)/ms,0,1);set(mix(from,v,smooth(t)));if(t<1)requestAnimationFrame(go)};requestAnimationFrame(go)};
 r.addEventListener('input',()=>{run++;set(+r.value)});btn.addEventListener('click',()=>to(x<50?100:0));set(0);
 // drag anywhere on the picture. A finger that moves up or down still scrolls the page
 let hand=null;const pos=e=>{const b=box.getBoundingClientRect();return clamp((e.clientX-b.left)/b.width*100,0,100)};
 box.addEventListener('dragstart',e=>e.preventDefault());
 box.addEventListener('pointerdown',e=>{if(e.button)return;hand={id:e.pointerId,x:e.clientX,on:e.pointerType==='mouse'};if(hand.on){box.setPointerCapture(e.pointerId);to(pos(e),140)}});
 box.addEventListener('pointermove',e=>{if(!hand||e.pointerId!==hand.id)return;if(!hand.on){if(Math.abs(e.clientX-hand.x)<5)return;hand.on=true;box.setPointerCapture(e.pointerId)}else if(e.clientX===hand.x)return;hand.x=e.clientX;run++;set(pos(e))});
 box.addEventListener('pointerup',e=>{if(hand&&!hand.on)to(pos(e),260);hand=null});box.addEventListener('pointercancel',()=>{hand=null});
 new IntersectionObserver(es=>{near=es[0].isIntersecting;roll()},{threshold:.15}).observe(box);
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();if(!calm){film.preload='auto';film.load()}}},{rootMargin:'120% 0px'}).observe(box);
 // the first time it comes into view, the edge opens a little to show that it moves
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();if(!run&&x===0)to(24,1300)}},{threshold:.75}).observe(box);
 // each question, answered by the two sites
 const Q=[['What is inside it?','inside','The page of this mattress opens with a line from an Italian novel, left in Italian. The springs come further down, as “Ø 1,9 mm”.','Three parts, lifted apart. Open one to read what it does.'],
  ['Which one is for me?','which','The guide asks for your height and weight and works out your Body Mass Index.','Five short questions about how you sleep, then a suggestion.'],
  ['What does it cost?','cost','Not mentioned. The page of this bed ends with “Please contact us”.','A price line that says what sets the price, and two ways to go on.'],
  ['Will it fit my room?','fit','The text gives the thickness of two layers, 17 and 13 cm, but no width or length.','Choose a size and the bed is drawn to scale. “Your size” sits in the same row.'],
  ['Where can I try one?','where','A list of names and addresses. I have covered the phone numbers.','Seventeen places in nine countries, on a map I drew for the site.']];
 const box2=$('thennow'),tabs=$('asks');
 tabs.innerHTML=Q.map((q,i)=>`<button role="tab" id="ask${i}" aria-controls="thennow">${q[0]}</button>`).join('');
 const show=(i,quiet)=>{[...tabs.children].forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});box2.setAttribute('aria-labelledby','ask'+i);const q=Q[i];
  box2.innerHTML=[['2024','old',q[2]],['Today','now',q[3]]].map(([h,k,t])=>`<figure><h3>${h}</h3><img src="img/${k}-${q[1]}.webp" width="1200" height="900" alt="${h}: ${q[0]}"><figcaption>${t}</figcaption></figure>`).join('');box2.classList.remove('in2');if(!quiet){void box2.offsetWidth;box2.classList.add('in2')}};
 [...tabs.children].forEach((b,i)=>b.addEventListener('click',()=>show(i)));
 tabs.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const i=([...tabs.children].indexOf(document.activeElement)+d+Q.length)%Q.length;show(i);tabs.children[i].focus()});
 show(0,true);addEventListener('load',()=>Q.slice(1).forEach(q=>['old','now'].forEach(k=>{new Image().src=`img/${k}-${q[1]}.webp`})));
 const a=$('p1'),b=$('p2');let lead=null,t=0;
 const follow=(x,y)=>x.addEventListener('scroll',()=>{if(lead&&lead!==x)return;lead=x;clearTimeout(t);t=setTimeout(()=>lead=null,140);y.scrollTop=x.scrollTop/Math.max(1,x.scrollHeight-x.clientHeight)*(y.scrollHeight-y.clientHeight)},{passive:true});follow(a,b);follow(b,a);
 const g=$('grade');g.addEventListener('click',()=>{const on=$('film').classList.toggle('on');g.setAttribute('aria-pressed',on);g.textContent=on?'Show the original':'Show the house grade'});
}

// ---------- stock: material, used for one mattress, in stock, order below, full shelf, bought at a time, unit
{
 const M=[['Velvet fabric',5.4,81.6,30,120,50,'m'],['Coconut fibre',5.5,62,24,90,40,'m²'],['Seagrass',4.9,41.3,16,60,25,'kg'],['Shipping bags',1,9,5,14,6,'pcs']],have=M.map(m=>m[2]),f=n=>n.toLocaleString('en-GB',{maximumFractionDigits:1}),log=[['Workshop invoice 27','3 mattresses, 16.5 m² of coconut fibre used']];let n=3,w=27,s=61,mine=false;
 $('bars').innerHTML=M.map(m=>`<div><span>${m[0]}</span><span></span><u style="--m:${m[3]/m[4]*100}%"></u></div>`).join('');
 const rows=[...$('bars').children],draw=()=>{$('n').textContent=n;rows.forEach((r,i)=>{const low=have[i]<M[i][3];r.className=low?'low':'';r.children[1].textContent=f(have[i])+' '+(M[i][6]==='pcs'&&have[i]===1?'pc':M[i][6])+(low?', order more':'');r.children[2].style.setProperty('--w',Math.min(have[i]/M[i][4],1))});$('log').replaceChildren(...log.slice(0,2).map(([a,b])=>{const l=document.createElement('li'),k=document.createElement('b');k.textContent=a+'. ';l.append(k,b);return l}))};
 $('make').addEventListener('click',()=>{const miss=M.findIndex((m,i)=>have[i]<m[1]);if(miss>=0){if(log[0][0]!=='Not possible')log.unshift(['Not possible',`Not enough ${M[miss][0].toLowerCase()} for another mattress. Receive materials first.`])}else{n++;M.forEach((m,i)=>have[i]=+(have[i]-m[1]).toFixed(1));log.unshift(['Workshop invoice '+ ++w,(mine?'1 mattress':`Your ${order.bed} in ${order.fabric.toLowerCase()}, ${order.size} cm`)+': 5.4 m of fabric, 5.5 m² of coconut fibre, 4.9 kg of seagrass and 1 bag used']);if(!mine){mine=true;$('make').textContent='Deliver one more'}}draw()});
 $('buy').addEventListener('click',()=>{const add=M.map((m,i)=>Math.min(m[5],+(m[4]-have[i]).toFixed(1)));if(add.every(x=>x<=0)){if(log[0][0]!=='Shelves full')log.unshift(['Shelves full','There is no room for more. Deliver a mattress.'])}else{add.forEach((x,i)=>have[i]=+(have[i]+Math.max(x,0)).toFixed(1));log.unshift(['Supplier invoice '+ ++s,'fabric, coconut fibre, seagrass and bags added'])}draw()});
 draw();
}

// ---------- quotes: pictures, options, two discounts
{
 const TOP=[285,395,485,525],BED=[690,890,960,1040],Z=['90 × 200','160 × 200','180 × 200','200 × 200','170 × 200'],NAMES=Object.keys(FAB),
 W={en:{q:'Quotation',c:'Order confirmation',no:'No.',to:'Client',you:'You',h:'Home price list',t:'Trade price list',m:b=>b+' mattress',tp:'Down topper',bd:'Bed with headboard',s:['removable cover','fixed cover'],odd:'made to measure, +15%',o:['The mattress','With a topper','The complete bed'],O:'Option',b:'Subtotal',x:'Extra discount',n:'Without VAT',v:'VAT 22%',g:'Total',take:'I take this one',ok:l=>`You chose option ${l}.`,back:'Show all options',note:'Valid for 30 days. Each option has its own total; the client picks one.',done:'The same paper, now a confirmation. Nobody typed anything again.'},
  it:{q:'Preventivo',c:'Conferma d’ordine',no:'N.',to:'Cliente',you:'Lei',h:'Listino privati',t:'Listino rivenditori',m:b=>'Materasso '+b,tp:'Topper in piuma',bd:'Letto con testata',s:['fodera sfoderabile','fodera fissa'],odd:'su misura, +15%',o:['Il materasso','Con il topper','Il letto completo'],O:'Opzione',b:'Subtotale',x:'Sconto aggiuntivo',n:'IVA esclusa',v:'IVA 22%',g:'Totale',take:'Scelgo questa',ok:l=>`Ha scelto l’opzione ${l}.`,back:'Mostra tutte le opzioni',note:'Valido 30 giorni. Ogni opzione ha il suo totale; il cliente ne sceglie una.',done:'Lo stesso documento, ora una conferma. Nessuno ha riscritto nulla.'}};
 const pick=(n,v,l,c)=>`<input type="radio" name="${n}" id="${n}${v}" value="${v}"${c?' checked':''}><label for="${n}${v}">${l}</label>`,F=$('qf'),paper=$('paper');let took=null;
 $('beds').innerHTML=Object.keys(LIST).map((b,i)=>pick('bed',b,b,i===1)).join('');$('sizes').innerHTML=Z.map((z,i)=>pick('size',i,z+(i===4?' (made to measure)':''),i===2)).join('');
 const draw=()=>{const d=new FormData(F),it=d.get('lg')==='it',w=W[it?'it':'en'],bed=order.bed=d.get('bed'),z=+d.get('size'),odd=z===4,i=odd?2:z,trade=d.get('pl')==='t',disc=+$('disc').value,more=+$('more').value,fx=+d.get('hs');order.size=Z[z];$('dv').textContent=disc+'%';$('xv').textContent=more+'%';
  const e=x=>{const s=x.toLocaleString(it?'it-IT':'en-GB',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'});return it?s+' €':'€'+s},cost=v=>{const t=trade?five(v*.7):v;return odd?Math.round(t*1.15):t},fab=it?FAB[order.fabric].it:order.fabric;
  const mat=[0,w.m(bed)+', '+fab,`${Z[z]} cm, ${w.s[fx]}`,cost(five(LIST[bed][i]*order.k[bed])-(fx?180:0))],top=[2,w.tp,Z[z]+' cm',cost(TOP[i])],base=[3,w.bd+', '+fab,Z[z]+' cm',cost(BED[i])];
  const all=[[w.o[0],[mat]]];if(d.get('ob'))all.push([w.o[1],[mat,top]]);if(d.get('oc'))all.push([w.o[2],[base,mat,top]]);if(took!==null&&!all[took])took=null;
  const sum=l=>{const s=l.reduce((a,x)=>a+x[3]*(1-disc/100),0),n=s*(1-more/100);return{s,x:s-n,n,v:n*.22,t:n*1.22}},one=all.length===1;
  paper.innerHTML=`<header><div><b>Lumina Atelier</b></div><p><strong>${took===null?w.q:w.c}</strong>${w.no} 2026-118<br>${new Date().toLocaleDateString(it?'it-IT':'en-GB',{day:'numeric',month:'long',year:'numeric'})}</p></header><p class="to"><span>${w.to}: <b>${w.you}</b></span><span>${trade?w.t:w.h}</span></p>`+(took===null?'':`<p class="ok"><span>${one?'':w.ok('ABC'[took])} ${w.done}</span><button type="button" data-all>${w.back}</button></p>`)+all.map(([n,l],k)=>{if(took!==null&&k!==took)return'';const q=sum(l);return`<section class="opt">${one?'':`<h4>${w.O} ${'ABC'[k]}: ${n}</h4>`}${l.map(x=>`<div class="item">${d.get('im')?`<span class="pic" style="background-position:${NAMES.indexOf(order.fabric)/3*100}% ${x[0]/3*100}%"></span>`:'<span></span>'}<div><b>${x[1]}</b><span>${x[2]}${odd?'<br>'+w.odd:''}</span></div><div>${disc?`<span><s>${e(x[3])}</s> −${disc}%</span>`:''}<b>${e(x[3]*(1-disc/100))}</b></div></div>`).join('')}<div class="sum">${took===null?`<button type="button" data-take="${k}">${w.take}</button>`:''}<dl>${more?`<dt>${w.x} ${more}%</dt><dd>−${e(q.x)}</dd>`:''}<dt>${w.n}</dt><dd>${e(q.n)}</dd><dt>${w.v}</dt><dd>${e(q.v)}</dd><dt class="t">${w.g}</dt><dd class="t">${e(q.t)}</dd></dl></div></section>`}).join('')+`<p class="note">${took===null?w.note:Z[z]+' cm, '+fab}</p>`;
  const k=took===null?Math.min(1,all.length-1):took;order.quote={count:all.length,took:took===null?null:'ABC'[took],name:W.en.o[W[it?'it':'en'].o.indexOf(all[k][0])].toLowerCase(),total:sum(all[k][1]).t,disc};order.after.forEach(f=>f())};
 F.addEventListener('input',draw);F.addEventListener('submit',e=>e.preventDefault());order.on.push(draw);
 paper.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const go=()=>{took=b.dataset.take?+b.dataset.take:null;draw()};go();if(!calm)paper.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});const r=paper.getBoundingClientRect();if(r.top<$('bar').offsetHeight)scrollTo({top:scrollY+r.top-$('bar').offsetHeight-16});const f=paper.querySelector('button');if(f)f.focus({preventScroll:true})});
 draw();
}

// ---------- prices: from materials to the list. Cost of a 180 x 200, split in five
{
 const R={Pebble:[96,110,150,140,44],Fern:[118,168,176,175,50],Willow:[142,262,196,215,56],Cedar:[168,372,224,262,61]},N=['Fabric','Wool','Core','Workshop','Packing'],K=['#4f5a49','#8a7a56','#6a7177','#a5472a','#7d7568'],S=['cw','cf','ch','cm'].map($),first=[0,0,0,2.6],body=$('ptable').tBodies[0],out=$('pubSay');let said='';
 $('mix').innerHTML=N.map((n,i)=>`<i style="background:${K[i]}"></i>`).join('');
 const calc=b=>{const[w,f,h,m]=S.map(x=>+x.value),c=R[b].map((v,i)=>v*(1+[f,w,0,h,0][i]/100)),t=c.reduce((a,x)=>a+x,0);return{c,t,p:five(t*m)}};
 const draw=()=>{const off=order.quote?order.quote.disc:15;S.forEach((x,i)=>{x.previousElementSibling.firstElementChild.textContent=i<3?(+x.value>0?'+':+x.value<0?'−':'')+Math.abs(x.value)+'%':(+x.value).toFixed(2)});
  body.innerHTML=Object.keys(R).map(b=>{const q=calc(b),now=five(LIST[b][2]*order.k[b]),g=(q.p/now-1)*100,left=1-q.t/(q.p*(1-off/100)),s=Math.abs(g)<.05?'same':(g>0?'+':'−')+Math.abs(g).toFixed(1)+'%';return`<tr class="${b===order.bed?'yours':''}${left<.5?' low':''}"><td><b>${b}</b></td><td>${euro(q.t)}</td><td>${euro(now)}</td><td><b>${euro(q.p)}</b><em>${s}</em></td><td>${Math.round(left*100)}%</td></tr>`}).join('');
  const q=calc(order.bed);$('mixT').textContent=`What your ${order.bed} is made of: ${euro(q.t)}`;[...$('mix').children].forEach((x,i)=>{x.style.flexGrow=q.c[i];x.textContent=q.c[i]/q.t>.1?N[i]+' '+euro(q.c[i]):''});out.textContent=said||`Move a slider: the list and your ${order.bed} follow.`};
 S.forEach(x=>x.addEventListener('input',()=>{said='';draw()}));
 $('publish').addEventListener('click',()=>{for(const b in R)order.k[b]=calc(b).p/LIST[b][2];tell();said=`Published. The quote above now says ${euro(five(LIST[order.bed][2]*order.k[order.bed]))} for your ${order.bed} in 180 × 200, before discounts.`;draw()});
 $('undo').addEventListener('click',()=>{S.forEach((x,i)=>x.value=first[i]);for(const b in R)order.k[b]=1;said='';tell();draw()});
 $('pf').addEventListener('submit',e=>e.preventDefault());order.after.push(draw);draw();
}

// ---------- contacts: one person, everything that happened, and the next step
{
 const ST=['New','Quote sent','Deciding','Won'],DAY=['Today','Tomorrow','Next week'],C=[
  {n:'You',i:'Y',k:'Private client, came from the website',c:'#a5472a',st:1,due:0,next:'Call back about the quote',act:'Call now',did:['Call, 6 minutes',()=>order.quote.took?`Happy with option ${order.quote.took}. Wants it before Easter.`:`Leaning towards ${order.quote.name}. Wants it before Easter.`],then:'Send the order confirmation',at:1,to:()=>order.quote.took?3:2,log:[]},
  {n:'Hotel Miraluna',i:'HM',k:'Hotel with twelve rooms',c:'#4f5a49',v:21400,st:1,due:0,next:'Call back about the twelve rooms',act:'Call now',did:['Call, 11 minutes',()=>'Two rooms first, the other ten in spring.'],then:'Send a quote for two rooms',at:1,to:()=>2,log:[['Monday','Quote 2026-112','Sent for twelve rooms, trade price list.'],['Last week','Visit','Tried three mattresses. Liked the firm one.'],['3 weeks ago','Email','Asked for beds that survive a hotel.']]},
  {n:'Studio Aria',i:'SA',k:'Architects, for a house by a lake',c:'#6a7177',v:6850,st:2,due:0,next:'Post the fabric samples',act:'Mark as posted',did:['Samples posted',()=>'Slate and flax, by courier.'],then:'Ask which fabric they liked',at:2,to:()=>2,log:[['Yesterday','Call','They need to see the colours in daylight.'],['Last week','Quote 2026-109','Sent with three options and pictures.']]},
  {n:'Casa Olmo',i:'CO',k:'Shop, wants two beds for the window',c:'#8a7a56',v:9300,st:2,due:1,next:'Confirm the visit',act:'Confirm the visit',did:['Visit confirmed',()=>'Thursday at eleven, two people.'],then:'Prepare the showroom',at:2,to:()=>3,log:[['Friday','Email','Would like to come and see them.'],['2 weeks ago','Quote 2026-101','Sent, trade price list.']]},
  {n:'Northline Interiors',i:'NI',k:'Interior designers, first contact',c:'#65383c',v:3900,st:0,due:2,next:'Send the brochure',act:'Send it now',did:['Brochure sent',()=>'With the trade price list.'],then:'Ask what they thought',at:2,to:()=>1,log:[['Yesterday','Fair','Left a card at the stand.']]}];
 let sel=0,fresh=false;const face=c=>`<span class="face" style="--c:${c.c}" aria-hidden="true">${c.i}</span>`,val=c=>c.v||order.quote.total,mine=()=>[...(order.quote.took?[['10:05','Answer',`Chose option ${order.quote.took}, ${order.quote.name}.`]]:[]),['09:40','Quote 2026-118',order.quote.count>1?`Sent with ${order.quote.count===2?'two':'three'} options and pictures.`:'Sent, with a picture.'],['09:12','Website',`Asked for a ${order.bed} in ${order.fabric.toLowerCase()}, ${order.size} cm.`]];
 const draw=()=>{const was=new Map([...$('pipe').querySelectorAll('.face')].map(f=>[f.dataset.id,f.getBoundingClientRect()]));
  $('pipe').innerHTML=ST.map((s,k)=>{const l=C.filter(c=>c.st===k);return`<li><b>${s}</b><span class="eur">${l.length?euro(Math.round(l.reduce((a,c)=>a+val(c),0))):''}</span><span class="chips">${l.map(c=>face(c).replace('class="face"',`class="face${C[sel]===c?' now':''}" data-id="${c.i}" title="${c.n}"`)).join('')}</span></li>`}).join('');
  if(!calm)$('pipe').querySelectorAll('.face').forEach(f=>{const o=was.get(f.dataset.id);if(!o||!o.width)return;const r=f.getBoundingClientRect(),x=o.left-r.left,y=o.top-r.top;if(Math.abs(x)+Math.abs(y)>1)f.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,1.1,.4,1)'})});
  $('due').innerHTML=DAY.map((d,k)=>{const l=C.filter(c=>c.due===k);return l.length||!k?`<h3>${d}</h3>`+(l.map(c=>`<button type="button" data-i="${C.indexOf(c)}" aria-pressed="${C[sel]===c}">${face(c)}<span><b>${c.n}</b>${c.next}</span></button>`).join('')||'<p>All clear. Good morning.</p>'):''}).join('');
  const c=C[sel],log=sel?c.log:[...c.log,...mine()],n=C.find(x=>x.due===0&&x!==c);
  $('who').innerHTML=`<div class="head">${face(c)}<div><h3>${c.n}</h3><p>${c.k}</p></div><span class="eur">${euro(Math.round(val(c)))}</span></div><div class="next"><p><span>Next step, ${DAY[c.due].toLowerCase()}</span>${c.next}</p>${c.done?(n?`<button type="button" class="fill" data-go="${C.indexOf(n)}">Next: ${n.n}</button>`:''):`<button type="button" class="fill" data-do>${c.act}</button>${c.due===0?'<button type="button" data-later>Tomorrow</button>':''}`}</div><ul class="story">${log.map((l,i)=>`<li class="${fresh&&!i?'new':''}"><time>${l[0]}</time><span><b>${l[1]}.</b> ${l[2]}</span></li>`).join('')}</ul>`;fresh=false};
 $('due').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel=+b.dataset.i;draw();const f=$('due').querySelector(`[data-i="${sel}"]`);if(f)f.focus({preventScroll:true})});
 $('who').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=C[sel];if(b.dataset.go)sel=+b.dataset.go;else if('later'in b.dataset){c.due=1;const n=C.findIndex(x=>x.due===0);if(n>=0)sel=n}else{c.log.unshift(['Just now',c.did[0],c.did[1]()]);c.st=c.to();c.next=c.then;c.due=c.at;c.done=fresh=true}draw();const f=$('who').querySelector('button');if(f)f.focus({preventScroll:true})});
 order.after.push(draw);order.on.push(draw);draw();
}
}
(()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*(3-2*t);
document.querySelectorAll('[data-was]').forEach(box=>{const k=box.dataset.was,b=document.querySelector(`[data-old="${k}"]`),o=document.createElement('button');let v=0,run=0,seen=false,t;
 o.type='button';o.className='was';o.hidden=true;o.setAttribute('aria-label','The old way. Press to see the new tool.');o.innerHTML=`<img src="img/was-${k}.webp" width="1950" height="1290" alt="" loading="lazy"><span>${box.dataset.say}<small>Redrawn from the real file. Names and numbers are changed.</small></span>`;box.append(o);b.hidden=false;
 const set=n=>{v=n;o.style.setProperty('--w',n);o.hidden=n>=1;b.textContent=n<.5?'Back to the new one':'See how it was'},go=(to,ms)=>{clearTimeout(t);cancelAnimationFrame(run);if(calm)return set(to);const a=v,s=performance.now(),f=n=>{const q=clamp((n-s)/ms,0,1);set(mix(a,to,smooth(q)));if(q<1)run=requestAnimationFrame(f)};run=requestAnimationFrame(f)};
 set(calm?1:0);o.onclick=()=>go(1,700);b.onclick=()=>v<.5?go(1,700):go(0,500);
 if(!calm)new IntersectionObserver((es,io)=>{const e=es[0];if(!seen&&e.isIntersecting&&e.intersectionRect.height>innerHeight*.42){seen=true;io.disconnect();t=setTimeout(()=>go(1,1300),1900)}},{threshold:[.1,.2,.3,.4,.5,.6,.7,.8,.9,1]}).observe(box)});
})();
