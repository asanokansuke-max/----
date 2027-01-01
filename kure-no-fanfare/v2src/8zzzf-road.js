/* =========================================================
   目指す頂点: 有馬記念／東京大賞典／凱旋門賞／ドバイワールドカップ
   ・馬主としてどこを目指すかを決める。画面の上も、月の案内も、その一戦までの残りを数える
   ・頂点までの四つの段。越えた段は、どの馬がいつ越えたかが残る（道を変えても、ほかの道の段は消えない）
   ・いちばん近い馬と、いまやるべきことを示す。大目標を決めるときも、その道のレースに印がつく
   ・交流重賞や海外は、調教師がその道を知っていれば勧めてくる。セリでは、道に合う血統に印がつく
   ========================================================= */
const ROADS={
 arima:{n:'有馬記念',s:'有馬記念',t:'暮れの中山',d:'ファンに選ばれた馬だけが走れる、一年の総決算。',surf:'芝',route:['大阪杯','天皇賞（春）','宝塚記念','天皇賞（秋）','ジャパンカップ','有馬記念'],
   st:[['芝の重賞を勝つ',g=>g.surf==='芝'&&!g.jump],['芝のG1を勝つ',g=>g.surf==='芝'&&g.gr==='G1'],['有馬記念に出る',0,g=>g.n==='有馬記念'],['有馬記念を勝つ',g=>g.n==='有馬記念']]},
 dirt:{n:'東京大賞典',s:'東京大賞典',t:'砂の王者',d:'暮れの大井。国内のダートを戦い抜いた馬の、頂上決戦。',surf:'ダ',route:['フェブラリーS','川崎記念','帝王賞','ジャパンダートクラシック','JBCクラシック','チャンピオンズC','東京大賞典'],
   st:[['ダートの重賞を勝つ',g=>g.surf==='ダ'],['ダートのG1を勝つ',g=>g.surf==='ダ'&&g.gr==='G1'],['東京大賞典に出る',0,g=>g.n==='東京大賞典'],['東京大賞典を勝つ',g=>g.n==='東京大賞典']]},
 arc:{n:'凱旋門賞',s:'凱旋門賞',t:'世界の頂へ、芝で',d:'秋のパリ、ロンシャンの重い芝。日本の馬主たちが、ずっと夢に見てきた一戦。',surf:'芝',route:['ドバイシーマクラシック','天皇賞（春）','宝塚記念','凱旋門賞','香港ヴァーズ'],
   st:[['芝の重賞を勝つ',g=>g.surf==='芝'&&!g.jump],['芝のG1を勝つ',g=>g.surf==='芝'&&g.gr==='G1'],['海外のレースに出る',0,g=>!!g.abroad],['凱旋門賞を勝つ',g=>g.n==='凱旋門賞']]},
 dubai:{n:'ドバイワールドカップ',s:'ドバイWC',t:'世界の頂へ、ダートで',d:'1着賞金およそ10億円。世界中のダートの王者が砂漠の街に集まる。',surf:'ダ',route:['フェブラリーS','ドバイワールドカップ','帝王賞','JBCクラシック','チャンピオンズC','東京大賞典'],
   st:[['ダートの重賞を勝つ',g=>g.surf==='ダ'],['ダートのG1を勝つ',g=>g.surf==='ダ'&&g.gr==='G1'],['海外のレースに出る',0,g=>!!g.abroad],['ドバイワールドカップを勝つ',g=>g.n==='ドバイワールドカップ']]}};
