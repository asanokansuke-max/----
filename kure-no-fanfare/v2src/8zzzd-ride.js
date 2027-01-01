/* =========================================================
   レースの勝負どころを自分で決める
   1) 3コーナー: 内の混み具合・伸びる馬場・ペースを見て、どこへ動くか。正解はレースごとに違う
   2) 直線: 「追え！」の合図を出す。馬が全力で走れる距離（脚）は、馬・流れ・馬場・その日の気配で変わる
      早すぎれば最後に止まり、遅すぎれば脚を余す
      ・騎手の見立て（帯）は腕と信頼が上がるほど狭く正確になる　・手帳（▼）は乗せた回数だけ当たるようになる
      ・パドックの気配がいい日は、どちらの目安よりも脚が長くもつ
   何も押さなければ騎手が全部決める。腕なりの結果で、平均すれば損も得もない
   ========================================================= */
const rdN=s=>{const a=Math.max(1e-6,hash(s+'u')),b=hash(s+'v');return Math.max(-2.2,Math.min(2.2,Math.sqrt(-2*Math.log(a))*Math.cos(6.2832*b)));};
const rdFront=f=>f.used==='逃げ'||f.used==='先行';
function legBase(h){const s=h.st||{};return clamp(335+((s.sta||70)-70)*4+((s.guts||70)-70)*2-((s.kick||70)-70)*2+(hash('leg'+h.id+h.name)-.5)*110,230,460);}
/* what anyone can see today: the pace, the going, the hill, and what was done at the corner */
function legToday(RC,f){const r=RC.race,cc=courseChar(r);return (RC.pace==='ハイ'?(rdFront(f)?-65:-15):RC.pace==='スロー'?40:0)+(r.going&&r.going!=='良'?-25:0)+(cc.hs>=2?-20:0)+((RC.ride&&RC.ride.leg)||0);}
const legCap=(RC,v)=>Math.round(clamp(v,150,Math.min(520,RC.race.dist*.34)));
function legTrue(RC,f){let p=0;try{p=padOf(f).q||0;}catch(e){}return legCap(RC,legBase(f.h)+legToday(RC,f)+p*20-Math.max(0,(f.fat||0)-35)*1.2+rdN(f.name+RC.race.name+S.t+'day')*22);}
function legJock(RC,f){const tr=f.jid&&f.jid!=='stable'&&P(f.jid)?P(f.jid).trust:30,sd=clamp(82-((f.jsk||68)-65)*1.7-(tr-30)*.35,24,90);return {sd,v:legCap(RC,legBase(f.h)+legToday(RC,f)+rdN(f.name+RC.race.name+S.t+'jk')*sd)};}
function legBook(RC,f){const L=f.h.leg;return L&&L.n?{n:L.n,v:legCap(RC,L.v+legToday(RC,f))}:null;}
/* metres too early (+) or too late (-) → worth */
function spurtWorth(x){const a=Math.abs(x);return 2.4-(a<=20?0:(a-20)*(x>0?.042:.03));}
const spurtD=x=>clamp(spurtWorth(x),-2.6,2.4)-SPURT0;const SPURT0=.85;

/* ---------- 1. the corner ---------- */
function cornerRead(RC,f){if(RC.cread)return RC.cread;const n=RC.field.length,lead=f.used==='逃げ';
  const c=clamp(hash(RC.race.name+S.t+'crowd')*.9+(n>=15?.16:n<=9?-.16:0)+(f.used==='追込'?.08:0),0,1);
  return RC.cread={lead,c,crowd:c<.36?'すいている':c<.66?'ふつう':'詰まっている',bias:(RC.flow&&RC.flow.bias)||''};}
function cornerOpts(RC,f){const q=cornerRead(RC,f),p=RC.pace,b=q.bias;
  const early=p==='スロー'?{d:.85+(rdFront(f)?0:.25),leg:-35}:p==='ハイ'?{d:-1.1,leg:-70}:{d:.15,leg:-45};
  const out={d:b==='外'?1.15:b==='内'?-.8:.2+(rdFront(f)?-.25:.15),leg:-10};
  if(q.lead)return {out,early,in:{d:p==='ハイ'?.9:p==='スロー'?-.3:.45,leg:45}};
  const ok=clamp(.95-.78*q.c+((f.jsk||70)-70)*.008,.1,.95),win=1.75+(b==='内'?.5:b==='外'?-.7:0);
  return {out,early,in:{ok,win,lose:-1.7,d:ok*win-(1-ok)*1.7,leg:15}};}
