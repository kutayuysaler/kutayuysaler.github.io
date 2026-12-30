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

// ---------- two small helpers for the drawn scenes below
const program=(gl,fs)=>{const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null;gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);return P},uniforms=(gl,P,l)=>Object.fromEntries(l.map(n=>[n,gl.getUniformLocation(P,n)]));

// ---------- Delphi: real home prices as a mountain ridge. You guess next year with the sun, then the real year rises
{
 const D={"New York":{"h":[610.5,616.7,620.6,621.3,618.8,616.2,614.1,612.7,611.9,610.5,610.8,612.9,616.9,621.1,624.8,628.1,630.8,633.2,635.5,638.3,641.2,645.3,650.7,656.9,661.6,664.7,667.4,671.2,675.3,678.8,681.6,683.4,684.5,685.8,687.5,689.9],"a":[691.7,693.1,694.3,695.1,696.5,698.8,702.2,705.6,708.6,712.2,716.0,718.4],"p":[692.5,694.8,697.0,699.4,702.1,705.3,708.6,711.5,714.6,718.2,722.5,726.8],"l":[690.7,690.6,688.4,688.9,687.7,688.4,690.1,690.7,690.7,691.7,693.7,696.3],"u":[694.4,699.0,705.8,710.1,716.8,722.6,727.5,733.0,739.3,745.7,752.5,758.6],"no":false,"n":{"pt":741,"lo":704,"hi":780,"no":false}},"Miami":{"h":[434.0,443.5,450.5,454.8,456.4,457.4,458.3,459.4,460.0,460.3,460.9,462.4,465.1,468.7,472.5,476.2,479.2,482.1,485.1,487.8,490.3,492.3,494.4,496.5,498.2,498.8,499.0,499.0,499.1,498.6,497.6,496.8,496.1,495.4,493.4,490.7],"a":[487.5,484.2,480.6,477.7,475.7,474.7,474.0,473.5,473.4,473.6,473.9,473.7],"p":[488.6,486.9,485.5,484.4,483.4,482.7,482.6,482.9,483.6,484.5,485.6,486.9],"l":[487.1,483.6,475.6,470.5,461.0,452.6,447.6,441.3,434.4,439.5,445.8,452.7],"u":[490.1,490.2,495.6,498.7,506.9,514.8,520.4,528.4,538.4,534.0,529.0,523.6],"no":false,"n":{"pt":483,"lo":442,"hi":527,"no":false}},"San Francisco":{"h":[1265.8,1266.7,1253.8,1229.6,1201.2,1178.1,1161.3,1148.8,1134.2,1121.8,1112.8,1111.0,1113.2,1118.2,1125.2,1133.2,1140.8,1146.2,1147.6,1145.6,1141.1,1138.6,1144.0,1155.8,1168.5,1174.6,1176.7,1175.3,1173.5,1170.6,1170.4,1171.6,1171.8,1170.5,1167.3,1163.0],"a":[1155.6,1145.8,1137.3,1130.6,1128.4,1129.4,1133.3,1138.6,1141.7,1143.9,1145.0,1145.5],"p":[1168.6,1174.3,1180.0,1185.6,1191.4,1197.1,1202.9,1208.7,1214.5,1220.4,1226.3,1232.2],"l":[1158.4,1154.3,1149.9,1145.8,1138.0,1126.0,1124.9,1121.3,1116.7,1120.0,1129.0,1127.6],"u":[1178.9,1194.6,1210.8,1226.9,1247.2,1272.7,1286.3,1302.9,1320.9,1329.8,1332.0,1346.5],"no":false,"n":{"pt":1146,"lo":1008,"hi":1301,"no":true}},"Denver":{"h":[621.8,627.7,627.3,621.8,613.8,607.4,602.6,598.7,594.3,590.6,587.6,586.0,586.2,588.1,590.7,593.5,595.8,597.6,598.3,598.4,598.0,597.9,598.3,599.5,600.2,599.9,599.3,599.2,599.9,600.6,601.6,602.4,602.5,600.9,597.4,593.4],"a":[589.4,586.1,583.6,582.4,582.3,582.9,583.4,583.7,583.1,581.5,578.7,575.1],"p":[593.4,593.4,593.4,593.4,593.4,593.4,593.4,593.4,593.4,593.4,593.4,593.4],"l":[585.1,577.7,573.2,562.7,552.9,550.1,544.7,538.9,532.2,527.3,521.5,516.2],"u":[601.8,609.6,614.4,625.9,636.9,640.1,646.5,653.5,661.6,667.9,675.2,682.1],"no":true,"n":{"pt":575,"lo":509,"hi":650,"no":true}}},CITY=Object.keys(D),box=$('more'),view=$('de-view'),cv=$('de-gl'),play=$('de-play'),tem=$('de-tem'),N=512;
 const usd=k=>'$'+(Math.round(k)*1000).toLocaleString('en-US'),usk=k=>'$'+Math.round(k).toLocaleString('en-US')+'k',off=(a,b)=>Math.abs(a-b)/b*100,wide=matchMedia('(min-width:821px)');
 play.innerHTML=`<p class="de-q">It is April 2025. Where will <b id="de-c"></b> prices be in a year?</p><div class="de-tabs" id="de-tabs" role="group" aria-label="City">${CITY.map(c=>`<button type="button">${c}</button>`).join('')}</div><div class="de-pans"><div class="de-pan" id="de-ask"><label for="de-in">Your guess <output id="de-out"></output></label><input type="range" id="de-in" min="-15" max="15" step=".5" value="0"><button type="button" id="de-go">See what happened</button></div><div class="de-pan" id="de-ans" aria-live="polite"></div></div>`;
 view.insertAdjacentHTML('beforeend',`<svg class="de-lines" aria-hidden="true"><path class="de-flat"/><path class="de-pt"/><path class="de-real"/><path class="de-past"/></svg><p class="de-l"></p><p class="de-l mid"></p><p class="de-l mid de-tip off"></p><p class="de-l r y"></p><p class="de-l r"></p><p class="de-l r d"></p><p class="de-l r n"></p><p class="de-l mid">Drag the sun</p><p class="de-l mid">Delphi’s range</p><div class="de-sun" id="de-sun"></div>`);
 const [pFlat,pPt,pReal,pPast]=view.querySelectorAll('path[class^=de-]'),[l0,lN,tip,lY,lR,lD,lF,lH,lB]=view.querySelectorAll('.de-l'),sun=$('de-sun'),inp=$('de-in'),tabs=[...$('de-tabs').children],ask=$('de-ask'),ans=$('de-ans');
 let at=CITY[0],d=D[at],guess=0,shown=false,moved=false,wipe=0,sy=0,W=0,Hh=0,V={},x0=0,xN=0,xE=0,G=0,U=1,cy=0,dirty=true,far=null,wake=()=>{};const cur=new Float32Array(N),px=new Uint8Array(N*16);
 // a little noise for the parts of the mountains that carry no data
 const rnd=k=>{const v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)},n1=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return rnd(i+s*57.3)*(1-u)+rnd(i+1+s*57.3)*u},peaks=(x,s)=>{let v=0,a=.5;for(let o=0;o<6;o++){v+=a*(1-Math.abs(2*n1(x,s+o)-1));a*=.5;x*=2.07}return v};
 const last=()=>d.h[35],Y=v=>cy-(v/last()-1)*100*U,mx=i=>x0+(xN-x0)*i/35,at1=(a,f)=>{const i=Math.max(0,Math.min(a.length-2,Math.floor(f)));return a[i]+(a[i+1]-a[i])*Math.max(0,Math.min(1,f-i))};
 const real=()=>[last(),...d.a],BX=()=>xN+wipe*(xE-xN)*1.02;
 // the height of the front ridge at x: the past is data, the future is data only once it is shown
 const want=x=>{if(x<x0)return Y(d.h[0])+(x0-x)*.16+(peaks(x*.011,3)-.62)*46*Math.min(1,(x0-x)/50);if(x<=xN)return Y(at1(d.h,(x-x0)/(xN-x0)*35));
  if(shown&&x<BX()+2){if(x<=xE)return Y(at1(real(),(x-xN)/(xE-xN)*12));return Y(d.a[11])+(x-xE)*.2+(peaks(x*.011,5)-.62)*46*Math.min(1,(x-xE)/50)}
  if(shown&&wipe>=1)return Y(d.a[11])+(x-xE)*.2+(peaks(x*.011,5)-.62)*46*Math.min(1,(x-xE)/50);
  const e=Math.max(0,x-xN-15);return cy+(G+26-cy)*(1-Math.exp(-e/30))+(peaks(x*.03,8)-.6)*22*Math.min(1,e/20)};
 const col=i=>i/(N-1)*W,curAt=x=>{const u=Math.max(0,Math.min(N-1.001,x/W*(N-1))),i=Math.floor(u);return cur[i]+(cur[i+1]-cur[i])*(u-i)};
 const put=(r,c,i,y)=>{const v=Math.max(0,Math.min(65535,Math.round(y/Hh*65535))),o=(r*N+i)*4+c;px[o]=v>>8;px[o+1]=v&255};
 const size=()=>{const b=box.getBoundingClientRect(),s=view.getBoundingClientRect(),w=wide.matches;W=b.width;Hh=b.height;V={l:s.left-b.left,t:s.top-b.top,w:s.width,h:s.height};x0=V.l;xE=V.l+V.w-(w?148:58);xN=x0+(xE-x0)*(w?35/47:.66);G=V.t+V.h+(w?14:10);cy=V.t+V.h*(w?.56:.55);U=V.h*(w?.86:.8)/32;
  far=[[],[]];for(let i=0;i<N;i++){const x=col(i),q=x/W,m=Math.exp(-Math.pow((q-(w?.475:.36))/(w?.1:.2),2)),e=Math.max(0,Math.min(1,(q-(w?.6:.55))/(w?.2:.28))),o=e*e*(3-2*e);far[0][i]=V.t+V.h*(.6-(w?.5:.4)*m+.27*o)-(peaks(x*(w?.0052:.0085)+3,11)-.6)*V.h*(.2+.36*m)*(1-.62*o);far[1][i]=V.t+V.h*(.76-.1*Math.sin(q*5+.8)*(1-o)+.13*o)-(peaks(x*(w?.007:.011),21)-.6)*V.h*.34*(1-.5*o)}
  dirty=true;for(let i=0;i<N;i++)cur[i]=want(col(i));sy=Y(last()*(1+guess/100));draw()};
 const line=(f,a,b,n)=>{let s='';for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;s+=(i?'L':'M')+(x-V.l).toFixed(1)+' '+(f(x)-V.t).toFixed(1)}return s},go=(e,x,y,t='')=>{e.style.transform=`translate(${(x-V.l).toFixed(1)}px,${(y-V.t).toFixed(1)}px)${t}`};
 // lines, temple and names that sit on the scene
 const draw=()=>{const bx=Math.min(BX(),xE),L=last(),w=wide.matches;pPast.setAttribute('d',line(curAt,x0,xN,70));go(tem,xN,curAt(xN)+1);go(l0,x0,Math.max(...[0,25,50,75,94].map(k=>curAt(x0+k)))+(w?11:9));go(lN,xN-14,curAt(xN)-(w?64:52),' translate(-50%,-100%)');
  const on=shown&&wipe>.02;pReal.setAttribute('d',on?line(curAt,xN,bx,30):'');pFlat.setAttribute('d',on?line(()=>Y(L),xN,bx,1):'');pPt.setAttribute('d',on&&!d.no?line(x=>Y(at1([L,...d.p],(x-xN)/(xE-xN)*12)),xN,bx,24):'');
  go(sun,xE,sy);go(lH,xE,sy-(w?50:46),' translate(-50%,-100%)');const done=shown&&wipe>=1;lH.classList.toggle('off',moved||shown);[lR,lD,lF,lB].forEach(e=>e.classList.toggle('off',!done));go(lB,xN+(xE-xN)*.46,Math.min(Y(at1([L,...d.u],5.5)),Y(at1([L,...d.u],7.3)))-(w?12:10),' translate(-50%,-100%)');if(d.no)lD.classList.add('off');
  // names on the right, pushed apart when they are close
  const R=[[lY,sy]].concat(shown?[[lR,Y(d.a[11])],[lF,Y(L)]].concat(d.no?[]:[[lD,Y(d.p[11])]]):[]).filter(e=>w||e[0]===lY||e[0]===lR).sort((a,b)=>a[1]-b[1]);for(let k=0;k<8;k++)for(let i=1;i<R.length;i++){const g=27-(R[i][1]-R[i-1][1]);if(g>0){R[i-1][1]-=g/2;R[i][1]+=g/2}}
  R.forEach(([e,y])=>w?go(e,xE+40,y,' translateY(-50%)'):go(e,V.l+V.w,e===lY?sy-38:Y(d.a[11]),e===lY?' translate(-100%,-100%)':' translate(-100%,14px)'))};
 const words=()=>{const L=last(),v=L*(1+guess/100);$('de-out').textContent=usd(v)+(guess?`, ${guess>0?'up':'down'} ${Math.abs(guess)}%`:', no change');inp.setAttribute('aria-valuetext',$('de-out').textContent);lY.innerHTML=`<span>You <b>${usk(v)}</b></span>`};
 const pick=c=>{at=c;d=D[c];guess=0;inp.value=0;shown=false;wipe=0;box.classList.remove('shown');tabs.forEach((b,i)=>b.setAttribute('aria-pressed',CITY[i]===c));$('de-c').textContent=c;ask.classList.add('at');ans.classList.remove('at');
  l0.innerHTML=`May 2022<br><b>${usd(d.h[0])}</b>`;lN.innerHTML=`April 2025<br><b>${usd(d.h[35])}</b>`;lR.innerHTML=`<span>Real <b>${usk(d.a[11])}</b></span>`;lD.innerHTML=`<span>Delphi <b>${usk(d.p[11])}</b></span>`;lF.innerHTML=`<span>No change <b>${usk(d.h[35])}</b></span>`;tip.classList.add('off');words();sy=Y(last());settle()};
 const set=v=>{guess=Math.max(-15,Math.min(15,Math.round(v*2)/2));inp.value=guess;moved=true;words();const y=Y(last()*(1+guess/100));if(calm){sy=y;settle()}else wake()};
 const reveal=()=>{if(shown)return;shown=true;box.classList.add('shown');const r=d.a[11],y=off(last()*(1+guess/100),r),n=off(last(),r),p=off(d.p[11],r),row=[['Your guess',y],['Delphi',d.no?null:p],['“Nothing changes”',n]],best=Math.min(y,n,d.no?99:p),top=y<=best+.049?'You were closest.':!d.no&&p<=best?'Delphi was closest.':'“Nothing changes” was closest.',nx=CITY[(CITY.indexOf(at)+1)%CITY.length];
  ans.innerHTML=`<p class="de-v"><b>${top}</b> Real price: ${usd(r)}. Delphi’s range: ${usd(d.l[11])} to ${usd(d.u[11])}.</p><dl class="de-miss">${row.map(([a,v])=>`<div${v!==null&&v<=best+.049?' class="best"':''}><dt>${a}</dt><dd>${v===null?'refused to guess':`<i style="--w:${(v/16*100).toFixed(1)}"></i>${v.toFixed(1)}% off`}</dd></div>`).join('')}</dl><div class="de-end"><button type="button">Try ${nx}</button><p>${d.n.no?`For April 2027 it names no price here, only a range: ${usd(d.n.lo)} to ${usd(d.n.hi)}.`:`For April 2027 it says ${usd(d.n.pt)}, or anywhere from ${usd(d.n.lo)} to ${usd(d.n.hi)}.`}</p></div>`;
  ans.querySelector('button').addEventListener('click',()=>{pick(nx);$('de-go').focus({preventScroll:true})});ask.classList.remove('at');ans.classList.add('at');if(calm)wipe=1;settle()};
 const settle=()=>{dirty=true;if(calm){for(let i=0;i<N;i++)cur[i]=want(col(i));sy=Y(last()*(1+guess/100));draw();paint()}else wake()};let paint=()=>{};
 tabs.forEach((b,i)=>b.addEventListener('click',()=>pick(CITY[i])));inp.addEventListener('input',()=>set(+inp.value));$('de-go').addEventListener('click',reveal);
 let drag=false;const byY=e=>set(((cy-(e.clientY-box.getBoundingClientRect().top))/U));sun.addEventListener('pointerdown',e=>{if(shown)return;drag=true;sun.setPointerCapture(e.pointerId);e.preventDefault()});sun.addEventListener('pointermove',e=>{if(drag)byY(e)});['pointerup','pointercancel'].forEach(n=>sun.addEventListener(n,()=>{drag=false}));
 // the price of any month, under the pointer
 view.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||drag)return;const x=e.clientX-box.getBoundingClientRect().left,end=shown&&wipe>=1?xE:xN,i=x<=xN?Math.round((x-x0)/(xN-x0)*35):35+Math.round((x-xN)/(xE-xN)*12);if(i<1||x>end+6||i===35||(i>28&&i<38)){tip.classList.add('off');return}const X=i<=35?mx(i):xN+(xE-xN)*(i-35)/12,m=4+i,v=i<=35?d.h[i]:d.a[i-36];tip.innerHTML=`${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m%12]} ${2022+Math.floor(m/12)}<br><b>${usd(v)}</b>`;go(tip,X,curAt(X)-13,' translate(-50%,-100%)');tip.classList.remove('off')});view.addEventListener('pointerleave',()=>tip.classList.add('off'));
 box.classList.add('live');
 // one step of the movement: the ridge grows, the sun follows the hand
 const step=dt=>{if(shown&&wipe<1){wipe=Math.min(1,wipe+dt/2.3);dirty=true}const e=1-Math.exp(-dt*(shown?6:3.6));let m=0;for(let i=0;i<N;i++){const t=want(col(i))-cur[i];if(Math.abs(t)>.05){cur[i]+=t*e;m=1}}const ty=Y(last()*(1+guess/100))-sy;if(Math.abs(ty)>.05){sy+=ty*(1-Math.exp(-dt*14));m=1}if(m||dirty){dirty=!!m;draw();return true}};
 size();pick(at);
 const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'}),P=gl&&program(gl,`precision highp float;uniform vec2 S,mo;uniform float k,T,G;uniform vec4 X,U;uniform sampler2D D;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return v;}
