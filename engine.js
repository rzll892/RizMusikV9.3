'use strict';
const gc=document.createElement('canvas');gc.width=gc.height=256;
{const g=gc.getContext('2d'),im=g.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0)}
const gp=ctx.createPattern(gc,'repeat');
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function fit(s,mw){if(ctx.measureText(s).width<=mw)return s;while(s.length>1&&ctx.measureText(s+'…').width>mw)s=s.slice(0,-1);return s+'…'}
const empIdx=ws=>{let b=-1,m=4;ws.forEach((w,i)=>{const l=w.replace(/[^\p{L}]/gu,'').length;if(l>m){m=l;b=i}});return b};
function lay(text,fs,maxW,font,up,wt){
 const key=text+'|'+(fs|0)+font+up+wt+(maxW|0),c=S.cache.get(key);if(c)return c;
 const ok=text;if(up)text=text.toUpperCase();
 const ws=text.split(/\s+/),em=EMPH[ok],e=em?ws.findIndex(w=>w.toLowerCase().replace(/[^\p{L}]/gu,'')===em):empIdx(ws);
 ctx.font=`${wt} ${fs}px ${font}`;const sp=ctx.measureText(' ').width;
 const rows=[];let cur=[],cw=0;
 ws.forEach((w,i)=>{const it=i===e;ctx.font=`${it?'italic ':''}${wt} ${fs}px ${font}`;const wd=ctx.measureText(w).width;
  if(cur.length&&cw+sp+wd>maxW){rows.push({it:cur,w:cw});cur=[];cw=0}
  cw+=(cur.length?sp:0)+wd;cur.push({w,it,wd})});
 rows.push({it:cur,w:cw});
 if(S.cache.size>400)S.cache.clear();
 const r={rows,sp,lh:fs*1.2,n:ws.length,e:ws[e]||ws[0]};S.cache.set(key,r);return r}
function block(L,cx,cy,fs,font,o){
 const th=TH[S.theme],wt=o.wt||600;let y=cy-L.rows.length*L.lh/2+L.lh/2,k=0;
 ctx.textBaseline='middle';ctx.textAlign='left';
 L.rows.forEach(r=>{let x=o.align==='l'?cx:cx-r.w/2;
  r.it.forEach(w=>{
   const st=o.wf?o.wf(k):{a:1,b:0,dy:0};k++;bbAdd(x,y,w.wd,L.lh);
   if(st.a>.01){
    ctx.save();ctx.globalAlpha=clamp(o.alpha??1)*st.a;
    if(st.b>.4&&HAS_F)ctx.filter=`blur(${st.b.toFixed(1)}px)`;
    ctx.font=`${w.it?'italic ':''}${wt} ${fs}px ${font}`;ctx.fillStyle=o.col||th.tx;
    if(w.it){ctx.shadowColor=th.ac;ctx.shadowBlur=fs*.4}
    ctx.fillText(st.s!=null?w.w.slice(0,st.s):w.w,x,y+(st.dy||0));ctx.restore()}
   x+=w.wd+L.sp});
  y+=L.lh})}


const bq=document.createElement('canvas');
function drawBgm(){
 const m=S.bgm,mw=m.videoWidth||m.naturalWidth,mh=m.videoHeight||m.naturalHeight;if(!mw||!mh)return;
 const k=S.blur>0?1/(2+S.blur*.8):1;
 if(k<1){const w=Math.max(8,Math.round(W*k)),h=Math.max(8,Math.round(H*k)),s=Math.max(w/mw,h/mh);
  if(bq.width!==w||bq.height!==h){bq.width=w;bq.height=h}
  bq.getContext('2d').drawImage(m,(w-mw*s)/2,(h-mh*s)/2,mw*s,mh*s);ctx.imageSmoothingEnabled=true;ctx.drawImage(bq,0,0,W,H)}
 else{const s=Math.max(W/mw,H/mh);ctx.drawImage(m,(W-mw*s)/2,(H-mh*s)/2,mw*s,mh*s)}}
