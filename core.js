/* Kaavi core: shared drawing helpers, motifs, bands and plaster texture */
const $=id=>document.getElementById(id);
const cv=$('cv');let g=cv.getContext('2d');
const RED='#8b3626',LIME='#f1eadb',TAU=Math.PI*2;
let lw=3;
function rng(s){s=(s>>>0)||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hash(i,s){let h=Math.imul((i|0)^0x9e3779b9,0x85ebca6b)^s;h=Math.imul(h^h>>>13,0xc2b2ae35);return(h^h>>>16)>>>0}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const newSeed=()=>(Math.random()*4294967295)>>>0;
function size(W,H){if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g=cv.getContext('2d')}
function setInk(){g.strokeStyle=LIME;g.fillStyle=LIME;g.lineWidth=lw;g.lineCap='round';g.lineJoin='round'}
function C(x,y,r,f){g.beginPath();g.arc(x,y,Math.max(.5,r),0,TAU);f?g.fill():g.stroke()}
function Ln(...p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function petal(x,y,a,len,wd,f){const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len,nx=-Math.sin(a)*wd,ny=Math.cos(a)*wd,mx=(x+ex)/2,my=(y+ey)/2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx+nx,my+ny,ex,ey);g.quadraticCurveTo(mx-nx,my-ny,x,y);f?g.fill():g.stroke()}
function redDot(x,y,r){g.fillStyle=RED;C(x,y,r,1);g.fillStyle=LIME}
function redFillStroke(){g.fillStyle=RED;g.fill();g.fillStyle=LIME;g.stroke()}

/* plaster texture */
const mot=(()=>{const c=document.createElement('canvas');c.width=600;c.height=400;const x=c.getContext('2d'),r=rng(3);for(let i=0;i<220;i++){x.fillStyle=r()<.5?'rgba(60,15,8,.10)':'rgba(200,120,90,.07)';const ex=r()*600,ey=r()*400,rx=20+r()*70,ry=10+r()*40,ro=r()*3;for(const dx of[-600,0,600])for(const dy of[-400,0,400]){x.beginPath();x.ellipse(ex+dx,ey+dy,rx,ry,ro,0,TAU);x.fill()}}return c})();
const texCache={};
function texture(W,H){const k=W+'x'+H;if(texCache[k])return texCache[k];const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),d=x.createImageData(W,H),a=d.data,r=rng(7);
for(let i=0;i<a.length;i+=4){const v=r();const dk=v<.55;a[i]=a[i+1]=a[i+2]=dk?35:255;a[i+3]=(v<.04||v>.97)?70:(r()*20)|0}
x.putImageData(d,0,0);return texCache[k]=c}
function wall(W,H,off=0){g.fillStyle=RED;g.fillRect(0,0,W,H);const s=-(((off%600)+600)%600);for(let x=s;x<W;x+=600)for(let y=0;y<H;y+=400)g.drawImage(mot,x,y)}
function finish(W,H){g.drawImage(texture(W,H),0,0)}

/* motifs: each fits inside the box x,y,w,h */
function rosette(x,y,w,h,r){const cx=x+w/2,cy=y+h/2,R=Math.min(w,h)*.44,n=pick(r,[8,10,12,16]);
C(cx,cy,R);C(cx,cy,R*.84);
for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU;C(cx+Math.cos(a)*R*.92,cy+Math.sin(a)*R*.92,R*.028,1)}
for(let i=0;i<n;i++){const a=i/n*TAU;petal(cx+Math.cos(a)*R*.18,cy+Math.sin(a)*R*.18,a,R*.62,R*.13,0)}
for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;petal(cx+Math.cos(a)*R*.18,cy+Math.sin(a)*R*.18,a,R*.4,R*.075,1)}
C(cx,cy,R*.17,1);redDot(cx,cy,R*.07)}

