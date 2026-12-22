/* =========================================================
   相手関係をリアルに
   ・相手馬は使い捨てにせず覚えておく（性・年齢・戦績・前走が一貫し、また同じ相手と当たる）
   ・走破タイムは距離・コース・馬場・クラスに合わせる
   ========================================================= */
/* ---- 走破タイム ---- */
const STD_T={芝:[[1000,55.5],[1200,68.2],[1400,80.8],[1600,93],[1800,106.6],[2000,119.4],[2200,132],[2400,144.6],[2500,152],[3000,185],[3200,195.5]],
  ダ:[[1000,58.5],[1200,70.8],[1400,83.3],[1600,96.2],[1800,110.8],[2000,124.5],[2100,130.5],[2500,160]],
  障:[[2880,192],[3110,207],[3200,213],[3900,262],[4100,280],[4250,290]]};
function stdTime(d,surf,jump){const T=STD_T[jump?'障':surf]||STD_T['芝'];
  if(d<=T[0][0])return T[0][1]*d/T[0][0];
  for(let i=1;i<T.length;i++)if(d<=T[i][0]){const [a,x]=T[i-1],[b,y]=T[i];return x+(y-x)*(d-a)/(b-a);}
  const [a,x]=T[T.length-1];return x*d/a;}
function goingAdj(surf,going,d){const k=d/1600;return surf==='ダ'?({稍重:-.4,重:-.9,不良:-1.2}[going]||0)*k:({稍重:.6,重:1.5,不良:2.6}[going]||0)*k;}
runSim=(o=>function(RC){const r=o.apply(this,arguments);try{const race=RC.race,w=RC.order&&RC.order[0];if(w){const d=race.dist,k=d/1600;
    const cc={東京:-.25,中山:.2,京都:-.15,阪神:.05,新潟:-.3,函館:.5,札幌:.4,福島:-.1,小倉:-.3,中京:.15,ロンシャン:3,シャティン:-.2}[race.course]||0;
    RC.time=stdTime(d,race.surf,race.jump)+goingAdj(race.surf,race.going,d)+cc*k
      +(76-(race.mean||70))*.085*k-(w.perf-race.mean)*.05*k
      +({ハイ:-.45,スロー:.7}[RC.pace]||0)*k+randn()*.3*k;}}catch(e){console.error('time',e);}return r;})(runSim);

/* 2歳馬の条件戦に2400mはない */
racesFor=(o=>function(h){const r=o.apply(this,arguments);return ageOf(h)===2?r.filter(x=>x.g||x.dist<2400):r;})(racesFor);

/* ---- 相手馬の記憶 ---- */
const npMonth=t=>(((M(S.t)-1-(S.t-t))%12)+12)%12+1;
const npAgeAt=(age,t)=>age-Math.ceil(Math.max(0,(S.t-t)-(M(S.t)-1))/12);
const npRand=a=>a[Math.floor(R()*a.length)];
function npLevel(race){return race.g?5:({新馬:0,未勝利:1,'1勝':2,'2勝':3,'3勝':4,OP:5}[race.grade]??5);}
/* a past run that could really have happened: a race held in that month, at the class the horse was in then */
function npPast(x,t,lvl,pos,debut){const m=npMonth(t),a=Math.max(2,npAgeAt(Y(S.t)-x.by,t));
  let n,gr='',d=x.dist<=1300?1200:x.dist<=1500?1400:Math.round(x.dist/200)*200,crs=courseSet(m)[Math.floor(R()*2)],s=x.surf;
  const age=a===2?'2歳':(a===3&&m<=5)?'3歳':(lvl<=1?'3歳':'3歳以上');
  if((a===2||(a===3&&m<=5))&&lvl>=3)lvl=5;   // no 2勝/3勝 classes for two-year-olds or three-year-olds in spring
  if(lvl>=5){const c=GR.filter(g=>g.m===m&&g.surf===s&&!g.jump&&!g.abroad&&!g.local&&ageOk(g.age,a)&&(!g.sex||x.sex==='牝')&&Math.abs(g.dist-x.dist)<=400&&(g.gr!=='G1'||x.q>=76));
    const g=c.length&&R()<.75?npRand(c):null;
    if(g){n=g.n;gr=g.gr;d=g.dist;crs=g.course;}else{n=age+'オープン特別';gr='OP';}}
  else if(debut&&lvl<=1){n=a===2?'2歳新馬戦':'3歳新馬戦';gr='新馬';}
  else{const g=['未勝利','未勝利','1勝','2勝','3勝'][lvl];n=age+(g==='未勝利'?'未勝利戦':g+'クラス');gr=g;}
  if(!/^G/.test(gr))d=Math.min(d,a===2?2000:2400);
  const going=R()<.68?'良':R()<.6?'稍重':'重',of=8+Math.floor(R()*(gr[0]==='G'?11:9));
  pos=Math.min(pos,of);
  return{t,n,gr,pos,of,pop:clamp(Math.round(pos+(R()-.5)*6),1,of),d,s,going,crs,j:npRand(NPCJ),
    tm:stdTime(d,s)+goingAdj(s,going,d)+(76-({新馬:62,未勝利:62,'1勝':66,'2勝':69,'3勝':72}[gr]||76))*.085*d/1600+(pos-1)*.14+(R()-.5)*.6};}
