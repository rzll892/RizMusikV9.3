'use strict';
async function doExport(){
 if(S.exporting)return;
 if(!window.MediaRecorder||!cv.captureStream){say('Browser ini belum mendukung ekspor video. Coba Chrome atau Edge di komputer.');return}
 pause();seek(0);S.exporting=true;S.stopping=false;setSize();
 document.body.classList.add('busy');$('#ex').disabled=true;$('#pp').disabled=true;$('#seek').disabled=true;
 $('#rv').hidden=$('#sv').hidden=true;$('#pg').hidden=false;
 const stream=cv.captureStream(30);
 if(S.hasAudio){ensureAC();await S.ac.resume();S.dst.stream.getAudioTracks().forEach(k=>stream.addTrack(k));S.mon.gain.value=0}
 const mt=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
 const rec=new MediaRecorder(stream,{mimeType:mt||undefined,videoBitsPerSecond:S.res>=2160?45e6:S.res>=1080?18e6:9e6,audioBitsPerSecond:256000}),ch=[];
 rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
 rec.onstop=()=>{
  const type=rec.mimeType||mt||'video/webm',blob=new Blob(ch,{type});S.blob=blob;S.ext=type.includes('mp4')?'mp4':'webm';
  const rv=$('#rv');rv.src=URL.createObjectURL(blob);rv.hidden=false;$('#sv').hidden=false;$('#pg').hidden=true;
  say(`Selesai: ${W}×${H}, ${(blob.size/1048576).toFixed(1)} MB (${S.ext.toUpperCase()}).`);
  if(S.mon)S.mon.gain.value=1;S.exporting=false;setSize();document.body.classList.remove('busy');
  $('#ex').disabled=false;$('#pp').disabled=false;$('#seek').disabled=false;seek(0)};
 S.rec=rec;rec.start(500);say('Merekam… jangan tutup tab ini.');play();
 const tick=()=>{if(!S.exporting)return;$('#pg').value=clamp(T()/S.dur);requestAnimationFrame(tick)};tick()}

function chips(host,items,get,set,mk){
 const el=$(host);
 Object.keys(items).forEach(k=>{const b=document.createElement('button');b.type='button';mk(b,k,items[k]);
  b.onclick=()=>{set(k);[...el.children].forEach(x=>x.setAttribute('aria-pressed',x===b))};
  b.setAttribute('aria-pressed',get()===k);el.appendChild(b)})}
chips('#tpl',TP,()=>S.tpl,k=>{S.tpl=k;S.cache.clear()},(b,k,v)=>{b.className='chip';b.textContent=v});
chips('#thm',TH,()=>S.theme,k=>S.theme=k,(b,k,v)=>{b.className='sw';b.setAttribute('aria-label',v.n);b.title=v.n;b.style.background=`linear-gradient(135deg,${v.ac},${v.b1})`});
$('#pp').onclick=()=>S.playing?pause():play();
const sk=$('#seek');
sk.addEventListener('pointerdown',()=>S.drag=true);
sk.addEventListener('pointerup',()=>S.drag=false);
sk.addEventListener('input',()=>{seek(+sk.value)});
let deb;$('#lyr').addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(parse,250)});
$('#ratio').onchange=e=>{S.ratio=e.target.value;setSize()};
$('#res').onchange=e=>{S.res=+e.target.value;setSize()};
$('#plr').onchange=e=>S.player=e.target.checked;
$('#pwd').onchange=e=>S.wsync=e.target.checked;
$('#pve').onchange=e=>S.vend=e.target.checked;
function shiftAll(d){if(!S.lines.length||!isFinite(d))return;snap();
 $('#lyr').value=S.lines.map(x=>fmt(Math.max(0,x.t+d))+' '+x.text).join('\n');parse()}
$('#offm').onclick=()=>shiftAll(-Math.abs(+$('#off').value||0));
$('#offp').onclick=()=>shiftAll(Math.abs(+$('#off').value||0));
$('#grn').onchange=e=>S.grain=e.target.checked;
$('#ex').onclick=doExport;
$('#aud').onchange=e=>{
 const f=e.target.files[0];if(!f)return;S.file=f;pause();S.hasAudio=false;
 if(S.audioUrl)URL.revokeObjectURL(S.audioUrl);S.audioUrl=URL.createObjectURL(f);S.audio.src=S.audioUrl;
 S.audio.onerror=()=>{S.hasAudio=false;$('#auh').textContent='File audio tidak bisa dibaca browser. Coba format MP3, M4A, atau WAV.'};
 S.audio.onloadedmetadata=()=>{S.hasAudio=true;S.audio.currentTime=0;parse();
  $('#auh').textContent=`${f.name} (${mmss(S.audio.duration)}). Waktu lirik dibagi otomatis; gunakan tag [m:dd] untuk presisi.`;
  if($('#title').value==='Midnight Letters')$('#title').value=f.name.replace(/\.[^.]+$/,'')}};
$('#sv').onclick=async()=>{
 if(!S.blob)return;
 if(!DL&&window.claude){say('Tombol simpan tidak tersedia di tampilan ini. Tekan lama pada video di atas untuk menyimpannya.');return}
 try{await saveFile('lyric-v3-1.'+S.ext,S.blob)}
 catch(err){if(!err||err.code!=='declined')say('Gagal menyimpan: '+((err&&err.message)||'coba lagi.'))}};

const tb=$('#tap');
function tapLabel(){const s=S.tap;tb.textContent=s?`Ketuk saat dinyanyikan (${s.i+1}/${s.L.length}): ${s.L[s.i].slice(0,34)}`:'Sinkron ketuk'}
function tapHit(){
 if(!S.tap){const L=$('#lyr').value.split('\n').map(s=>s.trim().replace(/^\[\d+:\d+(?:\.\d+)?\]\s*/,'')).filter(Boolean);if(!L.length)return;
  snap();S.tap={L,i:0,tm:[]};$('#lyr').value=L.join('\n');seek(0);play();tapLabel();return}
 if(!S.playing){S.tap=null;tapLabel();return}
 S.tap.tm.push(Math.max(0,T()-.12));S.tap.i++;
 if(S.tap.i>=S.tap.L.length){const {L,tm}=S.tap;
  $('#lyr').value=L.map((x,i)=>`[${Math.floor(tm[i]/60)}:${(tm[i]%60).toFixed(1).padStart(4,'0')}] ${x}`).join('\n');
  S.tap=null;pause();seek(0);parse();$('#tph').textContent='Waktu tersimpan di lirik. Tekan Putar untuk memeriksa.'}
 tapLabel()}
