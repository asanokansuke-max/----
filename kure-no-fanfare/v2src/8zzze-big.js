/* =========================================================
   大目標: 一頭と一つの重賞を決めて宣言し、本番まで数か月かけて仕上げる
   ・仕上げにかける金額を選ぶ（重賞の1着賞金に応じた額）。効き目は、疲れを抜いて本番を迎えたときに全部出る。疲れていると半分
   ・前哨戦（本番の1〜3か月前に一度使う）で、さらに少し上積み
   ・想定オッズが毎月動く。宿敵になる馬も同じレースを目標にする
   ・本番の前の月、相手陣営の発言にどう返すか。強気に出れば、勝ったときの見返りも負けたときの痛手も大きくなる
   ・勝てば記念グッズの収入（ファンの数しだい）。負けても3着までなら少し入る
   ========================================================= */
const BIGK=[['いつもどおり',0,0],['勝負仕上げ',.03,.8],['社運をかける',.08,1.5]];
const bigCost=(k,g)=>k?Math.max(k===1?100:300,Math.round(g.p*BIGK[k][1]/10)*10):0;
const bigGR=k=>GR.find(g=>g.n===k);
const bigT=g=>{for(let i=1;i<=12;i++)if(M(S.t+i)===g.m)return S.t+i;return S.t+12;};
const bigHorse=()=>S.big&&HZ(S.big.hid);
const bigLive=h=>h&&h.owner==='me'&&['現役','放牧','休養','育成'].includes(h.status);
const bigRace=h=>gradedRace(bigGR(S.big.key));
function bigFits(h,g,t){const a=Y(t)-h.by;return ageOk(g.age,a)&&!(g.sex&&h.sex!=='牝')&&g.surf===h.surf&&rotFit(h,g);}
function bigRival(g,t){return S.rivals.filter(r=>r.status==='現役'&&ageOk(g.age,Y(t)-r.by)&&!(g.sex&&r.sex!=='牝')&&r.surf===g.surf&&Math.abs(r.dist-g.dist)<=700).sort((a,b)=>ability(b,g.dist,g.surf)-ability(a,g.dist,g.surf))[0]||null;}
/* what the papers would quote: same field of imaginary rivals every time, so only real changes move it */
function bigOdds(h,g,riv){const r=gradedRace(g),W=x=>Math.exp(x/3.4),me=W(ability(h,r.dist,r.surf)),rv=riv?W(ability(riv,r.dist,r.surf)):0;let s=me+rv;
  for(let j=0;j<r.n-(riv?2:1);j++)s+=W(r.mean+rdN('o'+g.n+j)*r.sd);
  const od=c=>{const o=Math.max(1.1,.8*s/c);return o<10?Math.round(o*10)/10:Math.min(199,Math.round(o));};return {me:od(me),rv:riv?od(rv):null};}
const odTxt=o=>o==null?'—':o<10?o.toFixed(1):String(o);
/* can he get in? said in plain words */
function bigNeed(h,g){const a=Y(S.big?S.big.t:bigT(g))-h.by,young=g.age==='2'||g.age==='3';if(young?h.cls<2:h.cls<5)return young?'1勝以上':'オープン入り';if(g.abroad&&!canAbroad(h))return '海外の招待（G1勝ち・重賞2勝・ファン5万人のどれか）';const e=entryStatus(h,gradedRace(g));
  if(e.st==='不可')return g.fan?`ファン${g.fan/10000}万人（いま${(h.fans/10000).toFixed(1)}万人）か獲得賞金2億円`:'獲得賞金';if(e.st==='抽選')return '抽選になりそう。賞金を足しておきたい';return '';}
function bigEdge(h){const B=S.big;if(!B)return null;const tired=(h.fat||0)>30,pre=(h.rec||[]).some(x=>x.t<B.t&&B.t-x.t<=3&&x.t>=B.start),k=BIGK[B.k][2]*(tired?.5:1);return{tired,pre,k,v:k+(pre&&!tired?.3:0)};}
raceEdge=(o=>function(f,race){let a=o.apply(this,arguments)||0;try{const B=S.big;if(B&&!B.done&&f.mine&&f.h&&f.h.id===B.hid&&race.key===B.key){B.e=B.e&&B.e.t===S.t?B.e:{...bigEdge(f.h),t:S.t};a+=B.e.v;}}catch(e){console.error('big edge',e);}return a;})(raceEdge);

