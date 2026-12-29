// The home page: one bed that answers five questions, two things to try, and a carousel
const tall=()=>innerWidth<=820||innerWidth<innerHeight,chaps=[...document.querySelectorAll('.chap')],N=chaps.length,WORK=[['Website','website'],['Quotes and prices','quotes'],['Stock','stock'],['Contacts','contacts'],['Analysis','analysis']];
const secs=s=>s<60?s+' s':Math.floor(s/60)+' min'+(s%60?' '+s%60+' s':'');

// ---------- the choices next to the bed: fabric and size
$('swatches').insertAdjacentHTML('beforeend',Object.entries(FAB).map(([n,f])=>`<span><input type="radio" name="fab" id="fab${n}" value="${n}" aria-label="${n}"${n===order.fabric?' checked':''}><label for="fab${n}" title="${n}"><i style="--a:${f.frame}"></i></label></span>`).join(''));
$('swatches').addEventListener('change',e=>{order.fabric=e.target.value;tell()});
const WIDE=['90 × 200','160 × 200','180 × 200','200 × 200'],zi=()=>{const i=WIDE.indexOf(order.size);return i<0?2:i};
$('bedsize').innerHTML=WIDE.slice(1).map((z,i)=>`<input type="radio" name="wide" id="wide${i}" value="${z}"${z===order.size?' checked':''}><label for="wide${i}">${z.slice(0,3)} cm</label>`).join('');
$('bedsize').addEventListener('change',e=>{order.size=e.target.value;tell()});
const cost=()=>{const i=zi(),m=five(LIST[order.bed][i]*order.k[order.bed]);return[PART.base[i],m,PART.topper[i],PART.base[i]+m+PART.topper[i]]};
{const f=()=>{$('bedsum').textContent=euro(cost()[3])};order.on.push(f);f()}

// ---------- your own visit, as the chart at stop five
const visit=()=>{const t=spent.slice(),m=Math.max(...t),n=t.indexOf(m);let k=0;t.forEach((v,i)=>{if(v<t[k])k=i});
 $('visit').innerHTML=m<4?'You only just got here, so there is little to count. Scroll back and it fills up.':`You spent the most time with <b>${WORK[n][0].toLowerCase()}</b>, ${secs(m)}. ${t[k]<m*.6?`The least with ${WORK[k][0].toLowerCase()}, ${secs(t[k])}. That is the page I would look at first.`:'The rest is close behind.'}`};
visit();

