/* Kaavi studio: murals, frieze, prompt, photo */
/*MURAL*/
/* mural */
let mseed=newSeed();
function mural(){const W=1200,H=800;size(W,H);const r=rng(mseed);lw=3;wall(W,H);setInk();
const m=18,t=54;frame(m,m,W-2*m,H-2*m,t,pick(r,BK));
const o=m+t+8,t2=26;frame(o,o,W-2*o,H-2*o,t2,pick(r,['beads','diamond','leaf','zig']));
const X=o+t2+12,IW=W-2*X,IH=H-2*X,G=12;let lay=$('layout').value;if(lay==='any')lay=pick(r,['temple','grid','band']);
if(lay==='temple'){const cw=IW*.44,vw=IW*.07,sw=(IW-cw-2*vw-4*G)/2,ph=(IH-G)/2,s1=r()*1e9|0,s2=r()*1e9|0,m1=pick(r,SIDE),m2=pick(r,SIDE);
for(const sd of[0,1]){const px=sd?X+IW-sw:X;panel(px,X,sw,ph,m1,rng(s1));panel(px,X+ph+G,sw,ph,m2,rng(s2));const vx=sd?X+IW-sw-G-vw:X+sw+G;g.strokeRect(vx,X,vw,IH);vine(vx+4,X+4,vw-8,IH-8,rng(s1))}
panel(X+sw+vw+2*G,X,cw,IH,pick(r,TMAIN),r,true)}
else if(lay==='grid'){const cw=(IW-2*G)/3,ch=(IH-G)/2,arch=r()<.6;for(let j=0;j<2;j++)for(let i=0;i<3;i++)panel(X+i*(cw+G),X+j*(ch+G),cw,ch,pick(r,ALL),r,arch&&j===0)}
else{const h1=170,vh=50,h3=IH-h1-vh-2*G,n=5,cw=(IW-(n-1)*G)/n,mA=pick(r,SIDE),mB=pick(r,['rosette','jali']),sA=r()*1e9|0,sB=r()*1e9|0;
for(let i=0;i<n;i++)panel(X+i*(cw+G),X,cw,h1,i%2?mA:mB,rng(i%2?sA:sB));
g.strokeRect(X,X+h1+G,IW,vh);vine(X+4,X+h1+G+4,IW-8,vh-8,r);
panel(X,X+h1+vh+2*G,IW,h3,'pair',r,false)}
finish(W,H)}