function bg(t,th){
 const g=ctx.createRadialGradient(W*.5,H*.38,0,W*.5,H*.38,Math.max(W,H)*.8);
 g.addColorStop(0,th.b1);g.addColorStop(1,th.b2);if(S.bgm)drawBgm();ctx.save();ctx.globalAlpha=S.bgm?S.dim/100:1;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
 const bx=W*(.5+.25*Math.sin(t*.23)),by=H*(.35+.12*Math.cos(t*.19)),g2=ctx.createRadialGradient(bx,by,0,bx,by,W*.75);
 g2.addColorStop(0,rgba(th.ac,.14+S.pulse*.16));g2.addColorStop(1,rgba(th.ac,0));ctx.fillStyle=g2;ctx.fillRect(0,0,W,H);
 const cx2=W*(.5-.28*Math.sin(t*.17+1)),cy2=H*(.74+.1*Math.cos(t*.21)),g3=ctx.createRadialGradient(cx2,cy2,0,cx2,cy2,W*.7),c2=ac2(th);
 g3.addColorStop(0,rgba(c2,.13+S.pulse*.12));g3.addColorStop(1,rgba(c2,0));ctx.fillStyle=g3;ctx.fillRect(0,0,W,H);
 for(let i=0;i<70;i++){
  const x=rnd(i*3)*W+Math.sin(t*.4+i)*U*.01,y=(((rnd(i*5)-t*(.008+rnd(i)*.018))%1)+1)%1*H,a=.15+.45*Math.max(0,Math.sin(t*1.6+i*2.1));
  ctx.fillStyle=rgba(th.tx,a*.6);const s=U*(.0016+rnd(i*7)*.0026);ctx.fillRect(x,y,s,s)}}
function finish(th,t){
 const v=ctx.createRadialGradient(W/2,H/2,U*.3,W/2,H/2,Math.hypot(W,H)*.55);
 v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 if(S.grain){const o=Math.floor(t*24)%16;ctx.save();ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.1;
  ctx.translate(-(rnd(o)*256|0),-(rnd(o+9)*256|0));ctx.fillStyle=gp;ctx.fillRect(0,0,W+256,H+256);ctx.restore()}}

