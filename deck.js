'use strict';
/* Pemutar (6 gaya), judul, kartu awal dan akhir, watermark, zona aman, dan tata letak bersama.
   Semua digambar dengan vektor di kanvas. Putaran dan geseran dihitung dari waktu lagu (bukan jam),
   jadi konsisten saat posisi digeser dan saat ekspor. Tanpa blur dan bayangan pada elemen yang berputar. */
Object.assign(S,{pst:'card',cgl:'note',tfn:'pf',tfs:100,tal:'c',tvp:'b',tmq:true,scd:false,ecd:false,
 wmt:'',wmfn:'ui',wmc:'#ffffff',wmo:90,wmsh:'orig',wmm:'fix',wmi:8,sfz:'off',sfg:false});
const PSTY=['card','cassette','vinyl','cd','minimal','lower'];
const TTF={pf:{s:'italic 600',f:FS.pf,k:1},cg:{s:'600',f:FS.cg,k:1.15},ui:{s:'600',f:FS.ui,k:.9},hw:{s:'600',f:FS.hw,k:1.3}};
const WFN={ui:FS.ui,pf:FS.pf,cg:FS.cg,hw:FS.hw};
/* Zona aman 9:16 (perkiraan, pecahan dari tinggi dan lebar): bagian yang biasanya tertutup antarmuka aplikasi */
const SAFE={tt:{t:.10,b:.23,l:.05,r:.15},ig:{t:.11,b:.20,l:.05,r:.13},yt:{t:.10,b:.20,l:.05,r:.16}};
const sfz=()=>S.ratio==='9:16'&&SAFE[S.sfz]||null;
const ttl=()=>$('#title').value||'Tanpa judul',art=()=>$('#artist').value;
const tfs=()=>U*.05*S.tfs/100*TTF[S.tfn].k;

/* ---------- Tata letak bersama: satu sumber untuk pemutar, lirik, logo, dan kotak sentuh ---------- */
function pRect(){
 const sf=sfz(),bm=sf?H*sf.b:U*.04,st=S.pst,L=sf?W*sf.l:0,R=sf?W*sf.r:0;
 let w,h;
 if(st==='cassette'){w=U*.52;h=w/1.6}
 else if(st==='minimal'||st==='lower'){w=W*.84;h=tfs()*2.1+U*.03}
 else if(st==='vinyl'||st==='cd'){w=W*.9;h=U*.24}
 else{w=W*.9;h=U*.14}
 const fw=W-L-R;w=Math.min(w,fw);
 const vp=(st==='minimal'||st==='lower')?S.tvp:'b';
 const y=vp==='t'?(sf?Math.max(U*.04,H*sf.t):U*.06):vp==='m'?(H-h)/2:H-bm-h;
 return{x:L+(fw-w)/2,y,w,h}}
/* Tinggi bawah layar yang dipakai pemutar, supaya lirik, logo, dan bingkai kamera menghindarinya */
function reserve(){
 if(!S.player||S.pst==='lower'||(S.pst==='minimal'&&S.tvp!=='b'))return 0;
 const r=pRect();return H-r.y+U*.02}
function baseCy(){return (H-reserve())*.46}
function rects(){
 const r={},cy=baseCy(),P=S.pos,mw=Math.min(W*.82,U*1.15),ln=curLine();
 const B=S.bbT;r.text=B?{x:B.x0,y:B.y0,w:B.x1-B.x0,h:B.y1-B.y0}:{x:W/2-mw/2+P.text[0]*W,y:cy-U*.15+P.text[1]*H,w:mw,h:U*.3};
 if(ln&&ln.sub)r.sub={x:W*.1+(P.text[0]+P.sub[0])*W,y:cy+U*.23+(P.text[1]+P.sub[1])*H,w:W*.8,h:U*.06};
 if(S.player){const p=pRect();r.player={x:p.x+P.player[0]*W,y:p.y+P.player[1]*H,w:p.w,h:p.h}}
 const w=wmRect();if(w)r.wm=w;return r}
function guides(){
 if(S.exporting)return;
 const sf=sfz();
 if(S.sfg&&sf){
  ctx.save();ctx.fillStyle='rgba(255,60,80,.14)';const mh=H*(1-sf.t-sf.b);
  ctx.fillRect(0,0,W,H*sf.t);ctx.fillRect(0,H*(1-sf.b),W,H*sf.b);ctx.fillRect(0,H*sf.t,W*sf.l,mh);ctx.fillRect(W*(1-sf.r),H*sf.t,W*sf.r,mh);
  ctx.strokeStyle='rgba(255,90,110,.8)';ctx.lineWidth=Math.max(2,U*.003);ctx.setLineDash([U*.02,U*.012]);
  ctx.strokeRect(W*sf.l,H*sf.t,W*(1-sf.l-sf.r),mh);ctx.restore()}
 if(!(S.mv||S.dg))return;
 const R=rects(),sel=$('#pel').value;
 ctx.save();ctx.lineWidth=Math.max(2,U*.003);ctx.setLineDash([U*.02,U*.012]);
 for(const k in R){const r=R[k];ctx.strokeStyle=k===sel?'#ffffff':'rgba(255,255,255,.35)';ctx.strokeRect(r.x,r.y,r.w,r.h)}
 ctx.setLineDash([]);ctx.strokeStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.restore()}

