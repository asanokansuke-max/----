/* =========================================================
   3Dが端末に止められたとき（メモリ不足、別のアプリへ移ったときなど）に、黒い画面のまま進めなくならないようにする
   ・中継の途中: 着順掲示板へ進む　・裏で撮っている3D: 片づける
   ・会いに行く、追い切り、パドックや返し馬など: 1回だけ開き直す
   ========================================================= */
function r3dLost(f){
  if(f.id==='r3dif'&&R3D){close3D();showBoard();return 'board';}
  if(f.id==='k3if'){const fall=K3.fall;k3Free();if(fall)fall();return 'free';}
  if(f.id==='shotif'){f.parentNode.remove();return 'shot';}
  if(f.id==='vsif'||VS&&VS.f===f){vsFail();return 'visit';}
  if(f.id==='wkif'&&f.__again){f.remove();try{if(WK&&!WK.done)wkAsk(false);}catch(e){}return 'work';}
  if(f.__again||!f.srcdoc){f.remove();return 'gone';}
  f.__again=1;f.classList.remove('on');f.srcdoc=f.srcdoc;return 'again';}
addEventListener('message',e=>{if((e.data||{}).type!=='race3d-lost')return;const f=[...document.querySelectorAll('iframe')].find(x=>x.contentWindow===e.source);if(!f)return;
  const go=()=>{document.removeEventListener('visibilitychange',go);if(document.hidden){document.addEventListener('visibilitychange',go);return;}if(f.isConnected)window.__lost=r3dLost(f);};go();});
