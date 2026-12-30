/* =========================================================
   馬どうしの因縁
   一度いい勝負をした相手を馬ごとに覚えておく（S.duel[自分の馬][相手の名]）。
   ・その相手は、次に合うレースでまた出てきやすくなる。毛色も勝負服も同じまま
   ・レース前に対戦成績と前回の結果が出る。3Dでは直線で馬体を併せ、実況も因縁を語る
   ・2度以上戦った相手とは、競り合いになると着差が詰まる
   ========================================================= */
const duelBook=h=>{const D=S.duel||(S.duel={});return D[h.id]||(D[h.id]={});};
const duelRec=(h,f)=>h&&S.duel&&S.duel[h.id]&&S.duel[h.id][f.name]||null;
const duelMg=x=>x==null?'':x<.06?'ハナ差':x<.16?'アタマ差':x<.3?'クビ差':x>=10?'大差':marginStr(x)+'馬身差';
function duelFind(RC){if(!RC||!RC.field)return null;if(RC.duel!==undefined)return RC.duel;let b=null;
  RC.field.filter(f=>f.mine&&f.h).forEach(me=>RC.field.forEach(op=>{if(op.mine||op.out)return;const r=duelRec(me.h,op);if(!r)return;const v=r.n*2+(op.rival?1:0)+(r.last&&S.t-r.last.t<=8?1:0);if(!b||v>b.v)b={v,me,op,n:r.n,w:r.w,rec:r};}));
  return RC.duel=b;}
buildField=(o=>function(race,ents){const fld=o.apply(this,arguments);try{const pool=S.npool||[],lvl=npLevel(race);
   for(const me of fld.filter(f=>f.mine&&f.h)){const B=S.duel&&S.duel[me.h.id];if(!B||race.abroad||race.jump||fld.some(f=>!f.mine&&B[f.name]&&f.nid)||R()>.62)continue;
     const c=Object.values(B).filter(r=>r.id).map(r=>({r,x:pool.find(x=>x.id===r.id)})).filter(v=>v.x&&npFit(v.x,race,lvl)).sort((a,b)=>b.r.n-a.r.n)[0];if(!c)continue;const x=c.x;
     /* he has been growing too: he takes the place of the runner nearest to what he should be by now */
     const want=(x.q+me.base)/2,s=fld.filter(f=>f.npc&&f.nid&&!f.ctry&&!f.marugai&&!!f.fem===(x.sex==='牝')).sort((a,b)=>Math.abs(a.base-want)-Math.abs(b.base-want))[0];if(!s)continue;
     npRefresh(x);x.q=s.base;s.name=x.name;s.nid=x.id;x.style=x.style||s.style;s.style=x.style;}
   fld.forEach(f=>{const x=npOf(f);if(!x)return;if(x.coat)f.coat=x.coat;if(x.silks)f.silks=x.silks;});}catch(e){console.error('duel field',e);}return fld;})(buildField);
flowApply=(o=>function(RC){const first=!RC.flowDone;const r=o.apply(this,arguments);try{const d=first&&RC.flow&&duelFind(RC);
   if(d){RC.flow.duel={a:d.me.no,b:d.op.no,n:d.n,w:d.w};const [hi,lo]=d.me.perf>=d.op.perf?[d.me,d.op]:[d.op,d.me],g=hi.perf-lo.perf;if(d.n>=2&&g>.4&&g<3.2&&R()<.55){lo.perf=hi.perf-g*.3;reorder(RC);}}}catch(e){console.error('duel flow',e);}return r;})(flowApply);
applyRace=(o=>function(RC){const d0=duelFind(RC);const r=o.apply(this,arguments);try{const race=RC.race;
   for(const me of RC.order.filter(f=>f.mine&&f.h&&!f.out)){const B=duelBook(me.h);
     for(const op of RC.order){if(op.mine||op.out||!(op.nid||op.rival))continue;const g=Math.abs((op.gapL||0)-(me.gapL||0)),old=B[op.name];
       if(!old&&!(me.pos<=6&&op.pos<=6&&Math.abs(me.pos-op.pos)<=2&&g<2.2))continue;
       const x=B[op.name]=old||{n:0,w:0,id:op.nid||null,hist:[]},won=me.pos<op.pos;x.n++;if(won)x.w++;x.last={t:S.t,r:race.name,me:me.pos,op:op.pos,g:Math.round(g*100)/100};x.hist.unshift(x.last);x.hist.length=Math.min(6,x.hist.length);
       const np=npOf(op);if(np&&!np.silks&&op.silks)np.silks=op.silks;
       /* a finish people will talk about */
       if(old&&x.n>=3&&me.pos<=2&&op.pos<=2&&g<=.6){me.h.fans=(me.h.fans||0)+3000;S.fame=clamp((S.fame||0)+.5,0,100);news(`【名勝負】${race.name}、${me.name}と${op.name}が${duelMg(g)}の決着。${x.n}度目の対戦`);log(`${race.name}、${op.name}との${x.n}度目の対戦は${duelMg(g)}`);}}
     const K=Object.keys(B);if(K.length>14)K.sort((a,b)=>B[b].n-B[a].n||B[b].last.t-B[a].last.t).slice(14).forEach(k=>delete B[k]);}
  }catch(e){console.error('duel rec',e);}return r;})(applyRace);
