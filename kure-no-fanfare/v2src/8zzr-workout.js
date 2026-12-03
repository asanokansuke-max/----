/* =========================================================
   追い切りを3Dで見て判断する
   先月に追い切った馬は、カードに「追い切りを見る」が出る（見るのは一度だけ）。
   3Dで併せ馬を横から見る（内があなたの馬、外が僚馬）。最後の直線で、
   前に出るか、遅れるか、並んだままか。そのあと時計が出て「どう見えた？」と聞かれる。
   ・本当の状態（調子・太め・能力・追い切りの強さ）は見えない。動きと時計から読む
   ・見立てが当たると「相馬眼」が上がる。眼が上がるほど、気づくことが増える
     （得意距離・脚質・気性のどれかが、見ているうちにわかることがある）
   ========================================================= */
function wkTruth(h){const s=h.st||{},c=h.cond||3,f=h.fat||0,w=h.work&&h.work[0];
  let q=(c-3)*.8+(f<=35?.3:-.4*(f-35)/20)+(((s.spd||60)+(s.kick||60))/2-70)/15+(w&&w.int==='強め'?.3:w&&w.int==='軽め'?-.5:0);
  return q;}
function wkBucket(q){return q>=.6?'good':q<=-.6?'poor':'mid';}
function wkCan(h){const w=h&&h.work&&h.work[0];return !!(w&&w.t===S.t-1&&h.workSeen!==w.t&&h.owner==='me'&&h.status==='現役');}
function wkDoc(h,margin){const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#888888',sk=h.silks||S.silks||{a:'#1f3a8a',b:'#f2b705',p:''};
  const fld=[{no:1,name:h.name,a:hex(sk.a),b:hex(sk.b),p:sk.p||'',coat:h.coat||'鹿毛',used:'先行',j:'',bl:h.blaze!=null?!!h.blaze:null,mg:'',gapL:0,odds:5,mine:true},
             {no:2,name:'僚馬',a:'#3a3f4a',b:'#e9e6dc',p:'',coat:h.coat==='鹿毛'?'黒鹿毛':'鹿毛',used:'先行',j:'',bl:null,mg:'',gapL:0,odds:5,mine:false}];
  const inp={course:'tokyo',dist:1600,surf:'ダ',going:'良',grade:'',race:'',tod:'',title:'',mon:M(S.t),field:fld,mode:'work',warmed:true,work:{margin}};
  return R3D_HTML.replace('<script type="importmap">','<script>window.RACE_IN='+JSON.stringify(inp).replace(/</g,'\\u003c')+';<\/script><script type="importmap">');}
let WK=null;
ACT.wkOpen=d=>{const h=HZ(+d.hid);if(!wkCan(h))return;const w=h.work[0],q=wkTruth(h),margin=Math.max(-2.2,Math.min(2.2,q+randn()*.45));
  WK={hid:h.id,q,margin,t:w.t,done:false};h.workSeen=w.t;
  const el=document.createElement('div');el.id='wk3d';el.setAttribute('role','dialog');el.setAttribute('aria-label',h.name+'の追い切り');
  el.innerHTML=`<div class="wk-hd"><span class="wk-tag">追い切り</span><b>${esc(h.name)}</b><small>併せ馬・${esc(w.int)}</small><button class="wk-x" data-wk="skip" aria-label="閉じる">×</button></div>
   <div class="wk-vid"><div class="wk-prep"><i></i>調教コースへ…</div></div>
   <div class="wk-side"><p class="wk-lead">手前が${esc(h.name)}、奥が僚馬。<br>少し後ろから追いかけて、最後の直線で並びかける。<br><b>動きをよく見ておこう。</b>あとで印象を聞かれる。</p>
   <div class="wk-ctl"><button class="btn" data-wk="skip">見ないで時計だけ見る</button></div></div>`;
  document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-wk]');if(!b)return;const k=b.dataset.wk;
    if(k==='skip'){if(WK&&!WK.done)wkAsk(true);else wkClose();}else if(k==='close')wkClose();else if(k.startsWith('a:'))wkAnswer(k.slice(2));});
  if(typeof R3D_HTML!=='string'||window.__noShot){el.querySelector('.wk-vid').remove();wkAsk(false);return;}
  const f=document.createElement('iframe');f.id='wkif';f.setAttribute('aria-hidden','true');f.tabIndex=-1;el.querySelector('.wk-vid').appendChild(f);f.srcdoc=wkDoc(h,margin);
  WK.to=setTimeout(()=>{if(WK&&!WK.ready&&!WK.done)wkAsk(false);},14000);
  WK.end=setTimeout(()=>{if(WK&&!WK.done)wkAsk(false);},60000);};