function lotus(x,y,w,h,r){const cx=x+w/2,s=Math.min(w,h*1.2),y0=y+h*.72,n=pick(r,[5,7,9]);
for(const sd of[-1,1]){const bx=cx+sd*s*.36,by=y0-s*.28;g.beginPath();g.moveTo(cx+sd*s*.1,y0);g.quadraticCurveTo(bx,y0-s*.05,bx,by);g.stroke();petal(bx,by,-Math.PI/2,s*.12,s*.04,1)}
for(let i=0;i<n;i++){const t=i/(n-1)-.5,a=-Math.PI/2+t*2.3,len=s*(.42-Math.abs(t)*.25);petal(cx,y0,a,len,len*.28,0);if(Math.abs(t)<.3)petal(cx,y0,a,len*.55,len*.12,1)}
for(let k=0;k<3;k++){g.beginPath();const yy=y0+s*.06+k*s*.05;for(let i=0;i<=40;i++){const xx=cx-s*.42+i*s*.021,yv=yy+Math.sin(i*.8+k)*s*.012;i?g.lineTo(xx,yv):g.moveTo(xx,yv)}g.stroke()}}

function kalasha(x,y,w,h,r){const cx=x+w/2,s=Math.min(w*1.1,h),yb=y+h/2+s*.4,pw=s*.24,top=yb-s*.42,by=yb-s*.05;
Ln(cx-pw*.45,yb,cx+pw*.45,yb);Ln(cx-pw*.32,yb,cx-pw*.2,by);Ln(cx+pw*.32,yb,cx+pw*.2,by);
for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.42,bx=cx+(i-2)*pw*.12,b0=top-s*.04;petal(bx,b0,a,s*.2,s*.045,0);Ln(bx,b0,bx+Math.cos(a)*s*.17,b0+Math.sin(a)*s*.17)}
g.beginPath();g.ellipse(cx,top-s*.11,pw*.38,s*.075,0,0,TAU);redFillStroke();
for(const k of[-.5,0,.5]){g.beginPath();g.ellipse(cx+k*pw*.3,top-s*.11,pw*.06,s*.06,0,0,TAU);g.stroke()}
Ln(cx,top-s*.185,cx-s*.03,top-s*.24);Ln(cx,top-s*.185,cx+s*.03,top-s*.24);Ln(cx,top-s*.185,cx,top-s*.25);
g.beginPath();g.moveTo(cx-pw*.2,by);g.bezierCurveTo(cx-pw*1.15,by-s*.02,cx-pw*1.1,top+s*.08,cx-pw*.28,top+s*.04);g.lineTo(cx+pw*.28,top+s*.04);g.bezierCurveTo(cx+pw*1.1,top+s*.08,cx+pw*1.15,by-s*.02,cx+pw*.2,by);g.closePath();redFillStroke();
const mid=(by+top)/2+s*.02;g.save();g.clip();Ln(cx-pw*2,mid-s*.035,cx+pw*2,mid-s*.035);Ln(cx-pw*2,mid+s*.035,cx+pw*2,mid+s*.035);
g.beginPath();for(let i=0;i<=16;i++){const xx=cx-pw*1.2+i*pw*.15,yy=mid+(i%2?-1:1)*s*.025;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke();
for(let i=0;i<7;i++)C(cx-pw*.75+i*pw*.25,mid+s*.08,s*.012,1);
for(let i=0;i<5;i++)petal(cx-pw*.6+i*pw*.3,mid-s*.06,-Math.PI/2,s*.05,s*.015,1);g.restore();
Ln(cx-pw*.28,top+s*.04,cx-pw*.24,top-s*.02);Ln(cx+pw*.28,top+s*.04,cx+pw*.24,top-s*.02);
g.beginPath();g.ellipse(cx,top-s*.025,pw*.5,s*.018,0,0,TAU);redFillStroke()}

