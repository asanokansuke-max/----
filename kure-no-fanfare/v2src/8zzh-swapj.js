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
    if(h.mjLose>=4&&(h.swapAskT==null||S.t-h.swapAskT>=12)&&!(h.trustMainT!=null&&S.t-h.trustMainT<18)&&jChgOk()&&h.trainer){const last=(h.rec||[]).slice(0,4);const avg=last.reduce((a,x)=>a+x.pos,0)/Math.max(1,last.length);const able=ability(h,RC.race.dist,RC.race.surf)>=RC.race.mean-1;
      if(avg>=6&&able&&R()<.6){const cand=swapCand(h,RC.race);if(cand){h.swapAskT=S.t;S.flags.jChgT=S.t;pushEv('jSwap',{hid:h.id,old:h.mainJ,nj:cand,n:h.mjLose});}}}});}catch(e){console.error('jswap',e);}return r;})(applyRace);
function swapCand(h,race){const old=JK(h.mainJ);const rs=racesFor(h);const rc=rs.find(x=>race&&x.surf===race.surf&&Math.abs(x.dist-race.dist)<=400)||rs[0]||race;
  const C=Object.keys(S.jockeys).filter(j=>j!==h.mainJ&&j!=='stable'&&JK(j)&&!(JK(j).ban>S.t)&&!JK(j).retired&&!(typeof jockeyAway==='function'&&jockeyAway(j))&&!(j==='washio'&&S.part===2)&&!(j==='hinata'&&S.br&&S.br.hinataLeft))
    .map(j=>({j,sc:JK(j).sk+(typeof jFit==='function'&&rc?jFit(j,h,rc).v*4:0)})).filter(x=>!old||x.sc>old.sk+1).sort((a,b)=>b.sc-a.sc);
  for(const x of C){try{if(!rc||askViaTrainer(x.j,h,rc)[0])return x.j;}catch(e){}}return null;}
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
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';const tn=P(h.trainer)?P(h.trainer).n.split(' ')[0]:'調教師';const v={h:h.name,n:d.n,old:jShortS(d.old),nj:jShortS(d.nj)};h.mjLose=0;if(i===2)h.trustMainT=S.t;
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
/* ---------- 勝っているからこそ、もっと上の騎手に: 重賞を勝つか G1 で3着以内に来たとき、主戦が一流未満なら、一流騎手への乗り替わりを勧める ----------
   「乗り替わる」／「G1だけ任せる」（G1のときだけその騎手、ほかは主戦のまま）／「主戦を信じる」 */
Object.assign(SWQ._,{up:'{h}、ここまで来ました。これから大きいところを狙うなら、鞍上も一段上を考えたい。{nj}騎手が乗ってくれるそうです。{old}騎手には、ここまでよく乗ってもらいましたが',upYes:'わかりました。{nj}騎手に正式にお願いします',upBig:'では、G1だけ{nj}騎手で。ふだんは{old}騎手に任せます',upNo:'わかりました。{old}騎手と一緒に、上を目指しましょう'});
Object.assign(SWQ.togawa,{up:'{h}は、ここまで来た。これから大きいところを獲りに行くなら、鞍上も一段上だ。{nj}が乗ると言っとる。{old}はよう乗ってくれたが…どうする',upYes:'わかった。{nj}に頼む',upBig:'なら、G1だけ{nj}だ。ふだんは{old}でいい',upNo:'…そうか。{old}と一緒に上を獲る。それも筋だ'});
Object.assign(SWQ.hayase,{up:'{h}、ついにここまで来ましたね！ これから大きいところを狙うなら、鞍上も一段上を考えたいんです。{nj}さんが乗ってくれるって！ {old}さんには、ここまで本当によく乗ってもらったんですけど…',upYes:'わかりました！ {nj}さんに正式にお願いします',upBig:'じゃあ、G1だけ{nj}さんで。ふだんは{old}さんにお願いします！',upNo:'わかりました。{old}さんと一緒に、てっぺん目指しましょう！'});
Object.assign(SWQ.koyanagi,{up:'{h}、ここまで来てくれました。これから大きいところを狙うなら、鞍上も…一段上を考えたほうがいいかもしれません。{nj}さんが乗ってくれるそうです。{old}さんには申し訳ないんですが',upYes:'わかりました。{nj}さんにお願いします',upBig:'では、G1だけ{nj}さんで…。ふだんは{old}さんに',upNo:'わかりました。{old}さんと一緒に、上を目指します'});
Object.assign(SWQ.washio_t,{up:'{h}は上に行ける。なら鞍上も上だ。{nj}が乗る',upYes:'{nj}に頼む',upBig:'G1だけ{nj}だ',upNo:'…{old}でいくのか。好きにしろ'});
Object.assign(SWQ.shibahara,{up:'{h}、ここまで来たな。大きいところを獲りに行くなら、鞍上も一段上を考えたい。{nj}が乗ってくれるそうだ。{old}はよく乗ってくれたがな',upYes:'よし、{nj}に頼もう',upBig:'じゃあG1だけ{nj}でいこう。ふだんは{old}だ',upNo:'わかった。{old}と一緒に上を目指そう'});
Object.assign(SWQ.kitami,{up:'{h}はG1を狙える段階に来ました。鞍上の格上げを提案します。{nj}騎手の了承は取れています',upYes:'承知しました。{nj}騎手に依頼します',upBig:'では、G1のみ{nj}騎手で。それ以外は{old}騎手で続けます',upNo:'承知しました。{old}騎手で上を目指します'});
function upCand(h,race){const old=JK(h.mainJ);if(!old||old.sk>=84)return null;const C=Object.keys(S.jockeys).filter(j=>j!==h.mainJ&&j!=='stable'&&JK(j)&&JK(j).sk>=Math.max(86,old.sk+8)&&!(JK(j).ban>S.t)&&!JK(j).retired&&!(typeof jockeyAway==='function'&&jockeyAway(j))&&!(j==='washio'&&S.part===2)).sort((a,b)=>JK(b).sk-JK(a).sk);
  for(const j of C){try{if(askViaTrainer(j,h,race)[0])return j;}catch(e){}}return null;}
