/* =========================================================
   ローテーションを陣営らしく
   ・適性（芝/ダート・距離）に合わないレースは、調教師は勧めない・自分からは使わない
   ・疲れが残っている馬、使い詰めの馬には重賞を勧めない（G1の3連戦はしない）
   ・G1は、重賞で戦えるところを見せてから。足りなければ前哨戦（G2・G3）を勧める
   プレイヤーが自分で出走登録するのは、これまでどおり自由
   ========================================================= */
function rotFit(h,r){if(!h||!r)return true;if(r.jump)return true;
  if(r.surf&&h.surf&&r.surf!==h.surf)return false;
  const d=h.dist||2000,lo=d-400,hi=d+(d>=2200?700:400);return r.dist>=lo&&r.dist<=hi;}
function rotLoad(h,n){return (h.rec||[]).filter(x=>S.t-x.t<n);}
function rotReady(h,r){if(!r||!r.g)return true;if((h.fat||0)>=40)return false;
  const last=(h.rec||[])[0];if(last&&last.t===S.t)return false;
  if(rotLoad(h,12).length>=7)return false;
  if(r.grade==='G1'&&last&&last.gr==='G1'&&S.t-last.t<=1&&rotLoad(h,3).filter(x=>x.gr==='G1').length>=2)return false;
  return true;}
function rotClass(h,r){if(!r||!r.g)return true;
  const graded=(h.rec||[]).filter(x=>/^G[123]$/.test(x.gr||''));
  if(r.grade==='G1'){if(h.g1>0||(h.pri&&h.pri[r.key])||r.fan)return true;if(r.abroad)return h.g1>0;
    return graded.some(x=>x.pos<=5)||(h.gw||[]).length>0;}
  if(r.grp==='2')return h.wins>=1;
  if(r.grp==='3')return h.wins>=1;
  return h.cls>=5||graded.length>0;}
function rotOK(h,r){return rotFit(h,r)&&rotReady(h,r)&&rotClass(h,r);}

/* 調教師の提案（月初） */
trainerSuggest=function(){if(!S||S.part==null)return;
  for(const h of racing().filter(h=>h.status==='現役'&&h.trainer&&(h.fat||0)<40)){
    const o=S.month.orders[h.id];if(o&&o.type==='race'&&o.race&&o.race.g)continue;
    if(S.inbox.some(e=>e.type==='g1consult'&&e.data.hid===h.id))continue;
    const tru=P(h.trainer).trust,rs=racesFor(h).filter(r=>r.g&&!r.local&&entryStatus(h,r).st==='確定'&&rotOK(h,r));
    const arima=rs.find(r=>r.key==='有馬記念');
    if(arima&&S.flags.arimaSkipY!==Y(S.t)){pushEv('g1consult',{hid:h.id,key:arima.key,arima:1});continue;}
    if(h.lastSug!=null&&S.t-h.lastSug<2)continue;
    const sc=rs.map(r=>({r,s:ability(h,r.dist,r.surf)+randn()*Math.max(.5,(100-tru)*.05)-r.mean+(r.grade==='G1'?1.5:r.grade==='G2'?.8:.5)})).sort((a,b)=>b.s-a.s)[0];
    if(sc&&sc.s>-3&&(h.lastSug==null||S.t-h.lastSug>=2)){h.lastSug=S.t;pushEv('g1consult',{hid:h.id,key:sc.r.key});}}};

/* ほかの経路（おまかせのG1、厩舎の判断）から来る提案も同じ目で見る */
pushEv=(o=>function(type,d){try{if(type==='g1consult'&&d&&d.hid&&d.key){const h=HZ(d.hid),r=h&&racesFor(h).find(x=>x.key===d.key);
    if(h&&r&&!rotOK(h,r))return;}}catch(e){console.error('rot gate',e);}return o.apply(this,arguments);})(pushEv);

/* おまかせ: 調教師が自分で選ぶレースも、適性と段階に合わせる */
function rotPick(h){const tru=P(h.trainer).trust;
  const c=racesFor(h).filter(r=>!r.local&&!r.abroad&&entryStatus(h,r).st==='確定'&&rotFit(h,r)&&rotClass(h,r)&&rotReady(h,r)&&r.grade!=='G1')
    .map(r=>({r,s:ability(h,r.dist,r.surf)+randn()*Math.max(.5,(100-tru)*.06)-r.mean+(r.g?.5:0)})).sort((a,b)=>b.s-a.s)[0];
  return c&&c.s>-6?c.r:null;}
planOmakase=(o=>function(only){const r=o.apply(this,arguments);try{for(const h of (only||racing()).filter(h=>h.mode==='omakase'&&h.status==='現役'&&h.trainer)){
    const od=S.month.orders[h.id];
    if(od&&od.type==='race'&&od.race&&!(rotFit(h,od.race)&&rotClass(h,od.race)&&rotReady(h,od.race))){
      const alt=rotPick(h);
      if(alt){let j=null;for(const jid of [od.j,h.mainJ,TR(h.trainer)&&TR(h.trainer).jk,'stable'].filter(Boolean)){if(jid==='stable'||askJockey(jid,h,alt)[0]){j=jid;break;}}
        S.month.orders[h.id]={type:'race',race:alt,j:j||'stable',tac:'おまかせ',by:'trainer'};}
      else S.month.orders[h.id]={type:'train',int:'普通',by:'trainer'};}
    const o2=S.month.orders2&&S.month.orders2[h.id];if(o2&&o2.race&&!rotFit(h,o2.race))delete S.month.orders2[h.id];}}catch(e){console.error('rot omk',e);}return r;})(planOmakase);

