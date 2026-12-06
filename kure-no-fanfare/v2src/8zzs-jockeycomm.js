/* =========================================================
   騎手とのやりとりを、本物の競馬に近づける
   1) レース後の報告: 検量室の前で、そのレースで実際にあったこと（スタート・位置取り・ペース・直線）を、
      騎手それぞれの口調で話す。これまでの一言（距離・馬場・脚質の気づき）はそのあとに続く
   2) 騎乗依頼はエージェント（騎手の代理人）を通す。返事はエージェントから。断られたときは理由がわかる
      （主戦騎手・厩舎の主戦騎手は、これまでどおり本人と直接）
   3) 重賞に出すと決めたら、その週の追い切りに騎手が乗りに来て、感触を話してくれる。重いと言われたら回避もできる
   4) レースの翌月、騎手からメッセージが届く（勝てばお礼、負ければおわび）。返事の仕方で関係が変わる
   5) すぐには仲良くならない: 騎手の信頼は、あなたの馬に何度も乗ってもらってはじめて深まる
      （乗った回数が少ないうちは、信頼の伸びが小さい）
   ========================================================= */
/* each rider's way of speaking: p=丁寧 c=ぶっきらぼう k=関西 s=〜っす r=ロッシ h=北海道 */
const JREG={washio:'c',ishigami:'c',oba:'k',arai:'s',hayami:'s',rossi:'r',kuroiwa:'h'};
const jreg=id=>JREG[id]||'p';
function jSay(id,parts){const L=parts.filter(Boolean);if(!L.length)return '';let t=L.join('。');
  if(id==='komori')t='あ、あの…'+t;else if(id==='sanada')t='…'+t;return `「${t}」`;}
