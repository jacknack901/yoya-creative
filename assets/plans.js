/* 方案試算。價格只改 window.PLAN（build 產生），表格文字也要一起改 */
(function(){
'use strict';
const P=window.PLAN,$=i=>document.getElementById(i),n=v=>'NT$'+v.toLocaleString('en-US'),LINE='https://lin.ee/afqcAp3';
let shop='none',term=0;const on=new Set(),qty={};
/* 供貨商城只有官網和 POS 能用加購價，其他要單獨購買 */
const cost=k=>{const x=P.feat[k],add=shop==='own'||shop==='supply'&&(k==='home'||k==='pos');return{add,a:add?x[3]:x[1],b:add?x[4]:x[2]}};
const fee=(a,b,add)=>[a?n(a):'',b?(add?'每月加 ':'每月 ')+n(b):''].filter(Boolean).join('，');
function calc(){let a=0,b=0,m=0,solo=0;const l=[],t=[];
  if(shop!=='none'){const s=P.shop[shop];a+=s[1];b+=s[2];l.push(s[0]+'：'+fee(s[1],s[2]))}
  for(const k in P.feat)if(on.has(k)){const c=cost(k);a+=c.a;b+=c.b;if(!c.add)solo++;l.push(P.feat[k][0]+(c.add?'（加購）':'（單獨購買）')+'：'+fee(c.a,c.b,c.add))}
  if(shop==='own'&&['home','draw','pos','member'].every(k=>on.has(k))){a-=15000;b-=1100;l.push('全店組合優惠：-NT$15,000，每月 -NT$1,100');t.push('已套用全店組合價。')}
  if(solo>1)t.push('單獨購買兩項以上，可以另外報組合價。');
  for(const k in P.month)if(on.has(k)){m+=P.month[k][1];l.push(P.month[k][0]+'：每月 '+n(P.month[k][1]))}
  for(const k in P.unit)if(qty[k]){const u=P.unit[k];a+=u[1]*qty[k];l.push(`${u[0]} × ${qty[k]}：${n(u[1]*qty[k])}${u[2]?' 起':''}`);if(u[2])t.push('小夜合作為起價，依檔期和內容確認。')}
  if(['s1','s2','s3'].some(k=>on.has(k)))t.push('社群代操以 3 個月為一期。');
  /* 預繳：[月數, 名稱, 系統折數, 行銷折數]；b 系統月費、m 行銷月費 */
  const[N,name,ds,dm]=P.term[term],per=Math.round(b*ds*N)+Math.round(m*dm*N),year=per*12/N;
  return{a,b:b+m,per,N,name,y:a+year,save:(b+m)*12-year,l,t:[...new Set(t)]}}
function draw(){
  $('shop').querySelectorAll('input').forEach(i=>i.checked=i.value===shop);
  $('feat').querySelectorAll('label').forEach(x=>{const i=x.querySelector('input'),c=cost(i.value);i.checked=on.has(i.value);x.querySelector('small').textContent=fee(c.a,c.b,c.add)+(c.add?'':'（單獨購買）')});
  $('month').querySelectorAll('input').forEach(i=>i.checked=on.has(i.value));
  document.querySelectorAll('output[data-q]').forEach(o=>o.textContent=qty[o.dataset.q]||0);
  const r=calc(),no=!r.l.length;$('s1').textContent=n(r.a);$('l2').textContent=r.N>1?`預繳${r.name}`:'每月付';$('s2').textContent=n(r.per);$('s5').hidden=!(r.save>0);$('s5').textContent=r.save>0?`比月繳一年省 ${n(r.save)}`:'';$('s3').textContent=n(r.y);
  $('pick').innerHTML=no?'<li>還沒選。左邊勾一項，這裡就會算。</li>':r.l.map(x=>`<li>${x}</li>`).join('');
  $('s4').textContent=r.t.join('')+' 未稅。第一年＝一次費用＋12 個月的月費。';
  $('b1').textContent=n(r.a);$('b2').textContent=(r.N>1?`預繳${r.name} `:'每月 ')+n(r.per);
  $('bar').classList.toggle('on',!no&&!seen);$('ask').disabled=no}
let seen=false;
if('IntersectionObserver'in window)new IntersectionObserver(e=>{seen=e[0].isIntersecting;$('bar').classList.toggle('on',!seen&&calc().l.length>0)}).observe($('sum'));
const PAIR=[['v1','v2','v3'],['s1','s2','s3']];
$('cf').addEventListener('change',e=>{const i=e.target;if(i.name==='term'){term=+i.value}else if(i.name==='shop')shop=i.value;else if(i.checked){PAIR.filter(g=>g.includes(i.value)).flat().forEach(k=>on.delete(k));on.add(i.value)}else on.delete(i.value);draw()});
$('cf').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const k=b.dataset.k;qty[k]=Math.min(99,Math.max(0,(qty[k]||0)+ +b.dataset.d));draw()});
$('cf').addEventListener('submit',e=>e.preventDefault());
document.addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b)return;const l=b.dataset.set.split(',');shop=l[0];on.clear();for(const k in qty)delete qty[k];l.slice(1).forEach(k=>on.add(k));draw();$('calc').scrollIntoView()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-try]');if(!b)return;b.dataset.try.split(',').forEach(k=>qty[k]=Math.max(1,qty[k]||0));draw();$('calc').scrollIntoView()});
$('clr').onclick=()=>{shop='none';on.clear();for(const k in qty)delete qty[k];draw()};

