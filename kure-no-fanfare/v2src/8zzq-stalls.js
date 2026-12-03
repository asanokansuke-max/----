/* =========================================================
   馬房の絵で状態を読む（厩舎の画面、馬のカードの上）
   数字や札ではなく、馬の姿と馬房の様子で今の状態がわかる
   ・調子がいい: 扉から首をぐっと乗り出している。調子が最高なら毛ヅヤが光る
   ・ふつう: 扉から顔を出している
   ・疲れている／調子が落ちている: 奥に引っこんで、うつむいている（z z）
   ・ケガで休養: 奥で横になっている。扉に赤い札と、脚の包帯
   ・放牧: 馬房は空っぽ。扉に「放牧中」の札
   ・出走予定: 扉にゼッケン
   ・よくなついている: こちらを見て、小さなハート
   馬房をタップすると、その馬のカードへ
   ========================================================= */
function stallMood(h){const od=S.month&&S.month.orders&&S.month.orders[h.id];
  if(h.status==='放牧')return 'out';if(h.status==='休養')return 'inj';
  const c=h.cond||3,f=h.fat||0;const mood=(f>45||c<=2)?'tired':(c>=4&&f<=35)?'up':'mid';return mood;}
function stallHTML(h){const m=stallMood(h),od=S.month&&S.month.orders&&S.month.orders[h.id],race=od&&od.type==='race',shine=m==='up'&&(h.cond||0)>=5,love=(h.bond||0)>=70&&m!=='out';
  const say={up:shine?'毛ヅヤがよく、扉から身を乗り出している':'扉から身を乗り出している',mid:'扉から顔を出している',tired:'奥でうつむいている',inj:'奥で横になっている。脚に包帯',out:'馬房は空っぽ（放牧中）'}[m];
  const nm=h.name.length>8?h.name.slice(0,8)+'…':h.name;
  return `<button class="stall s-${m}${race?' s-race':''}" data-act="stallGo" data-hid="${h.id}" aria-label="${esc(h.name)}：${say}${race?'。今月出走予定':''}">
    <span class="st-wall"></span><span class="st-open"></span>
    ${m==='out'?'<span class="st-hay"></span>':`<span class="st-horse">${horseSVG(h,72)}${m==='inj'?'<i class="st-band"></i>':''}</span>`}
    <span class="st-door"><i class="st-brace"></i>${race?`<i class="st-bib">出走</i>`:''}${m==='out'?'<i class="st-tag out">放牧中</i>':m==='inj'?'<i class="st-tag inj">治療中</i>':''}</span>
    ${m==='tired'?'<i class="st-fx zz">z z</i>':''}${shine?'<i class="st-fx sh">✦</i>':''}${love?'<i class="st-fx lv">♥</i>':''}
    <span class="st-plate">${esc(nm)}</span></button>`;}
function stallsHTML(){const H=racing().filter(h=>['現役','放牧','休養'].includes(h.status));if(!H.length)return '';
  return `<section class="stalls-sec" aria-label="馬房"><div class="stalls-hd"><b>馬房</b><small>姿で調子がわかる。タップでその馬へ</small></div><div class="stalls">${H.map(stallHTML).join('')}</div></section>`;}