/* ---------- the card on the stable page ---------- */
function bigSpark(L){if(L.length<2)return '';const v=L.map(x=>Math.log(x.v)),hi=Math.max(...v),lo=Math.min(...v),W=96,H=26,p=v.map((y,i)=>[4+i*(W-8)/(v.length-1),4+(hi-lo<.01?.5:(y-lo)/(hi-lo))*(H-8)]);/* shorter odds = higher on the page */
  const q=p.map(a=>a.map(n=>n.toFixed(1)));return `<svg width="${W}" height="${H}" aria-hidden="true"><polyline points="${q.map(a=>a.join()).join(' ')}" fill="none" stroke="var(--lx-gold,#c9a227)" stroke-width="2" stroke-linejoin="round"/><circle cx="${q[q.length-1][0]}" cy="${q[q.length-1][1]}" r="3" fill="var(--lx-gold,#c9a227)"/></svg>`;}
function bigCard(){if(!S||S.part==null)return '';const B=S.big,h=bigHorse();
  if(!B||B.done&&B.t<S.t){const any=mine().some(x=>['現役','放牧'].includes(x.status)&&x.starts>0);return any?`<button class="bigc none" data-act="bigOpen"><span><b>大目標を決める</b><small>一頭と一つの重賞にかけて、数か月かけて仕上げる</small></span><i>›</i></button>`:'';}
  if(!h)return '';const g=bigGR(B.key),left=B.t-S.t,od=B.odds[B.odds.length-1]||{v:99},pv=B.odds[B.odds.length-2],rv=B.riv&&S.rivals.find(r=>r.id===B.riv),e=bigEdge(h),need=bigLive(h)&&!B.done?bigNeed(h,g):'';
  const entered=S.month&&S.month.orders[h.id]&&S.month.orders[h.id].race&&S.month.orders[h.id].race.key===B.key||S.month&&S.month.orders2&&S.month.orders2[h.id]&&S.month.orders2[h.id].race&&S.month.orders2[h.id].race.key===B.key;
  const ran=B.done;
  return `<div class="bigc on ${left<=0?'now':''}"><div class="bh"><span>大目標</span>${left>0&&!ran?`<button data-act="bigDrop">取りやめる</button>`:''}</div>
   <div class="bm"><div><b>${esc(h.name)}</b><em>${gradeBadge(g.gr)} ${esc(g.n)}</em><small>${M(B.t)}月　${g.course} ${g.surf==='ダ'?'ダート':'芝'}${g.dist}m　1着 ${yen(g.p)}</small></div><div class="bl">${ran?`<strong>${ran.pos||'—'}</strong><span>着</span>`:left>0?`<span>あと</span><strong>${left}</strong><span>か月</span>`:'<strong class="jp">本番</strong>'}</div></div>
   ${ran?'':`<div class="bo"><div><small>想定オッズ</small><b>${odTxt(od.v)}<i>倍</i></b>${pv&&pv.v!==od.v?`<u class="${od.v<pv.v?'up':'dn'}">${od.v<pv.v?'▲支持上昇':'▼支持下降'}</u>`:''}</div>${bigSpark(B.odds)}${rv?`<div class="br"><small>宿敵</small><b class="rn">${esc(rv.name)}</b><small>${odTxt(od.rv)}倍</small></div>`:''}</div>
   <div class="bt2"><span class="${B.k?'y':''}">${BIGK[B.k][0]}</span><span class="${e.pre?'y':''}">${e.pre?'前哨戦を使った':'前哨戦はまだ'}</span><span class="${e.tired?'w':'y'}">${e.tired?'疲れが残っている':'疲れなし'}</span></div>
   ${!bigLive(h)?`<p class="bw">${esc(h.name)}は出走できる状態にない。</p>`:need?`<p class="bw">出走条件：${need}</p>`:''}
   ${left===0?(entered?'<p class="bg">出走登録は済んだ。あとは、その日を待つだけ。</p>':h.status==='現役'?`<button class="btn pri" data-act="bigReg">${esc(g.n)}に出走登録する</button>`:''):left<=3&&e.tired?'<p class="bw">疲れたまま本番を迎えると、仕上げの効き目は半分になる。</p>':''}`}</div>`;}
