/* =========================================================
   長く遊ぶための6つ:
   1 牧場の施設: 坂路（若駒の体づくり）・プール（休養中の回復・故障しにくさ）・広い放牧地（子馬の成長と気性）。建てると維持費がかかる
   2 調教メニュー: 調教の月に「坂路（パワー）・ウッド（スタミナ）・プール（疲れを抜く・脚元にやさしい）」を選べる
   3 配合の見通し: 種付けの相談に、生まれてくる仔の距離・成長・気性・相性の見立てを添える
   4 系統の確立: 自分の馬が種牡馬になり、その産駒がG1を3勝すると「○○系」が確立する
   5 専属騎手: 信頼の深まった若手騎手と専属契約。依頼は必ず受け、乗るたびに腕が伸びる（年300万円）
   6 殿堂・記録: 記録の画面に、通算成績・名馬の殿堂・系統・専属騎手をまとめる
   ========================================================= */
/* ---------- 1 牧場の施設 ---------- */
const FAC={slope:{n:'坂路',cost:3000,up:8,d:'若駒（当歳〜育成）のパワーとスピードの伸びが良くなる'},pool:{n:'プール',cost:2000,up:5,d:'休養・放牧中の馬の回復が早くなり、調教で故障しにくくなる'},pasture:{n:'広い放牧地',cost:1500,up:4,d:'子馬がのびのび育ち、気性が穏やかになりやすい'},
  clinic:{n:'診療所・リハビリ棟',cost:6000,up:15,d:'故障しにくくなり、故障しても休養が短くなる'},center:{n:'育成センター（屋内坂路・周回コース）',cost:12000,up:30,d:'1歳・育成馬の能力全体の伸びが良くなる'}};
/* each facility can be built up to Lv3. the next level costs far more */
const FAC_LV=[0,1,4,12],FAC_UP=[0,1,2.2,4],FAC_NAME=['','','（拡張）','（最新設備）'];
const facLv=k=>S&&S.fac&&S.fac[k]?((S.facLv&&S.facLv[k])||1):0;
const facNext=k=>facLv(k)>=3?0:Math.round(FAC[k].cost*FAC_LV[facLv(k)+1]);
const facOn=k=>!!(S.fac&&S.fac[k]);
vFarm=(o=>function(){let html=o.apply(this,arguments);try{const rows=Object.entries(FAC).map(([k,f])=>{const lv=facLv(k),nx=facNext(k);
    const stars=lv?`<span style="color:#b45309;letter-spacing:1px">${'★'.repeat(lv)}${'☆'.repeat(3-lv)}</span>`:'';
    return `<div class="row" style="gap:10px;padding:8px 0;border-bottom:1px dashed var(--line)"><div style="flex:1;min-width:0"><b>${f.n}</b> ${stars}<div class="muted" style="font-size:12.5px">${f.d}${lv>=2?`（効果${lv}倍）`:''}</div><div class="muted" style="font-size:11.5px">${lv?`維持費 月${yen(Math.round(f.up*FAC_UP[lv]))}`:''}${nx?`${lv?'・':''}${lv?'Lv'+(lv+1)+'へ拡張':'建設'} ${yen(nx)}（維持費 月${yen(Math.round(f.up*FAC_UP[lv+1]))}に）`:''}</div></div>${!nx?'<span class="chip good">最大</span>':`<button class="btn sm" data-act="facBuild" data-k="${k}" ${S.money<nx?'disabled':''}>${lv?'拡張':'建てる'}</button>`}</div>`;}).join('');
  html+=`<section class="sec"><h2>牧場の施設<small>${S.part===2&&S.br&&S.br.farm==='support'?'中原牧場（澪）':'中原牧場'}</small></h2><div class="panel">${rows}</div></section>`;}catch(e){}return html;})(vFarm);