/* =========================================================
   出来事のテンプレ感を減らす: 同じ相談を毎回しない
   ========================================================= */
const S_ROT=()=>{S.flags.rot=S.flags.rot||{};return S.flags.rot;};
/* 最終追い切り: 初めてのG1と、疲れが残っているときだけ相談。あとは調教師に任せる */
pushEv=(o=>function(type,d){try{const F=S_ROT();
  if(type==='finalWork'&&d&&d.hid){const h=HZ(d.hid);if(h){const first=!(F.fw||{})[h.id];F.fw=F.fw||{};
      if(!first&&(h.fat||0)<=30){log(`${h.name}、${d.race}へ向けて最終追い切り（${TR(h.trainer)?P(h.trainer).n.split(' ')[0]+'厩舎に任せた':'いつも通り'}）`);return;}
      F.fw[h.id]=1;}}
  /* 遠征: 一度決めたやり方は覚えている。同じ競馬場ならそのまま */
  if(type==='tripPlan'&&d&&d.hid){const h=HZ(d.hid),k=d.hid+'|'+d.course,prev=(F.trip||{})[k];
    if(h&&prev!=null){if(prev===0){S.money-=50;if(S.rep)S.rep.cost+=50;addEdge(h,h.temper==='気難しい'?1:.5,d.key);log(`${h.name}、前回と同じく${d.course}へ早めに入厩（50万円）`);}
      else{addEdge(h,h.temper==='気難しい'?-.8:-.1,d.key);log(`${h.name}、${d.course}へは当日輸送`);}return;}}
  /* 密着取材: 同じ馬には一度きり。ほかの馬でも一年は空く */
  if(type==='tv'&&d&&d.hid){F.tv=F.tv||{};if(F.tv[d.hid]||(F.tvT!=null&&S.t-F.tvT<12))return;F.tv[d.hid]=1;F.tvT=S.t;}
  /* 評判の記事: 続けて勝っても、取材の話は数か月に一度 */
  if(type==='repute'){if(F.repT!=null&&S.t-F.repT<4)return;F.repT=S.t;}
  /* 他の馬主からの祝福: 半年に一度まで */
  if(type==='ownerCongrats'){if(F.ocT!=null&&S.t-F.ocT<6)return;F.ocT=S.t;}
}catch(e){console.error('ev gate',e);}return o.apply(this,arguments);})(pushEv);
if(EV.tripPlan){const f0=EV.tripPlan.f;EV.tripPlan.f=(d,i)=>{try{const F=S_ROT();F.trip=F.trip||{};F.trip[d.hid+'|'+d.course]=i;}catch(e){}return f0(d,i);};}

/* ご祝儀: 仕組みの説明は最初の一度だけ。2回目からは短く、前回どうしたかを添える。受け取り方は騎手ごとに */
if(EV.goshugi){const r0=EV.goshugi.r,f0=EV.goshugi.f;
  EV.goshugi.r=d=>{const v=r0(d);try{const F=S_ROT();if(!F.gsN)return v;const jn=JNAME(d.jid),prev=(F.gsJ||{})[d.jid];
    v.body=`${d.race}の進上金（${yen(Math.round(d.pz*.05))}）は${jn}騎手に入る。\n\n${prev!=null?`前に${jn}騎手が勝ったときは、${prev?yen(prev)+'を包んだ':'包まなかった'}。`:`${jn}騎手でG1を勝つのは初めてだ。`}今回はどうするか。`;}catch(e){}return v;};
  EV.goshugi.f=(d,i)=>{const out=f0(d,i);try{const F=S_ROT();F.gsN=(F.gsN||0)+1;F.gsJ=F.gsJ||{};const amt=[0,100,500,1000][i]||0;F.gsJ[d.jid]=amt;
    if(amt){const jn=JNAME(d.jid),reg=(typeof JREG!=='undefined'&&JREG[d.jid])||'p';
      const re={c:`${jn}騎手は封筒を受け取ると、短く「…どうも」とだけ言った。`,k:`${jn}騎手は「ほんま、おおきに」と笑って、封筒を胸ポケットにしまった。`,
        s:`${jn}騎手は「マジっすか…ありがとうございます！」と、何度も頭を下げた。`,r:`${jn}騎手は「Grazie mille」と、両手で握手を求めてきた。`,
        h:`${jn}騎手は「なんも、こったらことしてもらって…」と、照れくさそうに受け取った。`,p:`${jn}騎手は封筒を両手で受け取り、深く頭を下げた。`}[reg]||'';
      return out.replace(/\n\n.*騎手は封筒を両手で受け取り、深く頭を下げた。$/,'\n\n'+re);}}catch(e){}return out;};}