vStable=(o=>function(){let c='';try{c=bigCard();}catch(e){console.error('big card',e);}return c+o.apply(this,arguments);})(vStable);
ACT.bigReg=()=>{const h=bigHorse();if(!h)return;ACT.reg({hid:h.id});if(racesFor(h).some(r=>r.key===S.big.key)){const b=[...document.querySelectorAll('#sheet [data-act=regRace]')].find(x=>x.dataset.key===S.big.key);if(b&&!b.disabled&&ACT.regRace)ACT.regRace({key:S.big.key});}};
ACT.bigDrop=()=>{const B=S.big,h=bigHorse();openModal(`<h2>大目標を取りやめますか</h2><p class="letter">${h?esc(h.name):''}の${esc(B.key)}への挑戦を白紙に戻します。${bigCost(B.k,bigGR(B.key))?'仕上げにかけた費用は戻りません。':''}</p><div class="choices"><button class="btn" data-act="bigDropOk">取りやめる</button><button class="btn pri" data-act="close">続ける</button></div>`);};
ACT.bigDropOk=()=>{const h=bigHorse();if(h)news(`${h.name}陣営、${S.big.key}への参戦を白紙に`);S.big=null;save();closeModal();render();};

/* ---------- choosing ---------- */
let BSEL={};
ACT.bigOpen=()=>{const L=mine().filter(h=>['現役','放牧'].includes(h.status)&&h.starts>0).sort((a,b)=>bestAb(b)-bestAb(a));if(!L.length)return;BSEL={hid:L[0].id,key:null,k:1};bigDraw();};
function bigList(h){return GR.filter(g=>/^G[123]$/.test(g.gr)&&!gradedRace(g).jump&&!/ジャンプ|大障害/.test(g.n)).map(g=>({g,t:bigT(g)})).filter(x=>bigFits(h,x.g,x.t)).sort((a,b)=>a.t-b.t);}
function bigDraw(){const L=mine().filter(h=>['現役','放牧'].includes(h.status)&&h.starts>0).sort((a,b)=>bestAb(b)-bestAb(a)),h=HZ(BSEL.hid),R0=bigList(h),s=R0.find(x=>x.g.n===BSEL.key);
  const keep=$('#sheet .blist')?$('#sheet .blist').scrollTop:0;
  openModal(`<div class="from-line">一年をかける勝負</div><h2>大目標を決める</h2>
   <div class="bhs">${L.map(x=>`<button data-act="bigH" data-hid="${x.id}" class="${x.id===h.id?'on':''}">${esc(x.name)}</button>`).join('')}</div>
   <div class="blist">${R0.map(({g,t})=>{const rv=bigRival(g,t),o=bigOdds(h,g,rv);return `<button data-act="bigR" data-key="${esc(g.n)}" class="${BSEL.key===g.n?'on':''}"><span class="m">${M(t)}月<small>${t-S.t}か月後</small></span><span class="n">${gradeBadge(g.gr)} ${esc(g.n)}<small>${g.course} ${g.surf==='ダ'?'ダート':'芝'}${g.dist}m　1着 ${yen(g.p)}${g.abroad?`<br>遠征費 ${yen(g.cost)}`:''}</small></span><span class="o">${odTxt(o.me)}<small>倍</small></span></button>`;}).join('')||'<p class="muted">この馬に合う重賞が、この先1年にありません。</p>'}</div>
   ${s?(()=>{const g=s.g,rv=bigRival(g,s.t),nd=bigNeed(h,g);return `<div class="bprep"><b>仕上げ</b>${BIGK.map((b,k)=>{const c=bigCost(k,g);return `<button data-act="bigK" data-k="${k}" class="${BSEL.k===k?'on':''}" ${c>S.money?'disabled':''}>${b[0]}<small>${c?yen(c):'費用なし'}</small></button>`;}).join('')}</div>
     <p class="muted" style="margin:0;font-size:12.5px">${['特別なことはせず、いつもの調整で向かう。','専属の攻め馬手と外厩で、本番に山を合わせる。','最高の獣医とスタッフを揃える。負ければ、かけた額はそのまま消える。'][BSEL.k]}${rv?`　最大の敵は${esc(rv.owner)}の${esc(rv.name)}。`:''}${nd?`<br><span style="color:var(--bad)">出走条件：${nd}</span>`:''}</p>
     <button class="btn pri" data-act="bigGo">${esc(h.name)}の大目標は、${esc(g.n)}だ</button>`;})():'<p class="muted" style="margin:0">倍率は、いまの力で見た想定の単勝オッズ。</p>'}
   <button class="btn" data-act="close">いまは決めない</button>`);const b=$('#sheet .blist');if(b)b.scrollTop=keep;}
