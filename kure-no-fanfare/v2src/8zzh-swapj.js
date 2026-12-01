/* =========================================================
   主戦で負けが続いたら、調教師が乗り替わりを勧めてくる:
   主戦騎手が乗って3戦続けて4着以下（その間に3着以内なし）だと、調教師から相談。
   調教師は、その馬に合いそうで腕も上の、乗ってくれそうな騎手を一人挙げる。
   「乗り替わる」（主戦が替わる。前の主戦は少し落ち込む）／「次の1戦だけ試す」／「主戦を信じる」（主戦との絆が深まる）
   同じ馬への相談は半年に一度まで
   ========================================================= */
applyRace=(o=>function(RC){const L=(RC&&RC.order||[]).filter(f=>f.mine&&f.h);const r=o.apply(this,arguments);
  try{L.forEach(f=>{const h=f.h;if(!h.mainJ||h.mainJ==='stable'||h.status!=='現役')return;
    if(f.jid!==h.mainJ){return;}
    if(f.pos<=3){h.mjLose=0;return;}
    h.mjLose=(h.mjLose||0)+1;
    if(h.mjLose>=3&&(h.swapAskT==null||S.t-h.swapAskT>=6)&&h.trainer){const cand=swapCand(h,RC.race);if(cand){h.swapAskT=S.t;pushEv('jSwap',{hid:h.id,old:h.mainJ,nj:cand,n:h.mjLose});}}});}catch(e){console.error('jswap',e);}return r;})(applyRace);
function swapCand(h,race){const old=JK(h.mainJ);const rs=racesFor(h);const rc=rs.find(x=>race&&x.surf===race.surf&&Math.abs(x.dist-race.dist)<=400)||rs[0]||race;
  const C=Object.keys(S.jockeys).filter(j=>j!==h.mainJ&&j!=='stable'&&JK(j)&&!(JK(j).ban>S.t)&&!JK(j).retired&&!(typeof jockeyAway==='function'&&jockeyAway(j))&&!(j==='washio'&&S.part===2)&&!(j==='hinata'&&S.br&&S.br.hinataLeft))
    .map(j=>({j,sc:JK(j).sk+(typeof jFit==='function'&&rc?jFit(j,h,rc).v*4:0)})).filter(x=>!old||x.sc>old.sk+1).sort((a,b)=>b.sc-a.sc);
  for(const x of C){try{if(!rc||askJockey(x.j,h,rc)[0])return x.j;}catch(e){}}return null;}
const SWQ={_:{ask:'{h}、ここ{n}戦は{old}騎手で結果が出ていません。{old}騎手が悪いとは言いませんが、流れを変えるために、一度乗り替わりを考えませんか。{nj}騎手なら、この馬に合うと思います。',yes:'わかりました。{nj}騎手に話を通します',try:'では、次の1戦だけ{nj}騎手で試してみましょう',no:'わかりました。{old}騎手で、もう一度いきましょう'},
 togawa:{ask:'{h}は、ここ{n}戦、{old}で結果が出とらん。{old}が悪いとは言わん。だが流れを変えるなら、乗り替わりだ。{nj}なら合う。…どうする',yes:'わかった。{nj}に話を通す',try:'なら、次の一戦だけ{nj}で試す',no:'…そうか。{old}で、もう一回だ'},
 hayase:{ask:'{h}、ここ{n}戦、{old}さんで結果が出てないんです…。{old}さんが悪いわけじゃないんですけど、流れを変えるために、一度乗り替わりってどうでしょう？ {nj}さんなら、この子に合うと思うんです！',yes:'わかりました！ {nj}さんにお願いしてきます',try:'じゃあ、次の1戦だけ{nj}さんで試してみましょう！',no:'わかりました。{old}さんで、もう一回いきましょう！'},
 koyanagi:{ask:'{h}、ここ{n}戦、{old}さんで結果が出ていなくて…。{old}さんのせいだとは思わないんですが、一度、乗り替わりを考えてもいいかもしれません。{nj}さんなら、合うと思います',yes:'わかりました。{nj}さんに話してみます',try:'では、次の1戦だけ{nj}さんで…',no:'わかりました。{old}さんを信じましょう'},
 washio_t:{ask:'{h}、{n}戦続けて{old}でダメだ。乗り替わりだ。{nj}なら合う',yes:'{nj}に話す',try:'一戦だけ{nj}で試す',no:'…好きにしろ。{old}でいく'},
 shibahara:{ask:'{h}、ここ{n}戦は{old}で結果が出てない。{old}が悪いとは言わんが、流れを変えるなら乗り替わりもありだぞ。{nj}なら合うと思う',yes:'よし、{nj}に話を通そう',try:'じゃあ次の一戦だけ、{nj}で試してみるか',no:'わかった。{old}で、もう一丁いこう'},
 kitami:{ask:'{h}は直近{n}戦、{old}騎手で結果が出ていません。騎手の責任とは限りませんが、乗り替わりを提案します。{nj}騎手が適任です',yes:'承知しました。{nj}騎手に依頼します',try:'では次走のみ、{nj}騎手で試します',no:'承知しました。{old}騎手で続けます'}};
