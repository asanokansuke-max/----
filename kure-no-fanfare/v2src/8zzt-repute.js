/* =========================================================
   重賞を勝つと、評判が上がる（G3は少し、G2はそれなりに、G1は大きく）
   ・翌月のはじめに「評判」の知らせ: 競馬新聞の見出し、エージェントからの電話、まわりの反応
   ・馬主の格が少し上がる（G2勝ちのぶんに上乗せ）。その馬のファンが増える
   ・半年のあいだ、騎乗依頼が通りやすくなる（エージェントが前向きになる）
   ・取材を受けるか、静かにしておくかを選べる
   ========================================================= */
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{const race=RC&&RC.race;const K={G3:{fm:1,fan:1500,mo:3},G2:{fm:2,fan:3000,mo:6},G1:{fm:3,fan:6000,mo:12}}[race&&race.grade];if(K){(RC.order||[]).filter(f=>f.mine&&f.h&&f.pos===1).forEach(f=>{
    S.fame=clamp((S.fame||0)+K.fm,0,100);f.h.fans=(f.h.fans||0)+K.fan;S.repUntil=Math.max(S.repUntil||0,S.t+K.mo);pushEv('repute',{hid:f.h.id,rn:race.name,jid:f.jid||null,g:race.grade});});}}catch(e){console.error('repute',e);}return r;})(applyRace);
EV.repute={r:d=>{const h=HZ(d.hid);if(!h)return null;const jn=d.jid&&d.jid!=='stable'&&P(d.jid)?JNAME(d.jid).split(' ')[0]:'';const ag=d.jid&&typeof agentOf==='function'?agentOf(d.jid):'森';
  return{p:'mikuni',from:'三國 透',title:`${d.rn}のあとで`,
    body:`週明けの競馬新聞に、${h.name}の名前が大きく載った。\n\n${d.g==='G1'?`『${h.name}、${d.rn}制覇　堂々の主役へ』`:d.g==='G3'?`『${h.name}、${d.rn}を制す　${(h.gw||[]).length>1?`重賞${(h.gw||[]).length}勝目`:'重賞初制覇'}』`:`『${h.name}、${d.rn}快勝　次はG1へ』`}\n\nその日のうちに、騎手のエージェントから電話があった。\n\nエージェントの${ag}「${d.rn}、おめでとうございます。重賞を勝った馬のオーナーさんなら、うちの騎手たちも喜んで話を聞きます。次の依頼、いつでもどうぞ」\n\n三國が、届いた祝電の束を机に置いた。\n\n「反響、大きいですよ。取材の申し込みも来ています。どうしますか」`,
    ch:['取材を受ける','静かにしておく']};},
  f:(d,i)=>{const h=HZ(d.hid);if(!h)return '';if(i===0){S.fame=clamp((S.fame||0)+1,0,100);h.fans=(h.fans||0)+2000;return `スポーツ紙に、${h.name}の記事が載った。ファンが少し増えた。\n\n（馬主の格が上がった。しばらくは、騎乗依頼が通りやすい）`;}
    if(h.trainer)trust(h.trainer,2);return `取材は断った。調教師は「そのほうが、馬も落ち着きます」と言った。\n\n（馬主の格が上がった。しばらくは、騎乗依頼が通りやすい）`;}};
/* the agents are keener while the name is fresh */
askJockey=(o=>function(jid,h,race){const p=P(jid);if(!p||!S||!(S.repUntil>=S.t)||jid==='stable')return o.apply(this,arguments);const t0=p.trust;p.trust=t0+12;try{return o.apply(this,arguments);}finally{p.trust=t0;}})(askJockey);
if(typeof agentText==='function'){agentText=(o=>function(jid,h,race,ok,msg){const t=o.apply(this,arguments);try{if(t&&ok&&S.repUntil>=S.t){const jn=JNAME(jid).split(' ')[0];return `エージェント（${agentOf(jid)}）：「重賞を勝たれたばかりですから、${jn}も乗り気です。押さえました」　${JNAME(jid)}：${msg}`;}}catch(e){}return t;})(agentText);}