/* endless frieze */
let off=0,fseed=newSeed(),play=!matchMedia('(prefers-reduced-motion: reduce)').matches,speed=1,raf=0,last=0,drag=null;
const FM=['rosette','pair','fish','lotus','deepa','kalasha','jali','peacock','rosette','pair'];
function frieze(){const W=1200,H=440;size(W,H);lw=3;wall(W,H,off);setInk();const r=rng(fseed),b1=pick(r,BK),b2=pick(r,['beads','diamond','leaf']);
const t=44,t2=20;g.save();g.translate(0,10);band(b1,W,t,off);g.restore();g.save();g.translate(W,H-10);g.rotate(Math.PI);band(b1,W,t,-off);g.restore();
g.save();g.translate(0,10+t+6);band(b2,W,t2,off);g.restore();g.save();g.translate(W,H-10-t-6);g.rotate(Math.PI);band(b2,W,t2,-off);g.restore();
const y0=10+t+6+t2+10,ph=H-2*y0,P=330,PW=260;
for(let i=Math.floor(off/P)-1;i<=Math.floor((off+W)/P)+1;i++){const px=i*P-off,pr=rng(hash(i,fseed));
panel(px+8,y0,PW,ph,pick(pr,FM),pr,pr()<.5);const vx=px+8+PW+10;g.strokeRect(vx,y0,P-PW-20,ph);vine(vx+4,y0+4,P-PW-28,ph-8,rng(hash(i,fseed+1)))}
finish(W,H)}
function loop(t){const dt=Math.min(50,t-(last||t));last=t;if(play&&!drag)off+=speed*dt*.06;frieze();raf=requestAnimationFrame(loop)}
/*SAMPLE*/
function sample(){const c=document.createElement('canvas');c.width=900;c.height=600;const x=c.getContext('2d');
let gr=x.createLinearGradient(0,0,0,380);gr.addColorStop(0,'#5d84b8');gr.addColorStop(1,'#e8d7b8');x.fillStyle=gr;x.fillRect(0,0,900,600);
x.fillStyle='#fff8e0';x.beginPath();x.arc(640,170,70,0,TAU);x.fill();
x.fillStyle='#7d8a8f';x.beginPath();x.moveTo(0,330);x.quadraticCurveTo(200,230,420,320);x.quadraticCurveTo(600,260,900,330);x.lineTo(900,380);x.lineTo(0,380);x.fill();
gr=x.createLinearGradient(0,370,0,600);gr.addColorStop(0,'#3d6d8f');gr.addColorStop(1,'#a8c4c8');x.fillStyle=gr;x.fillRect(0,370,900,150);
x.fillStyle='#e2cc9c';x.beginPath();x.moveTo(0,500);x.quadraticCurveTo(450,470,900,510);x.lineTo(900,600);x.lineTo(0,600);x.fill();
x.strokeStyle='#cfe0e3';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(60+i*110,410+i%3*25);x.lineTo(110+i*110,410+i%3*25);x.stroke()}
const palm=(px,py,hh,lean)=>{x.strokeStyle='#2c2a24';x.lineWidth=14;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+lean,py-hh*.5,px+lean*1.4,py-hh);x.stroke();
const tx=px+lean*1.4,ty=py-hh;x.fillStyle='#2f3d26';for(let k=0;k<7;k++){const an=-Math.PI+k*Math.PI/6+.1;x.beginPath();x.moveTo(tx,ty);x.quadraticCurveTo(tx+Math.cos(an)*90,ty+Math.sin(an)*60-30,tx+Math.cos(an)*150,ty+Math.sin(an)*40+40);x.quadraticCurveTo(tx+Math.cos(an)*80,ty+Math.sin(an)*40,tx,ty);x.fill()}};
palm(150,560,300,40);palm(780,570,250,-50);
x.fillStyle='#3a2a20';x.beginPath();x.moveTo(380,440);x.quadraticCurveTo(470,470,560,432);x.lineTo(540,452);x.quadraticCurveTo(470,468,400,456);x.fill();x.fillRect(466,360,5,82);
x.fillStyle='#efe3c8';x.beginPath();x.moveTo(472,362);x.lineTo(530,428);x.lineTo(472,428);x.fill();return c}
/*PROMPT*/
/* photo to Kaavi: smooth engine in photo-worker.js */
let usingSample=true,pw=null,pjob=0,pBusy=false,pQueued=false,pLoaded=false;
try{pw=new Worker('photo-worker.js');pw.onmessage=e=>{const m=e.data;if(m.type==='done')photoDone(m);else{pBusy=false;$('msg').textContent='The photo engine hit a problem. Try a smaller picture.'}};pw.onerror=()=>{pw=null;pBusy=false;if(pLoaded)photo()}}catch(e){pw=null}
let lastGray=null,otsu=0;
function prep(img){const max=760,sc=Math.min(1,max/Math.max(img.width,img.height)),W=Math.max(16,Math.round(img.width*sc)),H=Math.max(16,Math.round(img.height*sc));
const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H).data,n=W*H,gray=new Float32Array(n);let sum=0;
for(let i=0;i<n;i++){const v=(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255;gray[i]=v;sum+=v}
const hist=new Array(256).fill(0);for(let i=0;i<n;i++)hist[Math.min(255,gray[i]*255|0)]++;let sw=0,sb=0,wb=0,best=0,th=128;for(let i=0;i<256;i++)sw+=i*hist[i];for(let t=0;t<256;t++){wb+=hist[t];if(!wb)continue;const wf=n-wb;if(!wf)break;sb+=t*hist[t];const mb=sb/wb,mf=(sw-sb)/wf,v=wb*wf*(mb-mf)*(mb-mf);if(v>best){best=v;th=t}}otsu=Math.round(th/2.55);
$('lvl').value=$('style').value==='poster'?otsu:Math.round(sum/n*100);lastGray={gray,W,H};sendLoad();showVal()}
function sendLoad(){const{gray,W,H}=lastGray;if(pw)pw.postMessage({type:'load',gray:gray.slice(0),W,H});else if(window.KPhoto)KPhoto.load(gray,W,H);pLoaded=true}
function params(){return{sigma:+(2.3-$('fine').value/100*1.5).toFixed(2),detail:$('edge').value/100,light:$('lvl').value/100,thick:$('thick').value/100,style:$('style').value,swap:$('swap').checked,maxOut:1600}}
function photo(){if(!pLoaded)return;if(pBusy){pQueued=true;return}pBusy=true;$('pwork').textContent='Carving…';const p=params(),id=++pjob;
if(pw)pw.postMessage({type:'render',id,p});else setTimeout(()=>{const o=KPhoto.render(p);photoDone({W:o.W,H:o.H,buf:o.buf})},10)}
function photoDone(m){pBusy=false;$('pwork').textContent='';if(mode==='photo'){const tmp=document.createElement('canvas');tmp.width=m.W;tmp.height=m.H;const tx=tmp.getContext('2d'),id=tx.createImageData(m.W,m.H);id.data.set(m.buf);tx.putImageData(id,0,0);
const W=m.W,H=m.H,F=$('frame').checked?Math.round(Math.max(W,H)*.07):0,CW=W+2*F,CH=H+2*F;size(CW,CH);wall(CW,CH);g.drawImage(tmp,F,F);
if(F){lw=Math.max(2,CW/450);setInk();frame(F*.1,F*.1,CW-F*.2,CH-F*.2,F*.72,'scallop');g.strokeRect(F-lw*1.5,F-lw*1.5,W+lw*3,H+lw*3)}
finish(CW,CH)}
if(pQueued){pQueued=false;photo()}}
function showVal(){for(const id of['fine','edge','lvl','thick']){const o=$(id+'V');if(o)o.textContent=$(id).value}}

