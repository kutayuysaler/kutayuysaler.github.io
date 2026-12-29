// The bed, drawn with plain WebGL2. No libraries.
window.makeBed=function(cv,small){
const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});
if(!gl)return null;
const HX=.9,HZ=1.02,S=Math.sin,C=Math.cos,PI=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};

// ---------- geometry
// every mesh is a list of grids; vertex = position 3, normal 3, occlusion 1, cloth coordinate 2
function grid(out,nu,nv,f,flip,edge){
 const P=[],b=out.v.length/9;
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i,j));
 const at=(i,j)=>P[clamp(j,0,nv)*(nu+1)+clamp(i,0,nu)];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const c=at(i,j),q=c.p;let n=c.n;
  if(!n||!edge||(i&&j&&i<nu&&j<nv)){const a=at(i+1,j).p,d=at(i-1,j).p,e=at(i,j+1).p,g=at(i,j-1).p,u=[a[0]-d[0],a[1]-d[1],a[2]-d[2]],w=[e[0]-g[0],e[1]-g[1],e[2]-g[2]];
   let m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(!flip)m=m.map(x=>-x);if(Math.hypot(...m)>1e-12)n=norm(m)}
  out.v.push(q[0],q[1],q[2],n[0],n[1],n[2],c.o??1,c.u[0],c.u[1])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,d=a+nu+1;flip?out.i.push(a,a+1,d,a+1,d+1,d):out.i.push(a,d,a+1,a+1,d,d+1)}
}
// a box with round corners in plan (R) and soft edges (r); y runs 0..h
function cushion(o){const out={v:[],i:[]},{hx=HX,hz=HZ,h,R=.13,r=.03,n=60,m=10,top=null,side=()=>0}=o,hy=h/2;
 const axis=(H,k)=>{const a=[];for(let i=0;i<=5;i++)a.push(-H+r*i/5);for(let i=1;i<=5;i++)a.push(-H+r+(R-r)*i/5);for(let i=1;i<k;i++)a.push(-H+R+(2*H-2*R)*i/k);const b=a.filter(x=>x<-H+R+1e-9).map(x=>-x).reverse();return a.concat(b)};
 const ax=axis(hx,n),az=axis(hz,Math.round(n*hz/hx)),bx=axis(hx,14),bz=axis(hz,16),ay=[];for(let i=0;i<=5;i++)ay.push(-hy+r*i/5);for(let i=1;i<m;i++)ay.push(-hy+r+(h-2*r)*i/m);for(let i=0;i<=5;i++)ay.push(hy-r+r*i/5);
 const plan=(x,z)=>{const cx=clamp(x,-hx+R,hx-R),cz=clamp(z,-hz+R,hz-R),vx=x-cx,vz=z-cz,l=Math.hypot(vx,vz);return l<1e-9?[cx,cz,0,0,0]:[cx,cz,vx/l,vz/l,Math.max(Math.abs(vx),Math.abs(vz))]};
 const cap=(s,A,B)=>(i,j)=>{const x=A[i],z=B[j],[cx,cz,dx,dz,q]=plan(x,z);let rad=q,y=hy,nr=0,ny=1;if(q>R-r){const a=(q-R+r)/r*PI/4;rad=R-r+r*S(a);y=hy-r+r*C(a);nr=S(a);ny=C(a)}
  const X=cx+dx*rad,Z=cz+dz*rad,inn=clamp(Math.min(hx-Math.abs(X),hz-Math.abs(Z))/.09,0,1),d=s>0&&top?top(X,Z)*inn*inn*(3-2*inn):0;
  return{p:[X,hy+s*y+d,Z],n:[dx*nr,s*ny,dz*nr],o:1+clamp(d*9,-.75,0),u:[x,z]}};
 const tx=top||o.fine?ax:bx,tz=top||o.fine?az:bz;grid(out,tx.length-1,tz.length-1,cap(1,tx,tz),false,true);grid(out,bx.length-1,bz.length-1,cap(-1,bx,bz),true,true);
 const wall=(A,f,fl)=>grid(out,A.length-1,ay.length-1,(i,j)=>{const[x,z]=f(A[i]),y=ay[j],[cx,cz,dx,dz]=plan(x,z);let rad=R,Y=y,nr=1,ny=0;const e=Math.abs(y)-hy+r;if(e>0){const a=e/r*PI/4;rad=R-r+r*C(a);Y=Math.sign(y)*(hy-r+r*S(a));nr=C(a);ny=S(a)*Math.sign(y)}
  const fade=clamp((hy-Math.abs(y))/.03,0,1),E=clamp((A[A.length-1]-Math.abs(A[i]))/.07,0,1),d=side(A[i],y+hy)*fade*E*E*(3-2*E);rad+=d;return{p:[cx+dx*rad,hy+Y,cz+dz*rad],n:[dx*nr,ny,dz*nr],o:1+clamp(d*14,-.7,0),u:[A[i],y+hy]}},fl,true);
 wall(ax,x=>[x,hz],true);wall(ax,x=>[x,-hz],false);wall(az,z=>[hx,z],false);wall(az,z=>[-hx,z],true);return out}
// a tube following the edge of a cushion
function piping(h,ys,rr=.0115,R=.13,off=.002){const out={v:[],i:[]};for(const y0 of ys){const path=[],k=14,X=HX-R,Z=HZ-R;for(const[sx,sz,a0]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=k;i++){const a=(a0+i/k)*PI/2;path.push([sx*X+C(a)*(R+off),sz*Z+S(a)*(R+off),C(a),S(a)])}path.push(path[0]);
 grid(out,8,path.length-1,(i,j)=>{const[x,z,cx,cz]=path[j],a=i/8*2*PI,n=[cx*C(a),S(a),cz*C(a)];return{p:[x+n[0]*rr,y0+n[1]*rr,z+n[2]*rr],n,u:[i/8,j],o:1}},true,true)}return out}
