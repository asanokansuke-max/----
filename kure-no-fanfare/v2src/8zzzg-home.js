/* =========================================================
   ホーム: 自分の馬が立っている「舞台」
   ・3Dから切り出した自分の馬が、厩舎の前（放牧中なら放牧地）に立つ。息をし、首を動かし、さわると反応する
   ・調子は姿でもわかる: 調子がいいと首が高く、疲れていると低い。◀▶か横になぞって、馬を替える
   ・馬への指示は下の四つのボタンから。目標・手紙・セリ・ニュースは、まわりの札から開く
   ・馬ごとの細かいカードの一覧は「厩舎」に移した（中身はこれまでと同じ）
   ・季節で光と舞うものが変わり、月初は朝、人に会ったあとは夕方になる
   ========================================================= */
const HM={i:0,hid:null,list:false,el:null,nx:.12,to:.12,tap:0,say:null,im:{},raf:0,last:0,key:''};
const hmStill=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
/* the cards that now open from the home stage are left out of the 厩舎 list */
[['roadCard',f=>roadCard=f,()=>roadCard],['bigCard',f=>bigCard=f,()=>bigCard],['goalCard',f=>goalCard=f,()=>goalCard],['tipCard',f=>tipCard=f,()=>tipCard]].forEach(([,set,get])=>{const o=get();set(function(){return HM.list?'':o.apply(this,arguments);});});

/* ---- who is on the stage ---- */
function hmHorses(){const a=racing();return a.length?a:mine().filter(h=>['育成','1歳'].includes(h.status));}
function hmHorse(){const L=hmHorses();if(!L.length)return null;let i=L.findIndex(h=>h.id===HM.hid);if(i<0){i=Math.max(0,L.findIndex(h=>h.status==='現役'));}HM.i=i;HM.hid=L[i].id;return L[i];}
const hmField=h=>h&&h.status!=='現役'&&h.status!=='休養';
const HMMOOD={best:['絶好調','↑',0],up:['好調','↗',.02],mid:['ふつう','→',.16],tired:['お疲れ','↘',.72],inj:['治療中','＋',.62],out:['放牧中','♪',.2],young:['育成中','☆',.1]};
function hmMood(h){if(['育成','1歳'].includes(h.status))return 'young';const m=stallMood(h);return m==='up'&&(h.cond||0)>=5?'best':m;}
function hmLine(h,tap){const m=hmMood(h),b=h.bond||0,o=S.month.orders[h.id],n=h.name;
  if(tap){if(m==='inj')return '脚をかばいながら、鼻先だけ寄せてきた。';
    if(b<30)return pick(['耳を伏せて、少し離れた。まだ警戒している。','ちらりと見ただけで、そっぽを向いた。']);
    if(m==='tired')return pick(['ゆっくりと首を下げてきた。だいぶ疲れているようだ。','まぶたが重そうだ。少し休みたいのかもしれない。']);
    return b>=70?pick(['うれしそうに鼻を鳴らした。','あなたの手に、そっと鼻先を押しつけてきた。','ブルルッ。今日はごきげんだ。']):pick(['首を下げて、においを確かめている。','耳をぴんと立てて、こちらを見た。']);}
  if(o&&o.type==='race')return `今月は${o.race.name}。${m==='tired'?'疲れが抜けきるかどうか。':m==='best'||m==='up'?'仕上がりはいい。':'あとは、その日を待つだけ。'}`;
  return {best:'毛づやがぴかぴかだ。いつでも走れる。',up:'足どりが軽い。走りたがっている。',mid:'落ち着いて、こちらを見ている。',tired:'首が下がっている。疲れがたまっているようだ。',inj:`治療中。復帰まであと${h.rest||1}か月。`,out:'草の上で、のんびり過ごしている。',young:'デビューの日を、ここで待っている。'}[m];}

/* ---- the living picture: kept between redraws, so the page never blinks ---- */
function hmImg(k,src){const c=HM.im[k];if(c)return c;const im=new Image();im.onload=()=>{im.ok=1;HM.dirty=1;hmRun();};im.src=src;return HM.im[k]=im;}
function hmStage(){if(HM.el)return HM.el;const el=document.createElement('div');el.className='hm-pic';el.innerHTML='<div class="hm-bg"></div><div class="hm-sun"></div><canvas class="hm-cv" width="672" height="640" aria-hidden="true"></canvas><div class="hm-fx" aria-hidden="true"></div>';
  let x0=null;el.addEventListener('pointerdown',e=>{x0=e.clientX;HM.y0=e.clientY;});
  el.addEventListener('pointerup',e=>{if(x0==null)return;const d=e.clientX-x0,v=Math.abs(e.clientY-HM.y0);x0=null;if(Math.abs(d)>40&&Math.abs(d)>v)hmTurn(d<0?1:-1);else if(Math.abs(d)<10&&v<10)hmTap(e);});
  el.addEventListener('pointercancel',()=>{x0=null;});return HM.el=el;}
