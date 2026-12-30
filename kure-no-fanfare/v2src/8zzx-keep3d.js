/* =========================================================
   3Dの使い回し: 中継で使った3D（結果だけのときは、写真を撮った3D）を捨てずに止めておき、
   口取りの写真もその中で撮る。これまでは画面ごとに競馬場をまるごと作り直していて、そのたびに画面が止まっていた。
   ・止めている3Dは1つだけ。次の3Dを開くとき、結果を閉じるときに片づける
   ・うまくいかなければ、これまでどおり新しく作る
   ========================================================= */
const K3={ov:null,f:null,RC:null,busy:false,want:null};
function k3Post(m){try{K3.f.contentWindow.postMessage(m,'*');}catch(e){}}
function k3Free(){clearTimeout(K3.to);if(K3.ov)K3.ov.remove();K3.ov=K3.f=K3.RC=K3.want=K3.pend=null;K3.busy=false;}
const K3CSS='position:fixed;left:0;bottom:0;width:720px;height:480px;overflow:hidden;opacity:.01;pointer-events:none;z-index:-1;padding:0;background:none';
/* the frame must stay where it is in the page (moved, it would load again): everything round it goes instead */
function k3Park(ov,f,RC){if(!ov||!f||!RC||!f.isConnected){if(ov)ov.remove();return;}k3Free();
  ov.querySelectorAll('.hd,.side,.prep').forEach(x=>x.remove());ov.id='k3park';ov.className='';ov.setAttribute('aria-hidden','true');ov.style.cssText=K3CSS;const v=f.parentNode;if(v!==ov){v.id='';v.className='';v.style.cssText='position:absolute;inset:0;width:100%;height:100%;margin:0';}
  f.id='k3if';f.tabIndex=-1;f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;opacity:1';K3.ov=ov;K3.f=f;K3.RC=RC;k3Post({type:'park'});K3.to=setTimeout(k3Free,600000);
  if(K3.want){const w=K3.want;K3.want=null;k3Kuchi(w);}}
function k3Kuchi(K){K3.busy=true;k3Post({type:'kuchi',K});}
/* the hidden run that takes the pictures of a race nobody watched: outside the sheet, so that turning from the board to the result does not start it again */
mountShot=function(RC,host){if(typeof R3D_HTML!=='string'||window.__noShot)return;
  /* the watched race is still handing over its pictures: only if they do not come is the race run again */
  if((K3.RC===RC&&K3.f||K3.pend===RC)&&!RC.__force){if(host)host.classList.add('w3d');setTimeout(()=>{const got=RC.photo?RC.photoShot:host&&host.closest('.pfwrap')?RC.goalShot:RC.mineShot;if(got||UI.race!==RC||K3.busy||!host||!host.isConnected){if(host)host.classList.remove('w3d');return;}RC.__force=1;try{mountShot(RC,host);}finally{delete RC.__force;}},6000);return;}
  const old=document.getElementById('shotif');if(old){if(UI.shotRC===RC&&old.isConnected){if(host)host.classList.add('w3d');return;}old.parentNode.remove();}
  k3Free();UI.shotRC=RC;const ov=document.createElement('div');ov.setAttribute('aria-hidden','true');ov.style.cssText=K3CSS.replace('720px','480px').replace('480px;overflow','270px;overflow');const f=document.createElement('iframe');f.id='shotif';f.tabIndex=-1;f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0';ov.appendChild(f);document.body.appendChild(ov);
  if(host){host.classList.add('w3d');clearTimeout(host.__w3t);host.__w3t=setTimeout(()=>host.classList.remove('w3d'),100000);}
  /* the board's own opening comes first */
  setTimeout(()=>{if(!f.isConnected)return;RC.__shot=1;let doc;try{doc=r3dDoc(RC,'race');}finally{delete RC.__shot;}f.srcdoc=doc;},700);setTimeout(()=>{if(f.isConnected&&f.id==='shotif')ov.remove();},120000);};
function k3ShotDone(){const f=document.getElementById('shotif');if(f)k3Park(f.parentNode,f,UI.shotRC);UI.shotRC=null;}
/* 口取り: in the parked world; a new one only if there is none or it fails */
kuchiMount=(o=>function(RC,photo){const host=document.querySelector('#sheet .bc.kuchi'),inFlight=document.getElementById('shotif')&&UI.shotRC===RC;
  if(!host||window.__noShot||!(K3.f&&K3.RC===RC||inFlight)){k3Free();return o.apply(this,arguments);}
  const K={no:photo.no,people:(photo.people||[]).map(q=>({suit:q.suit,hair:q.hair,skin:q.skin,rosette:!!q.rosette,child:!!q.child,dress:!!q.dress})),g1:!!photo.g1};
  host.style.position='relative';host.classList.add('w3d');host.insertAdjacentHTML('beforeend','<div class="kprep">撮影の準備中…</div>');UI.kuchiWait=photo;const args=arguments,self=this;
  K3.fall=()=>{if(photo.img)return;K3.fall=null;k3Free();host.querySelectorAll('.kprep').forEach(x=>x.remove());if(host.isConnected)o.apply(self,args);};
  setTimeout(()=>{if(!photo.img&&K3.fall)K3.fall();},inFlight?40000:14000);
  if(inFlight)K3.want=K;else k3Kuchi(K);})(kuchiMount);
addEventListener('message',e=>{const d=e.data||{};if(!K3.f||e.source!==K3.f.contentWindow)return;if(d.type==='race3d-kuchi'){K3.busy=false;K3.fall=null;setTimeout(k3Free,400);}else if(d.type==='race3d-kuchifail'&&K3.fall)K3.fall();});
/* one 3D at a time */
open3D=(o=>function(){k3Free();const s=document.getElementById('shotif');if(s)s.parentNode.remove();return o.apply(this,arguments);})(open3D);
embed3DIn=(o=>function(){k3Free();return o.apply(this,arguments);})(embed3DIn);
nextRace=(o=>function(){if(!K3.busy)k3Free();return o.apply(this,arguments);})(nextRace);
ACT.wkOpen=(o=>function(){k3Free();return o.apply(this,arguments);})(ACT.wkOpen);