function pillow(hx,hz,T,seed,n=44){const out={v:[],i:[]},f=s=>(i,j)=>{const u=i/n*2-1,v=j/n*2-1,a=1-u**2*u**2,b=1-v**2*v**2,w=.0045*S(u*9+seed)*S(v*7-seed)*a*b;return{p:[hx*u*(1-.07*(1-v*v)*u*u),.42*T+s*((s>0?1.5:.42)*T*Math.pow(Math.max(a*b,0),s>0?.5:.3)+(s>0?w*1.5:0)),hz*v*(1-.09*(1-u*u)*v*v)],n:norm([u,.2*s,v]),o:.62+.38*Math.pow(Math.max(a*b,0),.4),u:[u*hx,v*hz]}};grid(out,n,n,f(1),false,true);grid(out,n,n,f(-1),true,true);return out}
// a throw laid across the foot of the bed; it hangs in soft folds
function throwOver(z0,z1,drop){const out={v:[],i:[]},n=small?130:200,m=small?40:64,r=.046,half=HX+.021,flat=half-r,arc=r*PI/2,len=flat+arc+drop;
 for(const sh of[0,-.009])grid(out,n,m,(i,j)=>{const s=(i/n*2-1)*len,t=j/m,a=Math.abs(s),g=Math.sign(s);let x,y,nx,ny,hang=0;if(a<flat){x=a;y=0;nx=0;ny=1}else if(a<flat+arc){const q=(a-flat)/r;x=flat+r*S(q);y=-r+r*C(q);nx=S(q);ny=C(q)}else{hang=(a-flat-arc)/drop;x=half;y=-r-(a-flat-arc);nx=1;ny=0}
  const fold=S(t*PI*7+g*1.3)*.5+S(t*PI*11.3+g)*.28,k=hang**2*(3-2*Math.min(hang,1)),d=.012+fold*.034*k+.02*k+.003*S(t*21+x*7)*(1-k)+sh;x+=nx*d;y+=ny*d;const z=z0+(z1-z0)*t+.02*S(s*3);
  return{p:[g*x,y,z],n:null,o:1-.45*k*(.5-.5*fold),u:[s,z]}},false,false);
 return out}
function coil(h){const out={v:[],i:[]},turns=5.2,k=small?44:72,q=small?3:5,rr=.0062;grid(out,q,k,(i,j)=>{const t=j/k,a=t*turns*2*PI,R=.043+.013*S(t*PI),y=.012+t*(h-.024),e=i/q*2*PI,c=[C(a),0,S(a)],n=[c[0]*C(e),S(e),c[2]*C(e)];return{p:[c[0]*R+n[0]*rr,y+n[1]*rr,c[2]*R+n[2]*rr],n,u:[t,e],o:1}},true,true);
 return out}
function headboard(n=small?90:170){const hz=.59,HW=HX+.05,g=cushion({hx:HW,hz,h:.11,R:.2,r:.045,n,m:4,top:(x,z)=>-.034*Math.pow(Math.abs(C(x*PI/.19)),7)}),v=g.v;for(let i=0;i<v.length;i+=9){let[a,b,c,d,e,f]=v.slice(i,i+6);if(c>hz-.2){const w=HW-.2+Math.sqrt(Math.max(.04-(c-hz+.2)**2,0)),q=Math.max(c-hz+.03,0);v[i]=a*(HW-.03+Math.sqrt(Math.max(.0009-q*q,0)))/Math.max(w,HW-.2)}v[i+1]=hz-c;v[i+2]=b-HZ-.125;v[i+4]=-f;v[i+5]=e}return g}
function lathe(prof,seg=28){const out={v:[],i:[]};grid(out,seg,prof.length-1,(i,j)=>{const a=i/seg*2*PI,[r,y]=prof[j];return{p:[C(a)*r,y,S(a)*r],n:norm([C(a),.12,S(a)]),u:[a,y],o:1}},false,true);return out}
function turned(prof,seg=72){const m=prof.length-1,nn=prof.map((_,j)=>{const a=prof[Math.max(j-1,0)],b=prof[Math.min(j+1,m)];return norm([b[1]-a[1],a[0]-b[0],0])}),out={v:[],i:[]};grid(out,seg,m,(i,j)=>{const a=i/seg*2*PI,[r,y]=prof[j],[u,v]=nn[j];return{p:[C(a)*r,y,S(a)*r],n:[C(a)*u,v,S(a)*u],u:[a,y],o:1}},false,true);return out}
function dome(R,H){const p=[];for(let i=0;i<=6;i++){const a=i/6*PI/2;p.push([R*C(a)+1e-4,H*S(a)])}return lathe(p,14)}

