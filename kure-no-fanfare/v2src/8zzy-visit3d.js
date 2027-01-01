/* =========================================================
   会いに行くを3Dで: 厩舎（育成・放牧・繁殖の馬は放牧地）で、自分の馬が厩務員に引かれて待っている。
   なでる・ブラッシング・にんじん・りんご・話しかける・いっしょに歩く が、そのまま3Dの動きになる。
   好きなことなら首を下げて寄ってくる。嫌いなこと・まだ懐いていない馬は、首を上げて一歩下がる。
   「追い切りを見る」も同じ3Dの中で走る。走り終えると時計と調教師のひとことが出て、今月の調教の強さを頼める。
   3Dが開かなければ、下にこれまでの画面がそのままある。
   ========================================================= */
let VS=null;
const vsField=h=>['当歳','1歳','育成','繁殖','放牧'].includes(h.status);
function visitDoc(h){const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#888888',fd=vsField(h);
  const f=(no,name,coat,mine,bl)=>({no,name,a:'#22324e',b:'#22324e',p:'',coat,used:'先行',j:'',bl,mg:'',gapL:0,odds:5,mine});
  const dam=h.status==='当歳'&&h.dam!=null&&HZ(h.dam),mate=dam&&dam.coat||['鹿毛','栗毛','黒鹿毛','芦毛'].filter(c=>c!==h.coat)[(h.id||0)%3];
  const size={当歳:.8,'1歳':1.04,育成:1.16}[h.status]||1.27,me={suit:S.part===2?'#39465c':'#4a4f58',hair:S.part===2?'#1e1916':'#3a3431'};
  const inp={course:'sapporo',dist:1700,surf:'ダ',going:'良',grade:'',race:'',tod:'',title:'',mon:M(S.t),field:[f(1,h.name,h.coat||'鹿毛',true,h.blaze!=null?!!h.blaze:null),f(2,'',mate,false,null)],mode:'visit',warmed:true,visit:{track:wkTrack(h),place:fd?'field':'stable',size,bond:h.bond||0,me,mare:h.status==='当歳'?1:0}};
  return R3D_HTML.replace('<script type="importmap">','<script>window.RACE_IN='+JSON.stringify(inp).replace(/</g,'\\u003c')+';<\/script><script type="importmap">');}
function vsPost(m){if(!VS)return;if(!VS.ready){VS.q=m.cmd==='home'?null:m;return;}try{VS.f.contentWindow.postMessage({type:'visit',...m},'*');}catch(e){}}
function vsClose(){if(!VS)return;clearTimeout(VS.to);VS.el.remove();VS=null;}
function vsOpen(h,view,again){vsClose();k3Free();const el=document.createElement('div');el.id='vs3d';el.setAttribute('role','dialog');el.setAttribute('aria-label',h.name+'に会いに行く');
  el.innerHTML=`<div class="vs-vid"><div class="vs-prep"><i></i>${view==='work'?'調教コースへ…':vsField(h)?'放牧地へ…':'厩舎へ…'}</div></div><div class="vs-side"></div>`;document.body.appendChild(el);
  const f=document.createElement('iframe');f.id='vsif';f.tabIndex=-1;f.title=h.name;el.querySelector('.vs-vid').appendChild(f);VS={el,f,hid:h.id,ready:false,view:view||'visit',again:!!again,q:view==='work'?{cmd:'work'}:null};
  /* the page is painted first, then the 3D is made */
  setTimeout(()=>{if(VS&&VS.f===f)f.srcdoc=visitDoc(h);},60);VS.to=setTimeout(()=>{if(VS&&VS.f===f&&!VS.ready)vsFail();},45000);}