/* build a believable record for a horse we meet for the first time */
function npHistory(x,lvl){const a=Y(S.t)-x.by,open=(a-2)*12+M(S.t)-6;   // months since June of the 2yo season
  if(lvl===0||open<1){Object.assign(x,{st:0,w:0,s2:0,s3:0,rec:[]});return;}
  const min=[0,1,1,2,3,4][lvl],max=[0,4,6,9,12,20][lvl];
  const st=clamp(min+Math.floor(R()*(max-min+1)),1,Math.max(1,Math.floor(open/1.6)+1));
  const w=lvl<=1?0:Math.min(st,lvl<5?lvl-1:2+Math.floor(R()*3));
  const s2=Math.floor((st-w)*R()*.4),s3=Math.floor((st-w-s2)*R()*.35);
  const rec=[];let t=S.t-1-Math.floor(R()*2),cur=lvl;
  for(let k=0;k<Math.min(3,st)&&S.t-t<open+1;k++){
    const debut=k===st-1;
    const won=w>0&&cur>1&&(k===0?R()<(lvl<5?.3:.25):R()<.3);
    const then=won?cur-1:cur;
    const pos=won?1:clamp(Math.round(5-(x.q-70)*.25+(R()-.45)*8),2,16);
    rec.push(npPast(x,t,then,pos,debut));cur=then;t-=1+Math.floor(R()*3);}
  Object.assign(x,{st,w:Math.max(w,rec.filter(r=>r.pos===1).length),s2,s3,rec});}
function npNew(race,base,lvl,age,fem){let name;const used=new Set([...S.npool.map(x=>x.name),...S.horses.map(h=>h.name),...S.rivals.map(h=>h.name)]);
  for(let i=0;i<8;i++){name=makeName();if(!used.has(name))break;}
  const sex=fem?'牝':(age>=4&&R()<.08)?'セ':'牡';
  const d=race.dist+pick([-200,-200,0,0,0,200,200]);
  const x={id:S.nid++,name,sex,by:Y(S.t)-age,coat:pick(Object.keys(COATS)),sire:pick(S.stallions).id,
    surf:race.surf,dist:Math.max(1200,d),q:base,style:null,lvl,tr:pick(NPTR),ow:pick(NPOW),
    damName:pick(['ミスティローズ','サクラノユメ','ブルーメロディ','ハルカゼ','レディアリス','シロガネノヒメ','ノーブルラン','ユメミグサ','カゼノウタ','ホシアカリ','マドリガル','ウミノネ'])};
  npHistory(x,lvl);S.npool.push(x);return x;}
/* a horse that has not been seen for a while has been racing in the meantime */
function npRefresh(x){const last=x.rec&&x.rec[0];if(!last||S.t-last.t<5)return;
  const a=Y(S.t)-x.by;if(a<2)return;
  const t=S.t-1-Math.floor(R()*2),pos=clamp(Math.round(5-(x.q-70)*.25+(R()-.45)*8),2,16);
  x.rec.unshift(npPast(x,t,x.lvl,pos,false));x.rec.length=Math.min(3,x.rec.length);x.st++;}
function npAgePick(race){if(race.grp==='2')return 2;if(race.grp==='3')return 3;
  const m=M(S.t),u=R(),a=u<.34?3:u<.67?4:u<.87?5:6;return a===3&&m<6?4:a;}
function npFit(x,race,lvl){const a=Y(S.t)-x.by;
  if(race.grp==='2'?a!==2:race.grp==='3'?a!==3:(a<3||a>7||(a===3&&M(S.t)<6)))return false;
  if(x.sex==='セ'&&race.grp==='3'&&race.grade==='G1')return false;
  return x.surf===race.surf&&Math.abs(x.dist-race.dist)<=400&&x.lvl===lvl;}