// ---------- small things that ride the carousel with the bed at the end: one for every kind of business
const solid=(hx,hz,h,R=.012,r=.005)=>cushion({hx,hz,h,R,r,n:6,m:3});
const move=(g,x,y,z,k=1)=>{for(let i=0;i<g.v.length;i+=9){g.v[i]=g.v[i]*k+x;g.v[i+1]=g.v[i+1]*k+y;g.v[i+2]=g.v[i+2]*k+z}return g};
const join=(...a)=>{const o={v:[],i:[]};for(const g of a){const b=o.v.length/9;for(const x of g.v)o.v.push(x);for(const x of g.i)o.i.push(x+b)}return o};
// lay flat things upright, leaning back a little
const stand=(g,q=.16)=>{const c=C(PI/2-q),s=S(PI/2-q);for(let i=0;i<g.v.length;i+=9)for(const k of[1,4]){const y=g.v[i+k],z=g.v[i+k+1];g.v[i+k]=y*c-z*s;g.v[i+k+1]=y*s+z*c}return g};
function tube(path,rr,seg=8){const out={v:[],i:[]},m=path.length-1;grid(out,seg,m,(i,j)=>{const a=path[Math.max(j-1,0)],b=path[Math.min(j+1,m)],t=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),q=Math.abs(t[2])<.9?[0,0,1]:[1,0,0],u=norm([t[1]*q[2]-t[2]*q[1],t[2]*q[0]-t[0]*q[2],t[0]*q[1]-t[1]*q[0]]),w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],e=i/seg*2*PI,n=u.map((x,k)=>x*C(e)+w[k]*S(e));return{p:path[j].map((x,k)=>x+n[k]*rr),n,u:[i/seg,j/m],o:1}},true,true);return out}
const arc=(cx,cy,z,rx,ry,a0,a1,n=18)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+rx*C(a),cy+ry*S(a),z]});
// one saw tooth of a factory roof
function tooth(hx,hz,h){const out={v:[],i:[]},face=(a,b,c,d,n)=>grid(out,1,1,(i,j)=>({p:[a,b,c,d][j*2+i],n,u:[i,j],o:1}),false);const A=[-hx,0,hz],Bq=[hx,0,hz],T=[-hx,h,hz],a=[-hx,0,-hz],b1=[hx,0,-hz],t=[-hx,h,-hz];face(T,t,Bq,b1,[.6,.8,0]);face(a,t,A,T,[-1,0,0]);face(A,T,Bq,Bq,[0,0,1]);face(b1,b1,a,t,[0,0,-1]);return out}
// a shoe, heel to toe: one curve for the width, one for the height
const curve=a=>t=>{let i=0;while(i<a.length-2&&t>a[i+1][0])i++;const p=a[Math.max(i-1,0)][1],q=a[i][1],r=a[i+1][1],s=a[Math.min(i+2,a.length-1)][1],u=clamp((t-a[i][0])/(a[i+1][0]-a[i][0]),0,1);return q+.5*u*(r-p+u*(2*p-5*q+4*r-s+u*(3*(q-r)+s-p)))},wide=curve([[0,.052],[.25,.056],[.45,.05],[.72,.07],[1,.056]]),tall=curve([[0,.135],[.12,.15],[.3,.148],[.5,.108],[.75,.066],[1,.05]]);
function shoe(sole){const out={v:[],i:[]},n=36,L=.46;
 if(sole){const P=[[.001,0],[.97,0],[1.06,.008],[1.09,.02],[1.07,.036],[.9,.04]];grid(out,48,P.length-1,(i,j)=>{const a=i/48*2*PI,t=(1-C(a))/2,k=P[j][0];return{p:[Math.sign(S(a))*Math.pow(Math.abs(S(a)),.5)*wide(t)*k,P[j][1]+.012*Math.pow(t,4),(t-.5)*L*(.99+.03*k)],n:norm([S(a),.1,-C(a)]),u:[i/48,j],o:1}},true,true)}
 else grid(out,30,n,(i,j)=>{const a=j/n*PI,t=(1-C(a))/2,b=i/30*PI,r=Math.pow(S(a),.5);return{p:[C(b)*wide(t)*r,.03+.012*Math.pow(t,4)+Math.pow(S(b),.72)*tall(t)*Math.pow(S(a),.62),(t-.5)*L],n:norm([C(b),S(b),t<.5?-1:1]),u:[i/30,t],o:1}},false,true);return out}