/* the 3D did not come up, or the phone stopped it: made once more; if that fails too, the workout gives its times, the visit its plain page */
/* the waiting sign stays until there is a picture to see: straight to the workout, that is its first moving frame */
function vsShow(){if(!VS||VS.f.classList.contains('on'))return;VS.f.classList.add('on');const p=VS.el.querySelector('.vs-prep');if(p)setTimeout(()=>p.remove(),500);}
function vsFail(){if(!VS)return;const h=HZ(VS.hid),{view,again,wdone}=VS;if(h&&!again&&!wdone){vsOpen(h,view,true);vsSide();return;}
  if(h&&view==='work'){clearTimeout(VS.to);VS.dead=true;VS.wdone=1;VS.f.remove();const v=VS.el.querySelector('.vs-vid');v.innerHTML='<div class="vs-prep">映像が届かなかった</div>';vsSide();return;}
  if(UI.touch)UI.touch.flat=1;vsClose();}
function vsSide(){if(!VS)return;const h=HZ(VS.hid),s=VS.el.querySelector('.vs-side');if(!h||!s)return;const t=UI.touch||{log:[]},used=S.month.touched[h.id]||0;
  if(VS.view==='work'){vsWorkSide(h,s);return;}
  const acts=TOUCH.filter(a=>!(h.status==='当歳'&&a==='曳き運動')),NM={にんじん:'にんじん',りんご:'りんご',曳き運動:'いっしょに歩く'};
  const last=t.log.length?t.log[t.log.length-1]:`<p class="line">${esc(h.status==='繁殖'?`${h.name}がゆっくりと顔を上げた。`:h.bond>=60?`あなたの足音に気づいて、${h.name}がこちらを向いた。`:`${h.name}は、こちらをじっと見ている。`)}</p>`;
  s.innerHTML=`<div class="vs-nm"><h2>${esc(h.name)}</h2><small>${h.sex}${ageOf(h)}・${esc(h.coat||'')}${h.blaze?'・流星':''}</small><span class="vs-h" aria-label="なつき">${hearts(h.bond)}</span></div>
   <div class="vs-log" aria-live="polite">${last}</div>${h.knownLikes.length?`<div class="vs-kl">${h.knownLikes.map(esc).join('　')}</div>`:''}
   <div class="vs-acts">${acts.map(a=>`<button class="btn" data-act="touchDo" data-a="${a}" ${used>=3?'disabled':''}>${NM[a]||a}</button>`).join('')}</div>
   <div class="vs-left">${used>=3?'今月はたっぷり触れ合った。':`今月はあと${3-used}回`}　絵を横になぞると、向きが変わる</div>
   <div class="vs-foot">${h.status==='現役'?`<button class="btn" data-act="workWatch" data-hid="${h.id}">追い切りを見る</button>`:''}<button class="btn pri" data-act="touchEnd">戻る</button></div>`;}
function vsWork(h){const M0=S.month.wkw||(S.month.wkw={});return M0[h.id]||(M0[h.id]=workout(h,(S.month.orders[h.id]||{}).int||'普通'));}
function vsWorkSide(h,s){const w=vsWork(h),tr=P(h.trainer),od=S.month.orders[h.id],can=od&&od.type==='train'&&h.mode!=='omakase';
  if(!VS.wdone){s.innerHTML=`<div class="vs-nm"><h2>${esc(h.name)}</h2><small>${dstr(S.t)}　${wkName(h)}の追い切り</small></div><div class="vs-clock"><b class="num" id="vsclk">0.0</b><small>秒</small></div><p class="vs-lead">${VS.ready?'単走。ゴール前で、乗り手が軽く追う。':'調教コースへ向かっている。着いたら、すぐに始まる。'}</p><div class="vs-foot"><button class="btn" data-act="vsSkip">時計だけ見る</button></div>`;return;}
  const c=+w.t4<52.5?'動きは文句なし。仕上がってきた':+w.t4<54.5?'まずまず。もう一段上がってくれれば':'まだ物足りない。次も強めにやる';
  s.innerHTML=`<div class="vs-nm"><h2>${esc(h.name)}</h2><small>${dstr(S.t)}　${wkName(h)}の追い切り</small></div><div class="vs-res"><span><small>4F</small><b class="num">${w.t4}</b></span><span><small>ラスト1F</small><b class="num">${w.t1}</b></span></div>
   <div class="vs-log"><p class="line">${esc(tr?tr.n:'調教師')}：「${c}」</p></div>
   ${can?`<div class="vs-ask">今月の調教は、どうしてもらう？</div><div class="vs-acts">${[['軽め','軽めで'],['普通','今のまま'],['強め','強めに']].map(([k,l])=>`<button class="btn${(od.int||'普通')===k?' on':''}" aria-pressed="${(od.int||'普通')===k}" data-act="vsInt" data-int="${k}">${l}</button>`).join('')}</div><div class="vs-left">強めは伸びるが、疲れやすい</div>`:''}
   <div class="vs-foot"><button class="btn" data-act="vsAgain">${VS.dead?'映像を見る':'もう一度見る'}</button><button class="btn pri" data-act="vsBack">馬のところへ戻る</button></div>`;}