ACT.bigH=d=>{BSEL.hid=+d.hid;BSEL.key=null;bigDraw();};ACT.bigR=d=>{BSEL.key=d.key;const g=bigGR(d.key);while(BSEL.k&&bigCost(BSEL.k,g)>S.money)BSEL.k--;bigDraw();};ACT.bigK=d=>{BSEL.k=+d.k;bigDraw();};
ACT.bigGo=()=>{const h=HZ(BSEL.hid),g=bigGR(BSEL.key);if(!h||!g)return;const t=bigT(g),c=bigCost(BSEL.k,g),rv=bigRival(g,t);if(c>S.money){toast('資金が足りない');return;}
  S.money-=c;if(c&&S.rep){S.rep.cost+=c;S.rep.lines.push(`${h.name}の${g.n}に向けた仕上げ　${yen(c)}`);}
  const o=bigOdds(h,g,rv);S.big={hid:h.id,key:g.n,t,k:BSEL.k,cost:c,start:S.t,riv:rv?rv.id:null,odds:[{t:S.t,v:o.me,rv:o.rv}],boast:0};
  news(`${h.name}陣営、「大目標は${g.n}」と宣言`);log(`${h.name}の大目標を${g.n}に定める${c?`（${BIGK[BSEL.k][0]} ${yen(c)}）`:''}`);h.fans=(h.fans||0)+500;if(h.trainer)trust(h.trainer,2);save();try{se('fan');}catch(e){}
  const tn=tnOf(h);openModal(`<div class="bigpaper"><small>${dstr(S.t)}　スポーツ紙の一面</small><h2>${esc(h.name)}<br>${esc(g.n)}へ</h2><p>${esc(S.parent&&S.part!==2?S.parent.name:fName())}オーナーが明言。「この一戦にかけます」</p><div><span>想定 <b>${odTxt(o.me)}倍</b></span>${rv?`<span>宿敵 <b>${esc(rv.name)}</b> ${odTxt(o.rv)}倍</span>`:''}</div></div>
   <p class="letter">${esc(tn)}「${tSay(h,{_:`${g.n}まで、あと${t-S.t}か月。逆算して仕上げます`,togawa:`${g.n}まで、あと${t-S.t}か月か。よし、逆算して仕上げる`})}」</p><button class="btn pri" data-act="bigEnd">本番を目指す</button>`);};
ACT.bigEnd=()=>{closeModal();render();window.scrollTo(0,0);};

/* ---------- month by month ---------- */
beginMonth=(o=>function(){const r=o.apply(this,arguments);try{const B=S&&S.big;if(!B)return r;const h=bigHorse(),g=bigGR(B.key);
   if(B.t<S.t){if(!B.done&&h)news(`${h.name}、大目標の${B.key}は出走せず`);S.big=null;return r;}
   if(!h||['引退','移籍','売却','死亡','繁殖'].includes(h.status)||h.owner!=='me'){S.big=null;return r;}
   let rv=S.rivals.find(x=>x.id===B.riv&&x.status==='現役');if(!rv){rv=bigRival(g,B.t);B.riv=rv?rv.id:null;if(rv)news(`${rv.owner}の${rv.name}、${B.key}へ参戦を表明`);}
   if(rv)rv.target=B.t===S.t?B.key:rv.target===B.key?null:rv.target;
   const p=B.odds[B.odds.length-1],n=bigOdds(h,g,rv);if(!p||p.t!==S.t)B.odds.push({t:S.t,v:n.me,rv:n.rv});B.odds=B.odds.slice(-13);
   if(p&&n.me<p.v*.8)news(`${h.name}、${B.key}の想定オッズが${odTxt(n.me)}倍に上昇`);
   if(B.t===S.t+1&&rv&&!B.eve&&bigLive(h)){B.eve=1;pushEv('bigEve',{hid:h.id,rn:rv.name,ow:rv.owner,race:B.key});}
   if(B.t===S.t&&h.status==='現役'&&!S.inbox.some(e=>e.type==='g1consult'&&e.data.hid===h.id)&&racesFor(h).some(x=>x.key===B.key)&&entryStatus(h,bigRace()).st==='確定')pushEv('g1consult',{hid:h.id,key:B.key});
   }catch(e){console.error('big month',e);}return r;})(beginMonth);
