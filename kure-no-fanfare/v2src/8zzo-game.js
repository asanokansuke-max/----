/* =========================================================
   ゲームらしい手ざわり（金と明朝の上品さはそのままに）
   ・押したときに弾む（ボタン・指示・タブ・下のメニュー）
   ・タブを切りかえると中身がすっと入ってくる。下のメニューのアイコンが跳ねる
   ・ヘッダー: 馬主の格を金の紋章に。資金が増えると「+〇〇万円」が浮かぶ。格が上がるとプレートで知らせる
   ・馬のカード: 勝負服の色の帯と、クラスのリボン（G1馬は金）。名前の横に状態の札
   ・今月の指示: 選んだものが光るコマンド風
   ・お知らせ: 名前の札、選択肢に「▶」、ウィンドウがぽんと開く
   ・月を進める矢印がときどき前へ動く
   ========================================================= */
(function(){const st=document.createElement('style');st.textContent=`
@keyframes gmIn{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}
@keyframes gmHop{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-5px) scale(1.12)}65%{transform:translateY(1px) scale(.97)}100%{transform:none}}
@keyframes gmPop{0%{opacity:0;transform:scale(.94) translateY(10px)}60%{opacity:1;transform:scale(1.01)}100%{transform:none}}
@keyframes gmFloat{0%{opacity:0;transform:translateX(8px) scale(.9)}15%{opacity:1;transform:translateX(0) scale(1.05)}80%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}
@keyframes gmNudge{0%,70%,100%{transform:translateX(0)}80%{transform:translateX(4px)}90%{transform:translateX(-1px)}}
@keyframes gmShine{0%{background-position:-120% 0}100%{background-position:220% 0}}
@keyframes gmBadge{0%{transform:scale(.4)}60%{transform:scale(1.18)}100%{transform:scale(1)}}
/* press feel */
.btn,.seg,.bn-i,.actbar,.mail,.portrait,.stab,.iconbtn,.phbtn{transition:transform .22s cubic-bezier(.34,1.56,.64,1),box-shadow .2s,background-color .2s}
.btn:active,.seg:active,.mail:active,.portrait:active,.stab:active,.iconbtn:active,.phbtn:active{transform:scale(.94)}
.bn-i:active{transform:scale(.9)}
.actbar:active{transform:scale(.97)}
main.gm-enter>*{animation:gmIn .34s cubic-bezier(.2,.8,.2,1) both}
main.gm-enter>*:nth-child(2){animation-delay:.03s}main.gm-enter>*:nth-child(3){animation-delay:.06s}main.gm-enter>*:nth-child(4){animation-delay:.09s}main.gm-enter>*:nth-child(n+5){animation-delay:.12s}
.bnav4 .bn-i.gm-hop svg{animation:gmHop .5s cubic-bezier(.3,1.4,.5,1)}
.bnav4 .bn-i i.dotb,.phbtn .badge,.bn-i .badge{animation:gmBadge .4s cubic-bezier(.3,1.6,.5,1)}
/* header: the owner's rank as a gold crest */
.hd-fame.gm-crest{display:inline-flex;align-items:center;gap:3px;font-size:12px;white-space:nowrap}.top .countdown{white-space:nowrap}
.hd-fame.gm-crest .gm-cr{position:relative;display:inline-grid;place-items:center;width:30px;height:32px;font-family:'Shippori Mincho B1',serif;font-weight:800;font-size:14px;color:#2a1d05;
  background:linear-gradient(180deg,#fff0c2,#e6c26c 45%,#b8862e);clip-path:polygon(50% 0,100% 18%,100% 62%,50% 100%,0 62%,0 18%);filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
.hd-fame.gm-crest .gm-cr::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.65) 50%,transparent 65%);background-size:250% 100%;animation:gmShine 4.5s ease-in-out 1s infinite;clip-path:inherit}
.hd-fame.gm-crest small{opacity:.8;font-size:10.5px;letter-spacing:.14em}
.gm-plus{position:fixed;z-index:40;pointer-events:none;font-family:var(--f-num);font-weight:700;font-size:15px;color:#ffe7a3;text-shadow:0 1px 0 #5a3d08,0 0 10px rgba(255,210,110,.8);animation:gmFloat 1.6s ease-out both;white-space:nowrap;font-size:13px}
/* horse cards */
article.panel.horse{position:relative;overflow:hidden;padding-left:18px}
article.panel.horse::before{content:'';position:absolute;left:0;top:0;bottom:0;width:6px;background:linear-gradient(180deg,var(--gm-s1,#1d2a5a) 0 50%,var(--gm-s2,#e8742c) 50% 100%);box-shadow:1px 0 0 rgba(0,0,0,.08)}
.gm-rib{position:absolute;top:7px;right:-36px;transform:rotate(35deg);width:116px;text-align:center;padding:2px 0;font-size:9.5px;font-weight:800;letter-spacing:.08em;color:#fff;background:linear-gradient(180deg,#3d6b52,#2a4d3a);box-shadow:0 2px 6px rgba(0,0,0,.25);pointer-events:none;z-index:1}
.gm-rib.op{background:linear-gradient(180deg,#3b5f9e,#25406f)}
.gm-rib.gold{background:linear-gradient(180deg,#f3d98d,#c99b45 55%,#9c7128);color:#2a1d05;text-shadow:0 1px 0 rgba(255,255,255,.4)}
.gm-rib.new{background:linear-gradient(180deg,#8a8f88,#636a63)}
article.panel.horse .hhead h3{padding-right:58px}
.gm-st{display:inline-block;margin-left:6px;padding:0 7px;border-radius:4px;font-size:11px;font-weight:700;vertical-align:3px;letter-spacing:.04em;font-family:var(--f-body)}
.gm-st.rest{background:color-mix(in srgb,#3b82c4 18%,var(--panel));color:#2f6fae;border:1px solid color-mix(in srgb,#3b82c4 40%,transparent)}
.gm-st.inj{background:color-mix(in srgb,#d14b4b 16%,var(--panel));color:#c03a3a;border:1px solid color-mix(in srgb,#d14b4b 40%,transparent)}
.gm-st.race{background:linear-gradient(180deg,#f3d98d,#d4a84f);color:#2a1d05;border:1px solid #a8813a}
/* the month's order: command buttons */
.order-ctl .seg.on,.mode2 .seg.on,.menug .seg.on{background:linear-gradient(180deg,color-mix(in srgb,#fff 14%,var(--turf,#2a6b4a)),var(--turf,#2a6b4a));box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 0 0 1px color-mix(in srgb,var(--lx-gold-2,#d9b96a) 70%,transparent),0 4px 12px -4px color-mix(in srgb,var(--turf,#2a6b4a) 80%,transparent);color:#fff;font-weight:700}
/* event windows */
#sheet{animation:gmPop .36s cubic-bezier(.2,1.2,.4,1) both}
#sheet .evhead{position:relative}
#sheet .evhead .av{box-shadow:0 0 0 2px var(--panel),0 0 0 3.5px var(--lx-gold,#a8813a),0 6px 14px -6px rgba(0,0,0,.5)}
#sheet .choices .btn{position:relative;text-align:left;padding-left:30px}
#sheet .choices .btn::before{content:'▶';position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:10px;color:var(--lx-gold,#a8813a);transition:transform .2s}
#sheet .choices .btn.pri::before{color:#f6e3ae}
#sheet .choices .btn:active::before{transform:translate(4px,-50%)}
#sheet.talkui .choices .btn::before{content:none}
/* the advance bar */
.actbar .ab-go svg{animation:gmNudge 2.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){main.gm-enter>*,#sheet,.bnav4 .bn-i.gm-hop svg,.actbar .ab-go svg,.hd-fame.gm-crest .gm-cr::after,.gm-plus{animation:none}}`;document.head.appendChild(st);})();
render=(o=>function(){const tab0=render.gmTab,fame0=render.gmFame,money0=render.gmMoney;const r=o.apply(this,arguments);try{if(!S)return r;
    const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    /* tab change */
    if(tab0!==UI.tab){render.gmTab=UI.tab;const m=document.querySelector('main');if(m&&tab0!=null&&!reduce){m.classList.remove('gm-enter');void m.offsetWidth;m.classList.add('gm-enter');}
      const cur=document.querySelector('.bnav4 .bn-i[aria-current="true"]');if(cur&&tab0!=null&&!reduce){cur.classList.remove('gm-hop');void cur.offsetWidth;cur.classList.add('gm-hop');}}
    /* crest */
    const fe=document.querySelector('.top .hd-fame');const fame=Math.round(S.fame||0);if(fe){fe.classList.add('gm-crest');fe.innerHTML=`<span class="gm-cr" title="馬主の格">${fame}</span><small>格</small>`;fe.setAttribute('aria-label','馬主の格 '+fame);}
    render.gmFame=fame;if(fame0!=null&&fame>fame0)setTimeout(()=>{try{toast(`馬主の格が上がった　${fame0} → ${fame}`);}catch(e){}},400);
    /* +money */
    const now=Math.round(S.money);render.gmMoney=now;if(money0!=null&&now-money0>=50&&!reduce){const mb=document.querySelector('.top .hd-money b');if(mb){const rc=mb.getBoundingClientRect();const el=document.createElement('div');el.className='gm-plus';el.textContent='+'+yen(now-money0);el.style.right=(innerWidth-rc.left+6)+'px';el.style.top=(rc.top+rc.height/2-10)+'px';document.body.appendChild(el);setTimeout(()=>el.remove(),1700);}}
    /* horse cards */
    document.querySelectorAll('article.panel.horse').forEach(a=>{if(a.dataset.gm)return;const b=a.querySelector('[data-hid]');const h=b&&HZ(+b.dataset.hid);if(!h)return;a.dataset.gm=1;
      const sk=h.silks||S.silks||{};if(sk.a)a.style.setProperty('--gm-s1',sk.a);if(sk.b)a.style.setProperty('--gm-s2',sk.b);
      let lab,cls='';if(h.g1>0){lab='G1馬';cls='gold';}else if((h.gw||[]).length){lab='重賞馬';cls='gold';}else if(h.status==='現役'||h.status==='放牧'||h.status==='休養'){lab=(h.starts||0)===0?'未出走':(CLSN[h.cls]||'');cls=(h.starts||0)===0?'new':(h.cls>=5?'op':'');}
      if(lab)a.insertAdjacentHTML('afterbegin',`<div class="gm-rib ${cls}">${esc(lab)}</div>`);
      const t=a.querySelector('.hhead h3');if(t){const od=S.month&&S.month.orders&&S.month.orders[h.id];const s=h.status==='休養'?['inj','休養中']:h.status==='放牧'?['rest','放牧中']:od&&od.type==='race'?['race','出走予定']:null;if(s)t.insertAdjacentHTML('beforeend',`<span class="gm-st ${s[0]}">${s[1]}</span>`);}});
  }catch(e){console.error('game ui',e);}return r;})(render);
toast=(o=>function(s){const r=o.apply(this,arguments);try{if(/格が上がった/.test(String(s||''))){const el=document.getElementById('toast');if(el)el.classList.add('lx-plate');}}catch(e){}return r;})(toast);
