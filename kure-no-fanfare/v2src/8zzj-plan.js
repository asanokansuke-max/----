/* =========================================================
   作戦会議: 返し馬（G1はパドック）の画面で、レースごとに展開を読んで作戦を立てる。
   ・展開予想: 出走馬を脚質ごとに並べ（人気上位・宿敵に印）、逃げ馬の数からペースを読む。流れ（瞬発力勝負／消耗戦）とコースの特徴も
   ・騎手の見立て: 予想と自分の馬の脚質から、作戦・仕掛けどころをすすめる（当たるとは限らない）
   ・決めること: 作戦（脚質）／コース取り／仕掛けどころ（早めに動く・直線までためる）
   仕掛けどころは、実際の流れに合えば効き、外せば損をする
   ========================================================= */
function paceOdds(F){const nf=F.filter(x=>(x.tac&&x.tac!=='おまかせ'?x.tac:x.style)==='逃げ').length;return nf===0?{スロー:1,ミドル:0,ハイ:0,nf}:nf===1?{スロー:.65,ミドル:.35,ハイ:0,nf}:nf===2?{スロー:0,ミドル:.5,ハイ:.5,nf}:{スロー:0,ミドル:0,ハイ:1,nf};}
const PBQ={ハイ:{逃げ:-2,先行:-.8,差し:.8,追込:1.1},スロー:{逃げ:1.5,先行:.8,差し:-.5,追込:-1.5},ミドル:{逃げ:0,先行:.3,差し:.2,追込:-.3}};
function planFor(RC,f){const F=RC.field,race=RC.race,h=f.h,po=paceOdds(F),cc=courseChar(race),sL=clamp((cc.st-360)/110,-1,2.4);
  const score=t=>{const d=Math.abs(STY.indexOf(t)-STY.indexOf(h.style));let s=d===0?.8:d===1?-.6:-2.5;s+=['スロー','ミドル','ハイ'].reduce((a,p)=>a+po[p]*PBQ[p][t],0);s+={逃げ:2.3,先行:.3,差し:-.3,追込:-1}[t]||0;s+={逃げ:-.55,先行:-.2,差し:.3,追込:.55}[t]*sL;return s;};
  const best=STY.map(t=>({t,s:score(t)})).sort((a,b)=>b.s-a.s)[0];
  const pace=po.ハイ>=.5?'ハイ':po.スロー>=.6?'スロー':'ミドル';const tempo=pace==='スロー'&&race.dist>=1600?'瞬発力勝負':pace==='ハイ'?'消耗戦':'';
  const spurt=tempo==='瞬発力勝負'?'ため':tempo==='消耗戦'?'早め':(cc.long?'ため':cc.short?'早め':'');
  return {po,pace,tempo,best:best.t,spurt,cc};}
function planHTML(RC,f){const F=RC.field,race=RC.race,P0=planFor(RC,f),h=f.h,rv=RC.rivalF;
  const tag=x=>`<span class="pl-h ${x.mine?'me':''} ${x===rv?'rv':''}">${x.no}<b>${esc(x.name.length>7?x.name.slice(0,7)+'…':x.name)}</b>${x.pop<=3?`<i>${x.pop}人気</i>`:''}${x===rv?'<i>宿敵</i>':''}</span>`;
  const st=x=>x.mine?(x.tac&&x.tac!=='おまかせ'?x.tac:x.h.style):x.style;
  const groups=STY.map(s=>`<div class="pl-row"><span class="pl-k">${s}</span><span class="pl-v">${F.filter(x=>st(x)===s).sort((a,b)=>a.pop-b.pop).map(tag).join('')||'<span class="muted">—</span>'}</span></div>`).join('');
  const pw={スロー:18,ミドル:50,ハイ:84}[P0.pace];
  const cnote=P0.cc.long?`${race.course}は直線が長い。後ろからでも届きやすい`:P0.cc.short?`${race.course}は直線が短い。前に行った馬が残りやすい`:`${race.course}は平均的なコース`;
  const hill=P0.cc.hs>=2?`。ゴール前に急坂（パワーと根性が要る）`:'';
  const jn=f.jname?f.jname.split(' ')[0]:'騎手';
  const why=P0.pace==='ハイ'?`逃げたい馬が${P0.po.nf}頭 → 前は速くなりそう`:P0.pace==='スロー'?(P0.po.nf?`逃げ馬は${P0.po.nf}頭だけ → ゆったりした流れ`:'逃げる馬がいない → かなり遅い流れ'):'平均的な流れになりそう';
  const d2=Math.abs(STY.indexOf(P0.best)-STY.indexOf(h.style));
  const tac=P0.best===h.style?`いつもの${h.style}で`:d2>=2?`思い切って${P0.best}に出る手も（いつもは${h.style}。慣れない形なので賭け）`:`今日は${P0.best}で（いつもは${h.style}）`;
  const spt=P0.spurt==='ため'?'直線までためたい':P0.spurt==='早め'?'早めに動いて押し切りたい':'流れを見て';
  const advL=[`流れ：${why}`,`作戦：${tac}`,`仕掛け：${spt}`];
  return `<div class="plan"><div class="pl-hd">展開予想</div>${groups}
    <div class="pl-pace"><span>ペース予想</span><div class="pl-bar"><i style="left:${pw}%"></i></div><b>${P0.pace==='ハイ'?'ハイペース濃厚':P0.pace==='スロー'?'スロー寄り':'ミドル'}</b></div>
    <div class="pl-note">${esc(cnote+hill)}${P0.tempo?`。${P0.tempo==='瞬発力勝負'?'最後は瞬発力勝負になりそう':'最後はスタミナの消耗戦になりそう'}`:''}</div>
    <div class="pl-adv"><b>${esc(jn)}の見立て</b>${advL.map(x=>`<div>・${esc(x)}</div>`).join('')}</div></div>`;}