/* the rival runs on the day, whatever else was planned for him */
buildField=(o=>function(race,ents){try{const B=S.big,rv=B&&!B.done&&race.key===B.key&&S.rivals.find(x=>x.id===B.riv);if(rv&&rv.status==='現役'&&rv.fat<=70)rv.target=race.key;}catch(e){}return o.apply(this,arguments);})(buildField);
EV.bigEve={r:d=>{const h=HZ(d.hid);if(!h||!S.big)return null;return{p:'mikuni',from:'三國 透',title:`${d.race}まで、あと1か月`,body:`${d.ow}の${d.rn}陣営が、記者会見でこう話したそうです。\n\n「${h.name}？　いい馬ですね。ただ、${d.race}は${d.rn}のレースになりますよ」\n\n記者が、${fName()}さんの返事を待っています。`,
   ch:['「勝つのは、うちの馬です」（勝てば評判も収入も大きく、負ければ評判が下がる）','「いい勝負をしましょう」']};},
  f:(d,i)=>{const h=HZ(d.hid);if(!S.big||!h)return '';if(i===0){S.big.boast=1;h.fans=(h.fans||0)+3000;news(`${h.name}陣営「勝つのはうちの馬」　${d.race}へ火花`);return `翌朝の一面に、大きな活字が躍った。\n\n『勝つのは、うちの馬です』\n\n${h.name}のファンが増えた。もう、後には引けない。`;}
    if(h.trainer)trust(h.trainer,2);return '静かに答えて、会見場をあとにした。調教師が「馬に集中できます」とうなずいた。';}};

/* ---------- the day itself ---------- */
const bigMe=RC=>{const B=S.big;return B&&RC&&RC.race.key===B.key&&(!B.done||B.done.rc===RC.race.key)?RC.field.find(f=>f.mine&&f.h&&f.h.id===B.hid):null;};
function bigRoad(h){const B=S.big;return (h.rec||[]).filter(x=>x.t>=B.start&&x.t<B.t).slice(0,4).reverse().map(x=>`<li><i>${M(x.t)}月</i>${esc(x.n)}<b>${x.pos}着</b></li>`).join('');}
showRaceDay=(o=>function(){const r=o.apply(this,arguments);try{const RC=UI.race,f=bigMe(RC),hd=$('#sheet .racehead');if(f&&hd&&!$('#sheet .bigday')){const B=S.big,e=bigEdge(f.h);
   hd.insertAdjacentHTML('afterend',`<div class="bigday"><small>大目標の日</small><h3>この日のために、${B.t-B.start}か月。</h3><ol><li><i>${M(B.start)}月</i>${esc(B.key)}を大目標と宣言</li>${bigRoad(f.h)}<li class="t"><i>今日</i>${esc(B.key)}</li></ol><p>${e.tired?'疲れが残っていて、仕上げは万全とはいえない。':B.k||e.pre?`${['','勝負仕上げで、','社運をかけて、'][B.k]}きっちり仕上がった。`:'普段どおりの状態で迎えた。'}${B.boast?'「勝つのは、うちの馬です」と言い切った。':''}</p></div>`);}}catch(e){console.error('big day',e);}return r;})(showRaceDay);