function peacock(x,y,w,h,r,flip){g.save();if(flip){g.translate(2*x+w,0);g.scale(-1,1)}
const s=Math.min(w,h)*.95,bx=x+w*.32,by=y+h/2+s*.08,fy=by+s*.37,nf=9,sx=bx+s*.08,sy=by+s*.02;
for(let i=0;i<nf;i++){const a=-.55+i/(nf-1)*1.35,L=s*(.46+.06*Math.sin(i*1.7)),ex=sx+Math.cos(a)*L,ey=sy+Math.sin(a)*L;
g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(sx+Math.cos(a-.12)*L*.5,sy+Math.sin(a-.12)*L*.5,ex,ey);g.stroke();
for(let k=1;k<4;k++){const t=k/4,px=sx+(ex-sx)*t,py=sy+(ey-sy)*t;petal(px,py,a-.6,s*.035,s*.008,1);petal(px,py,a+.6,s*.035,s*.008,1)}
g.save();g.translate(ex,ey);g.rotate(a);g.beginPath();g.ellipse(0,0,s*.045,s*.03,0,0,TAU);g.fill();redDot(s*.005,0,s*.013);g.restore()}
Ln(bx-s*.03,by+s*.07,bx-s*.05,fy);Ln(bx+s*.04,by+s*.07,bx+s*.04,fy);
for(const lx of[bx-s*.05,bx+s*.04])Ln(lx-s*.04,fy+s*.025,lx,fy,lx+s*.04,fy+s*.025);
g.beginPath();g.ellipse(bx,by,s*.14,s*.09,-.35,0,TAU);redFillStroke();
petal(bx-s*.06,by-s*.01,.15,s*.2,s*.04,0);for(let i=0;i<4;i++)C(bx-s*.08+i*s*.03,by+s*.04-i*s*.005,s*.01,1);
const hx=bx-s*.1,hy=by-s*.36;g.beginPath();g.moveTo(bx-s*.13,by-s*.02);g.quadraticCurveTo(bx-s*.2,by-s*.2,hx-s*.025,hy+s*.03);g.lineTo(hx+s*.03,hy+s*.035);g.quadraticCurveTo(bx-s*.06,by-s*.18,bx,by-s*.075);redFillStroke();
for(let k=-1;k<=1;k++){const ex=hx+k*s*.03+s*.01,ey=hy-s*.12;Ln(hx+k*s*.008,hy-s*.035,ex,ey);C(ex,ey,s*.012,1)}
C(hx,hy,s*.04,1);redDot(hx-s*.01,hy-s*.006,s*.011);
Ln(hx-s*.035,hy-s*.01,hx-s*.085,hy+s*.012,hx-s*.035,hy+s*.024);
g.restore()}

function pair(x,y,w,h,r){const hh=Math.min(h,w*.55);y+=(h-hh)/2;h=hh;const pw=w*.38;peacock(x,y,pw,h,r,1);peacock(x+w-pw,y,pw,h,r,0);kalasha(x+pw,y+h*.12,w-2*pw,h*.88,r)}

function fish(x,y,w,h,r){const cx=x+w/2,cy=y+h/2,s=Math.min(w,h*1.3)*.9;
for(const sd of[-1,1]){g.save();g.translate(cx,cy+sd*s*.17);if(sd>0)g.scale(-1,1);
g.beginPath();g.moveTo(-s*.3,0);g.quadraticCurveTo(0,-s*.17,s*.32,0);g.quadraticCurveTo(0,s*.17,-s*.3,0);g.stroke();
g.save();g.clip();for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){g.beginPath();g.arc(-s*.16+i*s*.06+(j%2?s*.03:0),j*s*.035,s*.028,-1.3,1.3);g.stroke()}g.restore();
Ln(-s*.3,0,-s*.42,-s*.09,-s*.39,0,-s*.42,s*.09,-s*.3,0);petal(0,-s*.08,-2.6,s*.1,s*.025,1);
Ln(s*.14,-s*.07,s*.13,s*.07);C(s*.22,-s*.02,s*.022,1);g.restore()}
for(let i=0;i<3;i++)C(cx+s*(.36+i*.03),cy-s*(.12+i*.07),s*(.012+i*.006),0)}