// ---------- the bed
{
 const view=$('view'),cv=$('bed'),wire=$('wire'),dot=$('dot'),dim=$('dim'),glow=$('glow'),stage=$('stage'),tagBox=$('tags');
 let bed=null;try{bed=window.makeBed(cv,Math.min(innerWidth,innerHeight)<700);if(bed)bed.scale=1}catch(e){console.warn(e)}
 // down feathers come out of the pillows
 const fluff=(x,y,n,wide=60,high=130)=>{if(calm)return;for(let i=0;i<n;i++){const f=document.createElementNS('http://www.w3.org/2000/svg','svg');f.setAttribute('viewBox','0 0 32 32');f.setAttribute('class','fluff');f.innerHTML='<path d="M3 29C3 13 13 3 29 3c0 16-10 25-24 24" fill="#fff"/><path d="M3 29L21 11" stroke="#cfcdc4" stroke-width="1.4" fill="none"/>';view.append(f);const a=(Math.random()-.5)*wide,u=high*(.5+Math.random()*.7),k=.5+Math.random()*.7,q=Math.random()*360,s=Math.random()<.5?-1:1,T=(dx,dy,r)=>`translate(${x-13+dx}px,${y-13+dy}px) rotate(${q+r*s}deg) scale(${k})`;f.animate([{transform:T(0,0,0),opacity:0},{transform:T(a,-u*.8,60),opacity:1,offset:.16,easing:'ease-in-out'},{transform:T(a*1.5+34*s,-u*.45,130),opacity:1,offset:.42,easing:'ease-in-out'},{transform:T(a*1.5-26*s,u*.1,70),opacity:1,offset:.7,easing:'ease-in-out'},{transform:T(a*1.9+20*s,u*.7,150),opacity:0}],{duration:2600+Math.random()*1900,delay:Math.random()*160,fill:'both'}).onfinish=()=>f.remove()}};
 if(!bed){view.classList.add('still');document.body.classList.add('plain');document.querySelector('#ready .lead').textContent='Every business has something that is missing or typed twice. Tell me yours.'}else{
 bed.paint(FAB[order.fabric],1);document.body.classList.add('alive');
 const O=bed.closed,rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),END=N-1;
 // one scene for each stop. A scene is a row of numbers: yaw, pitch, height looked at, background, box on the screen,
 // glued to the page, weight of the wide view (four) and of the chart (five), layer offsets, and the offsets the view makes room for
 const LIFT=[0,O[1],O[2]+.46,O[3]+.9,O[4]+.9],APART=[0,.32,.7,1.08,1.24],AIR=[0,.1,.26,.46,.62];
 const S=[[.6,.33,.56,'#e3e2dd'],[.5,.3,1,'#dfe0dc'],[.6,.34,.52,'#e4e1da'],[.5,.3,.9,'#dfe1db'],[.42,.62,.3,'#e2e0dc'],[.3,.24,1.1,'#dedfd9'],[-.6,.33,.52,'#e3e2dd']].map(v=>[...v.slice(0,3),...rgb(v[3])]),ROOM=[O,LIFT,O,APART,O,O,O];
 let cur=null,vel=[],prog=0,raw=0,yaw=0,vy=0,press=0,vp=0,hold=0,at=[0,0],aim=[0,0],on=false,drop=0,landed=false,last=0,visible=true,scene=null,drag=null,was='',drawn=0;
 // sc: the stop you are at. cam: the scene the bed is in. It changes only after the guests of the old scene have left
 let sc=0,cam=0,camT=0,cs=0,lab=0,own=1,wideEnd=0,pile=[],pileT=0,tallest=1,unit=5,fresh=true;
 const where=()=>{const c=innerHeight/2,m=chaps.map(x=>{const r=x.getBoundingClientRect();return r.top+r.height/2});let i=0;while(i<N-2&&m[i+1]<c)i++;const gap=m[i+1]-m[i],free=Math.min(gap,innerHeight*1.28);return i+clamp((c-m[i]-(gap-free)/2)/free,0,1)};
 // the free space next to the words; the bed is always scaled to fit it whole, and names need room on its right
 let R=[],edge=[];const room=()=>{const w=innerWidth,h=Math.min(innerHeight,$('svh').offsetHeight||innerHeight),H=cv.clientHeight,bar=$('bar').offsetHeight,phone=w<=820;edge=[];R=chaps.map((c,i)=>{if(i===END){const r=stage.getBoundingClientRect();return[r.left/w*2-1,r.right/w*2-1,-r.height/H,r.height/H]}const d=c.firstElementChild,L=d.getBoundingClientRect().left,t=d.offsetHeight,x=Math.max(18,L*.55),wide=[...d.children].reduce((m,e)=>Math.max(m,e.offsetWidth),0),low=h-(phone?bar:0)-14,b=tall()?[18,w-18,i?(phone?18:bar+18):t+14,i?low-t-44:low]:[L+wide+(i?64:24),Math.min(w-x,L+1300),bar+22,h-34],names=i>0&&i<4?(tall()?104:158):0;
  if(names){b[1]-=names;edge[i]=b[1]}if(i===5)b[2]+=tall()?34:44;if(i===2&&tall()){b[0]+=Math.max(26,(b[1]-b[0])*.1);b[3]-=26}return[b[0]/w*2-1,b[1]/w*2-1,1-b[3]/H*2,1-b[2]/H*2]})};room();addEventListener('resize',()=>{room();was='';start()});if(document.fonts)document.fonts.ready.then(room);
 // on a phone the bed lies above the words, on a sheet that ends just under it: the words slide away below its edge
 let low=0,over=null,edgeAt=0;const hello=document.querySelector('.open').firstElementChild,words=on=>{const o=on?smooth(clamp(1.8-scrollY/innerHeight*3.6,0,1)):1;if(o!==words.o){words.o=o;hello.style.opacity=o;hello.style.visibility=o?'':'hidden'}
  const v=on&&sc>0&&sc<END&&!o;if(v!==over)view.classList.toggle('over',over=v);const y=Math.round(low);if(v&&y!==edgeAt)view.style.setProperty('--low',(edgeAt=y)+'px')};

 // ---------- names with a thin line to the thing they belong to
 const pool=[];let rows=[];
 const tags=(list,o=1)=>{rows=list;while(pool.length<list.length){const e=document.createElement('p');tagBox.append(e);pool.push({e,h:''})}
  let d='',c='';pool.forEach((q,i)=>{const t=list[i];if(!t){if(q.o!==0)q.e.style.opacity=q.o=0;return}if(q.h!==t.h||q.c!==t.c){q.e.innerHTML=q.h=t.h;q.e.className=q.c=t.c||'';q.H=q.e.offsetHeight;q.W=q.e.offsetWidth}t.q=q;t.o=(t.o??1)*o});
  const put=(t,x,y)=>{const q=t.q;const v=t.o.toFixed(2);if(q.o!==v)q.e.style.opacity=q.o=v;q.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`},ring=(x,y)=>`M${x-3} ${y}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`;
  // beside: one column, never on top of each other
  for(const s of[1,-1]){const col=list.filter(t=>t.side===s).sort((a,b)=>(a.want??a.y)-(b.want??b.y));let y=-1e9,sum=0;for(const t of col){t.t=Math.max(t.want??t.y,y);y=t.t+t.q.H+(t.c?10:tall()?7:18);sum+=t.t-(t.want??t.y)}const m=col.length?sum/col.length:0;
   for(const t of col){const ty=t.t-m,x=t.to;t.b=ty+t.q.H/2;put(t,s>0?Math.min(x+10,innerWidth-8-t.q.W):Math.max(x-10-t.q.W,8),ty-t.q.H/2);if(t.o>.35){const k=x-s*Math.min(26,Math.abs(x-t.x)*.5);d+=`M${t.x.toFixed(1)} ${t.y.toFixed(1)}L${k.toFixed(1)} ${ty.toFixed(1)}H${x.toFixed(1)}`;c+=ring(t.x,t.y)}}}
  // above: a short post
  for(const t of list)if(t.side===0){put(t,t.x-t.q.W/2,t.y-t.q.H-(t.post??22)-4);if(t.post!==0&&t.o>.35){d+=`M${t.x.toFixed(1)} ${t.y.toFixed(1)}v${-(t.post??22)}`;c+=ring(t.x,t.y)}}
  wire.setAttribute('d',d);dot.setAttribute('d',c);wire.style.opacity=dot.style.opacity=o};
 // the corner of a layer that is furthest to the right
 const corner=(l,g)=>{const y=bed.base[l]+bed.offsets[l]+bed.heights[l]*(l===0?.62:.5);return[[-.9,1.02],[.9,1.02],[.9,-1.02],[-.9,-1.02]].map(c=>bed.project(c[0]*g,y,c[1])).sort((a,b)=>b[0]-a[0])[0]};
 const beside=(l,h,o=1)=>{const q=corner(l,bed.girth);return{h,x:q[0],y:q[1],to:edge[cs]+(tall()?6:22),side:1,o}};
 const says=t=>{const i=zi(),b=order.bed,g=(FIT.find(f=>order.size.startsWith(f[0]+' '))||[0,i?1:.55])[1],m=BOM[b],n=x=>String(+(x*g).toFixed(1));
  if(cs===1)return[beside(3,'<b>The topper</b>down, for softness'),beside(2,'<b>The mattress</b>springs and wool'),beside(0,'<b>The bed</b>frame, feet, headboard')];
  if(cs===2){const c=cost();return[beside(3,`<b>${euro(c[2])}</b>topper`),beside(2,`<b>${euro(c[1])}</b>mattress`),beside(0,`<b>${euro(c[0])}</b>bed`)]}
  if(cs===3)return[[0,`<b>−${n(m[1])} m</b>fabric`],[1,`<b>−${m[0]}</b>spring unit`+(m[0]>1?'s':'')],[2,`<b>−${n(m[2])} kg</b>wool`],[3,`<b>−${n(m[3])} kg</b>linen`]].map(([l,h],k)=>({...beside(l===1?0:l,h,smooth(clamp((t-land(l)-.12)/.4,0,1))),...(l===1?(()=>{const q=corner(1,bed.girth);return{x:q[0],y:q[1]}})():{})}));
  if(cs===4){const K=bed.crowdAt,few=K.length<15,up=(k,h,c)=>{const[x,z]=K[k]||[0,0],q=bed.project(x,1.12,z-.9);return{h,x:q[0],y:q[1],side:0,c:'m note',o:smooth(clamp((bed.crowd-.78-k*.012)/.12,0,1))}},you=bed.project(0,1.14,-1),list=[{h:'<b>You</b>call back today',x:you[0],y:you[1],side:0,c:'m note mine',post:tall()?20:34,o:smooth(clamp((bed.crowd-.3)/.2,0,1))}];
   const pick=(cx,cz)=>K.findIndex(q=>Math.abs(q[0]-cx*2.55)<.1&&Math.abs(q[1]+cz*3.25)<.1);return few?[...list,up(pick(1,2),'<b>12 January</b>send the quote')]:[...list,up(pick(-2,1),'<b>12 January</b>send the quote'),up(pick(2,1),'<b>15 January</b>ask for the fabric'),up(pick(0,3),'<b>February</b>say hello')]}
  if(cs===5)return spent.map((s,i)=>{const q=bed.project((i-2)*2.3,(1+tops[i])*.268+.02,0);return{h:`<b>${secs(s)}</b>${WORK[i][0].split(' ')[0]}`,x:q[0],y:q[1]-(tall()?2:8),side:0,post:0,c:i===spent.indexOf(Math.max(...spent))?'m mine':'m',o:smooth(clamp((t5-.15-i*.09)/.35,0,1))}});
  return[]};
 // stop two: how wide and how long
 const rule=(o,t)=>{if(o<.02){if(dim.getAttribute('d'))dim.setAttribute('d','');return[]}const g=bed.girth,a=bed.project(-.95*g,0,1.36),b=bed.project(.95*g,0,1.36),e=bed.project(.95*g+.34,0,1.02),f=bed.project(.95*g+.34,0,-1.02),tick=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1,u=-y/l*5,v=x/l*5;return`M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${p[0]-u} ${p[1]-v}l${u*2} ${v*2}M${q[0]-u} ${q[1]-v}l${u*2} ${v*2}`};
  dim.setAttribute('d',tick(a,b)+(tall()?'':tick(e,f)));dim.style.opacity=o;const m=(p,q,h,dx)=>({h,x:(p[0]+q[0])/2+dx,y:(p[1]+q[1])/2+46,side:0,post:0,c:'m'});const cm=order.size.split(' ')[0]+' cm';return tall()?[{h:cm,x:b[0]+34,y:b[1]+4,side:0,post:0,c:'m'}]:[m(a,b,cm,-26),m(e,f,'200 cm',34)]};
 const land=l=>[.75,1.15,1.6,2.15,2.5][l];

 // ---------- the carousel: one thing in front, large and awake, the others behind it
 let tops=[0,0,0,0,0],t5=0;
 let ring=0,pos=0,to=null,tw=null,front=0,rest0=0,hop=0,mine=false,puffT=0;const VIEW=[.6,.5,.75,.28,.55,.5,1.05,.45];
 const NEED=[['Beds','This tour was about a bed maker.','The same way of working fits other businesses. Pick one.',[]],
  ['Logistics','Parcels nobody can trace?','I would build one page that shows where every parcel is.',[[1,'<b>08:12</b>left Milan'],[1,'<b>14:40</b>Zurich'],[-1,'<b>17:05</b>at the door']]],
  ['Cafés','A café that guesses what to buy?','I would use last month’s sales to write tomorrow’s order.',[[1,'<b>Friday</b>240 cups',.62,.7],[-1,'<b>Order</b>18 l of milk',.86,.1]]],
  ['Apps','An app people give up on?','I would find the screen where they leave, and test a better one.',[[1,'<b>Screen 3</b>most leave here'],[-1,'<b>Test</b>A or B?']]],
  ['Factories','A factory that runs on paper?','I would show every order on one page, from cutting to delivery.',[[1,'<b>Order 118</b>being sewn',.62,.3],[-1,'<b>Order 119</b>waits for parts']]],
  ['Shops','A shop with three price lists?','I would keep one list, and every quote and price tag would use it.',[[1,'<b>1 list</b>shop, web, trade'],[-1,'<b>€89</b>the same everywhere']]],
  ['Fashion','Stock counted by hand?','I would let invoices and sales update the stock.',[[1,'<b>Size 42</b>3 left',.7,.3],[-1,'<b>Monday</b>order again']]],
  ['Numbers','Numbers nobody trusts?','I would test them on past years first, and say how sure we can be.',[[1,'<b>Next month</b>and how sure',.8,.72],[-1,'<b>Tested</b>on last year']]]];
 $('kind').innerHTML=NEED.map((q,i)=>`<button type="button" data-k="${i}">${q[0]}</button>`).join('');
 const face=w=>{front=w;const q=$('need');q.textContent=NEED[w][1];$('idea').textContent=NEED[w][2];[...$('kind').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===w));for(const e of[q,$('idea')]){e.classList.remove('sw');void e.offsetWidth;e.classList.add('sw')}};face(0);
 $('kind').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=NEED.length,k=+b.dataset.k,a=Math.round(pos);let v=((k-a)%n+n)%n;if(v>n/2)v-=n;to=a+v;tw=null;mine=true;if(ring<.5)face(k);start()});

 const TURN=.8,ease=u=>1-(1-clamp(u,0,1))**3;
 // the parts of the bed come down one after the other. The springs lie on the frame until the mattress covers them
 const settle=(t,when,up)=>O.map((o,i)=>t<when(i)?up[i]:i===1&&t<when(2)+.42?0:o);
 // the visit, counted in mattresses: every column grows out of its first one
 const count=()=>{const m=Math.max(...spent);unit=[2,5,10,15,20,30,60,120,300,600].find(u=>m/u<=(tall()?9:8))||900;pile=[];spent.forEach((v,i)=>{for(let j=0;j<Math.round(v/unit)||j<1;j++)pile.push({i,j,t:j?.2+i*.1+j*.09:-9})});tallest=Math.max(...pile.map(q=>q.j+1));$('unit').textContent=`One mattress is ${secs(unit)}.`;visit()};
 let sway=0;
 function frame(now){
  if(!visible){on=false;return}requestAnimationFrame(frame);
  const gap=now-last,dt=clamp(gap/1000,0,.05);last=now;
  const p=where(),snap=!cur||calm;prog=p;if(snap||Math.abs(p-sc)>.56){const s=Math.round(p);if(s!==sc||!cur){sc=s;part.now=s-1;if(s===5)count()}}
  // the guests: other beds at stop four, the chart at stop five, the other businesses at the end
  if(!cur){cam=cs=sc;camT=now;lab=0;bed.crowd=0;bed.grow=0;own=sc===5?0:1;wideEnd=sc===END?1:0;ring=0;landed=false;if(sc!==5)pile=[]}
  const c0=bed.crowd,g0=bed.grow,w0=own;
  if(cam!==sc&&!(cam===4&&bed.crowd>0)&&!(cam===5&&bed.grow>0)&&!(cam===END&&wideEnd>0)){cam=sc;camT=now}
  const t=calm?99:cam===sc?(now-camT)/1000:0;
  bed.crowd=calm?+(sc===4):clamp(c0+(sc===4&&cam===4&&cur&&cur[11]>.6?dt*.8:sc===4?0:-dt*3.4),0,1);bed.crowdDim=.42;
  bed.grow=calm?+(sc===5):clamp(g0+(sc===5&&cam===5&&cur&&cur[12]>.3?dt*2.6:sc===5?0:-dt*3.6),0,1);if(!g0||sc!==5&&!bed.grow)pileT=now;
  own=calm?+(sc!==5):clamp(w0+(sc===5?-dt*3.4:cam!==5||bed.grow<.6?dt*2.6:0),0,1);
  // where everything should be
  const G=[...S[cam],...R[cam],+(cam===END),+(cam===4),+(cam===5),...(cam===1?LIFT:cam===3&&!calm?settle(t,land,APART):cam===0&&fresh&&!calm?settle(t,i=>.3+i*.17,AIR):O),...ROOM[cam]];
  if(cam===0&&t>2.4||cam)fresh=false;
  // and a soft way to get there: it starts slowly, ends slowly and never overshoots, however fast you scroll
  if(!cur||calm){cur=G.slice();vel=G.map(()=>0);if(fresh&&!calm&&cam===0)for(let i=0;i<5;i++)cur[13+i]=AIR[i]*(tall()?.6:1)}
  else cur=cur.map((x,i)=>{const w=i>12?8.5:6.2,d=x-G[i],e=Math.exp(-w*dt),k=(vel[i]+w*d)*dt;vel[i]=(vel[i]-w*k)*e;return G[i]+(d+k)*e});
  const fitTo=cur.slice(18,23),box5=cur.slice(6,10),far=i=>Math.abs(cur[i]-G[i]);
  const off=Math.max(far(0),far(1),far(6),far(7),far(8),far(9),far(11),far(12),cam===3?0:Math.max(far(15),far(16)));
  vp+=((hold-press)*170-vp*11)*dt;press+=vp*dt;if(press<.003)at=aim;else at=at.map((v,i)=>mix(v,aim[i],1-Math.exp(-dt*12)));if(!drag){vy+=(-raw*3.2-vy*3.4)*dt;raw+=vy*dt}const lim=TURN*Math.tanh(raw/TURN);yaw=calm?lim:mix(yaw,lim,1-Math.exp(-dt*22));
  const portrait=tall(),first=clamp(1-p*1.6,0,1),box=stage.getBoundingClientRect(),w4=clamp(cur[11],0,1),w5=clamp(cur[12],0,1);
  // the names come when the bed has arrived, and leave before it goes
  const l0=lab;if(cs!==cam||cs!==sc){lab=Math.max(0,lab-dt*8);if(!lab&&cam===sc)cs=sc}else lab=calm?1:clamp(lab+(off<(lab?.3:.05)?dt*3:-dt*8),0,1);
  sway=calm?0:mix(sway,cam===0&&t>2?1:0,1-Math.exp(-dt*1.6));
  let busy=cam!==sc||sway>.002||cam===3&&t<3.6||bed.crowd!==c0||bed.grow!==g0||own!==w0||lab!==l0;
  const wide=[.62,.89,1,1.11][zi()],dg=wide-bed.girth;bed.girth=calm||Math.abs(dg)<.0005?wide:bed.girth+dg*(1-Math.exp(-dt*7));if(Math.abs(dg)>.0005)busy=true;
  let{dist,sx,sy}=bed.fit(cur[0]+yaw,cur[1],cur[2],fitTo,box5);
  const cols=bed.crowdAt.length<15?1:2;for(const[w,g]of[[w4,{box:[cols*2.55+1.05,-3*3.25-1.3,1.1,.95]}],[w5,{box:[5.6,-1.05,1.05,Math.max(1.3,tallest*.268+.15)]}]])if(w>.001){const F=bed.fit(cur[0]+yaw,cur[1],cur[2],fitTo,box5,g);dist=mix(dist,F.dist,w);sx=mix(sx,F.sx,w);sy=mix(sy,F.sy,w)}
  bed.offsets=cur.slice(13,18);bed.dim=[0,0,0,0,0];bed.squash=[1,1,1,1,1];
  // stop five: the chart
  t5=calm?99:bed.grow?(now-pileT)/1000:0;
  if(pile.length&&bed.grow>0){if(sc===5){const mine=pile.filter(q=>q.i===4),n=Math.min(10,Math.round(spent[4]/unit));if(n>mine.length)pile.push({i:4,j:mine.length,t:t5})}
   const h=[0,0,0,0,0];bed.tower(pile.map(q=>{const e=smooth(clamp((t5-q.t)/.5,0,1));if(q.j)h[q.i]+=e;if(q.j&&e<1)busy=true;return[(q.i-2)*2.3+.02*Math.sin(q.j*2.4+q.i)*e,.02*Math.cos(q.j*1.7)*e,h[q.i]*.268*bed.grow]}));tops=h;if(t5<1.2)busy=true}else if(bed.pile)bed.tower([]);
  const wideView=Math.max(w4,w5*.6);bed.area=wideView>.004?{x:0,z:mix(0,w4>w5?-4.4:0,wideView),r:mix(2.1,9.4,wideView)}:null;
  // the end: one thing at a time stands in front, large and in full colour; the others wait behind it, smaller and paler
  if(sc!==END)landed=false;else if(!landed&&box.top+box.height*.5<innerHeight-(portrait?40:0))landed=true;
  wideEnd=calm?+(cam===END):clamp(wideEnd+(cam===END&&sc===END?dt*1.6:-dt*2.6),0,1);ring=calm?+(sc===END):cam===END&&landed?Math.min(1,ring+dt*.62):sc===END?ring:0;
  const e=smooth(wideEnd);bed.wide=e;bed.orbit=null;bed.self=own<1&&!e?[0,0,0,Math.max(.001,smooth(own)),0,0]:null;
  let show=[];
  if(e>0){busy=true;const n=bed.things+1,view=cur[0]+yaw;
   if(ring<1)rest0=now;
   if(!drag){if(to!=null){if(!tw||tw.b!==to)tw={a:pos,b:to,s:now,d:1500+260*Math.min(3,Math.abs(to-pos))};const u=calm?1:clamp((now-tw.s)/tw.d,0,1);pos=mix(tw.a,tw.b,smooth(u));if(u===1){to=tw=null;rest0=now}}else if(landed&&!calm&&!mine&&ring===1&&now-rest0>(front?4200:3000))to=Math.round(pos)+1}
   const G=portrait?{r:1.36,z:-1,f:1.25,w:.74,h:1.2}:{r:1.66,z:-1.05,f:1.35,w:.86,h:1.3},F=bed.fit(view,cur[1],cur[2],fitTo,box5,G);dist=mix(dist,F.dist,e);sx=mix(sx,F.sx,e);sy=mix(sy,F.sy,e);
   const sn=Math.sin(view),cs1=Math.cos(view),put=i=>{let v=((i-pos)%n+n)%n;if(v>n/2)v-=n;const a=v/n*Math.PI*2,g=smooth(clamp(1-Math.abs(v)/.92,0,1)),q=i?g*e:mix(1,g,e),[sr,sh]=bed.size[i],hero=Math.min(G.w/sr,G.h/sh),small=i?.3/Math.max(sr,sh*.55):.245,
    // they appear one after the other, from the middle outwards
    come=i?ease((ring*1.62-.12*(Math.abs(v)*2-(v>0?1:0)))/.62):1,
    // one passes on the right while the other leaves on the left, so they never meet
    r=G.r*(i?mix(.3,1,e):1),fly=4*q*(1-q)*e,x=mix(Math.sin(a)*r,0,q)+Math.sign(v)*.62*fly,z=mix(G.z+Math.cos(a)*r,G.f*e,q),s=(i?mix(small,hero,g)*e:mix(1,mix(small,hero*1.1,g),e))*Math.max(.001,come),up=calm?0:.03*(1+Math.sin(now*.0011+i*1.9))*(1-q);
    return[x*cs1+z*sn,(i?.02:0)*(1-q)+(up+.1*fly)*e,z*cs1-x*sn,s,view+VIEW[i]-(i===3?.75*Math.sin(a):v*.6)+(calm?0:.07*Math.sin(now*.0006)*g*(i?1:0))-(i?0:view*(1-e)+VIEW[0]*(1-e)),(1-q)*(.3+.22*(1-Math.cos(a))/2)*e,i===7?mix(.4,1,g):1]};
   bed.self=put(0);bed.orbit=Array.from({length:n-1},(_,i)=>put(i+1));const w=((Math.round(pos)%n)+n)%n;if(w!==front)face(w);
   // what I would build, written next to it
   const calmly=smooth(clamp(1-Math.abs(pos-Math.round(pos))*7,0,1))*(ring===1?1:0);if(w&&calmly>0){const me=bed.orbit[w-1],[sr,sh]=bed.size[w],half=sr*me[3]*.86;show=NEED[w][3].map(([side,h,f=1,fy],i)=>({h,side,f,fy,c:side<0?'note e':'note',o:calmly,want:0,me,half,sh,i}))}
   if(!calm&&calmly>.9&&(w===2||w===4)&&now-puffT>520){puffT=now;const me=bed.orbit[w-1],l=w===2?[(Math.random()-.5)*.08,.17,0]:[.17,.42,-.09],a=me[4],q=()=>bed.project(me[0]+me[3]*(Math.cos(a)*l[0]+Math.sin(a)*l[2]),me[1]+me[3]*l[1],me[2]+me[3]*(-Math.sin(a)*l[0]+Math.cos(a)*l[2]));frame.puff=q}}
  else{pos=0;to=tw=null;mine=false;rest0=now;if(front)face(0)}
  sy+=cur[10]*(1-(box.top+box.height/2)/cv.clientHeight*2);
  const bg='#'+cur.slice(3,6).map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');if(bg!==frame.bg)view.style.backgroundColor=document.body.style.backgroundColor=frame.bg=bg;
  scene={yaw:cur[0]+yaw+.05*Math.sin(now*.00045)*sway,pitch:cur[1],dist,ty:cur[2],sx,sy,bg,press:[at[0],at[1],press,.21]};
  const rest=!busy&&!drag&&!bed.painting&&Math.abs(vp)+Math.abs(press)<.0004&&Math.abs(yaw)+Math.abs(raw)<.002&&!first&&cur.every((v,i)=>Math.abs(v-G[i])<(i>2&&i<6?.4:.0006)),size=cv.clientWidth+'x'+cv.clientHeight;
  if(!(rest&&was===size)){bed.render(scene);drawn++;
   // the lowest point of what is drawn: on a phone the words disappear just below it
   if(portrait){const g=bed.girth,k=w5>.5?[5.5,1.1]:w4>.5?[3.6,1.2]:cs===2?[1.1*g,1.36]:[g,1.08];low=Math.max(...[-1,1].map(x=>bed.project(x*k[0],0,k[1])[1]))+(cs===2?22:12)}
  
   if(cs&&cs<END){const o=smooth(lab),m=cs===2?rule(o,t):rule(0,t);tags(o>0?[...says(t),...m]:[],o)}
   else{rule(0,0);tags(show.map(t=>{const{me,sh,side,i}=t,half=t.half*t.f,c=Math.cos(cur[0]+yaw),n=Math.sin(cur[0]+yaw),y=t.fy??[.74,.3,.52][i]*(side<0?.8:1),q=bed.project(me[0]+c*half*side,me[1]+sh*me[3]*y,me[2]-n*half*side),lim=side>0?box.right-(portrait?96:150):box.left+(portrait?96:150);return{...t,x:q[0],y:q[1],want:q[1],to:side>0?Math.min(q[0]+(portrait?14:54),lim):Math.max(q[0]-(portrait?14:54),lim)}}))}
   if(frame.puff){const q=frame.puff(),f=document.createElement('i');frame.puff=null;f.className='puff';f.style.cssText=`--x:${q[0]}px;--y:${q[1]}px;--d:${(Math.random()-.3)*34}px`;view.append(f);f.onanimationend=()=>f.remove()}}was=rest?size:'';if(portrait)for(const t of rows)if(t.o>.1&&t.b)low=Math.max(low,t.b+6);words(portrait);
  if(e>0){const l=e*(.9+.1*Math.cos((pos-Math.round(pos))*Math.PI*2)),q=bed.project(Math.sin(cur[0]+yaw)*1.35,.62,Math.cos(cur[0]+yaw)*1.35),k=(cur[7]-cur[6])*cv.clientWidth*.42;glow.style.transform=`translate(${(q[0]-k).toFixed(1)}px,${(q[1]-k).toFixed(1)}px)`;if(frame.k!==k)glow.style.width=glow.style.height=(frame.k=k)*2+'px';glow.style.opacity=l}else if(glow.style.opacity!=='0')glow.style.opacity=0;
  tune(gap)
 }
 // a slow computer gets a slightly coarser picture. If that does not make it faster, the browser itself is holding back
 // (Chrome shows 30 pictures a second on a low battery), and the picture stays sharp
 let pace=[],old=0;const tune=gap=>{if(old<0||gap>200)return;pace.push(gap);if(pace.length<60)return;const m=pace.sort((a,b)=>a-b)[30];pace=[];
  if(old){if(m>old*.88){bed.scale=Math.min(1,bed.scale/.8);old=-1}else old=0;return}
  if(m>24&&bed.scale>.6){old=m;bed.scale*=.8}};
 cv.addEventListener('webglcontextlost',()=>{view.classList.add('still')});
 var start=()=>{was='';if(!on&&visible){on=true;cur=null;raw=yaw=vy=press=vp=0;tw=to=null;last=performance.now();requestAnimationFrame(frame)}};
 order.on.push(()=>{bed.paint(FAB[order.fabric]);start()});part.tick=()=>{if(sc===5){visit();was=''}};
 const inview=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?inview.add(e.target):inview.delete(e.target));visible=inview.size>0;if(!visible)part.now=-1;else if(sc)part.now=sc-1;start()});chaps.forEach(c=>io.observe(c));
 const spot=e=>{const r=cv.getBoundingClientRect();return scene&&sc<4?bed.hit(e.clientX-r.left,e.clientY-r.top,scene):null};
 cv.addEventListener('pointermove',e=>{if(drag&&drag.pos!=null){pos=drag.pos-(e.clientX-drag.x)/150;cv.style.cursor='grabbing';return}
  if(ring>.5){hold=0;cv.style.cursor='grab';return}
  if(drag){const dx=e.clientX-drag.x;drag.far=Math.max(drag.far,Math.abs(dx));raw=clamp(drag.y+dx*.0052,-2.2,2.2);const n=e.timeStamp;if(n>drag.t){vy=mix(vy,clamp((e.clientX-drag.lx)*.0052/((n-drag.t)/1000),-2.4,2.4),.4);drag.t=n;drag.lx=e.clientX}}
  const h=spot(e);if(h){aim=h;hold=drag?(drag.far<8?.085:0):.035}else hold=0;was='';cv.style.cursor=drag?'grabbing':h?'pointer':'grab'});
 cv.addEventListener('pointerdown',e=>{if(e.button)return;was='';if(ring>.5){drag={x:e.clientX,pos};to=tw=null;mine=true;cv.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')e.preventDefault();return}const h=spot(e);if(h){aim=h;hold=.085;fluff(e.clientX,e.clientY,2)}raw=TURN*Math.atanh(clamp(yaw/TURN,-.98,.98));drag={x:e.clientX,y:raw,far:0,t:e.timeStamp,lx:e.clientX};cv.setPointerCapture(e.pointerId);vy=0;if(e.pointerType==='mouse')e.preventDefault()});
 const up=e=>{if(drag&&drag.pos!=null){const m=pos-drag.pos;to=Math.abs(m)<.04?Math.round(drag.pos)+1:Math.round(pos+Math.sign(m)*.2);drag=null;return}if(drag&&e.timeStamp-drag.t>80)vy=0;drag=null;hold=0};addEventListener('pointerup',up);addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{hold=0});
 window.__bed=()=>({fr:drawn,ring,pos,front,off:bed.offsets.slice(),yaw,raw,p:prog,sc,scene,scale:bed.scale,drawn,press,landed,crowd:bed.crowd,pile:pile.length,cs,cam,own,grow:bed.grow,lab,rows:rows.map(r=>r.h.replace(/<[^>]+>/g,' ').trim())});
 start()}
}

// ---------- the bar: which question you are at
{
 keep.h=1;save();
 const B=$('bar'),lis=[...$('steps').children],ids=['w1','w2','w3','w4','w5','more','about','ready'].map($),go=$('gNext');let now=-9;
 const look=()=>{const c=innerHeight*.55;let i=-1;ids.forEach((e,k)=>{if(e.getBoundingClientRect().top<=c)i=k});B.classList.toggle('on',scrollY>innerHeight*.5);if(i===now)return;now=i;const w=WORK[i];
  lis.forEach((l,k)=>{l.className=k===i?'now':'';l.firstChild.toggleAttribute('aria-current',k===i)});B.classList.toggle('end',i===7);
  $('gStep').textContent=w?w[0]:['My own projects','My background','And what do you need?'][i-5]||'Kutay Uysaler';$('gName').textContent=w?`Stop ${i+1} of 5`:['Two things to try','Where I worked and studied','Pick your business'][i-5]||'Data and growth analyst';
  go.textContent=w?'Open it':i<0?'Start the tour':'Write to me';go.className='btn go '+(i>4?'call':'fill');go.href=w?w[1]+'.html':i<0?'#w1':'https://www.linkedin.com/in/kutayuysaler'};
 addEventListener('scroll',look,{passive:true});addEventListener('resize',look);look();
}

// ---------- Delphi: real home prices, real tests
{
 const D={"New York":{"hist":[610.5,616.7,620.6,621.3,618.8,616.2,614.1,612.7,611.9,610.5,610.8,612.9,616.9,621.1,624.8,628.1,630.8,633.2,635.5,638.3,641.2,645.3,650.7,656.9,661.6,664.7,667.4,671.2,675.3,678.8,681.6,683.4,684.5,685.8,687.5,689.9,691.7,693.1,694.3,695.1,696.5,698.8,702.2,705.6,708.6,712.2,716.0,718.4],"pt":[720.2,721.6,722.6,723.3,723.9,725.1,726.8,728.9,731.1,733.6,737.0,740.7],"lo":[718.5,717.6,715.6,712.7,710.4,708.7,706.8,703.3,700.9,700.2,702.8,703.6],"hi":[721.8,725.7,729.7,733.9,737.7,741.7,747.5,755.4,762.6,768.6,772.8,779.7],"m":1.3,"n":2.8,"no":false},"Chicago":{"hist":[300.4,302.6,303.1,302.5,300.8,299.4,298.6,298.2,297.6,297.4,298.1,299.8,302.0,304.7,307.2,309.7,311.6,313.0,313.9,314.6,315.2,316.6,319.1,322.0,324.1,325.4,326.1,327.0,328.1,329.1,330.1,331.4,332.7,334.1,334.9,335.6,335.9,336.2,337.1,338.1,339.4,340.7,342.3,344.1,345.7,347.5,348.9,349.9],"pt":[350.7,351.4,352.3,353.3,354.8,356.3,358.0,359.6,361.2,362.8,364.3,365.5],"lo":[349.7,348.8,347.5,346.4,343.8,341.5,341.6,342.2,343.3,344.5,348.6,349.0],"hi":[351.7,354.0,357.2,360.4,366.1,371.8,375.2,378.0,380.0,382.1,380.8,382.7],"m":2.2,"n":2.8,"no":false},"Miami":{"hist":[434.0,443.5,450.5,454.8,456.4,457.3,458.3,459.4,460.0,460.3,460.9,462.5,465.1,468.7,472.5,476.2,479.2,482.1,485.1,487.8,490.3,492.3,494.4,496.5,498.2,498.8,499.0,499.0,499.0,498.6,497.6,496.8,496.1,495.4,493.4,490.7,487.5,484.3,480.7,477.7,475.7,474.7,474.0,473.5,473.4,473.6,473.9,473.7],"pt":[472.4,471.3,469.7,468.7,468.7,470.1,471.7,473.5,475.4,477.7,480.5,482.7],"lo":[471.0,468.1,460.5,454.5,445.9,440.7,437.4,432.7,423.4,428.9,435.9,442.3],"hi":[473.7,474.5,479.0,483.4,492.7,501.4,508.8,518.1,533.7,532.1,529.7,526.7],"m":4.0,"n":4.7,"no":false},"Austin":{"hist":[571.5,579.1,578.2,570.2,558.1,546.8,537.0,528.3,520.0,512.4,506.2,501.7,499.3,498.3,497.3,495.8,493.5,490.7,487.6,484.5,482.0,480.2,479.6,479.5,478.8,476.9,474.5,472.6,471.6,470.8,469.9,468.3,466.1,463.7,460.9,458.0,454.5,450.8,447.3,444.9,443.6,442.7,441.5,440.0,438.3,436.2,433.5,430.5],"pt":[430.5,430.5,430.5,430.5,430.5,430.5,430.5,430.5,430.5,430.5,430.5,430.5],"lo":[422.7,415.3,409.4,403.4,394.0,383.3,374.7,369.8,370.3,375.5,366.2,350.7],"hi":[438.5,446.2,452.7,459.4,470.3,483.5,494.6,501.2,500.4,493.5,506.0,528.5],"m":5.8,"n":5.8,"no":true}},tabs=$('city'),box=$('delphi'),say=$('delphiSay'),NS=Object.keys(D);
 let at='New York';const show=n=>{at=n;const d=D[n],W=Math.max(260,box.clientWidth||560),H=W<420?230:290,L=50,R=58,T=14,B=28,all=[...d.hist,...d.lo,...d.hi],step=[10,20,25,50,100].find(s=>(Math.max(...all)-Math.min(...all))/s<=4.6)||100,lo=Math.floor(Math.min(...all)/step)*step,hi=Math.ceil(Math.max(...all)/step)*step,m=d.hist.length,x=i=>L+(W-L-R)*i/(m+11),y=v=>T+(H-T-B)*(hi-v)/(hi-lo),P=(a,o)=>a.map((v,i)=>`${i?'L':'M'}${x(i+o).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  [...tabs.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===n));let g='';for(let v=lo;v<=hi;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#e6e5de"/><text x="${L-8}" y="${y(v)+5}" text-anchor="end">$${v}k</text>`;
  // the line of history starts in May 2022
  ['2023','2024','2025','2026','2027'].forEach((q,i)=>{const k=8+i*12;if(k<=m+11&&(W>420||i%2===0))g+=`<text x="${x(k)}" y="${H-6}" text-anchor="middle">${q}</text>`});
  const J=[d.hist[m-1]],f=[...J,...d.pt],lw=[...J,...d.lo],up=[...J,...d.hi],end=d.pt[11],band=P(up,m-1)+lw.map((v,i)=>[v,i]).reverse().map(([v,i])=>`L${x(i+m-1).toFixed(1)} ${y(v).toFixed(1)}`).join('')+'Z';
  box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Home prices in ${n}: ${Math.round(d.hist[0])} thousand dollars in May 2022, ${Math.round(d.hist[m-1])} thousand in April 2026. ${d.no?'No forecast, only a range':'Forecast'} for April 2027: ${Math.round(d.lo[11])} to ${Math.round(d.hi[11])} thousand.">${g}<path d="${band}" fill="#a5472a" opacity=".15"/><path d="${P(d.hist,0)}" fill="none" stroke="#22241f" stroke-width="2.2" stroke-linejoin="round"/><path d="${P(f,m-1)}" fill="none" stroke="#a5472a" stroke-width="2.2" ${d.no?'stroke-dasharray="3 6"':''}/><circle cx="${x(m+11)}" cy="${y(end)}" r="4" fill="#a5472a"/><text x="${x(m+11)+10}" y="${y(end)+5}" style="font-weight:600;fill:#22241f">$${Math.round(end)}k</text></svg><div class="key"><span><i style="border-color:#22241f"></i>Real prices</span><span><i style="border-color:#a5472a;${d.no?'border-top-style:dotted':''}"></i>${d.no?'“Nothing changes”':'Forecast'}</span><span><i style="border:0;height:10px;background:#a5472a26"></i>8 times in 10 it lands here</span></div>`;
  say.innerHTML=d.no?`<b>Delphi says no.</b> It tested its methods on the past, and the best one did not beat the simple guess “nothing changes”. So it shows a range and claims no more than that.`:`<b>Delphi says yes.</b> Tested on the past, it missed by ${d.m}% on average. The simple guess “nothing changes” missed by ${d.n}%. So this forecast has earned its place.`};
 tabs.innerHTML=NS.map(n=>`<button type="button">${n}</button>`).join('');tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.textContent)});show(at);let wide=innerWidth;addEventListener('resize',()=>{if(innerWidth!==wide){wide=innerWidth;show(at)}});
}

