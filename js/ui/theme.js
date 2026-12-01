/* V6.3 shared seasonal settings. No writes to floor layout, avatars or chat. */
'use strict';
window.OC63_THEME=(()=>{
 const $=id=>document.getElementById(id), themes={normal:'ปกติ',christmas:'คริสต์มาส',newyear:'ปีใหม่',songkran:'สงกรานต์'},weathers={auto:'ตามธีม',clear:'ฟ้าใส',cloudy:'ฟ้าครึ้ม',rain:'ฝนตก',snow:'หิมะ'},music={ambient:'Ambient',festive:'Seasonal',off:'ปิดเพลง'},defaults=Object.freeze({theme:'normal',weather:'auto',intensity:60,music:'ambient',starts_at:null,ends_at:null,revision:0});
 let config={...defaults},ready=false,admin=false,clockDelta=0,last='',saving=false,fx=true,canvas=$('themeParticles'),ctx=canvas.getContext('2d'),particles=[],frame=0,frameTime=0,dimensions=[0,0],effectKey='';
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 try{fx=localStorage.getItem('oc63-effects')!=='off';}catch{}
 function clean(o){if(!o||!Object.hasOwn(themes,o.theme)||!Object.hasOwn(weathers,o.weather)||!Object.hasOwn(music,o.music)||!Number.isInteger(o.intensity)||o.intensity<0||o.intensity>100||!Number.isInteger(o.revision)||o.revision<1)return null;const s=o.starts_at==null?null:Date.parse(o.starts_at),e=o.ends_at==null?null:Date.parse(o.ends_at);if((s!==null&&!Number.isFinite(s))||(e!==null&&!Number.isFinite(e))||(s!==null&&e!==null&&s>=e))return null;return {theme:o.theme,weather:o.weather,intensity:o.intensity,music:o.music,starts_at:o.starts_at??null,ends_at:o.ends_at??null,revision:o.revision};}
 function effective(c=config,t=Date.now()+clockDelta){const inTime=(!c.starts_at||t>=Date.parse(c.starts_at))&&(!c.ends_at||t<Date.parse(c.ends_at)),v=inTime?c:defaults;return {theme:v.theme,weather:v.weather==='auto'?(v.theme==='christmas'?'snow':'clear'):v.weather,intensity:v.intensity,music:v.music,scheduled:!inTime};}
 function selected(){return effective();}
 function enabled(){return fx&&!reduce.matches;}
 function label(){const q=selected();return themes[q.theme]+' · '+weathers[q.weather];}
 function refresh(){const q=selected(),key=JSON.stringify([q,enabled()]);if(key===last)return;last=key;document.body.dataset.officeTheme=q.theme;document.body.dataset.officeWeather=q.weather;document.body.classList.toggle('theme-motion-off',!enabled());$('themeCurrent').textContent=label();$('themeBadge').textContent='ธีม: '+themes[q.theme];$('themeHub').title='ธีม: '+label();$('themeLocalEffects').setAttribute('aria-pressed',String(fx));$('themeLocalEffects').textContent='เอฟเฟกต์: '+(fx?'เปิด':'ปิด');$('themeMusicLabel').textContent='เพลงที่ตั้งไว้: '+music[q.music]+' · ต้องกดเปิดเพลงเอง';if(q.music==='off')window.OC61_AMBIENT?.stop();window.dispatchEvent(new Event('oc63-theme-change'));resetEffects();}
 function visibility(){const allowed=admin&&!!window.OC41?.isAdmin();$('themeHub').hidden=!allowed;$('themeCurrent').hidden=!allowed;$('themeLocalPanel').hidden=!allowed;}
 function update(raw,isAdmin,serverMs){const n=clean(raw);if(Number.isFinite(serverMs))clockDelta=serverMs-Date.now();ready=!!n;admin=!!isAdmin;config=n||{...defaults};$('themeAdmin').disabled=!ready||!admin;$('themeAdmin').title=ready?'ตั้งค่าธีมกลาง':'กรุณาติดตั้ง SQL 24 แบบ Install';if($('themeDialog').open&&!admin)$('themeDialog').close();visibility();refresh();}
 function lost(){admin=false;visibility();$('themeAdmin').disabled=true;if($('themeDialog').open)$('themeDialog').close();}
 function bangkokInput(iso){return iso?new Date(Date.parse(iso)+7*3600000).toISOString().slice(0,16):'';}
 function toIso(s){if(!s)return null;const d=new Date(s+':00+07:00');if(!Number.isFinite(d.getTime()))throw Error('วันหรือเวลาไม่ถูกต้อง');return d.toISOString();}
 function formValues(){return {p_theme:$('themePreset').value,p_weather:$('themeWeather').value,p_intensity:Number($('themeIntensity').value),p_music:$('themeMusic').value,p_starts_at:toIso($('themeStart').value),p_ends_at:toIso($('themeEnd').value),p_expected_revision:Number($('themeRevision').value)};}
 function open(){if(!ready||!admin||!window.OC41?.isAdmin())return;$('themePreset').value=config.theme;$('themeWeather').value=config.weather;$('themeIntensity').value=config.intensity;$('themeIntensityValue').textContent=config.intensity+'%';$('themeMusic').value=config.music;$('themeStart').value=bangkokInput(config.starts_at);$('themeEnd').value=bangkokInput(config.ends_at);$('themeRevision').value=config.revision;$('themeError').textContent='';$('themeSave').disabled=false;const report=$('themePlacementReport');if(report)report.textContent='ตรวจสอบจากผังที่โหลดอยู่ ไม่เปลี่ยนธีมของสมาชิก';if(!$('themeDialog').open)$('themeDialog').showModal();}
 $('themeAdmin').onclick=open;$('themeHub').onclick=open;$('themeClose').onclick=()=>{if(!saving)$('themeDialog').close();};$('themeDialog').addEventListener('cancel',e=>{if(saving)e.preventDefault();});$('themeIntensity').oninput=()=>$('themeIntensityValue').textContent=$('themeIntensity').value+'%';$('themeReset').onclick=()=>{$('themePreset').value='normal';$('themeWeather').value='auto';$('themeIntensity').value=60;$('themeIntensityValue').textContent='60%';$('themeMusic').value='ambient';$('themeStart').value='';$('themeEnd').value='';};
 function checkPlacement(){const o=$('themePlacementReport');if(!o)return;const theme=$('themePreset').value,intensity=Number($('themeIntensity').value);if(theme==='normal'||intensity===0){o.textContent='ธีมนี้ไม่มีวัตถุเทศกาล';return;}const r=window.office3D?.festivalPlacement?.();o.textContent=!r||!r.ready?'ยังตรวจไม่ได้: กรุณากลับจากโหมดแก้ผังและเปิดฉาก 3D':r.spot?'ตำแหน่งที่ตรวจได้: ช่อง '+r.spot.key+' (นับจาก 0)\nวางของตกแต่งหลักได้ตามเงื่อนไขผังปัจจุบัน — ยังไม่ใช่การทดสอบภาพ 3D': 'ไม่พบจุดวางที่ผ่านเงื่อนไข: แสดงเฉพาะบรรยากาศและเอฟเฟกต์';}
 $('themePlacementCheck')?.addEventListener('click',checkPlacement);
 $('themeForm').addEventListener('input',()=>{if(!saving)$('themeError').textContent='';const o=$('themePlacementReport');if(o)o.textContent='ค่าถูกเปลี่ยน — กดตรวจตำแหน่งอีกครั้ง';});
 $('themeForm').onsubmit=async e=>{e.preventDefault();if(saving||!admin||!ready)return;try{const body=formValues();if(body.p_starts_at&&body.p_ends_at&&Date.parse(body.p_starts_at)>=Date.parse(body.p_ends_at))throw Error('เวลาสิ้นสุดต้องหลังเวลาเริ่มต้น');saving=true;$('themeSave').disabled=true;$('themeError').textContent='';const r=await window.OC41.setTheme(body);if(!clean(r))throw Error('ข้อมูลธีมจากเซิร์ฟเวอร์ไม่ถูกต้อง');if(r.revision>=config.revision)update(r,window.OC41.isAdmin());$('themeDialog').close();window.OC41.notify('บันทึกธีมกลางแล้ว');}catch(err){$('themeError').textContent=String(err.message||err);}finally{saving=false;$('themeSave').disabled=!admin||!ready;}};
 $('themeLocalEffects').onclick=()=>{fx=!fx;try{localStorage.setItem('oc63-effects',fx?'on':'off');}catch{}refresh();};
 // Weather and festive particles are screen-space decoration only; never intercept clicks.
 function makeParticle(kind){return {kind,x:Math.random(),y:Math.random(),speed:.35+Math.random()*.9,phase:Math.random()*6.28,size:.5+Math.random(),color:Math.floor(Math.random()*5)};}
 function counts(q){const i=q.intensity/100,arr=[];if(q.weather==='rain')arr.push(['rain',Math.round(100*i)]);if(q.weather==='snow')arr.push(['snow',Math.round(70*i)]);if(q.theme==='newyear')arr.push(['confetti',Math.round(48*i)]);if(q.theme==='songkran')arr.push(['splash',Math.round(30*i)]);if(q.theme==='christmas')arr.push(['sparkle',Math.round(24*i)]);return arr;}
 function stopEffects(){if(frame)cancelAnimationFrame(frame);frame=0;frameTime=0;ctx?.clearRect(0,0,canvas.width,canvas.height);}
 function resetEffects(){const q=selected(),k=JSON.stringify([q.theme,q.weather,q.intensity,enabled()]);if(k!==effectKey){effectKey=k;particles=enabled()?counts(q).flatMap(([kind,n])=>Array.from({length:n},()=>makeParticle(kind))):[];}if(!ctx||!particles.length||document.hidden||document.body.classList.contains('admin-mode')){stopEffects();canvas.hidden=true;return;}canvas.hidden=false;if(!frame)frame=requestAnimationFrame(draw);}
 function draw(t){frame=0;if(document.hidden||document.body.classList.contains('admin-mode')||!enabled()||!particles.length){stopEffects();canvas.hidden=true;return;}frame=requestAnimationFrame(draw);if(t-frameTime<40)return;const dt=frameTime?Math.min(.1,(t-frameTime)/1000):.04;frameTime=t;const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.5);if(w<1||h<1)return;if(dimensions[0]!==w||dimensions[1]!==h||canvas.width!==Math.round(w*dpr)){dimensions=[w,h];canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const colors=['#f5cf68','#f18c9e','#78d5d2','#b9a2f4','#ffffff'];for(const p of particles){p.y+=(p.kind==='rain'?.68:p.kind==='confetti'?.16:.10)*p.speed*dt;p.x+=(p.kind==='rain'?-.13:Math.sin(t*.001+p.phase)*.025)*dt;if(p.y>1.03){p.y=-.03;p.x=Math.random();}if(p.x<-.04)p.x=1.04;if(p.x>1.04)p.x=-.04;const x=p.x*w,y=p.y*h;ctx.globalAlpha=p.kind==='rain'?.35:p.kind==='sparkle'?.3+.25*Math.sin(t*.004+p.phase):.58;ctx.beginPath();if(p.kind==='rain'){ctx.strokeStyle='#b9d9f3';ctx.lineWidth=1;ctx.moveTo(x,y);ctx.lineTo(x-5,y+17*p.size);ctx.stroke();}else if(p.kind==='confetti'){ctx.fillStyle=colors[p.color];ctx.save();ctx.translate(x,y);ctx.rotate(t*.001+p.phase);ctx.fillRect(-2,-3,4*p.size,6*p.size);ctx.restore();}else{ctx.fillStyle=p.kind==='splash'?'#8adfed':p.kind==='sparkle'?'#ffe39a':'#fff';ctx.arc(x,y,(p.kind==='splash'?2.4:1.8)*p.size,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;}
 document.addEventListener('visibilitychange',()=>{refresh();resetEffects();});reduce.addEventListener?.('change',refresh);setInterval(()=>{refresh();resetEffects();},1000);refresh();
 // Lighting overrides preserve the original Bangkok day/night model.
 function lighting(base,q=selected()){if(q.intensity===0||!fx)return base;const f=q.intensity/100,out={...base};if(q.weather==='cloudy'||q.weather==='rain'){out.sky=base.phase==='night'?0x202b40:0x8494a6;out.sun*=1-.48*f;out.hemi*=1-.12*f;out.glass=0x90a6b9;out.city=0x627587;}else if(q.weather==='snow'){out.sky=base.phase==='night'?0x304661:0xa0b6c7;out.sun*=1-.24*f;out.glass=0xc7dce8;}if(q.theme==='christmas')out.sunColor=0xffdeb2;else if(q.theme==='newyear')out.sunColor=0xffd7a3;else if(q.theme==='songkran')out.sunColor=0xfff0d2;return out;}
 // Place the centerpiece only on the free, non-walkable strip between doors.
 // The renderer wall plane is 0.78 units behind each wall-cell center.
 const festivalCache=new WeakMap();
 function festivalSpot(p,field){
  if(!field?.rects||window.OC612_STUDIO?.edgeMode(p))return null;
  const hit=festivalCache.get(field);if(hit&&hit.cells===p.cells)return hit.spot;
  const spot=scanFestivalSpot(p,field);festivalCache.set(field,{cells:p.cells,spot});return spot;
 }
 function scanFestivalSpot(p,field){
  if(!field?.rects||window.OC612_STUDIO?.edgeMode(p))return null;const doors=Object.entries(p.cells).filter(([,c])=>c.type==='door').map(([k])=>k.split(',').map(Number));const candidates=[];
  for(let i=0;i<doors.length;i++)for(let j=i+1;j<doors.length;j++){
   const [ax,ay]=doors[i],[bx,by]=doors[j],horizontal=ay===by,vertical=ax===bx;if(!horizontal&&!vertical)continue;
   const a=horizontal?ax:ay,b=horizontal?bx:by,lo=Math.min(a,b),hi=Math.max(a,b);if(hi-lo<2)continue;
   const cells=[];for(let k=lo+1;k<hi;k++){const x=horizontal?k:ax,y=horizontal?ay:k;if(p.cells[`${x},${y}`]?.type!=='wall'){cells.length=0;break;}cells.push([x,y,k]);}
   for(const [x,y,k] of cells){const geom=window.OC612_STUDIO?.wallGeometry(p,x,y);if(!geom||geom.runs.length!==1||geom.vertical!==vertical||window.OC612_STUDIO?.reserved(p,x,y))continue;const cx=x,cy=y;const r=.39;
    // Reserve the blocked wall tile, not the adjacent aisle. The footprint is in front of the wall plane.
    if(field.rects.some(o=>o.x1<cx+r&&o.x2>cx-r&&o.y1<cy+r&&o.y2>cy-r))continue;
    candidates.push({x:cx,y:cy,key:`${x},${y}`,vertical,score:Math.abs(k-(lo+hi)/2),span:hi-lo});}
  }
  return candidates.sort((a,b)=>b.span-a.span||a.score-b.score||a.key.localeCompare(b.key))[0]||null;
 }
 // Small perimeter lights stay on the floor edge; no geometry in pickables, no changes to plan.
 function decorate(p,H){const {T,root,box,ball,mat,field}=H,q=selected();if(!fx||q.theme==='normal'||q.intensity===0)return null;const g=new T.Group();g.userData.themeDecoration=true;root.add(g);const colors=q.theme==='christmas'?[0x2a9a60,0xe44d4d,0xffdf86]:q.theme==='newyear'?[0xffd46c,0xa88df1,0x75c6e9]:[0x38bbd0,0xf5b45c,0xe981b2,0x8aca80];
 // No fallback to a floating object outside the office if the gap is blocked.
 const spot=festivalSpot(p,field);if(!spot)return g;
 const display=new T.Group();display.userData.festivalSpot=spot.key;display.position.set((spot.x-(p.cols-1)/2)*1.82,0,(spot.y-(p.rows-1)/2)*1.82);display.rotation.y=spot.vertical?Math.PI/2:0;g.add(display);
 const strength=.48+.12*q.intensity/100;
 const scalePoint=(x,y,z)=>[x*strength,y*strength,z*strength];
 const cubeAt=(c,x,y,z,w,h,d)=>box(display,mat(c),...scalePoint(x,y,z),w*strength,h*strength,d*strength,false);
 const ballAt=(c,x,y,z,w,h,d)=>ball(display,mat(c),...scalePoint(x,y,z),w*strength,h*strength,d*strength);
 if(q.theme==='christmas'){
  cubeAt(0x9a6845,0,.28,0,.22,.56,.22);for(let j=0;j<4;j++){const r=.73-j*.135;ballAt(j%2?0x347b48:0x276c40,0,.61+j*.35,0,r,.45,r);for(let k=0;k<5;k++){const a=k*2*Math.PI/5+j*.6;ballAt(colors[(j+k)%colors.length],Math.cos(a)*r*.83,.67+j*.35,Math.sin(a)*r*.83,.074,.074,.074);}}
  ballAt(0xffd770,0,2.04,0,.13,.17,.13);for(const [x,z,c] of [[-.56,.53,0xc64949],[.56,.44,0x367d65]]){cubeAt(c,x,.15,z,.42,.30,.40);cubeAt(0xffd779,x,.31,z,.07,.025,.42);cubeAt(0xffd779,x,.31,z,.44,.025,.065);}
 }else if(q.theme==='newyear'){
  for(let i=0;i<5;i++){const x=(i-2)*.26,z=(i%2?-.23:.12),h=1.1+(i%3)*.27;cubeAt(0xc4b498,x,h/2,z,.018,h,.018);ballAt(colors[i%colors.length],x,h+.14,z,.22,.29,.22);}cubeAt(0x60508c,0,.11,0,1.3,.22,.7);cubeAt(0xf3ca70,0,.24,0,1.3,.035,.7);
 }else if(q.theme==='songkran'){
  for(const x of [-.65,.65])cubeAt(0x9e7751,x,.86,0,.06,1.72,.06);cubeAt(0xb5c4ba,0,1.68,0,1.35,.035,.035);for(let i=0;i<5;i++)cubeAt(colors[i%colors.length],(i-2)*.25,1.51,0,.19,.26,.035);ballAt(0x8cd6eb,0,.24,0,.54,.20,.54);for(let i=0;i<6;i++)ballAt(colors[i%colors.length],Math.cos(i*1.047)*.38,.42,Math.sin(i*1.047)*.38,.075,.075,.075);
 }
 return g;}
 return {update,lost,selected,effective,clean,lighting,festivalSpot,decorate,enabled,label,ready:()=>ready,config:()=>({...config}),particleCount:()=>particles.length};
})();