const CORNER0=.6;
const CN=q=>q.lead?{out:['外へ持ち出す','伸びる馬場を通す'],in:['息を入れる','直線に脚を残す'],early:['突き放す','先に差を広げる']}:{out:['外に出す','確実だが、距離を走る'],in:['内を突く','開けば大きい'],early:['早めに動く','脚を使って前へ']};
const rideSay=t=>{try{r3dCall(t);}catch(e){}};
showDecision=function(RC){if(RC.dec||!R3D)return;const f=decMine(RC).filter(x=>!x.out).sort((a,b)=>(a.pop||9)-(b.pop||9))[0];RC.dec={k:null};if(!f||!f.h)return;
  const side=document.querySelector('#r3d .side'),calls=document.getElementById('r3dcalls');if(!side||!calls)return;
  const q=cornerRead(RC,f),N=CN(q),first=!S.flags.rideTut;RC.ride={f,leg:0,self:false,done:false,from:R3D.rem||900};RC.ride.till=Math.max(430,RC.ride.from-230);
  const el=document.createElement('div');el.className='dec';el.id='r3ddec';
  el.innerHTML=`<div class="h">3コーナー　どう動く？<small>${esc(f.name.length>8?f.name.slice(0,8)+'…':f.name)} ${R3D.mePos||f.pos}番手</small></div>
    <div class="rd-f"><span><i>ペース</i><b class="${RC.pace==='ハイ'?'r':RC.pace==='スロー'?'b':''}">${RC.pace==='ハイ'?'速い':RC.pace==='スロー'?'遅い':'平均'}</b></span><span><i>${q.lead?'後ろの馬':'内の進路'}</i><b class="${!q.lead&&q.c>=.66?'r':!q.lead&&q.c<.36?'g':''}">${q.lead?'迫っている':q.crowd}</b></span><span><i>伸びる馬場</i><b class="${q.bias?'g':''}">${q.bias==='内'?'内':q.bias==='外'?'外':'差はない'}</b></span></div>
    <div class="bt">${['out','in','early'].map(k=>`<button data-k="${k}">${N[k][0]}<small>${N[k][1]}</small></button>`).join('')}</div>
    <button class="rd-auto" data-k="auto">騎手に全部任せる</button><div class="bar"><i id="r3ddecb"></i></div>${first?'<div class="q">進路を決めると、直線の「追え！」の合図も自分で出せる。</div>':''}`;
  calls.before(el);el.onclick=e=>{const b=e.target.closest('button');if(b)decide(RC,b.dataset.k);};try{se('select');}catch(e){}};
decide=function(RC,k){if(!RC.dec||RC.dec.k||!RC.ride)return;RC.dec.k=k;const R0=RC.ride,f=R0.f,O=cornerOpts(RC,f),q=RC.cread,el=document.getElementById('r3ddec');const X={wide:{},go:{}};
  if(k==='auto'){/* the rider reads it as well as he can */const ks=['out','in','early'],best=ks.sort((a,b)=>O[b].d-O[a].d)[0];k=R()<clamp(.5+((f.jsk||68)-60)/75,.4,.95)?best:pick(ks);R0.auto=true;}
  const o=O[k];let d=o.d,t='';R0.k=k;R0.leg=o.leg;
  if(k==='in'&&!q.lead){const ok=R()<o.ok;d=ok?o.win:o.lose;X.wide[f.no]=0;t=ok?`${f.name}、内からスルスルと！ 進路が開いた！`:`${f.name}、内で前が壁！ 行き場がない！`;R0.ok=ok;}
  else if(k==='in')t=`${f.name}、ここで息を入れた。脚はたまっているか！`;
  else if(k==='out'){X.wide[f.no]=3.6;t=d>.6?`${f.name}、伸びる外へ持ち出した！`:`${f.name}、外へ持ち出した！`;}
  else{X.go[f.no]=820;t=d>0?`${f.name}、早めに動いて先頭集団へ！`:`${f.name}、早めに動いたが、流れは速いぞ！`;}
  R0.cd=d;const v=d-CORNER0;f.perf+=v;if(f.why)f.why.dec=d;RC.dec.d=d;
  if(el){if(R0.auto){el.innerHTML='<div class="q">騎手に任せた。</div>';setTimeout(()=>el.remove(),1800);}else el.remove();}
  if(R0.auto){R0.press=rideAutoAt(RC);R0.jgo=true;X.go[f.no]=R0.press;}else{S.flags.rideTut=1;R0.self=true;X.go[f.no]=k==='early'?820:0;}
  r3dRegap(RC,X);if(!R0.auto||k!=='in'||R0.ok!=null)rideSay(t);if(R0.self)spurtPanel(RC);};
