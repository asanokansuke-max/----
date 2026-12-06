/* =========================================================
   落ち着いた上品さ（飾りは足さず、明朝の見出しと細い金の線だけ）
   ・ヘッダーの下に細い金の線。資金は増えたときに数え上がる
   ・見出しは明朝に短い金の線。カードは影を落とさず細い線で
   ・勝ったとき: 写真の下に「〇〇　制覇」の帯（明朝・金の文字）
   ・セリ: 目玉の馬は細い金の枠と小さな札
   ========================================================= */
(function(){const st=document.createElement('style');st.textContent=`
:root{--lx-gold:#a8813a;--lx-gold-2:#c9a65e;--lx-gold-3:#7a5a1e;--lx-hair:color-mix(in srgb,#a8813a 30%,transparent);--lx-shadow:0 1px 2px rgba(0,0,0,.05)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--lx-gold:#c9a65e;--lx-gold-2:#d9bd7e;--lx-gold-3:#8c6e33;--lx-hair:color-mix(in srgb,#c9a65e 26%,transparent);--lx-shadow:none}}
:root[data-theme="dark"]{--lx-gold:#c9a65e;--lx-gold-2:#d9bd7e;--lx-gold-3:#8c6e33;--lx-hair:color-mix(in srgb,#c9a65e 26%,transparent);--lx-shadow:none}
/* header: one thin gold line, the money in a plain warm colour */
.top{box-shadow:inset 0 -1px 0 var(--lx-hair)}
.top .hd-t b{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.02em}
.top .hd-money small{letter-spacing:.2em;opacity:.75}
.top .hd-money b{color:#f3e2b6}
/* section titles: mincho, a short thin rule */
.sec>h2{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.04em;position:relative;padding-bottom:6px}
.sec>h2::after{content:'';position:absolute;left:0;bottom:0;width:28px;height:1px;background:var(--lx-gold)}
/* panels: flat, hairline */
.panel,.goalcard,.tipcard,.mail,.steps,.lot{box-shadow:var(--lx-shadow)}
.goalcard h3{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.03em}
.goalcard .g .pb i,.goalcard .g.done .pb i{background:var(--lx-gold)}
.goalcard .g.done .rw{color:var(--lx-gold);font-weight:700}
.steps li.now::before{background:var(--lx-gold);border-color:var(--lx-gold);color:#fff}
.actbar .ab-txt b{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.04em}
.bnav4 .bn-i[aria-current="true"]{position:relative}
.bnav4 .bn-i[aria-current="true"]::before{content:'';position:absolute;top:0;left:50%;width:20px;height:2px;margin-left:-10px;background:var(--lx-gold)}
.steps{padding:6px 4px}.steps li::before{width:15px;height:15px;font-size:10px}
.actbar{background:var(--turf-2);box-shadow:none}.actbar.warn{background:var(--accent)}.actbar.race{background:#1a4fa0}
.btn.gold{background:var(--lx-gold);color:#fff;border:1px solid var(--lx-gold-3);font-weight:700}
/* the event sheet: mincho titles */
#sheet h2,#sheet h3{font-family:'Shippori Mincho B1',var(--f-disp)}
/* winning: the big word in mincho, gold, nothing else */
.result-banner.win .big{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;letter-spacing:.06em;color:var(--lx-gold)}
/* the sale: a star lot gets a thin gold frame and a small tag */
.lot .no{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;color:var(--lx-gold)}
.lot.lx-star{border:1px solid var(--lx-gold)}
.lot .lx-tama{display:inline-block;margin-left:6px;padding:0 6px;border:1px solid var(--lx-gold);border-radius:3px;font-weight:700;font-size:11px;letter-spacing:.1em;color:var(--lx-gold)}`;document.head.appendChild(st);})();
/* gold plate for the important toasts */

/* star lots get a frame (the 目玉 chip from 8zzm becomes a gold tag) */
vSale=(o=>function(){let html=o.apply(this,arguments);try{html=html.replace(/<span class="chip" style="background:#b45309;color:#fff;border-color:#b45309">目玉<\/span>/g,'<span class="lx-tama">目玉</span>');}catch(e){}return html;})(vSale);
render=(o=>function(){const r=o.apply(this,arguments);try{document.querySelectorAll('.lot').forEach(l=>{if(l.querySelector('.lx-tama'))l.classList.add('lx-star');});
    /* the money in the header counts up and glows when it grows */
    const mb=document.querySelector('.top .hd-money b');if(mb&&S){const now=Math.round(S.money),prev=render.lxM;render.lxM=now;
      if(prev!=null&&now>prev&&now-prev>=50&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)){const t0=performance.now(),D=900;
        const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);const el=document.querySelector('.top .hd-money b');if(!el)return;el.textContent=yen(Math.round(prev+(now-prev)*e));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}}}catch(e){}return r;})(render);
/* the result card when you win: a gold plaque under the goal photo, the big 1 in gold foil, a gold frame */
showResult=(o=>function(){const RC=UI.race;const r=o.apply(this,arguments);try{const me=RC&&RC.order&&RC.order.find(f=>f.mine);const rc=document.querySelector('#sheet .rcard');
    if(me&&me.pos===1&&rc&&!rc.querySelector('.lx-crown')){const race=RC.race,g=race.grade||'';rc.classList.add('lx-win');
      const t=g==='G1'?`${esc(race.name)}　制覇`:/G2|G3/.test(g)?`${esc(race.name)}　優勝`:'勝利';
      const pic=rc.querySelector('.pic');const html=`<div class="lx-crown ${g==='G1'?'g1':''}"><span class="lx-t">${t}</span></div>`;
      if(pic)pic.insertAdjacentHTML('afterend',html);else rc.insertAdjacentHTML('afterbegin',html);}}catch(e){console.error('lux win',e);}return r;})(showResult);
(function(){const st=document.createElement('style');st.textContent=`
.rcard.lx-win{box-shadow:0 0 0 1px var(--lx-gold)}
.lx-crown{display:flex;align-items:center;justify-content:center;gap:12px;padding:10px 14px;background:#14110b;border-top:1px solid var(--lx-hair);border-bottom:1px solid var(--lx-hair)}
.lx-crown .lx-t{font-family:'Shippori Mincho B1',serif;font-weight:800;font-size:clamp(17px,5vw,23px);letter-spacing:.16em;color:#e6cf97;white-space:nowrap}
.lx-crown:not(.g1) .lx-t{font-size:clamp(15px,4.4vw,19px)}
.lx-crown::before,.lx-crown::after{content:'';flex:1;max-width:48px;height:1px;background:color-mix(in srgb,#e6cf97 50%,transparent)}
.rcard.lx-win .pl .big{color:var(--lx-gold-2)}`;document.head.appendChild(st);})();