applyRace=(o=>function(RC){const L=(RC&&RC.order||[]).filter(f=>f.mine&&f.h);const r=o.apply(this,arguments);try{const race=RC.race;
  L.forEach(f=>{const h=f.h;if(!h.mainJ||h.mainJ==='stable'||h.status!=='現役'||!h.trainer)return;const good=(race.grade==='G2'&&f.pos===1)||(race.grade==='G1'&&f.pos<=3);if(!good)return;
    if(h.upAsked||!jChgOk()||(h.trustMainT!=null&&S.t-h.trustMainT<18)||R()>.5)return;const nj=upCand(h,race);if(!nj)return;h.upAsked=1;S.flags.jChgT=S.t;pushEv('jUp',{hid:h.id,old:h.mainJ,nj,race:race.name,pos:f.pos});});}catch(e){console.error('jup',e);}return r;})(applyRace);
EV.jUp={r:d=>{const h=HZ(d.hid);if(!h||h.status!=='現役'||h.mainJ!==d.old)return null;const tn=P(h.trainer)?P(h.trainer).n.split(' ')[0]:'調教師';const v={h:h.name,old:jShortS(d.old),nj:jShortS(d.nj)};
  return{p:h.trainer,from:who(h.trainer),title:`${h.name}の鞍上を、一段上に`,body:`${d.race}${d.pos===1?'を勝った':`で${d.pos}着に来た`}${h.name}。${tn}から相談があった。\n\n${tn}「${swq(h.trainer,'up',v)}」\n\n（${JNAME(d.nj)}：${typeof jTier==='function'?jTier(d.nj):''}・${JK(d.nj).tag||''}）`,
    ch:[`${JNAME(d.nj)}に乗り替わる`,'G1だけ任せる',`${JNAME(d.old)}を信じる`]};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';const tn=P(h.trainer)?P(h.trainer).n.split(' ')[0]:'調教師';const v={h:h.name,old:jShortS(d.old),nj:jShortS(d.nj)};P(d.nj).met=true;
    if(i===0){h.mainJ=d.nj;delete h.bigJ;trust(d.nj,6);trust(d.old,-6);log(`${h.name}の主戦が${JNAME(d.old)}から${JNAME(d.nj)}に`);
      return `${tn}「${swq(h.trainer,'upYes',v)}」\n\n${JNAME(d.old)}からは「…悔しいですけど、仕方ないです。この馬が大きいところを獲るのを、応援してます」とメッセージが届いた。`;}
    if(i===1){h.bigJ=d.nj;trust(d.nj,4);trust(d.old,-2);return `${tn}「${swq(h.trainer,'upBig',v)}」\n\nこれからは、G1のときだけ${JNAME(d.nj)}が乗る。`;}
    trust(d.old,10);h.bond=Math.min(100,(h.bond||0)+4);trust(h.trainer,-1);h.trustMainT=S.t;return `${tn}「${swq(h.trainer,'upNo',v)}」\n\nそれを知った${JNAME(d.old)}は、しばらく言葉が出なかったという。「…この馬で、必ずG1を獲ります」`;}};
/* G1 only: the big-race rider takes the G1 rides, the main rider the rest */
buildField=(o=>function(race,ents){try{if(race&&race.grade==='G1')(ents||[]).forEach(e=>{const b=e.h&&e.h.bigJ;if(b&&e.j===e.h.mainJ&&JK(b)&&!(JK(b).ban>S.t)&&!(typeof jockeyAway==='function'&&jockeyAway(b))&&!(ents||[]).some(x=>x!==e&&x.j===b))e.j=b;});}catch(e){}return o.apply(this,arguments);})(buildField);
hCard=(o=>function(h){let s=o.apply(this,arguments);try{if(h.bigJ&&h.status==='現役')s=s.replace('<div class="row" style="gap:6px;margin-top:4px">',`<div class="row" style="gap:6px;margin-top:4px"><span class="chip">G1は${esc(jShortS(h.bigJ))}</span>`);}catch(e){}return s;})(hCard);
/* asking a jockey you haven't met yet, through the trainer: the usual yardstick (trust, standing, the horse), without the "not met" refusal;
   if he says yes, you have met him */