/* ---------- 2. the straight ---------- */
function rideAutoAt(RC){const f=RC.ride.f;return legCap(RC,legJock(RC,f).v+randn()*14);}
const SPX=600,spPct=m=>clamp((SPX-m)/SPX*100,0,100);
function spurtPanel(RC){const R0=RC.ride,f=R0.f,J=legJock(RC,f),B=legBook(RC,f),calls=document.getElementById('r3dcalls');if(!calls)return;let pq=0;try{pq=padOf(f).q||0;}catch(e){}
  const w=clamp(J.sd*.9,26,80),a=spPct(J.v+w),b=spPct(Math.max(0,J.v-w)),jn=(f.jname||'騎手').split(' ')[0];
  const seen=RC.padDone||RC.padPick,hint=seen&&Math.abs(pq)>=.6?(pq>0?'今日は気配がいい。目安より長く脚が続きそうだ':'今日は気配がひと息。目安より脚が短いかもしれない'):B?`▼は手帳の目安（${B.n}戦ぶん）`:'この馬の脚は、まだわからない。走らせるほど手帳に残る';
  const el=document.createElement('div');el.className='dec ridep';el.id='r3dsp';
  el.innerHTML=`<div class="h">追い出しの合図<small>残り<b id="rdrem">${Math.min(999,R3D.rem||SPX)}</b>m</small></div>
   <div class="rd-g"><div class="rd-band" style="left:${a}%;width:${Math.max(3,b-a)}%"></div>${B?`<em style="left:${spPct(B.v)}%">▼</em>`:''}<i id="rdneedle" style="left:${spPct(R3D.rem||SPX)}%"></i></div>
   <div class="rd-s"><span>600m</span><span>帯：${esc(jn)}騎手の見立て</span><span>ゴール</span></div><div class="q">${esc(hint)}</div>
   <button class="rd-go" id="rdgo" disabled>直線を待て…</button>`;
  calls.before(el);const g=el.querySelector('#rdgo');g.addEventListener('pointerdown',e=>{e.preventDefault();spurtGo(RC,false);});g.addEventListener('click',()=>spurtGo(RC,false));}
function spurtGo(RC,forced,at){const R0=RC.ride;if(!R0||!R0.self||R0.press)return;const f=R0.f,rem=at!=null?at:Math.round((R3D&&R3D.rem)||0);if(!forced&&rem>SPX)return;
  R0.press=Math.max(1,rem);R0.best=legTrue(RC,f);const x=R0.press-R0.best,d=spurtD(x);R0.x=x;R0.sd=d;R0.done=true;
  /* too soon looks good at first: the fade comes inside the last furlong */
  const show=!forced&&x>45&&rem>170?Math.max(1.2,d+1.2):d;f.perf+=show;R0.pend=d-show;
  const p=document.getElementById('r3dsp');if(p)p.remove();r3dRegap(RC,{go:{[f.no]:Math.max(rem+260,300)},wide:{}});
  if(!forced){const v=document.getElementById('r3dvid');if(v){const s=document.createElement('div');s.className='shout';s.textContent='追え！';v.appendChild(s);setTimeout(()=>s.remove(),950);}try{navigator.vibrate&&navigator.vibrate(35);se('select');}catch(e){}}
  rideSay(forced?`${f.name}、ここでようやく追い出した！`:x>45?`${f.name}、もう追い出した！ 早いか、どうだ！`:x<-60?`${f.name}、ようやく追い出した！ 届くか！`:`${f.name}、絶好の手応えで追い出した！`);}