const JF={
  late:{p:'スタートで出遅れてしまいました',c:'ゲートで出遅れた',k:'ゲートで出遅れてもうた',s:'スタートで出遅れちゃったっす',r:'スタートで遅れちゃった',h:'ゲートで出遅れちまった'},
  逃げ:{p:'ハナに立って、自分のペースで運びました',c:'ハナを切って、こっちのペースで運んだ',k:'ハナ切って、自分のペースで行ったで',s:'ハナ切って、自分のペースで行ったっす',r:'先頭に立って、マイペースで行ったよ',h:'ハナ切って、マイペースで行ったべさ'},
  先行:{p:'{a}番手の好位につけて、流れに乗れました',c:'{a}番手につけた。位置は悪くなかった',k:'{a}番手の好位につけて、ええ位置やった',s:'{a}番手につけて、いい位置だったっす',r:'{a}番手、いいポジションだったよ',h:'{a}番手につけて、いい位置だったべ'},
  差し:{p:'中団の{a}番手で、脚をためました',c:'中団で脚をためた',k:'中団で脚ためたんや',s:'中団で脚ためたっす',r:'真ん中くらいで、脚をためたよ',h:'中団で脚ためたべさ'},
  追込:{p:'後方から、じっくり構えました',c:'後ろでじっと構えた',k:'後ろからじっくり行ったんや',s:'後ろからじっくり行ったっす',r:'後ろで、じっと待ったよ',h:'後ろでじっくり構えたべ'},
  hiF:{p:'ただ、ペースが速くて、前には厳しい流れでした',c:'ペースが速すぎた。前には厳しい流れだ',k:'けど、ペースが速うて前には厳しかったわ',s:'でもペースが速くて、前はきつかったっす',r:'でもペースが速くて、前はきつかったね',h:'したけど、ペースが速くて前はきつかったべ'},
  hiB:{p:'流れが速くなって、展開は向きました',c:'流れが速くなって、展開は向いた',k:'流れが速なって、展開は向いたな',s:'流れが速くなって、展開は向いたっす',r:'ペースが速くなって、展開はよかったよ',h:'流れが速くなって、展開は向いたべさ'},
  loB:{p:'ペースが落ち着いて、前が止まらない流れでした',c:'スローで前が止まらなかった',k:'ペースが落ち着いて、前が止まらへんかった',s:'スローで、前が止まんなかったっす',r:'スローペースで、前が止まらなかったね',h:'スローで前が止まんなかったべ'},
  loF:{p:'楽なペースで運べました',c:'楽なペースだった',k:'楽なペースで行けたわ',s:'楽なペースで行けたっす',r:'ペースは楽だったよ',h:'楽なペースだったべさ'},
  win:{p:'直線で追い出したら、しっかり伸びてくれました',c:'直線、追い出したらしっかり伸びた',k:'直線で追い出したら、ぐんぐん伸びよったわ',s:'直線で追ったら、しっかり伸びてくれたっす',r:'直線で追ったら、ぐーんと伸びたよ',h:'直線で追ったら、しっかり伸びたべさ'},
  close:{p:'直線はよく伸びていますが、勝ち馬にあと{L}届きませんでした',c:'直線は伸びてる。あと{L}、届かなかった',k:'直線はよう伸びとる。あと{L}、届かんかった',s:'直線は伸びてるっす。あと{L}、届かなかったっす',r:'直線は伸びてたよ。あと{L}だった、悔しいね',h:'直線は伸びてるべ。あと{L}届かなかったなあ'},
  block:{p:'直線で前が詰まって、追い出しが遅れました',c:'直線で前が詰まった。追えなかった',k:'直線で前が壁になってもうて、追えへんかった',s:'直線で前が詰まって、追えなかったっす',r:'直線で前がふさがっちゃった',h:'直線で前が詰まっちまったべ'},
  mid:{p:'4コーナーで外を回らされて、直線は伸びきれませんでした',c:'4コーナーで外を回された。直線は伸びきれなかった',k:'4コーナーで外回されてもうて、伸びきれんかった',s:'4コーナーで外回されて、伸びきれなかったっす',r:'4コーナーで外を回って、伸びきれなかった',h:'4コーナーで外回されて、伸びきれなかったべ'},
  far:{p:'直線では、もう余力が残っていませんでした',c:'直線ではもう脚が残ってなかった',k:'直線ではもう脚が残ってへんかった',s:'直線ではもう脚が残ってなかったっす',r:'直線ではもう、力が残ってなかった',h:'直線ではもう脚が残ってなかったべ'},
};
const jf=(id,k,x={})=>{const o=JF[k];if(!o)return '';let t=o[jreg(id)]||o.p;Object.entries(x).forEach(([a,b])=>{t=t.split('{'+a+'}').join(b);});return t;};
/* the first-corner position: the same reckoning the result card uses for 通過 */
function jPass(f,n,dist){const sty=f.used||f.style;const b={逃げ:1,先行:Math.max(2,Math.round(n*.2)),差し:Math.round(n*.55),追込:n-1}[sty]||Math.round(n/2);return clamp(b+Math.round((hash(f.name+'p1')-.5)*2),1,n);}
function jDebrief(f,race,RC){const id=f.jid||'stable',sty=f.used||f.style,front=sty==='逃げ'||sty==='先行',pace=RC&&RC.pace,n=(RC&&RC.field&&RC.field.length)||12;
  const P1=[];if(f.ev==='出遅れ'||f.late)P1.push(jf(id,'late'));
  P1.push(jf(id,sty,{a:jPass(f,n,race.dist)}));
  if(pace==='ハイ')P1.push(jf(id,front?'hiF':'hiB'));else if(pace==='スロー')P1.push(jf(id,front?'loF':'loB'));
  if(f.pos===1)P1.push(jf(id,'win'));else if(f.ev==='不利')P1.push(jf(id,'block'));else if(f.pos<=3)P1.push(jf(id,'close',{L:typeof lenSay==='function'?lenSay(f.gapL):'少し'}));else if(f.pos<=6)P1.push(jf(id,'mid'));else P1.push(jf(id,'far'));
  return jSay(id,P1);}
let JC_RC=null;
applyRace=(o=>function(RC){JC_RC=RC;try{return o.apply(this,arguments);}finally{try{(RC&&RC.order||[]).filter(f=>f.mine&&f.h&&f.jid&&f.jid!=='stable'&&JK(f.jid)&&!f.out).forEach(f=>{S.jmq=S.jmq||[];S.jmq.push({jid:f.jid,hid:f.h.id,pos:f.pos,rn:RC.race.name,g:RC.race.grade||''});});}catch(e){}JC_RC=null;}})(applyRace);
jockeyComment=(o=>function(f,race){const base=o.apply(this,arguments);try{if(f.out)return base;const d=jDebrief(f,race,JC_RC);return d?(d+(base?' '+base:'')):base;}catch(e){console.error('debrief',e);return base;}})(jockeyComment);

