/* =========================================================
   勝つための選択（結果に効く）:
   1 最終追い切り（G1に出ると決めたとき）: 併せ馬で強めに（上積み大・疲れと故障のリスク）／いつも通り／軽めで疲れを抜く（疲れていれば効く）
   2 遠征の前入り（遠い競馬場の重賞）: 早めに現地入り（50万円・環境に慣れる、気の難しい馬ほど効く）／当日輸送（気の難しい馬は消耗する）
   3 脚質転換の提案（騎手から）: 能力に合った脚質へ。合っていれば、その脚質で落ち着く
   4 芝・ダートの路線変更の提案（調教師から）: パワー型の芝馬にダート、スピード型のダート馬に芝。素質が合っていれば化ける
   5 レース前のコース取り（馬場が悪い日・傾向がある日）: 内を突く／外に出す／騎手に任せる。騎手の見立ては、だいたい当たる
   ========================================================= */
/* the effects, read by the race (2b-flow): h.edges = [{v, key (race key or 'G1'), until}] */
function raceEdge(f,race,fl){let a=0;const h=f.mine&&f.h;if(!h)return 0;
  (h.edges||[]).forEach(e=>{if(e.until>=S.t&&(e.key===race.key||(e.key==='G1'&&race.grade==='G1')||(e.key==='g'&&race.g)))a+=e.v;});
  if(f.line&&fl){if(fl.bias&&f.line===fl.bias)a+=.9;else if(fl.bias&&f.line!==fl.bias)a-=.5;else a+=f.line==='外'?-.2:.1;}
  return a;}
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{(RC.order||[]).filter(f=>f.mine&&f.h&&f.h.edges).forEach(f=>{f.h.edges=f.h.edges.filter(e=>e.until>=S.t&&e.key!==RC.race.key&&!(e.key==='G1'&&RC.race.grade==='G1')&&!(e.key==='g'&&RC.race.g));});}catch(e){}return r;})(applyRace);
const addEdge=(h,v,key)=>{h.edges=(h.edges||[]).filter(e=>e.key!==key);h.edges.push({v,key,until:S.t+1});};
const tnOf=h=>P(h.trainer)?P(h.trainer).n.split(' ')[0]:'調教師';
const tSay=(h,m)=>{const v=TV(h.trainer||'');return (m[v]||m._);};
/* ---- 1 最終追い切り ---- */
EV.finalWork={r:d=>{const h=HZ(d.hid);if(!h||h.status!=='現役')return null;const tn=tnOf(h);
  return{p:h.trainer,from:who(h.trainer),title:`${h.name}、${d.race}の最終追い切り`,body:`${d.race}に向けて、最終追い切りの相談があった。\n\n${tn}「${tSay(h,{_:'仕上げをどうするか、決めておきたいんです。併せ馬で強めに追えば上積みはありますが、疲れは残ります。軽めにすれば疲れは抜けますが、上積みは少ない',togawa:'最後の仕上げをどうするか決めたい。併せ馬で強く追えば上積みはあるが、疲れは残る。軽めなら疲れは抜けるが、上積みは知れとる',hayase:'最後の仕上げ、どうします？ 併せ馬で強めにいけば上積みはありますけど、疲れは残ります。軽めなら疲れは抜けます！',kitami:'最終追い切りの方針を決めます。強めなら上積みあり・疲労残り。軽めなら疲労回復・上積み小',washio_t:'仕上げをどうする。強く追えば上積みはあるが、疲れは残る。軽めなら抜ける',shibahara:'最後の仕上げをどうするか決めよう。併せ馬で強めなら上積みがあるが、疲れは残る。軽めなら疲れは抜けるぞ'})}」\n\n今の疲れ：${(h.fat||0)>45?'大':(h.fat||0)>25?'中':'小'}`,
    ch:['併せ馬で強めに追う','いつも通り','軽めにして疲れを抜く']};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';const tn=tnOf(h);
    if(i===0){const tired=(h.fat||0)>40;addEdge(h,tired?.3:1.3,d.key);h.fat=Math.min(100,(h.fat||0)+10);const inj=injuryRoll(h,.45);if(inj){pushEv('injury',{hid:h.id,kind:inj});return '追い切りのあと、脚元に異状が見つかった…。';}
      return `併せ馬で、しっかり追った。${tn}「${tired?tSay(h,{_:'…疲れが残っていたぶん、思ったほどの動きではありませんでした',togawa:'…疲れが残っとったぶん、思ったほどの動きじゃなかった',hayase:'…疲れが残ってたぶん、思ったほど動けてなかったです',koyanagi:'…疲れが残っていたのか、思ったほどでは…',washio_t:'…重かった',shibahara:'…疲れが残ってたな。思ったほどじゃなかった',kitami:'疲労の影響で、動きは平凡でした'}):tSay(h,{_:'動きは抜群です。いい仕上がりです',togawa:'動きは抜群だ。仕上がった',hayase:'動き、抜群です！ 最高の仕上がりです！',koyanagi:'すごくいい動きでした。仕上がったと思います',washio_t:'仕上がった',shibahara:'動きは抜群だ。いい仕上がりだぞ',kitami:'動きは良好。仕上がりました'})}」`;}
    if(i===2){const was=h.fat||0;h.fat=Math.max(0,was-18);addEdge(h,was>35?.7:.1,d.key);return `軽めの調整で、疲れを抜いた。${was>35?'表情がすっきりしてきた。':'もともと疲れは少なかったので、変わりはない。'}`;}
    return 'いつも通りの調整で、本番に向かう。';}};