tb.addEventListener('pointerdown',e=>{e.preventDefault();tapHit()});
tb.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tapHit()}});

const hx=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
$('#cov').onchange=e=>{
 const f=e.target.files[0];if(!f)return;const im=new Image();
 im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),m=Math.min(im.width,im.height);
  g.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,256,256);COV=c;
  const d=g.getImageData(0,0,256,256).data;let r=0,gg=0,b=0,n=0;for(let i=0;i<d.length;i+=64){r+=d[i];gg+=d[i+1];b+=d[i+2];n++}
  r/=n;gg/=n;b/=n;const k=255/(Math.max(r,gg,b)||1);
  TH.cover={n:'Dari cover',ac:hx(r*k*.95+12,gg*k*.95+12,b*k*.95+12),b1:hx(r*k*.28,gg*k*.28,b*k*.28),b2:hx(r*k*.05,gg*k*.05,b*k*.05),tx:hx(r*k*.08+235,gg*k*.08+235,b*k*.08+235)};
  let cb=$('#cvb');const th=$('#thm');
  if(!cb){cb=document.createElement('button');cb.id='cvb';cb.type='button';cb.className='sw';cb.title='Dari cover';cb.setAttribute('aria-label','Dari cover');th.appendChild(cb);
   cb.onclick=()=>{S.theme='cover';[...th.children].forEach(x=>x.setAttribute('aria-pressed',x===cb))}}
  cb.style.background=`linear-gradient(135deg,${TH.cover.ac},${TH.cover.b1})`;cb.onclick()};
 im.src=URL.createObjectURL(f)};

const fmt=t=>`[${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}]`;
function snap(){S.hist.push({v:$('#lyr').value,lt:S.lt.slice()});if(S.hist.length>30)S.hist.shift()}
$('#und').onclick=()=>{const h=S.hist.pop();if(!h)return;$('#lyr').value=h.v;S.lt=h.lt;parse()};
$('#lyr').addEventListener('focus',snap);
function buildEd(){
 const ed=$('#ed');ed.textContent='';
 S.lines.forEach((l,i)=>{
  const r=document.createElement('div');r.className='er';
  const n=document.createElement('b');n.textContent=i+1;
  if(l.cf!=null){n.className=l.cf<.4?'lo':l.cf<.7?'mid':'';n.title='Kecocokan dengan suara: '+Math.round(l.cf*100)+'%'}
  const s=document.createElement('span');s.textContent=l.text;s.style.cursor='pointer';s.title='Lompat ke baris ini';s.onclick=()=>{seek(S.lines[i].t);if(typeof wvSel==='function')wvSel(i)};
  const ti=document.createElement('input');ti.type='number';ti.step='0.01';ti.min='0';ti.value=l.t.toFixed(2);ti.setAttribute('aria-label','Waktu baris '+(i+1));
  ti.onchange=()=>{snap();const a=S.lines[i-1],b=S.lines[i+1];const v=clamp(+ti.value||0,a?a.t+.1:0,b?b.t-.1:S.dur-.1);
   S.lines[i].t=v;ti.value=v.toFixed(2);$('#lyr').value=S.lines.map(x=>fmt(x.t)+' '+x.text).join('\n');S.noEd=true;parse();S.noEd=false};
  const se=document.createElement('select');se.setAttribute('aria-label','Template baris '+(i+1));
  se.innerHTML='<option value="">Ikut pilihan</option>'+Object.keys(TP).filter(k=>k!=='auto').map(k=>`<option value="${k}">${TP[k]}</option>`).join('');
  se.value=S.lt[i]||'';se.onchange=()=>{snap();S.lt[i]=se.value;S.lines[i].tp=se.value};
  r.append(n,s,ti,se);ed.appendChild(r)})}

$('#bgf').onchange=e=>{
 const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);
 if(f.type.startsWith('video')){const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.src=u;v.onloadeddata=()=>{S.bgm=v;if(S.playing)v.play().catch(()=>{})}}
 else{const im=new Image();im.onload=()=>{S.bgm=im};im.src=u}};
$('#bgx').onclick=()=>{if(S.bgm&&S.bgm.pause)S.bgm.pause();S.bgm=null};
$('#dim').oninput=e=>S.dim=+e.target.value;
$('#blr').oninput=e=>S.blur=+e.target.value;
$('#bt').onchange=e=>S.beat=e.target.checked;
$('#bti').oninput=e=>S.bti=+e.target.value;

const cfg=()=>Object.assign({wsync:S.wsync,vend:S.vend,theme:S.theme,tpl:S.tpl,ratio:S.ratio,res:S.res,player:S.player,grain:S.grain,beat:S.beat,bti:S.bti,dim:S.dim,blur:S.blur,wmp:S.wmp,wms:S.wms,pos:S.pos},deckCfg(),vizCfg());
const okT=x=>x!=='auto'&&Object.keys(TP).includes(x);
function press(host,key,obj){const ks=Object.keys(obj);[...$(host).children].forEach((b,i)=>b.setAttribute('aria-pressed',ks[i]===key))}
function applyCfg(c){
 Object.keys(cfg()).forEach(k=>{if(c&&k in c)S[k]=c[k]});S.pos=cleanPos(S.pos);
 if(!TH[S.theme]||Object.keys(TH).indexOf(S.theme)<0)S.theme='crimson';
 if(!Object.keys(TP).includes(S.tpl))S.tpl='auto';
 if(!['9:16','1:1','4:5','16:9'].includes(S.ratio))S.ratio='9:16';
 S.res=[720,1080,2160].includes(+S.res)?+S.res:720;
 press('#tpl',S.tpl,TP);press('#thm',S.theme,TH);
 $('#ratio').value=S.ratio;$('#res').value=S.res;$('#plr').checked=!!S.player;$('#grn').checked=!!S.grain;$('#bt').checked=!!S.beat;$('#pwd').checked=!!S.wsync;$('#pve').checked=!!S.vend;
 $('#bti').value=S.bti;$('#dim').value=S.dim;$('#blr').value=S.blur;$('#wmp').value=S.wmp;$('#wms').value=S.wms;deckSync();vizSync();setSize();syncSliders()}