/* the fade, and everything still open when the race is skipped or ends */
function rideSettle(RC,fade){const R0=RC&&RC.ride;if(!R0)return;if(R0.self&&!R0.press&&!fade){/* skipped: the rider does it */R0.jgo=true;R0.self2=true;spurtGo(RC,true,rideAutoAt(RC));}
  if(R0.pend){R0.f.perf+=R0.pend;R0.pend=0;r3dRegap(RC,{});if(fade)rideSay(`${R0.f.name}、脚いろが鈍った！ 苦しくなった！`);}
  if(R0.jgo&&R0.auto&&!R0.done){R0.done=true;R0.best=legTrue(RC,R0.f);R0.x=R0.press-R0.best;R0.sd=spurtD(R0.x);R0.f.perf+=R0.sd;r3dRegap(RC,{});}}
r3dState=(o=>function(d){const RC=R3D&&R3D.RC;const r=o.apply(this,arguments);if(!RC||!RC.ride||d.phase!=='race'||d.rem==null)return r;const R0=RC.ride,rem=d.rem;
  if(!RC.dec.k){const b=document.getElementById('r3ddecb');if(b)b.style.width=clamp((rem-R0.till)/Math.max(1,R0.from-R0.till)*100,0,100)+'%';if(rem<=R0.till)decide(RC,'auto');}
  else if(R0.self&&!R0.press){const n=document.getElementById('rdneedle'),t=document.getElementById('rdrem'),g=document.getElementById('rdgo');if(n)n.style.left=spPct(rem)+'%';if(t)t.textContent=rem;
    if(g&&g.disabled&&rem<=SPX){g.disabled=false;g.textContent='追え！';}if(rem<=100)spurtGo(RC,true);}
  else if(R0.pend&&rem<=150)rideSettle(RC,true);
  else if(R0.auto&&!R0.done&&rem<=R0.press)rideSettle(RC,true);
  return r;})(r3dState);
document.addEventListener('click',e=>{if(e.target&&e.target.id==='r3dsk'&&R3D&&R3D.RC){const RC=R3D.RC;['r3ddec','r3dsp'].forEach(i=>{const x=document.getElementById(i);if(x)x.remove();});if(RC.ride&&!RC.dec.k)decide(RC,'auto');rideSettle(RC);}},true);
showBoard=(o=>function(){const RC=UI.race;try{if(RC&&RC.ride&&!RC.ride.closed){RC.ride.closed=1;if(!RC.dec.k)decide(RC,'auto');rideSettle(RC);}}catch(e){console.error('ride',e);}return o.apply(this,arguments);})(showBoard);

/* ---------- afterwards: what the legs really were, and the notebook ---------- */
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{(RC.order||[]).filter(f=>f.mine&&f.h&&!f.out).forEach(f=>{const h=f.h,mineR=RC.ride&&RC.ride.f===f,best=mineR&&RC.ride.best||legTrue(RC,f),v=clamp(best-legToday(RC,f),200,490);
    const L=h.leg||{n:0,v:0};h.leg={n:L.n+1,v:Math.round((L.v*Math.min(L.n,5)+v)/(Math.min(L.n,5)+1))};});}catch(e){console.error('leg',e);}return r;})(applyRace);
