/* =========================================================
   1年を1本のレースとして見る（厩舎の画面のいちばん上）
   ・上から見た右回りの競馬場。ゴール板を出たところが1月、ぐるりと回って12月の有馬記念でゴール
   ・月ごとに標識。走ってきたところは金色、これからのところは淡く
   ・自分の馬が駒になって、今月の位置にいる（勝負服の色）
   ・今年走ったレースがコース上に残る（勝ち＝金の菱、2・3着＝銀・銅、それ以外＝小さな点）。今月出走予定なら旗
   ・標識をタップすると、その月のG1と自分の馬の結果が下に出る
   ========================================================= */
const YC={W:360,H:186,cx:180,cy:90,L:184,r:58};
function ycPt(s){const {cx,cy,L,r}=YC,P=2*L+2*Math.PI*r,g=.22*L;let u=((s%1)+1)%1*P;
  if(u<g)return [cx-L/2+g-u,cy+r,Math.PI];u-=g;                                   // home straight, toward the turn
  if(u<Math.PI*r){const a=Math.PI/2+u/r;return [cx-L/2+r*Math.cos(a),cy+r*Math.sin(a),a+Math.PI/2];}u-=Math.PI*r;   // the far turn
  if(u<L)return [cx-L/2+u,cy-r,0];u-=L;                                         // back straight
  if(u<Math.PI*r){const a=-Math.PI/2+u/r;return [cx+L/2+r*Math.cos(a),cy+r*Math.sin(a),a+Math.PI/2];}u-=Math.PI*r;   // the last turn
  return [cx+L/2-u,cy+r,Math.PI];}                                               // the straight to the post
