/* ---------- 有馬記念の向き不向き ----------
   出走権があっても、ダート馬や短距離・マイルの馬は暮れの中山2500mには向かわない。
   調教師は有馬ではなく適性に合ったレース（ダートならチャンピオンズC）を勧め、ファン投票の結果もそう伝える */
function arimaUnfit(h){if(!h)return null;if(h.surf==='ダ')return 'dirt';if((h.dist||2000)<=1800)return 'short';return null;}
pushEv=(o=>function(type,d){try{if(type==='g1consult'&&d&&(d.arima||d.key==='有馬記念')){const h=HZ(d.hid),u=arimaUnfit(h);
    if(u){if(u==='dirt'){const cc=racesFor(h).find(r=>r.key==='チャンピオンズC'&&entryStatus(h,r).st!=='不可');
        if(cc&&!S.inbox.some(e=>e.type==='g1consult'&&e.data.hid===h.id))return o.call(this,type,{hid:h.id,key:cc.key});}
      return;}}}catch(e){console.error('arimafit',e);}return o.apply(this,arguments);})(pushEv);
{const r0=EV.fanVote.r;EV.fanVote.r=d=>{const v=r0(d);try{if(!v||!d.ok||!d.ok.length)return v;
  const hs=d.ok.map(n=>racing().find(h=>h.name===n)),fit=d.ok.filter((n,i)=>!arimaUnfit(hs[i]));
  const off=d.ok.map((n,i)=>{const u=arimaUnfit(hs[i]);if(!u)return '';
    return u==='dirt'?`${n}は出走権こそ得ましたが、ダートの馬です。陣営は有馬を見送り、チャンピオンズC（中京ダ1800m）へ向かう見込みです。`
      :`${n}は出走権こそ得ましたが、中山の2500mは長すぎます。陣営は有馬を見送り、年明けの${(hs[i].dist||1600)<=1400?'短距離':'マイル'}路線に備える見込みです。`;}).filter(Boolean);
  if(!off.length)return v;
  const tail=`${d.ok.join('、')}は有馬記念に出走できます。暮れの中山へ。`;
  v.body=v.body.replace(tail,(fit.length?`${fit.join('、')}は有馬記念に出走できます。暮れの中山へ。\n\n`:'')+off.join('\n'));}catch(e){console.error('fv fit',e);}return v;};}
