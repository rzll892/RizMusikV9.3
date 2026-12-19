'use strict';
/* Cocokkan musik dan lirik: lirik ditempel langsung sebagai teks (atau diambil dari LRCLIB), lalu waktunya dipaskan dengan musik.
   Audio tidak pernah diubah atau dire-encode, jadi kualitas suara tetap. */
const LR={list:[]};
const lrh=m=>{$('#lrh').textContent=m};
const lfh=m=>{$('#lfh').textContent=m};

//#pure-start
/* Dari pasangan waktu lama (lirik sumber) dan waktu baru (hasil dengar), cari geseran awal (b) dan, bila perlu, skala tempo (a): baru = a*lama + b */
function fitTimes(old,neu,ok,allowScale){
 const P=[];old.forEach((o,i)=>{if(ok[i]&&isFinite(neu[i]))P.push([o,neu[i]])});
 if(P.length<3)return null;
 const med=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
 const off=med(P.map(p=>p[1]-p[0])),eo=med(P.map(p=>Math.abs(p[1]-p[0]-off)));
 let r={a:1,b:off,err:eo,eo,n:P.length};
 if(allowScale&&P.length>=4){
  let Q=P,a=1,b=off;
  for(let k=0;k<3&&Q.length>=3;k++){
   const n=Q.length;let sx=0,sy=0,sxx=0,sxy=0;Q.forEach(([x,y])=>{sx+=x;sy+=y;sxx+=x*x;sxy+=x*y});
   const dn=n*sxx-sx*sx;if(Math.abs(dn)<1e-9)break;
   a=(n*sxy-sx*sy)/dn;b=(sy-a*sx)/n;
   const res=P.map(p=>Math.abs(p[1]-(a*p[0]+b))),cut=Math.max(med(res)*2.5,.3);
   Q=P.filter((p,i)=>res[i]<=cut)}
  const err=med(P.map(p=>Math.abs(p[1]-(a*p[0]+b))));
  if(Math.abs(a-1)<.1&&err<eo*.75&&eo>.15)r={a,b,err,eo,n:P.length}}
 return r}
//#pure-end

/* Ambil JSON: langsung, atau lewat proxy publik bila diizinkan di kotak Impor dari link */
async function getJson(u){
 let r;
 try{r=await fetch(u)}catch(e){if($('#lkp').checked)r=await fetch(CORS+encodeURIComponent(u));else throw e}
 if(!r.ok)throw new Error('Server membalas '+r.status);
 return r.json()}
async function lrSearch(){
 const t=$('#title').value.trim(),a=$('#artist').value.trim(),b=$('#lrb');
 if(!t){lrh('Isi Judul (dan Artis) di kotak Lagu dulu.');return}
 b.disabled=true;lrh('Mencari di LRCLIB…');$('#lrs').hidden=true;$('#lru').hidden=true;
 try{
  const q=x=>'https://lrclib.net/api/search?track_name='+encodeURIComponent(t)+(x?'&artist_name='+encodeURIComponent(x):'');
  let res=await getJson(q(a));
  if(!Array.isArray(res)||!res.length)res=await getJson(q(''));
  res=(Array.isArray(res)?res:[]).filter(r=>!r.instrumental&&(r.syncedLyrics||r.plainLyrics));
  if(!res.length){lrh('Tidak ada hasil. Cek ejaan Judul dan Artis, atau tempel liriknya langsung di kotak lirik.');return}
  const du=S.hasAudio&&isFinite(S.dur)?S.dur:null,gap=r=>du==null||!r.duration?99:Math.abs(r.duration-du);
  res.sort((x,y)=>(!!y.syncedLyrics-!!x.syncedLyrics)||(gap(x)-gap(y)));
  LR.list=res.slice(0,8);
  const sel=$('#lrs');sel.innerHTML='';
  LR.list.forEach((r,i)=>{const o=document.createElement('option');o.value=i;
   o.textContent=(r.artistName||'?')+' - '+(r.trackName||'?')+' ('+mmss(r.duration||0)+')'+(r.syncedLyrics?' · berwaktu':' · teks saja')+(du!=null&&r.duration?' · selisih '+Math.round(gap(r))+' dtk':'');sel.appendChild(o)});
  sel.hidden=false;$('#lru').hidden=false;
  lrh(LR.list.length+' hasil. Pilih yang durasinya paling dekat dengan musik Anda (selisih kecil), lalu tekan Masukkan hasil terpilih ke kotak lirik.')
 }catch(e){lrh(e instanceof TypeError?'LRCLIB tidak bisa diakses dari browser (offline atau diblokir). Coba centang proxy di kotak Impor dari link, atau tempel liriknya langsung di kotak lirik. Di dalam Claude akses ke situs lain diblokir.':'Gagal: '+((e&&e.message)||'coba lagi.'))}
 finally{b.disabled=false}}
/* Hasil LRCLIB masuk ke kotak teks dulu supaya bisa diperiksa dan diedit, baru dipakai */
function lrUse(){
 const r=LR.list[+$('#lrs').value];if(!r)return;
 const txt=r.syncedLyrics?fromLrc(r.syncedLyrics):String(r.plainLyrics||'').split('\n').map(s=>s.trim()).filter(Boolean).join('\n');
 if(!txt){lrh('Hasil itu kosong.');return}
 $('#lrt').value=txt;
 const du=S.hasAudio&&isFinite(S.dur)&&r.duration?Math.abs(r.duration-S.dur):0;
 lrh((r.syncedLyrics?'Lirik berwaktu masuk ke kotak.':'Hanya teks yang tersedia, jadi waktunya belum ada.')+(du>3?' Durasinya beda '+Math.round(du)+' dtk dari musik Anda, kemungkinan versi lain.':'')+' Periksa atau edit dulu, lalu tekan Pakai sebagai lirik. Pastikan Anda berhak memakai lirik ini.')}