ACT.vsInt=d=>{const h=VS&&HZ(VS.hid),od=h&&S.month.orders[h.id];if(!od||od.type!=='train')return;od.int=d.int;h.lastInt=d.int;save();vsSide();};
ACT.vsSkip=()=>{if(!VS)return;VS.wdone=1;vsSide();};
ACT.vsAgain=()=>{if(!VS)return;if(VS.dead){const h=HZ(VS.hid);if(h){vsOpen(h,'work');vsSide();}return;}VS.wdone=0;vsSide();vsPost({cmd:'work'});};
ACT.vsBack=()=>{if(!VS)return;if(VS.ready)vsShow();if(VS.dead){const h=HZ(VS.hid);if(h){vsOpen(h);vsSide();}return;}VS.view='visit';vsPost({cmd:'home'});vsSide();};
let VSIN=false;
drawTouch=(o=>function(){VSIN=true;let r;try{r=o.apply(this,arguments);}finally{VSIN=false;}
  try{const h=HZ(UI.touch&&UI.touch.hid);if(h&&typeof R3D_HTML==='string'&&!window.__noShot&&!UI.touch.flat){if(!VS||VS.hid!==h.id)vsOpen(h);vsSide();}}catch(e){console.error('visit3d',e);vsClose();}return r;})(drawTouch);
openModal=(o=>function(){if(!VSIN)vsClose();return o.apply(this,arguments);})(openModal);
closeModal=(o=>function(){vsClose();return o.apply(this,arguments);})(closeModal);
ACT.touchDo=(o=>function(d){const h=UI.touch&&HZ(UI.touch.hid),n=h&&(S.month.touched[h.id]||0);let kind='ok';if(h){kind=h.likes===d.a?'like':h.dislikes===d.a?'dis':h.temper==='気難しい'&&h.bond<30?'wary':'ok';}
  const r=o.apply(this,arguments);if(h&&n<3)vsPost({cmd:'act',a:d.a,kind,bond:h.bond});return r;})(ACT.touchDo);
/* always in 3D: if it is still being made, the run starts as soon as it is ready (the old drawn page is gone) */
ACT.workWatch=d=>{const h=HZ(d&&d.hid!=null?+d.hid:VS&&VS.hid);if(!h)return;if(!VS||VS.hid!==h.id){vsOpen(h,'work');vsSide();return;}VS.view='work';VS.wdone=0;vsSide();vsPost({cmd:'work'});};
addEventListener('message',e=>{const d=e.data||{};if(!VS||e.source!==VS.f.contentWindow)return;const h=HZ(VS.hid);
  if(d.type==='race3d-visitready'){VS.ready=true;clearTimeout(VS.to);if(!(VS.view==='work'&&VS.q))vsShow();if(VS.view==='work'&&!VS.wdone)vsSide();if(VS.q)setTimeout(()=>{if(VS&&VS.q){const q=VS.q;VS.q=null;vsPost(q);}},500);}
  else if(d.type==='race3d-worktick'&&VS.view==='work'&&!VS.wdone){vsShow();const c=document.getElementById('vsclk');if(c&&h)c.textContent=(+vsWork(h).t4*Math.min(1,+d.k||0)).toFixed(1);}
  else if(d.type==='race3d-workdone'&&VS.view==='work'&&!VS.wdone){VS.wdone=1;vsSide();try{se('select');}catch(x){}}});
