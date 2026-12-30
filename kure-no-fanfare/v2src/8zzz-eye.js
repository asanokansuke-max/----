/* =========================================================
   パドックで馬を見抜く
   その日の出来（人気にも出馬表にも出ない）が、3Dの馬の汗・歩幅・気合い・毛づやに出る。
   気になる馬を選んで近くで見て「いちばんよく見える一頭」を決めると、答え合わせのあとに解説が開く。
   ・当たると「相馬眼」が上がる。上がると、見えることが言葉でも出るようになる（汗→歩様→気合い→毛づや）
   ・出来は実際のレースの力にも、少しだけ効く
   ・夏はどの馬も汗をかく。気難しい馬がうるさいのは、いつものこと
   ========================================================= */
function padOf(f){if(f.pad&&f.pad.q!=null)return f.pad;const H=k=>hash(f.name+'|'+S.t+'|pad'+k),cl=(v,a=-1,b=1)=>Math.round(Math.max(a,Math.min(b,v))*100)/100;
  const d=cl((H('a')+H('b')+H('c')-1.5)*1.9,-2,2),q=((f.cond||3)-3)*.55+d,p={d,q};
  p.gt=cl(q*.5+(H('g')-.5)*.5);p.gl=cl(q*.45+(H('l')-.5)*.4);p.ki=cl(.1+(H('k')-.5)*.5);p.sw=0;
  if(q<-.5){const w=H('w');if(w<.42){p.sw=cl(.62-q*.2,0,1);p.ki=cl(p.ki+.15);}else if(w<.72){p.ki=cl(.75-q*.12);p.sw=.35;}else p.ki=cl(-.7+q*.12);}
  if(f.temper==='気難しい')p.ki=Math.max(p.ki,.72);
  if([6,7,8,9].includes(M(S.t)))p.sw=cl(p.sw+.38+H('s')*.12,0,1);
  return f.pad=p;}
const padHotM=()=>[6,7,8,9].includes(M(S.t));
/* what the eye can put into words */
const PADW={sw:p=>p.sw>(padHotM()?.75:.5)?'首も股も汗びっしょり':p.sw>.2?(padHotM()?'汗は、この暑さなら普通':'うっすら汗ばんでいる'):'汗はない',
  gt:p=>p.gt>.45?'後脚が深く踏み込んで、歩幅が大きい':p.gt<-.4?'歩幅が狭く、硬い':'歩様は普通',
  ki:p=>p.ki>.6?'首を振ってうるさい':p.ki<-.45?'首が下がり、覇気がない':'落ち着いて集中している',
  gl:p=>p.gl>.4?'毛づやが光っている':p.gl<-.4?'毛づやがくすんでいる':'毛づやは普通'};
const PADL=[['sw','汗',8],['gt','歩様',18],['ki','気合い',32],['gl','毛づや',50]];
raceEdge=(o=>function(f){let a=o.apply(this,arguments)||0;try{a+=padOf(f).d*.9;}catch(e){}return a;})(raceEdge);
r3dInput=(o=>function(RC){const inp=o.apply(this,arguments);try{const F=[...RC.field].sort((a,b)=>a.no-b.no);inp.field.forEach((x,i)=>{const p=padOf(F[i]);x.pad={sw:p.sw,gt:p.gt,ki:p.ki,gl:p.gl};});}catch(e){console.error('pad',e);}return inp;})(r3dInput);
padGrade=function(f){const q=padOf(f).q;return q>=1.1?'A':q>=.3?'B':q>=-.6?'C':'D';};
padNote=function(f){const p=padOf(f),bw=bodyWeight(f),L=[];
  if(p.gt>.45)L.push('踏み込みが深い');else if(p.gt<-.4)L.push('歩様に硬さがあります');
  if(p.sw>(padHotM()?.75:.5))L.push('発汗が目立ちます');
  if(p.ki>.6)L.push(f.temper==='気難しい'?'うるさいのは、いつものこと':'チャカついて落ち着きがない');else if(p.ki<-.45)L.push('気合いが足りないように見えます');
  if(p.gl>.4)L.push('毛づやがいい');else if(p.gl<-.4&&L.length<2)L.push('毛づやはもうひとつ');
  if(!L.length)L.push(p.q>=.3?'落ち着いて周回、いい雰囲気':'平均的な気配です');
  if(Math.abs(bw.d)>=8)L.push(bw.d>0?'馬体重は大幅増':'馬体重は大幅減');return L.slice(0,3).join('。');};