const onShoe=([x,z],up)=>{const t=clamp(z/.46+.5,.001,.999),s=Math.sqrt(1-(1-2*t)**2),c=clamp(x/(wide(t)*Math.pow(s,.5)),-1,1);return[x,.03+.012*Math.pow(t,4)+Math.pow(Math.sqrt(1-c*c),.72)*tall(t)*Math.pow(s,.62)+up,z]},collar=(a,k)=>[.036*k*S(a),-.128+.062*k*C(a)];
const things=[
 // parcel
 [[solid(.19,.15,.22),'#b9946b','#c9a67c'],[move(solid(.192,.028,.2225,.005,.002),0,-.001,0),'#efe6d3','#efe6d3'],[move(solid(.05,.034,.003,.006,.001),.1,.2205,.075),'#fbfaf6','#fbfaf6']],
 // cup and saucer
 [[turned([[.001,0],[.07,0],[.13,.012],[.165,.03],[.168,.034],[.13,.022],[.07,.012],[.001,.011]]),'#f4f1ea','#e4dfd3'],[join(turned([[.045,.012],[.056,.014],[.09,.05],[.108,.1],[.112,.158],[.108,.161],[.104,.157],[.1,.1],[.08,.05],[.001,.04]]),tube(arc(.108,.095,0,.052,.04,-PI/2-.1,PI/2+.1),.009)),'#f4f1ea','#e4dfd3'],[turned([[.1015,.136],[.001,.1365]]),'#4d3020','#5f3d29']],
 // phone with a small app on it
 [[stand(solid(.115,.23,.02,.034,.008)),'#2c2f2b','#3a3e39'],[stand(move(solid(.104,.219,.004,.026,.0018),0,.0175,0)),'#f4f2ec','#f4f2ec'],[stand(join(move(solid(.083,.05,.004,.01,.0018),0,.02,-.125),move(solid(.083,.022,.004,.008,.0018),0,.02,-.03),move(solid(.083,.022,.004,.008,.0018),0,.02,.03))),'#c9c6ba','#c9c6ba',['cush','cush2']],[stand(move(solid(.083,.026,.004,.012,.0018),0,.02,.15)),'#a5472a','#a5472a']],
 // factory
 [[solid(.23,.14,.15),'#d9d0bf','#e4dccd'],[join(...[-.155,-.002,.151].map(x=>move(tooth(.0765,.14,.085),x,.15,0))),'#7a6f60','#8d8172',['head','head2']],[turned([[.034,.0],[.027,.4],[.031,.402],[.031,.42],[.02,.42],[.018,.36]],40),'#a5472a','#b65a3c',0,[[.17,-.09]]],[join(...[-.15,-.05,.05].map(x=>move(solid(.03,.004,.05,.0035,.0015),x,.06,.14)),move(solid(.035,.004,.09,.0035,.0015),.16,.002,.14)),'#53605f','#6b7a78']],
 // shopping bag
 [[solid(.15,.075,.29,.01,.004),'#73766a','#94968a',['frame','frame2']],[join(tube(arc(0,.285,.045,.055,.1,0,PI),.0052),tube(arc(0,.285,-.045,.055,.1,0,PI),.0052)),'#efe6d3','#efe6d3'],[move(solid(.05,.003,.05,.0025,.001),0,.12,.0755),'#f4f1ea','#f4f1ea']],
 // shoe
 [[shoe(false),'#a5472a','#bd6546'],[shoe(true),'#f4f1ea','#e4dfd3'],[join(tube(Array.from({length:33},(_,i)=>onShoe(collar(i/32*2*PI,1),.001)),.0062,8),...[0,1,2,3].map(i=>tube(Array.from({length:13},(_,q)=>onShoe([(q/6-1)*(.026+i*.002),-.035+i*.029],.002)),.0046,6))),'#f4f1ea','#f4f1ea'],[(()=>{const o={v:[],i:[]};grid(o,28,5,(i,j)=>({p:onShoe(collar(i/28*2*PI,Math.max(j/5,.01)),.0025),n:[0,1,0],u:[i,j],o:.8}),true);return o})(),'#3a211a','#3a211a']],
 // a chart that goes up
 [[join(...[.1,.16,.22].map((h,i)=>move(solid(.036,.036,h,.012,.006),-.15+i*.1,0,0))),'#b3a688','#cfc5ab',['cush','cush2']],[move(solid(.036,.036,.32,.012,.006),.15,0,0),'#4f5a49','#6c7a64',['line','frame2']],[solid(.21,.065,.012,.02,.004),'#f4f1ea','#e4dfd3']],
];

// tufting: soft dimples on a diamond grid
const tufts=[];{const nx=6,nz=7;for(let j=0;j<nz;j++)for(let i=0;i<nx-(j%2);i++)tufts.push([(-1+(2*i+1+(j%2))/nx)*(HX-.06),(-1+(2*j+1)/nz)*(HZ-.05)])}
const dimple=(d1,s1,d2,s2)=>(x,z)=>{let d=0;for(const[a,b]of tufts){const q=(x-a)**2+(z-b)**2;if(q<.09)d+=d1*Math.exp(-q/s1)+d2*Math.exp(-q/s2)}return-d};
const quilt=(x,z)=>{const a=(x+z)*PI/.2,b=(x-z)*PI/.2;return-.011*clamp(Math.max(.165-z,z-.835)/.05,0,1)*(Math.exp(-(S(a)**2)*26)+Math.exp(-(S(b)**2)*26))};
const channels=(a)=>-.02*Math.pow(Math.abs(C(a*PI/.148)),9);
const stitch=(a,y)=>{let d=0;for(const r of[.068,.13,.192]){const x=((a+(r===.13?.045:0))/.09)%1,q=Math.abs(x<0?x+1:x)-.5;d+=.0052*Math.exp(-((q*.09)**2+(y-r)**2)/.0003)}return-d};