buildField=(o=>function(race,ents){const fld=o.apply(this,arguments);try{
    S.npool=S.npool||[];const y=Y(S.t);
    S.npool=S.npool.filter(x=>y-x.by<=7);if(S.npool.length>360)S.npool=S.npool.slice(-300);
    /* rivals carry a real record too, so the paper never calls a G1 winner a debutant */
    fld.filter(f=>f.rival&&f.h&&!(f.h.rec&&f.h.rec.length)&&(f.h.starts||0)>0).forEach(f=>{const h=f.h,x={by:h.by,sex:h.sex,surf:h.surf,dist:h.dist,q:f.base};
      npHistory(x,5);const won=[];(h.gw||[]).slice(-2).forEach(n=>{const g=GR.find(v=>v.n===n);if(!g)return;const back=((M(S.t)-g.m+11)%12)+1;
        const r=npPast(x,S.t-back,5,1,false);Object.assign(r,{n:g.n,gr:g.gr,pos:1,d:g.dist,s:g.surf,crs:g.course,pop:1+Math.floor(R()*3),tm:stdTime(g.dist,g.surf)+R()*.6});won.push(r);});
      h.rec=[...won,...x.rec.filter(r=>!won.some(w=>Math.abs(w.t-r.t)<1||w.n===r.n))].sort((a,b)=>b.t-a.t).slice(0,3);});
    if(race.abroad||race.jump)return fld;
    const lvl=npLevel(race),used=new Set(),names=new Set(fld.filter(f=>!f.npc).map(f=>f.name));
    fld.forEach(f=>{if(!f.npc||f.ctry||f.marugai)return;
      let c=S.npool.filter(x=>!used.has(x.id)&&!names.has(x.name)&&npFit(x,race,lvl)&&(x.sex==='牝')===!!f.fem&&Math.abs(x.q-f.base)<3.5&&!(x.rec[0]&&x.rec[0].t>=S.t));
      let x=c.length&&R()<.85?c.sort((a,b)=>Math.abs(a.q-f.base)-Math.abs(b.q-f.base))[Math.floor(R()*Math.min(3,c.length))]:null;
      if(x){npRefresh(x);x.q=(x.q+f.base)/2;}else x=npNew(race,f.base,lvl,npAgePick(race),f.fem);
      x.style=x.style||f.style;used.add(x.id);names.add(x.name);f.name=x.name;f.style=x.style;f.nid=x.id;});
  }catch(e){console.error('npool',e);}return fld;})(buildField);
const npOf=f=>f&&f.nid&&S.npool?S.npool.find(x=>x.id===f.nid):null;
applyRace=(o=>function(RC){const r=o.apply(this,arguments);try{const race=RC.race,of=RC.order.length;
    RC.order.forEach(f=>{if(f.out||f.mine)return;const x=npOf(f),h=x||(f.rival&&f.h);if(!h)return;
      h.rec=h.rec||[];h.rec.unshift({t:S.t,n:race.name,gr:race.grade,pos:f.pos,of,pop:f.pop,d:race.dist,s:race.surf,going:race.going,crs:race.course,j:f.jname,tm:(RC.time||stdTime(race.dist,race.surf))+(f.gapL||0)*.165});
      h.rec.length=Math.min(h.rec.length,x?3:5);
      if(x){x.st++;if(f.pos===1){x.w++;x.lvl=race.g||race.grade==='OP'?5:(race.grade==='新馬'||race.grade==='未勝利')?2:Math.min(5,x.lvl+1);}
        else{if(f.pos===2)x.s2++;if(f.pos===3)x.s3++;if(x.lvl===0)x.lvl=1;}}
      /* remember who beat whom */
      const me=RC.order.find(y=>y.mine&&y.h);if(x&&me&&f.pos<me.pos&&f.pos<=5)x.beat={hid:me.h.id,n:race.name,t:S.t};});
  }catch(e){console.error('npool rec',e);}return r;})(applyRace);

/* レース当日: 顔見知りの相手がいれば一言 */
showRaceDay=(o=>function(){const r=o.apply(this,arguments);try{const RC=UI.race,race=RC.race;
    const mine=RC.field.filter(f=>f.mine&&f.h),notes=[];
    for(const f of RC.field){if(f.mine||f.out)continue;const x=npOf(f)||(f.rival&&f.h);if(!x||!x.rec||!x.rec[0])continue;
      const b=x.beat&&mine.find(m=>m.h.id===x.beat.hid),last=x.rec[0];
      if(b&&S.t-x.beat.t<=18)notes.push({w:3,s:`${f.name}（${ubAbbr(x.beat.n)}で${b.name}に先着）`});
      else if(race.g&&last.pos===1&&/^G[123]$/.test(last.gr))notes.push({w:last.gr==='G1'?2:1,s:`${f.name}（前走 ${ubAbbr(last.n)}1着）`});}
    const box=$('#sheet .rdopts');
    if(box&&notes.length)box.insertAdjacentHTML('beforebegin',`<div class="muted" style="font-size:12.5px;line-height:1.7;margin:2px 0 8px">相手関係：${notes.sort((a,b)=>b.w-a.w).slice(0,3).map(n=>esc(n.s)).join('、')}</div>`);
  }catch(e){console.error('rd notes',e);}return r;})(showRaceDay);
