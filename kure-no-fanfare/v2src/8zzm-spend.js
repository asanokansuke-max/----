/* =========================================================
   賞金は実際の額に。お金はとことん使えるように。騎手へのお金
   ・G1の1着賞金: 2027年度の計画どおり（大阪杯・天皇賞・宝塚記念 3億5000万、ジャパンC・有馬記念 5億5000万、安田記念・マイルCS 2億）
   ・セレクトセールに「目玉」の上場馬（数億〜10億円級。九条グループも本気で競りに来る）
   ・賞金の内訳（進上金）: 馬主80%、調教師10%、騎手5%、厩務員5%。勝ったときは月の報告に内訳を出す
   ・G1を勝ったら、騎手にご祝儀を包むかどうか選べる（信頼が上がる）
   ========================================================= */
(function(){const P27={'大阪杯':35000,'天皇賞（春）':35000,'天皇賞（秋）':35000,'宝塚記念':35000,'ジャパンカップ':55000,'有馬記念':55000,'安田記念':20000,'マイルCS':20000};
  GR.forEach(g=>{if(P27[g.n])g.p=P27[g.n];});})();
/* star lots at the select sale */
makeSale=(o=>function(kind){const s=o.apply(this,arguments);try{if(kind==='セレクトセール'){const n=R()<.5?2:1;
    for(let i=0;i<n;i++){let h=null;for(let k=0;k<12;k++){const c=genHorse({by:Y(S.t)-1,tier:1,bias:9,status:'1歳',owner:'sale'});if(!h||c.pot>h.pot)h=c;if(h.pot>=89)break;}
      try{if(typeof pickFarm==='function'&&!h.farm)h.farm=pickFarm(h,true);}catch(e){}
      const v=Math.min(48000,lotValue(h)*1.25),est=v*Math.exp(randn()*.2);
      const rv=Object.keys(OWN).map(o=>R()<Math.min(1,OWN[o].int+.25)?{o,max:Math.round(v*OWN[o].aggr*Math.exp(randn()*.25))}:null).filter(Boolean);
      s.lots.push({no:s.lots.length+1,h,eye:nakaharaEye(h),start:Math.max(3000,roundInc(v*.25)),lo:roundInc(est*.75),hi:roundInc(est*1.4),rv,res:null,star:1});}}}catch(e){console.error('star lot',e);}return s;})(makeSale);
vSale=(typeof vSale==='function')?(o=>function(){let html=o.apply(this,arguments);try{(S.sale&&S.sale.lots||[]).filter(l=>l.star).forEach(l=>{html=html.replace(`<span class="no">${l.no}</span>`,`<span class="no">${l.no}</span><span class="chip" style="background:#b45309;color:#fff;border-color:#b45309">目玉</span>`);});}catch(e){}return html;})(vSale):vSale;
/* where the prize goes, and a gift for the jockey after a G1 */
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{const race=RC.race;
    RC.order.filter(f=>f.mine&&f.pos===1).forEach(f=>{const pz=Math.round(race.prize);if(!pz)return;const jn=JNAME(f.jid);
      if(S.rep)S.rep.lines.push(`　賞金${yen(pz)}の内訳：馬主 ${yen(Math.round(pz*.8))}／調教師 ${yen(Math.round(pz*.1))}／騎手（${jn}） ${yen(Math.round(pz*.05))}／厩務員 ${yen(Math.round(pz*.05))}`);
      if(race.grade==='G1'&&f.jid&&P(f.jid))pushEv('goshugi',{hid:f.h.id,jid:f.jid,race:race.name,pz});});}catch(e){console.error('prize split',e);}return r;})(applyRace);
EV.goshugi={r:d=>{const h=HZ(d.hid),jn=JNAME(d.jid);return{p:'mikuni',from:'三國 透',title:`${jn}騎手へのご祝儀`,
    body:`${d.race}の賞金${yen(d.pz)}のうち、5%（${yen(Math.round(d.pz*.05))}）は進上金として${jn}騎手に入ります。\n\nそれとは別に、大きいレースを勝ったときは馬主から騎手へご祝儀を包むこともあります。決まりではありません。どうしますか。`,
    ch:['包まない（進上金で十分）','100万円を包む','500万円を包む','1000万円を包む']};},
  f:(d,i)=>{const jn=JNAME(d.jid),amt=[0,100,500,1000][i]||0;if(!amt)return `ご祝儀は包まなかった。${jn}騎手には進上金が入る。`;
    S.money-=amt;trust(d.jid,[0,4,8,12][i]);if(S.rep)S.rep.cost+=amt;log(`${jn}騎手へご祝儀 ${yen(amt)}`);
    return `${jn}騎手にご祝儀${yen(amt)}を包んだ。\n\n${jn}騎手は封筒を両手で受け取り、深く頭を下げた。`;}};
