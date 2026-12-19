'use strict';
const $=s=>document.querySelector(s);
const cv=$('#cv'),ctx=cv.getContext('2d');
const HAS_F='filter' in ctx;
const FS={pf:'"Playfair Display",Georgia,serif',cg:'"Cormorant Garamond",Georgia,serif',ui:'"Instrument Sans",system-ui,sans-serif',hw:'"Caveat",cursive'};
const TH={
 crimson:{n:'Crimson',b1:'#4a0810',b2:'#0f0103',ac:'#ff4457',tx:'#f8eee4'},
 midnight:{n:'Midnight',b1:'#0f2354',b2:'#02050f',ac:'#6aa7ff',tx:'#eaf2ff'},
 amber:{n:'Amber',b1:'#46290a',b2:'#0b0601',ac:'#ffb648',tx:'#fff3dc'},
 emerald:{n:'Emerald',b1:'#08402a',b2:'#010d08',ac:'#3ddc97',tx:'#e9fff4'},
 violet:{n:'Violet',b1:'#3d1070',b2:'#08020f',ac:'#c58bff',tx:'#f6eeff'}};
const TP={auto:'Auto',clash:'Clash',word:'Word-track',car:'Carousel 3D',wall:'Wall',karaoke:'Karaoke',glitch:'Glitch',type:'Typewriter',hand:'Handwriting',cine:'Sinematik',quote:'Kutipan',zoom:'Text zoom',wipe:'Wipe reveal',push:'Push',cam:'Kamera digital'};
const S={tpl:'auto',theme:'crimson',ratio:'9:16',res:720,player:true,grain:true,lines:[],dur:20,audio:new Audio(),hasAudio:false,playing:false,base:0,t0:0,exporting:false,cache:new Map(),pulse:0,drag:false,lt:[],sub:[],wmp:'tr',wms:14,pos:{text:[0,0],sub:[0,0],player:[0,0],wm:[0,0]},mv:false,dg:null,hist:[],bgm:null,dim:55,blur:0,beat:true,bti:50,kick:0,avg:0,wd:[],wsync:true,vend:true};
let W=720,H=1280,U=720,DL=null,COV=null,WM=null,SM=null;const EMPH=Object.create(null);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const eo=x=>1-Math.pow(1-clamp(x),3);
const eio=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const mmss=s=>{s=Math.max(0,s);return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
const say=m=>{$('#st').textContent=m};


async function saveFile(name,data){
 if(DL){await DL.save({filename:name,data});return}
 const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'application/json'}));
 a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}

S.audio.preload='auto';
const T=()=>S.hasAudio?S.audio.currentTime:(S.playing?S.base+(performance.now()-S.t0)/1000:S.base);
function ensureAC(){
 if(S.ac)return;
 const AC=window.AudioContext||window.webkitAudioContext;S.ac=new AC();
 S.src=S.ac.createMediaElementSource(S.audio);S.an=S.ac.createAnalyser();S.an.fftSize=2048;S.an.smoothingTimeConstant=.6;
 S.mon=S.ac.createGain();S.dst=S.ac.createMediaStreamDestination();
 S.src.connect(S.an);S.an.connect(S.mon);S.mon.connect(S.ac.destination);S.src.connect(S.dst);
 S.fa=new Uint8Array(S.an.frequencyBinCount);}
function seek(v){if(S.hasAudio)S.audio.currentTime=v;else{S.base=v;S.t0=performance.now()}
 if(S.bgm&&S.bgm.tagName==='VIDEO')try{S.bgm.currentTime=v%(S.bgm.duration||1)}catch(e){}}
function play(){
 if(T()>=S.dur-.05)seek(0);
 if(S.hasAudio){ensureAC();S.ac.resume&&S.ac.resume();S.audio.play().catch(()=>{})}else S.t0=performance.now();
 S.playing=true;if(S.bgm&&S.bgm.tagName==='VIDEO')S.bgm.play().catch(()=>{});sync();}
function pause(){
 if(S.hasAudio)S.audio.pause();else S.base=T();
 S.playing=false;if(S.bgm&&S.bgm.tagName==='VIDEO')S.bgm.pause();sync();}
function sync(){$('#pp').textContent=S.playing?'Jeda':'Putar'}

function parse(){
 const raw=$('#lyr').value.split('\n').map(s=>s.trim()).filter(Boolean);
 const L=raw.map(s=>{const m=s.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);return m?{t:+m[1]*60+ +m[2],text:m[3]}:{t:null,text:s}}).filter(l=>l.text);
 const total=S.hasAudio&&isFinite(S.audio.duration)?S.audio.duration:Math.max(8,L.length*3.2+2);
 const nt=L.filter(l=>l.t!=null).length;
 if(L.length&&nt===0){
  const a=Math.min(2,total*.06),span=total-a-Math.min(2,total*.05),w=L.map(l=>l.text.length+10),sum=w.reduce((x,y)=>x+y,0)||1;
  let c=a;L.forEach((l,i)=>{l.t=c;c+=span*w[i]/sum});}
 else if(nt<L.length){
  /* Sebagian baris punya tag: baris tanpa tag diperkirakan dari baris bertag di sekitarnya */
  const t0=L.map(l=>l.t),wt=i=>L[i].text.length+10,cd=.09;
  L.forEach((l,i)=>{if(t0[i]!=null)return;
   let a=-1,b=-1;for(let q=i-1;q>=0;q--)if(t0[q]!=null){a=q;break}
   for(let q=i+1;q<L.length;q++)if(t0[q]!=null){b=q;break}
   if(a>=0&&b>=0){let s=0,t=0;for(let q=a;q<b;q++){if(q<i)s+=wt(q);t+=wt(q)}l.t=t0[a]+(t0[b]-t0[a])*s/t}
   else if(a>=0){let s=0;for(let q=a;q<i;q++)s+=wt(q);l.t=Math.min(t0[a]+s*cd,Math.max(0,total-.5))}
   else{let s=0;for(let q=i;q<b;q++)s+=wt(q);l.t=Math.max(0,t0[b]-s*cd)}})}
 for(let i=1;i<L.length;i++)if(L[i].t<L[i-1].t+.1)L[i].t=L[i-1].t+.1;
 L.forEach((l,i)=>{l.e=i<L.length-1?L[i+1].t:total;l.tp=S.lt[i]||'';l.sub=S.sub[i]||'';
  /* Timing kata dan waktu vokal selesai: dicari dari teks baris, ikut bergeser bila waktu baris diubah */
  l.wd=null;l.vend=null;l.cf=null;let b=null,bd=30;
  S.wd.forEach(w=>{if(w&&w.text===l.text){const d=Math.abs(w.t0-l.t);if(d<bd){bd=d;b=w}}});
  if(b){const dl=l.t-b.t0;l.wd={w:b.w?b.w.map(x=>x+dl):null,e:b.e+dl};l.cf=b.cf==null?null:b.cf;
   if(l.wd.e>l.t+.3)l.vend=Math.min(l.e,Math.max(l.t+.5,l.wd.e+.35))}});
 S.lines=L;S.dur=total;S.cache.clear();
 const sk=$('#seek');sk.max=total;if(!S.noEd)buildEd()}


function setSize(){
 const [a,b]=S.ratio.split(':').map(Number),s=(S.exporting||S.res<2160?1:.5)*S.res;let w,h;
 if(a<b){w=s;h=s*b/a}else{h=s;w=s*a/b}
 W=cv.width=Math.round(w/2)*2;H=cv.height=Math.round(h/2)*2;U=Math.min(W,H*.9);S.cache.clear();}
