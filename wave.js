'use strict';
/* Editor gelombang: lihat suara lagu, tarik penanda baris, dengarkan sekitar penanda */
const WV={pk:null,bps:100,vs:0,vl:20,sel:0,drag:null,stop:0,col:null,fr:0};
const wvc=$('#wvc');
const wvInfo=()=>{const l=S.lines[WV.sel];$('#wvt').textContent=l?'Baris '+(WV.sel+1)+' ('+l.t.toFixed(2)+' dtk): '+l.text:'Belum ada baris lirik.'};
function wvClamp(){WV.vl=Math.min(WV.vl,Math.max(1,S.dur));WV.vs=clamp(WV.vs,0,Math.max(0,S.dur-WV.vl))}
function wvSync(){wvClamp();const m=Math.max(0,S.dur-WV.vl);$('#wvs').value=m?WV.vs/m*1000:0}
function wvSel(i){
 if(!S.lines.length)return;WV.sel=clamp(i,0,S.lines.length-1);const l=S.lines[WV.sel];
 if(l.t<WV.vs+WV.vl*.1||l.t>WV.vs+WV.vl*.9)WV.vs=l.t-WV.vl*.3;wvSync();wvInfo()}
/* Ubah waktu satu baris: tetap di antara baris tetangga, lalu tulis ulang tag waktu */
function wvSet(i,v){
 const a=S.lines[i-1],b=S.lines[i+1];v=clamp(v,a?a.t+.1:0,b?b.t-.1:S.dur-.1);
 if(!S.lines[i]||Math.abs(v-S.lines[i].t)<.005)return;
 snap();S.lines[i].t=v;$('#lyr').value=S.lines.map(x=>fmt(x.t)+' '+x.text).join('\n');parse();wvInfo()}
async function wvLoad(){
 const f=S.file;WV.pk=null;if(!f)return;$('#wvt').textContent='Menghitung gelombang…';
 try{
  const a=await pcm(f,8000),bin=80,n=Math.floor(a.length/bin),pk=new Float32Array(n);
  for(let i=0;i<n;i++){let m=0;for(let j=0;j<bin;j++){const v=Math.abs(a[i*bin+j]);if(v>m)m=v}pk[i]=m}
  const s=Array.from(pk).sort((x,y)=>x-y),ref=s[Math.floor(n*.98)]||1;
  for(let i=0;i<n;i++)pk[i]=Math.min(1,pk[i]/ref);
  if(S.file!==f)return;WV.pk=pk;wvInfo()
 }catch(e){$('#wvt').textContent='Gelombang tidak bisa dibuat: '+((e&&e.message)||'coba lagi.')}}
$('#aud').addEventListener('change',wvLoad);
$('#wvz').oninput=e=>{const c=WV.vs+WV.vl/2;WV.vl=+e.target.value;WV.vs=c-WV.vl/2;wvSync()};
$('#wvs').oninput=e=>{WV.vs=Math.max(0,S.dur-WV.vl)*e.target.value/1000;wvClamp()};
$('#wvb').onclick=()=>wvSel(WV.sel-1);
$('#wvn').onclick=()=>wvSel(WV.sel+1);
$('#wvm').onclick=()=>{const l=S.lines[WV.sel];if(l)wvSet(WV.sel,l.t-.05)};
$('#wvp').onclick=()=>{const l=S.lines[WV.sel];if(l)wvSet(WV.sel,l.t+.05)};
$('#wvl').onclick=()=>{const l=S.lines[WV.sel];if(!l)return;seek(Math.max(0,l.t-1));WV.stop=l.t+2.5;if(!S.playing)play()};

const wvX=e=>e.clientX-wvc.getBoundingClientRect().left;
const wvT=x=>WV.vs+x/wvc.clientWidth*WV.vl;
wvc.addEventListener('pointerdown',e=>{
 if(!S.dur)return;const x=wvX(e),w=wvc.clientWidth,tol=e.pointerType==='mouse'?10:22;
 let bi=-1,bd=tol;S.lines.forEach((l,i)=>{const d=Math.abs((l.t-WV.vs)/WV.vl*w-x);if(d<bd){bd=d;bi=i}});
 if(bi>=0){e.preventDefault();WV.sel=bi;wvInfo();WV.drag={i:bi,t:S.lines[bi].t};wvc.setPointerCapture(e.pointerId)}
 else seek(clamp(wvT(x),0,S.dur))});