/* ---- 2 遠征の前入り ---- */
const EASTC=['東京','中山','福島','新潟'],WESTC=['阪神','京都','中京','小倉'],NORTHC=['札幌','函館'];
const farTrip=(h,race)=>{const tr=TR(h.trainer);if(!tr||!race||!race.course)return false;if(NORTHC.includes(race.course))return true;return (tr.loc==='美浦'&&WESTC.includes(race.course))||(tr.loc==='栗東'&&EASTC.includes(race.course));};
EV.tripPlan={r:d=>{const h=HZ(d.hid);if(!h||h.status!=='現役')return null;const tn=tnOf(h);
  return{p:h.trainer,from:who(h.trainer),title:`${h.name}、${d.course}への遠征`,body:`${d.race}は${d.course}競馬場。${TR(h.trainer).loc}からは長い輸送になる。\n\n${tn}「${tSay(h,{_:'早めに現地に入れて、環境に慣れさせるか。当日に輸送するか。前入りは費用がかかりますが、気の難しい馬ほど効きます',togawa:'早めに現地に入れるか、当日輸送か。前入りは金がかかるが、気の難しい馬には効く',hayase:'早めに現地入りさせるか、当日輸送にするか、どうしましょう？ 前入りはお金がかかりますけど、繊細な子ほど効果があります！',kitami:'前入りか当日輸送か、決めてください。前入りは費用がかかりますが、神経質な馬には有効です',washio_t:'前入りか、当日輸送か。前入りは金がかかる。気の荒い馬には効く',shibahara:'早めに現地入りさせるか、当日輸送か。前入りは金がかかるが、気の難しい馬には効くぞ'})}」\n\n${h.name}の気性：${h.temper}`,
    ch:['早めに現地入りさせる（50万円）','当日輸送でいく']};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';const hot=h.temper==='気難しい';
    if(i===0){S.money-=50;if(S.rep)S.rep.cost+=50;addEdge(h,hot?1:.5,d.key);return `${h.name}は、レースの10日前に${d.course}へ入った。${hot?'到着した日はそわそわしていたが、すぐに落ち着いた。':'のんびりと現地の空気に慣れている。'}`;}
    addEdge(h,hot?-.8:-.1,d.key);return hot?`当日輸送でいく。${h.name}は、輸送でかなりイレ込みそうだ…。`:'当日輸送でいく。輸送には強い馬なので、心配はなさそうだ。';}};
/* when a big race is entered (by you, or through the trainer's letter) */
function bigEntryEvents(h,race){try{if(!h||!race||!race.g)return;S.flags.bigEv=S.flags.bigEv||{};const k=h.id+'|'+race.key+'|'+S.t;if(S.flags.bigEv[k])return;S.flags.bigEv[k]=1;
  if(race.grade==='G1')pushEv('finalWork',{hid:h.id,race:race.name,key:race.key});
  if(farTrip(h,race))pushEv('tripPlan',{hid:h.id,race:race.name,key:race.key,course:race.course});}catch(e){}}
