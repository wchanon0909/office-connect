import {sampleRace} from './race-motion.js?v=1.4.2';
// DOM-only interface. No untrusted HTML injection; state updates are keyed.
const E=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>Number(n||0).toLocaleString('th-TH');
const clockText=n=>(Math.max(0,n)/1000).toFixed(1)+' วินาที';

export function buildRacePanel({toolbar,actions,client,admin,onWatch,onPractice,onCheer,onInspect,onMessage,metrics=()=>({})}){
  const inviteBar=E('div','oc142-invite');inviteBar.hidden=true;toolbar.append(inviteBar);
  const inviteStatus=E('small','oc142-invite-status');

  const hud=E('section','oc140-racehud');
  hud.hidden=true;
  const hudLabel=E('strong','oc140-hudlabel');
  const lanes=E('div','oc140-lanes');
  const cheerButton=E('button','oc142-hud-cheer','เชียร์');
  cheerButton.type='button';
  cheerButton.onclick=()=>onCheer?.();
  hud.append(hudLabel,lanes,cheerButton);
  toolbar.append(hud);

  const dialog=E('dialog','oc140-race-dialog');dialog.setAttribute('aria-label','สนามแข่งขัน');
  const head=E('div','oc140-dialog-head');
  const title=E('h2','','จัดการแข่งขัน');
  const close=E('button','','ปิด');close.type='button';close.onclick=()=>dialog.close();
  head.append(title,close);dialog.append(head);
  const nav=E('div','oc140-tabs');const content=E('div','oc140-dialog-content');const error=E('p','oc140-error');error.setAttribute('role','status');dialog.append(nav,content,error);document.body.append(dialog);
  let tab='queue',data=null,history=null,stamp='',activeKey='',hudRows=[],hudStamp='',configDirty=false,dead=false,metricLabel=null;
  function btn(text,fn,parent=content,cls=''){const b=E('button',cls,text);b.type='button';b.onclick=fn;parent.append(b);return b;}
  const tabs=[['queue','จัดแข่งขัน'],['results','ผลล่าสุด'],['history','สถิติของฉัน'],...(admin()?[['admin','จัดการสนาม']]:[])];
  function setTab(next){tab=next;stamp='';configDirty=false;error.textContent='';render(true);if(next==='history')void loadHistory();}
  tabs.forEach(([k,t])=>{const b=btn(t,()=>setTab(k),nav);b.dataset.tab=k;});
  function msg(t){if(!dead){error.textContent=t||'';if(!inviteBar.hidden)inviteStatus.textContent=t||'';}}
  async function action(a,p={}){if(client.busy()){msg('กำลังอัปเดตข้อมูล กรุณาลองอีกครั้ง');return null;}msg('กำลังดำเนินการ…');const d=await client.request(a,p);if(d){msg('');if(a==='config')configDirty=false;render(true);}else if(!error.textContent||error.textContent==='กำลังดำเนินการ…')msg('ยังไม่ได้รับผลจากเซิร์ฟเวอร์ ลองอีกครั้ง');return d;}
  async function loadHistory(){const d=await action('history');if(d){history=d;render(true);}}
  function state(next){const prevRaceId=data?.race?.id;data=next;const invite=next?.invite;const sig=invite?.room_id||'';if(inviteBar.dataset.room!==sig){inviteBar.dataset.room=sig;inviteBar.replaceChildren();inviteBar.hidden=!sig;if(sig){inviteStatus.textContent='';inviteBar.append(E('span','',invite.owner+' ชวนคุณเข้าห้องแข่ง'),inviteStatus);btn('เข้าร่วม',()=>void action('join',{room_id:sig}),inviteBar,'primary');btn('ปฏิเสธ',()=>void action('decline',{room_id:sig}),inviteBar);}}if(prevRaceId!==next?.race?.id){hudStamp='';activeKey='';hudRows=[];lanes.replaceChildren();}if(dialog.open&&tab!=='admin')render();else if(dialog.open&&tab==='admin'&&!configDirty)render();}
  function textRow(label,value,parent=content){const row=E('div','oc140-stat');row.append(E('span','',label),E('b','',String(value)));parent.append(row);}
  function render(force=false){if(dead)return;const race=data?.race,active=race&&!race.settled,key=JSON.stringify([tab,tab==='queue'?[data?.room,data?.queue,data?.pet,active,data?.world_open,data?.rewards_on,(data?.people||[]).map(x=>[x.desk,x.name,x.queued])]:tab==='results'?race:tab==='history'?history:data?.config]);if(!force&&key===stamp)return;if(tab==='admin'&&configDirty&&!force)return;stamp=key;content.replaceChildren();metricLabel=null;for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
   if(!data){content.append(E('p','','กำลังโหลดสนาม… หากไม่มีฐานข้อมูลใหม่ ยังเล่นฝึกซ้อมได้'));return;}
   if(tab==='queue'){
    content.append(E('p','oc140-sub',data.world_open?(data.rewards_on?'เปิดแข่งขัน · มีรางวัลตามโควตา':'เปิดแข่งขัน · ยังไม่จ่ายเหรียญ'):'โหมดทดสอบ Admin · ไม่จ่ายเหรียญ'));
    const p=data.pet;if(p){const box=E('div','oc140-petstats');box.append(E('strong','',p.name+' · สัตว์ที่ใช้งาน'));const grid=E('div','oc140-statgrid');for(const [t,k] of [['พลังงาน','energy'],['อิ่มสำหรับแข่ง','fullness'],['ความสุข','happiness'],['ผูกพัน','bond'],['เหนื่อยสะสม','fatigue']])textRow(t,fmt(p[k])+'/100',grid);textRow('ความเร็ว',Math.round(Number(p.factor)*100)+'%',grid);box.append(grid);content.append(box);}else content.append(E('p','','รับเลี้ยงสัตว์ในออฟฟิศก่อนลงแข่งขัน'));
    const q=data.queue||[],mine=q.some(x=>x.mine);content.append(E('h3','',data.room?`ห้องของ ${data.room.owner} · ${q.length}/6`:'ยังไม่มีห้องแข่งขัน'));const list=E('div','oc140-queue');for(let i=0;i<6;i++){const item=E('div','oc140-slot');const v=q[i];if(v){item.append(E('b','',v.name+(v.mine?' (คุณ)':'')),E('small','',window.OC133_PETS?.[v.species]?.name||v.species));}else item.append(E('small','','รอผู้เข้าร่วม'));list.append(item);}content.append(list);
    const buttons=E('div','oc140-dialog-actions');content.append(buttons);
    if(active){btn('ชมการแข่งขัน',()=>{dialog.close();onWatch();},buttons,'primary');}else if(!data.room){const create=btn('สร้างห้องแข่งขัน',()=>void action('create'),buttons,'primary');create.disabled=!p||p.energy<20;}else{const room=data.room;const join=btn(mine?(room.mine?'ยุบห้อง':'ออกจากห้อง'):'เข้าร่วมแข่งขัน',()=>{if(mine&&room.mine&&!window.confirm('ยุบห้องและนำผู้เข้าร่วมออกทั้งหมด?'))return;void action(mine?'leave':'join',{room_id:room.id});},buttons,'primary');join.disabled=!mine&&(!p||p.energy<20||q.length>=6);if(room.mine){const start=btn('เริ่มแข่งขัน',async()=>{const d=await action('start',{room_id:room.id});if(d?.race&&!d.race.settled){dialog.close();onWatch();}},buttons,'primary');start.disabled=q.length<2;
    content.append(E('h3','','ชวนเพื่อนในสวน'));const friends=(data.people||[]).filter(x=>!x.queued);if(!friends.length)content.append(E('p','oc140-sub','ไม่มีเพื่อนที่พร้อมรับคำเชิญในแมพนี้'));for(const friend of friends){const row=E('div','oc142-friend');row.append(E('span','',friend.name));const invite=btn('ชวน',async()=>{const d=await action('invite',{room_id:room.id,desk:friend.desk});if(d)msg('ส่งคำเชิญให้ '+friend.name+' แล้ว');},row);invite.disabled=q.length>=6;content.append(row);}}}
    content.append(E('p','oc140-sub','2–6 คน · เจ้าของห้องเริ่มได้ทันทีเมื่อมี 2 คน ไม่ต้องรอเต็ม · ห้องยุบเมื่อเจ้าของออกหรือขาดสัญญาณเกิน 30 วินาที · คำเชิญหมดอายุ 60 วินาที'));
   }else if(tab==='results'){
    if(!race){content.append(E('p','','ยังไม่มีผลการแข่งขัน'));return;}
    if(active){content.append(E('p','','กำลังแข่งขัน ผลจะแสดงหลังจบรอบ'));btn('ชมการแข่งขัน',()=>{dialog.close();onWatch();},content,'primary');return;}
    const entries=[...(race.entries||[])].sort((a,b)=>a.rank-b.rank);for(const x of entries){const line=E('div','oc140-result');line.append(E('b','',x.rank===1?'ทอง':x.rank===2?'เงิน':x.rank===3?'ทองแดง':`#${x.rank}`),E('span','',x.name+' · '+x.owner),E('span','',clockText(x.duration_ms)),E('small','',fmt(x.paid)+' เหรียญ'));content.append(line);}
   }else if(tab==='history'){
    if(!history){content.append(E('p','','กำลังโหลดสถิติ…'));btn('โหลดใหม่',()=>void loadHistory());return;}const g=E('div','oc140-statgrid');for(const [t,k] of [['แข่ง','races'],['ชนะ','wins'],['โพเดียม','podiums'],['เหรียญ','coins'],['ถ้วยทอง','gold'],['ถ้วยเงิน','silver'],['ถ้วยทองแดง','bronze']])textRow(t,fmt(history.stats?.[k]),g);content.append(g);for(const x of history.history||[]){const row=E('div','oc140-result');row.append(E('b','',x.settled?`#${x.rank}`:'—'),E('span','',x.name),E('span','',x.settled?clockText(x.duration_ms):'รอผล'),E('small','',x.settled?fmt(x.paid)+' เหรียญ':'รอผล'));content.append(row);}
   }else if(tab==='admin'&&admin()){
    if(!data.config)return;metricLabel=E('p','oc140-sub');content.append(metricLabel);refreshMetrics();const c=data.config;const form=E('div','oc140-settings');const fields={};for(const [k,t] of [['world_open','เปิดโลกนิทานให้สมาชิก'],['rewards_on','เปิดจ่ายรางวัลเหรียญ']]){const l=E('label');const input=E('input');input.type='checkbox';input.checked=!!c[k];input.onchange=()=>{configDirty=true;};fields[k]=input;l.append(input,E('span','',t));form.append(l);}const g=E('div','oc140-statgrid');for(const [k,t,max] of [['first_coin','อันดับ 1',500],['second_coin','อันดับ 2',500],['third_coin','อันดับ 3',500],['other_coin','อันดับ 4–6',500],['daily_cap','รอบรับเหรียญ/วัน',5]]){const l=E('label');l.append(E('span','',t));const input=E('input');input.type='number';input.min='0';input.max=String(max);input.step='1';input.value=String(c[k]);input.oninput=()=>{configDirty=true;};fields[k]=input;l.append(input);g.append(l);}form.append(g);content.append(form);const buttons=E('div','oc140-dialog-actions');content.append(buttons);btn('บันทึกการตั้งค่า',async()=>{const p={};for(const [k,v] of Object.entries(fields)){if(v.type==='checkbox')p[k]=v.checked;else{if(!v.checkValidity()||v.value===''){msg('กรอกตัวเลขในช่วงที่กำหนด');return;}p[k]=Number(v.value);}}if(!window.confirm('ยืนยันการเปลี่ยนสิทธิ์และรางวัล? มีผลต่อรอบถัดไป'))return;await action('config',p);},buttons,'primary');btn('ล้างคิว',()=>{if(window.confirm('ล้างคิวรอทั้งหมด? ไม่ยกเลิกการแข่งขันที่เริ่มแล้ว'))void action('clear_queue');},buttons);content.append(E('p','oc140-sub','การปิดโลกไม่คืนพลังงานหรือยกเลิกรางวัลของรอบที่เริ่มแล้ว'));const tools=E('div','oc140-dialog-actions');const practice=btn('ฝึกซ้อม (Admin)',()=>{dialog.close();onPractice();},tools);practice.disabled=!!active;content.append(tools);const model=E('div','oc140-model-tools');const pet=E('select');pet.setAttribute('aria-label','สัตว์ทดสอบ');for(const [k,p] of Object.entries(window.OC133_PETS||{corgi:{name:'คอร์กี้'}})){const o=E('option','',p.name);o.value=k;pet.append(o);}const pose=E('select');pose.setAttribute('aria-label','ท่าทดสอบ');for(const [k,v] of [['idle','ยืน'],['turn','หมุน'],['walk','เดิน'],['run','วิ่ง'],['jump','กระโดด'],['sit','นั่ง']]){const o=E('option','',v);o.value=k;pose.append(o);}model.append(pet,pose);const inspect=btn('ดูโมเดล',()=>{dialog.close();onInspect?.(pet.value,pose.value);},model);inspect.disabled=!!active;content.append(model,E('p','oc140-sub','คลิกพื้นเพื่อกลับไปเดินเล่นจากมุมดูโมเดล'));
   }}
  const open=()=>{if(!dialog.open)dialog.showModal();setTab('queue');if(!data&&!client.busy())void client.request('state');};
  function updateHud(entries,sec,active){hud.hidden=!active;if(!active)return;const key=entries.map(e=>e.lane+':'+e.name).join('|');if(key!==activeKey){activeKey=key;lanes.replaceChildren();hudRows=entries.map(e=>{const row=E('div','oc140-lane');const title=E('strong','oc140-lane-title',e.name);const meta=E('small','oc140-lane-meta','Lane '+(Number(e.lane)+1));const rail=E('div','oc140-rail');const fill=E('i');rail.append(fill);const pct=E('small','oc140-lane-pct','0%');row.append(title,meta,rail,pct);lanes.append(row);return {row,title,meta,rail,fill,pct};});}
   const tick=Math.floor(sec*5);if(hudStamp===String(tick)+key)return;hudStamp=String(tick)+key;hudLabel.textContent=sec<0?'เริ่มใน '+Math.ceil(-sec)+' วิ':'Progress';
   const positions=entries.map((e,i)=>({i,e,...sampleRace(sec,e.duration_ms/1000,e.lane,e.species,e)}));
   const ranks=new Map([...positions].sort((a,b)=>b.d-a.d||(a.d===48&&b.d===48?a.e.duration_ms-b.e.duration_ms:0)||a.e.lane-b.e.lane).map((x,i)=>[x.i,i+1]));
   positions.forEach(({i,e,d,holding,slowing})=>{const p=Math.round(d/48*100);hudRows[i].title.textContent='#'+ranks.get(i)+' '+e.name;hudRows[i].meta.textContent='Lane '+(Number(e.lane)+1)+' · '+(holding?'หยุด':slowing?'ช้าลง':'วิ่ง');hudRows[i].fill.style.width=p+'%';hudRows[i].pct.textContent=p+'%';});
  }
  function refreshMetrics(){if(metricLabel&&dialog.open){const m=metrics();metricLabel.textContent=m.cadence===undefined?'ตัววัดฉาก: เดินหรือแข่งเพื่อเริ่มวัด':`Render ${m.cadence}/s · CPU submit ${m.submitMs} ms · Draw calls ${m.calls} · Triangles ${fmt(m.triangles)} · Geometry ${m.geometries}`;}}
  function dispose(){dead=true;dialog.remove();hud.remove();inviteBar.remove();}
  return {open,state,updateHud,dispose,msg,metrics:refreshMetrics,closeDialog:()=>{if(dialog.open)dialog.close();}};
}