function deepa(x,y,w,h,r){const cx=x+w/2,s=Math.min(w*1.3,h),yb=y+h/2+s*.45;
g.beginPath();g.ellipse(cx,yb,s*.16,s*.03,0,0,TAU);g.stroke();Ln(cx-s*.1,yb-s*.01,cx-s*.03,yb-s*.08);Ln(cx+s*.1,yb-s*.01,cx+s*.03,yb-s*.08);
let yy=yb-s*.08;for(let t=0;t<3;t++){const seg=s*.2;Ln(cx-s*.022,yy,cx-s*.022,yy-seg);Ln(cx+s*.022,yy,cx+s*.022,yy-seg);g.beginPath();g.arc(cx,yy-seg*.5,s*.035,0,TAU);redFillStroke();
yy-=seg;const dw=s*(.3-t*.07);g.beginPath();g.moveTo(cx-dw,yy);g.quadraticCurveTo(cx,yy+s*.07,cx+dw,yy);g.closePath();redFillStroke();
const nl=5-t;for(let i=0;i<nl;i++){const lx=cx-dw+(i+.5)*(2*dw/nl);petal(lx,yy-s*.005,-Math.PI/2,s*.07,s*.018,1)}}
petal(cx,yy-s*.02,-Math.PI/2,s*.14,s*.045,0);petal(cx,yy-s*.03,-Math.PI/2,s*.08,s*.02,1)}

function jali(x,y,w,h,r){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const st=Math.min(w,h)/pick(r,[3,4,5]);
for(let k=-h-st;k<w+h+st;k+=st){Ln(x+k,y,x+k+h,y+h);Ln(x+k,y,x+k-h,y+h)}
for(let a=-40;a<40;a++)for(let b=-40;b<40;b++){const u=(a+.5)*st,v=(b+.5)*st,px=x+(u+v)/2,py=y+(v-u)/2;if(px>x&&px<x+w&&py>y&&py<y+h){for(let i=0;i<4;i++)petal(px,py,i*Math.PI/2,st*.22,st*.06,1);redDot(px,py,st*.04)}}
g.restore();g.strokeRect(x,y,w,h)}