/* ---------- Penolong gambar ---------- */
const pulseK=()=>S.beat?1+S.kick*S.bti/100*.02*secMul():1;
/* Warna kedua untuk gradasi: warna aksen digeser sekitar 50 derajat pada roda warna */
function ac2(th){
 if(th.a2)return th.a2;
 const n=parseInt(th.ac.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 let l=(mx+mn)/2,s=0,h=0;
 if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}
 h=(h>=15&&h<=100?h-50:h+50+360)%360;s=clamp(s,.55,1);l=clamp(l,.5,.68);
 const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
 const q=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
 return th.a2=hx((q[0]+m)*255,(q[1]+m)*255,(q[2]+m)*255)}
/* Panel kaca cair tanpa blur (ringan): dasar gelap, kilau bergradasi, bingkai yang membias, dan garis kilap di tepi atas */
function panel(r,th){
 const x=r.x,y=r.y,w=r.w,h=r.h;ctx.save();rr(x,y,w,h,h*.2);
 ctx.fillStyle='rgba(8,4,14,.34)';ctx.fill();
 const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(.45,'rgba(255,255,255,.05)');g.addColorStop(1,rgba(ac2(th),.14));
 ctx.fillStyle=g;ctx.fill();
 const e=ctx.createLinearGradient(x,y,x+w,y+h);e.addColorStop(0,'rgba(255,255,255,.55)');e.addColorStop(.35,'rgba(255,255,255,.08)');e.addColorStop(.7,'rgba(255,255,255,.06)');e.addColorStop(1,rgba(th.ac,.55));
 ctx.strokeStyle=e;ctx.lineWidth=Math.max(1.2,U*.0025);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+h*.28,y+1.5);ctx.lineTo(x+w-h*.28,y+1.5);ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=1;ctx.stroke();ctx.restore()}
/* Isi progres bergradasi dari warna aksen ke warna kedua */
function progFill(x,y,w,lw,fr,th){const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,th.ac);g.addColorStop(1,ac2(th));ctx.fillStyle=g;ctx.fillRect(x,y,w*fr,lw)}
/* Teks satu baris: bila terlalu panjang, berjalan (marquee) menurut waktu lagu, atau dipotong bila marquee dimatikan */
function mtext(s,L,y,w,h,t,al){
 const tw=ctx.measureText(s).width;
 if(tw<=w||!S.tmq){ctx.textAlign=al==='c'?'center':'left';ctx.fillText(tw<=w?s:fit(s,w),al==='c'?L+w/2:L,y);return}
 const gap=w*.25,cyc=tw+gap,off=(Math.max(0,t)*w*.14)%cyc;
 ctx.save();ctx.beginPath();ctx.rect(L,y-h/2,w,h);ctx.clip();ctx.textAlign='left';
 ctx.fillText(s,L-off,y);ctx.fillText(s,L-off+cyc,y);ctx.restore()}
function noteIcon(x,y,s,col){
 ctx.save();ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.5,s*.09);ctx.lineCap='round';
 const hx=x-s*.12,hy=y+s*.24,rx=s*.18,ry=s*.125,sx=hx+rx*.88;
 ctx.beginPath();ctx.ellipse(hx,hy,rx,ry,-.35,0,7);ctx.fill();
 ctx.beginPath();ctx.moveTo(sx,hy-ry*.1);ctx.lineTo(sx,y-s*.3);ctx.quadraticCurveTo(sx+s*.03,y-s*.12,sx+s*.27,y-s*.04);ctx.stroke();ctx.restore()}