r3dState=(o=>function(d){const r=o.apply(this,arguments);try{const RC=R3D&&R3D.RC;if(RC&&d.phase==='race'&&d.rem!=null&&!RC.bigCall&&d.rem<RC.race.dist*.8){RC.bigCall=1;const f=bigMe(RC);if(f)r3dCall(`${f.name}、${S.big.t-S.big.start}か月前から、この${RC.race.name}だけを見てきました！`);}}catch(e){}return r;})(r3dState);
applyRace=(o=>function(RC){const was=RC.applied;const r=o.apply(this,arguments);try{const B=S.big,f=B&&!B.done&&bigMe(RC);if(f&&!f.out){const g=bigGR(B.key),h=f.h,K={G1:3,G2:1.5,G3:1}[g.gr]||1,base=(200+Math.min(150000,h.fans||0)*.012)*K;
    const inc=f.pos===1?Math.round(base*(B.boast?1.5:1)/10)*10:f.pos<=3?Math.round(base*.25/10)*10:0;
    if(inc){S.money+=inc;if(S.rep){S.rep.income+=inc;S.rep.lines.push(`${h.name}の記念グッズ　${yen(inc)}`);}}
    const rv=RC.order.find(x=>x.rival&&x.h&&x.h.id===B.riv);B.done={pos:f.pos,rc:RC.race.key,inc,rv:rv?{n:rv.name,pos:rv.pos}:null};
    if(f.pos===1){h.fans+=B.boast?12000:6000;S.fame=clamp((S.fame||0)+(B.boast?3:1),0,100);log(`大目標達成。${h.name}、${B.start===B.t?'':`${B.t-B.start}か月かけて`}${B.key}を制す`);if(h.trainer)trust(h.trainer,6);}
    else{if(B.boast&&f.pos>3)S.fame=clamp((S.fame||0)-2,0,100);log(`${h.name}、大目標の${B.key}は${f.pos}着`);}RC.bigRes={...B};}}catch(e){console.error('big done',e);}return r;})(applyRace);
showResult=(o=>function(){const r=o.apply(this,arguments);try{const RC=UI.race,B=RC&&RC.bigRes,ban=$('#sheet .result-banner');if(B&&ban&&!$('#sheet .bigres')){const D=B.done,w=D.pos===1,h=HZ(B.hid);
   ban.insertAdjacentHTML('afterend',`<div class="bigday bigres ${w?'win':''}"><small>大目標　${esc(B.key)}</small><h3>${w?'やり遂げた。':D.pos<=3?'あと少しだった。':'届かなかった。'}</h3><p>${B.t-B.start}か月前、${odTxt(B.odds[0].v)}倍の想定から始まった挑戦は、${D.pos}着で終わった。${D.rv?`宿敵${esc(D.rv.n)}は${D.rv.pos}着。`:''}</p>${B.cost||D.inc?`<div class="bsum">${B.cost?`<span>仕上げの費用<b>${yen(B.cost)}</b></span>`:''}${w?`<span>1着賞金の馬主分<b>${yen(Math.round(bigGR(B.key).p*.8))}</b></span>`:''}${D.inc?`<span>記念グッズ<b>${yen(D.inc)}</b></span>`:''}</div>`:''}${B.boast?`<p>${w?'言い切った言葉が、そのまま見出しになった。':D.pos<=3?'強気の言葉に、恥じない走りだった。':'強気の言葉が、重く残った。'}</p>`:''}</div>`);}}catch(e){console.error('big res',e);}return r;})(showResult);