const H={legs:.15,frame:.24,springs:.19,mattress:.26,topper:.085};
const N=small?56:104;
// [layer, mesh, height above the layer's floor, colour, second colour, pattern, softness, instances]
const col=h=>h.map?h.map(x=>Math.pow(x/255,2.2)):[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
const grids=[];for(let j=0,nz=small?11:14,nx=small?9:12;j<nz;j++)for(let i=0;i<nx;i++)grids.push([(-1+(2*i+1)/nx)*(HX-.07),(-1+(2*j+1)/nz)*(HZ-.07)]);
const legAt=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[a*(HX-.16),b*(HZ-.16)]);
// closed, the spring unit sits inside the frame
const closed=[0,-H.springs-.03,-H.springs-.02,-H.springs-.03,-H.springs-.03];
const parts=[
 {l:0,g:lathe([[.001,0],[.022,0],[.024,.01],[.037,H.legs]]),y:0,c:'#7a5637',d:'#5d3f27',p:0,i:legAt},
 {l:0,g:cushion({h:H.frame,n:small?96:180,side:channels,r:.035}),y:H.legs,c:'#ff5a26',d:'#ff8a4d',p:0,fab:['frame','frame2']},
 {l:0,g:piping(0,[.028,H.frame-.026]),y:H.legs,c:'#d8d2c3',d:'#d8d2c3',p:0},
 {l:0,g:headboard(),y:.02,c:'#c2224e',d:'#e8567a',p:0,fab:['head','head2']},
 {l:1,g:cushion({h:.03,hx:HX-.035,hz:HZ-.035,R:.1,n:20,m:2,r:.012,fine:1}),y:0,c:'#d9d3c5',d:'#c6bfae',p:4},
 {l:1,g:coil(H.springs-.05),y:.025,c:'#ffffff',d:'#9fa4ad',p:3,i:grids},
 {l:1,g:cushion({h:.03,hx:HX-.035,hz:HZ-.035,R:.1,n:40,m:2,r:.012,fine:1}),y:H.springs-.03,c:'#d9d3c5',d:'#c6bfae',p:4,s:1},
 {l:2,g:cushion({h:H.mattress,n:N,m:small?18:30,top:dimple(.02,.0065,.03,.0009),side:stitch,r:.032}),y:0,c:'#f1ece1',d:'#565d49',p:1,s:1,fab:[0,'line']},
 {l:2,g:piping(0,[.022,H.mattress-.02],.0125),y:0,c:'#e2411a',d:'#e2411a',p:0,s:1,fab:['line','line']},
 {l:2,g:dome(.017,.012),y:H.mattress-.047,c:'#e2411a',d:'#ff8a4d',p:0,s:1,i:tufts,fab:['line','frame2']},
 {l:3,g:cushion({h:H.topper,n:small?80:150,m:8,r:.034,top:quilt}),y:0,c:'#f4f0e7',d:'#e2dccd',p:4,s:1},
 {l:3,g:piping(0,[.012,H.topper-.012],.008),y:0,c:'#ff6a3d',d:'#ff6a3d',p:0,s:1,fab:['frame','frame']},
 {l:4,g:pillow(.37,.25,.085,1),y:.0,c:'#fbf9f4',d:'#e4dfd3',p:4,s:.8,i:[[-.42,-.7]]},
 {l:4,g:pillow(.37,.25,.085,4),y:.0,c:'#fbf9f4',d:'#e4dfd3',p:4,s:.8,i:[[.42,-.7]]},
 {l:4,g:pillow(.25,.17,.075,2),y:.055,c:'#ff6a3d',d:'#ffa27c',p:2,s:.8,fab:['cush','cush2'],i:[[-.12,-.41]]},
 {l:3,g:throwOver(.2,.8,.3),y:H.topper+.007,c:'#7d1535',d:'#c23a5c',fab:['throw','throw2'],p:2,s:1,two:1},
];
// stop four: the beds of everybody else. Stop five: a chart made of mattresses
const crowd=[];for(let j=0;j<(small?4:4);j++)for(let i=-(small?1:2);i<=(small?1:2);i++)if(i||j)crowd.push([i*2.55,-j*3.25]);
const deck=H.legs+H.frame,many=(g,y,c,d,fab,p=0)=>parts.push({l:4,crowd:1,g,y,c,d,p,fab,i:crowd});
many(cushion({h:H.frame,n:18,m:3,r:.035}),H.legs,'#ff5a26','#ff8a4d',['frame','frame2']);many(headboard(small?30:56),.02,'#c2224e','#e8567a',['head','head2']);
many(cushion({h:H.mattress+.05,n:14,m:3,r:.04}),deck,'#f4f0e7','#e2dccd');many(join(move(pillow(.37,.25,.085,1,12),-.42,0,-.7),move(pillow(.37,.25,.085,4,12),.42,0,-.7)),deck+H.mattress+.05,'#fbf9f4','#e4dfd3');
many(join(...legAt.map(([x,z])=>move(lathe([[.022,0],[.024,.01],[.037,H.legs]],8),x,0,z))),0,'#7a5637','#5d3f27');
parts.push({l:4,tower:1,g:cushion({h:H.mattress,n:small?16:30,m:small?8:14,r:.032,side:stitch}),y:0,c:'#f1ece1',d:'#565d49',p:1,fab:[0,'line']},{l:4,tower:1,g:piping(0,[.022,H.mattress-.02],.0125),y:0,c:'#e2411a',d:'#e2411a',p:0,fab:['line','line']});
// how wide and how tall every thing is, so each can stand in front at the same size
const size=[[1.32,1.42],...things.map(t=>{let r=0,h=0,low=9;for(const[g]of t)for(let i=1;i<g.v.length;i+=9)low=Math.min(low,g.v[i]);if(low<-.02)for(const[g]of t)move(g,0,-low,0);for(const[g,,,,at]of t){const[ox,oz]=at?at[0]:[0,0];for(let i=0;i<g.v.length;i+=9){r=Math.max(r,Math.hypot(g.v[i]+ox,g.v[i+2]+oz));h=Math.max(h,g.v[i+1])}}return[r,h]})];
things.forEach((t,o)=>t.forEach(([g,c,d,fab,i])=>parts.push({l:4,o,g,y:0,c,d,p:0,fab,i})));
const base=[0];base[1]=H.legs+H.frame;base[2]=base[1]+H.springs;base[3]=base[2]+H.mattress;base[4]=base[3]+H.topper;
const heights=[H.legs+H.frame,H.springs,H.mattress,H.topper,.17];

