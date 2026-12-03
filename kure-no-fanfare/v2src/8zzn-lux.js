/* =========================================================
   上品で高級感のある見た目に（色や配置は変えずに、質感を足す）
   ・金の細線（ヘアライン）と明朝の見出し、紙のような淡い地
   ・ヘッダー: 深緑に金の細線、資金は増えたときに金色にきらりと光りながら数え上がる
   ・月を進めるバー: ゆっくり光が流れる
   ・お知らせ: 上に金の飾り罫、題は明朝
   ・勝った瞬間: 金の箔押し風の文字、月桂樹の飾り、光が一度だけ走る
   ・セリ: 目玉の馬は金の額縁、中原の見立ては朱の印風
   ・大事なお知らせ（目標達成・完成・落札・ご祝儀など）のトーストは金のプレート
   どれも var(--panel) などのテーマ色の上に重ねるので、ダークモードでもそのまま読める
   ========================================================= */
(function(){const st=document.createElement('style');st.textContent=`
:root{--lx-gold:#a8813a;--lx-gold-2:#d9b96a;--lx-gold-3:#7a5a1e;--lx-hair:color-mix(in srgb,#a8813a 38%,transparent);--lx-sheen:rgba(255,248,225,.55);--lx-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 6px 18px -10px rgba(40,30,10,.35)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--lx-gold:#d2ad5e;--lx-gold-2:#f0d692;--lx-gold-3:#9c7a35;--lx-hair:color-mix(in srgb,#d2ad5e 32%,transparent);--lx-sheen:rgba(255,236,180,.18);--lx-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 8px 22px -12px rgba(0,0,0,.7)}}
:root[data-theme="dark"]{--lx-gold:#d2ad5e;--lx-gold-2:#f0d692;--lx-gold-3:#9c7a35;--lx-hair:color-mix(in srgb,#d2ad5e 32%,transparent);--lx-sheen:rgba(255,236,180,.18);--lx-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 8px 22px -12px rgba(0,0,0,.7)}
@keyframes lxSweep{0%{transform:translateX(-120%) skewX(-18deg)}100%{transform:translateX(320%) skewX(-18deg)}}
@keyframes lxGlow{0%,100%{filter:drop-shadow(0 1px 0 rgba(0,0,0,.25))}35%{filter:drop-shadow(0 0 8px rgba(255,220,140,.95)) brightness(1.15)}}
@keyframes lxRise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes lxPlate{0%{opacity:0;transform:translateX(-50%) translateY(-8px) scale(.97)}100%{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}
/* header */
.top{box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--lx-gold-2) 55%,transparent),0 6px 16px -10px rgba(0,0,0,.5)}
.top::after{content:'';position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,var(--lx-gold-2) 20%,#fff3cf 50%,var(--lx-gold-2) 80%,transparent);opacity:.85;pointer-events:none}
.top .hd-t b{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.02em}
.top .hd-money small{letter-spacing:.24em;color:color-mix(in srgb,var(--lx-gold-2) 80%,#fff)}
.top .hd-money b{background:linear-gradient(180deg,#fffaf0 0%,#f6e3ae 55%,#d9b25c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.25))}
.top .hd-money b.lx-up{animation:lxGlow 1.4s ease-out}
.top .countdown{border:1px solid color-mix(in srgb,var(--lx-gold-2) 45%,transparent)}
/* section titles: mincho with a gold rule */
.sec>h2{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.04em;position:relative;padding-bottom:6px}
.sec>h2::after{content:'';position:absolute;left:0;bottom:0;width:48px;height:2px;background:linear-gradient(90deg,var(--lx-gold),var(--lx-gold-2));border-radius:1px}
.sec>h2::before{content:'';position:absolute;left:52px;bottom:0;width:4px;height:2px;background:var(--lx-gold-2);border-radius:1px;opacity:.7}
/* panels and cards: hairline + soft depth */
.panel,.goalcard,.tipcard,.mail,.steps{box-shadow:var(--lx-shadow)}
.panel{border-color:color-mix(in srgb,var(--line) 70%,var(--lx-hair))}
.goalcard{position:relative;border-color:var(--lx-hair);background:linear-gradient(180deg,color-mix(in srgb,var(--lx-gold-2) 7%,var(--panel)),var(--panel))}
.goalcard h3{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.03em}
.goalcard .g .pb i{background:linear-gradient(90deg,var(--lx-gold-3),var(--lx-gold-2),var(--lx-gold));position:relative;overflow:hidden}
.goalcard .g.done .pb i{background:linear-gradient(90deg,var(--lx-gold-3),var(--lx-gold-2))}
.goalcard .g.done .rw{color:var(--lx-gold);font-weight:700}
.mail{border-color:color-mix(in srgb,var(--line) 70%,var(--lx-hair))}
.steps li.now::before{background:linear-gradient(180deg,var(--lx-gold-2),var(--lx-gold));border-color:var(--lx-gold);color:#2a1d05}
/* the advance bar: a slow light passes */
.actbar{position:relative;overflow:hidden;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--lx-gold-2) 45%,transparent),0 10px 24px -12px rgba(0,0,0,.55)}
.actbar::after{content:'';position:absolute;top:0;bottom:0;left:0;width:28%;background:linear-gradient(90deg,transparent,rgba(255,246,214,.22),transparent);animation:lxSweep 5.5s ease-in-out 1.2s infinite;pointer-events:none}
.actbar .ab-txt b{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.04em}
.actbar .ab-cal{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--lx-gold) 50%,transparent)}
.actbar .ab-go{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--lx-gold-2) 55%,transparent)}
.bnav4 .bn-i[aria-current="true"]{position:relative}
.bnav4 .bn-i[aria-current="true"]::before{content:'';position:absolute;top:0;left:50%;width:22px;height:2px;margin-left:-11px;border-radius:2px;background:linear-gradient(90deg,var(--lx-gold-3),var(--lx-gold-2),var(--lx-gold-3))}
/* buttons */
.btn.pri{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--lx-gold-2) 40%,transparent),0 4px 12px -6px rgba(0,0,0,.45);letter-spacing:.04em}
.btn.gold{background:linear-gradient(180deg,#e9cf88,#c49a45 55%,#a87c2c);color:#2a1d05;border:1px solid #8c6620;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 4px 12px -6px rgba(0,0,0,.4);font-weight:700}
/* the event sheet: a gold rule on top, mincho title */
#sheet{position:relative}
#sheet::before{content:'';position:absolute;left:18px;right:18px;top:7px;height:1px;background:linear-gradient(90deg,transparent,var(--lx-gold-2),transparent);opacity:.8;pointer-events:none}
#sheet h2,#sheet h3{font-family:'Shippori Mincho B1',var(--f-disp)}
#sheet .choices .btn,#sheet .evc{transition:transform .12s}
#sheet>*{animation:lxRise .32s ease-out both}
#sheet>*:nth-child(2){animation-delay:.04s}#sheet>*:nth-child(3){animation-delay:.08s}#sheet>*:nth-child(4){animation-delay:.12s}
/* winning: gold foil */
.result-banner.win{position:relative;overflow:hidden;background:radial-gradient(120% 140% at 50% 0%,color-mix(in srgb,var(--lx-gold-2) 26%,var(--panel)),var(--panel) 70%);border:1px solid var(--lx-hair);box-shadow:inset 0 0 0 3px var(--panel),inset 0 0 0 4px var(--lx-hair)}
.result-banner.win .big{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.06em;background:linear-gradient(180deg,var(--lx-gold-2) 0%,var(--lx-gold) 45%,var(--lx-gold-3) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 color-mix(in srgb,var(--panel) 60%,transparent))}
.result-banner.win .big::before,.result-banner.win .big::after{content:'❦';display:inline-block;-webkit-text-fill-color:var(--lx-gold);color:var(--lx-gold);font-size:.62em;vertical-align:.22em;margin:0 .35em;opacity:.85}
.result-banner.win .big::before{transform:scaleX(-1)}
.result-banner.win::after{content:'';position:absolute;top:0;bottom:0;left:0;width:30%;background:linear-gradient(90deg,transparent,var(--lx-sheen),transparent);animation:lxSweep 1.6s ease-out .35s 1 both;pointer-events:none}
#sheet .chip.good{border-color:var(--lx-hair)}
/* the sale */
.lot{box-shadow:var(--lx-shadow)}
.lot .no{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;color:var(--lx-gold)}
.lot.lx-star{border:1px solid var(--lx-gold);box-shadow:inset 0 0 0 3px var(--panel),inset 0 0 0 4px var(--lx-hair),0 10px 26px -14px color-mix(in srgb,var(--lx-gold) 80%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--lx-gold-2) 9%,var(--panel)),var(--panel) 40%)}
.lot .lx-tama{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:3px;font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;font-size:12px;letter-spacing:.12em;color:#2a1d05;background:linear-gradient(180deg,#f0d692,#c99b45);box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}
/* toasts: the important ones become a gold plate */
.toast.lx-plate{background:linear-gradient(180deg,#2b2416,#1b170e);color:#f6e3ae;border:1px solid #a8813a;box-shadow:inset 0 0 0 1px rgba(255,236,180,.12),0 12px 30px -10px rgba(0,0,0,.6);font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.04em;animation:lxPlate .35s ease-out both}
.toast.lx-plate::before{content:'◆ ';color:#d9b96a;font-size:.8em}
@media (prefers-reduced-motion:reduce){.actbar::after,.result-banner.win::after{animation:none;display:none}#sheet>*{animation:none}}`;document.head.appendChild(st);})();
/* gold plate for the important toasts */
toast=(o=>function(s){const r=o.apply(this,arguments);try{const el=document.getElementById('toast');if(el)el.classList.toggle('lx-plate',/目標達成|完成|拡張|落札|ご祝儀|制覇|称号|殿堂|確立|専属|Lv\d/.test(String(s||'')));}catch(e){}return r;})(toast);
/* star lots get a frame (the 目玉 chip from 8zzm becomes a gold tag) */
vSale=(o=>function(){let html=o.apply(this,arguments);try{html=html.replace(/<span class="chip" style="background:#b45309;color:#fff;border-color:#b45309">目玉<\/span>/g,'<span class="lx-tama">目玉</span>');}catch(e){}return html;})(vSale);
render=(o=>function(){const r=o.apply(this,arguments);try{document.querySelectorAll('.lot').forEach(l=>{if(l.querySelector('.lx-tama'))l.classList.add('lx-star');});
    /* the money in the header counts up and glows when it grows */
    const mb=document.querySelector('.top .hd-money b');if(mb&&S){const now=Math.round(S.money),prev=render.lxM;render.lxM=now;
      if(prev!=null&&now>prev&&now-prev>=50&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)){const t0=performance.now(),D=900;mb.classList.remove('lx-up');void mb.offsetWidth;mb.classList.add('lx-up');
        const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);const el=document.querySelector('.top .hd-money b');if(!el)return;el.textContent=yen(Math.round(prev+(now-prev)*e));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}}}catch(e){}return r;})(render);