/* modes, tabs and controls */
const MODES=['mural','frieze','make','photo','game'];
let mode='mural';
function show(){for(const k of MODES){const t=$('t-'+k);t.setAttribute('aria-selected',k===mode);t.tabIndex=k===mode?0:-1;const c=$('c-'+k);if(c)c.classList.toggle('hide',k!==mode)}
$('v-studio').classList.toggle('hide',mode==='game');$('v-game').classList.toggle('hide',mode!=='game');
$('photoNote').classList.toggle('hide',!(mode==='photo'&&usingSample));$('fallback').classList.add('hide');$('msg').textContent='';
cancelAnimationFrame(raf);raf=0;last=0;if(mode==='game')Game.start();else Game.stop();if(mode==='make')Design.show();else Design.hide();
if(mode==='mural')mural();else if(mode==='frieze'){frieze();raf=requestAnimationFrame(loop)}else if(mode==='photo'){if(!pLoaded)prep(sample());photo()}}
function go(k,push){if(!MODES.includes(k))k='mural';mode=k;show();if(push&&location.hash!=='#'+k){try{history.replaceState(null,'','#'+k)}catch(e){location.hash=k}}}
for(const k of MODES)$('t-'+k).onclick=()=>go(k,true);
$('tabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const i=MODES.indexOf(mode),n=MODES[(i+(e.key==='ArrowRight'?1:MODES.length-1))%MODES.length];go(n,true);$('t-'+n).focus()});
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(k&&k!==mode)go(k)});
$('newMural').onclick=()=>{mseed=newSeed();mural()};$('layout').onchange=mural;
$('play').onclick=()=>{play=!play;$('play').textContent=play?'Pause':'Play'};$('play').textContent=play?'Pause':'Play';
$('newFrieze').onclick=()=>{fseed=newSeed();off=0};$('speed').oninput=e=>{speed=+e.target.value};
cv.addEventListener('pointerdown',e=>{if(mode!=='frieze')return;drag={x:e.clientX,o:off};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(drag)off=drag.o-(e.clientX-drag.x)*cv.width/cv.clientWidth});
cv.addEventListener('pointerup',()=>{drag=null});cv.addEventListener('pointercancel',()=>{drag=null});
for(const id of['style','fine','edge','lvl','thick','frame','swap'])$(id).addEventListener('input',()=>{showVal();photo()});
$('file').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const url=URL.createObjectURL(f),im=new Image();
im.onload=()=>{prep(im);URL.revokeObjectURL(url);usingSample=false;$('photoNote').classList.add('hide');photo()};
im.onerror=()=>{$('msg').textContent="That file couldn't be opened as a picture. Try a JPG or PNG."};im.src=url};
$('d-poster').onclick=()=>{go('photo',true);$('style').value='poster';$('fine').value=88;showVal();if(otsu)$('lvl').value=otsu;$('file').click();photo()};
$('style').addEventListener('change',()=>{if($('style').value==='poster'&&otsu){$('lvl').value=otsu;showVal()}});