/* the winner's share at Longchamp, at today's purse (about 2.86 million euro) */
(function(){const g=GR.find(x=>x.n==='凱旋門賞');if(g)g.p=46000;})();
const roadK=()=>S&&S.road&&ROADS[S.road.k]?S.road.k:null;
const roadNow=()=>ROADS[roadK()]||null;
const roadG=R=>bigGR(R.n);
const roadLeft=R=>(roadG(R).m-M(S.t)+12)%12;
/* ---- the steps: marks are kept per road, and never lost ---- */
function roadMarks(k){S.roadDone=S.roadDone||{};return S.roadDone[k]=S.roadDone[k]||{};}
function roadScan(k){const R=ROADS[k],D=roadMarks(k);R.st.forEach(([,win,run],i)=>{if(D[i])return;for(const h of S.horses.filter(h=>h.owner==='me'||h.everMine)){
    const w=(h.gw||[]).map(bigGR).find(g=>g&&(win?win(g):run(g))),x=!w&&run?(h.rec||[]).find(x=>{const g=bigGR(x.n);return g&&run(g);}):null;if(w||x){const r=(h.rec||[]).find(x=>w?x.n===w.n&&x.pos===1:true);D[i]={h:h.name,t:w?(r?r.t:null):x.t};break;}}});return D;}
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{const g=bigGR(RC.race.key);if(!g)return r;
   for(const f of (RC.order||[]).filter(f=>f.mine&&f.h&&!f.out))for(const k in ROADS){const D=roadMarks(k);ROADS[k].st.forEach(([t,win,run],i)=>{if(D[i]||!(win?f.pos===1&&win(g):run(g)))return;D[i]={h:f.h.name,t:S.t};if(k===roadK()&&i<3)pushEv('roadStep',{k,i,hn:f.h.name,rn:g.n});});
     if(f.pos===1&&ROADS[k].n===g.n){const first=!(S.crown||{})[k];S.crown=S.crown||{};S.crown[k]=S.crown[k]||{h:f.h.name,y:Y(S.t),j:JNAME(f.jid)};
       if(k!=='arima'&&(first||k===roadK()))S.flags.roadWin={k,hn:f.h.name,hid:f.h.id,jn:JNAME(f.jid),time:timeStr(RC.time),mine:k===roadK()};}}}catch(e){console.error('road',e);}return r;})(applyRace);
EV.roadStep={r:d=>{const R=ROADS[d.k];if(!R)return null;const nx=R.st[d.i+1];return{p:'mikuni',from:'三國 透',title:`${R.s}への道、一段上がりました`,body:`${d.hn}の${d.rn}で、「${R.st[d.i][0]}」に届きました。\n\n${[`正直に言うと、${R.s}と聞いたときは遠い話だと思っていました。いまは、そう思いません。`,`G1馬のオーナーとして、${R.s}を語れるようになりました。もう、夢だと笑う人はいません。`,`あの舞台に、あなたの勝負服が立ちました。残るのは、あと一つです。`][d.i]}\n\n次は「${nx?nx[0]:''}」です。`,ch:['先へ進もう']};},f:()=>{S.fame=clamp((S.fame||0)+1,0,100);return '目指す場所が、少しはっきり見えてきた。';}};

/* ---- who is nearest, and what to do about it ---- */
function roadHorse(R){const g=roadG(R),t=bigT(g);const L=mine().filter(h=>['現役','放牧','休養'].includes(h.status)&&h.starts>0).map(h=>{const a=Y(t)-h.by;return{h,ok:h.surf===g.surf&&rotFit(h,g)&&a<=8,s:ability(h,g.dist,g.surf)};});
  return L.filter(x=>x.ok).sort((a,b)=>b.s-a.s)[0]||null;}
