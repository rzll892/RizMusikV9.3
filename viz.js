'use strict';
/* Analisis audio, visualizer, dan reaksi pada bagian lagu (reff).
   Semua berupa garis dan bentuk sederhana: tanpa blur dan bayangan, supaya ringan di HP. */
const VZ={n:64,sp:new Float32Array(64),td:null,t0:0,dph:0,nd:0,cx:0,sk:null,sw:null,sl:[]};
S.vz={rad:0,wav:0,bar:0,dust:0,fl:0};S.vs=60;S.vr=60;
const vizCfg=()=>({vz:S.vz,vs:S.vs,vr:S.vr});

/* Tingkat tiap baris: 1 reff kuat, 0.6 sedang, 0 bait. Dari lirik yang berulang dan (bila gelombang sudah dibuat) energi lagu per baris */
//#pure-start
function secCalc(L,pk){
 const cnt=new Map(),key=s=>String(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,'');
 L.forEach(l=>{const k=key(l.text);if(k.length>=8)cnt.set(k,(cnt.get(k)||0)+1)});
 const rep=L.map(l=>(cnt.get(key(l.text))||0)>=2);
 let en=null;
 if(pk&&pk.length>200&&L.length>=4){
  const e=L.map(l=>{const a=Math.floor(l.t*100),b=Math.min(pk.length,Math.max(a+20,Math.floor(l.e*100)));let s=0;for(let i=a;i<b;i++)s+=pk[i];return b>a?s/(b-a):0});
  const so=[...e].sort((x,y)=>x-y),thr=so[Math.floor(so.length*.65)];en=e.map(v=>thr>0&&v>=thr)}
 return L.map((_,i)=>en?(rep[i]&&en[i]?1:(rep[i]||en[i])?.6:0):(rep[i]?1:0))}
//#pure-end
function secLevels(){
 if(VZ.sk!==S.lines||VZ.sw!==WV.pk){VZ.sk=S.lines;VZ.sw=WV.pk;VZ.sl=secCalc(S.lines,WV.pk)}
 return VZ.sl}
const curIdx=t=>{let c=-1;for(let i=0;i<S.lines.length;i++){if(t>=S.lines[i].t)c=i;else break}return c};
/* Pengali efek: reff lebih kuat, bait sedikit lebih lembut (diatur slider Reaksi pada bagian lagu) */
const secMul=()=>1+(S.vr/100)*(VZ.cx*.8-.2);

/* Dipanggil tiap frame: bass untuk ketukan, spektrum logaritmik 64 pita, jarum, debu, dan tingkat bagian lagu */
function audioTick(t){
 const now=performance.now(),dt=VZ.t0?Math.min(.1,(now-VZ.t0)/1000):.016;VZ.t0=now;
 const N=VZ.n,sp=VZ.sp;
 if(S.an&&S.playing){
  S.an.getByteFrequencyData(S.fa);
  /* Bass sungguhan: 30 sampai 150 Hz (dulu bin 1 sampai 6 pada fftSize 256 itu 170 sampai 1000 Hz) */
  const sr=S.ac.sampleRate,bw=sr/S.an.fftSize,i0=Math.max(1,Math.round(30/bw)),i1=Math.max(i0+1,Math.round(150/bw));
  let s=0;for(let i=i0;i<=i1;i++)s+=S.fa[i];const pl=s/(i1-i0+1)/255;
  S.kick=Math.max(S.kick*.85,pl-S.avg>.04?(pl-S.avg)*4:0);S.avg=S.avg*.92+pl*.08;S.pulse=pl;
  const f0=60,f1=Math.min(14000,sr/2*.95),rel=Math.pow(.015,dt);
  for(let b=0;b<N;b++){
   const a=f0*Math.pow(f1/f0,b/N),c=f0*Math.pow(f1/f0,(b+1)/N),ia=Math.floor(a/bw),ic=Math.max(ia,Math.floor(c/bw));
   let m=0,k=0;for(let i=ia;i<=ic&&i<S.fa.length;i++){m+=S.fa[i];k++}
   const v=Math.pow(clamp((k?m/k/255:0)*(.8+.5*b/N)),1.8);sp[b]=Math.max(v,sp[b]*rel)}
  if(S.vz.wav){if(!VZ.td||VZ.td.length!==S.an.fftSize)VZ.td=new Uint8Array(S.an.fftSize);S.an.getByteTimeDomainData(VZ.td)}
 }else{
  S.pulse*=.9;S.kick*=.8;const rel=Math.pow(.05,dt);
  for(let b=0;b<N;b++)sp[b]=S.playing?.3+.28*Math.sin(t*7+b*.9)*Math.sin(t*3+b):sp[b]*rel}
 VZ.nd+=((S.playing?1:0)-VZ.nd)*Math.min(1,dt*4);
 if(S.playing)VZ.dph+=dt*(1+S.pulse*3+S.kick*2);
 const c=curIdx(t),tg=c>=0?(secLevels()[c]||0):0;VZ.cx+=(tg-VZ.cx)*Math.min(1,dt*2.5)}