const duelScore=(w,n)=>w*2===n?`${w}勝${n-w}敗の五分`:`${w}勝${n-w}敗`;
function duelCard(d){const l=d.rec.last,mw=l.me<l.op;return `<div class="duel"><div class="du-h"><b>${d.n>=2?'因縁の相手':'前にも戦った相手'}</b><small>${d.n+1}度目の対戦</small></div>
  <div class="du-v"><span>${esc(d.me.name)}</span><i>${d.w}<small>−</small>${d.n-d.w}</i><span>${d.op.no}番 ${esc(d.op.name)}</span></div>
  <p>${esc(l.r)}では、${mw?`${esc(d.me.name)}が${duelMg(l.g)}で先着`:`${duelMg(l.g)}で先着された`}（${l.me}着と${l.op}着）。${d.n>=2&&d.w===0?'まだ一度も勝っていない。':d.n>=2&&d.w===d.n?'ここまで負けなし。':''}</p></div>`;}
function duelShow(){try{const RC=UI.race,d=duelFind(RC);if(!d||document.querySelector('#sheet .duel'))return;const hd=document.querySelector('#sheet .racehead');if(!hd)return;const f=document.querySelector('#sheet .fate');if(f)f.remove();hd.insertAdjacentHTML('afterend',duelCard(d));}catch(e){console.error('duel show',e);}}
showRaceDay=(o=>function(){const r=o.apply(this,arguments);duelShow();return r;})(showRaceDay);
showTrackGate=(o=>function(){const r=o.apply(this,arguments);duelShow();return r;})(showTrackGate);
showResult=(o=>function(){const RC=UI.race;const r=o.apply(this,arguments);try{const d=RC&&RC.duel,b=document.querySelector('#sheet .result-banner');
   if(d&&b&&!d.me.out&&!d.op.out&&!document.querySelector('#sheet .duend')){const won=d.me.pos<d.op.pos,n=d.n+1,w=d.w+(won?1:0),g=Math.abs((d.me.gapL||0)-(d.op.gapL||0));
    b.insertAdjacentHTML('afterend',`<div class="duend"><b>${esc(d.op.name)}</b>${won?`に${duelMg(g)}で先着。`:`に${duelMg(g)}で先着された。`}これで${duelScore(w,n)}。${won&&d.w===0&&d.n>=2?'ついに借りを返した。':''}</div>`);}}catch(e){console.error('duel end',e);}return r;})(showResult);
openManage=(o=>function(hid){const r=o.apply(this,arguments);try{const h=HZ(hid),B=h&&S.duel&&S.duel[h.id],L=B?Object.entries(B).filter(([,x])=>x.n>=2).sort((a,b)=>b[1].n-a[1].n).slice(0,3):[],ch=document.querySelector('#sheet .choices');
   if(ch&&L.length)ch.insertAdjacentHTML('beforebegin',`<div class="du-list"><b style="font-size:13px">因縁の相手</b>${L.map(([n,x])=>`<div><span>${esc(n)}</span><b class="num">${x.w}勝${x.n-x.w}敗</b><small>前回 ${esc(x.last.r)} ${x.last.me<x.last.op?'先着':'敗れる'}</small></div>`).join('')}</div>`);}catch(e){}return r;})(openManage);
(function(){const st=document.createElement('style');st.textContent=`
.duel{display:grid;gap:6px;padding:11px 13px;border-radius:12px;background:linear-gradient(100deg,#3a0f14,#1c1d2e);color:#f6ead0;margin:4px 0}
.duel .du-h{display:flex;justify-content:space-between;align-items:baseline}.duel .du-h b{font-size:13px;color:#ffb09d}.duel .du-h small{font-size:12px;opacity:.85}
.duel .du-v{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;font-weight:800;font-size:14.5px}.duel .du-v span:last-child{text-align:right}.duel .du-v i{font:700 24px/1 Oswald,sans-serif;color:#ffe08a}.duel .du-v i small{margin:0 5px;font-size:15px;opacity:.7}
.duel p{margin:0;font-size:12.5px;line-height:1.6;color:#dccfb8}
.duend{margin:6px 0;padding:8px 12px;border-left:4px solid #b0382c;background:rgba(176,56,44,.09);border-radius:0 8px 8px 0;font-size:13.5px;line-height:1.6}
.du-list{display:grid;gap:5px}.du-list div{display:grid;grid-template-columns:1fr auto;gap:0 10px;font-size:13px}.du-list small{grid-column:1/3;font-size:11.5px;color:var(--muted)}`;document.head.appendChild(st);})();