function roadYoung(R){const g=roadG(R);return mine().filter(h=>(['当歳','1歳','育成'].includes(h.status)||['現役','放牧'].includes(h.status)&&!h.starts)&&h.surf===g.surf&&ST(h.sire)&&Math.abs(ST(h.sire).dist-g.dist)<=600)[0]||null;}
function roadAdvice(R,D){const g=roadG(R),c=roadHorse(R),y=roadYoung(R),sf=R.surf==='ダ'?'ダート':'芝';
  if(!c)return y?`${y.name||'若駒'}の血統は、この道に合っている。デビューを待とう。`:`この道に合う馬がまだいない。${sf}の${g.dist}mに向く血統を、セリか配合で探そう。`;
  const gap=c.s-gradedRace(g).mean,h=c.h;
  if(h.wins===0)return `まずは${h.name}に、最初の1勝を。`;
  if(!D[0])return gap<-10?`${h.name}はまだ力をつけている途中。条件戦を勝ち上がろう。`:`${h.name}で、${sf}の重賞に挑むとき。`;
  if(!D[1])return gap<-6?`${h.name}を鍛えながら、G1に届く馬も探したい。`:`${h.name}なら、G1でも勝負になる。`;
  if(!D[2])return R.st[2][0]==='海外のレースに出る'?(canAbroad(h)?`${h.name}には海外から招待が届く。`:`海外の招待には、G1勝ち・重賞2勝・ファン5万人のどれかが必要。`):`${h.name}の次の舞台は、${g.n}だ。`;
  return `あとは勝つだけ。${h.name}の大目標を${R.s}に定めよう。`;}

/* ---- the banner ---- */
function roadCard(){if(!S||S.part==null)return '';const R=roadNow();
  if(!R)return `<button class="roadc ask" data-act="roadOpen"><img src="${ROADPIC.arima}" alt=""><span><small>馬主として、どこを目指す？</small><b>有馬か、ダートか、世界か。</b><i>目指す頂点を決める ›</i></span></button>`;
  const k=roadK(),D=roadScan(k),n=roadLeft(R),c=roadHorse(R),cur=R.st.findIndex((_,i)=>!D[i]),g=roadG(R);const od=c?bigOdds(c.h,g,bigRival(g,bigT(g))).me:null;
  return `<button class="roadc" data-act="roadView"><img src="${ROADPIC[k]}" alt=""><span><small>目指す頂点</small><b>${R.n}</b><em>${n===0?'今月':`あと<strong>${n}</strong>か月`}</em></span>
    <div class="rs">${R.st.map((x,i)=>`<i class="${D[i]?'ok':i===cur?'cur':''}"><u></u>${x[0].replace('ドバイワールドカップ','ドバイWC')}</i>`).join('')}</div>
    <div class="ra">${c?`<p><small>いちばん近い馬</small><b>${esc(c.h.name)}</b>${n===0?'今月':'いま'}出れば <b>${odTxt(od)}倍</b></p>`:''}<p>${esc(cur<0?'頂点に立った。連覇か、別の頂か。':roadAdvice(R,D))}</p></div></button>`;}
vStable=(o=>function(){let c='';try{c=roadCard();}catch(e){console.error('road card',e);}return (c?`<div class="roadw">${c}</div>`:'')+o.apply(this,arguments);})(vStable);
/* ---- the choice ---- */
ACT.roadOpen=()=>{const k0=roadK();openModal(`<div class="from-line">三國「${fName()}さんは、馬主としてどこを目指しますか」</div><h2>目指す頂点</h2>
  ${Object.entries(ROADS).map(([k,R])=>{const g=roadG(R),D=roadScan(k),n=Object.keys(D).length,c=roadHorse(R),cr=(S.crown||{})[k];return `<button class="roadp ${k===k0?'on':''}" data-act="roadPick" data-k="${k}"><img src="${ROADPIC[k]}" alt=""><span><small>${R.t}</small><b>${R.n}</b><em>${g.m}月　${g.course} ${g.surf==='ダ'?'ダート':'芝'}${g.dist}m　1着 ${yen(g.p)}</em></span><p>${R.d}</p><p class="w">${cr?`${cr.y}年、${esc(cr.h)}で制覇　`:n?`${n}段まで到達　`:''}${c?`${esc(c.h.name)}が向いている`:'向いている馬はまだいない'}</p></button>`;}).join('')}
  <p class="muted" style="margin:0;font-size:12.5px">あとから変えられる。越えた段は消えない。</p><button class="btn" data-act="close">${k0?'変えない':'まだ決めない'}</button>`);};
