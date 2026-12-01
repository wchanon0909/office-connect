/* Pure, local pet movement in OC54 grid coordinates. No network or timers. */
(()=>{'use strict';
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),point=(a,r,q)=>({x:a.x+r*Math.cos(q),y:a.y+r*Math.sin(q)});
 const clear=(f,a,b)=>{if(!f?.free(a.x,a.y)||!f.free(b.x,b.y)||!f.segment(a,b))return false;const n=Math.max(1,Math.ceil(distance(a,b)/.08));for(let i=1;i<=n;i++){const u=i/n;if(f.doorFactor&&f.doorFactor(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u)<.13)return false;}return true;};
 function spawn(f,owner,preferred){if(!f)return null;if(distance(owner,preferred)<1.7&&f.free(preferred.x,preferred.y))return {...preferred};for(const r of [.32,.48,.67,.85])for(let i=0;i<16;i++){const p=point(owner,r,i*Math.PI/8);if(f.free(p.x,p.y)&&(!f.doorFactor||f.doorFactor(p.x,p.y)>.13))return p;}return null;}
 function create(f,owner,preferred,t,rng=Math.random){const p=spawn(f,owner,preferred);return p?{p,angle:0,kind:'idle',until:t+450+rng()*700,target:null,orbitDir:1,orbitSteps:0,voice:false,speed:0}:null;}
 function choose(s,owner,f,t,rng){const r=rng();s.voice=false;s.target=null;if(r<.22){s.kind='idle';s.until=t+800+rng()*2200;return;}if(r<.36){s.kind='voice';s.voice=true;s.until=t+1000+rng()*650;return;}const orbit=r<.64;s.orbitDir=rng()<.5?-1:1;s.orbitSteps=orbit?8:0;const a=Math.atan2(s.p.y-owner.y,s.p.x-owner.x);for(let i=0;i<16;i++){const p=orbit?point(owner,.48+.23*rng(),a+s.orbitDir*(.45+i*.21)):point(owner,.45+1.12*rng(),rng()*Math.PI*2);if(distance(p,s.p)<.12||!clear(f,s.p,p))continue;s.kind=orbit?'orbit':'run';s.target=p;s.until=t+7000;return;}s.kind='idle';s.until=t+700+rng()*800;}
 function step(s,f,owner,t,dt,rng=Math.random){if(!s||!f?.free(s.p.x,s.p.y)||distance(s.p,owner)>1.85)return null;
  if(t>=s.until){s.kind='idle';s.target=null;s.voice=false;choose(s,owner,f,t,rng);}
  if(s.kind==='voice'){const dx=owner.x-s.p.x,dy=owner.y-s.p.y;if(Math.hypot(dx,dy)>.02){const a=Math.atan2(-dx,-dy);s.angle+=Math.atan2(Math.sin(a-s.angle),Math.cos(a-s.angle))*clamp(dt/130,0,1);}}
  const goal=s.target;let speedGoal=0;if(goal){const d=distance(s.p,goal);if(d>.018){speedGoal=Math.min(s.kind==='orbit'?.83:1.12,Math.max(.23,d*3));s.speed+=(speedGoal-s.speed)*clamp(dt/150,0,1);const k=Math.min(d,s.speed*clamp(dt,0,100)/1000),dx=(goal.x-s.p.x)/d,dy=(goal.y-s.p.y)/d;const q={x:s.p.x+dx*k,y:s.p.y+dy*k};if(clear(f,s.p,q)){s.p=q;const a=Math.atan2(-dx,-dy);s.angle+=Math.atan2(Math.sin(a-s.angle),Math.cos(a-s.angle))*clamp(dt/120,0,1);}else{s.target=null;s.kind='idle';s.until=t+500;s.speed=0;}}
    else{let next=null;if(d<=.018&&s.kind==='orbit'&&--s.orbitSteps>0){const a=Math.atan2(s.p.y-owner.y,s.p.x-owner.x),p=point(owner,clamp(distance(owner,s.p),.48,.72),a+s.orbitDir*.68);if(clear(f,s.p,p))next=p;}s.target=next;if(next)s.until=t+7000;else{s.kind='idle';s.until=t+600+rng()*1600;s.speed=0;}}}
  else s.speed=0;return s;}
 window.OC121_ROAM=Object.freeze({create,step,clear,spawn,distance});
})();