ACT.facBuild=d=>{const f=FAC[d.k],nx=f&&facNext(d.k);if(!f||!nx||S.money<nx)return;const lv=facLv(d.k)+1;S.money-=nx;S.fac=S.fac||{};S.facLv=S.facLv||{};if(!S.fac[d.k])S.fac[d.k]=S.t+1;S.facLv[d.k]=lv;log(lv===1?`中原牧場に${f.n}が完成（${yen(nx)}）`:`${f.n}をLv${lv}に拡張（${yen(nx)}）`);try{trust(S.part===2&&S.br&&S.br.farm==='support'?'mio':'nakahara',lv===1?4:2);}catch(e){}save();render();toast(lv===1?`${f.n}が完成した`:`${f.n}がLv${lv}になった`);};
monthlyCost=(o=>function(){let c=o.apply(this,arguments);try{Object.keys(FAC).forEach(k=>{const lv=facLv(k);if(lv)c+=Math.round(FAC[k].up*FAC_UP[lv]);});}catch(e){}return c;})(monthlyCost);
/* ---------- 2 調教メニュー ---------- */
const MENU={slope:['坂路','pow','spd'],wood:['ウッド','sta','guts'],pool:['プール',null,null]};
hCard=(o=>function(h){let s=o.apply(this,arguments);try{const od=S.month&&S.month.orders[h.id];if(h.status==='現役'&&h.mode!=='omakase'&&od&&od.type==='train'){const cur=od.menu||'';
    const ui=`<div class="ctl-l">調教メニュー</div><div class="order-ctl seggroup menug" role="group" aria-label="調教メニュー">${[['','任せる'],['slope','坂路'],['wood','ウッド'],['pool','プール']].map(([k,l])=>`<button class="seg ${cur===k?'on':''}" data-act="menu" data-hid="${h.id}" data-m="${k}">${l}</button>`).join('')}</div><div class="muted menuhint" style="font-size:11.5px;margin:-2px 0 4px">${cur==='slope'?'パワーとスピードを鍛える':cur==='wood'?'スタミナと根性を鍛える':cur==='pool'?'疲れを抜き、脚元にやさしい（伸びは小さい）':'調教師に任せる'}</div>`;
    const i=s.indexOf('data-act="reg"');if(i>0){const j=s.indexOf('</div>',i);if(j>0)s=s.slice(0,j+6)+ui+s.slice(j+6);}}}catch(e){}return s;})(hCard);
ACT.menu=d=>{const h=HZ(+d.hid);const od=h&&S.month.orders[h.id];if(!od||od.type!=='train')return;od.menu=d.m||'';save();render();};
endMonth=(o=>function(){try{for(const h of racing()){const od=S.month.orders[h.id];h.curMenu=od&&od.type==='train'?od.menu||'':'';}}catch(e){}return o.apply(this,arguments);})(endMonth);
tickHorse=(o=>function(h,isMine){const r=o.apply(this,arguments);try{if(!isMine)return r;
    /* menu */
    if(h.curMenu&&MENU[h.curMenu]){const m=MENU[h.curMenu];if(m[1]){[m[1],m[2]].forEach(k=>{if(h.cap&&h.st&&h.cap[k]>h.st[k])h.st[k]+=(h.cap[k]-h.st[k])*.05;});}else{h.fat=Math.max(0,(h.fat||0)-12);}h.curMenu='';}
    /* facilities */
    if(['当歳','1歳','育成'].includes(h.status)&&h.cap&&h.st){if(facOn('slope'))['pow','spd'].forEach(k=>{if(h.cap[k]>h.st[k])h.st[k]+=(h.cap[k]-h.st[k])*.03*facLv('slope');});
      if(facOn('center')&&h.status!=='当歳')STATS.forEach(k=>{if(h.cap[k]>h.st[k])h.st[k]+=(h.cap[k]-h.st[k])*.025*facLv('center');});
      if(facOn('pasture')){STATS.forEach(k=>{if(h.cap[k]>h.st[k])h.st[k]+=(h.cap[k]-h.st[k])*.015*facLv('pasture');});if(h.temper==='気難しい'&&!h.calmed&&R()<.04*facLv('pasture')){h.temper='普通';h.calmed=1;}}}
    if((h.status==='休養'||h.status==='放牧')&&facOn('pool')){h.fat=Math.max(0,(h.fat||0)-8*facLv('pool'));if(h.status==='休養'&&h.rest>1&&R()<.2+.08*facLv('pool'))h.rest--;}
    if(h.status==='休養'&&facOn('clinic')&&h.rest>1&&R()<.15*facLv('clinic'))h.rest--;}catch(e){}return r;})(tickHorse);