let PADSEL=0;
function padPanel(){const RC=UI.race,F=[...RC.field].sort((a,b)=>a.no-b.no),n=F.length,f=F.find(x=>x.no===PADSEL),pk=RC.padPick;
  if(pk){const x=F.find(y=>y.no===pk.no),p=padOf(x);return `<div class="padeye done" id="padeye"><b class="pe-r ${pk.r}">${{ok:'見立てどおり',near:'おしい',no:'見立て違い'}[pk.r]}</b>
    <p>${x.no}番 ${esc(x.name)}は、気配の良さで${n}頭中${pk.rank}番目。${esc(PADL.map(([k])=>[k,PADW[k](p)]).filter(([k,t])=>!/普通|汗はない/.test(t)).map(x=>x[1]).slice(0,2).join('。')||'とくに目立つところはなかった')}。</p>
    ${pk.r==='ok'?'':`<p>いちばんよかったのは、${pk.best.no}番 ${esc(pk.best.name)}。${esc(PADW.gt(padOf(pk.best)))}。</p>`}<small>相馬眼 ${pk.g?'+'+pk.g:'±0'}　${S.eye||0}</small></div>`;}
  const ey=S.eye||0,p=f&&padOf(f),nx=PADL.find(x=>ey<x[2]);
  return `<div class="padeye" id="padeye"><div class="pe-h"><b>いちばんよく見えるのは、どの馬？</b><small>相馬眼 ${ey}</small></div>
   <div class="pe-n" role="group" aria-label="近くで見る馬">${F.map(x=>{const w=wakuOf(x.no,n);return `<button data-act="padLook" data-no="${x.no}" aria-pressed="${x.no===PADSEL}" aria-label="${x.no}番 ${esc(x.name)}" style="background:${FRAMEC[w-1]};color:${FRAMET[w-1]}" class="${x.mine?'me':''}">${x.no}</button>`;}).join('')}</div>
   ${f?`<div class="pe-f"><div><b>${f.no} ${esc(f.name)}</b><small>${f.pop}番人気　${esc(f.jname||'')}</small></div><button class="btn pri" data-act="padPickGo">この馬に決める</button></div>
     <ul>${PADL.map(([k,l,t])=>`<li><span>${l}</span>${ey>=t?esc(PADW[k](p)):'<i>自分の目で見る</i>'}</li>`).join('')}</ul>`
    :`<p>番号を押すと、その馬を近くで見られる。汗、後脚の踏み込み、首の動き、毛づやを見比べよう。${padHotM()?'夏は、どの馬も少し汗をかく。':''}</p>`}
   ${nx&&f?`<small class="pe-x">相馬眼が${nx[2]}になると、${nx[1]}の良し悪しがわかる</small>`:''}<button class="pe-s" data-act="padTell">選ばずに解説を見る</button></div>`;}
function padDraw(){const e=document.getElementById('padeye');if(e)e.outerHTML=padPanel();}
function padShow(on){const r=document.getElementById('padrep');if(r)r.hidden=!on;}
const padCam=no=>{const f=document.querySelector('iframe#pdk');try{f&&f.contentWindow.postMessage({type:'padlook',no},'*');}catch(e){}};
ACT.padLook=d=>{if(PDK&&PDK.mount)return;PADSEL=+d.no===PADSEL?0:+d.no;padCam(PADSEL);padDraw();};
ACT.padPickGo=()=>{const RC=UI.race;if(!RC||RC.padPick||!PADSEL)return;const L=[...RC.field].sort((a,b)=>padOf(b).q-padOf(a).q),i=L.findIndex(f=>f.no===PADSEL),n=L.length;
  const r=i<Math.max(2,Math.ceil(n/5))?'ok':i<Math.ceil(n/2)?'near':'no',g=r==='ok'?2:r==='near'?1:0;S.eye=(S.eye||0)+g;RC.padPick={no:PADSEL,rank:i+1,r,g,best:L[0]};try{save();se('select');}catch(e){}padDraw();padShow(true);};
