/* v1.1 community state: existing private channel and snapshot only. */
(()=>{'use strict';
 let uid=null,enabled=false,state={},epoch=0,pending={};const kinds=['album','notes'];
 const valid=v=>Number.isSafeInteger(v)&&v>=0;
 function syncVisual(){window.OC673?.fallback();window.office3D?.syncBoardAlerts?.();}
 function lost(){epoch++;uid=null;enabled=false;state={};pending={};syncVisual();}
 function update(d){const u=d?.view_member===true&&d.me?.enabled&&d.me?.desk_id?d.me.user_id:null;let changed=uid!==u; if(changed){epoch++;state={};pending={};uid=u;}const next=!!u&&!!d.v101_boards;changed=changed||enabled!==next;enabled=next;if(!enabled){state={};if(changed)syncVisual();return;}let newAlbum=false;for(const k of kinds){const a=d.v101_boards[k];if(!a||!valid(a.revision)||!valid(a.seen))continue;const prev=state[k]||{revision:0,seen:0},revision=Math.max(prev.revision,a.revision),seen=Math.max(prev.seen,a.seen);if(revision!==prev.revision||seen!==prev.seen)changed=true;if(k==='album'&&revision>prev.revision)newAlbum=true;state[k]={revision,seen};}if(changed)syncVisual();if(newAlbum)window.OC673?.albumChanged();}
 function unread(k){return enabled&&!!state[k]&&state[k].revision>state[k].seen;}
 function receive(p){if(!enabled||!kinds.includes(p?.kind)||!valid(p.revision))return;const a=state[p.kind]||{revision:0,seen:0};if(p.revision<=a.revision)return;state[p.kind]={revision:p.revision,seen:a.seen};syncVisual();if(p.kind==='album')window.OC673?.albumChanged();}
 async function seen(k,v){if(!enabled||!valid(v)||!kinds.includes(k)||!uid)return;const a=state[k]||{revision:0,seen:0};if(v>a.revision){state[k]={revision:v,seen:a.seen};syncVisual();}if(v<=a.seen||v<=(pending[k]||0))return;const g=epoch;pending[k]=v;try{const n=await window.OC41.boardRPC('oc101_seen',{p_kind:k,p_revision:v});if(g!==epoch||!enabled||!valid(n))return;const a=state[k]||{revision:v,seen:0};state[k]={revision:Math.max(a.revision,v),seen:Math.max(a.seen,n)};syncVisual();}catch(e){console.warn('Board read receipt not saved',e);}finally{if(g===epoch&&pending[k]===v)delete pending[k];}}
 window.OC101={update,lost,receive,unread,seen,ready:()=>enabled};
})();