// ---------- program
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float o;layout(location=3)in vec2 t;layout(location=4)in vec3 a;
uniform mat4 V,L;uniform vec4 T;uniform vec3 U;uniform vec4 P;uniform float Q;uniform vec4 J;
out vec3 w,m;out float ao;out vec2 uv;out vec4 ls;
void main(){float us=U.x>=1.?1.:smoothstep(0.,1.,U.x*1.7-float(gl_InstanceID)/U.y*.7);vec3 q=(p*us+vec3(a.x,T.w*us+a.z,a.y))*J.w;q.x*=U.z;m=n;float cj=cos(J.z),sj=sin(J.z);mat2 rj=mat2(cj,-sj,sj,cj);q.xz=rj*q.xz;m.xz=rj*m.xz;float top=T.z<0.?1.:clamp(q.y/T.z,0.,1.);q.y*=T.y;float rim=smoothstep(.0,.3,min(.88-abs(q.x),1.-abs(q.z)));
 vec2 d=q.xz-P.xy;float s=P.w*P.w,e=exp(-dot(d,d)/s),k=P.z*Q*top*top*rim;q.y-=k*e;q.y+=k*.16*exp(-pow(length(d)-P.w*1.7,2.)/(s*.6));
 vec2 g=k*e*2.*d/s;m.xz-=g*m.y;m=normalize(m);q.y+=T.x;q.xz+=J.xy;w=q;ao=o*(1.-clamp(k*e*1.6,0.,.35));uv=t;ls=L*vec4(q,1);gl_Position=V*vec4(q,1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 w,m;in float ao;in vec2 uv;in vec4 ls;out vec4 c;
uniform vec3 K,K2,E,B,LD;uniform int p;uniform float D,G,F,X;uniform vec4 M;uniform vec4 Y;uniform sampler2DShadow sh;
float ign(vec2 v){return fract(52.9829189*fract(dot(v,vec2(.06711056,.00583715))));}
float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float shade(vec3 N,float rad){vec3 s=ls.xyz/ls.w*.5+.5;float b=.0012+.0035*(1.-max(dot(N,LD),0.)),r=0.,an=ign(gl_FragCoord.xy)*6.2831;for(int i=0;i<20;i++){float f=sqrt((float(i)+.5)/20.)*rad,h=float(i)*2.39996+an;r+=texture(sh,vec3(s.xy+vec2(cos(h),sin(h))*f,s.z-b));}return r/20.;}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec3 N=normalize(m),W=normalize(E-w);if(dot(N,W)<0.&&F>.5)N=-N;
 if(p==9){float r=length((w.xz-M.xy)*vec2(1.,.92))/M.z,s=shade(vec3(0,1,0),mix(.007,.034,smoothstep(.8,2.3,r))*M.w),cy=cos(Y.z),sy=sin(Y.z);vec2 f=mat2(cy,sy,-sy,cy)*(w.xz-Y.xy)/Y.w;float k=(1.-s)*.24*smoothstep(3.2,1.,r)*(1.-.9*X),h=mix(.42,.3,X)*exp(-pow(length(max(abs(f)-vec2(.74,.86),0.))*3.4,1.3));float A=clamp(k+h*(1.-k),0.,.9)+(ign(gl_FragCoord.xy)-.5)/120.;A=max(A,0.)*smoothstep(3.6,2.6,r);c=vec4(B*.16*A,A);return;}
 vec3 A=K;float sheen=.55,gloss=0.,fw=length(fwidth(uv));
 if(p==0){float v=noise(uv*vec2(38.,16.))*.6+noise(uv*90.)*.4;A=mix(K*.86,K2,.22*v);sheen=1.15;}
 if(p==1){float x=abs(fract(uv.x/.045)-.5)*.045,a=max(fwidth(uv.x),1e-5),s=smoothstep(a,-a,x-.0055)+.8*(smoothstep(a,-a,abs(x-.0115)-.001));A=mix(K,K2,.5*clamp(s,0.,1.));float h=sin(uv.x*1500.+uv.y*1500.)*.5+.5;A*=1.-.07*h*smoothstep(.004,.0008,fw);}
 if(p==2){vec2 k=uv*vec2(46.,46.);float v=abs(fract(k.x)-.5),y=fract(k.y+v*1.1),f=smoothstep(.6,.05,fw*46.);float st=smoothstep(0.,.35,y)*smoothstep(1.,.65,y)*smoothstep(.02,.2,v)*smoothstep(.5,.36,v);A=mix(K,K2,.32*st*f+.1);A*=mix(1.,.55+.6*st,f);N=normalize(N+.35*f*(st-.5)*vec3(.5,0,.5));sheen=.8;}
 if(p==4){float h=sin(uv.x*1100.)*sin(uv.y*1100.);A*=1.-.05*h*smoothstep(.005,.001,fw);A=mix(A,K2,.25*(1.-ao));}
 float nl=dot(N,LD),s=mix(nl>-.2?shade(N,.0046):0.,1.,X*.92),wrap=p==3?.0:.22,dif=max((nl+wrap)/(1.+wrap),0.)*mix(1.,s,smoothstep(-.2,.12,nl)),nv=max(dot(N,W),0.),up=N.y*.5+.5;
 float cover=1.-.62*G*smoothstep(-.2,.7,N.y);s=max(s,0.);
 vec3 sky=vec3(.97,.985,1.)*.6,gr=mix(B*.5,vec3(.25,.23,.2),.5),amb=mix(gr,sky,up)*ao*cover;
 vec3 col=A*(dif*vec3(2.62,2.5,2.34)*mix(.55,1.,ao)+amb*1.05);
 vec3 rl=normalize(vec3(.75,.32,-.8));float rim=max(dot(N,rl),0.);col+=A*rim*vec3(1.,.97,.92)*.28*ao;
 col+=sheen*mix(A,vec3(1.,.98,.94),.3)*pow(1.-nv,3.6)*(.35+.75*s)*ao*.7;
 if(p==3){vec3 R=reflect(-W,N);float st=smoothstep(.25,.95,R.y)*1.5+smoothstep(.55,.95,dot(R,normalize(vec3(-.6,.25,.75))))*2.2+smoothstep(.7,1.,dot(R,rl))*1.8+.12;col=mix(K2,K,.6)*(st*mix(.42,1.,s)+dif*.5)*cover+K2*.05;}
 col=film(col*.565);col=pow(col,vec3(1./2.2));col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.9);col=mix(col,pow(B,vec3(1./2.2)),D);col+=(ign(gl_FragCoord.xy)-.5)/255.;c=vec4(col,1);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const o=gl.createProgram();gl.attachShader(o,sh(gl.VERTEX_SHADER,v));gl.attachShader(o,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(o);if(!gl.getProgramParameter(o,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(o));const u={};for(let i=0;i<gl.getProgramParameter(o,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(o,i).name;u[n]=gl.getUniformLocation(o,n)}return{o,u}};
const main=prog(VS,FS),deep=prog(VS,`#version 300 es
precision mediump float;void main(){}`);
const SM=small?1024:2048,tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SM,SM,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
function upload(g,inst){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,1,24],[3,2,28]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)});
 const k=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,k);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array((inst||[[0,0]]).flatMap(q=>[q[0],q[1],q[2]||0])),gl.STATIC_DRAW);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,12,0);gl.vertexAttribDivisor(4,1);
 const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.STATIC_DRAW);return{vao,n:g.i.length,k:(inst||[0]).length,at:k}}