const PK='lyric-v31-presets';
const pget=()=>{try{return JSON.parse(localStorage.getItem(PK))||{}}catch(e){return{}}};
function plist(){const p=pget(),sel=$('#pl');sel.textContent='';Object.keys(p).forEach(n=>{const o=document.createElement('option');o.textContent=n;o.value=n;sel.appendChild(o)})}
$('#ps').onclick=()=>{const n=$('#pn').value.trim();if(!n)return;const p=pget();p[n]=cfg();
 try{localStorage.setItem(PK,JSON.stringify(p))}catch(e){$('#pst').textContent='Penyimpanan preset tidak tersedia di tampilan ini. Gunakan simpan proyek.';return}
 plist();$('#pl').value=n;$('#pst').textContent='Preset disimpan.'};
$('#pm').onclick=()=>{const c=pget()[$('#pl').value];if(c)applyCfg(c)};
plist();
$('#pj').onclick=async()=>{
 if(!DL&&window.claude){$('#pst').textContent='Penyimpanan file tidak tersedia di tampilan ini.';return}
 const d=JSON.stringify({v:'3.9',cfg:cfg(),title:$('#title').value,artist:$('#artist').value,lyr:$('#lyr').value,lt:S.lt,sub:S.sub,emph:EMPH,wd:S.wd});
 try{await saveFile('proyek-lyric.json',d)}catch(e){}};
$('#pf').onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{const j=JSON.parse(await f.text());snap();applyCfg(j.cfg||{});
  $('#title').value=String(j.title||'');$('#artist').value=String(j.artist||'');$('#lyr').value=String(j.lyr||'');
  S.lt=Array.isArray(j.lt)?j.lt.map(x=>okT(x)?x:''):[];S.sub=Array.isArray(j.sub)?j.sub.map(String):[];
  S.wd=Array.isArray(j.wd)?j.wd.filter(w=>w&&typeof w.text==='string'&&isFinite(w.t0)&&isFinite(w.e)).map(w=>({text:w.text,t0:+w.t0,e:+w.e,cf:isFinite(w.cf)?+w.cf:null,w:Array.isArray(w.w)&&w.w.every(isFinite)?w.w.map(Number):null})):[];
  Object.keys(EMPH).forEach(k=>delete EMPH[k]);Object.entries(j.emph||{}).forEach(([k,v])=>{EMPH[k]=String(v)});
  parse();$('#pst').textContent='Proyek dibuka. Pilih ulang audio dan gambar jika perlu.'}
 catch(err){$('#pst').textContent='File proyek tidak valid.'}};

async function aiRun(prompt,done){
 const s=$('#ais');if(!SM||!S.lines.length)return;s.textContent='Claude sedang bekerja…';
 try{const r=await SM.json(prompt);if(!Array.isArray(r))throw new Error('Format jawaban tidak sesuai.');done(r);s.textContent='Selesai. Periksa hasilnya di editor baris dan pratinjau.'}
 catch(e){s.textContent=(e&&e.code==='not_granted')?'Izin ditolak, fitur AI tidak dipakai.':'Gagal: '+((e&&e.message)||'coba lagi.')}}
const lns=()=>S.lines.map((l,i)=>i+': '+l.text).join('\n');
$('#aiw').onclick=()=>aiRun(`Untuk tiap baris lirik, pilih satu kata untuk ditonjolkan (huruf kecil, tanpa tanda baca, harus ada di baris itu) dan satu template yang sesuai suasananya dari: clash, word, car, wall, karaoke, glitch, type, hand, cine, quote, zoom, wipe, push, cam. Balas hanya JSON array berurutan [{"w":"...","t":"..."}] sebanyak ${S.lines.length} elemen.\nLirik:\n${lns()}`,r=>{
 snap();r.slice(0,S.lines.length).forEach((o,i)=>{if(o&&o.w)EMPH[S.lines[i].text]=String(o.w).toLowerCase();if(o&&okT(o.t)){S.lt[i]=o.t;S.lines[i].tp=o.t}});S.cache.clear();buildEd()});
$('#ait').onclick=()=>aiRun(`Terjemahkan setiap baris lirik berikut ke bahasa ${$('#ail').value}. Balas hanya JSON array berisi ${S.lines.length} string, urut sesuai baris.\nLirik:\n${lns()}`,r=>{
 S.sub=r.map(String);S.lines.forEach((l,i)=>l.sub=S.sub[i]||'')});

/* Posisi elemen: slider dan tarik dengan mouse atau jari */
function cleanPos(p){const o={};['text','sub','player','wm'].forEach(k=>{const a=p&&p[k];o[k]=Array.isArray(a)&&a.length>1?[clamp(+a[0]||0,-.6,.6),clamp(+a[1]||0,-.6,.6)]:[0,0]});return o}
const selK=()=>$('#pel').value;
function syncSliders(){const v=S.pos[selK()];$('#px').value=Math.round(v[0]*100);$('#py').value=Math.round(v[1]*100);updStrip()}
$('#pel').onchange=syncSliders;
$('#px').oninput=()=>{S.pos[selK()][0]=$('#px').value/100};
$('#py').oninput=()=>{S.pos[selK()][1]=$('#py').value/100};
$('#pc').onclick=()=>{S.pos[selK()]=[0,0];syncSliders()};
$('#pr').onclick=()=>{S.pos=cleanPos(null);syncSliders()};
$('#mv').onchange=e=>setMv(e.target.checked);
const cpos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
function hitTest(p,pad=0){const R=rects();for(const k of ['wm','player','sub','text']){const r=R[k];if(r&&p.x>=r.x-pad&&p.x<=r.x+r.w+pad&&p.y>=r.y-pad&&p.y<=r.y+r.h+pad)return k}return null}
cv.addEventListener('pointerdown',e=>{
 if(S.exporting)return;
 const p=cpos(e),k=hitTest(p,e.pointerType==='mouse'?0:U*.06);if(!k)return;
 e.preventDefault();$('#pel').value=k;syncSliders();
 S.dg={k,sx:p.x,sy:p.y,ox:S.pos[k][0],oy:S.pos[k][1]};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{
 const p=cpos(e);
 if(S.dg){const d=S.dg;let nx=d.ox+(p.x-d.sx)/W;const ny=d.oy+(p.y-d.sy)/H;if(Math.abs(nx)<.012)nx=0;if(nx===0&&d.lastX!==0&&navigator.vibrate)navigator.vibrate(8);d.lastX=nx;
  S.pos[d.k]=[clamp(nx,-.6,.6),clamp(ny,-.6,.6)];syncSliders();return}
 if(e.pointerType==='mouse')cv.style.cursor=hitTest(p)?'grab':'default'});
const endDrag=()=>{S.dg=null;cv.style.cursor=''};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);

