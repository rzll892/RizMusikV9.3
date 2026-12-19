'use strict';
(()=>{
 const bs=[...document.querySelectorAll('.tabs button')],ps=[...document.querySelectorAll('.panel')];
 function show(id){bs.forEach(b=>{const on=b.dataset.p===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});ps.forEach(p=>{p.hidden=p.id!==id})}
 bs.forEach((b,i)=>{b.onclick=()=>{show(b.dataset.p);window.scrollTo(0,0)};
  b.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const n=bs[(i+d+bs.length)%bs.length];n.focus();n.click()})});
 show('p-lirik')})();

if(window.claude&&claude.use)claude.use('sample').then(s=>{SM=s;if(s)$('#aib').hidden=false}).catch(()=>{});
if(window.claude&&claude.use)claude.use('downloads').then(d=>{DL=d}).catch(()=>{});

setSize();parse();sync();
Promise.all(['600 40px "Playfair Display"','italic 600 40px "Playfair Display"','800 40px "Playfair Display"','600 40px "Cormorant Garamond"','500 20px "Instrument Sans"','600 40px "Caveat"'].map(f=>document.fonts.load(f))).then(()=>S.cache.clear()).catch(()=>{});
requestAnimationFrame(loop);

/* Slider: bagian terisi bergradasi (CSS memakai --p). Dicek berkala karena nilai juga berubah lewat kode, bukan hanya tarikan jari. */
(()=>{const rs=[...document.querySelectorAll('input[type=range]')],last=new Map();
 const paint=el=>{const mn=+el.min||0,mx=+el.max||100,v=(+el.value-mn)/((mx-mn)||1)*100,s=Math.max(0,Math.min(100,v)).toFixed(1)+'%';if(last.get(el)!==s){last.set(el,s);el.style.setProperty('--p',s)}};
 const all=()=>rs.forEach(paint);
 document.addEventListener('input',e=>{if(e.target&&e.target.type==='range')paint(e.target)});
 setInterval(all,200);all()})();

/* Tata letak studio (layar lebar 900px ke atas): kartu bisa dilipat dan Editor gelombang menjadi timeline di bawah pratinjau.
   Di HP kartu gelombang kembali ke tab Lirik (sebelum Editor baris), jadi tampilan HP tidak berubah. */
(()=>{
 const mq=matchMedia('(min-width:900px)'),app=document.querySelector('.app'),dock=document.getElementById('dock'),
  wave=document.getElementById('wvc').closest('.box'),ed=document.getElementById('ed').closest('.box');
 const SHUT=['Cocokkan musik dan lirik','Impor dari link','Posisi elemen','Zona aman media sosial','Watermark'];
 const hs=[...document.querySelectorAll('.panel .box')].map(b=>[b,b.querySelector(':scope>h2')]).filter(x=>x[1]);
 const sync=()=>app.classList.toggle('dock-open',mq.matches&&wave.parentNode===dock&&!wave.classList.contains('shut'));
 function place(){
  if(mq.matches)dock.appendChild(wave);else ed.parentNode.insertBefore(wave,ed);
  hs.forEach(([b,h])=>{if(mq.matches){h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded',String(!b.classList.contains('shut')))}
   else{h.removeAttribute('tabindex');h.removeAttribute('role');h.removeAttribute('aria-expanded')}});
  sync()}
 hs.forEach(([b,h])=>{
  const t=()=>{if(!mq.matches)return;b.classList.toggle('shut');h.setAttribute('aria-expanded',String(!b.classList.contains('shut')));sync()};
  h.addEventListener('click',t);
  h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}});
  if(SHUT.includes(h.textContent.trim()))b.classList.add('shut')});
 if(innerHeight<860)wave.classList.add('shut');
 mq.addEventListener('change',place);place()})();