ACT.roadPick=d=>{const R=ROADS[d.k];if(!R)return;const was=roadK();if(was!==d.k){S.road={k:d.k,t:S.t};log(`目指す頂点を${R.n}に定める`);news(`${ownerName()}オーナー、${R.n}を目指すと語る`);trust('mikuni',was?1:4);}roadScan(d.k);save();closeModal();render();window.scrollTo(0,0);toast(`目指すは、${R.n}`);try{se('fan');}catch(e){}};
ACT.roadView=()=>{const k=roadK(),R=ROADS[k],D=roadScan(k),c=roadHorse(R),cur=R.st.findIndex((_,i)=>!D[i]);if(!R)return;
  const rt=R.route.map(bigGR).filter(Boolean).map(g=>({g,t:bigT(g)-(M(S.t)===g.m?12:0)})).sort((a,b)=>a.t-b.t);
  openModal(`<div class="roadh"><img src="${ROADPIC[k]}" alt=""><span><small>${R.t}</small><b>${R.n}</b></span></div><p class="letter" style="margin:0">${R.d}</p>
   <ol class="roadl">${R.st.map((x,i)=>`<li class="${D[i]?'ok':i===cur?'cur':''}"><b>${x[0]}</b><small>${D[i]?`${esc(D[i].h)}${D[i].t!=null?`　${dstr(D[i].t)}`:''}`:i===cur?'いま、ここを目指している':''}</small></li>`).join('')}</ol>
   <h3 class="h3">この道のレース</h3><div class="roadr">${rt.map(({g,t})=>{const hs=c&&ageOk(g.age,Y(t)-c.h.by)&&!(g.sex&&c.h.sex!=='牝');return `<div class="${g.n===R.n?'sumt':''}"><i>${g.m}月</i><span><b>${esc(g.n)}</b><small>${g.course} ${g.surf==='ダ'?'ダート':'芝'}${g.dist}m　1着 ${yen(g.p)}${g.abroad?`　遠征費 ${yen(g.cost)}`:''}</small></span>${hs?`<em>${odTxt(bigOdds(c.h,g,null).me)}倍</em>`:''}</div>`;}).join('')}</div>${c?`<p class="muted" style="margin:0;font-size:12px">倍率は、${esc(c.h.name)}がいまの力で出たときの想定。</p>`:''}
   ${c&&!(S.big&&!S.big.done)?`<button class="btn pri" data-act="roadBig">${esc(c.h.name)}の大目標を決める</button>`:''}<button class="btn" data-act="roadOpen">目指す頂点を変える</button><button class="btn" data-act="close">閉じる</button>`);};
ACT.roadBig=()=>{const R=roadNow(),c=R&&roadHorse(R);ACT.bigOpen({});if(c&&$('#sheet .blist')){BSEL.hid=c.h.id;const g=roadG(R),D=roadScan(roadK());BSEL.key=D[1]&&bigFits(c.h,g,bigT(g))?g.n:null;bigDraw();}};
/* the road's own races stand out in the list of targets */
bigDraw=(o=>function(){const r=o.apply(this,arguments);try{const R=roadNow();if(R)document.querySelectorAll('#sheet .blist [data-key]').forEach(b=>{if(!R.route.includes(b.dataset.key))return;b.querySelector('.n').insertAdjacentHTML('beforeend',`<u class="rtag2">${b.dataset.key===R.n?'頂点':'この道'}</u>`);});}catch(e){}return r;})(bigDraw);