function vine(x,y,w,h,r){g.save();let L=w,T=h;if(h>w){g.translate(x+w,y);g.rotate(Math.PI/2);L=h;T=w}else g.translate(x,y);
const wl=T*1.7,amp=T*.2,mid=T/2;g.beginPath();for(let u=0;u<=L;u+=3){const v=mid+Math.sin(u/wl*TAU)*amp;u?g.lineTo(u,v):g.moveTo(u,v)}g.stroke();
for(let u=wl/4,k=0;u<L-T*.15;u+=wl/2,k++){const sd=k%2?-1:1,v=mid+sd*amp;
petal(u,v,sd*Math.PI/2-.5*sd,T*.2,T*.06,1);
const ox=u+wl*.04,oy=mid-sd*T*.06,R=T*.17;g.beginPath();for(let t=0;t<=1.001;t+=.04){const a=sd*Math.PI/2+sd*t*3*Math.PI,rr=R*(1-t*.8),px=ox+Math.cos(a)*rr,py=oy+Math.sin(a)*rr;t?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();C(ox,oy,T*.03,1)}
g.restore()}

const MOTIFS={rosette,lotus,kalasha,peacock:(x,y,w,h,r)=>peacock(x,y,w,h,r,r()<.5),pair,fish,deepa,jali,vine};
const SIDE=['rosette','fish','lotus','deepa','jali','rosette'],TMAIN=['kalasha','deepa','lotus','rosette','peacock'],ALL=['rosette','fish','lotus','deepa','jali','kalasha','peacock','pair'];

/* border bands, drawn along a strip from u=0..len, v=0 (outer edge) .. t */
const BANDS={
zig:{p:t=>t*.8,f:(u,t,p)=>{Ln(u,t*.78,u+p/2,t*.22,u+p,t*.78);C(u+p/2,t*.62,t*.06,1);C(u,t*.32,t*.05,1)}},
scallop:{p:t=>t*.7,f:(u,t,p)=>{g.beginPath();g.arc(u+p/2,t*.78,p/2*.92,Math.PI,0);g.stroke();C(u+p/2,t*.6,t*.07,1)}},
beads:{p:t=>t*.6,f:(u,t,p)=>{C(u+p/2,t/2,t*.22,0);C(u+p/2,t/2,t*.07,1)}},
diamond:{p:t=>t*.9,f:(u,t,p)=>{Ln(u,t/2,u+p/2,t*.2,u+p,t/2,u+p/2,t*.8,u,t/2);C(u+p/2,t/2,t*.07,1)}},
leaf:{p:t=>t*.55,f:(u,t,p)=>petal(u,t*.75,-.9,t*.6,t*.1,1)},
wave:{p:t=>t*1.1,f:(u,t,p)=>{g.beginPath();for(let i=0;i<=12;i++){const uu=u+i/12*p,v=t/2+Math.sin(i/12*TAU)*t*.2;i?g.lineTo(uu,v):g.moveTo(uu,v)}g.stroke();C(u+p*.25,t*.27,t*.06,1);C(u+p*.75,t*.73,t*.06,1)}}};
const BK=Object.keys(BANDS);
function band(type,len,t,off=0){const B=BANDS[type],p=B.p(t);g.save();g.beginPath();g.rect(0,0,len,t);g.clip();Ln(0,lw*.7,len,lw*.7);Ln(0,t-lw*.7,len,t-lw*.7);const s=-(((off%p)+p)%p)-p;for(let u=s;u<len+p;u+=p)B.f(u,t,p);g.restore()}
function flower(cx,cy,R){for(let i=0;i<4;i++)petal(cx,cy,i*Math.PI/2+Math.PI/4,R,R*.3,1);redDot(cx,cy,R*.14)}
function frame(x,y,w,h,t,type){const S=[[x+t,y,0,w-2*t],[x+w-t,y+h,Math.PI,w-2*t],[x,y+h-t,-Math.PI/2,h-2*t],[x+w,y+t,Math.PI/2,h-2*t]];
for(const[a,b,rot,len]of S){g.save();g.translate(a,b);g.rotate(rot);band(type,len,t);g.restore()}
for(const[a,b]of[[x,y],[x+w-t,y],[x,y+h-t],[x+w-t,y+h-t]]){g.strokeRect(a+lw,b+lw,t-2*lw,t-2*lw);flower(a+t/2,b+t/2,t*.32)}}
function panel(x,y,w,h,motif,r,arch){const fn=typeof motif==='function'?motif:MOTIFS[motif];g.strokeRect(x,y,w,h);const p=Math.min(w,h)*.05+lw*2;g.strokeRect(x+p*.5,y+p*.5,w-p,h-p);
let ix=x+p,iy=y+p,iw=w-2*p,ih=h-2*p;
if(arch){const ah=Math.min(ih*.28,iw*.45);g.beginPath();g.moveTo(ix,iy+ih);g.lineTo(ix,iy+ah);g.quadraticCurveTo(ix,iy,ix+iw/2,iy);g.quadraticCurveTo(ix+iw,iy,ix+iw,iy+ah);g.lineTo(ix+iw,iy+ih);g.stroke();
C(ix+iw*.1,iy+ah*.28,ah*.07,1);C(ix+iw*.9,iy+ah*.28,ah*.07,1);
iy+=ah*.55;ih-=ah*.55;ix+=iw*.06;iw*=.88}
fn(ix,iy,iw,ih,r)}

/* Kaavi Studio logo: a lotus blooming from a pond (64 by 64 drawing) */
const LOGO={petals:["M32 10C38.5 18 38.5 29 32 38C25.5 29 25.5 18 32 10Z","M30.6 38.5C23 37 17.5 30.5 16 21.5C24 22.5 29.5 29 30.6 38.5Z","M33.4 38.5C41 37 46.5 30.5 48 21.5C40 22.5 34.5 29 33.4 38.5Z","M29.5 40C21.5 41 13.5 38 9.5 32.5C18 30.5 25.5 34 29.5 40Z","M34.5 40C42.5 41 50.5 38 54.5 32.5C46 30.5 38.5 34 34.5 40Z"],
waves:["M9 46Q14.5 43 20 46T31 46T42 46T53 46","M14 52.5Q19.5 49.5 25 52.5T36 52.5T47 52.5","M21 58.5Q26.5 55.5 32 58.5T43 58.5"]};
function drawLogoMark(x,X,Y,S,col){x.save();x.translate(X,Y);x.scale(S/64,S/64);x.fillStyle=col;x.strokeStyle=col;x.lineWidth=2.6;x.lineCap='round';for(const p of LOGO.petals)x.fill(new Path2D(p));for(const p of LOGO.waves)x.stroke(new Path2D(p));x.restore()}