// ---------- Plotline: the app's own rule, as a night sky. The more notes agree, the fuller the moon
{
 const box=$('plot'),sky=$('pl-sky'),rows=[...$('pl-notes').children],steps=[...$('pl-sure').children],F=$('pl-found'),cv=$('pl-gl'),name=sky.firstElementChild,L=rows.map(r=>!r.classList.contains('ok')),on=L.map(()=>true),lit=[1,1,1,1,1];
 const patternStrength=(events,counterEvidence)=>events<=1?'insufficient':events===2?(counterEvidence?'insufficient':'tentative'):events===3?(counterEvidence?'tentative':'emerging'):counterEvidence?'emerging':'recurring';
 // late 0 to 4 times: without and with the note that says he was on time
 const A=[[['No notes, no answer.','There is nothing about Daniel yet.'],['Nothing says so.','The only note says he was on time.']],[['Once is not a pattern.','He was late one time.'],['No reason to say so.','He was late once and on time once.']],[['Maybe.','He was late twice. That can still be coincidence.'],['Too early to say.','He was late twice and on time once.']],[['It looks that way.','He was late three times. A pattern is forming.'],['Possibly.','He was late three times and on time once.']],[['So far, yes.','He was late in all four notes.'],['Often, but not always.','He was late four times and on time once.']]];
 const wide=matchMedia('(min-width:821px)'),TH=[202,142,90,38,-22].map(d=>d*Math.PI/180),TILT=.5,ROLL=-.1;
 let hand=false,timer=0,full=.72,ph=.72,M=[0,0,1],H=0,W=0,Hh=0,pts=[],rip=[0,0,99],paint=()=>{};
 const draw=()=>{const n=on.filter((o,i)=>o&&L[i]).length,c=+on.some((o,i)=>o&&!L[i]),a=A[n][c],k=['insufficient','tentative','emerging','recurring'].indexOf(patternStrength(n,!!c));full=n+c?[.13,.42,.72,1][k]:0;
  rows.forEach((r,i)=>r.firstChild.setAttribute('aria-pressed',on[i]));steps.forEach((s,i)=>s.classList.toggle('at',i===k));
  if(F.children[1].textContent!==a[0])F.innerHTML=`<p class="pl-ask">Is Daniel always late?</p><p class="pl-ans">${a[0]}</p><p class="pl-why">${a[1]}</p>`;
  $('pl-gap').textContent=n?'why he was late.':c?'what happens next time.':'everything.';if(calm){ph=full;on.forEach((o,i)=>lit[i]=+o);paint()}};
 const drop=i=>{if(!calm)rip=[pts[i]?pts[i][0]:M[0],H+(Hh-H)*(wide.matches?.34:.12),0]};
 rows.forEach((r,i)=>{r.innerHTML=`<button type="button" aria-pressed="true">${r.innerHTML}</button>`;r.firstChild.addEventListener('click',()=>{hand=true;clearInterval(timer);on[i]=!on[i];drop(i);draw()})});
 $('hint').textContent='Each light is a note. Touch one to take it away.';
 // where the moon hangs, where its lights are, and where the water starts
 const place=()=>{const b=box.getBoundingClientRect(),s=sky.getBoundingClientRect(),d=wide.matches;W=b.width;Hh=b.height;const R=d?Math.min(s.width*.152,s.height*.182,132):Math.min(s.width*.22,82),q=R*(d?2.42:1.98),x=s.left-b.left+s.width*(d?.52:.5),y=s.top-b.top+(d?s.height*.415:172);M=[x,y,R];H=d?s.top-b.top+s.height*.815:y+R*1.98;
  pts=TH.map(a=>{const u=Math.cos(a)*q,v=Math.sin(a)*q*TILT;return[x+u*Math.cos(ROLL)-v*Math.sin(ROLL),y+u*Math.sin(ROLL)+v*Math.cos(ROLL)]});
  rows.forEach((r,i)=>{const up=i===0||i===4;r.classList.toggle('up',up);r.style.transform=d?`translate(${pts[i][0]-(s.left-b.left)+(i===0?-26:i===4?30:0)}px,${pts[i][1]-(s.top-b.top)}px)${up?' translateY(-100%) translateY(44px)':''}`:''});name.style.left=x-(s.left-b.left)+'px';name.style.top=y-(s.top-b.top)-R*(d?1.21:1)-(d?14:18)+'px'};
 box.classList.add('live');place();
 const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
 if(gl){
  const FS=`precision highp float;uniform vec2 S,mo;uniform float k,T,ph,H,q;uniform vec3 M,rp;uniform vec3 N[5];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float star(vec2 p,float c,float d){vec2 g=floor(p/c),f=fract(p/c)-.5;float r=h1(g);if(r<d)return 0.;vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.7;float tw=.55+.45*sin(T*(.5+r*1.7)+r*60.);return smoothstep(1.5/c*(.5+h1(g+1.7)),0.,length(f-o))*tw*(.35+.65*h1(g+5.));}
vec3 heaven(vec2 p,float soft){float y=p.y/H;vec3 c=mix(vec3(.016,.027,.062),vec3(.036,.098,.142),smoothstep(-.1,1.,y));
 vec2 u=(p+mo*14.)/S.y*1.7;float a=fb(u*1.1+vec2(T*.008,0.)),b=fb(u*1.7+a*1.9+vec2(-T*.012,T*.005)),w=fb(u*2.9+b*2.2);
 c+=vec3(.05,.27,.32)*pow(b,2.4)*1.45*smoothstep(.0,.55,y);c+=vec3(.24,.13,.36)*pow(a*w,1.35)*1.55;c+=vec3(.62,.38,.5)*pow(max(w-.42,0.),2.)*1.5*b;
 float g=length((p-M.xy)*vec2(1.,1.1))/M.z;c+=mix(vec3(.18,.44,.5),vec3(.86,.68,.6),.35+.4*ph)*exp(-g*.72)*(.1+.42*ph);
 float hz=exp(-pow((p.y-H)/(S.y*.085),2.)),ex=exp(-pow((p.x-M.x-M.z*1.2)/(M.z*4.6),2.));c+=vec3(1.,.4,.2)*hz*ex*.34+vec3(.1,.32,.38)*hz*.32;
 return c;}
vec4 ring(vec2 p,float sz){float cr=cos(${ROLL}),sr=sin(${ROLL});vec2 v=mat2(cr,-sr,sr,cr)*(p-M.xy)/(M.z*q);vec2 e=vec2(v.x,v.y/${TILT});float r=length(e),th=atan(e.y,e.x),z=e.y*q*sqrt(1.-${TILT*TILT});if(sz>z)return vec4(0.);
 float px=1./(M.z*q*mix(${TILT},1.,abs(e.x)/max(r,.001))),l=smoothstep(1.4*px,0.,abs(r-1.))*.55,du=exp(-pow((r-1.)/.05,2.)),dg=h1(floor(vec2((th+T*.018)*150.,(r-1.)*90.)));l+=du*smoothstep(.86,1.,dg)*(.5+.5*sin(T*2.+dg*400.))*.7+du*.075;l+=exp(-pow((r-1.24)/.006,2.))*.09+exp(-pow((r-.8)/.05,2.))*.02;
 float fr=.42+.58*smoothstep(-1.,1.,e.y);return vec4(mix(vec3(.55,.82,.86),vec3(1.,.84,.76),.5+.5*sin(th+.6)),l*fr);}
void main(){vec2 p=vec2(gl_FragCoord.x/k,S.y-gl_FragCoord.y/k);vec3 c;vec3 moonc=vec3(1.,.93,.85);
 if(p.y<H){c=heaven(p,0.);vec2 s=p+mo*22.;float st=star(s,34.,.72)*.55+star(s+91.,67.,.6)*.9+star(p+mo*40.+17.,150.,.5)*1.25;c+=vec3(.86,.93,1.)*st*(1.-.5*smoothstep(.7,1.,p.y/H));
  vec2 m=(p-M.xy)/M.z;float d=length(m);float sz=-9.;float psi=acos(clamp(2.*ph-1.,-1.,1.));vec3 Li=normalize(vec3(sin(psi),-.16*sin(psi),cos(psi)));
  float side=.5+.5*dot(normalize(m+1e-4),normalize(vec2(sin(psi)+1e-3,-.16)));side=mix(side,1.,smoothstep(.6,1.,ph));
  c+=moonc*exp(-max(d-1.,0.)*4.2)*.62*ph*side*step(1.,d)+vec3(.5,.62,.86)*exp(-max(d-1.,0.)*1.5)*.13*(.3+ph)*step(1.,d);
  float aa=1.5/(M.z*k);float in1=smoothstep(1.+aa,1.-aa,d);
  if(in1>0.){float zz=sqrt(max(1.-d*d,0.));sz=in1>.5?zz:-9.;vec3 n=vec3(m,zz);float ro=T*.02;vec3 b=vec3(n.x*cos(ro)+n.z*sin(ro),n.y,n.z*cos(ro)-n.x*sin(ro));
   float a=fb(b.xy*2.1+b.z*1.3+5.),e=fb(b.xy*5.+b.z*4.+a*2.4),v=fb(b.yx*9.+e*3.);float l=dot(n,Li),day=smoothstep(-.06,mix(.5,.16,smoothstep(.8,1.,ph)),l);
   vec3 ir=.5+.5*cos(6.283*(vec3(0.,.22,.46)+a*.55+zz*.62+b.y*.18+.1));vec3 al=mix(vec3(.95,.89,.86),vec3(.74,.67,.77),smoothstep(.36,.66,a))*(.84+.32*e);vec3 na=mix(mix(vec3(1.05,.99,.93),vec3(1.16,.84,.94),smoothstep(.32,.58,a)),vec3(.86,.88,1.12),smoothstep(.42,.72,fb(b.yx*1.7+e+2.)+.22*(1.-zz)));na=mix(na,vec3(.84,1.02,1.04),.45*smoothstep(.5,.75,fb(b.xy*1.4+9.)));al=mix(vec3(dot(al,vec3(.333))),al,.35)*na*(.94+.12*ir);al+=(v-.45)*.1;
   vec3 nt=vec3(.022,.05,.082)+ir*vec3(.03,.05,.065)*(.3+e);float fr=pow(1.-zz,2.6);nt+=vec3(.22,.52,.6)*fr*.55;
   vec3 mc=mix(nt,al*vec3(1.1,1.,1.)*(.4+1.12*day),day);mc+=vec3(1.,.42,.24)*exp(-pow((l-.04)/.13,2.))*.2*smoothstep(0.,.3,ph)*(1.-smoothstep(.93,1.,ph));mc+=vec3(1.,.9,.86)*pow(max(dot(n,normalize(Li+vec3(0.,0.,1.))),0.),42.)*.2*day+vec3(1.,.9,.84)*fr*day*.32;c=mix(c,mc,in1);}
  vec4 r=ring(p,sz);c+=r.rgb*r.a;
  for(int i=0;i<5;i++){float dd=length(p-N[i].xy),o=N[i].z,br=.86+.14*sin(T*1.3+float(i)*2.1);vec3 bc=i==4?vec3(.36,.86,.9):vec3(1.,.44,.24);c+=bc*(exp(-dd*dd/220.)*.75+26./(26.+dd*dd)*.55+exp(-dd/30.)*.2)*o*br;c+=mix(vec3(1.),bc,.12)*smoothstep(5.4,3.6,dd)*o;float fl=exp(-abs(p.y-N[i].y)*1.1)*exp(-abs(p.x-N[i].x)/17.);c+=bc*fl*o*.55;c=mix(c,vec3(.4,.53,.6),smoothstep(1.2,.2,abs(dd-4.6))*(1.-o)*.8);}
 }else{float y=(p.y-H)/max(S.y-H,1.),D=p.y-H,z=1./(D/150.+.07);float e=0.;if(rp.z<6.){vec2 v=(p-rp.xy)*vec2(1.,4.4);float l=length(v);e=sin(l*.105-rp.z*8.)*exp(-pow((l-rp.z*122.)/62.,2.))*exp(-rp.z*.62);}
  float w1=ns(vec2(p.x*.011+T*.11,z*3.4+T*.32)),w2=ns(vec2(p.x*.034-T*.16,z*9.+T*.62));float dx=((w1-.5)*34.+(w2-.5)*13.)*(.3+D/120.)+e*26.;
  vec2 mp=vec2(p.x+dx,H-D*1.05-abs(e)*6.);c=heaven(mp,1.)*mix(.72,.2,smoothstep(0.,.8,y))*vec3(.8,.95,1.05);
  float wi=M.z*(.3+D/M.z*.62),gx=exp(-pow((p.x+dx*.8-M.x)/wi,2.)),lg=log(1.+D/24.),fx=p.x/(17.+D*.2),sk=smoothstep(.5,.92,ns(vec2(fx+T*.11,lg*30.-T*1.5))*.62+ns(vec2(fx*2.1-T*.17,lg*47.-T*2.1+9.))*.5+e*.35)*1.5+.07;float fade=exp(-D/(S.x>820.?S.y*.17:52.));c+=moonc*gx*sk*(.04+.86*ph*ph)*fade;
  for(int i=0;i<5;i++){vec3 bc=i==4?vec3(.36,.86,.9):vec3(1.,.44,.24);c+=bc*exp(-pow((p.x+dx-N[i].x)/(5.+D*.11),2.))*(.25+sk)*N[i].z*.3*exp(-D/(S.y*.09));}
  c+=mix(vec3(.5,.82,.88),moonc,.4)*max(e,0.)*.3;c+=vec3(1.,.62,.44)*exp(-D/2.2)*.22*exp(-pow((p.x-M.x-M.z*1.2)/(M.z*4.4),2.))+vec3(.4,.7,.76)*exp(-D/1.6)*.12;}
 float rd=S.x>820.?mix(.5,1.,smoothstep(.2,.46,p.x/S.x)):mix(1.,.62,smoothstep(H,H+130.,p.y));c*=rd;c=1.-exp(-c*1.28);c=pow(c,vec3(.95));c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.016;gl_FragColor=vec4(c,1.);}`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);
  if(gl.getProgramParameter(P,gl.LINK_STATUS)){gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
   const U=n=>gl.getUniformLocation(P,n),u={};['S','mo','k','T','ph','H','q','M','rp','N'].forEach(n=>u[n]=U(n));let sc=1,seen=false,last=0,T=40,slow=0,mx=0,my=0,tx=0,ty=0,raf=0;
   const size=()=>{place();const d=Math.min(devicePixelRatio||1,wide.matches?1.5:2),m=wide.matches?1.9e6:9e5;sc=Math.min(d,Math.sqrt(m/(W*Hh)))*(size.k||1);cv.width=Math.round(W*sc);cv.height=Math.round(Hh*sc);gl.viewport(0,0,cv.width,cv.height)};
   paint=()=>{gl.uniform2f(u.S,W,Hh);gl.uniform2f(u.mo,mx,my);gl.uniform1f(u.k,sc);gl.uniform1f(u.T,T);gl.uniform1f(u.ph,ph);gl.uniform1f(u.H,H);gl.uniform1f(u.q,wide.matches?2.42:1.98);gl.uniform3fv(u.M,M);gl.uniform3fv(u.rp,rip);gl.uniform3fv(u.N,pts.flatMap((p,i)=>[p[0],p[1],lit[i]]));gl.drawArrays(gl.TRIANGLES,0,3)};
   const tick=now=>{raf=0;if(!seen)return;const dt=Math.min((now-last)/1000,.05);if(last&&now-last>30&&now-last<200){if(++slow>40&&(size.k||1)>.5){size.k=(size.k||1)*.8;slow=0;size()}}else slow=Math.max(0,slow-1);last=now;T+=dt;rip[2]+=dt;ph+=(full-ph)*(1-Math.exp(-dt*2.1));on.forEach((o,i)=>lit[i]+=(+o-lit[i])*(1-Math.exp(-dt*3.4)));mx+=(tx-mx)*dt*2;my+=(ty-my)*dt*2;paint();raf=requestAnimationFrame(tick)};
   size();paint();box.classList.add('gl');new ResizeObserver(()=>{size();paint()}).observe(box);
   if(!calm){new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;last=0;if(seen&&!raf)raf=requestAnimationFrame(tick)},{rootMargin:'60px'}).observe(box);box.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}})}
   cv.addEventListener('webglcontextlost',()=>{seen=false;box.classList.remove('gl')})}
 }
 addEventListener('resize',place);document.fonts&&document.fonts.ready.then(place);
 // the notes light up one after another when the section comes into view; the last one, on time, pulls the moon back
 if(!calm&&box.getBoundingClientRect().top>innerHeight*.6){on.fill(false);on[0]=true;lit.fill(0);ph=0;draw();new IntersectionObserver((es,io)=>{if(!es[0].isIntersecting)return;io.disconnect();let i=1;timer=setInterval(()=>{if(hand||i>4)return clearInterval(timer);on[i]=true;drop(i++);draw()},1700)},{threshold:.4}).observe(box)}
}