function ycPath(s0,s1,off){const n=Math.max(2,Math.ceil((s1-s0)*160));let d='';for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,[x,y]=ycPt(s);const [nx,ny]=ycN(s);d+=(i?'L':'M')+(x+nx*off).toFixed(1)+' '+(y+ny*off).toFixed(1);}return d;}
function ycN(s){const [x,y]=ycPt(s),{cx,cy,L}=YC;let px=Math.max(cx-L/2,Math.min(cx+L/2,x));const dx=x-px,dy=y-cy,l=Math.hypot(dx,dy)||1;return [dx/l,dy/l];}   // outward normal
function ycHTML(){try{if(!S)return '';const m=M(S.t),y=Y(S.t),sNow=(m-.5)/12;const {W,H}=YC;
    const recs=[];mine().forEach(h=>(h.rec||[]).forEach(r=>{if(r&&Y(r.t)===y)recs.push({h,r});}));
    const runners=racing().filter(h=>['現役','放牧','休養'].includes(h.status)).slice(0,6);
    const orders=S.month&&S.month.orders||{};
    let svg=`<svg viewBox="0 0 ${W} ${H}" class="yc-svg" role="img" aria-label="${y}年のコース。今は${m}月。ゴールは12月の有馬記念">`;
    /* turf, rails */
    svg+=`<path d="${ycPath(0,1,0)}Z" class="yc-turf"/>`;
    svg+=`<path d="${ycPath(0,1,15)}Z" class="yc-rail"/><path d="${ycPath(0,1,-15)}Z" class="yc-rail in"/>`;
    /* the way travelled */
    svg+=`<path d="${ycPath(0,Math.max(.002,(m-1)/12+.5/12),0)}" class="yc-done"/>`;
    /* month posts */
    for(let k=1;k<=12;k++){const s0=(k-1)/12,[x,y0]=ycPt(s0),[nx,ny]=ycN(s0);svg+=`<line x1="${(x+nx*13).toFixed(1)}" y1="${(y0+ny*13).toFixed(1)}" x2="${(x+nx*20).toFixed(1)}" y2="${(y0+ny*20).toFixed(1)}" class="yc-post"/>`;
      const sm=(k-.5)/12,[mx,my]=ycPt(sm),[mnx,mny]=ycN(sm);const lx=mx+mnx*29,ly=my+mny*29+4;
      svg+=k===12?`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" class="yc-mo yc-arima ${k===m?'now':''}" text-anchor="middle">12月 有馬記念</text>`:`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" class="yc-mo ${k===m?'now':k<m?'past':''}" text-anchor="middle">${k}月</text>`;
      svg+=`<circle cx="${(mx+mnx*26).toFixed(1)}" cy="${(my+mny*26).toFixed(1)}" r="13" class="yc-hit" data-act="ycm" data-m="${k}"/>`;}
    /* the goal post (Arima) */
    {const [gx,gy]=ycPt(0);svg+=`<line x1="${gx}" y1="${gy-22}" x2="${gx}" y2="${gy+22}" class="yc-goal"/><circle cx="${gx}" cy="${gy-22}" r="4.5" class="yc-goalc"/>`;}
    /* this year's races */
    const byM={};recs.forEach(o=>{const k=M(o.r.t);(byM[k]=byM[k]||[]).push(o);});
    Object.entries(byM).forEach(([k,L])=>{L.sort((a,b)=>a.r.pos-b.r.pos).slice(0,4).forEach((o,i)=>{const s=(+k-.5)/12+(i-(Math.min(L.length,4)-1)/2)*.012,[x,y0]=ycPt(s),[nx,ny]=ycN(s);const px=x-nx*24,py=y0-ny*24;const p=o.r.pos;
      svg+=p===1?`<path d="M${px} ${py-6}L${px+5} ${py}L${px} ${py+6}L${px-5} ${py}Z" class="yc-w"><title>${esc(o.h.name)} ${esc(o.r.n)} 1着</title></path>`:p<=3?`<circle cx="${px}" cy="${py}" r="4" class="yc-p${p}"><title>${esc(o.h.name)} ${esc(o.r.n)} ${p}着</title></circle>`:`<circle cx="${px}" cy="${py}" r="2.4" class="yc-o"><title>${esc(o.h.name)} ${esc(o.r.n)} ${p}着</title></circle>`;});});
    /* this month's entries: a flag */
    const ent=runners.filter(h=>orders[h.id]&&orders[h.id].type==='race');if(ent.length){const [x,y0]=ycPt(sNow+.02),[nx,ny]=ycN(sNow+.02);const px=x-nx*26,py=y0-ny*26;svg+=`<g class="yc-flag"><line x1="${px}" y1="${py+7}" x2="${px}" y2="${py-9}"/><path d="M${px} ${py-9}L${px+10} ${py-5.5}L${px} ${py-2}Z"/></g>`;}
    /* my horses: tokens on the track, one lane each */
    runners.forEach((h,i)=>{const s=sNow-i*.006,[x,y0]=ycPt(s),[nx,ny]=ycN(s),off=(i%3-1)*7;const sk=h.silks||S.silks||{};const a=/^#/.test(sk.a||'')?sk.a:'#1d2a5a',b=/^#/.test(sk.b||'')?sk.b:'#e8742c';
      svg+=`<g class="yc-tok ${h.status!=='現役'?'away':''}" transform="translate(${(x+nx*off).toFixed(1)} ${(y0+ny*off).toFixed(1)})"><circle r="6.2" fill="${a}" stroke="${b}" stroke-width="2.2"/><title>${esc(h.name)}${h.status!=='現役'?`（${h.status}）`:''}</title></g>`;});
    /* infield */
    const left=12-m;svg+=`<text x="${YC.cx}" y="${YC.cy-8}" text-anchor="middle" class="yc-big">${m}<tspan class="yc-bigs">月</tspan></text><text x="${YC.cx}" y="${YC.cy+16}" text-anchor="middle" class="yc-sub">${left===0?'今月、ゴール':`ゴールまで あと${left}か月`}</text>`;
    svg+='</svg>';
    const sel=UI.ycm||null;
    return `<section class="yc" aria-label="今年のコース"><div class="yc-hd"><b>${y}年のコース</b><small>標識をタップすると、その月のレース</small></div>${svg}<div class="yc-info">${sel?ycInfo(sel):runners.length?`<span class="muted">${runners.length}頭が走っている。いまは${m}月の地点</span>`:'<span class="muted">走っている馬はまだいない</span>'}</div></section>`;}catch(e){console.error('yc',e);return '';}}
function ycInfo(k){const y=Y(S.t),g1=GR.filter(g=>g.m===k&&g.gr==='G1').map(g=>g.n);
  const mineR=[];mine().forEach(h=>(h.rec||[]).forEach(r=>{if(r&&Y(r.t)===y&&M(r.t)===k)mineR.push(`${h.name} ${r.n} ${r.pos}着`);}));
  return `<b>${k}月</b>　${g1.length?'G1：'+g1.map(esc).join('・'):'G1はない'}${mineR.length?`<br><span class="yc-mine">${mineR.map(esc).join('　')}</span>`:''}`;}