function askViaTrainer(j,h,race){const p=P(j);if(!p)return [false,''];const m=p.met;p.met=true;let r;try{r=askJockey(j,h,race);}finally{p.met=m;}return r;}
ACT.askJ=(o=>function(d){const p=P(d.jid);if(!p||p.met||jockeysAvail().includes(d.jid))return o.apply(this,arguments);const m=p.met;p.met=true;let r;try{r=o.apply(this,arguments);}finally{const rg=UI.reg;p.met=(rg&&rg.j===d.jid)?true:m;}return r;})(ACT.askJ);

/* across the whole stable: one rider-change talk at most every four months */
function jChgOk(){return S.flags.jChgT==null||S.t-S.flags.jChgT>=4;}
/* ---------- 騎乗停止: 主戦を何頭も任せていた騎手なら、全頭の代わりを決める ----------
   知らせで選んだ代わりは、知らせに名前が出た馬に。ほかの馬は、調教師がそれぞれ空いている騎手を探す（なるべく別々の騎手に）。
   「調教師に任せる」を選んだときも、厩舎の若手ではなく、調教師が探す */
function banPick(h,banned,used){const rs=racesFor(h);const rc=rs.find(r=>!r.g)||rs[0];const C=Object.keys(S.jockeys).filter(j=>j!==banned&&j!=='stable'&&JK(j)&&!(JK(j).ban>S.t)&&!JK(j).retired&&!(typeof jockeyAway==='function'&&jockeyAway(j))&&!(j==='washio'&&S.part===2)&&!(j==='hinata'&&S.br&&S.br.hinataLeft))
    .sort((a,b)=>(used.has(a)?1:0)-(used.has(b)?1:0)||(JK(b).sk+(typeof jFit==='function'&&rc?jFit(b,h,rc).v*4:0))-(JK(a).sk+(typeof jFit==='function'&&rc?jFit(a,h,rc).v*4:0)));
  for(const j of C){try{if(!rc||askViaTrainer(j,h,rc)[0])return j;}catch(e){}}return 'stable';}
if(EV.ban){const b1=EV.ban;EV.ban={...b1,r:d=>{const others0=racing().filter(h=>h.mainJ===d.jid);if(!d.hid&&others0.length)d.hid=others0[0].id;const v=b1.r(d);if(!v)return v;
    const others=racing().filter(h=>h.mainJ===d.jid&&h.id!==d.hid);d.others=others.map(h=>h.id);
    const body=v.body+(others.length?`\n\n${P(d.jid).n.split(' ')[0]}騎手は、ほかに${others.map(h=>h.name).join('・')}の主戦でもあります。そちらは、調教師がそれぞれ代わりの騎手を探します。`:'');
    const ch=v.ch.slice();const k=(d.subs||[]).length;if(ch[k]==='厩舎に任せる')ch[k]='調教師に任せる';return {...v,body,ch};},
  f:(d,i)=>{let out=b1.f(d,i);try{const mo=d.mo||2,subs=d.subs||[],used=new Set();const main=d.hid&&HZ(d.hid);
    if(main&&i===subs.length){const j=banPick(main,d.jid,used);main.subJ={j,until:S.t+mo,back:d.jid};used.add(j);if(j!=='stable')P(j).met=true;Object.entries(S.month.orders||{}).forEach(([k,o])=>{if(+k===main.id&&o.type==='race'&&o.j===d.jid)o.j=j;});
      out=`${main.name}は、調教師が${JNAME(j)}騎手に頼んだ。`;}
    else if(main&&main.subJ)used.add(main.subJ.j);
    const lines=[];(d.others||[]).map(HZ).filter(h=>h&&h.mainJ===d.jid&&h.status==='現役').forEach(h=>{const j=banPick(h,d.jid,used);used.add(j);if(j!=='stable')P(j).met=true;h.subJ={j,until:S.t+mo,back:d.jid};
      Object.entries(S.month.orders||{}).forEach(([k,o])=>{if(+k===h.id&&o.type==='race'&&o.j===d.jid)o.j=j;});lines.push(`・${h.name} → ${JNAME(j)}（${who(h.trainer)}厩舎が依頼）`);});
    if(lines.length)out+=`\n\nほかの馬の代わりも決まった。\n${lines.join('\n')}\n\n停止が明けたら、どの馬も${P(d.jid).n.split(' ')[0]}騎手に戻る。`;}catch(e){console.error('ban2',e);}return out;}};}