/* ---- everything on the screen counts down to it ---- */
arimaCountdown=(o=>function(){const R=S&&roadNow();if(!R||R.n==='有馬記念')return o.apply(this,arguments);const n=roadLeft(R);return n===0?`今月、${R.s}`:`${R.s}まで${n}か月`;})(arimaCountdown);
actBar=(o=>function(){let h=o.apply(this,arguments);const R=S&&roadNow();if(!R||R.n==='有馬記念')return h;const n=roadLeft(R);return h.replace(/<i style="width:\d+%"><\/i><\/span><em>[^<]*<\/em>/,`<i style="width:${Math.round((12-n)/12*100)%100||(n?0:100)}%"></i></span><em>${n?`${R.s}まで ${n}か月`:`今月 ${R.s}`}</em>`);})(actBar);
mtLines=(o=>function(){const L=o.apply(this,arguments),R=S&&roadNow();if(!R||R.n==='有馬記念')return L;const n=roadLeft(R),i=L.findIndex(x=>x[1]==='有馬'),x=n?['','目標',`${R.n}まで あと${n}か月`]:['r','目標',`今月、${R.n}`];if(i>=0)L[i]=x;else L[Math.min(4,L.length)]=x;return L;})(mtLines);
/* ---- the trainer knows the road: exchange races and races abroad are put forward too ---- */
beginMonth=(o=>function(){const r=o.apply(this,arguments);try{const R=S&&roadNow();if(!R)return r;const used=new Set();
   for(const n of R.route){const g=bigGR(n);if(!g||g.m!==M(S.t)||!(g.local||g.abroad))continue;
     const c=racing().filter(h=>h.status==='現役'&&h.trainer&&(h.fat||0)<40&&!used.has(h.id)&&!S.inbox.some(e=>e.type==='g1consult'&&e.data.hid===h.id)).map(h=>({h,x:racesFor(h).find(x=>x.key===n)})).filter(v=>v.x&&rotOK(v.h,v.x)).map(v=>({...v,s:ability(v.h,v.x.dist,v.x.surf)-v.x.mean})).sort((a,b)=>b.s-a.s)[0];
     if(c&&c.s>-7){used.add(c.h.id);pushEv('g1consult',{hid:c.h.id,key:n});}}}catch(e){console.error('road suggest',e);}return r;})(beginMonth);
if(EV.g1consult){const r0=EV.g1consult.r;EV.g1consult.r=d=>{const v=r0(d);try{const g=bigGR(d.key);if(v&&g&&g.abroad&&!/遠征費/.test(v.body))v.body+=`\n\n（遠征費 ${yen(g.cost)}。レースに出たときにかかる）`;}catch(e){}return v;};}
/* ---- at the sale, blood that suits the road ---- */
vSale=(o=>function(){let html=o.apply(this,arguments);try{const R=S&&roadNow();if(!R||!S.sale)return html;const g=roadG(R);S.sale.lots.forEach(l=>{const s=ST(l.h.sire);if(s&&s.surf===g.surf&&Math.abs(s.dist-g.dist)<=500)html=html.replace(`<span class="no">${l.no}</span>`,`<span class="no">${l.no}</span><span class="chip good">${R.s}向きの血統</span>`);});}catch(e){}return html;})(vSale);

r3dInput=(o=>function(RC){const i=o.apply(this,arguments);if(RC.race.key==='ドバイワールドカップ')i.tod='evening';return i;})(r3dInput);
/* ---- standing on the summit ---- */
const ROADEND={dirt:['砂の王者',(d,o)=>`年の瀬の大井に、西日が差していた。\n\n砂を浴びて、真っ黒な顔で${d.hn}が戻ってくる。${d.jn}騎手が、鞍の上で何度も首を撫でた。\n\n芝の華やかさはない。それでも、この砂の上で一番強い馬は、${o}さんの馬だ。`,'「ダートは地味だと言われます」と三國が言った。\n「でも、今日ここにいた人は、誰もそう思っていません」'],
 arc:['ロンシャンの空',(d,o)=>`スタンドが、一瞬だけ静まりかえった。\n\n重い芝を蹴って、${d.hn}が先頭でゴールを過ぎる。遠い国の実況が、聞き慣れない発音でその名前を叫んでいた。\n\n数えきれないほどの夢が、ここで跳ね返されてきた。その続きを、いま見ている。`,'三國は、何も言わなかった。\nただ、${o}さんの隣で、ずっと泣いていた。'],
 dubai:['砂漠の王冠',(d,o)=>`夕暮れの砂漠に、花火が上がった。\n\n世界中のダートの王者を従えて、${d.hn}が帰ってくる。${d.jn}騎手が右手を突き上げると、知らない国の人たちが一斉に立ち上がった。\n\nおよそ10億円の賞金よりも、その歓声のほうが、ずっと大きかった。`,'「世界一ですよ」\n三國が言った。言ってから、もう一度、小さく繰り返した。\n「世界一、ですよ」']};