/* Mode posisi: kotak panduan dan tombol geser halus di bawah pratinjau */
function setMv(on){S.mv=on;$('#mv').checked=on;$('#mvt').setAttribute('aria-pressed',on);$('#mvbar').hidden=!on;document.querySelector('.stage-col').classList.toggle('mvon',on)}
$('#mvt').onclick=()=>setMv(!S.mv);
function updStrip(){document.querySelectorAll('#mvsel button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===selK()))}
document.querySelectorAll('#mvsel button').forEach(b=>{b.onclick=()=>{$('#pel').value=b.dataset.k;syncSliders()}});
function nudge(dx,dy){const k=selK(),v=S.pos[k];S.pos[k]=[clamp(v[0]+dx,-.6,.6),clamp(v[1]+dy,-.6,.6)];syncSliders()}
document.querySelectorAll('#mvpad button[data-d]').forEach(b=>{
 const [dx,dy]=b.dataset.d.split(',').map(Number);let tm,iv;
 const stop=()=>{clearTimeout(tm);clearInterval(iv)};
 b.addEventListener('pointerdown',e=>{e.preventDefault();nudge(dx*.005,dy*.005);tm=setTimeout(()=>{iv=setInterval(()=>nudge(dx*.005,dy*.005),50)},350)});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop))});
$('#mvc').onclick=()=>{S.pos[selK()][0]=0;syncSliders()};
$('#mvr').onclick=()=>{S.pos[selK()]=[0,0];syncSliders()};
updStrip();

/* Auto lirik: Whisper di browser (transformers.js, berjalan di Web Worker) lalu teks dicocokkan ke waktu */
const TJS='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2';
const arh=m=>{$('#arh').textContent=m};
async function pcm(file,rate,voice){
 const AC=window.AudioContext||window.webkitAudioContext;let ac;
 try{ac=new AC({sampleRate:rate})}catch(e){ac=new AC()}
 try{
  const b=await ac.decodeAudioData(await file.arrayBuffer());let u=b;
  if(b.sampleRate!==rate||voice){const oc=new OfflineAudioContext(1,Math.max(1,Math.ceil(b.duration*rate)),rate),s=oc.createBufferSource();s.buffer=b;let nd=s;
   if(voice){const h=oc.createBiquadFilter(),l=oc.createBiquadFilter();h.type='highpass';h.frequency.value=150;l.type='lowpass';l.frequency.value=4500;s.connect(h);h.connect(l);nd=l}
   nd.connect(oc.destination);s.start();u=await oc.startRendering()}
  const n=u.length,o=new Float32Array(n),ch=u.numberOfChannels;
  for(let c=0;c<ch;c++){const d=u.getChannelData(c);for(let i=0;i<n;i++)o[i]+=d[i]/ch}
  return o}finally{if(ac.close)ac.close()}}

//#pure-start
const CJK=/[\u3040-\u30ff\u3400-\u9fff]/;
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,'');
const jn=ws=>ws.join(CJK.test(ws.join(''))?'':' ');
/* Hasil Whisper (per kata atau per kalimat) menjadi daftar kata bertanda waktu */
function toWords(ch,dur){
 const Wd=[];let nan=0,tot=0;
 ch.forEach(c=>{
  const s=String(c&&c.text||'').replace(/[\u266a\u266b]/g,' ').replace(/\s+/g,' ').trim();
  if(!s||/^[\[(].*[\])]$/.test(s))return;
  const ts=(c&&c.timestamp)||[],pe=Wd.length?Wd[Wd.length-1].e:0,tk=s.split(' ');tot++;
  let a=+ts[0],b=+ts[1];
  if(ts[0]==null||!isFinite(a)){a=pe;nan++}
  if(ts[1]==null||!isFinite(b)||b<a)b=a+Math.max(.3,tk.length*.4);
  a=Math.min(a,dur);b=Math.min(Math.max(b,a),dur);
  const tl=tk.reduce((x,w)=>x+w.length+1,0);let cu=0;
  tk.forEach(w=>{Wd.push({w,s:a+(b-a)*cu/tl,e:a+(b-a)*(cu+w.length)/tl});cu+=w.length+1})});
 for(let i=1;i<Wd.length;i++)if(Wd[i].s<Wd[i-1].s){const d=Wd[i].e-Wd[i].s;Wd[i].s=Wd[i-1].s;Wd[i].e=Math.max(Wd[i].e,Wd[i].s+d)}
 return{Wd,bad:tot?nan/tot:1}}
/* Kata menjadi baris lirik: jeda, tanda baca, dan panjang baris */
function groupLines(Wd){
 const out=[];let cur=null;
 const flush=()=>{if(cur&&cur.ws.length)out.push({t:cur.t,s:jn(cur.ws),st:cur.st,e:cur.e});cur=null};
 Wd.forEach((w,i)=>{
  if(!cur)cur={t:w.s,ws:[],st:[],e:0};cur.ws.push(w.w);cur.st.push(w.s);cur.e=w.e;
  const nx=Wd[i+1],len=jn(cur.ws).length,gap=nx?nx.s-w.e:99,pu=/[.!?;,\u2026\u3002\uff01\uff1f\u3001]$/.test(w.w),cj=CJK.test(w.w);
  if(!nx||gap>.7||(pu&&len>=16)||len>=(cj?18:40)||cur.ws.length>=9)flush()});
 return out}
/* Buang pengulangan halusinasi Whisper dan teks kredit */
function clean(rows){
 const bad=/terima kasih telah menonton|thanks? for watching|subtitles? by|amara\.org|subscribe|\u00a9/i,o=[];let run=0,pk='';
 rows.forEach(r=>{const k=norm(r.s);if(!k||bad.test(r.s))return;if(k===pk){run++;if(run>=2)return}else{run=0;pk=k}o.push(r)});
 return o}