/* ---------- 2) the agent ---------- */
const AGENT_OF={kido:'森',hinata:'森',kiryu:'森',komori:'森',mizusawa:'森',tsuji:'森',sanada:'上原',washio:'上原',oba:'上原',ishigami:'上原',hayami:'上原',arai:'上原',kuroiwa:'上原',laval:'上原',rossi:'ベネット',dubois:'ベネット',hamilton:'ベネット'};
const agentOf=id=>AGENT_OF[id]||'森';
function agentText(jid,h,race,ok,msg){if(!jid||jid==='stable'||!JK(jid)||h.mainJ===jid)return null;const tr=TR(h.trainer);if(tr&&tr.jk===jid)return null;
  const a=`エージェント（${agentOf(jid)}）`,jn=JNAME(jid).split(' ')[0];
  if(ok)return `${a}：「${jn}、押さえました。当日はよろしくお願いします」　${JNAME(jid)}：${msg}`;
  if(/日本にいない/.test(msg))return `${a}：「${jn}は、${JK(jid).season[0]}月まで来日しません。来日の予定が決まりましたら、こちらからご連絡します」`;
  if(/先約/.test(msg))return `${a}：「申し訳ありません。その日は、ほかの陣営の馬で先に依頼をいただいていまして」`;
  if(/別のあなたの馬/.test(msg))return `${a}：「その月は、オーナーの別の馬で${jn}を押さえています」`;
  if(/今はあなたの馬には/.test(msg))return `${a}：「申し訳ありません。今はお受けできません」`;
  const ab=ability(h,race.dist,race.surf)-(race.mean||60),t=P(jid).trust,need=JK(jid).need??20;
  if(ab<-3)return `${a}：「正直に申し上げますと、同じ日に勝ち負けになる馬からも依頼が来ていまして、そちらを優先させてください。実績を積まれてから、またお声がけいただければ」`;
  if(t<need*.8)return `${a}：「${jn}とは、まだお付き合いが浅いもので。今回は見送らせてください。何度か乗せていただければ、話は変わると思います」`;
  return `${a}：「今回は、ほかの馬と比べて、そちらを選ばせていただきました。申し訳ありません」`;}
['askJ','regRace'].forEach(k=>{const o=ACT[k];if(!o)return;ACT[k]=function(d){const r=o.apply(this,arguments);try{const rg=UI.reg,h=rg&&HZ(rg.hid),race=h&&racesFor(h).find(x=>x.key===rg.key);const jid=k==='askJ'?d.jid:rg&&rg.j;
    if(h&&race&&jid&&rg.msg&&rg.msg.startsWith(JNAME(jid)+'：')){const msg=rg.msg.slice(JNAME(jid).length+1);const ok=rg.j===jid;const t=agentText(jid,h,race,ok,msg);if(t){rg.msg=t;drawReg();}}}catch(e){console.error('agent',e);}return r;};});

/* ---------- 3) the rider comes to ride the work ---------- */
const JW={
  up:{p:'よく動いていました。息の入りもいいです。いい状態で臨めます',c:'よく動いてた。状態はいい',k:'よう動いとったわ。状態はええで',s:'めっちゃ動いてたっす。状態いいっすよ',r:'すごくいい動きだったよ。状態はいいね',h:'よく動いてたべさ。状態はいいべ'},
  mid:{p:'動きはまずまずです。もうひと息、上がってきてほしいところです',c:'まずまずだ。もうひと息ほしい',k:'まずまずやな。もうひと息ほしいとこや',s:'まずまずっすね。もうひと息ほしいっす',r:'まあまあかな。もう少し上がってほしいね',h:'まずまずだべ。もうひと息ほしいなあ'},
  tired:{p:'正直、少し重い感じがしました。疲れが残っているかもしれません',c:'正直、重い。疲れが抜けてない',k:'正直、ちょっと重いわ。疲れ残っとるんちゃうか',s:'正直、ちょっと重かったっす。疲れ残ってるかもっす',r:'正直、ちょっと重いね。疲れてるかも',h:'正直、ちょっと重いべさ。疲れ残ってるんでないかい'}};
const ACT_regOk0=ACT.regOk;
ACT.regOk=function(){const rg=UI.reg,hid=rg&&rg.hid;const r=ACT_regOk0.apply(this,arguments);try{const h=HZ(hid),od=h&&S.month.orders[h.id];if(!od||od.type!=='race'||!/G1|G2|G3/.test(od.race.grade||''))return r;const j=od.j;if(!j||j==='stable'||!JK(j))return r;
    S.month.jw=S.month.jw||{};if(S.month.jw[h.id])return r;S.month.jw[h.id]=1;
    const m=(h.fat||0)>45||(h.cond||3)<=2?'tired':(h.cond||3)>=4&&(h.fat||0)<=35?'up':'mid';const o=JW[m];trust(j,2);h.bond=Math.min(100,(h.bond||0)+1);
    const line=jSay(j,[o[jreg(j)]||o.p]);
    openModal(`<div class="evhead">${avatar(j,56)}<div><div class="from-line">${esc(od.race.name)}の週・水曜日</div><h2>追い切りに${esc(JNAME(j).split(' ')[0])}が乗った</h2></div></div>
      <div class="letter">朝のトレセン。${esc(JNAME(j))}が、${esc(h.name)}の追い切りに乗りに来た。\n\n下馬して、首すじを軽くたたきながら言った。\n\n${esc(line)}</div>
      <div class="choices"><button class="btn pri" data-act="jwOk">「ありがとう。当日も頼む」</button>${m==='tired'?`<button class="btn" data-act="jwPass" data-hid="${h.id}">今回は回避する</button>`:''}</div>`);}catch(e){console.error('jwork',e);}return r;};
