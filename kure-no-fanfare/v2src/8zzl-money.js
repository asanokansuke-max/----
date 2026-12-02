/* =========================================================
   お金が貯まりすぎないように
   ・税金: 1月に前の年の資金の増え分を締め、3月（確定申告）に所得税・住民税を納める
     増え分1000万円までは非課税、5000万円までは3割、それを超えた分は45%
     馬の購入・種付け・預託料・施設は、そのぶん増え分が減るので経費として効く
   ・年間目標のボーナスを控えめに
   ========================================================= */
function taxOf(g){if(g<=1000)return 0;return Math.round(Math.min(g-1000,4000)*.3+Math.max(0,g-5000)*.45);}
endMonth=(o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.over){
    if(M(S.t)===1){if(S.taxBase==null)S.taxBase=S.money;else{const g=Math.round(S.money-S.taxBase);const tax=taxOf(g);S.taxBase=S.money;if(tax>0)S.taxDue={y:Y(S.t)-1,g,tax};}}
    if(M(S.t)===3&&S.taxDue){pushEv('tax',S.taxDue);S.taxDue=null;}
    if(S.taxBase==null)S.taxBase=S.money;}}catch(e){console.error('tax',e);}return r;})(endMonth);
EV.tax={r:d=>({p:'mikuni',from:'三國 透',title:`${d.y}年分の税金`,body:`確定申告の時期です。${d.y}年は、賞金などで資金が${yen(d.g)}増えました。\n\n所得税と住民税で、${yen(d.tax)}を納めます。\n\n馬の購入や種付け、預託料、牧場の施設は経費になります。手元に寝かせておくより、馬に使ったほうが残りますよ。`,ch:['納める']}),
  f:d=>{S.money-=d.tax;S.taxBase-=d.tax;if(S.rep){S.rep.cost+=d.tax;S.rep.lines.push(`${d.y}年分の所得税・住民税　${yen(d.tax)}`);}log(`${d.y}年分の税金 ${yen(d.tax)}を納付`);return `${yen(d.tax)}を納めた。`;}};
makeGoals=(o=>function(){const r=o.apply(this,arguments);try{(S.goals.list||[]).forEach(g=>{const k={win:.5,g1:.5,gr:.6,prize:.5}[g.id];if(k)g.rew=Math.round(g.rew*k/100)*100;});}catch(e){}return r;})(makeGoals);