ACT.regOk=(o=>function(){const rg=UI.reg,h=rg&&HZ(rg.hid),key=rg&&rg.key;const r=o.apply(this,arguments);try{const od=h&&S.month.orders[h.id];if(od&&od.type==='race'&&od.race&&od.race.key===key)bigEntryEvents(h,od.race);}catch(e){}return r;})(ACT.regOk);
if(EV.g1consult){const f0=EV.g1consult.f;EV.g1consult.f=(d,i)=>{const r=f0(d,i);try{const h=HZ(d.hid),od=h&&S.month.orders[h.id];if(od&&od.type==='race'&&od.race)bigEntryEvents(h,od.race);}catch(e){}return r;};}
/* ---- 3 脚質転換の提案（騎手から） ---- */
applyRace=(o=>function(RC){const L=(RC&&RC.order||[]).filter(f=>f.mine&&f.h);const r=o.apply(this,arguments);try{L.forEach(f=>{const h=f.h;if(h.status!=='現役'||f.pos<4||f.pos>10||!f.jid||f.jid==='stable')return;
    if(h.styleAskT!=null&&S.t-h.styleAskT<10)return;const st=h.st||h.cap;if(!st)return;let to=null,why='';
    if((h.style==='差し'||h.style==='追込')&&st.spd>=st.kick+5){to='先行';why='スピードがあるのに、後ろからだと持ち味が出ていません。前で運べば、もっとやれます';var why2='脚は速えのに、後ろからじゃ持ち味が出ねえ。前で運べば、もっとやれる';}
    else if((h.style==='逃げ'||h.style==='先行')&&st.kick>=st.spd+5){to='差し';why='前に行くと掛かり気味で、最後の切れが生きていません。脚をためれば、もっと伸びます';var why2='前に行くと掛かっちまう。最後の切れが死んでる。脚をためりゃ、もっと伸びる';}
    if(!to||R()>.5)return;h.styleAskT=S.t;pushEv('styleTry',{hid:h.id,jid:f.jid,to,why,why2:typeof why2!=='undefined'?why2:why,from:h.style});});}catch(e){}return r;})(applyRace);
/* each jockey in his own words */
const JSAY={_:{ask:'{h}のことなんですが…{why}。次から、{to}で乗らせてもらえませんか',yes:'ありがとうございます。きっと、いい結果を見せます',no:'わかりました。今の形で、もう一度やってみます'},
 washio:{ask:'{h}だがな…{why}。次から{to}で乗る。いいな',yes:'見てろ',no:'…ちっ。わかったよ'},
 kuroiwa:{ask:'{h}のことだけどよ…{why}。次から{to}で乗らせてくれねえべか',yes:'なんもなんも。任せれ',no:'そうかい。したら、今のままでいくべ'},
 oba:{ask:'{h}のことやけどな…{why}。次から{to}で乗らせてもらえへんか',yes:'よっしゃ、任しとき',no:'さよか。ほな、今のままでいこか'},
 hayami:{ask:'{h}のことなんすけど…{why}。次から{to}で乗らせてもらえないっすか',yes:'あざっす！ 結果で返すっす',no:'了解っす。今のままでいくっす'},
 rossi:{ask:'{h}のこと…{why}。次は{to}で乗りたい。どう？',yes:'Grazie! 任せて',no:'OK、今のままでいこう'},
 dubois:{ask:'{h}のことですが…{why}。次は{to}で乗らせてください',yes:'Merci. 期待していてください',no:'わかりました。今のままで'},
 hamilton:{ask:'{h}のことですが…{why}。次は{to}で乗らせてもらえませんか',yes:'Thank you. 結果でお応えします',no:'わかりました。今の形で'},
 laval:{ask:'{h}のこと…{why}。次は、{to}で乗りたいです',yes:'ありがとう、ございます。がんばります',no:'わかりました。いまのままで、がんばります'},
 sanada:{ask:'{h}について。{why}。次から{to}で乗ります',yes:'結果で示します',no:'…そうですか'},
 komori:{ask:'あ、あの…{h}のことなんですけど…{why}。次から、{to}で乗ってみたいです…',yes:'あ、ありがとうございます！ がんばります！',no:'は、はい…今のままで、がんばります'},
 hinata:{ask:'{h}のことなんですけど！ {why}。次から{to}で乗らせてください！',yes:'ありがとうございます！ 絶対、結果出します！',no:'わかりました！ 今の形で、もっとうまく乗ります！'},
 mizusawa:{ask:'{h}のことなんですけど！ {why}。次から{to}で乗ってみたいです！',yes:'やった！ がんばります！',no:'わかりました！ 今のままでがんばります！'},
 ishigami:{ask:'{h}だが…{why}。次から{to}で乗りたい',yes:'…わかった',no:'…そうか'}};