ACT.ycm=d=>{UI.ycm=UI.ycm===+d.m?null:+d.m;const i=document.querySelector('.yc .yc-info');if(i)i.innerHTML=UI.ycm?ycInfo(UI.ycm):'<span class="muted">標識をタップすると、その月のレース</span>';document.querySelectorAll('.yc-mo').forEach(t=>t.classList.toggle('sel',UI.ycm&&t.textContent===UI.ycm+'月'));};
render=(o=>function(){const r=o.apply(this,arguments);try{if(UI.tab==='stable'&&S&&!S.over&&!document.querySelector('main .yc')){const m=document.querySelector('main');if(m){const at=m.querySelector('.goalcard')||m.querySelector('ol.steps');const h=ycHTML();if(h){if(at)at.insertAdjacentHTML('beforebegin',h);else m.insertAdjacentHTML('afterbegin',h);}}}}catch(e){console.error('yc render',e);}return r;})(render);
(function(){const st=document.createElement('style');st.textContent=`
.yc{border:1px solid var(--lx-hair,var(--line));border-radius:14px;background:linear-gradient(180deg,color-mix(in srgb,var(--turf,#2a6b4a) 9%,var(--panel)),var(--panel));padding:10px 8px 8px;margin-bottom:12px;box-shadow:var(--lx-shadow,none)}
.yc-hd{display:flex;align-items:baseline;gap:8px;padding:0 6px}.yc-hd b{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;font-size:14px;letter-spacing:.04em}.yc-hd small{margin-left:auto;color:var(--muted);font-size:10.5px}
.yc-svg{display:block;width:100%;height:auto;overflow:visible;-webkit-tap-highlight-color:transparent}
.yc-turf{fill:none;stroke:color-mix(in srgb,#3f8f5a 70%,var(--panel));stroke-width:28;stroke-linejoin:round}
.yc-rail{fill:none;stroke:color-mix(in srgb,#fff 85%,var(--panel));stroke-width:1.3}.yc-rail.in{stroke-width:1;opacity:.8}
.yc-done{fill:none;stroke:var(--lx-gold-2,#d9b96a);stroke-width:3;stroke-linecap:round;stroke-dasharray:1 0;filter:drop-shadow(0 0 3px color-mix(in srgb,var(--lx-gold-2,#d9b96a) 70%,transparent))}
.yc-post{stroke:var(--ink-soft);stroke-width:1.4;opacity:.55}
.yc-mo{font-size:10px;fill:var(--muted);font-family:var(--f-body);font-weight:500}.yc-mo.past{fill:var(--ink-soft)}.yc-mo.now{fill:var(--lx-gold,#a8813a);font-weight:800;font-size:11.5px}.yc-mo.sel{text-decoration:underline}
.yc-hit{fill:transparent;cursor:pointer}
.yc-goal{stroke:#c8262e;stroke-width:2.2}.yc-goalc{fill:#c8262e;stroke:#fff;stroke-width:1.2}.yc-mo.yc-arima{font-size:10.5px;fill:#c8262e;font-weight:800;font-family:'Shippori Mincho B1',var(--f-disp)}
.yc-w{fill:url(#none);fill:var(--lx-gold-2,#d9b96a);stroke:var(--lx-gold-3,#7a5a1e);stroke-width:1}.yc-p2{fill:#c9ced6;stroke:#7b8390;stroke-width:1}.yc-p3{fill:#d39b6a;stroke:#8a5a2e;stroke-width:1}.yc-o{fill:var(--muted);opacity:.7}
.yc-flag line{stroke:var(--ink);stroke-width:1.4}.yc-flag path{fill:#c8262e}
.yc-tok circle{filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.45))}.yc-tok.away{opacity:.45}
.yc-tok:first-of-type circle{animation:ycBob 1.6s ease-in-out infinite}
@keyframes ycBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}
.yc-big{font-family:'Shippori Mincho B1',var(--f-disp);font-weight:800;font-size:34px;fill:var(--ink)}.yc-bigs{font-size:15px}
.yc-sub{font-size:11px;fill:var(--muted);letter-spacing:.06em}
.yc-info{font-size:12.5px;padding:2px 8px 0;min-height:1.6em;line-height:1.6}.yc-info .yc-mine{color:var(--lx-gold,#a8813a);font-weight:700}
@media (prefers-reduced-motion:reduce){.yc-tok circle{animation:none}}`;document.head.appendChild(st);})();