/* the result card when you win: a gold plaque under the goal photo, the big 1 in gold foil, a gold frame */
showResult=(o=>function(){const RC=UI.race;const r=o.apply(this,arguments);try{const me=RC&&RC.order&&RC.order.find(f=>f.mine);const rc=document.querySelector('#sheet .rcard');
    if(me&&me.pos===1&&rc&&!rc.querySelector('.lx-crown')){const race=RC.race,g=race.grade||'';rc.classList.add('lx-win');
      const t=g==='G1'?`${esc(race.name)}　制覇`:/G2|G3/.test(g)?`${esc(race.name)}　優勝`:'勝利';
      const pic=rc.querySelector('.pic');const html=`<div class="lx-crown ${g==='G1'?'g1':''}"><span class="lx-orn">❦</span><span class="lx-t">${t}</span><span class="lx-orn r">❦</span></div>`;
      if(pic)pic.insertAdjacentHTML('afterend',html);else rc.insertAdjacentHTML('afterbegin',html);}}catch(e){console.error('lux win',e);}return r;})(showResult);
(function(){const st=document.createElement('style');st.textContent=`
.rcard.lx-win{position:relative;box-shadow:0 0 0 1px var(--lx-gold),0 0 0 4px color-mix(in srgb,var(--lx-gold) 18%,transparent),0 18px 40px -18px color-mix(in srgb,var(--lx-gold) 70%,transparent)}
.rcard.lx-win::after{content:'';position:absolute;top:0;bottom:0;left:0;width:26%;background:linear-gradient(90deg,transparent,rgba(255,240,200,.28),transparent);animation:lxSweep 1.8s ease-out .5s 1 both;pointer-events:none;z-index:3}
.lx-crown{position:relative;display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 14px;background:linear-gradient(180deg,#2a2213,#17130b);border-top:1px solid #a8813a;border-bottom:1px solid #a8813a;box-shadow:inset 0 1px 0 rgba(255,236,180,.15),inset 0 -1px 0 rgba(255,236,180,.08)}
.lx-crown .lx-t{font-family:'Shippori Mincho B1',serif;font-weight:800;font-size:clamp(18px,5.6vw,26px);letter-spacing:.14em;background:linear-gradient(180deg,#fff6d6 0%,#f0d692 35%,#c99b45 70%,#8c6620 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.6));white-space:nowrap}
.lx-crown:not(.g1) .lx-t{font-size:clamp(15px,4.6vw,20px)}
.lx-crown .lx-orn{color:#d9b96a;font-size:16px;opacity:.9}.lx-crown .lx-orn:first-child{transform:scaleX(-1)}
.lx-crown::before,.lx-crown::after{content:'';flex:1;max-width:60px;height:1px;background:linear-gradient(90deg,transparent,#d9b96a);order:-1}
.lx-crown::after{order:9;background:linear-gradient(90deg,#d9b96a,transparent)}
.rcard.lx-win .pl .big{background:linear-gradient(180deg,#fff7d6 0%,#f7dc84 38%,#e8b443 68%,#c08a26 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
@media (prefers-reduced-motion:reduce){.rcard.lx-win::after{display:none}}`;document.head.appendChild(st);})();