/* Isi waktu kata yang tidak terdengar dengan interpolasi, lalu paksa naik dan di dalam baris */
function fillW(a,wl,ve){
 const n=a.length;
 for(let j=1;j<n;j++){if(a[j]!=null)continue;let q=j+1;while(q<n&&a[q]==null)q++;
  const tq=q<n?a[q]:ve;let s=0,t=0;for(let r=j-1;r<q;r++){if(r<j)s+=wl[r];t+=wl[r]}
  a[j]=a[j-1]+(tq-a[j-1])*s/t}
 for(let j=1;j<n;j++)a[j]=Math.min(Math.max(a[j],a[j-1]+.04),Math.max(a[0],ve-.05));
 return a}
/* Penyelarasan karakter (Needleman-Wunsch): lirik Anda dicocokkan ke teks hasil dengar Whisper.
   Hasil per baris: waktu mulai, waktu tiap kata, waktu vokal selesai, dan kecocokan (0 sampai 1) */
function alignLyrics(L,Wd,dur){
 const A=[],B=[],nw=[],wc=[];
 L.forEach((l,i)=>{const ws=String(l).split(/\s+/).filter(Boolean);nw[i]=ws.length;wc[i]=[];
  ws.forEach((w,j)=>{const cs=Array.from(norm(w));wc[i][j]=Math.max(1,cs.length);cs.forEach(c=>A.push([c,i,j]))})});
 Wd.forEach(w=>{const cs=Array.from(norm(w.w)),k=cs.length;cs.forEach((c,j)=>B.push([c,w.s+(w.e-w.s)*(j+.5)/k,w.e]))});
 const n=A.length,m=B.length;
 if(n<3||m<3||n*m>6e7)return null;
 const M=2,X=-1,GA=-1,GB=-.4,w1=m+1,tb=new Uint8Array((n+1)*w1);
 let pv=new Float32Array(w1),cr=new Float32Array(w1);
 for(let j=0;j<=m;j++)tb[j]=2;
 for(let i=1;i<=n;i++){
  cr[0]=pv[0]+GA;tb[i*w1]=1;const a=A[i-1][0];
  for(let j=1;j<=m;j++){
   const d=pv[j-1]+(a===B[j-1][0]?M:X),u=pv[j]+GA,l=cr[j-1]+GB,x=i*w1+j;
   if(d>=u&&d>=l){cr[j]=d;tb[x]=0}else if(u>=l){cr[j]=u;tb[x]=1}else{cr[j]=l;tb[x]=2}}
  const t=pv;pv=cr;cr=t}
 let js=0;for(let j=1;j<=m;j++)if(pv[j]>pv[js])js=j;
 const mt=new Int32Array(n).fill(-1);let i=n,j=js;
 while(i>0){const d=j>0?tb[i*w1+j]:1;
  if(d===0){if(A[i-1][0]===B[j-1][0])mt[i-1]=j-1;i--;j--}else if(d===1)i--;else j--}
 const ex=k=>mt[k]>=0&&A[k][0]===B[mt[k]][0];
 const nl=L.length,st=new Array(nl).fill(-1),len=new Array(nl).fill(0),hl=new Array(nl).fill(0);
 A.forEach((a,k)=>{if(st[a[1]]<0)st[a[1]]=k;len[a[1]]++});
 let hit=0;for(let k=0;k<n;k++)if(ex(k)){hit++;hl[A[k][1]]++}
 const cd=clamp((B[m-1][1]-B[0][1])/m,.03,.2);
 const solid=k=>mt[k]>=0&&((k>0&&A[k-1][1]===A[k][1]&&mt[k-1]===mt[k]-1)||(k+1<n&&A[k+1][1]===A[k][1]&&mt[k+1]===mt[k]+1));
 const ts=new Array(nl).fill(null),okl=new Array(nl).fill(false);
 for(let l=0;l<nl;l++){
  if(!len[l])continue;let f=-1,g=-1;
  for(let k=st[l];k<st[l]+len[l];k++){if(mt[k]<0)continue;if(g<0)g=k;if(f<0&&solid(k))f=k}
  if(f<0)f=g;if(f<0||hl[l]<Math.max(2,len[l]*.3))continue;
  okl[l]=true;ts[l]=Math.max(0,B[mt[f]][1]-Math.min((f-st[l])*cd,1.5))}
 const wt=l=>Math.max(1,len[l]),known=[];ts.forEach((v,l)=>{if(v!=null)known.push(l)});
 if(!known.length)return null;
 for(let l=0;l<nl;l++){if(ts[l]!=null)continue;
  let a=-1,b=-1;for(let q=l-1;q>=0;q--)if(ts[q]!=null){a=q;break}
  for(let q=l+1;q<nl;q++)if(ts[q]!=null){b=q;break}
  if(a>=0&&b>=0){let s=0,t=0;for(let q=a;q<b;q++){if(q<l)s+=wt(q);t+=wt(q)}ts[l]=ts[a]+(ts[b]-ts[a])*s/t}
  else if(a>=0){let s=0;for(let q=a;q<l;q++)s+=wt(q);ts[l]=ts[a]+s*cd}
  else{let s=0;for(let q=l;q<b;q++)s+=wt(q);ts[l]=Math.max(0,ts[b]-s*cd)}}
 for(let l=1;l<nl;l++)ts[l]=Math.max(ts[l],ts[l-1]+.25);
 for(let l=0;l<nl;l++)ts[l]=Math.min(ts[l],Math.max(0,dur-.1));
 const det=[];
 for(let l=0;l<nl;l++){
  const nx=l+1<nl?ts[l+1]:dur;let ve=-1,w=null;
  if(okl[l])for(let k=st[l];k<st[l]+len[l];k++)if(ex(k))ve=Math.max(ve,B[mt[k]][2]);
  if(ve<0)ve=ts[l]+Math.max(1,(len[l]||8)*cd*1.3);
  ve=Math.min(nx,Math.max(ts[l]+.4,ve));
  if(okl[l]&&nw[l]>0){
   const a=new Array(nw[l]).fill(null);
   for(let k=st[l];k<st[l]+len[l];k++){const q=A[k][2];if(a[q]==null&&ex(k))a[q]=Math.max(ts[l],B[mt[k]][1]-cd*.5)}
   a[0]=ts[l];w=fillW(a,wc[l],ve)}
  det.push({t:ts[l],w,e:ve,cf:len[l]?hl[l]/len[l]:0})}
 return{ts,cov:hit/n,det}}
//#pure-end