/* ---------- Gambar ---------- */
function vizBack(t,th){
 const z=S.vz;if(!(z.dust||z.wav||z.bar))return;
 const k=S.vs/100*secMul();
 if(z.dust)vzDust(th,k);if(z.wav)vzWave(th,k,t);if(z.bar)vzBars(th,k)}
function vzDust(th,k){
 const n=56,ph=VZ.dph,bs=1+S.pulse*1.4*k;
 ctx.save();ctx.fillStyle=th.tx;
 for(let i=0;i<n;i++){
  const x=rnd(i*3+1)*W+Math.sin(ph*.5+i)*U*.02,y=(((rnd(i*5+2)-ph*(.01+rnd(i)*.02))%1)+1)%1*H,r=U*(.003+rnd(i*7)*.005)*bs;
  ctx.globalAlpha=clamp((.2+.4*rnd(i*11))*(.6+S.pulse*.9));ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.restore()}
function vzWave(th,k,t){
 const n=96,td=VZ.td,live=S.an&&S.playing&&td,y0=(H-reserve())*.88,A=U*.07*k;
 ctx.save();ctx.strokeStyle=rgba(th.ac,.75);ctx.lineWidth=Math.max(2,U*.004);ctx.lineJoin='round';ctx.beginPath();
 for(let i=0;i<=n;i++){
  const x=i/n*W,w=Math.sin(Math.PI*i/n);let v;
  if(live){const a=Math.floor(i/n*(td.length-1)),b=Math.min(td.length,a+Math.ceil(td.length/n));let s=0;for(let j=a;j<b;j++)s+=td[j]-128;v=s/Math.max(1,b-a)/128*3}
  else v=S.playing?Math.sin(t*5+i*.35)*.4:0;
  const y=y0+clamp(v,-1,1)*A*w;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
 ctx.stroke();ctx.restore()}
function vzBars(th,k){
 const M=32,bw=W/2/M,mh=H*.13*k;
 ctx.save();ctx.fillStyle=rgba(th.ac,.5);ctx.beginPath();
 for(let j=0;j<M;j++){const v=VZ.sp[Math.floor(j*56/M)],h=U*.006+v*mh,w=bw*.62,o=j*bw+bw*.19;ctx.rect(W/2+o,H-h,w,h);ctx.rect(W/2-o-w,H-h,w,h)}
 ctx.fill();ctx.restore()}
/* Lingkaran radial: dipanggil oleh gaya pemutar di sekeliling cover atau piringan */
function vizRadial(cx,cy,r0,ml,t,th){
 if(!S.vz.rad)return;
 const k=S.vs/100*secMul(),N=48;
 ctx.save();ctx.strokeStyle=rgba(th.ac,.9);ctx.lineWidth=Math.max(2,r0*.07);ctx.lineCap='round';ctx.beginPath();
 for(let i=0;i<N;i++){
  const a=i/N*Math.PI*2-Math.PI/2+t*.08,m=i<N/2?i:N-1-i,v=VZ.sp[Math.floor(m/(N/2)*40)+2],l=r0*.03+v*ml*k,c=Math.cos(a),s=Math.sin(a);
  ctx.moveTo(cx+c*r0,cy+s*r0);ctx.lineTo(cx+c*(r0+l),cy+s*(r0+l))}
 ctx.stroke();ctx.restore()}
/* Kilatan halus pada ketukan kuat */
function vizFlash(th){
 if(!S.vz.fl)return;
 const a=clamp(S.kick-.3)*.16*S.vs/100*secMul();if(a<.004)return;
 ctx.save();ctx.globalAlpha=Math.min(.2,a);ctx.fillStyle=th.tx;ctx.fillRect(0,0,W,H);ctx.restore()}

/* ---------- Pengaturan ---------- */
const VZI={rad:'#vzr',wav:'#vzw',bar:'#vzb',dust:'#vzd',fl:'#vzf'};
function vizSync(){
 const z={};Object.keys(VZI).forEach(k=>{z[k]=S.vz&&S.vz[k]?1:0});S.vz=z;
 S.vs=clamp(isFinite(+S.vs)?+S.vs:60,0,100);S.vr=clamp(isFinite(+S.vr)?+S.vr:60,0,100);
 Object.keys(VZI).forEach(k=>{$(VZI[k]).checked=!!z[k]});$('#vs').value=S.vs;$('#vr').value=S.vr}
Object.keys(VZI).forEach(k=>{$(VZI[k]).onchange=e=>{S.vz[k]=e.target.checked?1:0}});
$('#vs').oninput=e=>{S.vs=+e.target.value};
$('#vr').oninput=e=>{S.vr=+e.target.value};
vizSync();