wvc.addEventListener('pointermove',e=>{
 const d=WV.drag;if(!d)return;const a=S.lines[d.i-1],b=S.lines[d.i+1];
 d.t=clamp(wvT(wvX(e)),a?a.t+.1:0,b?b.t-.1:S.dur-.1)});
wvc.addEventListener('pointerup',()=>{const d=WV.drag;WV.drag=null;if(d)wvSet(d.i,d.t)});
wvc.addEventListener('pointercancel',()=>{WV.drag=null});

function wvDraw(){
 const c=wvc,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
 const dp=Math.min(window.devicePixelRatio||1,2);
 if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
 if(!WV.col||++WV.fr%60===0){const cs=getComputedStyle(document.documentElement),g=n=>cs.getPropertyValue(n).trim();WV.col={acc:g('--acc')||'#b3162a',ink:g('--ink')||'#000',mute:g('--mute')||'#888',line:g('--line')||'#ccc',bg:g('--bg')||'#fff',ai:g('--accink')||'#fff'}}
 const k=WV.col,g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);
 if(WV.sel>=S.lines.length)WV.sel=Math.max(0,S.lines.length-1);
 if(S.playing&&!WV.drag){const t=T();if(t>WV.vs+WV.vl*.9||t<WV.vs){WV.vs=t-WV.vl*.1;wvSync()}}
 const mid=h*.58,amp=h*.3,X=t=>(t-WV.vs)/WV.vl*w;
 /* penggaris waktu */
 const st=[1,2,5,10,15,30,60].find(s=>WV.vl/s<=9)||60;g.font='10px system-ui,sans-serif';g.textBaseline='top';g.textAlign='left';
 for(let t=Math.ceil(WV.vs/st)*st;t<=WV.vs+WV.vl;t+=st){const x=X(t);g.fillStyle=k.line;g.fillRect(x,0,1,h);g.fillStyle=k.mute;g.fillText(mmss(t),x+3,1)}
 /* gelombang */
 if(WV.pk){const n=WV.pk.length;g.globalAlpha=.6;g.fillStyle=k.mute;
  for(let x=0;x<w;x++){const a=Math.floor((WV.vs+x/w*WV.vl)*WV.bps),b=Math.max(a+1,Math.floor((WV.vs+(x+1)/w*WV.vl)*WV.bps));let m=0;
   for(let i=Math.max(0,a);i<Math.min(n,b);i++)if(WV.pk[i]>m)m=WV.pk[i];const bh=Math.max(1,m*amp);g.fillRect(x,mid-bh,1,bh*2)}
  g.globalAlpha=1}
 /* rentang baris terpilih */
 const sl=S.lines[WV.sel];
 if(sl){const t0=WV.drag&&WV.drag.i===WV.sel?WV.drag.t:sl.t,e0=lend(WV.sel);g.globalAlpha=.14;g.fillStyle=k.acc;g.fillRect(X(t0),0,Math.max(2,X(Math.max(e0,t0))-X(t0)),h);g.globalAlpha=1}
 /* penanda baris dan waktu kata */
 g.textBaseline='middle';g.textAlign='center';g.font='600 11px system-ui,sans-serif';
 S.lines.forEach((l,i)=>{
  const dr=WV.drag&&WV.drag.i===i,t=dr?WV.drag.t:l.t,x=X(t);if(x<-20||x>w+20)return;
  const on=i===WV.sel;
  if(l.wd&&l.wd.w&&!dr){g.fillStyle=k.acc;l.wd.w.forEach(wt=>{const q=X(wt);if(q>=0&&q<=w)g.fillRect(q,h-12,1.5,10)})}
  g.fillStyle=on?k.ink:k.acc;g.fillRect(x-(on?1.25:.75),on?0:14,on?2.5:1.5,h);
  const lb=String(i+1),bw=g.measureText(lb).width+10;
  g.fillStyle=on?k.ink:k.acc;g.fillRect(x-bw/2,14,bw,16);g.fillStyle=on?k.bg:k.ai;g.fillText(lb,x,22)});
 /* kepala putar */
 const tx=X(T());if(tx>=0&&tx<=w){g.fillStyle=k.ink;g.globalAlpha=.8;g.fillRect(tx-.75,0,1.5,h);g.globalAlpha=1}}
(function lp(){
 if(!S.playing)WV.stop=0;
 if(WV.stop&&T()>=WV.stop){pause();WV.stop=0}
 wvDraw();requestAnimationFrame(lp)})();
