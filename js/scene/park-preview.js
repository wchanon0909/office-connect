import {findParkPath,walkable} from './park-nav.js?v=1.4.2';
import {COURSE,sampleRace,motionPose} from './race-motion.js?v=1.4.2';
import {createRaceClient} from './race-online.js?v=1.4.0-rc1';
import {buildRacePanel} from './race-panel.js?v=1.4.2-fix3';
export {COURSE,sampleRace};

export function makePark({T,scene,renderer,host,box,ball,round,mat,buildPet,standingAvatar,officeRoot,plan,allowed,admin=()=>true,rpc,onDenied=()=>{},onExit}){
  const group=new T.Group();
  group.name='oc140-storybook-world';
  const camera=new T.OrthographicCamera(-10,10,10,-10,.1,350);

  const ground=mat(0x91b578),grass=mat(0x659554),soil=mat(0xb18a63),light=mat(0xd3b28a),cream=mat(0xf4ebd2),wood=mat(0x886448),dark=mat(0x34454c),red=mat(0xd97c68),blue=mat(0x668fae),gold=mat(0xe1b85f),pink=mat(0xdfa8bf),teal=mat(0x6bb8a6);
  const local=(m,x,y,z,w,h,d)=>box(group,m,x,y,z,w,h,d,false);

  const staticBatches=[],owned=[];
  const peers=new Map();
  const animated=[];
  const speechFx=[];
  const finishFx=[];
  const finishShown=new Set();
  const cheerPhrases=['สู้ ๆ!','ไปเลย!','เร็วเข้า!','ลุยเลย!','เอาให้สุด!'];
  let official=null,client=null,panel=null,seenRace=null,settledSeen=null,cheerUntil=0;
  let metricStart=0,metricFrames=0,metricMs=0,metrics={};
  let frameInterval=host.clientWidth>=1000?16:33,slowFrames=0;
  let pendingNpc=false,returnStage=0,zoom=1;
  let closed=false,overview=false,follow=false,raceStart=null,done=false,last=0,lastStatus='';
  let walkTarget=null,walkRoute=[],actorView=false,inspect=false,actor=null,rig=null;
  let ownerId=window.OC50?.meDesk?.();
  let cheerUses=0,cheerBuffUntil=0,cheerBonus=0,lastRaceTick=null;
  let wheelHandler=null;

  const offset=()=>{group.position.set(plan().cols*1.82/2+39,0,0);};
  offset();

  // Ground and track.
  local(mat(0x53654e),0,-.42,0,64,.7,32);
  local(ground,0,-.06,0,63.7,.16,31.7);
  local(grass,0,.035,-11.25,62,.06,8.2);
  local(grass,0,.035,11.25,62,.06,8.2);
  local(cream,0,.075,11.65,54,.035,2.1);
  local(cream,0,.075,-11.65,54,.035,2.1);
  for(const x of [-29.2,29.2]) local(cream,x,.075,0,2.1,.035,25);

  for(let i=0;i<6;i++){
    const z=(i-2.5)*COURSE.spacing;
    local(i%2?light:soil,0,.06,z,51,.08,2.0);
    for(const x of [-24,24]) local(cream,x,.115,z,.12,.025,1.96);
    if(i<5) local(cream,0,.115,z+1.025,51,.025,.035);

    const hx=COURSE.start+COURSE.hurdle;
    for(const side of [-1,1]) local(cream,hx,.28,z+side*.66,.13,.55,.13);
    local(red,hx,.54,z,.12,.12,1.45);

    const tx=COURSE.start+COURSE.tunnel;
    if(T.CylinderGeometry&&T.Mesh&&T.DoubleSide!==undefined){
      const tunnelGeo=owned.tunnelGeo??(owned.tunnelGeo=new T.CylinderGeometry(.81,.81,1.9,20,1,true,0,Math.PI));
      const tunnelMat=owned.tunnelMat??(owned.tunnelMat=blue.clone());
      tunnelMat.side=T.DoubleSide;
      const shell=new T.Mesh(tunnelGeo,tunnelMat);
      shell.position.set(tx,.13,z);
      shell.rotation.z=Math.PI/2;
      shell.scale.x=1.35;
      group.add(shell);
      for(const x of [tx-.95,tx+.95]) for(let j=0;j<=12;j++){
        const a=j*Math.PI/12;
        const band=local(cream,x,.13+Math.sin(a)*.81*1.35,z+Math.cos(a)*.81,.13,.12,.24);
        band.rotation.x=-a;
      }
    }else{
      for(const x of [tx-.85,tx+.85]) for(let j=0;j<=8;j++){
        const a=j*Math.PI/8;
        const p=ball(group,blue,x,.12+Math.sin(a)*.77,z+Math.cos(a)*.77,.12,.13,.13);
        p.castShadow=false;
      }
    }
    for(const side of [-1,1]) local(blue,tx,.16,z+side*.77,1.9,.18,.15);

    const bx=COURSE.start+COURSE.bridge;
    local(wood,bx,.37,z,1.3,.16,1.35);
    for(const side of [-1,1]){
      const ramp=local(wood,bx+side*1.15,.25,z,1.15,.11,1.35);
      ramp.rotation.z=-side*.27;
    }
    for(let j=0;j<4;j++){
      const x=COURSE.start+COURSE.weave-2.25+j*1.5;
      local(j%2?blue:red,x,.27,z,.09,.52,.09);
    }
    for(let j=0;j<8;j++) local((i+j)%2?cream:dark,24.1,.13,z-.88+j*.25,.55,.025,.25);
  }

  for(const z of [-6.75,6.75]){
    local(wood,0,.28,z,53,.12,.11);
    for(let x=-26;x<=26;x+=4) local(wood,x,.31,z,.13,.61,.13);
  }
  for(const x of [-29,29]) for(const z of [-9.5,9.5]) tree(x,z);
  for(const x of [-20,-10,0,10,20]) tree(x,-9.5);
  for(const x of [-25,-12,12,25]) tree(x,-13.5);
  tree(-29,13.5); tree(29,13.5);

  function tree(x,z){
    const trunk=local(wood,x,.59,z,.20,1.18,.20);
    trunk.receiveShadow=false;
    for(const [dx,dy,dz,s] of [[0,1.35,0,.82],[-.43,1.24,.12,.52],[.43,1.37,-.13,.53],[0,1.88,0,.56]]){
      const o=ball(group,grass,x+dx,dy,z+dz,s,s*.93,s);
      o.castShadow=false;
    }
  }

  for(const x of [-18,-6,6,18]){
    local(wood,x,.35,9.4,2.3,.15,.6);
    local(wood,x,.71,9.65,2.3,.48,.11);
    for(const s of [-1,1]) local(dark,x+s*.85,.17,9.4,.10,.32,.40);
  }

  // Start / finish arches.
  for(const x of [-25,25]){
    for(const z of [-6.05,6.05]) local(cream,x,1.1,z,.23,2.2,.23);
    local(x<0?blue:gold,x,2.18,0,.30,.43,12.4);
  }

  // Return portal redesigned as a cabinet / wardrobe.
  const portalBody=mat(0x7f90bf),portalDoor=mat(0xb9d0ff),portalTrim=mat(0xf2da95),portalBase=mat(0x786044);
  local(portalBase,-26.8,.12,9.3,2.1,.24,.9);
  local(portalBody,-26.8,1.08,9.3,2.05,2.0,.52);
  local(portalTrim,-26.8,2.12,9.3,2.18,.16,.64);
  local(portalTrim,-27.78,1.08,9.3,.14,2.0,.58);
  local(portalTrim,-25.82,1.08,9.3,.14,2.0,.58);
  local(portalDoor,-27.28,1.06,9.3,.78,1.72,.12);
  local(portalDoor,-26.32,1.06,9.3,.78,1.72,.12);
  ball(group,portalTrim,-27.0,1.1,9.48,.06,.06,.03);
  ball(group,portalTrim,-26.04,1.1,9.48,.06,.06,.03);
  local(portalTrim,-26.8,.32,9.58,1.75,.10,.05);

  // Perimeter flowers and fences.
  const foliage=[mat(0x4d8150),mat(0x7ba75f),mat(0x547b46)],blooms=[mat(0xdca2a4),mat(0xf0c568),mat(0xb5a2dc),mat(0xf1e2bd)];
  for(const z of [-15.45,15.45]) for(let x=-29;x<=29;x+=3.2){
    local(wood,x,.075,z,2.25,.12,.65);
    local(mat(0x786044),x,.15,z,2.06,.04,.48);
    for(let j=0;j<4;j++){
      const xx=x-.76+j*.5;
      ball(group,foliage[j%3],xx,.23,z,.19,.12,.16);
      ball(group,blooms[(j+Math.round(x+30))%4],xx,.36,z,.09,.10,.09);
    }
  }
  for(const z of [-6.75,6.75]){
    local(wood,0,.48,z,53,.10,.09);
    for(let x=-26;x<=26;x+=4) ball(group,cream,x,.65,z,.12,.10,.12);
  }
  for(const x of [-25,25]){
    for(const z of [-6.05,6.05]){
      local(wood,x,.11,z,.42,.22,.42);
      ball(group,gold,x,2.43,z,.20,.18,.20);
    }
    for(let i=0;i<11;i++){
      const z=-5.5+i*1.1;
      const flag=local([red,blue,gold][i%3],x,1.94,z,.035,.24,.55);
      flag.rotation.x=(i%2?.12:-.12);
    }
  }
  local(wood,-26.8,.12,9.3,1.8,.24,.65);
  local(gold,-26.8,1.99,9.3,1.95,.10,.34);

  function sign(text,x,z){
    if(!T.CanvasTexture||!T.PlaneGeometry||!T.MeshBasicMaterial) return;
    const c=document.createElement('canvas');
    c.width=512; c.height=128;
    const ctx=c.getContext('2d');
    if(!ctx) return;
    ctx.fillStyle='#304c46'; ctx.fillRect(0,0,512,128);
    ctx.strokeStyle='#e5c27b'; ctx.lineWidth=8; ctx.strokeRect(7,7,498,114);
    ctx.fillStyle='#fff2d5'; ctx.font='bold 54px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(text,256,67);
    const tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace;
    const geo=new T.PlaneGeometry(4.8,1.2),m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
    const o=new T.Mesh(geo,m);
    o.position.set(x,2.8,z);
    o.rotation.y=Math.PI/2;
    group.add(o);
    owned.push(tex,geo,m);
  }
  sign('START',-25,0);
  sign('FINISH',25,0);

  // Batch static scenery built so far.
  const buckets=new Map();
  for(const o of [...group.children]){
    if(!o.isMesh) continue;
    const key=o.geometry.uuid+':'+o.material.uuid;
    const list=buckets.get(key)||[];
    list.push(o);
    buckets.set(key,list);
  }
  for(const list of buckets.values()){
    if(list.length<2) continue;
    const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
    for(let i=0;i<list.length;i++){
      list[i].updateMatrix();
      batch.setMatrixAt(i,list[i].matrix);
      group.remove(list[i]);
    }
    batch.instanceMatrix.needsUpdate=true;
    batch.castShadow=false;
    batch.receiveShadow=false;
    group.add(batch);
    staticBatches.push(batch);
  }

  // Decorative animated park / playground props.
  buildDecorations();

  // NPC robot.
  const npc=new T.Group();
  npc.position.set(-22,.10,9.4);
  npc.scale.setScalar(1.28);
  group.add(npc);
  const shell=mat(0xd7e8e5),screen=mat(0x314b5a),glow=mat(0x63dbbd),trim=mat(0xe5bf71);
  ball(npc,shell,0,.70,0,.40,.43,.28);
  ball(npc,shell,0,1.39,0,.43,.33,.32);
  box(npc,screen,0,1.39,.235,.53,.25,.13,false);
  for(const x of [-.13,.13]) ball(npc,glow,x,1.40,.31,.047,.065,.027);
  for(const x of [-.46,.46]){
    ball(npc,trim,x,.69,0,.14,.32,.15);
    ball(npc,screen,x,.40,0,.15,.12,.15);
  }
  for(const x of [-.19,.19]){
    ball(npc,screen,x,.18,0,.16,.22,.20);
    ball(npc,shell,x,.07,.09,.20,.09,.24);
  }
  box(npc,screen,0,1.78,0,.045,.18,.045,false);
  ball(npc,glow,0,1.88,0,.09,.09,.09);
  ball(npc,trim,0,.73,.27,.12,.12,.045);
  npc.traverse(o=>{if(o.isMesh)o.castShadow=false;});

  const contactGeo=T.CircleGeometry?new T.CircleGeometry(1,20):null;
  const contactMat=T.MeshBasicMaterial?new T.MeshBasicMaterial({color:0x384637,transparent:true,opacity:.17,depthWrite:false}):null;
  if(contactGeo) owned.push(contactGeo);
  if(contactMat) owned.push(contactMat);

  function makeContact(x,z,sx=.34,sz=.52){
    if(!contactGeo||!contactMat||!T.Mesh) return null;
    const o=new T.Mesh(contactGeo,contactMat);
    o.rotation.x=-Math.PI/2;
    o.position.set(x,.119,z);
    o.scale.set(sx,sz,1);
    group.add(o);
    return o;
  }

  function makeRacer(kind,i){
    const a=buildPet(kind);
    a.g.scale.setScalar(1.48);
    a.g.rotation.y=-Math.PI/2;
    a.g.traverse(o=>{if(o.isMesh)o.castShadow=false;});
    group.add(a.g);
    return {
      a,kind,
      shadow:makeContact(-24,(i-2.5)*COURSE.spacing,.45,.32),
      duration:[39,38,40,37,41,39.5][i],
      finishRank:null,
      agi:null
    };
  }

  let racers=['corgi','shiba','beagle','husky','cat','rabbit'].map(makeRacer);

  function clearFinishFx(){
    finishShown.clear();
    for(const fx of finishFx){
      group.remove(fx.mesh);
      fx.texture?.dispose?.();
      fx.material?.dispose?.();
      fx.geometry?.dispose?.();
    }
    finishFx.length=0;
    racers.forEach(r=>{r.finishRank=null;});
  }

  function replaceRacers(entries){
    clearFinishFx();
    for(const r of racers){
      group.remove(r.a.g);
      if(r.shadow) group.remove(r.shadow);
      if(r.agi){ group.remove(r.agi.mesh); r.agi.texture?.dispose?.(); r.agi.geometry?.dispose?.(); r.agi.material?.dispose?.(); }
    }
    racers=entries.map((e,i)=>{
      const r=makeRacer(e.species,e.lane??i);
      r.duration=e.duration_ms/1000;
      r.lane=e.lane??i;
      r.entry=e;
      if(r.a.extras?.[e.accessory]) r.a.extras[e.accessory].visible=true;
      r.agi=createAgiFx(r);
      return r;
    });
  }

  const practiceEntries=()=>['corgi','shiba','beagle','husky','cat','rabbit'].map((kind,i)=>({
    species:i===0?petSelect.value:kind,
    lane:i,
    name:window.OC133_PETS?.[i===0?petSelect.value:kind]?.name||kind,
    duration_ms:Math.round([39,38,40,37,41,39.5][i]*1000)
  }));

  if(ownerId){
    actor=new T.Group();
    rig=standingAvatar(actor,{id:ownerId});
    actor.position.set(-24,.10,11.5);
    actor.traverse(o=>{if(o.isMesh)o.castShadow=false;});
    group.add(actor);
  }

  function reset(){
    official=null;
    raceStart=null;
    done=false;
    cheerUses=0;
    cheerBuffUntil=0;
    cheerBonus=0;
    lastRaceTick=null;
    petSelect.disabled=false;
    clearFinishFx();
    clearSpeech();
    updateRaceControls(false);
    racers.forEach(({a,agi},i)=>{
      const p=sampleRace(0,1,racers[i].lane??i);
      a.g.position.set(p.x,.12+p.y,p.z);
      a.body.position.y=0;
      if(a.head) a.head.rotation.x=0;
      if(a.tail) a.tail.rotation.x=a.tailRest;
      a.legs.forEach(l=>l.rotation.x=0);
      if(agi) agi.mesh.visible=false;
    });
    status('คลิกหุ่นยนต์เพื่อจัดการแข่งขัน · เดินเล่นได้รอบสนาม');
  }

  const toolbar=document.createElement('section');
  toolbar.id='oc140Preview';
  toolbar.setAttribute('aria-label','โลกนิทาน สวนสัตว์เลี้ยง');
  const title=document.createElement('div');
  title.className='oc140-title';
  title.textContent='โลกนิทาน · สวนสัตว์เลี้ยง';
  const note=document.createElement('small');
  note.className='oc140-status';
  note.setAttribute('role','status');
  const heading=document.createElement('div');
  heading.className='oc140-heading';
  const controls=document.createElement('div');
  controls.className='oc140-controls';
  const actions=document.createElement('div');
  actions.className='oc140-actions';

  function button(parent,label,fn,cls){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=label;
    if(cls) b.className=cls;
    b.addEventListener('click',()=>{
      if(!allowed()) return close();
      fn();
    });
    parent.append(b);
    return b;
  }
  function labeledSelect(text,aria){
    const label=document.createElement('label');
    label.className='oc140-field';
    const caption=document.createElement('span');
    caption.textContent=text;
    const select=document.createElement('select');
    select.setAttribute('aria-label',aria);
    label.append(caption,select);
    controls.append(label);
    return select;
  }
  function option(select,value,label){
    const o=document.createElement('option');
    o.value=value;
    o.textContent=label;
    select.append(o);
    return o;
  }

  heading.append(title,note);
  const exitButton=button(document.querySelector('.header-actions')||host,'กลับออฟฟิศ',goPortal,'oc142-return');
  exitButton.id='oc142Return';

  const viewSelect=labeledSelect('มุมมอง','เลือกมุมกล้อง');
  for(const [value,label] of [['field','ดูทั้งสนาม'],['walk','เดินเล่นในสวน'],...(admin()?[['pet','ดูโมเดลสัตว์'],['overview','ดูสองแมพ (ทดสอบ)']]:[])]) option(viewSelect,value,label);
  const followOption=option(viewSelect,'race','ติดตามการแข่งขัน');
  followOption.disabled=true;
  followOption.hidden=true;
  viewSelect.value='walk';

  function setView(mode){
    overview=mode==='overview';
    follow=mode==='race'&&raceStart!==null&&!done;
    actorView=mode==='walk';
    inspect=mode==='pet';
    viewSelect.value=mode;
    poseSelect.parentElement.hidden=!inspect;
    if(actorView) status('คลิกพื้นทางเดินหรือลานสวนเพื่อเดินเล่น');
    render();
  }
  viewSelect.addEventListener('change',()=>{ if(!allowed()) return close(); setView(viewSelect.value); });

  const petSelect=labeledSelect('สัตว์ฝึกซ้อม','เลือกสัตว์ฝึกซ้อม');
  for(const [kind,p] of Object.entries(window.OC133_PETS||{corgi:{name:'คอร์กี้'}})) option(petSelect,kind,p.name);
  petSelect.value='corgi';
  petSelect.parentElement.hidden=!admin();
  petSelect.addEventListener('change',()=>{
    if(!allowed()||(raceStart!==null&&!done)) return;
    const kind=petSelect.value;
    if(!window.OC133_PETS?.[kind]) return;
    replaceRacers(practiceEntries());
    reset();
    setView('pet');
  });

  const poseSelect=labeledSelect('ท่าทาง','ท่าทางโมเดล');
  for(const [k,t] of [['idle','ยืน'],['turn','หมุน 360°'],['walk','เดิน'],['run','วิ่ง'],['jump','กระโดด'],['sit','นั่งพัก']]) option(poseSelect,k,t);
  poseSelect.parentElement.hidden=true;
  poseSelect.addEventListener('change',()=>{ if(inspect) render(); });

  const start=button(actions,'ฝึกซ้อม',()=>{
    if((raceStart!==null&&!done) || (client?.state()?.race && !client.state().race.settled)) return;
    replaceRacers(practiceEntries());
    reset();
    petSelect.disabled=true;
    raceStart=performance.now();
    updateRaceControls(true);
    status('เตรียมปล่อยตัว');
    setView('race');
  },'oc140-start');
  start.hidden=!admin();

  const cheer=button(actions,'เชียร์',()=>doCheer(),'oc140-cheer');

  function updateRaceControls(running){
    start.disabled=running;
    poseSelect.disabled=running;
    if(running) poseSelect.parentElement.hidden=true;
    start.textContent=running?'กำลังแข่ง…':'ฝึกซ้อม';
    cheer.hidden=!running;
    cheer.textContent=running?`เชียร์ (${Math.max(0,5-cheerUses)})`:'เชียร์';
    followOption.disabled=!running;
    followOption.hidden=!running;
    if(!running && viewSelect.value==='race') viewSelect.value='field';
  }

  const zoomTools=document.createElement('div');
  zoomTools.className='oc142-zoom';
  zoomTools.setAttribute('aria-label','ซูมสนาม');
  button(zoomTools,'−',()=>changeZoom(1/1.25),'oc142-zoom-out').setAttribute('aria-label','ซูมออก');
  button(zoomTools,'100%',()=>{zoom=1;render();},'oc142-zoom-reset');
  button(zoomTools,'+',()=>changeZoom(1.25),'oc142-zoom-in').setAttribute('aria-label','ซูมเข้า');
  controls.append(zoomTools,actions);

  toolbar.append(heading);
  host.append(toolbar);
  controls.hidden=true;
  document.body.classList.add('oc140-preview');
  window.OC670?.refresh?.();
  const chatDock=document.getElementById('oc670Dock'),chatHome=chatDock?.parentElement,chatNext=chatDock?.nextSibling;
  if(chatDock) host.append(chatDock);
  window.OC141Chat?.reload?.();

  scene.add(group);
  reset();
  actorView=true;
  viewSelect.value='walk';

  wheelHandler=e=>{
    if(closed) return;
    e.preventDefault();
    changeZoom(Math.exp(-e.deltaY*0.0012));
  };
  renderer.domElement.addEventListener('wheel',wheelHandler,{passive:false});

  function changeZoom(mult){
    if(closed||!Number.isFinite(mult)||mult<=0) return;
    zoom=Math.min(4,Math.max(.28,zoom*mult));
    render();
  }

  function raceSeconds(t){
    return official ? (client.now()-Date.parse(official.start_at))/1000 : (t-raceStart)/1000-3;
  }
  function watch(){ if(raceStart!==null&&!done) setView('race'); else setView('field'); }

  function syncPeers(people){
    const live=new Set();
    for(const p of people||[]){
      if(!p.desk || !walkable(Number(p.x),Number(p.z))) continue;
      live.add(p.desk);
      let peer=peers.get(p.desk);
      const target=new T.Vector3(Number(p.x),.10,Number(p.z));
      if(!peer){
        const g=new T.Group(),r=standingAvatar(g,{id:p.desk});
        g.position.copy(target);
        g.traverse(o=>{if(o.isMesh)o.castShadow=false;});
        group.add(g);
        peer={g,r,route:[],target:null};
        peers.set(p.desk,peer);
      }else if(Math.hypot(target.x-(peer.route.at(-1)?.x??peer.target?.x??peer.g.position.x),target.z-(peer.route.at(-1)?.z??peer.target?.z??peer.g.position.z))>.15){
        const path=findParkPath(peer.g.position,target);
        if(path){
          peer.route=path.map(x=>new T.Vector3(x.x,.10,x.z));
          peer.target=peer.route.shift()||null;
        }else{
          peer.g.position.copy(target);
          peer.route=[];
          peer.target=null;
        }
      }
    }
    for(const [key,p] of peers) if(!live.has(key)){
      group.remove(p.g);
      peers.delete(key);
    }
  }

  if(rpc){
    client=createRaceClient({
      rpc,
      position:()=>actor?{x:actor.position.x,z:actor.position.z}:null,
      onState:data=>{
        syncPeers(data.people);
        if(!data.race || data.race.settled || done) render();
        panel?.state(data);
        const next=data.race;
        if(next && !next.settled && next.entries?.length>=2 && next.id!==seenRace){
          seenRace=next.id;
          replaceRacers(next.entries||[]);
          reset();
          official=next;
          raceStart=performance.now();
          petSelect.disabled=true;
          updateRaceControls(true);
          if(next.entries.some(x=>x.mine) && !returnStage){
            panel?.closeDialog();
            pendingNpc=false;
            setView('race');
          }else if(inspect||follow) setView('field');
        }
        if(next?.settled && next.id!==settledSeen){
          settledSeen=next.id;
          if(next.entries?.some(x=>x.mine&&x.paid>0)) window.OC64?.invalidate?.();
          if(official?.id===next.id) official=next;
        }
      },
      onError:e=>{
        const message=String(e?.message||e);
        panel?.msg(message);
        if(e?.code==='42501' && !admin()){
          onDenied();
          close();
        }else if(e?.code==='PGRST202'||e?.http===404){
          client.stop();
          status('ยังไม่ติดตั้ง SQL สนามแข่งขัน');
        }else if(!official) status('เชื่อมต่อสนามไม่สำเร็จ · '+message.slice(0,90));
      }
    });
    panel=buildRacePanel({
      toolbar,actions,client,admin,
      onWatch:watch,
      onPractice:()=>start.click(),
      onCheer:()=>cheer.click(),
      onInspect:(kind,pose)=>{
        if(raceStart!==null&&!done) return;
        petSelect.value=kind;
        replaceRacers(practiceEntries());
        reset();
        poseSelect.value=pose;
        setView('pet');
      },
      onMessage:status,
      metrics:()=>metrics
    });
    void client.request('state');
  }

  const parkSky=T.Color?new T.Color(0xa8c8c4):null;
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();

  function status(s){
    if(s!==lastStatus){ note.textContent=s; lastStatus=s; }
  }

  function render(){
    if(closed) return;
    if(!allowed()) return close();
    offset();
    const office=officeRoot();
    const old=office?.visible;
    const w=host.clientWidth||800,h=host.clientHeight||600,aspect=w/h;
    let focusX=group.position.x,focusZ=0,half=Math.max(12,35/aspect);
    if(overview){
      focusX=group.position.x/2;
      half=Math.max(plan().rows*1.82/2+15,(group.position.x+32+plan().cols*.91)/2/aspect*1.28);
    }else if(follow&&raceStart!==null){
      const leader=racers.find(r=>r.entry?.mine)||racers.reduce((a,b)=>a.a.g.position.x>b.a.g.position.x?a:b,racers[0]);
      if(leader){ focusX+=leader.a.g.position.x; focusZ=leader.a.g.position.z*.35; }
      half=Math.max(8.2,12/aspect);
    }else if(inspect){
      focusX+=racers[0].a.g.position.x;
      focusZ=racers[0].a.g.position.z;
      half=Math.max(1.7,2.2/aspect);
    }else if(actorView&&actor){
      focusX+=actor.position.x;
      focusZ=actor.position.z;
      half=Math.max(6,9/aspect);
    }
    half/=zoom;
    camera.position.set(focusX-18,35,focusZ+52);
    camera.lookAt(focusX,0,focusZ);
    camera.left=-half*aspect;
    camera.right=half*aspect;
    camera.top=half;
    camera.bottom=-half;
    camera.updateProjectionMatrix();
    const size=renderer.getSize(new T.Vector2());
    if(size.x!==w||size.y!==h) renderer.setSize(w,h,false);
    const bg=scene.background;
    try{
      if(office) office.visible=overview;
      if(!overview&&T.Color) scene.background=parkSky;
      const began=performance.now();
      renderer.render(scene,camera);
      const elapsed=performance.now()-began;
      if(elapsed>13){ if(++slowFrames>=6) frameInterval=33; }
      else slowFrames=Math.max(0,slowFrames-1);
      if(admin()){
        metricFrames++;
        metricMs+=elapsed;
        const now=performance.now();
        if(!metricStart) metricStart=now;
        if(now-metricStart>=1000){
          metrics={
            cadence:Math.round(metricFrames*1000/(now-metricStart)),
            submitMs:(metricMs/metricFrames).toFixed(1),
            calls:renderer.info?.render?.calls??'–',
            triangles:renderer.info?.render?.triangles??'–',
            geometries:renderer.info?.memory?.geometries??'–'
          };
          metricStart=now; metricFrames=0; metricMs=0;
          panel?.metrics?.();
        }
      }
    }finally{
      scene.background=bg;
      if(office) office.visible=old;
    }
  }

  function tick(t){
    if(closed) return;
    if(!allowed()) return close();
    if(document.hidden||t-last<frameInterval) return;
    const dt=Math.min(.1,(t-last)/1000);
    last=t;
    let changed=false;

    // Animated scenery.
    for(const item of animated){
      if(item.type==='wheel'){
        item.group.rotation.z=(item.group.rotation.z||0)+dt*.55;
        changed=true;
      }else if(item.type==='swing'){
        item.hanger.rotation.z=Math.sin(t*.0022+item.phase)*.42;
        changed=true;
      }else if(item.type==='bush'){
        item.mesh.position.y=item.baseY+Math.sin(t*.0016+item.phase)*.04;
        changed=true;
      }
    }

    updateSpeechFx(t);
    updateAgiFx(t);

    if(raceStart!==null&&!done){
      const sec=raceSeconds(t);
      if(lastRaceTick===null) lastRaceTick=sec;
      const deltaRace=Math.max(0,sec-lastRaceTick);
      lastRaceTick=sec;
      if(sec>=0 && performance.now()<cheerBuffUntil) cheerBonus+=deltaRace*.10;
      const entries=racers.map((r,i)=>r.entry||{lane:r.lane??i,name:window.OC133_PETS?.[r.kind]?.name||r.kind,species:r.kind,duration_ms:r.duration*1000});
      panel?.updateHud(entries,sec,true);

      if(sec<0){
        status('เริ่มใน '+Math.ceil(-sec)+' วินาที');
      }else{
        let complete=true;
        const maxDuration=Math.max(...racers.map(r=>r.duration));
        const rankMap=computeRankMap();
        for(let i=0;i<racers.length;i++){
          const racer=racers[i];
          const {a,duration,kind,lane}=racer;
          const isMine=!!racer.entry?.mine || (!official && i===0);
          const driveSec=sec + (isMine?cheerBonus:0);
          const p=sampleRace(driveSec,duration,lane??i,kind,racer.entry);
          a.g.position.set(p.x,.12+p.y,p.z);
          const shadow=racer.shadow;
          if(shadow){
            shadow.position.set(p.x,.119+(p.pose==='bridge'?p.y:0),p.z);
            shadow.scale.set(.45*(1+p.y*.15),.32*(1+p.y*.15),1);
          }
          const ahead=sampleRace(driveSec+.06,duration,lane??i,kind,racer.entry);
          const dx=ahead.x-p.x,dz=ahead.z-p.z;
          if(Math.hypot(dx,dz)>.0001) a.g.rotation.y=Math.atan2(-dx,-dz);
          motionPose(a,kind,p,driveSec,i);
          if(p.finished){
            const after=Math.max(0,driveSec-duration);
            a.g.position.x+=Math.min(1.0,after*.7);
            if(shadow) shadow.position.x=a.g.position.x;
            const winner=racers.every(other=>other.duration>=duration);
            if(winner&&after<1.5) a.body.position.y=.10*Math.abs(Math.sin(after*9));
            if(!finishShown.has(i)){
              finishShown.add(i);
              racer.finishRank=rankMap.get(i)||i+1;
              showFinishRank(racer.finishRank,racer.lane??i);
            }
          }
          if(!p.finished||sec<maxDuration+1.5) complete=false;
        }
        if(complete){
          done=true;
          petSelect.disabled=false;
          follow=false;
          updateRaceControls(false);
          panel?.updateHud(entries,sec,false);
          const winner=[...racers].sort((a,b)=>a.duration-b.duration||(a.lane??0)-(b.lane??0))[0];
          status(official?'จบการแข่งขัน · '+(winner?.entry?.name||'')+' ชนะ · ดูผลล่าสุด':'จบการฝึกซ้อม · ไม่มีผลต่อสัตว์จริง');
          if(official&&!official.settled) void client.request('state');
        }else{
          const buffing=performance.now()<cheerBuffUntil && cheerUses<=5;
          status(buffing?`เชียร์แล้ว! บูสต์ 10% ${Math.max(0,((cheerBuffUntil-performance.now())/1000)).toFixed(1)} วิ · ใช้ไป ${cheerUses}/5`:(official?'แข่งขันจริง':'ฝึกซ้อม')+' · '+Math.floor(sec)+' วินาที');
        }
      }
      changed=true;
    }

    for(const peer of peers.values()){
      if(!peer.target) continue;
      const d=peer.target.clone().sub(peer.g.position),len=d.length();
      if(len<.06){
        peer.g.position.copy(peer.target);
        peer.target=peer.route.shift()||null;
        peer.r.legs.forEach(l=>l.rotation.x=0);
        peer.r.arms.forEach(l=>l.rotation.x=0);
      }else{
        peer.g.rotation.y=Math.atan2(-d.x,-d.z);
        peer.g.position.addScaledVector(d,Math.min(1,dt*3/len));
        peer.r.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*.012+i*Math.PI)*.42);
        peer.r.arms.forEach((l,i)=>l.rotation.x=-Math.sin(t*.012+i*Math.PI)*.32);
      }
      changed=true;
    }

    if(inspect&&racers[0]&&!(!done&&raceStart!==null)){
      const r=racers[0],a=r.a,mode=poseSelect.value,sec=t/1000;
      const p={pose:mode==='jump'?'jump':'run',pitch:0,finished:mode==='idle'||mode==='sit'||mode==='turn'};
      a.g.rotation.y=mode==='turn'?sec*.7:-Math.PI/2;
      a.g.position.y=.12+(mode==='jump'?.43*Math.abs(Math.sin(sec*3)):0);
      motionPose(a,r.kind,p,mode==='walk'?sec*.45:sec,0);
      if(mode==='sit'){
        a.body.position.y=-.05;
        a.legs[1].rotation.x=.6;
        a.legs[3].rotation.x=.6;
      }
      changed=true;
    }

    if(actor&&walkTarget){
      const d=walkTarget.clone().sub(actor.position),len=d.length();
      if(len<.06){
        actor.position.copy(walkTarget);
        walkTarget=walkRoute.shift()||null;
        if(!walkTarget&&returnStage){
          if(returnStage===1){
            returnStage=2;
            walkTarget=new T.Vector3(-26.8,.10,9.3);
            status('กำลังผ่านตู้วาร์ป…');
          }else{
            close();
            return;
          }
        }else if(!walkTarget&&pendingNpc) arriveNpc();
        rig.legs.forEach(l=>l.rotation.x=0);
        rig.arms.forEach(l=>l.rotation.x=0);
      }else{
        actor.rotation.y=Math.atan2(-d.x,-d.z);
        actor.position.addScaledVector(d,Math.min(1,dt*3/len));
        rig.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*.012+i*Math.PI)*.42);
        rig.arms.forEach((l,i)=>l.rotation.x=-Math.sin(t*.012+i*Math.PI)*.32);
      }
      changed=true;
    }

    if(changed) render();
  }

  function computeRankMap(){
    return new Map([...racers].map((r,i)=>({i,d:r.duration,lane:r.lane??i})).sort((a,b)=>a.d-b.d||a.lane-b.lane).map((x,i)=>[x.i,i+1]));
  }

  function getOwnedRacer(){
    return racers.find(r=>r.entry?.mine) || racers[0] || null;
  }

  function doCheer(){
    if(!(raceStart!==null&&!done)) return;
    const phrase=cheerPhrases[Math.floor(Math.random()*cheerPhrases.length)];
    const mine=getOwnedRacer();
    if(actor) spawnSpeech(actor,phrase,1800,1.95,false);
    if(cheerUses<5){
      cheerUses++;
      cheerUntil=performance.now()+1600;
      cheerBuffUntil=Math.max(cheerBuffUntil,performance.now())+3000;
      if(mine){
        triggerAgiFx(mine);
        spawnSpeech(mine.a.g,'Agi Up!',1500,1.7,true);
      }
      status(`${phrase} · บูสต์ความเร็ว 10% นาน 3 วินาที (${cheerUses}/5)`);
    }else{
      status(`${phrase} · ครบโควตาเชียร์แล้ว แสดงข้อความอย่างเดียว`);
    }
    updateRaceControls(true);
  }

  function arriveNpc(){
    pendingNpc=false;
    actor.rotation.y=Math.atan2(actor.position.x+22,actor.position.z-9.4);
    panel?.open();
  }

  function goNpc(){
    if(closed||returnStage||!actor||!panel||!allowed()||overview) return;
    if(inspect) setView('walk');
    const goal={x:-22,z:11.1};
    const path=findParkPath(actor.position,goal);
    if(!path){ status('ไม่มีทางเดินไปหาหุ่นยนต์'); return; }
    if(!actorView) setView('walk');
    pendingNpc=true;
    walkRoute=path.map(p=>new T.Vector3(p.x,.10,p.z));
    walkTarget=walkRoute.shift()||null;
    if(Math.hypot(actor.position.x-goal.x,actor.position.z-goal.z)<.06){
      walkTarget=null; walkRoute=[]; arriveNpc();
    }else status('กำลังเดินไปพบหุ่นยนต์จัดการแข่งขัน');
  }

  function click(e){
    if(closed||returnStage||overview||!actor) return;
    if(inspect){ setView('walk'); return; }
    const r=renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);
    const npcHit=ray.intersectObject(npc,true).length>0;
    if(npcHit){ goNpc(); return; }
    if(!ray.ray.intersectPlane(plane,hit)) return;
    const x=hit.x-group.position.x,z=hit.z;
    pendingNpc=false;
    if(!npcHit&&Math.abs(x+26.8)<1.1&&Math.abs(z-9.3)<.9){ goPortal(); return; }
    const goal={x,z};
    if(!walkable(goal.x,goal.z)){ status('เลือกพื้นลานสวนหรือทางเดินรอบสนาม'); return; }
    const path=findParkPath(actor.position,goal);
    if(!path){ status('ไม่มีทางเดินไปจุดนี้'); return; }
    if(!actorView) setView('walk');
    walkRoute=path.map(p=>new T.Vector3(p.x,.10,p.z));
    walkTarget=walkRoute.shift()||null;
  }

  function goPortal(){
    if(closed||returnStage||!actor) return;
    const goal={x:-26.8,z:10.45};
    const path=findParkPath(actor.position,goal);
    if(!path){ status('ไม่พบทางเดินไปตู้วาร์ป'); return; }
    pendingNpc=false;
    panel?.closeDialog();
    setView('walk');
    returnStage=1;
    exitButton.disabled=true;
    exitButton.textContent='กำลังกลับ…';
    walkRoute=path.map(p=>new T.Vector3(p.x,.10,p.z));
    walkTarget=walkRoute.shift()||new T.Vector3(goal.x,.10,goal.z);
    status('กำลังเดินไปตู้วาร์ปกลับออฟฟิศ');
  }

  function close(){
    if(closed) return;
    closed=true;
    const connected=!!client?.state();
    client?.stop();
    if(connected||rpc&&client?.busy()) void rpc('depart',{}).catch(()=>{});
    panel?.dispose();
    scene.remove(group);
    for(const b of staticBatches) b.dispose();
    for(const o of owned) o.dispose?.();
    owned.tunnelGeo?.dispose();
    owned.tunnelMat?.dispose();
    renderer.domElement.removeEventListener('wheel',wheelHandler);
    toolbar.remove();
    exitButton.remove();
    if(chatDock&&chatHome) chatHome.insertBefore(chatDock,chatNext?.parentNode===chatHome?chatNext:null);
    document.body.classList.remove('oc140-preview');
    window.OC670?.refresh?.();
    onExit();
  }

  function buildDecorations(){
    const play=new T.Group();
    group.add(play);

    // Ferris wheel.
    const baseX=26.8,baseZ=-12.3;
    const ferris=new T.Group();
    ferris.position.set(baseX,.15,baseZ);
    play.add(ferris);
    box(ferris,wood,-1.2,1.1,0,.18,2.2,.18,false);
    box(ferris,wood,1.2,1.1,0,.18,2.2,.18,false);
    box(ferris,wood,0,2.2,0,2.9,.14,.24,false);
    const wheel=new T.Group();
    wheel.position.set(0,1.55,0);
    ferris.add(wheel);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const x=Math.cos(a)*1.35,z=Math.sin(a)*1.35;
      ball(wheel,[pink,blue,gold,teal][i%4],x,0,z,.19,.19,.19);
      const spoke=box(wheel,cream,x/2,0,z/2,Math.abs(x)||.08,.07,Math.abs(z)||.08,false);
      spoke.rotation.y=a;
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      ball(wheel,cream,Math.cos(a)*1.42,0,Math.sin(a)*1.42,.09,.09,.09);
    }
    ball(wheel,cream,0,0,0,.16,.16,.16);
    animated.push({type:'wheel',group:wheel});

    // Slide.
    const slide=new T.Group();
    slide.position.set(17.8,.10,-12.1);
    play.add(slide);
    box(slide,red,0.8,.72,0,2.6,.12,.6,false).rotation.z=-.42;
    box(slide,blue,-0.65,.38,0,.18,.76,.18,false);
    box(slide,blue,-1.05,.76,0,.18,.76,.18,false);
    for(let y=.18;y<1.05;y+=.18) box(slide,cream,-.85,y,0,.68,.05,.32,false);
    box(slide,cream,1.42,.18,0,.5,.18,.72,false);

    // Swing set.
    const swing=new T.Group();
    swing.position.set(9.5,.10,-12.2);
    play.add(swing);
    box(swing,wood,-1.15,1.05,0,.15,2.1,.15,false).rotation.z=.22;
    box(swing,wood,-.25,1.05,0,.15,2.1,.15,false).rotation.z=-.22;
    box(swing,wood,.25,1.05,0,.15,2.1,.15,false).rotation.z=.22;
    box(swing,wood,1.15,1.05,0,.15,2.1,.15,false).rotation.z=-.22;
    box(swing,wood,0,2.02,0,2.7,.12,.18,false);
    const hanger=new T.Group();
    hanger.position.set(0,1.84,0);
    swing.add(hanger);
    box(hanger,cream,-.36,-.58,0,.04,1.08,.04,false);
    box(hanger,cream,.36,-.58,0,.04,1.08,.04,false);
    box(hanger,pink,0,-1.10,0,.95,.10,.34,false);
    animated.push({type:'swing',hanger,phase:0});

    // Animated bushes / shrubs.
    for(const [x,z,phase] of [[-14.5,-12.8,0],[2.8,-12.9,1.4],[22.5,12.9,2.8],[-7.2,12.8,4.1]]){
      const shrub=ball(group,mat(0x71a457),x,.48,z,.7,.5,.56);
      const flower=ball(group,mat(0xeecf89),x+.12,.74,z+.1,.15,.10,.12);
      animated.push({type:'bush',mesh:shrub,baseY:.48,phase});
      animated.push({type:'bush',mesh:flower,baseY:.74,phase:phase+.6});
    }
  }

  function makeCanvasPlane(text,{width=256,height=96,bg='#24483fee',fg='#fff4d2',stroke='#f3d386',font='bold 38px sans-serif',ground=false,planeW=2.6,planeH=1.0}={}){
    if(!T.CanvasTexture||!T.PlaneGeometry||!T.MeshBasicMaterial||!T.Mesh) return null;
    const canvas=document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    const ctx=canvas.getContext('2d');
    if(!ctx) return null;
    ctx.clearRect(0,0,width,height);
    if(bg){
      ctx.fillStyle=bg;
      const r=16;
      ctx.beginPath();
      ctx.moveTo(r,0); ctx.lineTo(width-r,0); ctx.quadraticCurveTo(width,0,width,r); ctx.lineTo(width,height-r); ctx.quadraticCurveTo(width,height,width-r,height); ctx.lineTo(r,height); ctx.quadraticCurveTo(0,height,0,height-r); ctx.lineTo(0,r); ctx.quadraticCurveTo(0,0,r,0); ctx.closePath();
      ctx.fill();
    }
    if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=6; ctx.strokeRect(6,6,width-12,height-12); }
    ctx.fillStyle=fg;
    ctx.font=font;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(text,width/2,height/2);
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const geometry=new T.PlaneGeometry(planeW,planeH);
    const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide});
    const mesh=new T.Mesh(geometry,material);
    if(ground) mesh.rotation.x=-Math.PI/2;
    return {mesh,texture,geometry,material};
  }

  function showFinishRank(rank,lane){
    const plane=makeCanvasPlane(String(rank),{width:160,height:160,bg:'#1d2736dd',fg:'#fff7db',stroke:'#f0c96a',font:'bold 84px sans-serif',ground:true,planeW:1.15,planeH:1.15});
    if(!plane) return;
    plane.mesh.position.set(26.6,.14,(lane-2.5)*COURSE.spacing);
    group.add(plane.mesh);
    finishFx.push(plane);
  }

  function spawnSpeech(target,text,duration=1500,height=1.75,green=false){
    const bubble=makeCanvasPlane(text,{width:320,height:92,bg:green?'#2c644ce8':'#24483fee',fg:'#fff7de',stroke:green?'#9ed9ad':'#efce8b',font:'bold 30px sans-serif',planeW:2.5,planeH:.72});
    if(!bubble) return;
    group.add(bubble.mesh);
    speechFx.push({mesh:bubble.mesh,texture:bubble.texture,geometry:bubble.geometry,material:bubble.material,target,height,until:performance.now()+duration});
  }

  function clearSpeech(){
    while(speechFx.length){
      const fx=speechFx.pop();
      group.remove(fx.mesh);
      fx.texture?.dispose?.(); fx.geometry?.dispose?.(); fx.material?.dispose?.();
    }
  }

  function updateSpeechFx(){
    const now=performance.now();
    for(let i=speechFx.length-1;i>=0;i--){
      const fx=speechFx[i];
      if(now>=fx.until || !fx.target){
        group.remove(fx.mesh);
        fx.texture?.dispose?.(); fx.geometry?.dispose?.(); fx.material?.dispose?.();
        speechFx.splice(i,1);
        continue;
      }
      fx.mesh.position.set(fx.target.position.x,fx.target.position.y+fx.height,fx.target.position.z);
      fx.mesh.rotation.y=-.26;
    }
  }

  function createAgiFx(racer){
    const agi=makeCanvasPlane('Agi Up',{width:256,height:76,bg:'#2b5a44e8',fg:'#eafff0',stroke:'#9ce2b8',font:'bold 30px sans-serif',planeW:1.9,planeH:.58});
    if(!agi) return null;
    agi.mesh.visible=false;
    group.add(agi.mesh);
    racer.agiUntil=0;
    return agi;
  }

  function triggerAgiFx(racer){
    racer.agiUntil=Math.max(performance.now()+1500,racer.agiUntil||0);
    if(racer.agi) racer.agi.mesh.visible=true;
  }

  function updateAgiFx(t){
    const now=performance.now();
    for(const racer of racers){
      if(!racer.agi) continue;
      if(now<=(racer.agiUntil||0)){
        racer.agi.mesh.visible=true;
        racer.agi.mesh.position.set(racer.a.g.position.x,racer.a.g.position.y+1.65+.08*Math.sin(t*.01),racer.a.g.position.z);
        racer.agi.mesh.rotation.y=-.26;
      }else racer.agi.mesh.visible=false;
    }
  }

  return {render,tick,click,close,returnToOffice:goPortal,zoom:changeZoom,active:()=>!closed};
}