function planUI(){try{const RC=UI.race;if(!RC)return;RC.field.filter(f=>f.mine&&f.h).forEach(f=>{const g=document.querySelector(`input[name="tac-${f.h.id}"]`);const grp=g&&g.closest('[role="radiogroup"]');if(!grp||document.querySelector(`.plan[data-h="${f.h.id}"]`))return;
    const lab=grp.previousElementSibling&&/作戦/.test(grp.previousElementSibling.textContent||'')&&(grp.previousElementSibling.textContent||'').length<6?grp.previousElementSibling:grp;lab.insertAdjacentHTML('beforebegin',planHTML(RC,f).replace('<div class="plan">',`<div class="plan" data-h="${f.h.id}">`));
    /* the jockey's pick is marked on the tactic buttons */
    const P0=planFor(RC,f);grp.querySelectorAll('label').forEach(l=>{const inp=l.querySelector('input');if(inp&&inp.value===P0.best&&!l.querySelector('.rec'))l.insertAdjacentHTML('beforeend','<span class="rec">おすすめ</span>');});
    /* 仕掛けどころ */
    const after=(grp.nextElementSibling&&grp.nextElementSibling.classList.contains('linebox'))?grp.nextElementSibling:grp;const seg=grp.classList.contains('seggroup');
    const opts=[['','任せる'],['早め','早めに動く'],['ため','直線までためる']];
    after.insertAdjacentHTML('afterend',`<div class="spbox"><div class="ctl-l">仕掛けどころ</div><div class="${grp.className}" role="radiogroup" aria-label="仕掛けどころ">${opts.map(([v,l],k)=>seg?`<label class="seg ${k===0?'on':''}"><input type="radio" name="spt-${f.h.id}" value="${v}" ${k===0?'checked':''}>${l}${v&&v===P0.spurt?'<span class="rec">おすすめ</span>':''}</label>`:`<label><input type="radio" name="spt-${f.h.id}" value="${v}" ${k===0?'checked':''}>${l}${v&&v===P0.spurt?'<span class="rec">おすすめ</span>':''}</label>`).join('')}</div></div>`);
    const ng=document.querySelector(`input[name="spt-${f.h.id}"]`).closest('[role="radiogroup"]');if(seg)ng.addEventListener('change',()=>ng.querySelectorAll('label').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked)));});}catch(e){console.error('planUI',e);}}
showWarmup=(o=>function(){const r=o.apply(this,arguments);setTimeout(planUI,20);setTimeout(planUI,650);return r;})(showWarmup);
showPaddock=(o=>function(){const r=o.apply(this,arguments);setTimeout(planUI,20);setTimeout(planUI,650);return r;})(showPaddock);
ACT.go=(o=>function(){try{const RC=UI.race;if(RC)RC.field.filter(f=>f.mine&&f.h).forEach(f=>{const el=document.querySelector(`input[name="spt-${f.h.id}"]:checked`);f.spurt=el&&el.value?el.value:null;});}catch(e){}return o.apply(this,arguments);})(ACT.go);
/* the spurt choice against the race as it really went */
raceEdge=(o=>function(f,race,fl){let a=o.apply(this,arguments);try{if(f.mine&&f.spurt&&fl){const cc=courseChar(race);
    if(fl.tempo==='消耗戦')a+=f.spurt==='早め'?.7:-.4;else if(fl.tempo==='瞬発力勝負')a+=f.spurt==='ため'?.8:-.5;
    else if(cc.long)a+=f.spurt==='ため'?.3:-.3;else if(cc.short)a+=f.spurt==='早め'?.3:-.3;}}catch(e){}return a;})(raceEdge);
(function(){const st=document.createElement('style');st.textContent=`
.plan{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--panel-2,#f6f4ee);color:var(--ink);display:grid;gap:6px;margin:2px 0 4px}
.plan .pl-hd{font-weight:800;font-size:13px;letter-spacing:.08em}
.plan .pl-row{display:grid;grid-template-columns:3.2em 1fr;gap:6px;align-items:start;font-size:12px}
.plan .pl-k{color:var(--muted);padding-top:3px}
.plan .pl-v{display:flex;flex-wrap:wrap;gap:4px}
.plan .pl-h{display:inline-flex;align-items:center;gap:3px;border:1px solid var(--line);border-radius:999px;padding:2px 8px 2px 6px;background:var(--panel);color:var(--ink);font-size:11.5px;font-variant-numeric:tabular-nums}
.plan .pl-h b{font-weight:600;color:var(--ink)}.plan .pl-h i{font-style:normal;font-size:10px;color:#d97706;margin-left:2px}
.plan .pl-h.me{border-color:#2f8f5b;background:color-mix(in srgb,#2f8f5b 18%,var(--panel))}.plan .pl-h.rv{border-color:#b91c1c}.plan .pl-h.rv i{color:#b91c1c}
.plan .pl-pace{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;font-size:12px}
.plan .pl-bar{position:relative;height:8px;border-radius:4px;background:linear-gradient(90deg,#60a5fa,#a3e635 50%,#f87171)}
.plan .pl-bar i{position:absolute;top:-3px;width:4px;height:14px;margin-left:-2px;background:var(--ink);border-radius:2px}
.plan .pl-note{font-size:12px;color:var(--muted)}
.plan .pl-adv{font-size:12.5px;border-left:3px solid #2f8f5b;padding-left:8px}.plan .pl-adv b{margin-right:4px}
.rec{display:inline-block;margin-left:4px;font-size:9.5px;font-weight:700;color:#fff;background:#b45309;border-radius:4px;padding:0 4px;vertical-align:1px}
.spbox{margin-top:8px}`;document.head.appendChild(st);})();