/* watermark: every saved or shared picture carries a small carved label */
const SITE='hpmadival.github.io/Kaavi-Studio';
function wm(){const W=cv.width,H=cv.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(cv,0,0);
/* a faint lotus mark pressed into the plaster: soft shadow, soft highlight, about 15 percent strength */
const u=Math.min(W,H),S=Math.max(18,Math.round(u*.034)),m=Math.round(u*.026),fs=Math.max(9,Math.round(S*.34));x.font='600 '+fs+'px Figtree, system-ui, sans-serif';
const tw=x.measureText('Kaavi Studio').width,gx=W-m-S-tw-S*.15,gy=H-m-S,d=Math.max(.6,S/40);
const draw=(col,ox,oy)=>{drawLogoMark(x,gx+ox,gy+oy,S,col);x.fillStyle=col;x.textBaseline='middle';x.textAlign='left';x.fillText('Kaavi Studio',gx+S*1.1+ox,gy+S*.62+oy)};
x.save();x.globalAlpha=.14;draw('#3a0f08',d,d);x.globalAlpha=.16;draw('#f6efe0',0,0);x.restore();return c}

/* saving */
let dl=null;try{if(window.claude&&claude.use)claude.use('downloads').then(d=>{dl=d}).catch(()=>{})}catch(e){}
function fallback(){if(!window.claude){const a=document.createElement('a');a.href=wm().toDataURL('image/png');a.download='kaavi-'+mode+'.png';document.body.appendChild(a);a.click();a.remove();$('msg').textContent='Downloaded';return}$('fbimg').src=wm().toDataURL('image/png');$('fallback').classList.remove('hide')}
$('save').onclick=()=>{const name='kaavi-'+mode+'.png';if(!dl){fallback();return}
const u=wm().toDataURL('image/png'),bin=atob(u.split(',')[1]),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
dl.save({filename:name,data:buf}).then(()=>{$('msg').textContent='Saved'}).catch(err=>{const c=err&&err.code;if(c==='declined')$('msg').textContent='Not saved';else if(c==='rate_limited')$('msg').textContent='Try again in a moment';else fallback()})};

/* share on phones (works on your own website, not inside Claude) */
(function(){let ok=false;try{ok=!window.claude&&!!navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'a.png',{type:'image/png'})]})}catch(e){}
if(!ok)return;const b=$('share');b.classList.remove('hide');b.onclick=()=>{wm().toBlob(bl=>{const f=new File([bl],'kaavi-'+mode+'.png',{type:'image/png'});navigator.share({files:[f],title:'Made with Kaavi studio'}).catch(()=>{})},'image/png')}})();