const JWHY={_:{f:'スピードがあるのに、後ろからだと持ち味が出ていません。前で運べば、もっとやれます',b:'前に行くと掛かり気味で、最後の切れが生きていません。脚をためれば、もっと伸びます'},
 washio:{f:'脚は速えのに、後ろからじゃ持ち味が出ねえ',b:'前に行くと掛かる。最後の切れが死んでる'},kuroiwa:{f:'脚は速えのに、後ろからじゃ持ち味が出ねえべさ',b:'前さ行くと掛かってよ、最後の切れが生きねえんだわ'},
 oba:{f:'脚はあるのに、後ろからやと持ち味が出えへん。前で運んだら、もっとやれるで',b:'前に行くと掛かってまう。脚ためたら、もっと伸びるで'},hayami:{f:'スピードあるのに、後ろからだと持ち味が出ないっす。前で運べば、もっとやれるっす',b:'前に行くと掛かっちゃうんすよ。脚ためれば、もっと伸びるっす'},
 rossi:{f:'スピードあるのに、後ろだともったいない。前で運べば、もっとやれる',b:'前だと掛かる。後ろで脚をためれば、もっと伸びる'},laval:{f:'スピードがあります。うしろだと、もったいないです',b:'まえだと、かかります。脚をためれば、もっと伸びます'},
 sanada:{f:'後ろからでは持ち味が出ない。前で運ぶべきです',b:'前では掛かる。脚をためるべきです'},ishigami:{f:'後ろからでは、この馬の脚が生きん',b:'前では掛かる。ためれば伸びる'},
 hinata:{f:'スピードがあるのに、後ろからだともったいないです！ 前で運べば、もっとやれます',b:'前に行くと掛かっちゃって…。脚をためれば、もっと伸びます'},komori:{f:'スピードがあるのに、後ろからだと、もったいない気がして…',b:'前に行くと、掛かっちゃうみたいで…'}};
const jsay=(j,k,v)=>{const t=(JSAY[j]||JSAY._)[k]||JSAY._[k];return t.replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:m);};
EV.styleTry={r:d=>{const h=HZ(d.hid);if(!h||h.status!=='現役'||h.style!==d.from)return null;const jn=P(d.jid)?P(d.jid).n.split(' ')[0]:'騎手';
  return{p:d.jid,from:who(d.jid),title:`${jn}から、${h.name}の乗り方の相談`,body:`レースのあと、${jn}から電話があった。\n\n「${jsay(d.jid,'ask',{h:h.name,why:((JWHY[d.jid]||JWHY._)[d.to==='先行'?'f':'b']),to:d.to})}」`,ch:[`「${d.to}でいこう」`,'「今のままでいい」']};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';if(i!==0){trust(d.jid,-1);return `「${jsay(d.jid,'no',{})}」`;}
    h.style=d.to;h.known=h.known||{};h.known.style=true;trust(d.jid,4);log(`${h.name}が${d.from}から${d.to}に脚質転換`);return `${h.name}は、これから${d.to}で競馬をする。\n\n「${jsay(d.jid,'yes',{})}」`;}};