const HMNX=[-.14,-.05,.04,.11,.18,.25,.34,.44,.56,.7,.85,1];
function hmKey(h){const i=Math.max(0,['鹿毛','黒鹿毛','青鹿毛','栗毛','芦毛'].indexOf(h.coat));return i+(i<4&&h.blaze?'1':'0');}
function hmDraw(t){const h=HM.h,cv=HM.el&&HM.el.querySelector('canvas');if(!cv)return;const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,672,640);if(!h)return;
  const k=hmKey(h),b=hmImg('b'+k,HMPIC.b[k]),n=hmImg('n'+k,HMPIC.n[k]);if(!b.ok||!n.ok)return;
  const sc=h.status==='1歳'?.8:h.status==='育成'?.9:1,br=1+.0035*Math.sin(t*1.5),X=(672-560*sc)/2-6,Y=618-553*sc;
  /* on the ground: one wide soft shadow, and a dark one under each hoof */
  const sh=(x,y,a,c,o,r)=>{g.save();g.translate(X+x*sc,Y+y*sc);g.rotate(r||0);g.scale(1,c/a);const q=g.createRadialGradient(0,0,0,0,0,a*sc);q.addColorStop(0,`rgba(20,12,4,${o})`);q.addColorStop(.55,`rgba(20,12,4,${o*.6})`);q.addColorStop(1,'rgba(20,12,4,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,a*sc,0,7);g.fill();g.restore();};
  sh(365,528,255,34,.62,-.1);sh(208,547,42,10,.6);sh(503,505,48,11,.6);
  /* the head and neck between two drawn positions, mixed so that it glides */
  let i=0;while(i<10&&HMNX[i+1]<HM.nx)i++;const f=clamp((HM.nx-HMNX[i])/(HMNX[i+1]-HMNX[i]),0,1);
  const buf=HM.buf||(HM.buf=document.createElement('canvas'));buf.width=560;buf.height=560;const q=buf.getContext('2d');q.drawImage(b,0,0);q.clearRect(48,12,236,276);
  const part=(j,a)=>{if(a<=0)return;q.globalAlpha=a;q.drawImage(n,(j%4)*236,(j>>2)*276,236,276,48,12,236,276);};q.globalCompositeOperation='lighter';part(i,1-f);part(i+1,f);q.globalAlpha=1;q.globalCompositeOperation='source-over';
  g.translate(X,Y+553*sc);g.scale(sc,sc*br);g.drawImage(buf,0,-553);}
function hmTick(ms){HM.raf=0;if(!hmOn())return;const t=ms/1000;if(ms-HM.last>=31||HM.dirty){const dt=Math.min(.1,(ms-HM.last)/1000);HM.last=ms;HM.dirty=0;
    let to=HM.to+.05*Math.sin(t*.55)+.03*Math.sin(t*1.3+1);const a=t-HM.tap;
    if(HM.h&&a>=0&&a<2.6){const e=Math.min(1,a/.35)*(1-Math.max(0,(a-1.9)/.7)),w=(HM.h.bond||0)<30;to=to*(1-e)+(w?-.14:.86+.14*Math.sin(a*6))*e;}
    HM.nx+=(to-HM.nx)*(1-Math.exp(-dt*(a<2.6?7:2.4)));hmDraw(t);}
  if(!hmStill())HM.raf=requestAnimationFrame(hmTick);}
function hmOn(){return !!(HM.el&&HM.el.isConnected&&!document.hidden&&$('#modal').hidden&&!document.getElementById('r3d')&&!document.getElementById('vs3d'));}
function hmRun(){if(!HM.raf&&hmOn())HM.raf=requestAnimationFrame(hmTick);}
document.addEventListener('visibilitychange',hmRun);closeModal=(o=>function(){const r=o.apply(this,arguments);hmRun();return r;})(closeModal);setInterval(hmRun,900);
function hmTurn(d){const L=hmHorses();if(L.length<2)return;HM.i=(HM.i+d+L.length)%L.length;HM.hid=L[HM.i].id;HM.say=null;HM.slide=d;try{se('select');}catch(e){}render();}
function hmTap(e){const h=HM.h;if(!h)return;HM.tap=performance.now()/1000;HM.say={hid:h.id,t:hmLine(h,true)};const b=document.querySelector('.hm-say');if(b){b.textContent=HM.say.t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');}
  try{se((h.bond||0)<30?'snort':'nicker');}catch(x){}
  if((h.bond||0)>=30&&!hmStill()){const r=HM.el.getBoundingClientRect();for(let i=0;i<4;i++){const s=document.createElement('i');s.className='hm-ht';s.textContent='♥';s.style.cssText=`left:${e.clientX-r.left-8+(i-1.5)*16}px;top:${e.clientY-r.top-14}px;animation-delay:${i*.09}s`;HM.el.appendChild(s);setTimeout(()=>s.remove(),1500);}}hmRun();}

/* ---- season and hour ---- */
function hmScene(h){const m=M(S.t),el=hmStage(),hr=S.inbox.length?'am':S.month.met?'pm':'day',se0=[12,1,2].includes(m)?'win':m<=4?'spr':m<=8?'sum':'aut',fd=hmField(h);
  const key=[hr,se0,fd].join();if(HM.key!==key){HM.key=key;el.className=`hm-pic ${hr} ${se0}`;el.querySelector('.hm-bg').style.backgroundImage=`url(${HMPIC.bg[fd?'fd':'st']})`;
    const n={win:16,spr:12,aut:9,sum:0}[se0];el.querySelector('.hm-fx').innerHTML=hmStill()?'':Array.from({length:n},(_,i)=>`<i style="left:${(i*37+11)%100}%;animation-duration:${7+(i*5)%6}s;animation-delay:-${(i*3.7)%12}s;--s:${.6+((i*7)%6)/8}"></i>`).join('');}
  HM.h=h;if(h)HM.to=HMMOOD[hmMood(h)][2];HM.dirty=1;return el;}

/* ---- the page ---- */
const HMI={goal:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',mail:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4"/>',sale:'<path d="M13.5 4.5l6 6M11 7l6 6M14.8 5.8l-5 5 3.400 3.400 5-5M11 12.500L4 19.500"/>',
  train:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M10 2.500h4M12 2.500V6M18.500 6.500l1.500 1.500"/>',race:'<path d="M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0"/>',meet:'<path d="M12 20S4 15 4 9.300A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 1.800C20 15 12 20 12 20z"/>',info:'<path d="M6 3.500h9l4 4V20.500H6zM9 10h7M9 13.500h7M9 17h4"/>'};
const hmI=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${HMI[k]}</svg>`;
function hmQuest(){const R=roadNow();let a;if(!R)a=`<button class="hm-q new" data-act="roadOpen"><small>馬主としての夢</small><b>目指す頂点を決めよう</b></button>`;
  else{const k=roadK(),D=roadScan(k),n=roadLeft(R),cur=R.st.findIndex((_,i)=>!D[i]);a=`<button class="hm-q" data-act="roadView"><small>目指す頂点</small><b>${R.s}<em>${n===0?'今月':`あと${n}か月`}</em></b><span class="hm-st" aria-label="${Object.keys(D).length}段まで到達">${R.st.map((_,i)=>`<i class="${D[i]?'ok':i===cur?'cur':''}"></i>`).join('')}<u>${cur<0?'制覇':esc(R.st[cur][0].replace('ドバイワールドカップ','ドバイWC'))}</u></span></button>`;}
  return a;}
/* the one big race being prepared for: how many months are left, or a plus when there is none yet */
function hmBigB(){const B=S.big,h=typeof bigHorse==='function'&&bigHorse(),I=`${hmI('race')}<span>大目標</span>`;
  if(B&&h&&!(B.done&&B.t<S.t)){const l=B.t-S.t;return `<button class="hm-b big" data-act="hmBig" aria-label="大目標 ${esc(h.name)} ${esc(B.key)}">${I}<i>${B.done?`${B.done.pos||'—'}着`:l>0?`あと${l}`:'本番'}</i></button>`;}
  return mine().some(x=>['現役','放牧'].includes(x.status)&&x.starts>0)?`<button class="hm-b" data-act="bigOpen">${I}<u>＋</u></button>`:'';}
function hmSide(){const n=S.inbox.length,G=(goalCard(),S.goals),d=G?G.list.filter(g=>g.done).length:0,T=G?G.list.length:0;
  return `${n?`<button class="hm-b hot" data-act="advance">${hmI('mail')}<span>手紙</span><i>${n}</i></button>`:''}${S.sale?`<button class="hm-b sale" data-act="tab" data-tab="sale">${hmI('sale')}<span>セリ</span><i>!</i></button>`:''}${hmBigB()}<button class="hm-b" data-act="hmGoals">${hmI('goal')}<span>目標</span><u>${d}/${T}</u></button><button class="hm-b" data-act="hmNews">${hmI('news')}<span>ニュース</span></button>`;}
function hmOrder(h){const o=S.month.orders[h.id],om=h.mode==='omakase';if(h.status!=='現役')return h.status;if(!o)return om?'お任せ':'未定';return (om?'お任せ・':'')+(o.type==='race'?'出走':o.type==='rest'?'放牧へ':o.int);}
function hmCmds(h){const act=h.status==='現役',o=S.month.orders[h.id],rc=o&&o.type==='race',can=act&&(rc||racesFor(h).length),u=S.month.touched[h.id]||0,sick=S.restPenalty>0;
  return `<div class="hm-cmd"><button class="c1" data-act="hmTrain" ${act?'':'disabled'}>${hmI('train')}<b>調教</b><small>${rc?'出走に備える':esc(hmOrder(h))}</small></button>
   <button class="c2 ${rc?'on':''}" data-act="${h.mode==='omakase'?'hmCard':'reg'}" data-hid="${h.id}" ${can?'':'disabled'}>${hmI('race')}<b>レース</b><small>${rc?esc(o.race.name):can?'登録できる':'今月はなし'}</small></button>
   <button class="c3" data-act="touch" data-hid="${h.id}" ${sick?'disabled':''}>${hmI('meet')}<b>会う</b><small class="pips" aria-label="今月${u}回">${sick?'療養中':[0,1,2].map(i=>`<i class="${i<3-u?'on':''}"></i>`).join('')}</small></button>
   <button class="c4" data-act="hmCard">${hmI('info')}<b>くわしく</b><small>記録と管理</small></button></div>`;}
function hmHome(){const h=hmHorse(),L=hmHorses(),tip=tipCard();const m=h&&hmMood(h),MD=h&&HMMOOD[m];
  const say=h&&(HM.say&&HM.say.hid===h.id?HM.say.t:hmLine(h));
  const plate=h?`<div class="hm-pl"><div class="hm-nm">${L.length>1?'<button class="hm-ar" data-act="hmPrev" aria-label="前の馬">◀</button>':''}<div class="nmx"><h2${h.name.length>9?' class="lg"':''}>${esc(h.name)}</h2><p>${h.sex}${ageOf(h)}　${CLSN[h.cls]&&!['育成','1歳'].includes(h.status)?CLSN[h.cls]:h.status}　${h.starts}戦${h.wins}勝${h.g1?`　<span class="gr G1">G1 ${h.g1}勝</span>`:''}</p></div>${L.length>1?'<button class="hm-ar" data-act="hmNext" aria-label="次の馬">▶</button>':''}</div>
     <div class="hm-mt"><span class="hm-cd m-${m}"><i>${MD[1]}</i>${MD[0]}</span>${hearts(h.bond)}${L.length>1?`<span class="hm-dt" aria-label="${L.length}頭中${HM.i+1}頭目">${L.length<=8?L.map((x,i)=>`<i class="${i===HM.i?'on':''}"></i>`).join(''):`${HM.i+1}/${L.length}`}</span>`:''}</div></div>${hmCmds(h)}`
   :`<div class="hm-pl none"><h2>馬房は、まだ空っぽだ</h2><p>${S.inbox.length?'手紙を読めば、最初の一頭に会えるかもしれない。':'セリ（4月・7月）か、牧場の馬の入厩を待とう。'}</p></div><div class="hm-cmd two"><button class="c3" data-act="tab" data-tab="farm">${hmI('meet')}<b>牧場へ行く</b></button></div>`;
  return `<div class="hm ${tip?'tip':''}"><div id="hmpic"></div><div class="hm-top"><div class="hm-l">${hmQuest()}</div><div class="hm-r">${hmSide()}</div></div><div class="hm-bot">${h&&!tip?`<div class="hm-say">${esc(say)}</div>`:''}${S.restPenalty>0?`<div class="hm-sick">${esc(S.parent.name)}は療養中（あと${S.restPenalty}か月）。人にも馬にも会えない。</div>`:''}${tip||plate}</div></div>`;}
vStable=(o=>function(){if(UI.hv!=='barn')return hmHome();HM.list=true;try{return o.apply(this,arguments);}finally{HM.list=false;}})(vStable);

/* ---- what the buttons do ---- */
ACT.hmPrev=()=>hmTurn(-1);ACT.hmNext=()=>hmTurn(1);
ACT.hmGoals=()=>openModal(`${goalCard()}<button class="btn pri" data-act="close">閉じる</button>`);
ACT.hmBig=()=>openModal(`${bigCard()}<button class="btn" data-act="close">閉じる</button>`);
ACT.hmNews=()=>openModal(`<h2>ニュース</h2><div class="panel news"><ul>${S.news.slice(0,14).map(n=>`<li><span class="num">${dstr(n.t)}</span><span>${esc(n.s)}</span></li>`).join('')||'<li class="muted">まだ何もない</li>'}</ul></div><button class="btn pri" data-act="close">閉じる</button>`);
const hmSheet=h=>`<div class="hm-card" data-hid="${h.id}">${hCard(h)}</div><button class="btn" data-act="close">閉じる</button>`;
ACT.hmCard=()=>{const h=hmHorse();if(!h)return;openModal(hmSheet(h));render();};
const HMT=[['軽め','疲れを残さず、調子を整える','1'],['普通','いつもの稽古。迷ったらこれ','2'],['強め','力はつくが、疲れもたまる','3']];
ACT.hmTrain=()=>{const h=hmHorse();if(!h||h.status!=='現役')return;const o=S.month.orders[h.id],om=h.mode==='omakase',on=k=>!om&&o&&(o.type==='train'?o.int===k:o.type==='rest'&&k==='放牧'),MD=HMMOOD[hmMood(h)];
  openModal(`<h2>${esc(h.name)}の今月<small class="hm-cd m-${hmMood(h)}"><i>${MD[1]}</i>${MD[0]}</small></h2>${o&&o.type==='race'?`<p class="hm-warn">いまは${esc(o.race.name)}に出走登録している。ここで選び直すと、登録は取り消しになる。</p>`:''}
   <div class="hm-tr">${HMT.map(([k,d,n])=>`<button class="t${n} ${on(k)?'on':''}" data-act="hmSet" data-k="${k}"><span class="lv" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=+n?'on':''}"></i>`).join('')}</span><b>${k}</b><small>${d}</small></button>`).join('')}
   <button class="tr ${on('放牧')?'on':''}" data-act="hmSet" data-k="放牧"><span class="lv" aria-hidden="true">♪</span><b>放牧</b><small>牧場で一か月、ゆっくり休ませる</small></button>
   <button class="to ${om?'on':''}" data-act="hmSet" data-k="お任せ"><span class="lv">${avatar(h.trainer,34)}</span><b>調教師に任せる</b><small>${esc(P(h.trainer)?.n||'')}が状態を見て決める</small></button></div>`);};
ACT.hmSet=d=>{const h=hmHorse();if(!h)return;closeModal();
  if(d.k==='お任せ'){if(h.mode!=='omakase')ACT.mode({hid:h.id,m:'omakase'});else render();}
  else{if(h.mode==='omakase')h.mode='self';ACT.ord(d.k==='放牧'?{hid:h.id,ty:'rest'}:{hid:h.id,ty:'train',int:d.k});}
  HM.say={hid:h.id,t:d.k==='お任せ'?`${(P(h.trainer)?.n||'調教師').split(' ')[0]}「お任せください」`:d.k==='放牧'?'来月は牧場で休む。':`今月は「${d.k}」でいく。`};HM.tap=performance.now()/1000;try{se('up');}catch(e){}render();};
ACT.tab=(o=>function(d){let t=d.tab;if(t==='barn'||t==='stable'){UI.hv=t==='barn'?'barn':'home';MS.tab=null;return o.call(this,{...d,tab:'stable'});}return o.apply(this,arguments);})(ACT.tab);
/* a new month, a new game: back to the stage */
ACT.repOk=(o=>function(){UI.hv='home';HM.say=null;return o.apply(this,arguments);})(ACT.repOk);

render=(o=>function(){
  /* the horse's sheet follows what was just decided (drawn first, so that the later parts add their own things to it too) */
  const c=S&&!$('#modal').hidden&&document.querySelector('#sheet .hm-card');if(c){const h=HZ(+c.dataset.hid);if(h&&['現役','放牧','休養','育成','1歳'].includes(h.status)){const op=c.querySelector('details[open]');c.innerHTML=hCard(h);if(op){const q=c.querySelector('details');if(q)q.open=true;}}else closeModal();}
  const r=o.apply(this,arguments);const main=document.querySelector('#app>main');if(!S||!main)return r;
  const home=UI.tab==='stable'&&UI.hv!=='barn';main.classList.toggle('hm-main',home);document.querySelectorAll('#app .localsec').forEach(x=>{if(home)x.remove();});
  if(home){const slot=document.getElementById('hmpic');if(slot){const h=hmHorse();slot.replaceWith(hmScene(h));if(HM.slide&&!hmStill()){const cv=HM.el.querySelector('canvas');cv.style.setProperty('--d',HM.slide>0?'60px':'-60px');cv.classList.remove('in');void cv.offsetWidth;cv.classList.add('in');}HM.slide=0;hmRun();}}
  return r;})(render);

/* ---- the looks ---- */
(function(){const st=document.createElement('style');st.textContent=`
/* the header: your crest, your standing, your purse */
.top{background:linear-gradient(180deg,#16382a,#0e261c);padding-block:7px;border-bottom:2px solid #b8923c;box-shadow:0 2px 0 #06120c,0 5px 14px rgba(0,0,0,.35)}
.top .hd1{width:100%;gap:9px;flex-wrap:nowrap}.top .hd-cr{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#fffdf3,#d9cba4);box-shadow:0 0 0 2px #0a1b13,0 0 0 4px #c9a24a}
.top .hd-t{flex:1 1 auto;gap:2px}.top .hd-t b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.top .hd-t small{font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85}
.hd-lv{display:flex;align-items:center;gap:6px;font-size:10.5px;color:#f0d690;font-weight:700;white-space:nowrap;overflow:hidden}.hd-lv u{flex:1;min-width:0;max-width:74px;height:6px;border-radius:3px;background:rgba(0,0,0,.45);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);text-decoration:none}.hd-lv u i{display:block;height:100%;background:linear-gradient(180deg,#ffe9a3,#d69f2c)}
.top .hd-money{flex:none;display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.38);border-radius:999px;padding:4px 11px 4px 5px;box-shadow:inset 0 0 0 1px rgba(240,214,144,.35)}.top .hd-money small{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff0b8,#d9a02e 70%);color:#6a4609;font-size:11px;font-weight:900;letter-spacing:0;opacity:1}.top .hd-money b{font-size:15px;white-space:nowrap}
.top #phbtn{width:36px;height:36px;padding:0;justify-content:center;border-radius:11px}.top #phbtn>span:not(.badge){display:none}.top .iconbtn{width:36px;height:36px;border-radius:11px;flex:none}
/* the dock */
.dock{background:linear-gradient(180deg,#12301f,#0b2016);border-top:2px solid #b8923c;backdrop-filter:none;padding-top:9px;gap:5px}
.actbar,.actbar.warn,.actbar.race{position:relative;overflow:hidden;border-radius:16px;min-height:64px;box-shadow:0 0 0 2px #f1d68c,0 4px 0 2px rgba(0,0,0,.45);text-shadow:0 1px 2px rgba(0,0,0,.4);margin:2px 2px 4px}
.actbar{background:linear-gradient(180deg,#46a869,#1f7342 55%,#17603a)}.actbar.warn{background:linear-gradient(180deg,#f0a040,#cf6d16 55%,#b65a0e)}.actbar.race{background:linear-gradient(180deg,#e2564c,#b3211f 55%,#971614)}
.actbar::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:28%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);animation:hmShine 4.5s ease-in-out infinite;pointer-events:none}@keyframes hmShine{0%,62%{left:-40%}92%,100%{left:125%}}
.actbar:active{transform:translateY(3px)!important;box-shadow:0 0 0 2px #f1d68c,0 1px 0 2px rgba(0,0,0,.45)}
.actbar .ab-txt b{font-size:18px}.actbar.warn .ab-cal{color:#a8500a}.actbar.race .ab-cal{color:#a31a18}.ab-go{animation:hmGo 1.4s ease-in-out infinite}@keyframes hmGo{50%{transform:translateX(4px)}}
.ab-run{position:relative;flex:1;height:14px;min-width:0}.ab-run::before{content:"";position:absolute;left:0;right:0;top:7px;height:3px;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.55) 0 2px,rgba(0,0,0,.25) 2px calc(100%/11))}.ab-run .silk{position:absolute;top:-2px;width:17px;height:17px;transform:translateX(-50%);filter:drop-shadow(0 1px 1px rgba(0,0,0,.5))}
.bnav4{grid-template-columns:repeat(5,1fr)}.bnav4 .bn-i{color:#a9c0b1;border-radius:12px;min-height:46px}.bnav4 .bn-i[aria-current="true"]{color:#ffe9ad;background:linear-gradient(180deg,rgba(240,214,144,.22),rgba(240,214,144,.05))}.bnav4 .bn-i[aria-current="true"]::before{width:26px;margin-left:-13px;height:3px;border-radius:0 0 3px 3px;background:#f1d68c}
@media (min-width:600px){.dock{border:2px solid #b8923c;border-bottom:0}}
/* the stage */
#app>main.hm-main{padding:0;overflow-x:hidden;display:block;background:#0c1b13}#app>main.hm-main>*{margin-inline:auto}
.hm{position:relative;height:100%;min-height:440px;overflow:hidden;color:#fff;user-select:none}
.hm-pic{position:absolute;inset:0;touch-action:pan-y}.hm-bg,.hm-sun,.hm-fx{position:absolute;inset:0;pointer-events:none}.hm-bg{background-size:cover;background-position:38% 100%;bottom:60px}
.hm-pic::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(180deg,transparent,rgba(8,18,12,.72) 52%,#0c1b13 78%);pointer-events:none;z-index:0}
.hm-cv{position:absolute;left:50%;bottom:184px;height:min(calc(100% - 236px),370px);width:auto;transform:translateX(-50%);z-index:1;cursor:pointer}.hm-cv.in{animation:hmIn .38s cubic-bezier(.2,.9,.3,1)}@keyframes hmIn{from{opacity:0;transform:translateX(calc(-50% + var(--d,60px)))}}
.hm-sun{mix-blend-mode:soft-light}.am .hm-sun{background:linear-gradient(200deg,#ffe7b0,rgba(255,214,150,.2) 60%)}.win .hm-sun{background:linear-gradient(180deg,#a9c4ea,rgba(255,236,214,.35))}.aut .hm-sun{background:linear-gradient(180deg,#ffd9a0,rgba(255,190,110,.35))}.sum .hm-sun{background:linear-gradient(180deg,rgba(140,200,255,.6),rgba(255,255,220,.3))}
.pm .hm-sun{mix-blend-mode:multiply;background:linear-gradient(180deg,#f0a878,#ffd2a0 45%,#b98a78)}
.hm-fx{overflow:hidden;z-index:1}.hm-fx i{position:absolute;top:-12px;width:calc(7px*var(--s));height:calc(7px*var(--s));border-radius:50%;background:#fff;opacity:.85;animation:hmFall 9s linear infinite}.spr .hm-fx i{background:#ffd3de;border-radius:80% 10% 80% 10%;width:calc(10px*var(--s));height:calc(8px*var(--s))}.aut .hm-fx i{background:#d9822b;border-radius:80% 10% 80% 10%;width:calc(12px*var(--s));height:calc(9px*var(--s))}
@keyframes hmFall{from{transform:translate(0,0) rotate(0)}50%{transform:translate(26px,42vh) rotate(200deg)}to{transform:translate(-14px,84vh) rotate(420deg)}}
.hm-ht{position:absolute;z-index:3;font-style:normal;font-size:20px;color:#ff6f91;text-shadow:0 1px 3px rgba(0,0,0,.4);animation:hmHt 1.2s ease-out both;pointer-events:none}@keyframes hmHt{from{opacity:0;transform:scale(.4)}25%{opacity:1;transform:translateY(-14px) scale(1.15)}to{opacity:0;transform:translateY(-80px)}}
.hm-top{position:absolute;left:10px;right:10px;top:10px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;z-index:3;pointer-events:none}.hm-top button{pointer-events:auto}
.hm button{font-family:inherit;-webkit-tap-highlight-color:transparent;transition:transform .1s}.hm button:active{transform:scale(.95)}.hm button:disabled{opacity:.5}
.hm-l{display:grid;gap:7px;justify-items:start;min-width:0}.hm-q{position:relative;display:grid;gap:1px;text-align:left;border:0;color:#fff;background:linear-gradient(90deg,rgba(9,26,17,.94),rgba(9,26,17,.72));padding:7px 20px 8px 13px;border-left:4px solid #e9c25f;clip-path:polygon(0 0,100% 0,calc(100% - 11px) 50%,100% 100%,0 100%);max-width:min(64vw,260px)}
.hm-q small{font-size:10.5px;color:#f0d690;letter-spacing:.06em;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-q b{font:800 16px/1.3 'Shippori Mincho B1',var(--f-disp);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-q em{font:700 12px/1 var(--f-body);color:#ffe08a;margin-left:8px}
.hm-q.big{border-left-color:#e2564c;padding-block:5px 6px}.hm-q.big b{font-size:14px}.hm-q.none b{font:700 12.5px/1.5 var(--f-body)}.hm-q.new{animation:hmNew 1.6s ease-in-out infinite}@keyframes hmNew{50%{filter:brightness(1.45)}}
.hm-st{display:flex;align-items:center;gap:5px;margin-top:3px}.hm-st i{width:8px;height:8px;transform:rotate(45deg);background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 1px rgba(255,255,255,.5)}.hm-st .ok{background:#ffd75e;box-shadow:0 0 5px #ffd75e}.hm-st .cur{box-shadow:inset 0 0 0 1.5px #ffd75e}.hm-st u{text-decoration:none;font-size:10.5px;margin-left:4px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hm-r{display:grid;gap:9px}.hm-b{position:relative;width:54px;height:54px;padding:5px 0 0;border:0;border-radius:15px;display:grid;justify-items:center;align-content:start;gap:1px;color:#1d3a2a;background:linear-gradient(180deg,#fffdf2,#e6d9b4);box-shadow:0 0 0 2px #b8923c,0 4px 0 1px rgba(20,12,0,.5)}.hm-b svg{width:24px;height:24px}.hm-b span{font-size:10.5px;font-weight:800;line-height:1.2}
.hm-b i,.hm-b u{position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;display:grid;place-items:center;font:700 12px/1 var(--f-num);font-style:normal;text-decoration:none;background:#d8312c;color:#fff;box-shadow:0 0 0 2px #fff}.hm-b u{background:#1f7342;font-size:10.5px}
.hm-b.hot{color:#8a3c04;background:linear-gradient(180deg,#fff3d6,#ffc870);animation:hmHop 1.9s ease-in-out infinite}.hm-b.big{color:#5a3200;background:linear-gradient(180deg,#ffe9a3,#dfa92f)}.hm-b i{white-space:nowrap}.hm-b.sale{color:#fff;background:linear-gradient(180deg,#d6574d,#a31a18)}@keyframes hmHop{0%,70%,100%{transform:translateY(0)}78%{transform:translateY(-7px) rotate(-4deg)}86%{transform:translateY(0) rotate(3deg)}92%{transform:translateY(-3px)}}
.hm-say{justify-self:center;margin-bottom:-3px;max-width:100%;background:rgba(255,253,243,.95);color:#20281f;font-size:13px;font-weight:700;line-height:1.45;padding:6px 14px;border-radius:14px;box-shadow:0 2px 0 rgba(0,0,0,.3);pointer-events:none}.hm-say.pop{animation:hmPop .3s ease-out}@keyframes hmPop{from{transform:scale(.85)}60%{transform:scale(1.05)}}
.hm-bot{position:absolute;left:0;right:0;bottom:0;padding:0 10px 11px;z-index:3;display:grid;grid-template-columns:minmax(0,1fr);gap:9px}
.hm-pl{display:grid;gap:3px;text-align:center}.hm-nm{display:flex;align-items:center;justify-content:center;gap:8px}.nmx{flex:1;min-width:0}.hm-pl h2{font:800 23px/1.2 'Shippori Mincho B1',var(--f-disp);color:#fff;letter-spacing:.05em;text-shadow:0 2px 0 #06120c,0 0 12px rgba(0,0,0,.7);white-space:nowrap}.hm-pl p{margin:0;font-size:11.5px;color:#dfe9e1;white-space:nowrap}.hm-pl h2.lg{font-size:18px;letter-spacing:0}.hm-pl.none h2{font-size:20px}.hm-pl.none p{white-space:normal;font-size:13px}
.hm-ar{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:rgba(6,18,12,.7);color:#f1d68c;font-size:15px;box-shadow:inset 0 0 0 2px #b8923c}
.hm-mt{display:flex;align-items:center;justify-content:center;gap:12px;min-height:22px}.hm-cd{display:inline-flex;align-items:center;gap:5px;font:800 12px/1 var(--f-body);color:#fff;padding:3px 10px 3px 4px;border-radius:999px;background:#5b6b61;letter-spacing:.02em}.hm-cd i{font-style:normal;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.95);color:#333;font-weight:900;font-size:12px}
.hm-cd.m-best{background:#d8312c}.m-best i{color:#d8312c}.hm-cd.m-up{background:#d6720f}.m-up i{color:#d6720f}.hm-cd.m-mid{background:#2f8a52}.m-mid i{color:#2f8a52}.hm-cd.m-tired{background:#3b65b5}.m-tired i{color:#3b65b5}.hm-cd.m-inj{background:#7a3a8c}.m-inj i{color:#7a3a8c}.hm-cd.m-out,.hm-cd.m-young{background:#3c7f86}
.hm-mt .hearts i{color:rgba(255,255,255,.3)}.hm-mt .hearts i.on{color:#ff7f9d}.hm-dt{display:flex;gap:5px;font:600 12px/1 var(--f-num)}.hm-dt i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.3)}.hm-dt .on{background:#f1d68c}
.hm-cmd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.hm-cmd.two{grid-template-columns:1fr}.hm-cmd button{position:relative;min-width:0;border:0;border-radius:14px;padding:7px 3px 7px;display:grid;justify-items:center;gap:1px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45);box-shadow:0 0 0 2px rgba(255,246,214,.9),0 4px 0 2px rgba(0,0,0,.5)}.hm-cmd button:active{transform:translateY(3px);box-shadow:0 0 0 2px rgba(255,246,214,.9),0 1px 0 2px rgba(0,0,0,.5)}
.hm-cmd svg{width:23px;height:23px}.hm-cmd b{font-size:14px;line-height:1.25;letter-spacing:.03em}.hm-cmd small{font-size:10.5px;line-height:1.3;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 3px}
.hm-cmd .c1{background:linear-gradient(180deg,#4f9be0,#1f5ea8)}.hm-cmd .c2{background:linear-gradient(180deg,#e2665c,#ad201e)}.hm-cmd .c3{background:linear-gradient(180deg,#ef86a4,#c03f68)}.hm-cmd .c4{background:linear-gradient(180deg,#8b7d5c,#5b4f35)}.hm-cmd .c2.on::after{content:"出走";position:absolute;top:-8px;right:-4px;background:#ffd75e;color:#5a3200;font:800 10px/1 var(--f-body);padding:3px 6px;border-radius:8px;text-shadow:none}
.hm-cmd .pips{display:flex;gap:4px;align-items:center;height:14px}.hm-cmd .pips i{width:8px;height:8px;border-radius:50%;background:rgba(0,0,0,.3)}.hm-cmd .pips .on{background:#fff}
.hm-sick{background:#7a3a8c;border-radius:10px;font-size:12px;font-weight:700;padding:6px 12px;text-align:center}
.hm .tipcard{margin:0;background:rgba(255,253,243,.97);color:#20281f;border:0;border-radius:16px;box-shadow:0 0 0 2px #b8923c,0 5px 0 1px rgba(0,0,0,.45)}.hm .tipcard b{color:#1f5ea8}.hm .tipcard .btn:not(.pri){background:#eee7d2;color:#333;border-color:#cdbf97}
/* choosing the month's work */
.hm-tr{display:grid;gap:9px}.hm-tr button{display:grid;grid-template-columns:48px 1fr;grid-template-rows:auto auto;column-gap:12px;align-items:center;text-align:left;border:0;border-radius:14px;padding:10px 14px;color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.35)}.hm-tr button:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.35)}.hm-tr b{font-size:17px;line-height:1.25}.hm-tr small{font-size:12px;opacity:.95}.hm-tr .lv{grid-row:1/3;display:flex;align-items:flex-end;justify-content:center;gap:4px;height:34px;font-size:22px;line-height:34px}.hm-tr .lv i{width:9px;height:11px;border-radius:3px;background:rgba(0,0,0,.28)}.hm-tr .lv i:nth-child(2){height:20px}.hm-tr .lv i:nth-child(3){height:30px}.hm-tr .lv i.on{background:#fff}
.hm-tr .t1{background:linear-gradient(180deg,#4aa07c,#26704f)}.hm-tr .t2{background:linear-gradient(180deg,#4b8fd0,#235f9f)}.hm-tr .t3{background:linear-gradient(180deg,#dc6252,#a82620)}.hm-tr .tr{background:linear-gradient(180deg,#8f9f4b,#5f7026)}.hm-tr .to{background:linear-gradient(180deg,#85745a,#574a35)}.hm-tr button.on{outline:3px solid #e9b93a;outline-offset:2px}
#sheet h2 .hm-cd{margin-left:10px;vertical-align:3px}.hm-warn{margin:0;font-size:13px;color:var(--bad);font-weight:700}
.hm-card article.panel.horse{border:0;box-shadow:none;padding:0;background:none}
@media (max-height:680px){.hm{min-height:330px}.hm-b{width:46px;height:46px;padding-top:4px}.hm-b svg{width:19px;height:19px}.hm-r{gap:9px}.hm-cmd svg{display:none}.hm-cmd button{padding:6px 3px}.hm-pl p{display:none}.hm-ar{width:36px;height:36px}.hm-bot{gap:7px}.hm-cv{bottom:132px;height:calc(100% - 164px)}.actbar,.actbar.warn,.actbar.race{min-height:52px;padding-block:4px}.actbar .ab-meta{display:none}.actbar .ab-txt b{font-size:16px}.ab-cal b{font-size:18px}.hm-b:nth-child(5){display:none}}
#app:has(>.hm-main){background:#0c1b13}
@media (max-width:350px){.top .hd-t small{display:none}.hm-pl h2{font-size:20px}}
@media (prefers-reduced-motion:reduce){.actbar::after,.ab-go,.hm-b.hot,.hm-q.new,.hm-cv.in,.hm-say.pop{animation:none}}`;document.head.appendChild(st);})();
