/* =========================================================
   手ざわり（控えめに）
   ・押したときに少しだけ沈む
   ・馬のカード: 名前の横に状態の札（休養中・放牧中・出走予定）
   ========================================================= */
(function(){const st=document.createElement('style');st.textContent=`
.btn,.seg,.bn-i,.actbar,.mail,.portrait,.stab,.iconbtn,.phbtn{transition:transform .12s ease-out}
.btn:active,.seg:active,.mail:active,.portrait:active,.stab:active,.iconbtn:active,.phbtn:active,.bn-i:active,.actbar:active{transform:scale(.97)}
.gm-st{display:inline-block;margin-left:6px;padding:0 6px;border-radius:3px;font-size:11px;font-weight:700;vertical-align:3px;letter-spacing:.04em;font-family:var(--f-body);border:1px solid currentColor}
.gm-st.rest{color:#2f6fae}.gm-st.inj{color:#c03a3a}.gm-st.race{color:var(--lx-gold,#a8813a)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .gm-st.rest{color:#7fb2e6}:root:not([data-theme="light"]) .gm-st.inj{color:#ef8a8a}}
:root[data-theme="dark"] .gm-st.rest{color:#7fb2e6}:root[data-theme="dark"] .gm-st.inj{color:#ef8a8a}
@media (prefers-reduced-motion:reduce){.btn,.seg,.bn-i,.actbar{transition:none}}`;document.head.appendChild(st);})();
render=(o=>function(){const r=o.apply(this,arguments);try{if(!S)return r;
    document.querySelectorAll('article.panel.horse').forEach(a=>{if(a.dataset.gm)return;const b=a.querySelector('[data-hid]');const h=b&&HZ(+b.dataset.hid);if(!h)return;a.dataset.gm=1;
      const t=a.querySelector('.hhead h3');if(t){const od=S.month&&S.month.orders&&S.month.orders[h.id];const s=h.status==='休養'?['inj','休養中']:h.status==='放牧'?['rest','放牧中']:od&&od.type==='race'?['race','出走予定']:null;if(s)t.insertAdjacentHTML('beforeend',`<span class="gm-st ${s[0]}">${s[1]}</span>`);}});
  }catch(e){console.error('game ui',e);}return r;})(render);