/* ---- 4 芝・ダートの路線変更（調教師から） ---- */
applyRace=(o=>function(RC){const L=(RC&&RC.order||[]).filter(f=>f.mine&&f.h);const r=o.apply(this,arguments);try{L.forEach(f=>{const h=f.h;if(h.status!=='現役'||!h.trainer||h.surfAsked)return;
    const recs=(h.rec||[]).slice(0,4);if(recs.length<4||recs.some(x=>x.s!==RC.race.surf)||recs.some(x=>x.pos<=3))return;const st=h.cap||h.st;if(!st)return;
    const toDirt=RC.race.surf==='芝'&&st.pow>=st.spd,toTurf=RC.race.surf==='ダ'&&st.spd>=st.pow+4;if(!toDirt&&!toTurf)return;h.surfAsked=1;pushEv('surfTry',{hid:h.id,to:toDirt?'ダ':'芝'});});}catch(e){}return r;})(applyRace);
EV.surfTry={r:d=>{const h=HZ(d.hid);if(!h||h.status!=='現役')return null;const tn=tnOf(h);const tos=d.to==='ダ'?'ダート':'芝';const frs=d.to==='ダ'?'芝':'ダート';
  return{p:h.trainer,from:who(h.trainer),title:`${h.name}、${tos}を試してみては`,body:`${tn}から相談があった。\n\n${tn}「${tSay(h,{_:`${h.name}、${frs}では結果が出ていません。${d.to==='ダ'?'でも、パワーはある。ダートなら化けるかもしれません':'でも、スピードはある。芝なら化けるかもしれません'}。一度、${tos}を使ってみませんか`,togawa:`${h.name}は${frs}じゃ頭打ちだ。${d.to==='ダ'?'だが力はある。ダートなら化けるかもしれん':'だが脚は速い。芝なら化けるかもしれん'}。一度、${tos}を使ってみるか`,hayase:`${h.name}、${frs}だと結果が出てないんです。${d.to==='ダ'?'でもパワーはすごいんですよ。ダートなら化けるかも！':'でもスピードはあるんです。芝なら化けるかも！'} 一回、${tos}使ってみません？`,kitami:`${h.name}は${frs}で頭打ちです。${d.to==='ダ'?'パワーはあるので、ダートで化ける可能性があります':'スピードはあるので、芝で化ける可能性があります'}。${tos}転向を提案します`,washio_t:`${h.name}は${frs}じゃダメだ。${d.to==='ダ'?'力はある。ダートを使う':'脚はある。芝を使う'}`,shibahara:`${h.name}、${frs}じゃ結果が出てないな。${d.to==='ダ'?'だがパワーはある。ダートなら化けるかもしれんぞ':'だがスピードはある。芝なら化けるかもしれんぞ'}。一回、${tos}を使ってみよう`})}」`,
    ch:[`${tos}に路線を変える`,`${frs}で続ける`]};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';if(i!==0)return `${h.name}は、このまま${d.to==='ダ'?'芝':'ダート'}で続ける。`;
    const st=h.cap||h.st;const fit=d.to==='ダ'?st.pow>=st.spd+2:st.spd>=st.pow+6;h.surfTry=d.to;if(fit){h.surf=d.to;}h.known=h.known||{};
    log(`${h.name}が${d.to==='ダ'?'ダート':'芝'}に路線変更`);return `${h.name}は、次から${d.to==='ダ'?'ダート':'芝'}を使う。${fit?'追い切りの動きが、明らかに変わった。…これは、合っているかもしれない。':'追い切りの動きは、まだ半信半疑というところだ。'}`;}};
/* the trainer then picks races on the new surface */
racesFor=(o=>function(h){const L=o.apply(this,arguments);try{if(h&&h.surfTry&&h.mode==='omakase'){const M2=L.filter(r=>r.surf===h.surfTry||r.g);if(M2.length)return M2;}}catch(e){}return L;})(racesFor);
/* ---- 5 レース前のコース取り ---- */
function lineHint(RC){const race=RC.race||{};const b=hash((race.name||'')+S.t+'bias');let bias=null;if(race.going&&race.going!=='良'&&b<.45)bias='外';else if(b<.16)bias='内';else if(b<.28)bias='外';
  if(!bias)return null;const right=hash((race.name||'')+S.t+'hint')<.75;return right?bias:(bias==='内'?'外':'内');}