float rf(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*(1.-abs(2.*ns(p)-1.));p=p*2.07+vec2(7.7,3.3);a*=.5;}return v;}
vec4 rw(float x,float r){float u=clamp(x/S.x,0.,1.)*511.,i=floor(u);r=(r+.5)/4.;return mix(texture2D(D,vec2((i+.5)/512.,r)),texture2D(D,vec2((i+1.5)/512.,r)),u-i);}
float dc(vec2 v){return dot(v,vec2(65280.,255.))/65535.*S.y;}
float tr(float x,float w,float s){float i=floor(x/w),h=h1(vec2(i,s));return step(.22,h)*(.4+.6*h)*max(0.,1.-abs(fract(x/w)-.5)*2.5);}
vec3 rock(vec2 p,float y,float s,float o,vec3 a,vec3 b,float f){float d=p.y-y;vec2 q=vec2(p.x*s+o,p.y*s*.8+o);q=mat2(.86,.5,-.5,.86)*q;float w=ns(q*.9+3.);q+=.55*w;float g=rf(q)-rf(q+vec2(.13,.02)),g2=ns(q*5.)-ns(q*5.+vec2(.5,.1));return mix(a,b,clamp(smoothstep(-.09,.13,g)*.92+g2*.14,0.,1.)*exp(-d*f));}
void main(){vec2 p=gl_FragCoord.xy/k;p.y=S.y-p.y;float v=clamp(p.y/G,0.,1.);vec2 q=p-U.xy;float ds=length(q),lo=smoothstep(-.4,1.,U.w);
 vec3 warm=mix(vec3(1.,.72,.46),vec3(1.,.55,.38),lo),c=mix(vec3(.60,.71,.86),vec3(.93,.83,.83),smoothstep(.02,.5,v));c=mix(c,mix(vec3(1.,.85,.66),vec3(1.,.74,.6),lo),smoothstep(.36,.92,v));
 float cl=fb(vec2(p.x*.0021+T*.0035,p.y*.0105-p.x*.0009)),c2=fb(vec2(p.x*.0052-T*.005,p.y*.021+3.));c=mix(c,mix(vec3(1.,.95,.92),warm*1.06,exp(-ds/420.)),smoothstep(.46,.8,cl*.72+c2*.34)*.62);
 c+=warm*(exp(-ds/210.)*.26+exp(-ds/60.)*.2);
 float ms=fb(vec2(p.x*.0042-T*.011,p.y*.013+T*.003));vec3 mist=mix(vec3(.93,.83,.84),vec3(1.,.86,.7),exp(-abs(q.x)/420.));
 vec4 F=rw(p.x+mo.x*5.,2.);float a=dc(F.rg),b=dc(F.ba),r=dc(rw(p.x,0.).rg);
 if(p.y>a-1.){vec3 m=rock(p,a,.0135,3.,vec3(.55,.6,.76),mix(vec3(.93,.8,.8),warm,.35),.004);float d=p.y-a;m=mix(m,mist,smoothstep(20.,230.,d+ms*70.)*.82);m+=warm*exp(-ds/240.)*.16;c=mix(c,m,smoothstep(-.7,.7,d));}
 if(p.y>b-1.){vec3 m=rock(p,b,.02,9.,vec3(.38,.45,.63),mix(vec3(.8,.68,.72),warm,.4),.008);float d=p.y-b;m=mix(m,mist,smoothstep(8.,150.,d+ms*60.)*.8);m+=warm*exp(-ds/200.)*.14;c=mix(c,m,smoothstep(-.7,.7,d));}
 if(p.x>X.y&&p.x<X.w+30.){vec4 B=rw(p.x,1.);float l=dc(B.rg),u=dc(B.ba),i=smoothstep(u-1.,u+1.5,p.y)*smoothstep(l+1.,l-1.5,p.y),e=exp(-abs(p.y-u)*.12)+exp(-abs(p.y-l)*.12),w=smoothstep(X.w+4.,X.w-26.,p.x)*smoothstep(X.z+3.,X.z-1.,p.x);c=mix(c,vec3(1.,.77,.34),i*w*.66);c=mix(c,vec3(.93,.5,.16),i*w*e*.5);}
 c+=warm*exp(-max(ds-U.z,0.)/26.)*.34;c=mix(c,vec3(1.,.975,.89),smoothstep(U.z+.9,U.z-.9,ds));
 if(p.y>r-1.){float d=p.y-r;vec3 m=rock(p,r,.024,1.,vec3(.115,.17,.29),mix(vec3(.62,.47,.5),warm,.45),.0075);m+=warm*exp(-d*.16)*.3+warm*exp(-ds/170.)*.1;
  if(p.x>X.y&&p.x<X.w){vec4 B=rw(p.x,1.);float l=dc(B.rg),u=dc(B.ba),i=smoothstep(u-1.,u+1.5,p.y)*smoothstep(l+1.,l-1.5,p.y);m=mix(m,vec3(.98,.68,.32),i*.5*smoothstep(X.z+3.,X.z-1.,p.x)*smoothstep(X.w,X.w-26.,p.x));}
  m=mix(m,mix(vec3(.55,.55,.72),mist,.3+.3*exp(-abs(q.x)/300.)),smoothstep(G-118.,G+6.,p.y+ms*64.-30.)*.74);c=mix(c,m,smoothstep(-.7,.7,d));}
 float cloud=smoothstep(G-150.,G-18.,p.y+(ms-.45)*150.);c=mix(c,mist,cloud*.5*smoothstep(X.y-10.,X.y+90.,p.x)*step(p.y,r+3.));
 float gy=G+16.+9.*sin(p.x*.0043+1.2)+7.*sin(p.x*.0112+.4),t=max(tr(p.x,11.,1.)*19.,tr(p.x+4.,7.,2.)*13.)*smoothstep(.36,.6,ns(vec2(p.x*.011,4.)));
 if(p.y>gy-t-1.){float d=p.y-gy;vec3 g=mix(vec3(.085,.115,.19),vec3(.0235,.043,.078),smoothstep(-20.,S.y-G-30.,d));g+=warm*.05*exp(-max(d,0.)*.05);g*=.94+.12*fb(p*vec2(.012,.03));c=mix(c,g,smoothstep(-.8,.6,p.y-gy+t));}
 c=mix(vec3(.941,.937,.918),c,smoothstep(-10.,130.,p.y));c+=(h1(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);}`);
 if(P){const u=uniforms(gl,P,['S','mo','k','T','G','X','U']);let sc=1,q=1,seen=false,lt=0,T=30,slow=0,m0=0,tx=0,raf=0;
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));
  const load=()=>{for(let i=0;i<N;i++){const x=col(i),f=Math.max(0,Math.min(12,(x-xN)/(xE-xN)*12));put(0,0,i,cur[i]);put(1,0,i,Y(at1([last(),...d.l],f)));put(1,2,i,Y(at1([last(),...d.u],f)));put(2,0,i,far[0][i]);put(2,2,i,far[1][i])}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,4,0,gl.RGBA,gl.UNSIGNED_BYTE,px)};
  const fit=()=>{const m=wide.matches?1.7e6:8e5;sc=Math.min(devicePixelRatio||1,wide.matches?1.5:2,Math.sqrt(m/(W*Hh)))*q;cv.width=Math.round(W*sc);cv.height=Math.round(Hh*sc);gl.viewport(0,0,cv.width,cv.height)};
  paint=(up=true)=>{if(up)load();gl.uniform2f(u.S,W,Hh);gl.uniform2f(u.mo,m0,0);gl.uniform1f(u.k,sc);gl.uniform1f(u.T,T);gl.uniform1f(u.G,G);gl.uniform4f(u.X,x0,xN,xE,shown?BX():0);gl.uniform4f(u.U,xE,sy,wide.matches?25:21,(sy-cy)/(15*U));gl.drawArrays(gl.TRIANGLES,0,3)};
  const tick=now=>{raf=0;if(!seen)return;const dt=Math.min((now-lt)/1000,.05);if(lt&&now-lt>30&&now-lt<200){if(++slow>40&&q>.5){q*=.8;slow=0;fit()}}else slow=Math.max(0,slow-1);lt=now;T+=dt;m0+=(tx-m0)*dt*2;paint(step(dt));raf=requestAnimationFrame(tick)};
  fit();paint();box.classList.add('gl');let w=0,h=0;new ResizeObserver(()=>{const b=box.getBoundingClientRect();if(b.width===w&&b.height===h)return;w=b.width;h=b.height;size();fit();paint()}).observe(box);
  if(!calm){new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;lt=0;if(seen&&!raf)raf=requestAnimationFrame(tick)},{rootMargin:'60px'}).observe(box);box.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')tx=e.clientX/innerWidth-.5})}
  cv.addEventListener('webglcontextlost',()=>{seen=false;box.classList.remove('gl')});
 }else{addEventListener('resize',size);let on=0;const run=now=>{const go=step(Math.min((now-on)/1000,.05));on=now;if(go||shown&&wipe<1)requestAnimationFrame(run);else on=0};wake=()=>{if(!on){on=performance.now();requestAnimationFrame(run)}};wake()}
 document.fonts&&document.fonts.ready.then(()=>{size();settle()});
}

// ---------- Plotline: one question, five ways to look at it. Notes send their light to the moon; for the sky the ring opens into the zodiac
{
 const box=$('plot'),sky=$('pl-sky'),rows=[...$('pl-notes').children],ways=[...$('pl-ways').children],cv=$('pl-gl'),name=$('pl-name'),zod=[...sky.querySelectorAll('.pl-zod svg')],star=[...sky.querySelectorAll('.pl-star')],who=name.innerHTML;
 const patternStrength=(events,counterEvidence)=>events<=1?'insufficient':events===2?(counterEvidence?'insufficient':'tentative'):events===3?(counterEvidence?'tentative':'emerging'):counterEvidence?'emerging':'recurring';
 // which notes carry each reading; the moon is as full as the rule allows
 const ON=[[0,1,1],[1,0,0],[1,1,1],null,[0,1,1]],FULL=ON.map((o,i)=>i===3?.7:i===4?1:{insufficient:.15,tentative:.42,emerging:.72,recurring:1}[patternStrength(o[0]+o[1]+o[2])]);
 // the sky over Milan on 20 October 2026 at 20:40, in degrees, from the app: rising point, then Mercury, Jupiter, Sun, Venus, Mars, Saturn
 const ASC=74.71,PL=[230.23,142.82,207.39,212.79,132.78,10.05],rad=Math.PI/180,turn=l=>-(180+l-ASC)*rad;
 const COL=[[1,.44,.24],[.66,.52,1],[.36,.86,.9],[1,.56,.36],[.4,.9,.9],[1,.8,.45],[1,.76,.82],[1,.45,.38],[.8,.78,.66]];
 const wide=matchMedia('(min-width:821px)'),TH=[205,98,-22].map(d=>d*rad),TILT=.5,ROLL=-.1;
 let at=0,hand=false,ph=FULL[0],Z=0,M=[0,0,1],H=0,W=0,Hh=0,Q=2.42,pts=[],rip=[0,0,99],paint=()=>{};const lit=Array(9).fill(0),beam=Array(9).fill(0),lt=Array(9).fill(0),bt=Array(9).fill(0);
 const spot=(a,k=1)=>{const u=Math.cos(a)*Q*M[2]*k,v=Math.sin(a)*Q*M[2]*k*TILT;return[M[0]+u*Math.cos(ROLL)-v*Math.sin(ROLL),M[1]+u*Math.sin(ROLL)+v*Math.cos(ROLL)]};
 const drop=x=>{if(!calm)rip=[x,H+(Hh-H)*(wide.matches?.34:.12),0]};
 // where the moon hangs, where its lights are, and where the water starts
 const place=()=>{const b=box.getBoundingClientRect(),s=sky.getBoundingClientRect(),d=wide.matches,ox=s.left-b.left,oy=s.top-b.top;W=b.width;Hh=b.height;const R=d?Math.min(s.width*.146,s.height*.172,128):Math.min(s.width*.2,76);Q=d?2.42:1.86;M=[ox+s.width*(d?.52:.5),oy+(d?s.height*.42:186),R];H=d?oy+s.height*.835:M[1]+R*2.14;
  pts=[...TH.map(a=>spot(a)),...PL.map(l=>spot(turn(l)))];const y0=M[1]-oy;
  rows.forEach((r,i)=>{const up=i!==1;r.classList.toggle('up',up);r.style.transform=d?`translate(${pts[i][0]-ox+(i===0?-22:i===2?34:0)}px,${pts[i][1]-oy}px)${up?' translateY(-100%) translateY(44px)':''}`:''});
  name.style.left=M[0]-ox+'px';name.style.top=(at===3?y0-R*Q*TILT*1.56-(d?12:6):y0-R*(d?1.21:1.04)-(d?14:16))+'px';
  const G=zod.map((g,i)=>{const a=turn(i*30+15),p=spot(a,1.4);g.style.transform=`translate(${p[0]-ox}px,${p[1]-oy}px)`;g.style.setProperty('--i',i);g.style.setProperty('--o',(.42+.5*(Math.sin(a)*.5+.5)).toFixed(2));return p});
  [[7,1],[4,1],[0,-1],[6,1]].forEach(([g,k],i)=>{star[i].style.left=Math.min(Math.max(G[g][0]-ox,62),s.width-(d?0:62))+'px';star[i].style.top=G[g][1]-oy+(k>0?(i<2?62:32):-14)+'px'})};
 const tabs=document.createElement('div');tabs.className='pl-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Five ways to look at it');tabs.innerHTML=ways.map((w,i)=>`<button type="button" role="tab" id="pl-t${i}" aria-controls="pl-w${i}">${w.dataset.tab}<i></i></button>`).join('');$('pl-ways').before(tabs);const T5=[...tabs.children];
 ways.forEach((w,i)=>{w.id='pl-w'+i;w.setAttribute('role','tabpanel');w.setAttribute('aria-labelledby','pl-t'+i)});
 const show=i=>{at=i;const s=i===3,o=ON[i];box.classList.toggle('sky',s);ways.forEach((w,k)=>w.classList.toggle('at',k===i));T5.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});
  rows.forEach((r,k)=>{r.classList.toggle('dim',!s&&!o[k]);lt[k]=s?0:o[k]?1:.16;bt[k]=s?0:o[k]});PL.forEach((l,k)=>{lt[k+3]=s?k<2?1:.42:0;bt[k+3]=s&&k<2?(k?-1:1):0});
  $('hint').textContent=s&&wide.matches?'The real sky over Milan that evening':'Each light is a note. Touch one.';name.innerHTML=s?'<b>The Moon</b> between the two of you':who;place();if(calm){ph=FULL[i];Z=+s;lt.forEach((v,k)=>{lit[k]=v;beam[k]=bt[k]});paint()}else if(i===4)drop(M[0])};
 const stop=()=>{hand=true;tabs.classList.remove('run')},pick=i=>{stop();show(i)};
 tabs.addEventListener('click',e=>{const i=T5.indexOf(e.target.closest('button'));if(i>=0)pick(i)});
 tabs.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const i=(at+d+5)%5;pick(i);T5[i].focus()}});
 tabs.addEventListener('animationend',()=>{if(!hand&&at<4){show(at+1);if(at===4)tabs.classList.remove('run')}});
 rows.forEach((r,i)=>{r.innerHTML=`<button type="button">${r.innerHTML}</button>`;r.firstChild.addEventListener('click',()=>{pick([1,0,4][i]);if(pts[i])drop(pts[i][0])})});
 $('hint').textContent='Each light is a note. Touch one.';
 box.classList.add('live');show(0);
 const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
 if(gl){
  const FS=`precision highp float;uniform vec2 S,mo;uniform float k,T,ph,H,q;uniform float Z,A;uniform vec3 M,rp;uniform vec4 N[9],C[9];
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
 if(Z>.01){float lo=A-3.14159-th,a5=abs(fract(lo/.0872665+.5)-.5)*.0872665*r,a30=abs(fract(lo/.5235988+.5)-.5)*.5235988*r,w=1.3*px;l+=Z*(smoothstep(w,0.,a5)*step(1.24,r)*step(r,1.275)*.5+smoothstep(w,0.,a30)*step(1.24,r)*step(r,1.56)*.42+smoothstep(w,0.,abs(r-1.24))*.34+smoothstep(w,0.,abs(r-1.56))*.26+step(1.24,r)*step(r,1.56)*.022);}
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
  for(int i=0;i<9;i++){vec4 n=N[i];if(n.z+n.w<.01)continue;vec3 bc=C[i].rgb;float bm=C[i].w;
   if(abs(bm)>.01){vec2 g=M.xy-n.xy,v=p-n.xy;float L=length(g),h=clamp(dot(v,g)/(L*L),0.,1.),dl=length(v-g*h),s=h*L,go=.5+.5*sin(s*.16-T*4.2*sign(bm)),out1=smoothstep(.985,1.03,d);vec3 lt=mix(bc,vec3(1.),.35);c+=(lt*exp(-dl*dl/2.6)*(.5+.8*go*go)+bc*9./(9.+dl*dl)*.26+bc*exp(-dl/16.)*.09)*abs(bm)*out1*smoothstep(0.,14.,s);
    if(d<1.02)c+=bc*abs(bm)*pow(max(dot(m/max(d,.001),-g/L),0.),7.)*exp(-(1.02-d)*5.5)*.85;}
   float dd=length(p-n.xy),o=n.z,br=.86+.14*sin(T*1.3+float(i)*2.1);c+=bc*(exp(-dd*dd/220.)*.75+26./(26.+dd*dd)*.55+exp(-dd/30.)*.2)*o*br;c+=mix(vec3(1.),bc,.12)*smoothstep(5.4,3.6,dd)*min(o*1.3,1.);float fl=exp(-abs(p.y-n.y)*1.1)*exp(-abs(p.x-n.x)/17.);c+=bc*fl*o*.55;c=mix(c,vec3(.4,.53,.6),smoothstep(1.2,.2,abs(dd-4.6))*n.w*.8);}
 }else{float y=(p.y-H)/max(S.y-H,1.),D=p.y-H,z=1./(D/150.+.07);float e=0.;if(rp.z<6.){vec2 v=(p-rp.xy)*vec2(1.,4.4);float l=length(v);e=sin(l*.105-rp.z*8.)*exp(-pow((l-rp.z*122.)/62.,2.))*exp(-rp.z*.62);}
  float w1=ns(vec2(p.x*.011+T*.11,z*3.4+T*.32)),w2=ns(vec2(p.x*.034-T*.16,z*9.+T*.62));float dx=((w1-.5)*34.+(w2-.5)*13.)*(.3+D/120.)+e*26.;
  vec2 mp=vec2(p.x+dx,H-D*1.05-abs(e)*6.);c=heaven(mp,1.)*mix(.72,.2,smoothstep(0.,.8,y))*vec3(.8,.95,1.05);
  float wi=M.z*(.3+D/M.z*.62),gx=exp(-pow((p.x+dx*.8-M.x)/wi,2.)),lg=log(1.+D/24.),fx=p.x/(17.+D*.2),sk=smoothstep(.5,.92,ns(vec2(fx+T*.11,lg*30.-T*1.5))*.62+ns(vec2(fx*2.1-T*.17,lg*47.-T*2.1+9.))*.5+e*.35)*1.5+.07;float fade=exp(-D/(S.x>820.?S.y*.17:52.));c+=moonc*gx*sk*(.04+.86*ph*ph)*fade;
  for(int i=0;i<9;i++){if(N[i].z<.02)continue;c+=C[i].rgb*exp(-pow((p.x+dx-N[i].x)/(5.+D*.11),2.))*(.25+sk)*N[i].z*.3*exp(-D/(S.y*.09));}
  c+=mix(vec3(.5,.82,.88),moonc,.4)*max(e,0.)*.3;c+=vec3(1.,.62,.44)*exp(-D/2.2)*.22*exp(-pow((p.x-M.x-M.z*1.2)/(M.z*4.4),2.))+vec3(.4,.7,.76)*exp(-D/1.6)*.12;}
 float rd=S.x>820.?mix(.44,1.,smoothstep(.24,.5,p.x/S.x)):mix(1.,.62,smoothstep(H,H+130.,p.y));c*=rd;c=1.-exp(-c*1.28);c=pow(c,vec3(.95));c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.016;gl_FragColor=vec4(c,1.);}`;
  const P=program(gl,FS);
  if(P){const u=uniforms(gl,P,['S','mo','k','T','ph','H','q','M','rp','N','C','Z','A']);let sc=1,seen=false,last=0,T=40,slow=0,mx=0,my=0,tx=0,ty=0,raf=0;
   const size=()=>{place();const d=Math.min(devicePixelRatio||1,wide.matches?1.5:2),m=wide.matches?1.9e6:9e5;sc=Math.min(d,Math.sqrt(m/(W*Hh)))*(size.k||1);cv.width=Math.round(W*sc);cv.height=Math.round(Hh*sc);gl.viewport(0,0,cv.width,cv.height)};
   paint=()=>{gl.uniform2f(u.S,W,Hh);gl.uniform2f(u.mo,mx,my);gl.uniform1f(u.k,sc);gl.uniform1f(u.T,T);gl.uniform1f(u.ph,ph);gl.uniform1f(u.H,H);gl.uniform1f(u.q,Q);gl.uniform1f(u.Z,Z);gl.uniform1f(u.A,ASC*rad);gl.uniform3fv(u.M,M);gl.uniform3fv(u.rp,rip);gl.uniform4fv(u.N,pts.flatMap((p,i)=>[p[0],p[1],lit[i],i<3?(1-lit[i])*(1-Z)*.7:0]));gl.uniform4fv(u.C,COL.flatMap((c,i)=>[...c,beam[i]]));gl.drawArrays(gl.TRIANGLES,0,3)};
   const tick=now=>{raf=0;if(!seen)return;const dt=Math.min((now-last)/1000,.05);if(last&&now-last>30&&now-last<200){if(++slow>40&&(size.k||1)>.5){size.k=(size.k||1)*.8;slow=0;size()}}else slow=Math.max(0,slow-1);last=now;T+=dt;rip[2]+=dt;const e=1-Math.exp(-dt*2.4);ph+=(FULL[at]-ph)*(1-Math.exp(-dt*2.1));Z+=((at===3)-Z)*e;lt.forEach((v,i)=>{lit[i]+=(v-lit[i])*e;beam[i]+=(bt[i]-beam[i])*(1-Math.exp(-dt*1.7))});mx+=(tx-mx)*dt*2;my+=(ty-my)*dt*2;paint();raf=requestAnimationFrame(tick)};
   size();paint();box.classList.add('gl');new ResizeObserver(()=>{size();paint()}).observe(box);
   if(!calm){new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;last=0;if(seen&&!raf)raf=requestAnimationFrame(tick)},{rootMargin:'60px'}).observe(box);box.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}})}
   cv.addEventListener('webglcontextlost',()=>{seen=false;box.classList.remove('gl')})}
 }
 addEventListener('resize',place);document.fonts&&document.fonts.ready.then(place);
 // it walks through the five by itself until someone touches it, and waits while the pointer rests on the words
 if(!calm)new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;tabs.classList.toggle('off',!v);if(v&&!hand&&at<4)tabs.classList.add('run')},{threshold:.35}).observe(box);
}