/* Web Worker: model berjalan di luar thread utama supaya halaman tidak macet */
const WK=`import {pipeline,env} from '${TJS}';
env.allowLocalModels=false;
let asr=null,mk='';
self.onmessage=async e=>{const m=e.data;
 try{
  if(!asr||mk!==m.model){asr=null;asr=await pipeline('automatic-speech-recognition',m.model,{progress_callback:d=>self.postMessage({k:'dl',d:{status:d.status,file:d.file,loaded:d.loaded,total:d.total}})});mk=m.model}
  self.postMessage({k:'run'});
  const o={chunk_length_s:30,stride_length_s:5,task:'transcribe',return_timestamps:m.word?'word':true,chunk_callback:()=>self.postMessage({k:'chunk'})};
  if(m.lang)o.language=m.lang;
  const r=await asr(m.audio,o);
  self.postMessage({k:'done',chunks:r.chunks||[]});
 }catch(err){self.postMessage({k:'err',msg:String((err&&err.message)||err)})}};`;
let AW=null,MP=null,MPM='',CUR=null;
const MOB=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
/* Hentikan worker (membatalkan hitungan dan melepas memori model) */
function killAsr(why){
 if(AW){try{AW.terminate()}catch(e){}AW=null}
 if(CUR){const r=CUR;CUR=null;const x=new Error(why||'Dibatalkan.');x.abort=true;r(x)}}
function asrRun(a,model,lang,word,on){
 return new Promise((res,rej)=>{
  let w;
  try{if(!AW)AW=new Worker(URL.createObjectURL(new Blob([WK],{type:'text/javascript'})),{type:'module'});w=AW}
  catch(e){const x=new Error('worker');x.wk=true;rej(x);return}
  let got=false;CUR=rej;
  const off=()=>{w.onmessage=null;w.onerror=null;CUR=null};
  w.onerror=e=>{off();try{w.terminate()}catch(x){}AW=null;const x=new Error('worker');x.wk=true;x.started=got;rej(x)};
  w.onmessage=e=>{const m=e.data;got=true;
   if(m.k==='dl')on.dl(m.d);else if(m.k==='run')on.run();else if(m.k==='chunk')on.chunk();
   else if(m.k==='done'){off();res(m.chunks)}else if(m.k==='err'){off();rej(new Error(m.msg))}};
  const c=a.slice();w.postMessage({audio:c,model,lang,word},[c.buffer])})}
/* Cadangan bila Worker tidak bisa dibuat: jalankan di thread utama */
async function asrMain(a,model,lang,word,on){
 const {pipeline,env}=await import(TJS);env.allowLocalModels=false;
 if(!MP||MPM!==model){MP=null;MP=await pipeline('automatic-speech-recognition',model,{progress_callback:on.dl});MPM=model}
 on.run();
 const o={chunk_length_s:30,stride_length_s:5,task:'transcribe',return_timestamps:word?'word':true,chunk_callback:()=>on.chunk()};
 if(lang)o.language=lang;
 const r=await MP(a,o);return r.chunks||[]}
const errMsg=e=>{const m=String((e&&e.message)||e||'');
 if(e&&e.abort)return m;
 return /dynamically|fetch|import|network|load|Failed|worker|CORS/i.test(m)?'Model tidak bisa dimuat. Pastikan internet aktif dan buka lewat Chrome atau Edge, sebaiknya dari server lokal (npx serve), bukan klik dua kali file. Di dalam Claude unduhan model diblokir.':'Gagal: '+(m||'coba lagi.')};
/* Dengarkan audio: hasilnya daftar kata dengan waktu */
async function hear(){
 if(!S.file)throw new Error('Pilih file audio terlebih dahulu.');
 const p=$('#arp'),model=$('#arm').value,lang=$('#arl').value;let word=$('#arw').checked;
 /* Model small butuh RAM besar: di HP biasa langsung menyebabkan crash, jadi diblokir */
 if(MOB&&/small/.test(model)&&(navigator.deviceMemory||0)<8){const z=new Error('Model small terlalu berat untuk HP ini (butuh RAM besar) sehingga halaman akan crash, jadi tidak dijalankan. Di HP pakai base atau tiny. Untuk hasil paling lengkap: buat lirik dengan small di komputer, tekan Simpan proyek sebagai file, lalu buka file itu di HP (audio dipilih ulang).');z.abort=true;z.block=true;throw z}
 p.hidden=false;p.removeAttribute('value');
 let run=false,cc=0,est=1,t0=Date.now(),cap=300,dl=null,dt0=0,gotDl=false;const fl={},x=$('#arx'),ts=Date.now();
 x.hidden=false;x.onclick=()=>killAsr('Dibatalkan.');
 const tick=setInterval(()=>{if(!run&&!gotDl&&(Date.now()-ts)/1000>10)arh('Menunggu server model (huggingface.co)… sudah '+Math.round((Date.now()-ts)/1000)+' dtk tanpa data. Koneksi ke server itu sedang lambat atau diblokir. Tekan Batalkan, lalu coba lagi nanti, ganti jaringan, atau pilih model Cepat (tiny, sekitar 40 MB).');if(run){const s=(Date.now()-t0)/1000;arh('Mendengarkan lagu… bagian '+Math.min(cc,est)+' dari '+est+' ('+mmss(s)+' dari maks '+mmss(cap)+'). Jangan tutup tab. Tekan Batalkan bila terlalu lama.')}},1000);
 const on={
  dl:d=>{if(d.status==='progress'&&d.total){gotDl=true;fl[d.file]=[d.loaded,d.total];let l=0,t=0;for(const k in fl){l+=fl[k][0];t+=fl[k][1]}p.max=1;p.value=l/t;
   const now=Date.now();if(!dt0)dt0=now;const el=(now-dt0)/1000,sp=el>2?l/el:0,eta=sp>0?(t-l)/sp:0,mb=v=>(v/1048576).toFixed(v<1048576*10?1:0);
   arh('Mengunduh model… '+Math.round(l/t*100)+'% ('+mb(l)+' dari '+mb(t)+' MB'+(sp?', '+(sp/1048576).toFixed(2)+' MB/dtk, sisa sekitar '+(eta>90?Math.ceil(eta/60)+' menit':Math.ceil(eta)+' dtk'):'')+'). Cukup sekali bila browser menyimpannya.'+(el>20&&sp<150000?' Lambat sekali: koneksi ke huggingface.co sedang pelan. Tekan Batalkan lalu pilih Cepat (tiny, sekitar 40 MB) atau Lebih akurat (base), atau coba lagi nanti.':''))}},
  run:()=>{run=true;t0=Date.now();p.max=1;p.value=0;arh('Mendengarkan lagu…');clearTimeout(dl);dl=setTimeout(()=>killAsr('Terlalu lama (lebih dari '+mmss(cap)+'), proses dihentikan agar halaman tidak crash. Di HP pakai model tiny dan matikan Waktu per kata, atau pakai komputer.'),cap*1000)},
  chunk:()=>{cc++;p.max=1;p.value=Math.min(.98,cc/est)}};
 try{
  arh('Membaca audio…');
  const a=await pcm(S.file,16000,$('#arf').checked),dur=a.length/16000;est=Math.max(1,Math.ceil(dur/20));
  cap=Math.round((45+dur*3)*(/small/.test(model)?4:/base/.test(model)?2:1)*(word?1.5:1));
  if(MOB)cap=Math.min(cap,240);
  /* Cadangan di thread utama hanya bila worker gagal dari awal dan bukan di HP; jika worker mati di tengah jalan, jangan menjalankan ulang di thread utama */
  const go=async w=>{try{return await asrRun(a,model,lang,w,on)}catch(e){
   if(e&&e.wk&&!e.started&&!MOB)return await asrMain(a,model,lang,w,on);
   if(e&&e.wk){const z=new Error(e.started?'Proses pendengaran berhenti di tengah jalan (kemungkinan memori habis). Coba model tiny dan matikan Waktu per kata.':'Worker tidak bisa dibuat di browser ini. Pakai Chrome versi terbaru atau komputer untuk Auto lirik.');z.abort=true;throw z}
   throw e}};
  let ch,r;
  try{ch=await go(word);r=toWords(ch,dur);if(word&&r.bad>.5)throw new Error('timestamp kosong')}
  catch(e){if(word&&/attention|alignment|timestamp|word/i.test(String((e&&e.message)||e))){word=false;arh('Timestamp per kata tidak tersedia, memakai timestamp kalimat.');ch=await go(false);r=toWords(ch,dur)}else throw e}
  return{Wd:r.Wd,dur,word}
 }finally{clearInterval(tick);clearTimeout(dl);x.hidden=true;p.hidden=true;if(MOB)killAsr()}}