ACT.jwOk=()=>{closeModal();render();};
ACT.jwPass=d=>{const h=HZ(+d.hid);if(h&&S.month.orders[h.id]){const j=S.month.orders[h.id].j;delete S.month.orders[h.id];if(j&&P(j))trust(j,1);}save();closeModal();render();toast('今回は回避して、次に向けて立て直すことにした');};

/* ---------- 4) the message the month after ---------- */
const JM={
  win:{p:'先日はありがとうございました。{h}、本当に強かったです。またよろしくお願いします',c:'この前の{h}、強かった。また乗せろ',k:'こないだはおおきに。{h}、ほんま強かったわ。また頼むで',s:'この前はあざっした！ {h}、マジで強かったっす。また乗せてくださいっす',r:'この前はありがとう！ {h}、最高だったよ。またね',h:'こないだはありがとね。{h}、強かったべさ。また頼むわ'},
  lose:{p:'先日はすみませんでした。{h}は、次はもっとやれるはずです。もう一度チャンスをください',c:'この前は悪かった。{h}は、こんなもんじゃない',k:'こないだはすまんかった。{h}はこんなもんちゃうで。次こそや',s:'この前はすんませんでした。{h}、次はもっとやれるっす',r:'この前は残念だった。ごめんね。{h}は次、もっと走れるよ',h:'こないだはわりかったなあ。{h}は次、もっとやれるべさ'}};
MAILS.jmsg={w:()=>0,mk:d=>{const h=HZ(d.hid);if(!h||!P(d.jid))return null;const w=d.pos===1,o=JM[w?'win':'lose'];const txt=jSay(d.jid,[(o[jreg(d.jid)]||o.p).split('{h}').join(h.name)]);
  return {from:d.jid,subj:w?`${d.rn}のお礼`:`${d.rn}のこと`,hid:h.id,body:`${txt}\n\n${JNAME(d.jid)}`,
    r:w?[['「こちらこそ。最高の騎乗だった」',()=>{trust(d.jid,2);return '既読がついた。しばらくして、短い返事が届いた。';}],['「次も頼む」',()=>{trust(d.jid,3);if(!h.mainJ)h.mainJ=d.jid;return `既読がついた。${h.mainJ===d.jid?`${h.name}の主戦は、${JNAME(d.jid)}になった。`:'すぐに返事が届いた。'}`;}]]
       :[['「気にしないで。次も頼む」',()=>{trust(d.jid,3);return '既読がついた。しばらくして、短い返事が届いた。';}],['「次は結果を出してほしい」',()=>{trust(d.jid,-2);return '既読はついたが、返事はなかった。';}]]};}};
endMonth=(o=>function(){const r=o.apply(this,arguments);try{const Q=S.jmq||[];S.jmq=[];
    /* one message a month at most: a win first, otherwise sometimes a word after a loss */
    const pick1=Q.find(x=>x.pos===1)||(Q.length&&R()<.45?Q.sort((a,b)=>(b.g?1:0)-(a.g?1:0))[0]:null);
    if(pick1&&typeof sendMail==='function')sendMail('jmsg',pick1,true);}catch(e){console.error('jmsg',e);}return r;})(endMonth);

/* ---------- 5) no instant friendship ---------- */
trust=(o=>function(id,d){try{if(d>0&&S&&S.jockeys&&S.jockeys[id]){const n=S.jockeys[id].rides||0;d=d*Math.min(1,.3+n*.1);}}catch(e){}return o.call(this,id,d);})(trust);
/* the riders list in 人脈: one card per rider */
(function(){const st=document.createElement('style');st.textContent=`
.jcards{display:grid;grid-template-columns:1fr;gap:6px}
@media (min-width:640px){.jcards{grid-template-columns:1fr 1fr}}
.jcard{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}
.jcard.unmet{background:transparent}.jcard.unmet .jc-n b{color:var(--muted)}
.jc-b{flex:1;min-width:0;display:grid;gap:2px}
.jc-n{display:flex;align-items:baseline;gap:8px}.jc-n b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jc-t{flex:none;font-size:10.5px;padding:0 6px;border:1px solid var(--line);border-radius:3px;color:var(--muted)}
.jc-m{font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jc-s{display:flex;align-items:center;gap:6px;font-size:11.5px}.jc-l{color:var(--muted)}.jc-r{margin-left:auto;color:var(--muted);white-space:nowrap}`;document.head.appendChild(st);})();