injuryRoll=(o=>function(h,mult){return o.call(this,h,(mult==null?1:mult)*((h&&h.owner==='me')?Math.pow(.88,facLv('pool'))*(1-.1*facLv('clinic')):1)*((h&&h.curMenu==='pool')?.6:1));})(injuryRoll);
/* ---------- 3 配合の見通し ---------- */
if(EV.breeding){const r0=EV.breeding.r;EV.breeding.r=d=>{const v=r0(d);if(!v)return v;try{const mr=HZ(d.hid);const lines=d.list.map(x=>{const s=ST(x.id);if(!s)return '';const nk=nick(mr,s);const dist=Math.round(((s.dist*.6+(mr.dist||s.dist)*.4))/200)*200;
      const tp=s.tp==='気難しい'||mr.temper==='気難しい'?'気が強く出やすい':s.tp==='素直'?'素直な仔が多い':'ふつう';
      return `・${s.n}：${s.surf==='ダ'?'ダート':'芝'}の${dist}m前後／成長は${s.g}／気性は${tp}／相性 ${nk>=3?'◎':nk>=1?'○':nk>=-1?'△':'×'}`;}).filter(Boolean);
    return{...v,body:v.body+`\n\n【生まれる仔の見通し】\n${lines.join('\n')}`};}catch(e){return v;}};}
/* ---------- 4 系統の確立 ---------- */
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{const w=RC.order&&RC.order[0];if(w&&RC.race.grade==='G1'){const h=w.h;const sid=h&&h.sire;const s=sid&&ST(sid);if(s&&s.own){S.lines=S.lines||{};const L=S.lines[sid]=S.lines[sid]||{n:s.n,g1:0,est:0};L.g1++;
    if(L.g1>=3&&!L.est){L.est=S.t;S.fame=Math.min(100,(S.fame||0)+3);pushEv('lineEst',{sid,n:s.n,g1:L.g1,by:h.name});}}}}catch(e){}return r;})(applyRace);
EV.lineEst={r:d=>({p:'nakahara',from:'競馬新聞',title:`「${d.n}系」の確立`,body:`${d.by}のG1勝ちで、${d.n}の産駒はG1通算${d.g1}勝。\n\n競馬新聞は「${d.n}系の確立」と大きく書いた。あなたの牧場から出た血が、日本の競馬に一本の流れを作った。\n\n中原「…あんたの馬の血が、これから何代も続いていく。こんなことがあるもんだな」`,ch:['新聞を額に入れて飾る']}),f:()=> '記録の画面の「殿堂」に、系統が刻まれた。'};
/* ---------- 5 専属騎手 ---------- */
const YOUNGJ=['hinata','komori','mizusawa','kiryu','tsuji'];
storyTriggers=(o=>function(first){const r=o.apply(this,arguments);try{if(first||S.contract||S.flags.contractAskT!=null&&S.t-S.flags.contractAskT<12)return r;
  const j=YOUNGJ.find(j=>P(j)&&P(j).met&&P(j).trust>=60&&JK(j)&&!JK(j).retired&&S.horses.some(h=>h.owner==='me'&&h.mainJ===j));if(j&&!S.inbox.some(e=>e.type==='contract')){S.flags.contractAskT=S.t;pushEv('contract',{jid:j});}}catch(e){}return r;})(storyTriggers);
EV.contract={r:d=>{const p=P(d.jid);if(!p||S.contract)return null;return{p:'mikuni',from:'三國 透',title:`${p.n}騎手と、専属契約を`,body:`三國「${p.n.split(' ')[0]}騎手とは、すっかりいい関係ですね。どうでしょう、専属契約を結んでは」\n\n専属にすると、うちの馬の依頼は必ず受けてもらえる。乗るたびに腕も伸びる。契約料は年300万円（月25万円）。\n\n今の腕：${typeof jTier==='function'?jTier(d.jid):''}（${JK(d.jid).tag||''}）`,ch:['専属契約を結ぶ','今はやめておく']};},
  f:(d,i)=>{if(i!==0)return '三國「わかりました。またの機会に」';S.contract=d.jid;S.contractT=S.t;trust(d.jid,10);log(`${P(d.jid).n}と専属契約`);return `${P(d.jid).n}と専属契約を結んだ。\n\n${V(d.jid,'acceptMain',{h:'オーナーの馬'})}`;}};