const lyrLines=()=>$('#lyr').value.split('\n').map(s=>s.trim().replace(/^\[\d+:\d+(?:\.\d+)?\]\s*/,'')).filter(Boolean);
async function autoLyrics(){
 const b=$('#art'),c=$('#ars');b.disabled=c.disabled=true;
 try{
  const {Wd,word}=await hear(),rows=clean(groupLines(Wd));
  if(!rows.length)throw new Error('Tidak ada vokal yang terdeteksi. Coba model yang lebih akurat atau pilih bahasa lagu.');
  const tg=rows.map(x=>+Math.max(0,x.t-.1).toFixed(2));
  snap();$('#lyr').value=rows.map((x,i)=>fmt(tg[i])+' '+x.s).join('\n');
  S.wd=rows.map((x,i)=>({text:x.s,t0:tg[i],w:x.st&&x.st.length===x.s.split(/\s+/).length?x.st.slice():null,e:x.e}));parse();
  arh('Selesai: '+rows.length+' baris dengan waktu dari '+(word?'timestamp kata':'timestamp kalimat')+'. Periksa teksnya (nyanyian sering salah dengar), lalu jalankan Auto sinkron untuk merapikan waktu.')
 }catch(e){arh(errMsg(e))}
 finally{b.disabled=c.disabled=false}}
/* Cadangan tanpa model: waktu dibagi per panjang teks lalu dirapatkan ke jeda vokal (kurang tepat) */
async function energySync(L){
 const a=await pcm(S.file,8000),hop=400,n=Math.floor(a.length/hop),env=new Float32Array(n);
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<hop;j++){const v=a[i*hop+j];s+=v*v}env[i]=Math.sqrt(s/hop)}
 const sm=env.map((_,i)=>{let s=0,c=0;for(let j=Math.max(0,i-3);j<=Math.min(n-1,i+3);j++){s+=env[j];c++}return s/c});
 const total=a.length/8000;let mx=0;sm.forEach(v=>{if(v>mx)mx=v});
 let first=0;while(first<n&&sm[first]<mx*.12)first++;
 const t0=Math.max(first*.05-.1,0),span=total-t0-Math.min(2,total*.04),w=L.map(l=>l.length+10),sum=w.reduce((x,y)=>x+y,0),ts=[];
 let c=t0;L.forEach((_,i)=>{ts.push(c);c+=span*w[i]/sum});
 for(let i=1;i<L.length;i++){const k=Math.round(ts[i]/.05);let best=k,bv=1e9;
  for(let j=Math.max(1,k-30);j<=Math.min(n-2,k+30);j++){const v=sm[j]+Math.abs(j-k)*mx*.004;if(v<bv){bv=v;best=j}}
  ts[i]=Math.max(ts[i-1]+.5,best*.05+.12)}
 return ts}
async function autoSync(){
 const L=lyrLines();
 if(!S.file||!L.length){arh('Pilih audio dan isi lirik terlebih dahulu.');return}
 const b=$('#ars'),c=$('#art');b.disabled=c.disabled=true;
 try{
  let ts=null,note='',wdl=[];
  try{
   const {Wd,dur}=await hear();arh('Mencocokkan lirik Anda dengan hasil dengar…');
   await new Promise(r=>setTimeout(r,30));
   const r=alignLyrics(L,Wd,dur);
   if(r&&r.cov>=.25){ts=r.ts;wdl=r.det.map((d,i)=>({text:L[i],t0:+d.t.toFixed(2),w:d.w,e:d.e,cf:d.cf}));
    note='Selesai: '+Math.round(r.cov*100)+'% huruf lirik cocok dengan suara. '+(r.cov<.5?'Kecocokan sedang, periksa tiap baris di editor. ':'')+'Baris yang tidak terdengar diperkirakan dari baris di sekitarnya.'}
   else note='Suara tidak cukup cocok dengan lirik (bahasa atau model kurang tepat), jadi waktu diperkirakan dari jeda vokal saja. Coba model lebih akurat dan pilih bahasa lagu.'
  }catch(e){if(e&&e.block)throw e;note=/Pilih file/.test(String(e&&e.message))?String(e.message):errMsg(e)+' Memakai perkiraan dari jeda vokal.'}
  if(!ts)ts=await energySync(L);
  snap();$('#lyr').value=L.map((x,i)=>fmt(ts[i])+' '+x).join('\n');S.wd=wdl;parse();arh(note)
 }catch(e){arh(e&&e.block?e.message:'Gagal menganalisis audio: '+((e&&e.message)||'coba lagi.'))}
 finally{b.disabled=c.disabled=false}}