let tris=0;for(const q of parts){Object.assign(q,upload(q.g,q.i));tris+=q.n/3*q.k;q.g=null;q.c=col(q.c);q.d=col(q.d)}
const floor=upload({v:[[-1,-1],[1,-1],[-1,1],[1,1]].flatMap(([x,z])=>[x*30,0,z*30,0,1,0,1,0,0]),i:[0,2,1,1,2,3]});

// ---------- matrices
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const look=(e,t)=>{const z=norm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=norm([z[2],0,-z[0]]),y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x[0]*e[0]-x[1]*e[1]-x[2]*e[2],-y[0]*e[0]-y[1]*e[1]-y[2]*e[2],-z[0]*e[0]-z[1]*e[1]-z[2]*e[2],1])};
const LD=norm([-.62,1.15,.5]);
let VP=null,eye=[0,0,0];
const api={painting:0,
 // new fabric colours, blended in over a few frames
 paint(p,now){for(const g of parts)if(g.fab){if(g.fab[0])g.c1=col(p[g.fab[0]]);if(g.fab[1])g.d1=col(p[g.fab[1]])}api.painting=now?1:40},H,base,closed,heights,tris,offsets:closed.slice(),squash:[1,1,1,1,1],dim:[0,0,0,0,0],things:things.length,size,orbit:null,self:null,wide:0,girth:1,crowd:0,crowdAt:crowd,crowdDim:.5,area:null,pile:0,grow:1,
 // the mattresses of the chart: a list of x, z, height
 tower(list){api.pile=list.length;if(!list.length)return;const d=new Float32Array(list.flat());for(const g of parts)if(g.tower){gl.bindBuffer(gl.ARRAY_BUFFER,g.at);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);g.k=list.length}},
 // s: yaw, pitch, dist, ty, sx, sy, bg, press [x,z,depth,radius]

 render(s){
  if(api.painting){api.painting--;for(const g of parts)for(const[a,z]of[['c','c1'],['d','d1']])if(g[z])g[a]=g[a].map((v,i)=>v+(g[z][i]-v)*(api.painting?.16:1))}
  const one=devicePixelRatio||1,dpr=(one<1.5?1.5:Math.min(one,2))*(api.scale||1),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const cp=C(s.pitch),d=s.dist,t=[0,s.ty,0];eye=[t[0]+d*cp*S(s.yaw),t[1]+d*S(s.pitch),t[2]+d*cp*C(s.yaw)];
  const f=1/Math.tan(.19),n=Math.max(.5,d*.12),fr=Math.max(30,d+34),a=w/h,P=new Float32Array([f/a,0,0,0,0,f,0,0,-s.sx,-s.sy,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]);VP=mul(P,look(eye,t));
  const topY=base[4]+api.offsets[4],mid=topY*.42,far=api.area,R=far?far.r:1.62+topY*.34+api.wide*1.35,ld=far?far.r/2.6:1,lx=far?far.x:0,lz=far?far.z:0,le=[lx+LD[0]*6*ld,mid+LD[1]*6*ld,lz+LD[2]*6*ld],O=new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-2/12/ld,0,0,0,-1.02,1]),LP=mul(O,look(le,[lx,mid,lz]));
  const open=clamp((api.offsets[4]-closed[4])/1.2,0,1),bg=col(s.bg),pr=s.press||[0,0,0,.2];
  const draw=(q,shd)=>{gl.useProgram(q.o);const u=q.u;gl.uniformMatrix4fv(u.V,false,shd?LP:VP);if(u.L)gl.uniformMatrix4fv(u.L,false,LP);gl.uniform4f(u.P,...pr);
   if(!shd){gl.uniform3f(u.E,...eye);gl.uniform3f(u.B,...bg);gl.uniform3f(u.LD,...LD);gl.uniform1i(u.sh,0)}
   for(const g of parts){if(g.crowd||g.tower){if(g.crowd?api.crowd<=0:!api.pile)continue;gl.uniform4f(u.J,0,0,0,1);gl.uniform4f(u.T,0,1,-1,g.y);gl.uniform1f(u.Q,0);gl.uniform3f(u.U,g.crowd?api.crowd:api.grow,g.k,1);if(!shd){gl.uniform1f(u.G,0);gl.uniform3f(u.K,...g.c);gl.uniform3f(u.K2,...g.d);gl.uniform1i(u.p,g.p);gl.uniform1f(u.D,g.crowd?api.crowdDim:0);gl.uniform1f(u.F,0);gl.uniform1f(u.X,0)}gl.bindVertexArray(g.vao);gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0,g.k);continue}
    const l=g.l,far=g.o!=null,j=far?api.orbit&&api.orbit[g.o]:null;if(far&&(!j||j[3]<.01))continue;const me=api.self;if(!far&&me&&me[3]<.01)continue;gl.uniform3f(u.U,1,1,far?1:api.girth);if(j)gl.uniform4f(u.J,j[0],j[2],j[4],j[3]);else if(me)gl.uniform4f(u.J,me[0],me[2],me[4],me[3]);else gl.uniform4f(u.J,0,0,0,1);const y=j?j[1]:me?me[1]+(base[l]+api.offsets[l])*me[3]:base[l]+api.offsets[l];gl.uniform4f(u.T,y,j?1:api.squash[l],l>2?-1:heights[l],g.y);gl.uniform1f(u.Q,me?0:g.s||0);
    if(!shd){const gap=l<4?api.offsets[l+1]-api.offsets[l]:9;gl.uniform1f(u.G,l<4?Math.exp(-gap/.34):0);gl.uniform3f(u.K,...g.c);gl.uniform3f(u.K2,...g.d);gl.uniform1i(u.p,g.p);gl.uniform1f(u.D,j?j[5]:me?me[5]:api.dim[l]);gl.uniform1f(u.F,g.two||0);gl.uniform1f(u.X,open)}
    gl.bindVertexArray(g.vao);gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0,g.k)}};
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);draw(deep,true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  draw(main,false);
  if(s.floor!==0){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const u=main.u;gl.uniform4f(u.J,0,0,0,1);const me=api.self||[0,0,0,1,0];gl.uniform4f(u.Y,me[0],me[2],me[4],me[3]);gl.uniform4f(u.T,0,1,1,0);gl.uniform3f(u.U,1,1,1);gl.uniform1f(u.Q,0);gl.uniform1f(u.X,open);gl.uniform1i(u.p,9);gl.uniform4f(u.M,lx,lz,far?far.r/2.7:1+.42*api.wide,far?2.7/far.r*1.6:1);gl.bindVertexArray(floor.vao);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_INT,0,1)}
 },
 // distance and shift that place the whole bed inside a rectangle (x0,x1,y0,y1 in clip space)
 fit(yaw,pitch,ty,off,r,ring=null){const a=cv.clientWidth/cv.clientHeight,f=1/Math.tan(.19),cp=C(pitch),z=[cp*S(yaw),S(pitch),cp*C(yaw)],x=[C(yaw),0,-S(yaw)],y=[z[1]*x[2],z[2]*x[0]-z[0]*x[2],-z[1]*x[0]],pts=[];
  const box=(hx,z0,z1,y0,y1)=>{for(const X of[-hx,hx])for(const Z of[z0,z1])for(const Y of[y0-ty,y1-ty])pts.push([x[0]*X+x[2]*Z,y[0]*X+y[1]*Y+y[2]*Z,z[0]*X+z[1]*Y+z[2]*Z])};
  if(ring&&ring.box)box(ring.box[0],ring.box[1],ring.box[2],0,ring.box[3]);else if(ring)for(let i=0;i<24;i++){const q=i/24*2*PI;for(const[R,Z,h]of[[ring.r+.33,ring.z,.5],[ring.w,ring.f,ring.h]])for(const Y of[0,h]){const X=S(q)*R,D=Z+C(q)*R*(h>1&&Y?0:1);pts.push([X,y[1]*(Y-ty)-D*S(pitch),D*cp+(Y-ty)*S(pitch)])}}
  else{const g=api.girth;for(let l=0;l<5;l++)box((l===4?HX+.03:HX)*g,-HZ,HZ,base[l]+off[l],base[l]+off[l]+(l===4?.1:heights[l]));box((HX+.05)*g,-HZ-.24,-HZ-.12,off[0]+.2,off[0]+1.2);box(.8,-HZ+.1,-.45,base[4]+off[4],base[4]+off[4]+.17);}
  let d=9,e;for(let k=0;k<6;k++){e=[9,-9,9,-9];for(const p of pts){const w=d-p[2],X=p[0]*f/a/w,Y=p[1]*f/w;e=[Math.min(e[0],X),Math.max(e[1],X),Math.min(e[2],Y),Math.max(e[3],Y)]}d*=Math.max((e[1]-e[0])/Math.max(r[1]-r[0],.2),(e[3]-e[2])/Math.max(r[3]-r[2],.2))}
  return{dist:d,sx:(r[0]+r[1]-e[0]-e[1])/2,sy:(r[2]+r[3]-e[2]-e[3])/2}},
 project(x,y,z){const v=VP,X=v[0]*x+v[4]*y+v[8]*z+v[12],Y=v[1]*x+v[5]*y+v[9]*z+v[13],W=v[3]*x+v[7]*y+v[11]*z+v[15];return[(X/W*.5+.5)*cv.clientWidth,(.5-Y/W*.5)*cv.clientHeight]},
 // where a pointer meets the top of the bed
 hit(px,py,s){const d=s.dist,z=norm([eye[0],eye[1]-s.ty,eye[2]]),x=norm([z[2],0,-z[0]]),y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],a=cv.clientWidth/cv.clientHeight,k=Math.tan(.19),u=((px/cv.clientWidth)*2-1-s.sx)*a*k,v=(1-(py/cv.clientHeight)*2-s.sy)*k,r=[0,1,2].map(i=>x[i]*u+y[i]*v-z[i]),Y=base[4]+api.offsets[4]+.02,t=(Y-eye[1])/r[1];if(t<0)return null;const hx=eye[0]+r[0]*t,hz=eye[2]+r[2]*t;return Math.abs(hx)<HX+.05&&Math.abs(hz)<HZ+.05?[hx,hz]:null}
};
return api};