addEventListener('message',e=>{const d=e.data||{};const f=document.getElementById('wkif');if(!f||f.contentWindow!==e.source||!WK)return;
  if(d.type==='race3d-ready'){WK.ready=1;f.classList.add('on');const p=document.querySelector('#wk3d .wk-prep');if(p)p.remove();}
  if(d.type==='race3d-workdone'&&!WK.done)setTimeout(()=>{if(WK&&!WK.done)wkAsk(false);},1400);});
function wkAsk(skipped){if(!WK)return;WK.done=true;WK.skipped=skipped;clearTimeout(WK.to);clearTimeout(WK.end);const h=HZ(WK.hid),w=h&&h.work[0];if(!h||!w){wkClose();return;}
  const side=document.querySelector('#wk3d .wk-side');if(!side)return;const mg=WK.margin,ml=Math.abs(mg)<.35?'馬なりで併入':mg>0?`${mg>=1.6?'2':mg>=.9?'1':'半'}馬身先着`:`${mg<=-1.6?'2':mg<=-.9?'1':'半'}馬身遅れ`;
  side.innerHTML=`<div class="wk-clock"><span><small>4F</small><b class="num">${w.t4}</b></span><span><small>ラスト1F</small><b class="num">${w.t1}</b></span><span class="wk-mg${skipped?' hide':''}"><small>僚馬と</small><b>${ml}</b></span></div>
   <p class="wk-q">どう見えた？</p><div class="wk-ch">
   <button class="btn" data-wk="a:good">動きはいい</button><button class="btn" data-wk="a:mid">ふつう</button><button class="btn" data-wk="a:poor">物足りない</button></div>`;}
function wkAnswer(a){if(!WK||WK.answered)return;WK.answered=1;const h=HZ(WK.hid);if(!h){wkClose();return;}
  const tr=wkBucket(WK.q),ok=a===tr,near=!ok&&(a==='mid'||tr==='mid');S.eye=(S.eye||0)+(ok?2:near?1:0);
  const TN={good:'上り調子',mid:'平行線',poor:'まだ物足りない'}[tr];
  const say=ok?{good:'手応えに余裕があって、追われてからもう一段伸びた。上り調子だ。',mid:'悪くはないが、まだ上がある。平行線というところだ。',poor:'追われてからの反応が鈍い。いまは無理をさせないほうがよさそうだ。'}[tr]
     :{good:'あとで調教VTRを見返すと、見た目より中身がよかった。実は上り調子だったらしい。',mid:'あとで調教VTRを見返すと、それほど極端ではなかった。平行線というところらしい。',poor:'あとで調教VTRを見返すと、時計ほど中身はよくなかった。まだ物足りないらしい。'}[tr];
  /* a sharp eye notices one more thing while watching */
  let note='';const unk=[['dist',()=>`得意距離が見えてきた：${h.dist}m前後`],['style',()=>`脚質は${h.style}が合いそうだ`],['temper',()=>`気性は「${h.temper}」らしい`]].filter(([k])=>!h.known[k]);
  if(!WK.skipped&&unk.length&&Math.random()<(ok?Math.min(.8,.3+(S.eye||0)*.02):.12)){const [k,f]=pick(unk);h.known[k]=true;note=f();}
  const side=document.querySelector('#wk3d .wk-side');if(side){side.querySelector('.wk-ch').outerHTML=`<div class="wk-res ${ok?'ok':''}"><b>${ok?'見立てどおり':near?'おしい':'見立て違い'}</b><small>状態：${TN}</small></div>`;
    side.insertAdjacentHTML('beforeend',`<p class="wk-say">${esc(say)}</p>${note?`<p class="wk-note">（${esc(note)}）</p>`:''}<p class="wk-eye">相馬眼 ${ok?'+2':near?'+1':'±0'}　<span class="num">${S.eye||0}</span></p><div class="wk-ctl"><button class="btn pri" data-wk="close">閉じる</button></div>`);
    side.querySelectorAll('.wk-mg').forEach(x=>x.classList.remove('hide'));}
  try{save&&save();}catch(e){}}