$('#art').onclick=autoLyrics;$('#ars').onclick=autoSync;
if(location.protocol==='file:')$('#arh').textContent+=' Catatan: halaman ini dibuka langsung dari file. Model kemungkinan tidak tersimpan dan diunduh ulang tiap kali; buka lewat npx serve (atau server lokal lain) agar cukup sekali.';
if(MOB){$('#arm').value='Xenova/whisper-tiny';$('#arw').checked=false;
 $('#arh').textContent='Terdeteksi HP: dipakai model tiny dan waktu per kalimat supaya ringan. '+$('#arh').textContent;
 $('#arm').addEventListener('change',e=>{if(!/tiny/.test(e.target.value))arh('Peringatan: model base dan small berat di HP dan bisa membuat halaman crash. Disarankan tetap tiny.')});
 $('#arw').addEventListener('change',e=>{if(e.target.checked)arh('Peringatan: waktu per kata jauh lebih berat di HP. Matikan bila proses lambat atau crash.')})}

/* Impor lirik dari link: file .lrc/.srt/.vtt/.txt atau halaman web */
const CORS='https://api.allorigins.win/raw?url=';
const lkh=m=>{$('#lkh').textContent=m};
function fromLrc(txt){
 const out=[];
 txt.replace(/\r/g,'').split('\n').forEach(l=>{
  const m=l.trim().match(/^((?:\[\d+:\d+(?:\.\d+)?\])+)\s*(.*)$/);if(!m||!m[2].trim())return;
  (m[1].match(/\[\d+:\d+(?:\.\d+)?\]/g)||[]).forEach(tg=>{const q=tg.match(/\[(\d+):(\d+(?:\.\d+)?)\]/);out.push({t:+q[1]*60+ +q[2],s:m[2].trim()})})});
 out.sort((a,b)=>a.t-b.t);return out.map(o=>fmt(o.t)+' '+o.s).join('\n')}
function fromSub(txt){
 const out=[];
 txt.replace(/\r/g,'').split(/\n{2,}/).forEach(b=>{
  const ls=b.split('\n'),i=ls.findIndex(l=>l.includes('-->'));if(i<0)return;
  const m=ls[i].match(/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/);if(!m)return;
  const t=(+m[1]||0)*3600+ +m[2]*60+ +m[3]+ +('0.'+m[4]),s=ls.slice(i+1).join(' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  if(s)out.push(fmt(t)+' '+s)});
 return out.join('\n')}
function fromHtml(h){
 const d=new DOMParser().parseFromString(h,'text/html');
 d.querySelectorAll('script,style,noscript,nav,header,footer,svg,iframe').forEach(n=>n.remove());
 d.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));
 d.querySelectorAll('p,div,li,h1,h2,h3,pre').forEach(n=>n.append('\n'));
 return(d.body?d.body.textContent:'').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim()}
async function importLink(){
 let u;try{u=new URL($('#lku').value.trim());if(!/^https?:$/.test(u.protocol))throw 0}catch(e){lkh('Link tidak valid. Awali dengan https://');return}
 if(/(^|\.)(tiktok\.com|youtu\.be|youtube\.com|spotify\.com)$/i.test(u.hostname)){lkh('Link TikTok, YouTube, dan Spotify tidak menyertakan teks lirik yang bisa dibaca. Salin lirik dari aplikasinya, atau pakai link ke file .lrc, .srt, atau .vtt.');return}
 const b=$('#lkb');b.disabled=true;lkh('Mengambil…');
 try{
  let r;
  try{r=await fetch(u.href)}catch(e){if($('#lkp').checked)r=await fetch(CORS+encodeURIComponent(u.href));else throw e}
  if(!r.ok)throw new Error('Server membalas '+r.status);
  const txt=(await r.text()).slice(0,300000),isH=/<html|<body|<!doctype/i.test(txt),ext=(u.pathname.toLowerCase().match(/\.(lrc|srt|vtt|txt)$/)||[])[1];
  let out;
  if(!isH&&(ext==='lrc'||/^\s*\[\d+:\d+/m.test(txt)))out=fromLrc(txt)||txt.trim();
  else if(!isH&&(ext==='srt'||ext==='vtt'||/-->/.test(txt)))out=fromSub(txt)||txt.trim();
  else out=isH?fromHtml(txt):txt.trim();
  $('#lkr').value=out.slice(0,20000);
  lkh(out?'Teks diambil ('+out.split('\n').length+' baris). Periksa dan bersihkan sebelum dipakai.':'Halaman terbaca tetapi tidak ada teks. Salin manual saja.')
 }catch(e){lkh(e instanceof TypeError?'Tidak bisa mengakses link. Situs biasanya memblokir akses dari browser (CORS), dan di dalam Claude semua akses ke situs lain diblokir. Coba centang proxy, buka versi folder di komputer, atau salin teksnya manual.':'Gagal: '+((e&&e.message)||'coba lagi.'))}
 finally{b.disabled=false}}
$('#lkb').onclick=importLink;
$('#lkc').onclick=()=>{
 const o=$('#lkr').value.split('\n').map(s=>s.trim()).filter(s=>s&&!/^\[(?!\d+:\d)[^\]]*\]$/.test(s)&&!/^https?:\/\//i.test(s)&&s.length<=140);
 $('#lkr').value=o.join('\n');lkh('Dibersihkan: '+o.length+' baris. Hapus baris yang tidak perlu secara manual.')};
$('#lkk').onclick=()=>{const v=$('#lkr').value.trim();if(!v){lkh('Belum ada teks untuk dipakai.');return}snap();$('#lyr').value=v;parse();lkh('Dipakai sebagai lirik. Atur waktunya dengan Sinkron ketuk atau Auto sinkron bila belum ada tag waktu.')};