askJockey=(o=>function(jid,h,race){if(S&&S.contract&&jid===S.contract&&h&&h.owner==='me'&&JK(jid)&&!(JK(jid).ban>S.t)&&!(typeof jockeyAway==='function'&&jockeyAway(jid))){try{if(typeof jBookedElsewhere==='function'&&jBookedElsewhere(jid,h,race))return o.apply(this,arguments);}catch(e){}return [true,'「もちろんです。専属ですから」'];}return o.apply(this,arguments);})(askJockey);
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{if(S.contract)(RC.order||[]).filter(f=>f.mine&&f.jid===S.contract).forEach(()=>{const j=JK(S.contract);j.sk=Math.min((j.cap||88)+4,j.sk+.35);});}catch(e){}return r;})(applyRace);
monthlyCost=(o=>function(){return o.apply(this,arguments)+(S.contract?25:0);})(monthlyCost);
hCard=(o=>function(h){let s=o.apply(this,arguments);try{if(S.contract&&h.mainJ===S.contract&&h.status==='現役')s=s.replace('<div class="row" style="gap:6px;margin-top:4px">','<div class="row" style="gap:6px;margin-top:4px"><span class="chip good">専属騎手</span>');}catch(e){}return s;})(hCard);
/* ---------- 6 殿堂・記録 ---------- */
vBook=(o=>function(){let html=o.apply(this,arguments);try{const M=S.horses.filter(h=>h.owner==='me'||h.everMine);const st=M.reduce((a,h)=>a+(h.starts||0),0),w=M.reduce((a,h)=>a+(h.wins||0),0),g1=M.reduce((a,h)=>a+(h.g1||0),0),gw=M.reduce((a,h)=>a+((h.gw||[]).length),0),earn=M.reduce((a,h)=>a+(h.earn||0),0);
  const best=M.slice().sort((a,b)=>(b.earn||0)-(a.earn||0))[0];const hall=M.filter(h=>(h.g1||0)>=3||(h.earn||0)>=50000);
  const lines=Object.values(S.lines||{}).filter(L=>L.est);const cj=S.contract&&P(S.contract);
  const stat=(k,v)=>`<div class="hl-s"><small>${k}</small><b>${v}</b></div>`;
  html=`<section class="sec"><h2>殿堂・記録</h2><div class="panel"><div class="hl-g">${stat('通算',`${st}戦${w}勝`)}${stat('G1',`${g1}勝`)}${stat('重賞',`${gw}勝`)}${stat('獲得賞金',yen(earn))}</div>
    ${best&&best.earn?`<div class="muted" style="font-size:12.5px;margin-top:6px">最多賞金馬：<b>${esc(best.name)}</b>（${yen(best.earn)}・${best.starts}戦${best.wins}勝）</div>`:''}
    <h3 class="h3" style="margin-top:10px">名馬の殿堂<small class="muted">（G1を3勝、または獲得賞金5億円）</small></h3>${hall.length?hall.map(h=>`<div class="row" style="gap:8px;padding:4px 0">${horseSVG(h,30)}<b>${esc(h.name)}</b><span class="muted" style="font-size:12px">${h.starts}戦${h.wins}勝・G1 ${h.g1}勝・${yen(h.earn||0)}</span></div>`).join(''):'<div class="muted" style="font-size:12.5px">まだいない</div>'}
    <h3 class="h3" style="margin-top:10px">確立した系統</h3>${lines.length?lines.map(L=>`<div><b>${esc(L.n)}系</b> <span class="muted" style="font-size:12px">産駒G1 ${L.g1}勝</span></div>`).join(''):'<div class="muted" style="font-size:12.5px">まだない（自分の種牡馬の産駒がG1を3勝すると確立）</div>'}
    ${cj?`<h3 class="h3" style="margin-top:10px">専属騎手</h3><div>${esc(cj.n)}<span class="muted" style="font-size:12px">（${typeof jTier==='function'?jTier(S.contract):''}・契約${Math.max(1,Math.ceil((S.t-(S.contractT||S.t))/12))}年目）</span></div>`:''}</div></section>`+html;}catch(e){console.error('hall',e);}return html;})(vBook);
(function(){const st=document.createElement('style');st.textContent=`.hl-g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.hl-s{background:var(--panel-2);border-radius:8px;padding:6px 8px;display:grid}.hl-s small{font-size:10.5px;color:var(--muted)}.hl-s b{font-size:14px}@media(max-width:420px){.hl-g{grid-template-columns:repeat(2,1fr)}}`;document.head.appendChild(st);})();
