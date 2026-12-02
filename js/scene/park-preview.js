import {findParkPath,walkable} from './park-nav.js?v=1.4.0-preview2';
// Admin-only local development sandbox. No RPC, no shared location, no rewards.
export const COURSE=Object.freeze({length:48,lanes:6,spacing:2.05,start:-24,finish:24,hurdle:9,tunnel:18,bridge:29,weave:38});
export function sampleRace(seconds,duration,lane){
 const t=Math.max(0,Math.min(1,seconds/duration));
 const d=COURSE.length*t;const z=(lane-2.5)*COURSE.spacing;
 const bump=(at,w,h)=>Math.abs(d-at)<w?h*Math.cos((d-at)/w*Math.PI/2)**2:0;
 return {x:COURSE.start+d,z:z+(Math.abs(d-COURSE.weave)<3?.36*Math.sin((d-35)*Math.PI/1.5):0),y:bump(COURSE.hurdle,1.5,.82)+bump(COURSE.bridge,2.4,.48),finished:t>=1};
}
export function makePark({T,scene,renderer,host,box,ball,round,mat,buildPet,standingAvatar,officeRoot,plan,allowed,onExit}){
 const group=new T.Group();group.name='oc140-admin-preview'; const camera=new T.OrthographicCamera(-10,10,10,-10,.1,350);
 const ground=mat(0x8bad75),grass=mat(0x67965f),soil=mat(0xb99167),light=mat(0xd1ae86),cream=mat(0xf6edd8),wood=mat(0x886448),dark=mat(0x34454c),red=mat(0xd97c68),blue=mat(0x668fae),gold=mat(0xe1b85f);
 const local=(m,x,y,z,w,h,d)=>box(group,m,x,y,z,w,h,d,false);
 const staticBatches=[];let closed=false,overview=false,follow=false,raceStart=null,done=false,last=0,lastStatus='',walkTarget=null,walkRoute=[],actorView=false,inspect=false,actor=null,rig=null,ownerId=window.OC50?.meDesk?.();
 // The island is disconnected from the office and does not change its navigation grid.
 const offset=()=>{group.position.set(plan().cols*1.82/2+39,0,0);};offset();
 local(mat(0x53654e),0,-.42,0,64,.7,32);local(ground,0,-.06,0,63.7,.16,31.7);
 local(grass,0,.035,-11.25,62,.06,8.2);local(grass,0,.035,11.25,62,.06,8.2);
 local(cream,0,.075,11.65,54,.035,2.1);local(cream,0,.075,-11.65,54,.035,2.1);for(const x of [-29.2,29.2])local(cream,x,.075,0,2.1,.035,25);
 for(let i=0;i<6;i++){const z=(i-2.5)*COURSE.spacing;local(i%2?light:soil,0,.06,z,51,.08,2.0);for(const x of [-24,24])local(cream,x,.115,z,.12,.025,1.96);if(i<5)local(cream,0,.115,z+1.025,51,.025,.035);
 // hurdle, open tunnel arches, bridge ramp and slalom poles: identical for each lane.
 const hx=COURSE.start+COURSE.hurdle;for(const side of [-1,1])local(cream,hx,.28,z+side*.66,.13,.55,.13);local(red,hx,.54,z,.12,.12,1.45);
 const tx=COURSE.start+COURSE.tunnel;for(const x of [tx-.85,tx+.85]){for(let j=0;j<=8;j++){const a=j*Math.PI/8;const p=ball(group,blue,x,.12+Math.sin(a)*.77,z+Math.cos(a)*.77,.12,.13,.13);p.castShadow=false;}}
 for(const side of [-1,1])local(blue,tx,.16,z+side*.77,1.9,.18,.15);
 const bx=COURSE.start+COURSE.bridge;local(wood,bx,.37,z,1.3,.16,1.35);for(const side of [-1,1]){const ramp=local(wood,bx+side*1.15,.25,z,1.15,.11,1.35);ramp.rotation.z=-side*.27;}
 for(let j=0;j<4;j++){const x=COURSE.start+COURSE.weave-2.25+j*1.5;local(j%2?blue:red,x,.27,z,.09,.52,.09);}
 for(let j=0;j<8;j++)local((i+j)%2?cream:dark,24.1,.13,z-.88+j*.25,.55,.025,.25);
 }
 // Fence, benches, foliage. Shared geometry/material from the office renderer.
 for(const z of [-6.75,6.75]){local(wood,0,.28,z,53,.12,.11);for(let x=-26;x<=26;x+=4)local(wood,x,.31,z,.13,.61,.13);}
 for(const x of [-29,29])for(const z of [-9.5,9.5])tree(x,z);
 for(const x of [-20,-10,0,10,20])tree(x,-9.5);for(const x of [-25,-12,12,25])tree(x,-13.5);tree(-29,13.5);tree(29,13.5);
 function tree(x,z){const trunk=local(wood,x,.59,z,.20,1.18,.20);trunk.receiveShadow=false;for(const [dx,dy,dz,s] of [[0,1.35,0,.82],[-.43,1.24,.12,.52],[.43,1.37,-.13,.53],[0,1.88,0,.56]]){const o=ball(group,grass,x+dx,dy,z+dz,s,s*.93,s);o.castShadow=false;}}
 for(const x of [-18,-6,6,18]){local(wood,x,.35,9.4,2.3,.15,.6);local(wood,x,.71,9.65,2.3,.48,.11);for(const s of [-1,1])local(dark,x+s*.85,.17,9.4,.10,.32,.40);}
 // Two start/finish arches and a decorative portal; the actual access is Admin UI only.
 for(const x of [-25,25]){for(const z of [-6.05,6.05])local(cream,x,1.1,z,.23,2.2,.23);local(x<0?blue:gold,x,2.18,0,.30,.43,12.4);}
 for(const x of [-27.6,-26.0])local(mat(0x8187b6),x,.98,9.3,.22,1.96,.30);local(mat(0x8187b6),-26.8,1.94,9.3,1.8,.24,.30);local(mat(0x8e9cdc,.5),-26.8,.99,9.3,1.4,1.66,.10);
 // Batch static scenery using the shared office geometries/materials. No new textures.
 const buckets=new Map();for(const o of [...group.children]){if(!o.isMesh)continue;const key=o.geometry.uuid+':'+o.material.uuid;const list=buckets.get(key)||[];list.push(o);buckets.set(key,list);}
 for(const list of buckets.values()){if(list.length<2)continue;const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);for(let i=0;i<list.length;i++){list[i].updateMatrix();batch.setMatrixAt(i,list[i].matrix);group.remove(list[i]);}batch.instanceMatrix.needsUpdate=true;batch.castShadow=false;batch.receiveShadow=false;group.add(batch);staticBatches.push(batch);}
 function makeRacer(kind,i){const a=buildPet(kind);a.g.scale.setScalar(1.48);a.g.rotation.y=-Math.PI/2;a.g.traverse(o=>{if(o.isMesh)o.castShadow=false;});group.add(a.g);return {a,kind,duration:[39,38,40,37,41,39.5][i]};}
 const racers=['corgi','shiba','beagle','husky','cat','rabbit'].map(makeRacer);
 if(ownerId){actor=new T.Group();rig=standingAvatar(actor,{id:ownerId});actor.position.set(-24,0,11.5);actor.traverse(o=>{if(o.isMesh)o.castShadow=false;});group.add(actor);}
 function reset(){raceStart=null;done=false;petSelect.disabled=false;updateRaceControls(false);racers.forEach(({a},i)=>{const p=sampleRace(0,1,i);a.g.position.set(p.x,p.y,p.z);a.body.position.y=0;a.head&&(a.head.rotation.x=0);a.tail&&(a.tail.rotation.x=a.tailRest);a.legs.forEach(l=>l.rotation.x=0);});status('พร้อมทดสอบ · ไม่มีผลต่อเหรียญหรือสัตว์จริง');}
 const toolbar=document.createElement('section');toolbar.id='oc140Preview';toolbar.setAttribute('aria-label','พื้นที่ทดสอบสำหรับผู้ดูแล');
 const title=document.createElement('div');title.className='oc140-title';title.textContent='โลกนิทาน · สวนสัตว์เลี้ยง';
 const note=document.createElement('small');note.className='oc140-status';note.setAttribute('role','status');
 const heading=document.createElement('div');heading.className='oc140-heading';
 const controls=document.createElement('div');controls.className='oc140-controls';
 const actions=document.createElement('div');actions.className='oc140-actions';
 function button(parent,label,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls;b.addEventListener('click',()=>{if(!allowed()){close();return;}fn();});parent.append(b);return b;}
 function labeledSelect(text,aria){const label=document.createElement('label');label.className='oc140-field';const caption=document.createElement('span');caption.textContent=text;const select=document.createElement('select');select.setAttribute('aria-label',aria);label.append(caption,select);controls.append(label);return select;}
 function option(select,value,label){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);return o;}
 heading.append(title,note);button(heading,'กลับออฟฟิศ',close,'oc140-exit');
 const viewSelect=labeledSelect('มุมมอง','เลือกมุมกล้อง');for(const [value,label] of [['field','ดูทั้งสนาม'],['walk','เดินเล่นในสวน'],['pet','ดูโมเดลสัตว์'],['overview','ดูสองแมพ (ทดสอบ)']])option(viewSelect,value,label);
 const followOption=option(viewSelect,'race','ติดตามการแข่งขัน');followOption.disabled=true;followOption.hidden=true;viewSelect.value='field';
 function setView(mode){overview=mode==='overview';follow=mode==='race'&&raceStart!==null&&!done;actorView=mode==='walk';inspect=mode==='pet';viewSelect.value=mode;if(actorView)status('คลิกพื้นทางเดินหรือลานสวนเพื่อเดินเล่น');render();}
 viewSelect.addEventListener('change',()=>{if(!allowed()){close();return;}setView(viewSelect.value);});
 const petSelect=labeledSelect('สัตว์ทดสอบ · เลน 1','เลือกสัตว์ทดสอบเลนหนึ่ง');for(const [kind,p] of Object.entries(window.OC133_PETS||{corgi:{name:'คอร์กี้'}}))option(petSelect,kind,p.name);petSelect.value='corgi';
 petSelect.addEventListener('change',()=>{if(!allowed()||raceStart!==null&&!done)return;const kind=petSelect.value;if(!window.OC133_PETS?.[kind])return;group.remove(racers[0].a.g);racers[0]=makeRacer(kind,0);reset();setView('pet');});
 const start=button(actions,'ทดลองแข่ง',()=>{if(raceStart!==null&&!done)return;reset();petSelect.disabled=true;raceStart=performance.now();updateRaceControls(true);status('เตรียมปล่อยตัว');setView('race');},'oc140-start');
 const cheer=button(actions,'เชียร์',()=>{if(raceStart!==null&&!done)status('สู้ ๆ! · การเชียร์ไม่เพิ่มความเร็ว');},'oc140-cheer');
 function updateRaceControls(running){start.disabled=running;start.textContent=running?'กำลังแข่ง…':'ทดลองแข่ง';cheer.hidden=!running;followOption.disabled=!running;followOption.hidden=!running;if(!running&&viewSelect.value==='race')viewSelect.value='field';}
 controls.append(actions);toolbar.append(heading,controls);host.parentElement.append(toolbar);document.body.classList.add('oc140-preview');scene.add(group);reset();
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
 function status(s){if(s!==lastStatus){note.textContent=s;lastStatus=s;}}
 function render(){if(closed)return;if(!allowed()){close();return;}offset();const office=officeRoot();const old=office?.visible;const w=host.clientWidth||800,h=host.clientHeight||600,aspect=w/h;let focusX=group.position.x,focusZ=0,half=Math.max(20,38/aspect);if(overview){focusX=group.position.x/2;half=Math.max(plan().rows*1.82/2+15,(group.position.x+32+plan().cols*.91)/2/aspect*1.28);}else if(follow&&raceStart!==null){const sec=Math.max(0,(performance.now()-raceStart)/1000-3);focusX+=Math.min(23,-24+48*sec/39);half=Math.max(8,13/aspect);}else if(inspect){focusX+=racers[0].a.g.position.x;focusZ=racers[0].a.g.position.z;half=Math.max(1.5,2/aspect);}else if(actorView&&actor){focusX+=actor.position.x;focusZ=actor.position.z;half=Math.max(7,10/aspect);}
 camera.position.set(focusX+38,52,focusZ+60);camera.lookAt(focusX,0,focusZ);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();const size=renderer.getSize(new T.Vector2());if(size.x!==w||size.y!==h)renderer.setSize(w,h,false);
 try{if(office)office.visible=overview;renderer.render(scene,camera);}finally{if(office)office.visible=old;}}
 function tick(t){if(closed)return;if(!allowed()){close();return;}if(document.hidden||t-last<33)return;const dt=Math.min(.1,(t-last)/1000);last=t;let changed=false;if(raceStart!==null&&!done){const sec=(t-raceStart)/1000-3;if(sec<0){status('เริ่มใน '+Math.ceil(-sec)+' วินาที');}else{let complete=true;for(let i=0;i<racers.length;i++){const {a,duration}=racers[i],p=sampleRace(sec,duration,i);a.g.position.set(p.x,p.y,p.z);const rabbit=racers[i].kind==='rabbit',cat=racers[i].kind.startsWith('cat'),phase=sec*(rabbit?8:cat?10:12)+i;a.body.position.y=p.finished?0:Math.abs(Math.sin(phase))*(rabbit?.12:.05);a.legs.forEach((l,j)=>l.rotation.x=p.finished?0:Math.sin(phase+(rabbit?(j%2)*Math.PI:(j===0||j===3?0:Math.PI)))*(rabbit?.60:.45));if(a.head)a.head.rotation.x=p.finished?0:Math.sin(phase)*.055;if(a.tail)a.tail.rotation.x=a.tailRest+(p.finished?0:Math.sin(phase)*.18);if(!p.finished)complete=false;}if(complete){done=true;petSelect.disabled=false;follow=false;updateRaceControls(false);status('จบการทดลอง · ไม่มีการบันทึกผลหรือจ่ายรางวัล');}else if(Math.floor(sec)%2===0)status('กำลังทดลองแข่ง · '+Math.floor(sec)+' วินาที');}changed=true;}
 if(actor&&walkTarget){const d=walkTarget.clone().sub(actor.position),len=d.length();if(len<.06){actor.position.copy(walkTarget);walkTarget=walkRoute.shift()||null;rig.legs.forEach(l=>l.rotation.x=0);rig.arms.forEach(l=>l.rotation.x=0);}else{actor.rotation.y=Math.atan2(-d.x,-d.z);actor.position.addScaledVector(d,Math.min(1,dt*3/len));rig.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*.012+i*Math.PI)*.42);rig.arms.forEach((l,i)=>l.rotation.x=-Math.sin(t*.012+i*Math.PI)*.32);}changed=true;}if(changed)render();}
 function click(e){if(closed||overview||follow||inspect||!actor)return;const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);if(!ray.ray.intersectPlane(plane,hit))return;const x=hit.x-group.position.x,z=hit.z;if(!walkable(x,z)){status('เลือกพื้นลานสวนหรือทางเดินรอบสนาม');return;}const path=findParkPath(actor.position,{x,z});if(!path){status('ไม่มีทางเดินไปจุดนี้');return;}walkRoute=path.map(p=>new T.Vector3(p.x,0,p.z));walkTarget=walkRoute.shift()||null;}
 function close(){if(closed)return;closed=true;scene.remove(group);for(const b of staticBatches)b.dispose();toolbar.remove();document.body.classList.remove('oc140-preview');onExit();}
 return {render,tick,click,close,active:()=>!closed};
}