ACT.padTell=()=>{const RC=UI.race;if(!RC)return;RC.padSkip=1;const e=document.getElementById('padeye');if(e)e.remove();padCam(0);padShow(true);};
showPaddock=(o=>function(){const r=o.apply(this,arguments);try{const RC=UI.race,f=document.querySelector('iframe#pdk'),rep=document.getElementById('padrep');if(!RC||!f||!rep||RC.padSkip)return r;
   PADSEL=0;rep.insertAdjacentHTML('beforebegin',padPanel());padShow(!!RC.padPick);}catch(e){console.error('padeye',e);padShow(true);}return r;})(showPaddock);
/* once the riders are up it is too late to choose */
ACT.tomare=(o=>function(){const r=o.apply(this,arguments);const RC=UI.race;if(RC&&!RC.padPick){const e=document.getElementById('padeye');if(e)e.remove();padShow(true);}return r;})(ACT.tomare);
showResult=(o=>function(){const RC=UI.race;const r=o.apply(this,arguments);try{const k=RC&&RC.padPick,f=k&&RC.order.find(x=>x.no===k.no),b=document.querySelector('#sheet .result-banner');
   if(f&&b&&!document.querySelector('#sheet .padend')){const hit=!f.out&&f.pos<=3;if(hit&&!k.paid){k.paid=1;S.eye=(S.eye||0)+1;save();}
    b.insertAdjacentHTML('afterend',`<div class="padend">パドックで選んだ ${f.no}番 ${esc(f.name)}（${f.pop}番人気）は、<b>${f.out?esc(f.out):f.pos+'着'}</b>${hit?'　相馬眼 +1':''}</div>`);}}catch(e){console.error('padend',e);}return r;})(showResult);
/* ---- 追い切りの場所: 坂路で鍛える厩舎と、ウッドコースで長めを追う厩舎 ---- */
function wkTrack(h){const t=h&&S.trainers&&S.trainers[h.trainer];return t&&t.eye==='sta'?'W':'S';}
function wkName(h){return wkTrack(h)==='W'?'ウッド':'坂路';}
(function(){const st=document.createElement('style');st.textContent=`
.padeye{display:grid;gap:9px;padding:12px;border-radius:12px;background:#0f1d15;color:#eef3ef;border:1px solid #1f3a2a}
.padeye p{margin:0;font-size:13px;line-height:1.65;color:#cfdad3}.padeye small{font-size:11px;opacity:.8}
.padeye .pe-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.padeye .pe-h b{font-size:14.5px}
.padeye .pe-n{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:6px}
.padeye .pe-n button{min-height:40px;border:0;border-radius:6px;font:700 16px Oswald,sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.18);cursor:pointer}
.padeye .pe-n button.me{box-shadow:0 0 0 2px #f2b705}.padeye .pe-n button[aria-pressed=true]{outline:3px solid #fff;outline-offset:1px}
.padeye .pe-f{display:flex;align-items:center;gap:10px}.padeye .pe-f>div{flex:1;min-width:0}.padeye .pe-f b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.padeye .pe-f .btn{flex:none;min-height:42px}
.padeye ul{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:13px}.padeye li{display:flex;gap:10px}.padeye li span{flex:0 0 4em;color:#e6cf97;font-weight:700}.padeye li i{font-style:normal;opacity:.6}
.padeye .pe-s{justify-self:start;min-height:36px;padding:4px 0;border:0;background:none;color:#cfdad3;text-decoration:underline;text-underline-offset:3px;font-size:12.5px;cursor:pointer}
.padeye .pe-r{font:800 19px "Shippori Mincho B1",serif}.padeye .pe-r.ok{color:#ffe08a}.padeye .pe-r.near{color:#cfe78a}.padeye .pe-r.no{color:#f2a58a}
.padend{margin:6px 0;padding:8px 12px;border-left:4px solid #1f7a48;background:rgba(31,122,72,.09);border-radius:0 8px 8px 0;font-size:13.5px;line-height:1.6}`;document.head.appendChild(st);})();