ACT.stallGo=d=>{const a=[...document.querySelectorAll('article.panel.horse')].find(x=>{const b=x.querySelector('[data-hid]');return b&&b.dataset.hid===String(d.hid);});if(a){a.scrollIntoView({behavior:'smooth',block:'start'});a.classList.remove('st-flash');void a.offsetWidth;a.classList.add('st-flash');}};
render=(o=>function(){const r=o.apply(this,arguments);try{if(UI.tab==='stable'&&S&&!S.over&&!document.querySelector('main .stalls-sec')){const art=document.querySelector('main article.panel.horse');const sec=art&&art.closest('section');const h=stallsHTML();if(h&&sec)sec.insertAdjacentHTML('beforebegin',h);}}catch(e){console.error('stalls',e);}return r;})(render);
(function(){const st=document.createElement('style');st.textContent=`
.stalls-sec{margin:4px 0 14px}
.stalls-hd{display:flex;align-items:baseline;gap:8px;margin:0 2px 6px}.stalls-hd b{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;font-size:15px}.stalls-hd small{margin-left:auto;color:var(--muted);font-size:10.5px}
.stalls{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px 6px 0;border-radius:12px;background:linear-gradient(180deg,#6b4a2e,#5a3d25);box-shadow:inset 0 2px 0 rgba(255,255,255,.08),inset 0 -6px 0 #3d2918}
.stall{position:relative;aspect-ratio:1/1.12;border:0;padding:0;background:none;overflow:hidden;border-radius:6px 6px 0 0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.st-wall{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#9b7148 0 14px,#8c643d 14px 15px,#a57a4e 15px 29px,#86603b 29px 30px);box-shadow:inset 0 0 0 3px #5e4027}
.st-open{position:absolute;left:14%;right:14%;top:12%;bottom:30%;background:radial-gradient(120% 90% at 50% 20%,#3a2c20,#1c140d 70%);border:3px solid #4a321e;border-bottom:0;border-radius:4px 4px 0 0}
.st-horse{position:absolute;left:50%;width:64%;transform:translateX(-50%);transition:transform .4s;z-index:1;line-height:0}
.st-horse svg{width:100%;height:auto;display:block}
.st-door{position:absolute;left:10%;right:10%;bottom:4%;height:30%;z-index:2;background:repeating-linear-gradient(0deg,#7a5232 0 9px,#6c482b 9px 10px);border:3px solid #4a321e;border-radius:2px;box-shadow:0 -2px 0 #3d2918}
.st-brace{position:absolute;inset:3px;background:linear-gradient(to top right,transparent calc(50% - 2px),#4a321e calc(50% - 2px) calc(50% + 2px),transparent calc(50% + 2px)),linear-gradient(to top left,transparent calc(50% - 2px),#4a321e calc(50% - 2px) calc(50% + 2px),transparent calc(50% + 2px));opacity:.7}
.st-plate{position:absolute;left:8%;right:8%;bottom:-1px;z-index:3;transform:translateY(0);font-size:9.5px;font-weight:700;color:#3a2a14;background:linear-gradient(180deg,#f1dfae,#d7bd7b);border:1px solid #8c6a2e;border-radius:3px;padding:1px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.02em;font-family:var(--f-body)}
/* poses */
.s-up .st-horse{top:6%;transform:translateX(-50%) translateY(4%) rotate(-4deg);z-index:3}
.s-mid .st-horse{top:12%;transform:translateX(-50%) translateY(6%);z-index:1}
.s-tired .st-horse{top:22%;transform:translateX(-50%) translateY(12%) rotate(10deg) scale(.86);filter:brightness(.55) saturate(.7);z-index:1}
.s-inj .st-horse{top:34%;transform:translateX(-50%) rotate(64deg) scale(.7);filter:brightness(.5);z-index:1}
.st-band{position:absolute;left:58%;bottom:18%;width:22%;height:9%;background:repeating-linear-gradient(90deg,#fff 0 3px,#e8e8e8 3px 4px);border-radius:2px}
.st-hay{position:absolute;left:24%;right:24%;bottom:32%;height:12%;background:radial-gradient(ellipse at 50% 100%,#d9b45a,#b88f37 60%,transparent 70%);opacity:.9}
.st-tag{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-4deg);font-style:normal;font-size:9.5px;font-weight:800;padding:1px 5px;border-radius:2px;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.4)}
.st-tag.out{background:#e9f3e3;color:#2f6b3d;border:1px solid #2f6b3d}
.st-tag.inj{background:#fff;color:#c03a3a;border:1px solid #c03a3a}
.st-bib{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font-style:normal;font:800 11px/1 var(--f-num);color:#111;background:#fff;border:1px solid #bbb;padding:3px 6px 4px;border-radius:2px;box-shadow:0 2px 3px rgba(0,0,0,.35)}
.s-race .st-bib::before{content:'';position:absolute;left:50%;top:-5px;width:1px;height:5px;background:#ccc}
.st-fx{position:absolute;z-index:4;font-style:normal;pointer-events:none}
.st-fx.zz{right:16%;top:16%;font:700 11px/1 var(--f-num);color:#c9d6ff;letter-spacing:2px;animation:stZz 2.4s ease-in-out infinite}
.st-fx.sh{left:22%;top:14%;color:#ffe9a8;font-size:13px;text-shadow:0 0 6px #ffd76a;animation:stSh 1.8s ease-in-out infinite}
.st-fx.lv{right:18%;top:10%;color:#ff8fa8;font-size:12px;animation:stLv 2.2s ease-in-out infinite}
@keyframes stZz{0%,100%{opacity:.3;transform:translateY(2px)}50%{opacity:1;transform:translateY(-3px)}}
@keyframes stSh{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
@keyframes stLv{0%,100%{opacity:0;transform:translateY(4px)}40%,60%{opacity:1;transform:translateY(-2px)}}
.stall:active .st-horse{transform:translateX(-50%) translateY(2%) scale(1.04)}
article.panel.horse.st-flash{animation:stFlash 1.2s ease-out}
@keyframes stFlash{0%{box-shadow:0 0 0 3px var(--lx-gold-2,#d9b96a)}100%{box-shadow:0 0 0 0 transparent}}
@media (prefers-reduced-motion:reduce){.st-fx{animation:none}}`;document.head.appendChild(st);})();
