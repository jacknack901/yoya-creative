(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* 手機選單 */
const mb=$('.mb'),nav=$('#nav');
if(mb){const set=o=>{nav.classList.toggle('on',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'關閉':'選單'};
  mb.onclick=()=>set(!nav.classList.contains('on'));
  nav.addEventListener('click',e=>e.target.closest('a')&&set(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('on')){set(false);mb.focus()}})}
/* 本機縮圖先出現，再換成較清楚的線上版本；線上版本失效時保留本機縮圖 */
const up=i=>{const n=new Image();n.referrerPolicy='no-referrer';n.onload=()=>{if(n.naturalWidth>200)i.src=n.src;else if(/maxres/.test(n.src))n.src=n.src.replace('maxres','hq')};n.src=i.dataset.hi};
if('IntersectionObserver'in window){const o=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){up(e.target);o.unobserve(e.target)}}),{rootMargin:'200px'});$$('img[data-hi]').forEach(i=>o.observe(i))}
/* 作品視窗 */
const dl=$('#dlg');let back;
if(dl){const open=(t,html)=>{back=document.activeElement;$('#dt').textContent=t;$('#db').innerHTML=html;dl.showModal()};
  document.addEventListener('click',e=>{const v=e.target.closest('[data-yt],[data-gd],[data-im]');if(!v)return;e.preventDefault();
    const t=v.dataset.t;
    if(v.dataset.yt)open(t,`<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0" title="影片" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`);
    else if(v.dataset.gd)open(t,`<iframe src="https://drive.google.com/file/d/${v.dataset.gd}/preview" title="影片" allow="autoplay" allowfullscreen></iframe>`);
    else{const i=v.querySelector('img');open(t,`<img src="${i.getAttribute('src')}" alt="">`);const b=$('#db img');b.dataset.hi=v.dataset.im;b.alt=t;up(b)}});
  const shut=()=>dl.close();$('#dx').onclick=shut;dl.addEventListener('click',e=>e.target===dl&&shut());
  dl.addEventListener('close',()=>{$('#db').innerHTML='';back&&back.focus()})}
/* 作品篩選 */
$$('.fi[data-for]').forEach(f=>{const list=$$('#'+f.dataset.for+' [data-c]'),more=$('#'+f.dataset.for+'-more'),step=12;let cur='',n=step;
  const draw=()=>{let k=0,all=0;list.forEach(x=>{const ok=!cur||x.dataset.c===cur;if(ok)all++;x.hidden=!(ok&&(!more||k++<n))});if(more){more.hidden=all<=n;more.textContent=`再看 ${Math.min(step,all-n)} 支`}};
  f.onclick=e=>{const b=e.target.closest('button');if(!b)return;cur=b.dataset.v;n=step;f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
  if(more)more.onclick=()=>{n+=step;draw()};draw()});
/* 短影音播放器 */
const S=window.SHORTS;
if(S){let g=0,i=0;const fr=$('#sf'),ct=$('#sc'),ln=$('#sl'),tb=$('#st');
  const src=x=>x[0]==='t'?`https://www.tiktok.com/player/v1/${x.slice(1).split('/')[1]}?autoplay=1`:`https://www.instagram.com/${x.split('|')[0].slice(1)}/embed/`;
  const url=x=>x[0]==='t'?'https://www.tiktok.com/'+x.slice(1).replace('/','/video/'):`https://www.instagram.com/${x.split('|')[0].slice(1)}/`;
  const draw=play=>{const c=S[g],x=c.v[i],n=x.split('|')[1];ct.textContent=`${n||c.n}，第 ${i+1} 支，共 ${c.v.length} 支`;ln.href=url(x);ln.textContent=x[0]==='t'?'到 TikTok 看這支':'到 Instagram 看這支';
    fr.innerHTML=play?`<iframe src="${src(x)}" title="${c.n} 短影音" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`:'<button class="pl" type="button"><span>播放</span></button>'};
  tb.innerHTML=S.map((c,k)=>`<button class="sm" type="button" data-k="${k}" aria-pressed="${!k}">${c.n}（${c.v.length}）</button>`).join('');
  tb.onclick=e=>{const b=e.target.closest('button');if(!b)return;g=+b.dataset.k;i=0;tb.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw(false)};
  fr.onclick=e=>e.target.closest('.pl')&&draw(true);
  const go=d=>{const n=S[g].v.length;i=(i+d+n)%n;draw(true)};$('#sp').onclick=()=>go(-1);$('#sn').onclick=()=>go(1);draw(false)}
})();