finishMonth=(o=>function(){const w=S&&S.flags&&S.flags.roadWin;if(w&&!S.flags.arimaWinPending){S.flags.roadWin=null;const R=ROADS[w.k],E=ROADEND[w.k],g=roadG(R),on=fName();log(`${w.hn}、${R.n}制覇。「${E[0]}」`);S.fame=clamp((S.fame||0)+5,0,100);save();
    openModal(`<div class="ending"><div class="roadh"><img src="${ROADPIC[w.k]}" alt=""><span><small>${Y(S.t)}年${g.m}月　${g.course}競馬場</small><b>${R.n}</b></span></div><div class="end-silk">${silk(S.silks,72)}</div><div class="end-title">${E[0]}</div><div class="letter end-text">${esc(E[1](w,on))}</div><hr><div class="letter end-text">${esc(E[2].replace('${o}',on))}</div><p class="muted">${esc(w.hn)}・${esc(w.jn)}騎手　${w.time}${w.mine?`<br>${S.road&&S.road.t!=null?`目指すと決めてから、${Math.max(1,S.t-S.road.t)}か月。`:''}`:''}</p><div class="row" style="justify-content:center"><button class="btn gold" data-act="roadWinOk">物語は続く</button></div></div>`,{lock:true});try{se('fan');}catch(e){}return;}
  return o.apply(this,arguments);})(finishMonth);