/* wall stencil: numbered A4 pages to trace a design onto a real wall */
$('stencil').onclick=()=>$('stpanel').classList.toggle('hide');
function loadJsPDF(){return window.jspdf?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function stencilCanvas(sx,sy,sw,sh,ow,oh,fill){const t=document.createElement('canvas');t.width=ow;t.height=oh;const x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,ow,oh);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
const cw=Math.min(sw,cv.width-sx),ch=Math.min(sh,cv.height-sy);if(cw<=0||ch<=0)return t;const dw=ow*cw/sw,dh=oh*ch/sh;x.drawImage(cv,sx,sy,cw,ch,0,0,dw,dh);
const id=x.getImageData(0,0,ow,oh),a=id.data,n=ow*oh,m=new Uint8Array(n);for(let i=0;i<n;i++){const X=i%ow,Y=(i/ow)|0;m[i]=(X<dw&&Y<dh&&a[i*4]>190)?1:0}
for(let i=0;i<n;i++){const X=i%ow,Y=(i/ow)|0,inside=X<dw&&Y<dh;let e=false;if(inside){const r=X+1<ow?m[i+1]:m[i],d=Y+1<oh?m[i+ow]:m[i],l=X>0?m[i-1]:m[i],u=Y>0?m[i-ow]:m[i];e=m[i]!==r||m[i]!==d||m[i]!==l||m[i]!==u}
const v=!inside?255:e?0:(m[i]&&fill)?222:255;a[i*4]=a[i*4+1]=a[i*4+2]=v;a[i*4+3]=255}x.putImageData(id,0,0);return t}
function buildStencil(wcm,fill){const{jsPDF}=window.jspdf,pdf=new jsPDF({unit:'cm',format:'a4'}),PW=19,PH=26.5,SW=cv.width,SH=cv.height,hcm=wcm*SH/SW,cols=Math.ceil(wcm/PW-1e-6),rows=Math.ceil(hcm/PH-1e-6),ppc=SW/wcm,DPC=55;
if(cols*rows>80)throw new Error('too big');
pdf.setFontSize(20);pdf.text('Kaavi wall stencil',1,2);pdf.setFontSize(9);pdf.text('Made with Kaavi Studio, '+SITE,1,28.6);pdf.setFontSize(11);
const lines=['Finished size on the wall: '+wcm+' cm wide and '+Math.round(hcm)+' cm tall.',cols*rows+' pages: '+rows+' rows and '+cols+' columns, numbered as on the map below.','1. Print at 100% size (turn off "fit to page").','2. Lay the pages out like the map and tape them edge to edge.','3. Trace the black lines onto the lime plaster.','4. Scrape away the red layer inside the grey areas to reveal white.'];
lines.forEach((l,i)=>pdf.text(l,1,3.2+i*.7));
const mapW=17,mapH=Math.min(15,mapW*hcm/wcm),mw=mapW*Math.min(1,15/(mapW*hcm/wcm)),prev=stencilCanvas(0,0,SW,SH,600,Math.round(600*SH/SW),fill);
pdf.addImage(prev.toDataURL('image/jpeg',.8),'JPEG',1,8,mw,mapH);pdf.setDrawColor(200,40,30);pdf.setTextColor(200,40,30);pdf.setFontSize(9);
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=1+c*PW/wcm*mw,y=8+r*PH/hcm*mapH,w=Math.min(PW/wcm*mw,1+mw-x),h=Math.min(PH/hcm*mapH,8+mapH-y);pdf.rect(x,y,w,h);pdf.text(String(r*cols+c+1),x+.15,y+.45)}
pdf.setTextColor(0);
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){pdf.addPage();const t=stencilCanvas(c*PW*ppc,r*PH*ppc,PW*ppc,PH*ppc,Math.round(PW*DPC),Math.round(PH*DPC),fill);
pdf.addImage(t.toDataURL('image/jpeg',.85),'JPEG',1,1.6,PW,PH);pdf.setFontSize(10);pdf.text('Page '+(r*cols+c+1)+' of '+cols*rows+'  \u00b7  row '+(r+1)+', column '+(c+1)+'  \u00b7  Made with Kaavi Studio, '+SITE,1,1.1);
pdf.setLineWidth(.02);for(const[x,y]of[[1,1.6],[1+PW,1.6],[1,1.6+PH],[1+PW,1.6+PH]]){pdf.line(x-.4,y,x+.4,y);pdf.line(x,y-.4,x,y+.4)}}
return pdf}
$('stgo').onclick=async()=>{const wcm=Math.max(20,Math.min(400,+$('stw').value||120)),fill=$('stfill').checked;$('stmsg').textContent='Making your stencil…';
try{await loadJsPDF();await new Promise(r=>setTimeout(r,20));const pdf=buildStencil(wcm,fill),name='kaavi-wall-stencil.pdf';
if(dl){await dl.save({filename:name,data:pdf.output('arraybuffer')});$('stmsg').textContent='Saved'}else{pdf.save(name);$('stmsg').textContent='Downloaded'}}
catch(e){$('stmsg').textContent=e&&e.code==='declined'?'Not saved':e&&e.message==='too big'?'That would need more than 80 pages. Try a smaller width.':"Couldn't make the stencil. Check your connection and try again."}};

go(location.hash.slice(1)||'mural');