//#pure-start
/* Teks tempelan menjadi lirik: format dikenali otomatis. Label bagian ([Chorus], [Verse 1]) dan metadata LRC ([ar:..], [ti:..]) dibuang */
function lrFromText(raw){
 const txt=String(raw||'').replace(/\r/g,'').trim().slice(0,300000);
 if(!txt)return null;
 const tag=/^\[\d+:\d+(?:\.\d+)?\]/,lab=/^\[(?!\d+:\d)[^\]]*\]$/;
 if(/-->/.test(txt)){const o=fromSub(txt);if(o)return{text:o,kind:'subtitle SRT atau VTT',n:o.split('\n').length,dropped:0,timed:true}}
 const all=txt.split('\n').map(s=>s.trim()).filter(Boolean),ls=all.filter(s=>!lab.test(s)),tg=ls.filter(s=>tag.test(s)).length;
 if(!ls.length)return null;
 let out=ls.join('\n'),kind=tg?'sebagian berwaktu':'teks biasa';
 /* Semua baris bertag: rapikan (mendukung beberapa tag per baris, urut waktu). Sebagian bertag: biarkan apa adanya, parse() memperkirakan sisanya */
 if(tg===ls.length){const o=fromLrc(out);if(o){out=o;kind='berwaktu, format LRC'}}
 return{text:out,kind,n:out.split('\n').length,dropped:all.length-ls.length,timed:tg>0}}
//#pure-end
function lrApply(){
 const r=lrFromText($('#lrt').value);
 if(!r){lrh('Kotak lirik masih kosong. Tempel atau ketik lirik dulu.');return}
 snap();$('#lyr').value=r.text;S.wd=[];parse();
 lrh('Dipakai '+S.lines.length+' baris ('+r.kind+')'+(r.dropped?', '+r.dropped+' baris label dibuang':'')+'. '+(r.timed?'Ada waktunya: tekan Cocokkan waktu dengan musik untuk memastikan pas.':'Belum ada waktunya: pakai Auto sinkron atau Sinkron ketuk di kotak Lirik, lalu Cocokkan bila perlu.'))}
async function fitMusic(){
 if(!S.file){lfh('Pilih file musik di kotak Lagu dulu.');return}
 const nt=($('#lyr').value.match(/^\s*\[\d+:\d+/gm)||[]).length;
 if(!S.lines.length||nt<Math.max(3,S.lines.length*.6)){lfh('Lirik belum punya waktu. Tempel lirik berwaktu (atau ambil dari LRCLIB), atau pakai Auto sinkron untuk lirik tanpa waktu.');return}
 const b=$('#fit'),c=$('#art'),d=$('#ars');b.disabled=c.disabled=d.disabled=true;lfh('Mendengarkan musik… progres tampil di kotak Auto lirik di atas.');
 try{
  const {Wd,dur}=await hear(),L=S.lines.map(l=>l.text),r=alignLyrics(L,Wd,dur);
  if(!r||r.cov<.25){lfh('Suara tidak cukup cocok dengan lirik ini (bahasa, model, atau lirik beda dengan lagunya). Waktu tidak diubah. Coba pilih bahasa lagu atau model yang lebih akurat.');return}
  const old=S.lines.map(l=>l.t),neu=r.det.map(x=>x.t),ok=r.det.map(x=>x.cf>=.5),f=fitTimes(old,neu,ok,$('#fsc').checked);
  if(!f){lfh('Terlalu sedikit baris yang cocok dengan suara (kurang dari 3), jadi waktu tidak bisa dipastikan. Waktu tidak diubah.');return}
  const ch=f.a!==1||Math.abs(f.b)>.08,a=ch?f.a:1,bb=ch?f.b:0,nw=old.map(t=>Math.max(0,a*t+bb));
  snap();$('#lyr').value=L.map((x,i)=>fmt(nw[i])+' '+x).join('\n');
  S.wd=[];r.det.forEach((x,i)=>{if(!ok[i])return;const t0=+nw[i].toFixed(2),dl=t0-x.t;S.wd.push({text:L[i],t0,w:x.w?x.w.map(v=>v+dl):null,e:x.e+dl,cf:x.cf})});
  parse();
  const sk=Math.abs(f.a-1)>.002;
  lfh((ch?'Dikoreksi: awal '+(f.b>=0?'+':'')+f.b.toFixed(2)+' dtk'+(sk?' dan tempo '+f.a.toFixed(3)+'×':'')+'. ':'Waktu sudah pas, tidak diubah. ')+'Selisih sisa sekitar '+f.err.toFixed(2)+' dtk pada '+f.n+' baris yang cocok (dari '+L.length+'). Waktu tiap kata juga disimpan untuk Karaoke. Periksa baris bernomor merah atau kuning di editor.')
 }catch(e){lfh(e&&e.block?e.message:errMsg(e))}
 finally{b.disabled=c.disabled=d.disabled=false}}
$('#lrb').onclick=lrSearch;$('#lru').onclick=lrUse;$('#lrp').onclick=lrApply;$('#lrx').onclick=()=>{$('#lrt').value='';lrh('Kotak dikosongkan. Lirik di kotak Lirik tidak berubah.')};$('#fit').onclick=fitMusic;