const swq=(tr,k,v)=>{const t=(SWQ[TV(tr||'')]||SWQ[tr]||SWQ._)[k]||SWQ._[k];return t.replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:m);};
const jShortS=j=>j==='stable'?'厩舎の若手':(P(j)?P(j).n.split(' ')[0]:'');
EV.jSwap={r:d=>{const h=HZ(d.hid);if(!h||h.status!=='現役'||h.mainJ!==d.old)return null;const tn=P(h.trainer)?P(h.trainer).n.split(' ')[0]:'調教師';const v={h:h.name,n:d.n,old:jShortS(d.old),nj:jShortS(d.nj)};
  return{p:h.trainer,from:who(h.trainer),title:`${h.name}の鞍上`,body:`${tn}「${swq(h.trainer,'ask',v)}」\n\n（${JNAME(d.nj)}：${typeof jTier==='function'?jTier(d.nj):''}・${JK(d.nj).tag||''}）`,
    ch:[`${JNAME(d.nj)}に乗り替わる`,'次の1戦だけ試す',`${JNAME(d.old)}を信じる`]};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';const tn=P(h.trainer)?P(h.trainer).n.split(' ')[0]:'調教師';const v={h:h.name,n:d.n,old:jShortS(d.old),nj:jShortS(d.nj)};h.mjLose=0;
    if(i===0){h.mainJ=d.nj;trust(d.nj,6);trust(d.old,-8);P(d.nj).met=true;log(`${h.name}の主戦が${JNAME(d.old)}から${JNAME(d.nj)}に`);
      return `${tn}「${swq(h.trainer,'yes',v)}」\n\n${h.name}の主戦は、${JNAME(d.nj)}に替わった。${JNAME(d.old)}からは、短いメッセージが届いた。「…わかりました。また乗れる日を待ってます」`;}
    if(i===1){h.trialJ={j:d.nj,back:d.old,until:S.t+2};trust(d.nj,3);trust(d.old,-3);P(d.nj).met=true;
      Object.entries(S.month.orders||{}).forEach(([k,od])=>{if(+k===h.id&&od.type==='race'&&od.j===d.old)od.j=d.nj;});return `${tn}「${swq(h.trainer,'try',v)}」`;}
    trust(d.old,8);h.bond=Math.min(100,(h.bond||0)+3);trust(h.trainer,-1);return `${tn}「${swq(h.trainer,'no',v)}」\n\nそれを聞いた${JNAME(d.old)}から電話があった。「…信じてくれて、ありがとうございます。次は、必ず」`;}};
/* the one-race trial: the next start goes to the trial rider, then the main rider comes back (unless you make the change for good) */
buildField=(o=>function(race,ents){(ents||[]).forEach(e=>{const t=e.h&&e.h.trialJ;if(t&&t.until>S.t&&e.j===t.back){e.j=t.j;t.used=1;}});return o.apply(this,arguments);})(buildField);
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{(RC.order||[]).filter(f=>f.mine&&f.h&&f.h.trialJ&&f.h.trialJ.used).forEach(f=>{const t=f.h.trialJ;delete f.h.trialJ;
    pushEv('jTrial',{hid:f.h.id,j:t.j,back:t.back,pos:f.pos});});}catch(e){}return r;})(applyRace);
beginMonth=(o=>function(first){const r=o.apply(this,arguments);try{racing().forEach(h=>{if(h.trialJ&&S.t>=h.trialJ.until)delete h.trialJ;});}catch(e){}return r;})(beginMonth);
EV.jTrial={r:d=>{const h=HZ(d.hid);if(!h||h.status!=='現役')return null;const tn=P(h.trainer)?P(h.trainer).n.split(' ')[0]:'調教師';
  return{p:h.trainer,from:who(h.trainer),title:`${h.name}、試しの一戦は${d.pos}着`,body:`${JNAME(d.j)}で走った${h.name}は、${d.pos}着だった。${d.pos<=3?'乗り替わりで、流れが変わったようにも見える。':'乗り替わっても、結果は大きく変わらなかった。'}\n\nこのまま${JNAME(d.j)}に主戦を任せるか、${JNAME(d.back)}に戻すか。`,
    ch:[`${JNAME(d.j)}に主戦を任せる`,`${JNAME(d.back)}に戻す`]};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';if(i===0){h.mainJ=d.j;trust(d.j,5);trust(d.back,-5);log(`${h.name}の主戦が${JNAME(d.j)}に`);return `${h.name}の主戦は、${JNAME(d.j)}になった。`;}trust(d.back,4);return `${h.name}の鞍上は、${JNAME(d.back)}に戻る。`;}};