function clash(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.088,L=lay(ln.text,fs,mw,FS.pf,false,600),g=(L.e||'').toUpperCase();
 if(g){ctx.save();ctx.font=`800 100px ${FS.pf}`;const w=ctx.measureText(g).width,gs=Math.min(100*W*1.1/w,H*.3);
  ctx.font=`800 ${gs}px ${FS.pf}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.globalAlpha=.1*eo(p/.6)*out;ctx.fillStyle=th.tx;
  if(HAS_F)ctx.filter=`blur(${U*.004}px)`;ctx.fillText(g,W/2-p*U*.02,cy-fs*.2);ctx.restore()}
 const bh=L.rows.length*L.lh;
 ctx.save();ctx.globalAlpha=.8*out;ctx.fillStyle=th.ac;ctx.font=`500 ${U*.02}px ${FS.ui}`;ctx.textAlign='left';ctx.textBaseline='middle';
 if('letterSpacing' in ctx)ctx.letterSpacing='3px';
 ctx.fillText(String(c+1).padStart(2,'0')+'   '+mmss(ln.t)+'   CLASH',W/2-mw/2,cy-bh/2-fs*.8);ctx.restore();
 block(L,W/2,cy,fs,FS.pf,{alpha:out,wf:k=>{const q=eo((p-k*.09)/.35);return{a:q,b:(1-q)*10,dy:(1-q)*fs*.25}}});
 ctx.save();ctx.globalAlpha=out;ctx.strokeStyle=th.ac;ctx.lineWidth=Math.max(2,U*.003);ctx.beginPath();
 const x0=W/2-mw/2,yy=cy+bh/2+fs*.35;ctx.moveTo(x0,yy);ctx.lineTo(x0+mw*eo(p/.9),yy-U*.008*eo(p/.9));ctx.stroke();ctx.restore()}
function word(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.1,L=lay(ln.text,fs,mw*.9,FS.cg,false,600),n=L.n,mp=wmap(ln,n,d,.62);
 let r=0;for(let k=0;k<n;k++)if(p>=mp.at(k))r=k+1;
 block(L,W/2,cy,fs,FS.cg,{alpha:out,wf:k=>{const ts=mp.at(k);
  if(p>=ts){const q=eo((p-ts)/.28);return{a:q,b:(1-q)*14,dy:(1-q)*fs*.12}}
  return k===r?{a:.28,b:12,dy:0}:{a:0,b:0,dy:0}}})}
function car(ln,c,t,p,d,out,th,mw,cy){
 const pos=c-1+eio(p/.6),fs=U*.082;
 for(let j=c-3;j<=c+3;j++){const l=S.lines[j];if(!l)continue;const a=(j-pos)*.62;if(Math.abs(a)>1.4)continue;
  const sc=Math.cos(a),L=lay(l.text,fs,mw*.95,FS.cg,false,600);
  ctx.save();ctx.translate(W/2,cy+Math.sin(a)*H*.2);ctx.scale(.88+.12*sc,sc);
  block(L,0,0,fs,FS.cg,{alpha:Math.pow(sc,2.4)*out*(j===c?1:.75)});ctx.restore()}}
function wall(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.072,L=lay(ln.text,fs,W*.74,FS.pf,true,800),k=eo(p/.6);
 ctx.save();ctx.translate(W*.09+(1-k)*W*.55,cy);ctx.transform(1,-.11,0,1,0,0);ctx.scale(.9+.1*k,1);
 block(L,0,0,fs,FS.pf,{align:'l',wt:800,alpha:out*Math.min(1,k*1.5),wf:w=>{const q=eo((p-w*.07)/.5);return{a:q,b:(1-q)*8,dy:0}}});
 ctx.restore();
 ctx.fillStyle=rgba(th.tx,.7*out);ctx.fillRect(W*.955,cy-H*.12*k,Math.max(2,U*.003),H*.24*k)}
function karaoke(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.088,L=lay(ln.text,fs,mw,FS.pf,false,600),mp=wmap(ln,L.n,d,.85);
 block(L,W/2,cy,fs,FS.pf,{alpha:out*.3*eo(p/.3)});
 block(L,W/2,cy,fs,FS.pf,{alpha:out,wf:k=>{const q=clamp((p-mp.at(k))/(mp.du(k)*.9));return{a:eio(q),b:0,dy:-Math.sin(q*Math.PI)*fs*.06}}})}
function glitch(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.09,L=lay(ln.text,fs,mw,FS.pf,true,800),g=p<.5||rnd(Math.floor(t*14))>.86,j=g?(rnd(Math.floor(t*30))-.5)*U*.035:0,o=g?U*.009:U*.002,fl=eo(p/.2);
 ctx.save();ctx.globalCompositeOperation='lighter';
 block(L,W/2-o+j,cy,fs,FS.pf,{wt:800,col:'#ff2a55',alpha:.55*out*fl});
 block(L,W/2+o+j,cy,fs,FS.pf,{wt:800,col:'#22e6ff',alpha:.55*out*fl});ctx.restore();
 block(L,W/2+j*.4,cy,fs,FS.pf,{wt:800,alpha:out*fl})}
function type(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.072,L=lay(ln.text,fs,mw*.92,FS.cg,false,600),sh=Math.floor((ln.text.length+1)*clamp(p/(d*.6)));
 let acc=0;const wl=L.rows.flatMap(r=>r.it),st=wl.map(w=>{const s=acc;acc+=w.w.length+1;return s}),mp=wreal(ln,L.n)?wmap(ln,L.n,d,.6):null;
 block(L,W/2,cy,fs,FS.cg,{alpha:out,wf:k=>{
  if(mp){const s=Math.ceil(wl[k].w.length*clamp((p-mp.at(k))/(mp.du(k)*.9)));return{a:s>0?1:0,b:0,dy:0,s}}
  const s=clamp(sh-st[k],0,99);return{a:s>0?1:0,b:0,dy:0,s}}})}
function hand(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.125,L=lay(ln.text,fs,mw*.9,FS.hw,false,600),mp=wmap(ln,L.n,d,.5),ue=wreal(ln,L.n)?mp.at(L.n-1)+.4:d*.5+.1;
 ctx.save();ctx.translate(W/2,cy);ctx.rotate(-.035);
 block(L,0,0,fs,FS.hw,{alpha:out,wf:k=>{const q=eo((p-mp.at(k))/.4);return{a:q,b:(1-q)*6,dy:(1-q)*fs*.1}}});
 const bh=L.rows.length*L.lh/2+fs*.05,wd=mw*.5*eo(p/ue),x0=-mw*.25;
 ctx.strokeStyle=th.ac;ctx.lineWidth=Math.max(2,U*.004);ctx.globalAlpha=out;ctx.beginPath();
 for(let x=0;x<=wd;x+=U*.01){const y=bh+Math.sin(x/(U*.02))*U*.006;x?ctx.lineTo(x0+x,y):ctx.moveTo(x0+x,y)}
 ctx.stroke();ctx.restore()}
function cine(ln,c,t,p,d,out,th,mw,cy){
 const bh=H*.1,fs=U*.05,L=lay(ln.text,fs,mw*.9,FS.cg,false,600);
 ctx.save();ctx.translate(-S.pos.text[0]*W,-S.pos.text[1]*H);ctx.fillStyle='#000';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh);ctx.restore();
 block(L,W/2,H*.78-reserve()*1.25,fs,FS.cg,{alpha:out*eo(p/.4)})}
function quote(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.075,L=lay(ln.text,fs,mw*.9,FS.pf,false,600),bh=L.rows.length*L.lh;
 ctx.save();ctx.globalAlpha=out*eo(p/.5);ctx.fillStyle=th.ac;ctx.font=`800 ${U*.3}px ${FS.pf}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('“',W/2,cy-bh/2-U*.1);ctx.restore();
 block(L,W/2,cy,fs,FS.pf,{alpha:out,wf:k=>{const q=eo((p-.2-k*.06)/.4);return{a:q,b:(1-q)*8,dy:0}}});
 ctx.save();ctx.globalAlpha=out*eo((p-.5)/.5)*.7;ctx.fillStyle=th.tx;ctx.font=`500 ${U*.032}px ${FS.ui}`;ctx.textAlign='center';ctx.fillText('— '+$('#artist').value,W/2,cy+bh/2+U*.07);ctx.restore()}
/* Template transisi: baris sebelumnya ikut keluar bila template sama */
function tpOf(i){const l=S.lines[i];return l?(l.tp||(S.tpl==='auto'?['clash','karaoke','car','glitch','word','wall','type'][i%7]:S.tpl)):null}
const lend=i=>{const l=S.lines[i];return S.vend&&l.vend?l.vend:l.e};
const gapOK=i=>!!S.lines[i+1]&&S.lines[i+1].t-lend(i)<=.6;
const sameP=c=>c>0&&tpOf(c-1)===tpOf(c)&&gapOK(c-1),sameN=c=>!!S.lines[c+1]&&tpOf(c+1)===tpOf(c)&&gapOK(c);
/* Waktu kata relatif terhadap awal baris: dari nyanyian bila ada, jika tidak dibagi rata */
const wreal=(ln,n)=>{const w=S.wsync&&ln.wd&&ln.wd.w;return w&&w.length===n?w:null};
function wmap(ln,n,d,fr){
 const w=wreal(ln,n);
 if(w){const e=S.vend&&ln.vend?ln.vend:ln.e;return{at:k=>w[k]-ln.t,du:k=>Math.min(.7,Math.max(.12,(k+1<n?w[k+1]:e)-w[k]))}}
 const sp=d*fr/Math.max(1,n);return{at:k=>k*sp,du:()=>sp}}
function zoom(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.095,tr=.45,o=sameN(c)?1:out,same=sameP(c);
 if(same&&p<tr){const q=eio(p/tr),pl=lay(S.lines[c-1].text,fs,mw,FS.pf,false,600);
  ctx.save();ctx.translate(W/2,cy);ctx.scale(1+q*3,1+q*3);block(pl,0,0,fs,FS.pf,{alpha:1-q,wf:()=>({a:1,b:q*10,dy:0})});ctx.restore()}
 const q=eio(p/(same?tr:.55)),L=lay(ln.text,fs,mw,FS.pf,false,600),sc=(.35+.65*q)*(1+Math.min(p,d)*.012);
 ctx.save();ctx.translate(W/2,cy);ctx.scale(sc,sc);block(L,0,0,fs,FS.pf,{alpha:o*q,wf:()=>({a:1,b:(1-q)*10,dy:0})});ctx.restore()}
function wipe(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.09,L=lay(ln.text,fs,mw,FS.pf,false,600),k=eio(p/.9),o=sameN(c)?1:out,bh=L.rows.length*L.lh,x=W*(-.1+1.2*k);
 if(k<1){ctx.save();ctx.beginPath();ctx.rect(x,0,W-x,H);ctx.clip();
  block(L,W/2,cy,fs,FS.pf,{alpha:o*(HAS_F?.9:.3),wf:()=>({a:1,b:U*.025,dy:0})});ctx.restore()}
 ctx.save();ctx.beginPath();ctx.rect(0,0,Math.max(0,x),H);ctx.clip();block(L,W/2,cy,fs,FS.pf,{alpha:o});ctx.restore();
 if(k<1){const g=ctx.createLinearGradient(x-U*.08,0,x,0);g.addColorStop(0,rgba(th.ac,0));g.addColorStop(1,rgba(th.ac,.55));
  ctx.fillStyle=g;ctx.fillRect(x-U*.08,cy-bh/2-U*.05,U*.08,bh+U*.1)}}
function push(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.09,tr=.5,dir=c%2?1:-1,o=sameN(c)?1:out,q=eio(p/tr);
 const dr=(L,off,a,b)=>{ctx.save();ctx.translate(off,0);block(L,W/2,cy,fs,FS.pf,{alpha:a,wf:()=>({a:1,b,dy:0})});ctx.restore()};
 if(sameP(c)&&p<tr)dr(lay(S.lines[c-1].text,fs,mw,FS.pf,false,600),-dir*q*W,1-q*.5,q*8);
 dr(lay(ln.text,fs,mw,FS.pf,false,600),dir*(1-q)*W,o*Math.min(1,.4+q),(1-q)*8)}
function cam(ln,c,t,p,d,out,th,mw,cy){
 const fs=U*.06,L=lay(ln.text,fs,mw*.92,FS.ui,false,600),m=U*.05,l=U*.05,by=H-m-reserve(),ty=m+U*.065;
 ctx.save();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=Math.max(2,U*.004);ctx.globalAlpha=out;
 [[m,m,1,1],[W-m,m,-1,1],[m,by,1,-1],[W-m,by,-1,-1]].forEach(([x,y,sx,sy])=>{ctx.beginPath();ctx.moveTo(x,y+sy*l);ctx.lineTo(x,y);ctx.lineTo(x+sx*l,y);ctx.stroke()});
 if(Math.floor(t*2)%2===0){ctx.fillStyle='#ff3b30';ctx.beginPath();ctx.arc(m+U*.014,ty,U*.012,0,7);ctx.fill()}
 ctx.font=`500 ${U*.03}px ${FS.ui}`;ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText('REC',m+U*.04,ty);
 ctx.fillStyle='#ffb347';ctx.textAlign='right';ctx.fillText(new Date().toLocaleDateString('en-GB')+'  '+mmss(t),W-m,ty);ctx.restore();
 ctx.save();ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=U*.012;block(L,W/2,cy+U*.1,fs,FS.ui,{alpha:out*eo(p/.2)});ctx.restore()}
const TPF={clash,word,car,wall,karaoke,glitch,type,hand,cine,quote,zoom,wipe,push,cam};
function scene(c,t,th){
 const ln=S.lines[c],end=lend(c),p=t-ln.t,d=Math.max(.5,end-ln.t),out=clamp((end-t)/.28);
 const tp=tpOf(c);
 const cy=baseCy();ctx.save();ctx.translate(S.pos.text[0]*W,S.pos.text[1]*H);S.bb=null;TPF[tp](ln,c,t,p,d,out,th,Math.min(W*.82,U*1.15),cy);S.bbT=S.bb;
 if(ln.sub){ctx.save();ctx.translate(S.pos.sub[0]*W,S.pos.sub[1]*H);ctx.globalAlpha=out*eo(p/.5)*.75;ctx.fillStyle=th.tx;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`italic 500 ${U*.034}px ${FS.ui}`;ctx.fillText(fit(ln.sub,W*.84),W/2,cy+U*.26);ctx.restore()}ctx.restore()}
function intro(t,th){
 const f=S.lines[0]?S.lines[0].t:2,a=eo(t)*clamp((f-t)/.4),fs=U*.1;
 ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=th.tx;
 ctx.font=`italic 600 ${fs}px ${FS.pf}`;ctx.shadowColor=th.ac;ctx.shadowBlur=fs*.3;
 ctx.fillText(fit($('#title').value||'Tanpa judul',W*.84),W/2,H*.4);ctx.shadowBlur=0;
 ctx.font=`500 ${U*.032}px ${FS.ui}`;ctx.fillStyle=rgba(th.tx,.6);ctx.fillText($('#artist').value,W/2,H*.4+fs*.9);ctx.restore()}

function render(t){
 const th=TH[S.theme];ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
 bg(t,th);vizBack(t,th);
 let c=-1;for(let i=0;i<S.lines.length;i++){if(t>=S.lines[i].t)c=i;else break}
 {const q=S.beat?S.kick*S.bti/100*secMul():0,j=U*.012*q;ctx.save();ctx.translate(W/2+(rnd(Math.floor(t*40))-.5)*j,H/2+(rnd(Math.floor(t*40)+5)-.5)*j);ctx.scale(1+q*.07,1+q*.07);ctx.translate(-W/2,-H/2);
  if(c<0){S.bbT=null;if(!S.scd)intro(t,th)}else scene(c,t,th);ctx.restore()}
 cards(t,th);vizFlash(th);finish(th,t);player(t,th);wmDraw(t);guides()}
const LV={s:'',t:'',sk:$('#seek'),tm:$('#tm')};
function loop(){
 const t=T();
 audioTick(t);
 if(S.playing&&t>=S.dur-.03){
  S.playing=false;if(S.hasAudio)S.audio.pause();S.base=S.dur;sync();
  if(S.exporting){if(!S.stopping){S.stopping=true;setTimeout(()=>S.rec.stop(),500)}}else seek(0)}
 const tt=Math.min(t,S.dur);render(tt);
 if(!S.drag){const v=tt.toFixed(2);if(LV.s!==v){LV.s=v;LV.sk.value=tt}}
 const tx=mmss(tt)+' / '+mmss(S.dur);if(LV.t!==tx){LV.t=tx;LV.tm.textContent=tx}
 requestAnimationFrame(loop)}

/* Posisi elemen: kotak sentuh, panduan geser */
function curLine(){const t=T();let c=null;for(const l of S.lines){if(t>=l.t)c=l;else break}return c}
function bbAdd(x,y,w,h){
 const m=ctx.getTransform(),b=S.bb||(S.bb={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9});
 [[x,y-h/2],[x+w,y-h/2],[x,y+h/2],[x+w,y+h/2]].forEach(([px,py])=>{const X=m.a*px+m.c*py+m.e,Y=m.b*px+m.d*py+m.f;
  b.x0=Math.min(b.x0,X);b.y0=Math.min(b.y0,Y);b.x1=Math.max(b.x1,X);b.y1=Math.max(b.y1,Y)})}