function wkClose(){if(WK){clearTimeout(WK.to);clearTimeout(WK.end);}WK=null;const el=document.getElementById('wk3d');if(el)el.remove();try{render();}catch(e){}}
render=(o=>function(){const r=o.apply(this,arguments);try{if(UI.tab==='stable'&&S&&!S.over)document.querySelectorAll('article.panel.horse').forEach(a=>{if(a.querySelector('.wk-btn'))return;const b=a.querySelector('[data-hid]');const h=b&&HZ(+b.dataset.hid);if(!wkCan(h))return;const hd=a.querySelector('.hhead');if(hd)hd.insertAdjacentHTML('afterend',`<button class="wk-btn" data-act="wkOpen" data-hid="${h.id}"><i>▶</i><span><b>先月の追い切りを見る</b><small>動きを見て、状態を見立てる</small></span></button>`);});}catch(e){console.error('workout',e);}return r;})(render);
(function(){const st=document.createElement('style');st.textContent=`
.wk-btn{display:flex;align-items:center;gap:10px;width:100%;margin:8px 0 2px;padding:8px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--lx-gold-2,#d9b96a) 70%,transparent);background:linear-gradient(100deg,#13261b,#1e3a29 60%,#2a4a33);color:#f4ecd4;text-align:left;cursor:pointer;box-shadow:0 4px 12px -6px rgba(0,0,0,.5)}
.wk-btn i{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-style:normal;font-size:11px;color:#2a1d05;background:linear-gradient(180deg,#fff0c2,#d9b25a);box-shadow:0 0 0 3px rgba(217,185,106,.25)}
.wk-btn span{display:flex;flex-direction:column;gap:1px;min-width:0}.wk-btn b{font-family:'Shippori Mincho B1',serif;font-size:14px;letter-spacing:.04em}.wk-btn small{font-size:10.5px;opacity:.75}
.wk-btn:active{transform:scale(.97)}
#wk3d{position:fixed;inset:0;z-index:85;display:flex;flex-direction:column;background:radial-gradient(120% 80% at 50% 0%,#17301f,#070d09 70%);color:#eef3ef;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);animation:wkIn .35s ease-out both}
@keyframes wkIn{from{opacity:0}to{opacity:1}}
#wk3d .wk-hd{display:flex;align-items:center;gap:8px;padding:12px 14px 8px}
#wk3d .wk-tag{flex:none;font-size:10.5px;font-weight:800;letter-spacing:.14em;padding:3px 7px;border-radius:3px;color:#2a1d05;background:linear-gradient(180deg,#f3d98d,#c99b45)}
#wk3d .wk-hd b{flex:1;min-width:0;font-family:'Shippori Mincho B1',serif;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#wk3d .wk-hd small{font-size:11px;opacity:.75;white-space:nowrap}
#wk3d .wk-x{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font-size:18px}
#wk3d .wk-vid{position:relative;flex:none;width:calc(100% - 20px);margin:0 auto;aspect-ratio:16/10;max-height:56vh;border-radius:10px;overflow:hidden;background:#000;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 10px 30px rgba(0,0,0,.6)}
#wk3d iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .5s}#wk3d iframe.on{opacity:1}
#wk3d .wk-prep{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:10px;color:#9fb3a6;font-size:11px;letter-spacing:.25em}
#wk3d .wk-prep i{width:26px;height:26px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:#c9a227;animation:r3dsp 1s linear infinite}
#wk3d .wk-side{flex:1;min-height:0;overflow:auto;padding:14px 16px 18px;display:flex;flex-direction:column;gap:10px}
#wk3d .wk-lead{margin:0;font-size:13.5px;line-height:1.75;color:#d7e2da}#wk3d .wk-lead b{color:#ffe3a0}
#wk3d .btn{color:#eef3ef;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.2)}
#wk3d .btn.pri{color:#2a1d05;background:linear-gradient(180deg,#f3d98d,#c99b45);border-color:#a8813a}
#wk3d .wk-clock{display:flex;gap:8px}
#wk3d .wk-clock span{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:8px;background:rgba(0,0,0,.35);border:1px solid rgba(217,185,106,.35);animation:wkPop .4s cubic-bezier(.3,1.5,.5,1) both}
#wk3d .wk-clock span:nth-child(2){animation-delay:.12s}#wk3d .wk-clock span:nth-child(3){animation-delay:.24s}
@keyframes wkPop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
#wk3d .wk-clock small{font-size:10px;opacity:.7;letter-spacing:.1em}#wk3d .wk-clock b{font:700 20px/1.1 var(--f-num,Oswald,sans-serif);color:#ffe7a3}#wk3d .wk-clock .wk-mg b{font:700 13px/1.5 var(--f-body,sans-serif);white-space:nowrap}
#wk3d .wk-clock .hide b{visibility:hidden}#wk3d .wk-clock .hide::after{content:'？';font-weight:800;margin-top:-1.4em;color:#ffe7a3}
#wk3d .wk-ctl .btn{width:100%;padding:12px}
#wk3d .wk-q{margin:4px 0 0;font-family:'Shippori Mincho B1',serif;font-size:17px;text-align:center;letter-spacing:.08em}
#wk3d .wk-ch{display:flex;gap:6px}#wk3d .wk-ch .btn{flex:1;min-width:0;padding:12px 2px;font-weight:700}
#wk3d .wk-res{display:flex;align-items:baseline;justify-content:center;gap:10px;padding:8px;border-radius:8px;background:rgba(255,255,255,.06)}#wk3d .wk-res b{font-family:'Shippori Mincho B1',serif;font-size:18px}
#wk3d .wk-res.ok{background:linear-gradient(180deg,rgba(243,217,141,.22),rgba(201,155,69,.12));box-shadow:inset 0 0 0 1px rgba(217,185,106,.6)}#wk3d .wk-res.ok b{color:#ffe3a0}
#wk3d .wk-res small{font-size:12px;opacity:.8}
#wk3d .wk-say{margin:0;font-size:13.5px;line-height:1.75;color:#d7e2da}#wk3d .wk-note{margin:0;font-size:13px;color:#9fd8b5}
#wk3d .wk-eye{margin:0;font-size:12px;opacity:.85;text-align:right}#wk3d .wk-eye .num{font-weight:700;color:#ffe7a3}
@media (orientation:landscape) and (max-height:500px){#wk3d{flex-direction:row;flex-wrap:wrap}#wk3d .wk-hd{width:100%;padding:6px 12px 4px}#wk3d .wk-vid{width:62%;max-height:none;height:calc(100% - 56px);aspect-ratio:auto;margin:0 0 0 10px}#wk3d .wk-side{width:34%;height:calc(100% - 56px);padding:4px 12px 8px}}
@media (prefers-reduced-motion:reduce){#wk3d,#wk3d .wk-clock span{animation:none}}`;document.head.appendChild(st);})();