ACT.roadWinOk=()=>{MLOCK=false;closeModal();finishMonth();};
(function(){const st=document.createElement('style');st.textContent=`
.hd2 .countdown{white-space:nowrap}.hd2 .hd-fame{white-space:nowrap}
.roadc{position:relative;display:block;width:100%;box-sizing:border-box;padding:0;margin:0;border:1px solid rgba(201,162,39,.55);border-radius:14px;background:#0c1710;color:#f6f1e4;text-align:left;font:inherit;cursor:pointer}
.roadc>img{display:block;width:100%;height:132px;object-fit:cover;object-position:50% 40%}.roadc>img,.roadc>span{border-radius:13px 13px 0 0}.roadc.ask>img,.roadc.ask>span{border-radius:13px}.roadc.ask>img{height:172px}
.roadc>span{position:absolute;left:0;right:0;top:0;height:132px;box-sizing:border-box;padding:10px 14px;display:grid;align-content:end;background:linear-gradient(transparent 20%,rgba(6,12,8,.88))}.roadc.ask>span{height:172px;gap:3px}
.roadc span small{font-size:11.5px;letter-spacing:.1em;color:#f0d37a;font-weight:700}.roadc span b{font:900 25px/1.25 "Shippori Mincho B1",serif}.roadc.ask span b{font-size:20px}.roadc.ask span i{font-style:normal;font-weight:700;font-size:13.5px;margin-top:5px}
.roadc span em{position:absolute;right:14px;bottom:9px;font-style:normal;font-size:12px}.roadc span em strong{font:700 34px/1 Oswald,sans-serif;color:#ffe08a;margin:0 3px}
.roadc .rs{display:grid;grid-template-columns:repeat(4,1fr);padding:12px 8px 4px}.roadc .rs i{position:relative;font-style:normal;font-size:10.5px;line-height:1.35;text-align:center;padding:18px 2px 0;color:rgba(246,241,228,.6)}.roadc .rs u{position:absolute;top:0;left:50%;width:12px;height:12px;margin-left:-6px;box-sizing:border-box;border-radius:50%;border:2px solid rgba(246,241,228,.45);background:#0c1710;z-index:1}
.roadc .rs i:not(:first-child):before{content:"";position:absolute;top:5px;right:50%;width:100%;height:2px;background:rgba(246,241,228,.25)}.roadc .rs .ok{color:#f0d37a}.roadc .rs .ok u{background:#e2b93b;border-color:#e2b93b}.roadc .rs .ok:not(:first-child):before{background:#e2b93b}.roadc .rs .cur{color:#fff;font-weight:700}.roadc .rs .cur u{border-color:#fff;box-shadow:0 0 0 4px rgba(226,185,59,.35)}
.roadc .ra{padding:6px 14px 12px;display:grid;gap:4px;font-size:12.5px;line-height:1.6}.roadc .ra p{margin:0}.roadc .ra small{opacity:.7;margin-right:7px}.roadc .ra b{margin:0 5px 0 0}
.roadp{position:relative;display:block;width:100%;padding:0 0 9px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel);color:var(--ink);text-align:left;font:inherit;cursor:pointer}.roadp.on{border-color:#b8901c;box-shadow:0 0 0 1px #b8901c}.roadp img{display:block;width:100%;height:104px;object-fit:cover;object-position:50% 40%}.roadp span{position:absolute;left:0;right:0;top:0;height:104px;box-sizing:border-box;padding:8px 12px;display:grid;align-content:end;color:#fff;background:linear-gradient(transparent 10%,rgba(6,12,8,.86))}.roadp span small{color:#f0d37a;font-weight:700;font-size:11.5px}.roadp span b{font:900 21px/1.25 "Shippori Mincho B1",serif}.roadp span em{font-style:normal;font-size:11.5px}.roadp p{margin:8px 12px 0;font-size:13px;line-height:1.55}.roadp .w{margin-top:3px;font-size:12px;color:var(--muted)}
.roadh{position:relative;border-radius:12px;overflow:hidden}.roadh img{display:block;width:100%;height:150px;object-fit:cover;object-position:50% 40%}.roadh span{position:absolute;inset:0;padding:10px 14px;display:grid;align-content:end;text-align:left;color:#fff;background:linear-gradient(transparent 20%,rgba(6,12,8,.86))}.roadh small{color:#f0d37a;font-weight:700;font-size:12px}.roadh b{font:900 25px/1.25 "Shippori Mincho B1",serif}
.roadl{list-style:none;margin:0;padding:0 0 0 8px;display:grid}.roadl li{position:relative;padding:0 0 12px 22px;border-left:2px solid var(--line);color:var(--muted)}.roadl li:last-child{border-left-color:transparent;padding-bottom:0}.roadl li:before{content:"";position:absolute;left:-8px;top:3px;width:10px;height:10px;border-radius:50%;border:2px solid var(--muted);background:var(--panel)}.roadl b{display:block;font-size:14.5px}.roadl small{font-size:12px}.roadl .ok{border-left-color:#c9a227;color:var(--ink)}.roadl .ok:before{background:#c9a227;border-color:#c9a227}.roadl .cur{color:var(--ink)}.roadl .cur:before{border-color:#c9a227;box-shadow:0 0 0 4px rgba(201,162,39,.25)}
.roadr{display:grid}.roadr>div{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid var(--line)}.roadr i{font-style:normal;font-weight:800;width:38px;font-size:13px}.roadr span{flex:1;min-width:0}.roadr b{display:block;font-size:14px}.roadr small{font-size:11.5px;color:var(--muted)}.roadr em{font:700 16px Oswald,sans-serif}.roadr .sumt b{color:#a87908;font-size:16px}
.rtag2{display:inline-block;text-decoration:none;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:99px;background:#c9a227;color:#1c1503;margin-top:2px}`;document.head.appendChild(st);})();