const need=()=>[...document.querySelectorAll('#need input:checked')];
const text=()=>{const r=calc(),v=i=>$(i).value.trim();return['【又夜整合行銷 詢價單】','稱呼：'+v('f1'),'Email：'+v('f2'),'LINE ID：'+(v('f3')||'未填'),'電話：'+(v('f4')||'未填'),'需要發票：'+($('f6').checked?'是':'否'),'',...(r.l.length?['選擇項目：',...r.l.map(x=>'・'+x),'','一次費用：'+n(r.a),'付款方式：'+(r.N>1?`預繳${r.name}，每期 ${n(r.per)}`:'月繳'),'每月費用（原價）：'+n(r.b),'第一年合計：'+n(r.y)+'（未稅，實際以報價單為準）']:need().length?[]:['選擇項目：還沒決定，想先聊聊']),'',...(need().length?['專案服務：'+need().map(x=>x.dataset.n).join('、'),'']:[]),'需求說明：'+(v('f5')||'未填')].join('\n')};
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.append(x);x.select();let k=false;try{k=document.execCommand('copy')}catch(_){}x.remove();return k}};
const say=(t,bad)=>{const m=$('msg');m.textContent=t;m.classList.toggle('bad',!!bad)};
const lib=()=>window.emailjs?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';s.onload=ok;s.onerror=()=>no(new Error('load'));document.head.append(s)});
$('ff').addEventListener('submit',async e=>{e.preventDefault();const b=$('send');
  if(!$('f3').value.trim()&&!$('f4').value.trim()){say('LINE ID 和電話至少填一個，我們才聯絡得到你。',true);$('f3').focus();return}
  b.disabled=true;b.textContent='傳送中';say('');
  try{await lib();emailjs.init('rdN5khKRem2ZXPGJe');
    await Promise.race([emailjs.send('service_wo655hs','template_ovt1285',{customer_name:$('f1').value.trim(),customer_email:$('f2').value.trim(),order_details:text(),total_price:n(calc().a)}),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),15000))]);
    say('已送出。我們會用你留的方式聯絡你。急的話，也可以直接加 LINE。')}
  catch(_){const k=await copy(text());say(k?'沒有送出，內容已經幫你複製。請加 LINE 後直接貼上。':'沒有送出。請按「用 LINE 詢問」，或截圖這一頁傳給我們。',true)}
  b.disabled=false;b.textContent='送出詢價單'});
$('ln').onclick=()=>{window.open(LINE,'_blank','noopener');copy(text()).then(k=>say(k?'詢價內容已複製。加入 LINE 後，在對話框貼上就可以。':'沒有複製成功，請截圖這一頁傳給我們。',!k))};
$('ask').onclick=()=>$('send-form').scrollIntoView();
/* 從服務頁過來：先勾好那一項 */
const nk=new URLSearchParams(location.search).get('need'),nb=[...document.querySelectorAll('#need input')].find(x=>x.value===nk);
if(nb){nb.checked=true;$('f5h').textContent='日期、地點、數量和預算，知道多少寫多少'}
/* 從其他頁帶入選項：?set=商城,功能… 或 ?try=單次項目 */
const pq=new URLSearchParams(location.search),st=(pq.get('set')||'').split(',').filter(Boolean),ty=(pq.get('try')||'').split(',').filter(k=>P.unit[k]);
if(st.length){shop=P.shop[st[0]]?st[0]:'none';st.slice(1).forEach(k=>{if(P.feat[k]||P.month[k])on.add(k)})}
ty.forEach(k=>qty[k]=1);if(ty.length)document.querySelector('.fo').open=true;
draw();
})();