(function(){const st=document.createElement('style');st.textContent=`
#vs3d{position:fixed;inset:0;z-index:85;display:flex;flex-direction:column;background:radial-gradient(120% 80% at 50% 0%,#17301f,#070d09 70%);color:#eef3ef;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
#vs3d .vs-vid{position:relative;flex:1 1 auto;min-height:200px;max-height:62vh;background:#0b120e;overflow:hidden}
#vs3d iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .6s}#vs3d iframe.on{opacity:1}
#vs3d .vs-prep{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:10px;color:#9fb3a6;font-size:12px;letter-spacing:.2em}
#vs3d .vs-prep i{width:26px;height:26px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:#c9a227;animation:r3dsp 1s linear infinite}
#vs3d .vs-side{flex:0 1 auto;min-height:0;overflow:auto;padding:12px 16px 16px;display:flex;flex-direction:column;gap:10px}
#vs3d .vs-nm{display:flex;align-items:baseline;gap:4px 10px;flex-wrap:wrap}#vs3d .vs-nm h2{margin:0;font-family:'Shippori Mincho B1',serif;font-size:20px;color:#fff}#vs3d .vs-nm small{font-size:12px;opacity:.8}#vs3d .vs-h{margin-left:auto}
#vs3d .vs-side>*{flex-shrink:0}#vs3d .vs-log{min-height:4.6em;font-size:14px;line-height:1.65;color:#e4ece6}#vs3d .vs-log p{margin:0 0 2px}#vs3d .vs-log .line{background:none;border:0;padding:0;color:inherit;max-width:none}#vs3d .vs-log .me{color:#e6cf97;font-size:12.5px}#vs3d .vs-log .ms{color:#9fd8b5}
#vs3d .vs-kl,#vs3d .vs-left{font-size:12px;opacity:.78}
#vs3d .vs-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#vs3d .btn{color:#eef3ef;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.2);min-height:44px;padding:8px 4px}#vs3d .btn:disabled{opacity:.4}
#vs3d .btn.pri{color:#14110b;background:#d9bd7e;border-color:#d9bd7e}#vs3d .btn.on{border-color:#d9bd7e;color:#ffe3a0;background:rgba(217,189,126,.16)}
#vs3d .vs-foot{display:flex;gap:8px}#vs3d .vs-foot .btn{flex:1}
#vs3d .vs-clock{text-align:center}#vs3d .vs-clock b{font:700 52px/1.1 var(--f-num,Oswald,sans-serif);color:#ffe7a3}#vs3d .vs-lead,#vs3d .vs-ask{margin:0;font-size:13.5px;text-align:center}
#vs3d .vs-res{display:flex;gap:8px}#vs3d .vs-res span{flex:1;display:flex;flex-direction:column;align-items:center;padding:8px;border-radius:8px;background:rgba(0,0,0,.35);border:1px solid rgba(217,185,106,.35)}#vs3d .vs-res small{font-size:11px;opacity:.75}#vs3d .vs-res b{font:700 26px/1.2 var(--f-num,Oswald,sans-serif);color:#ffe7a3}
@media (orientation:landscape){#vs3d{flex-direction:row}#vs3d .vs-vid{max-height:none;min-height:0}#vs3d .vs-side{flex:0 0 min(38%,360px);justify-content:center}#vs3d .vs-acts{grid-template-columns:1fr 1fr}#vs3d .vs-log{min-height:0}}
@media (prefers-reduced-motion:reduce){#vs3d{animation:none}}`;document.head.appendChild(st);})();