/* Cover kosong: ikon nada atau huruf pertama judul */
function coverGlyph(cx,cy,s,th){
 const ch=(ttl().trim()[0]||'').toUpperCase();
 if(S.cgl==='letter'&&ch){ctx.save();ctx.fillStyle=rgba(th.tx,.92);ctx.font=`800 ${s*.62}px ${FS.pf}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ch,cx,cy+s*.03);ctx.restore()}
 else noteIcon(cx,cy,s*.6,rgba(th.tx,.92))}
function spAt(i,n){return VZ.sp[Math.min(63,3+Math.floor(i*52/n))]}

/* ---------- Gaya pemutar ---------- */
const PL={};
PL.card=(r,t,th)=>{
 const x=r.x,y=r.y,pw=r.w,ph=r.h;
 ctx.save();panel(r,th);
 const cs=ph*.72,c0=x+ph*.14,c1=y+ph*.14;
 vizRadial(c0+cs/2,c1+cs/2,cs*.74,cs*.4,t,th);
 const g=ctx.createLinearGradient(c0,c1,c0+cs,c1+cs);
 g.addColorStop(0,th.ac);g.addColorStop(1,th.b1);ctx.save();rr(c0,c1,cs,cs,cs*.1);ctx.fillStyle=g;ctx.fill();if(COV){ctx.clip();ctx.drawImage(COV,c0,c1,cs,cs)}ctx.restore();
 if(!COV)coverGlyph(c0+cs/2,c1+cs/2,cs,th);
 const tx=c0+cs+ph*.16,ww=Math.min(pw*.22,ph*1.7),wx=x+pw-ph*.16-ww,tw=wx-ph*.2-tx;
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=th.tx;ctx.font=`italic 600 ${ph*.17}px ${FS.pf}`;
 mtext(ttl(),tx,y+ph*.26,tw-ph*.4,ph*.24,t,'l');
 ctx.fillStyle=rgba(th.tx,.55);ctx.font=`500 ${ph*.125}px ${FS.ui}`;mtext(art(),tx,y+ph*.47,tw-ph*.4,ph*.18,t,'l');
 const bx=tx+tw-ph*.12,by=y+ph*.3,rd=ph*.12;ctx.fillStyle=th.tx;ctx.beginPath();ctx.arc(bx,by,rd,0,7);ctx.fill();ctx.fillStyle=th.b2;
 if(S.playing){ctx.fillRect(bx-rd*.38,by-rd*.4,rd*.28,rd*.8);ctx.fillRect(bx+rd*.1,by-rd*.4,rd*.28,rd*.8)}
 else{ctx.beginPath();ctx.moveTo(bx-rd*.25,by-rd*.45);ctx.lineTo(bx+rd*.5,by);ctx.lineTo(bx-rd*.25,by+rd*.45);ctx.fill()}
 const fr=clamp(t/S.dur),py=y+ph*.72;
 ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(tx,py,tw,3);progFill(tx,py,tw,3,fr,th);
 ctx.fillStyle=th.tx;ctx.beginPath();ctx.arc(tx+tw*fr,py+1.5,4,0,7);ctx.fill();
 ctx.textAlign='left';ctx.font=`500 ${ph*.1}px ${FS.ui}`;ctx.fillStyle=rgba(th.tx,.5);ctx.fillText(mmss(t),tx,y+ph*.89);ctx.textAlign='right';ctx.fillText(mmss(S.dur),tx+tw,y+ph*.89);
 const n=18,bw=ww/n;
 for(let i=0;i<n;i++){const v=S.playing?clamp(spAt(i,n)*1.25):.1,h=Math.max(3,v*ph*.55);
  ctx.fillStyle=i/n<fr?th.tx:rgba(th.tx,.35);ctx.fillRect(wx+i*bw,y+ph*.5-h/2,bw*.55,h)}
 ctx.restore()};

/* Kaset: dua roda pita. Jari-jari pita mengikuti progres (luas pita tetap), kecepatan putar = kecepatan pita / jari-jari.
   Sudut dihitung langsung dari waktu lagu dengan rumus tertutup, jadi tidak ada keadaan yang perlu disimpan. */
PL.cassette=(r,t,th)=>{
 const x=r.x,y=r.y,w=r.w,h=r.h,fr=clamp(t/S.dur);
 ctx.save();
 rr(x,y,w,h,h*.06);const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'rgba(36,28,32,.95)');g.addColorStop(1,'rgba(14,10,12,.95)');
 ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=Math.max(1,U*.0025);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.2)';[[.045,.07],[.955,.07],[.045,.93],[.955,.93]].forEach(([a,b])=>{ctx.beginPath();ctx.arc(x+w*a,y+h*b,h*.025,0,7);ctx.fill()});
 /* label */
 const lx=x+w*.06,ly=y+h*.07,lw=w*.88,lh=h*.58;
 ctx.save();rr(lx,ly,lw,lh,h*.03);ctx.clip();ctx.fillStyle=th.tx;ctx.fillRect(lx,ly,lw,lh);
 ctx.fillStyle=th.ac;ctx.fillRect(lx,ly,lw,lh*.2);ctx.fillStyle=rgba(th.b2,.18);ctx.fillRect(lx,ly+lh*.2,lw,lh*.015);ctx.restore();
 ctx.textBaseline='middle';
 ctx.font=`600 ${h*.05}px ${FS.ui}`;ctx.fillStyle=th.b2;ctx.textAlign='left';ctx.fillText('SIDE A',lx+lw*.04,ly+lh*.1);
 ctx.textAlign='right';ctx.fillText(mmss(t)+' / '+mmss(S.dur),lx+lw*.96,ly+lh*.1);
 ctx.fillStyle=th.b2;ctx.font=`italic 600 ${h*.086}px ${FS.pf}`;mtext(ttl(),lx+lw*.05,y+h*.275,lw*.9,h*.12,t,'l');
 ctx.fillStyle=rgba(th.b2,.65);ctx.font=`500 ${h*.055}px ${FS.ui}`;mtext(art(),lx+lw*.05,y+h*.345,lw*.9,h*.08,t,'l');
 /* jendela pita dan dua roda */
 const wx=x+w*.18,ww=w*.64,wy=y+h*.39,wh=h*.26,cy=wy+wh/2,cxL=wx+ww*.24,cxR=wx+ww*.76;
 rr(wx,wy,ww,wh,wh*.5);ctx.fillStyle='rgba(8,6,8,.96)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=Math.max(1,U*.002);ctx.stroke();
 const rmax=wh*.46,rmin=rmax*.5,a2=rmin*rmin,b2=rmax*rmax-a2,v=2.2*rmin,D=Math.max(1,S.dur);
 const rL=Math.sqrt(rmax*rmax-b2*fr),rR=Math.sqrt(a2+b2*fr);
 const thR=2*v*D/b2*(Math.sqrt(a2+b2*fr)-rmin),thL=2*v*D/b2*(rmax-rL);
 ctx.strokeStyle='rgba(120,78,52,.95)';ctx.lineWidth=Math.max(1.5,h*.012);ctx.beginPath();ctx.moveTo(cxL,cy+rL);ctx.lineTo(cxR,cy+rR);ctx.stroke();
 ctx.fillStyle='rgba(92,60,40,.96)';[[cxL,rL],[cxR,rR]].forEach(([cx,rd])=>{ctx.beginPath();ctx.arc(cx,cy,rd,0,7);ctx.fill()});
 [[cxL,thL],[cxR,thR]].forEach(([cx,an])=>{
  const rh=rmin*.82;ctx.fillStyle=rgba(th.tx,.92);ctx.beginPath();ctx.arc(cx,cy,rh,0,7);ctx.fill();
  ctx.fillStyle='rgba(14,10,12,.95)';ctx.beginPath();ctx.arc(cx,cy,rh*.5,0,7);ctx.fill();
  ctx.strokeStyle='rgba(14,10,12,.9)';ctx.lineWidth=Math.max(1.5,rh*.16);ctx.lineCap='butt';ctx.beginPath();
  for(let k=0;k<6;k++){const q=-an+k*Math.PI/3;ctx.moveTo(cx+Math.cos(q)*rh*.5,cy+Math.sin(q)*rh*.5);ctx.lineTo(cx+Math.cos(q)*rh*.82,cy+Math.sin(q)*rh*.82)}
  ctx.stroke()});
 /* dasar kaset */
 ctx.fillStyle='rgba(255,255,255,.07)';ctx.beginPath();ctx.moveTo(x+w*.26,y+h*.97);ctx.lineTo(x+w*.74,y+h*.97);ctx.lineTo(x+w*.68,y+h*.74);ctx.lineTo(x+w*.32,y+h*.74);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.6)';[.4,.6].forEach(q=>{ctx.beginPath();ctx.arc(x+w*q,y+h*.86,h*.03,0,7);ctx.fill()});
 ctx.restore()};

/* Piringan hitam dan CD berbagi tata letak: cakram di kiri, judul dan progres di kanan */
function rowGeo(r,arm){
 const dd=r.h*.92,R=dd/2,cx=r.x+r.h*.04+R,cy=r.y+r.h/2,tx=cx+R+(arm?R*.2:0)+r.h*.14+(arm?R*.08:0),tw=r.x+r.w-r.h*.1-tx;
 return{R,cx,cy,tx,tw}}
function rowInfo(r,g,t,th){
 const h=r.h,fr=clamp(t/S.dur);ctx.save();ctx.textBaseline='middle';
 ctx.fillStyle=th.tx;ctx.font=`italic 600 ${h*.15}px ${FS.pf}`;mtext(ttl(),g.tx,r.y+h*.27,g.tw,h*.22,t,'l');
 ctx.fillStyle=rgba(th.tx,.58);ctx.font=`500 ${h*.1}px ${FS.ui}`;mtext(art(),g.tx,r.y+h*.46,g.tw,h*.16,t,'l');
 const py=r.y+h*.66,lw=Math.max(3,U*.004);
 ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(g.tx,py,g.tw,lw);progFill(g.tx,py,g.tw,lw,fr,th);
 ctx.fillStyle=th.tx;ctx.beginPath();ctx.arc(g.tx+g.tw*fr,py+lw/2,lw*1.6,0,7);ctx.fill();
 ctx.font=`500 ${h*.075}px ${FS.ui}`;ctx.fillStyle=rgba(th.tx,.5);ctx.textAlign='left';ctx.fillText(mmss(t),g.tx,r.y+h*.83);ctx.textAlign='right';ctx.fillText(mmss(S.dur),g.tx+g.tw,r.y+h*.83);
 ctx.restore()}
PL.vinyl=(r,t,th)=>{
 const g=rowGeo(r,true),{R,cx,cy}=g,fr=clamp(t/S.dur),ang=t*1.6;
 ctx.save();panel(r,th);vizRadial(cx,cy,R*1.03,R*.3,t,th);
 ctx.save();ctx.translate(cx,cy);
 ctx.fillStyle='#0c0c0f';ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.055)';ctx.lineWidth=Math.max(1,R*.012);
 for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(0,0,R*(.5+i*.07),0,7);ctx.stroke()}
 if(ctx.createConicGradient){
  const cg=ctx.createConicGradient(ang*.6,0,0);
  [[0,0],[.06,.17],[.14,0],[.5,0],[.56,.17],[.64,0],[1,0]].forEach(([p,a])=>cg.addColorStop(p,`rgba(255,255,255,${a})`));
  ctx.fillStyle=cg;ctx.beginPath();ctx.moveTo(R,0);ctx.arc(0,0,R,0,Math.PI*2);ctx.moveTo(R*.4,0);ctx.arc(0,0,R*.4,0,Math.PI*2);ctx.fill('evenodd')}
 else{ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=R*.3;[0,Math.PI].forEach(o=>{ctx.beginPath();ctx.arc(0,0,R*.7,ang*.6+o,ang*.6+o+.5);ctx.stroke()})}
 const Rl=R*.36;ctx.save();ctx.rotate(ang);ctx.beginPath();ctx.arc(0,0,Rl,0,7);ctx.clip();
 if(COV)ctx.drawImage(COV,-Rl,-Rl,2*Rl,2*Rl);
 else{const lg=ctx.createLinearGradient(-Rl,-Rl,Rl,Rl);lg.addColorStop(0,th.ac);lg.addColorStop(1,th.b1);ctx.fillStyle=lg;ctx.fillRect(-Rl,-Rl,2*Rl,2*Rl);coverGlyph(0,-Rl*.0,Rl*1.1,th)}
 ctx.restore();
 ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=Math.max(1,R*.02);ctx.beginPath();ctx.arc(0,0,Rl,0,7);ctx.stroke();
 ctx.fillStyle=th.b2;ctx.beginPath();ctx.arc(0,0,R*.045,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=Math.max(1,R*.015);ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();
 ctx.restore();
 /* jarum: turun saat lagu diputar, lalu bergeser ke dalam mengikuti progres */
 const P={x:cx+R*1.08,y:cy-R*.85},Lr=R,dx=cx-P.x,dy=cy-P.y,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
 const tipAt=rd=>{const a=(d*d+Lr*Lr-rd*rd)/(2*d),hh=Math.sqrt(Math.max(0,Lr*Lr-a*a)),p1={x:P.x+ux*a-uy*hh,y:P.y+uy*a+ux*hh},p2={x:P.x+ux*a+uy*hh,y:P.y+uy*a-ux*hh};return p1.y<p2.y?p1:p2};
 const pl=tipAt(R*(.92-.4*fr)),vx=pl.x-P.x,vy=pl.y-P.y,be=.5,rs={x:P.x+vx*Math.cos(be)-vy*Math.sin(be),y:P.y+vx*Math.sin(be)+vy*Math.cos(be)},k=eo(VZ.nd);
 const tip={x:rs.x+(pl.x-rs.x)*k,y:rs.y+(pl.y-rs.y)*k},ax=tip.x-P.x,ay=tip.y-P.y,al=Math.hypot(ax,ay)||1;
 ctx.lineCap='round';ctx.strokeStyle='rgba(190,190,196,.9)';ctx.lineWidth=R*.09;ctx.beginPath();ctx.moveTo(P.x-ax/al*R*.28,P.y-ay/al*R*.28);ctx.lineTo(P.x,P.y);ctx.stroke();
 ctx.strokeStyle='rgba(228,228,232,.95)';ctx.lineWidth=R*.05;ctx.beginPath();ctx.moveTo(P.x,P.y);ctx.lineTo(tip.x,tip.y);ctx.stroke();
 ctx.strokeStyle=th.ac;ctx.lineWidth=R*.09;ctx.beginPath();ctx.moveTo(tip.x-ax/al*R*.14,tip.y-ay/al*R*.14);ctx.lineTo(tip.x,tip.y);ctx.stroke();
 ctx.fillStyle='#d4d4da';ctx.beginPath();ctx.arc(P.x,P.y,R*.1,0,7);ctx.fill();ctx.fillStyle='#444';ctx.beginPath();ctx.arc(P.x,P.y,R*.04,0,7);ctx.fill();
 rowInfo(r,g,t,th);ctx.restore()};
PL.cd=(r,t,th)=>{
 const g=rowGeo(r,false),{R,cx,cy}=g,ang=t*2.2;
 ctx.save();panel(r,th);vizRadial(cx,cy,R*1.03,R*.3,t,th);
 ctx.save();ctx.translate(cx,cy);
 ctx.beginPath();ctx.moveTo(R,0);ctx.arc(0,0,R,0,Math.PI*2);ctx.moveTo(R*.13,0);ctx.arc(0,0,R*.13,0,Math.PI*2);ctx.clip('evenodd');
 if(COV){ctx.save();ctx.rotate(ang);ctx.drawImage(COV,-R,-R,2*R,2*R);ctx.restore();ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(-R,-R,2*R,2*R)}
 else{const sg=ctx.createRadialGradient(0,0,R*.1,0,0,R);sg.addColorStop(0,'#f4f4f8');sg.addColorStop(1,'#a8a8b6');ctx.fillStyle=sg;ctx.fillRect(-R,-R,2*R,2*R);
  ctx.save();ctx.rotate(ang);coverGlyph(R*.58,0,R*.5,{tx:'#44444e'});ctx.restore()}
 if(ctx.createConicGradient){const cg=ctx.createConicGradient(ang*.7,0,0);for(let i=0;i<=12;i++)cg.addColorStop(i/12,`hsla(${i*60%360},90%,64%,.32)`);ctx.fillStyle=cg;ctx.fillRect(-R,-R,2*R,2*R)}
 else{ctx.fillStyle='rgba(120,200,255,.18)';ctx.fillRect(-R,-R,2*R,2*R)}
 ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=Math.max(1,R*.02);ctx.beginPath();ctx.arc(0,0,R*.3,0,7);ctx.stroke();
 ctx.restore();
 ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=Math.max(1,R*.015);ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,R*.13,0,7);ctx.stroke();ctx.restore();
 rowInfo(r,g,t,th);ctx.restore()};

/* Judul dan artis (dipakai Minimal, Lower-third, kartu awal dan akhir) */
function titleText(r,t,th,a,bar,left){
 const fs=tfs(),al=left?'l':S.tal,tf=TTF[S.tfn];
 ctx.save();ctx.globalAlpha=a;ctx.textBaseline='middle';
 ctx.font=`${tf.s} ${fs}px ${tf.f}`;ctx.fillStyle=th.tx;mtext(ttl(),r.x,r.y+fs*.75,r.w,fs*1.5,t,al);
 ctx.font=`500 ${fs*.55}px ${FS.ui}`;ctx.fillStyle=rgba(th.tx,.62);mtext(art(),r.x,r.y+fs*1.6,r.w,fs*.9,t,al);
 if(bar){const fr=clamp(t/S.dur),y=r.y+r.h-U*.008,lw=Math.max(2,U*.004);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(r.x,y,r.w,lw);ctx.fillStyle=th.tx;ctx.fillRect(r.x,y,r.w*fr,lw)}
 ctx.restore()}
PL.minimal=(r,t,th)=>titleText(r,t,th,1,true,false);
/* Lower-third: judul geser masuk, tampil beberapa detik, lalu keluar supaya tidak menutupi lirik */
PL.lower=(r,t,th)=>{
 const t0=.8,D=5.2,p=t-t0;if(p<0||p>D)return;
 const i=eo(p/.6),q=clamp((D-p)/.5),a=Math.min(i,q),bw=Math.max(3,U*.008),ind=U*.028;
 ctx.save();ctx.translate(-(1-i)*U*.08-(1-q)*U*.05,0);
 ctx.globalAlpha=a;ctx.fillStyle=th.ac;ctx.fillRect(r.x,r.y+r.h*.04,bw,r.h*.8*i);
 titleText({x:r.x+ind,y:r.y,w:r.w-ind,h:r.h},p,th,a,false,true);ctx.restore()};
function player(t,th){
 if(!S.player)return;
 const r=pRect(),st=S.pst,k=pulseK();
 ctx.save();ctx.translate(S.pos.player[0]*W,S.pos.player[1]*H);
 if(k>1.0005&&st!=='minimal'&&st!=='lower'){const cx=r.x+r.w/2,cy=r.y+r.h/2;ctx.translate(cx,cy);ctx.scale(k,k);ctx.translate(-cx,-cy)}
 (PL[st]||PL.card)(r,t,th);ctx.restore()}

/* ---------- Layar awal dan kartu penutup ---------- */
function bigCard(th,a,end,t){
 const tf=TTF[S.tfn],fs=U*.1*S.tfs/100*tf.k,w=W*.84,L=W*.08;
 ctx.save();ctx.globalAlpha=a*.62;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=a;ctx.textBaseline='middle';
 ctx.fillStyle=th.tx;ctx.font=`${tf.s} ${fs}px ${tf.f}`;mtext(ttl(),L,H*.42,w,fs*1.5,t,'c');
 const ak=S.wmt.trim();ctx.fillStyle=rgba(th.tx,.7);ctx.font=`500 ${fs*.34}px ${FS.ui}`;
 mtext(art()+(end&&ak?'  \u00b7  '+ak:''),L,H*.42+fs*.95,w,fs*.5,t,'c');ctx.restore()}
function cards(t,th){
 if(S.scd&&t<3.4)bigCard(th,clamp(t/.6)*clamp((3.4-t)/.7),false,t);
 if(S.ecd&&S.dur>8&&t>S.dur-3.6)bigCard(th,clamp((t-(S.dur-3.6))/.7),true,t)}

/* ---------- Watermark: logo gambar dan/atau teks ---------- */
const WMC=['tr','br','bl','tl'];
let WMK='',WMW=0;
function wmSize(){
 const hasL=!!WM,hasT=!!S.wmt.trim();if(!hasL&&!hasT)return null;
 const lw=U*S.wms/100,fs=lw*.32,lh=hasL?(S.wmsh==='orig'?lw*WM.height/WM.width:lw):0;let tw=0;
 if(hasT){const key=S.wmt+'|'+S.wmfn+'|'+fs.toFixed(1);if(key!==WMK){ctx.save();ctx.font=`600 ${fs}px ${WFN[S.wmfn]}`;WMW=ctx.measureText(S.wmt).width;ctx.restore();WMK=key}tw=WMW}
 return{w:(hasL?lw:0)+(hasL&&hasT?fs*.5:0)+tw,h:Math.max(lh,hasT?fs*1.3:0),lw,lh,fs,tw,hasL,hasT}}
function wmCorner(t){
 if(S.wmm!=='hop')return S.wmp;
 return WMC[(Math.max(0,WMC.indexOf(S.wmp))+Math.floor(Math.max(0,t)/Math.max(2,S.wmi)))%4]}
function wmAlpha(t){
 const o=S.wmo/100;
 if(S.wmm==='hop'){const P=Math.max(2,S.wmi),ph=((t%P)+P)%P;return o*clamp(Math.min(ph/.4,(P-ph)/.4))}
 if(S.wmm==='ends'){const e=4;return o*(t<e?clamp(t/.4)*clamp((e-t)/.5):clamp((t-(S.dur-e))/.5))}
 return o}
function wmRect(t){
 if(t==null)t=T();
 const z=wmSize();if(!z)return null;
 const m=U*.04,sf=sfz(),c=wmCorner(t),ml=sf?Math.max(m,W*sf.l):m,mr=sf?Math.max(m,W*sf.r):m,mt=sf?Math.max(m,H*sf.t):m;
 const rs=reserve(),bo=rs>0?rs+m:(sf?Math.max(m,H*sf.b):m);
 return{x:(c[1]==='r'?W-z.w-mr:ml)+S.pos.wm[0]*W,y:(c[0]==='t'?mt:H-z.h-bo)+S.pos.wm[1]*H,w:z.w,h:z.h,z}}
function wmDraw(t){
 const a=wmAlpha(t);if(a<.01)return;const r=wmRect(t);if(!r)return;const z=r.z;
 ctx.save();ctx.globalAlpha=a;
 if(z.hasL){
  const ly=r.y+(r.h-z.lh)/2;
  if(S.wmsh==='orig')ctx.drawImage(WM,r.x,ly,z.lw,z.lh);
  else{ctx.save();if(S.wmsh==='circle'){ctx.beginPath();ctx.arc(r.x+z.lw/2,ly+z.lw/2,z.lw/2,0,7)}else rr(r.x,ly,z.lw,z.lw,z.lw*.22);
   ctx.clip();const s=Math.min(WM.width,WM.height);ctx.drawImage(WM,(WM.width-s)/2,(WM.height-s)/2,s,s,r.x,ly,z.lw,z.lw);ctx.restore()}}
 if(z.hasT){
  const x=r.x+(z.hasL?z.lw+z.fs*.5:0),y=r.y+r.h/2;
  ctx.font=`600 ${z.fs}px ${WFN[S.wmfn]}`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.lineWidth=z.fs*.14;ctx.strokeStyle='rgba(0,0,0,.35)';ctx.strokeText(S.wmt,x,y);ctx.fillStyle=S.wmc;ctx.fillText(S.wmt,x,y)}
 ctx.restore()}

/* ---------- Pengaturan: nilai, pembersihan, dan hubungan ke tampilan ---------- */
const deckCfg=()=>({pst:S.pst,cgl:S.cgl,tfn:S.tfn,tfs:S.tfs,tal:S.tal,tvp:S.tvp,tmq:S.tmq,scd:S.scd,ecd:S.ecd,wmt:S.wmt,wmfn:S.wmfn,wmc:S.wmc,wmo:S.wmo,wmsh:S.wmsh,wmm:S.wmm,wmi:S.wmi,sfz:S.sfz,sfg:S.sfg});
function deckSync(){
 const ok=(v,a,d)=>a.includes(v)?v:d,num=(v,a,b,d)=>clamp(isFinite(+v)&&v!==''&&v!=null?+v:d,a,b);
 S.pst=ok(S.pst,PSTY,'card');S.cgl=ok(S.cgl,['note','letter'],'note');S.tfn=ok(S.tfn,Object.keys(TTF),'pf');S.tfs=num(S.tfs,60,160,100);
 S.tal=ok(S.tal,['c','l'],'c');S.tvp=ok(S.tvp,['b','m','t'],'b');S.tmq=!!S.tmq;S.scd=!!S.scd;S.ecd=!!S.ecd;
 S.wmt=String(S.wmt||'').slice(0,40);S.wmfn=ok(S.wmfn,Object.keys(WFN),'ui');S.wmc=/^#[0-9a-f]{6}$/i.test(S.wmc)?S.wmc:'#ffffff';S.wmo=num(S.wmo,10,100,90);
 S.wmsh=ok(S.wmsh,['orig','circle','round'],'orig');S.wmm=ok(S.wmm,['fix','hop','ends'],'fix');S.wmi=num(S.wmi,3,60,8);S.sfz=ok(S.sfz,['off','tt','ig','yt'],'off');S.sfg=!!S.sfg;
 const set=(id,v)=>{$(id).value=v},chk=(id,v)=>{$(id).checked=v};
 set('#pstl',S.pst);set('#cgl',S.cgl);set('#tfn',S.tfn);set('#tfs',S.tfs);set('#tal',S.tal);set('#tvp',S.tvp);chk('#tmq',S.tmq);chk('#scd',S.scd);chk('#ecd',S.ecd);
 set('#wmt',S.wmt);set('#wmfn',S.wmfn);set('#wmc',S.wmc);set('#wmo',S.wmo);set('#wmsh',S.wmsh);set('#wmm',S.wmm);set('#wmi',S.wmi);set('#sfz',S.sfz);chk('#sfg',S.sfg)}
[['#pstl','pst'],['#cgl','cgl'],['#tfn','tfn'],['#tal','tal'],['#tvp','tvp'],['#wmfn','wmfn'],['#wmsh','wmsh'],['#wmm','wmm'],['#sfz','sfz']].forEach(([id,k])=>{$(id).onchange=e=>{S[k]=e.target.value}});
[['#tmq','tmq'],['#scd','scd'],['#ecd','ecd'],['#sfg','sfg']].forEach(([id,k])=>{$(id).onchange=e=>{S[k]=e.target.checked}});
[['#tfs','tfs'],['#wmo','wmo']].forEach(([id,k])=>{$(id).oninput=e=>{S[k]=+e.target.value}});
$('#wmt').oninput=e=>{S.wmt=e.target.value.slice(0,40)};
$('#wmc').oninput=e=>{S.wmc=e.target.value};
$('#wmi').onchange=e=>{S.wmi=clamp(+e.target.value||8,3,60);e.target.value=S.wmi};
$('#wmf').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{WM=im};im.src=URL.createObjectURL(f)};
$('#wmx').onclick=()=>{WM=null;$('#wmf').value=''};
$('#wmp').onchange=e=>S.wmp=e.target.value;
$('#wms').oninput=e=>S.wms=+e.target.value;
deckSync();