reviewOf=(o=>function(RC,f){const v=o.apply(this,arguments);try{const R0=RC.ride;if(!R0||R0.f!==f)return v;
   /* the old line about the corner gives way to one that says why */
   v.it=v.it.filter(x=>!/3コーナー/.test(x[1]));const q=RC.cread,d=R0.cd,N=CN(q)[R0.k][0],c=R0.k==='in'&&!q.lead?(R0.ok?'進路が開いた':`前が壁になった（内は${q.crowd}）`):R0.k==='out'?(q.bias==='外'?'外の伸びる馬場を通せた':q.bias==='内'?'内が伸びる馬場で、外は損だった':'馬場に差はなく、効きは小さかった'):R0.k==='early'?(RC.pace==='スロー'?'遅い流れで先手を取れた':RC.pace==='ハイ'?'速い流れで脚を使わされた':'平均的な流れで、効きは小さかった'):(RC.pace==='ハイ'?'速い流れで息が入った':'直線の脚が長くなった');
   v.it.unshift([d>=.5?'p':d<=-.3?'m':'n',`3コーナーで${R0.auto?'騎手が':''}「${N}」。${c}`,d]);
   if(R0.best!=null){const x=Math.round(R0.x),who=R0.auto||R0.self2?'騎手が':'';v.it.unshift([x>45||x<-60?'m':Math.abs(x)<=30?'p':'n',`残り${R0.press}mで${who}追い出し。脚が続くのは${R0.best}mだった（${Math.abs(x)<=30?'ぴったり':x>0?`${x}m早い`:`${-x}m遅い`}）`,R0.sd]);}
   if(R0.self&&!R0.self2)v.nx=R0.x>45?(f.pos===1?'勝ったが、追い出しは早かった。相手が強くなると止まってしまう。':'追い出しが早く、最後に止まった。次はもう少し我慢して。'):R0.x<-60?(f.pos===1?'勝ったが、まだ脚を余していた。もう少し早く追い出せる。':'脚を余した。次はもう少し早く追い出したい。'):v.nx;}catch(e){console.error('ride review',e);}return v;})(reviewOf);
knownText=(o=>function(h){const r=o.apply(this,arguments);const L=h&&h.leg;if(!L||!L.n)return r;const s=`脚が続くのは、残り${Math.round(L.v/10)*10}mあたりから（${L.n}戦ぶんの手帳）`;return /class="muted"/.test(r)&&/まだ/.test(r)?s:r+'　'+s;})(knownText);
(function(){const st=document.createElement('style');st.textContent=`
#r3d .rd-f{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#r3d .rd-f span{display:grid;gap:1px;text-align:center;padding:5px 2px;border-radius:8px;background:rgba(0,0,0,.3)}#r3d .rd-f i{font-style:normal;font-size:10px;opacity:.7}#r3d .rd-f b{font-size:13px;white-space:nowrap}
#r3d .rd-f b.g{color:#8fe3ae}#r3d .rd-f b.r{color:#ff9d8c}#r3d .rd-f b.b{color:#9cc9ff}
#r3d .rd-auto{min-height:36px;border:0;background:none;color:#cfd9d2;font:600 12px "Zen Kaku Gothic New",sans-serif;text-decoration:underline;text-underline-offset:3px}
#r3d .rd-g{position:relative;height:26px;margin-top:10px;border-radius:7px;background:linear-gradient(90deg,rgba(255,255,255,.1),rgba(255,255,255,.2));}
#r3d .rd-band{position:absolute;top:0;bottom:0;border-radius:5px;background:linear-gradient(90deg,rgba(226,185,59,.3),#e2b93b,rgba(226,185,59,.3))}
#r3d .rd-g em{position:absolute;top:-13px;transform:translateX(-50%);font:700 13px/1 sans-serif;color:#8fe3ae}
#r3d .rd-g i{position:absolute;top:-4px;bottom:-4px;width:4px;margin-left:-2px;border-radius:2px;background:#fff;box-shadow:0 0 8px #fff;transition:left .16s linear}
#r3d .rd-s{display:flex;justify-content:space-between;font-size:10px;opacity:.75}
#r3d .rd-go{min-height:60px;border:0;border-radius:12px;background:linear-gradient(180deg,#e2503c,#b5121b);color:#fff;font:900 24px "Zen Kaku Gothic New",sans-serif;letter-spacing:.12em;touch-action:manipulation}#r3d .rd-go:active{transform:scale(.97)}#r3d .rd-go:disabled{background:rgba(255,255,255,.1);color:rgba(255,255,255,.55);font-size:15px}
#r3d .dec .h small b{font-size:16px}#r3d .side:has(.ridep) .cheer,#r3d .side:has(.dec) .cams,#r3d .side:has(.dec) .cheer{display:none}
#r3d.wide .rd-go{min-height:48px;font-size:20px}#r3d.wide .rd-f b{font-size:11.5px}#r3d.wide .rd-auto{min-height:28px}`;document.head.appendChild(st);})();