function lineUI(){try{const RC=UI.race;if(!RC)return;const hint=lineHint(RC);const bad=RC.race.going&&RC.race.going!=='良';if(!hint&&!bad)return;
  RC.field.filter(f=>f.mine&&f.h).forEach(f=>{const g=document.querySelector(`input[name="tac-${f.h.id}"]`);const grp=g&&g.closest('[role="radiogroup"]');if(!grp||document.querySelector(`input[name="line-${f.h.id}"]`))return;
    const seg=grp.classList.contains('seggroup');const jn=f.jname?f.jname.split(' ')[0]:'騎手';const LQ={_:['今日は内のほうが伸びています。内を突きたい','今日は外が伸びています。外に出したい','{g}馬場で、どこが伸びるかは読みにくいです'],washio:['内が伸びる。内を突く','外だ。外に出す','{g}だ。読めねえ'],kuroiwa:['今日は内が伸びるべさ。内を突きてえな','今日は外だべ。外さ出してえ','{g}だとよ、どこが伸びるか読めねえべさ'],oba:['今日は内が伸びとるで。内突きたいわ','今日は外やな。外に出したいわ','{g}やと、どこが伸びるか読めへんな'],hayami:['今日は内が伸びてるっす。内突きたいっす','今日は外っすね。外に出したいっす','{g}だと、どこが伸びるか読めないっす'],laval:['きょうは、内がのびます。内を行きたいです','きょうは、外がのびます。外に出したいです','{g}は、むずかしいです'],rossi:['今日は内がいい。内を突きたい','今日は外がいい。外に出したい','{g}は読めない'],sanada:['内が伸びています。内を突きます','外が伸びています。外に出します','{g}馬場は読めません'],ishigami:['内が伸びる。内を突こう','外だ。外に出す','{g}は、読めん'],hinata:['今日は内が伸びてます！ 内を突きたいです','今日は外が伸びてます！ 外に出したいです','{g}馬場だと、どこが伸びるか読めないです'],komori:['あの…今日は内が伸びてるみたいです','あの…今日は外が伸びてるみたいです','{g}馬場で、よくわからないです…']};const lq=(LQ[f.jid]||LQ._);const say=`「${(hint?(hint==='内'?lq[0]:lq[1]):lq[2]).replace('{g}',RC.race.going)}」`;
    const opts=[['','任せる'],['内','内を突く'],['外','外に出す']];
    grp.insertAdjacentHTML('afterend',`<div class="linebox"><div class="ctl-l">コース取り <small class="muted">${esc(jn)}${esc(say)}</small></div><div class="${grp.className}" role="radiogroup" aria-label="コース取り">${opts.map(([v,l],k)=>seg?`<label class="seg ${k===0?'on':''}"><input type="radio" name="line-${f.h.id}" value="${v}" ${k===0?'checked':''}>${l}</label>`:`<label><input type="radio" name="line-${f.h.id}" value="${v}" ${k===0?'checked':''}>${l}</label>`).join('')}</div></div>`);
    const ng=grp.nextElementSibling&&grp.nextElementSibling.querySelector('[role="radiogroup"]');if(ng&&seg)ng.addEventListener('change',()=>ng.querySelectorAll('label').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked)));});}catch(e){console.error('lineUI',e);}}
showTrackGate=(o=>function(){const r=o.apply(this,arguments);setTimeout(lineUI,0);return r;})(showTrackGate);
showPaddock=(o=>function(){const r=o.apply(this,arguments);setTimeout(lineUI,0);return r;})(showPaddock);
showWarmup=(o=>function(){const r=o.apply(this,arguments);setTimeout(lineUI,0);setTimeout(lineUI,600);return r;})(showWarmup);
ACT.go=(o=>function(){try{const RC=UI.race;if(RC)RC.field.filter(f=>f.mine&&f.h).forEach(f=>{const el=document.querySelector(`input[name="line-${f.h.id}"]:checked`);f.line=el&&el.value?el.value:null;});}catch(e){}return o.apply(this,arguments);})(ACT.go);
(function(){const st=document.createElement('style');st.textContent=`.linebox{margin-top:8px}.linebox .ctl-l small{display:block;font-size:11.5px;margin-top:2px;line-height:1.4}`;document.head.appendChild(st);})();