(function(){const st=document.createElement('style');st.textContent=`
.bigc{display:grid;gap:9px;width:100%;box-sizing:border-box;text-align:left;border-radius:14px;padding:13px 14px;margin-bottom:12px;color:#f4efe2;background:linear-gradient(160deg,#12331f,#0a1a11);border:1px solid rgba(201,162,39,.55)}
.bigc.none{display:flex;align-items:center;cursor:pointer;font:inherit;color:#f4efe2}.bigc.none span{flex:1;display:grid;gap:2px}.bigc.none b{font:800 17px "Shippori Mincho B1",serif}.bigc.none small{font-size:12px;opacity:.8}.bigc.none i{font-style:normal;font-size:22px;color:#e2b93b}
.bigc.now{background:linear-gradient(160deg,#6a1518,#25090b)}
.bigc .bh{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:12px;letter-spacing:.14em;color:#e9c95b}.bigc .bh button{border:0;background:none;color:#f4efe2;opacity:.65;font-size:11.5px;min-height:32px;margin:-8px -4px -8px 0;text-decoration:underline}
.bigc .bm{display:flex;gap:10px;align-items:center}.bigc .bm>div:first-child{flex:1;min-width:0;display:grid;gap:3px}.bigc .bm b{font:800 19px/1.25 "Shippori Mincho B1",serif}.bigc .bm em{font-style:normal;font-weight:700;font-size:14px}.bigc .bm small{font-size:11.5px;opacity:.8}
.bigc .bl{display:flex;align-items:baseline;gap:3px;font-size:12px;white-space:nowrap}.bigc .bl strong{font:700 42px/1 Oswald,sans-serif;color:#ffe08a}.bigc .bl strong.jp{font:900 26px/1 "Shippori Mincho B1",serif}
.bigc .bo{display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.28);border-radius:10px;padding:8px 10px}.bigc .bo small{display:block;font-size:10.5px;opacity:.75}.bigc .bo b{font:700 22px/1.1 Oswald,sans-serif}.bigc .bo b i{font:500 11px sans-serif;margin-left:2px}.bigc .bo b.rn{font:700 13px/1.3 "Zen Kaku Gothic New",sans-serif}.bigc .bo u{display:block;text-decoration:none;font-size:10.5px}.bigc .bo u.up{color:#8fe3ae}.bigc .bo u.dn{color:#ffb0a0}.bigc .br{margin-left:auto;text-align:right;min-width:0}
.bigc .bt2{display:flex;gap:6px;flex-wrap:wrap}.bigc .bt2 span{font-size:11.5px;padding:3px 9px;border-radius:99px;border:1px solid rgba(255,255,255,.3)}.bigc .bt2 .y{border-color:#e2b93b;color:#ffe08a}.bigc .bt2 .w{border-color:#ffb0a0;color:#ffb0a0}
.bigc p{margin:0;font-size:12.5px}.bigc .bw{color:#ffc4b8}.bigc .bg{color:#ffe08a}
.bhs{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.bhs button{flex:none;min-height:40px;padding:0 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:600 13px inherit}.bhs .on,.blist .on,.bprep .on{border-color:#b8901c!important;box-shadow:inset 0 0 0 1px #b8901c;background:color-mix(in srgb,#c9a227 14%,var(--panel))!important}
.blist{display:grid;grid-auto-rows:max-content;gap:6px;max-height:38vh;overflow-y:auto}.blist button{display:flex;align-items:center;gap:10px;text-align:left;min-height:52px;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:inherit}.blist .m{width:48px;font-weight:800;font-size:14px}.blist small{display:block;font-weight:400;font-size:11px;color:var(--muted)}.blist .n{flex:1;min-width:0;font-weight:700;font-size:14px}.blist .o{font:700 18px Oswald,sans-serif;white-space:nowrap}.blist .o small{display:inline}
.bprep{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.bprep>b{grid-column:1/4;font-size:13px}.bprep button{min-height:54px;padding:4px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:700 13px inherit}.bprep small{display:block;font-weight:500;font-size:11.5px;color:var(--muted)}.bprep button:disabled{opacity:.4}
.bigpaper{background:#f6f1e2;color:#17140f;border:1px solid #17140f;padding:12px 14px;display:grid;gap:8px}.bigpaper h2{margin:0;font:900 30px/1.2 "Shippori Mincho B1",serif;color:#b5121b}.bigpaper p{margin:0;font-family:"Shippori Mincho B1",serif}.bigpaper div{display:flex;gap:14px;flex-wrap:wrap;border-top:2px solid #17140f;padding-top:7px;font-size:12.5px}
.bigday{display:grid;gap:7px;border-radius:12px;padding:13px 14px;color:#f4efe2;background:linear-gradient(160deg,#6a1518,#25090b);border:1px solid rgba(226,185,59,.6);margin:8px 0}.bigday small{color:#e9c95b;font-weight:700;letter-spacing:.1em}.bigday h3{margin:0;font:800 21px "Shippori Mincho B1",serif}.bigday p{margin:0;font-size:13px;line-height:1.7}.bigday ol{margin:0;padding:0 0 0 12px;list-style:none;border-left:2px solid rgba(226,185,59,.6);display:grid;gap:4px;font-size:13px}.bigday li i{font-style:normal;display:inline-block;width:42px;color:#e9c95b}.bigday li b{margin-left:8px}.bigday li.t{font-weight:800}
.bigres:not(.win){background:linear-gradient(160deg,#2b3038,#14171b);border-color:rgba(255,255,255,.25)}.bigres.win{background:linear-gradient(160deg,#8a6a12,#3a2b06)}.bigres .bsum{display:grid;gap:3px;font-size:12.5px}.bigres .bsum span{display:flex;justify-content:space-between}`;document.head.appendChild(st);})();
