// Pure deterministic path. Time is supplied by the server for official races.
export const COURSE=Object.freeze({length:48,lanes:6,spacing:2.05,start:-24,finish:24,hurdle:9,tunnel:18,bridge:29,weave:38});
// Piecewise monotone distance curve: acceleration, deliberate obstacle pacing and sprint.
const knots=[[0,0],[.07,2],[.16,7.5],[.23,10.5],[.35,16.5],[.43,19.5],[.53,26.8],[.65,31.2],[.74,34.8],[.86,41],[1,48]];
const breedShifts={corgi:[0,.01,.008,.016,.013,.013,.006,.006,.002,0,0],shiba:[0,-.008,-.01,-.013,-.008,-.004,0,.004,.006,.003,0],beagle:[0,.002,.004,.009,.002,-.008,-.006,-.003,0,.004,0],husky:[0,-.004,-.013,-.006,-.014,-.009,-.014,-.009,-.006,.006,0],poodle:[0,.007,.009,-.009,-.003,-.005,.002,-.005,-.007,-.012,0],cat:[0,-.008,-.009,-.018,-.014,-.018,-.010,-.012,-.006,-.010,0],rabbit:[0,-.016,-.014,-.019,-.010,-.009,.002,.004,.010,.006,0]};
function smoothCourse(points){const m=points.slice(1).map(([t,d],i)=>(d-points[i][1])/(t-points[i][0]));const slopes=[m[0]*.55,...m.slice(1).map((v,i)=>2*v*m[i]/(v+m[i])),m.at(-1)];return {points,slopes};}
const defaultCourse=smoothCourse(knots);
const courses=Object.fromEntries(Object.entries(breedShifts).map(([kind,shift])=>[kind,smoothCourse(knots.map(([t,d],i)=>[t+shift[i],d]))]));
export function sampleRace(seconds,duration,lane,kind,event){const {points:path,slopes}=courses[kind?.startsWith('cat')?'cat':kind]||defaultCourse;
 const pause=Math.max(0,Number(event?.pause_ms)||0)/1000, at=Math.max(0,Number(event?.pause_at_ms)||0)/1000; const span=pause>0&&Number(event?.pause_ms)%2===0?1.5:0; const eventActive=pause>0&&seconds>=at&&seconds<at+pause+span; const holding=eventActive&&span===0; const slowing=eventActive&&span>0; const moving=eventActive?at+(seconds-at)*span/(span+pause):seconds-Math.min(pause,Math.max(0,seconds-at-span)); const t=Math.max(0,Math.min(1,moving/Math.max(.01,duration-pause)));let k=1;while(k<path.length-1&&t>path[k][0])k++;const [a,x]=path[k-1],[b,y]=path[k];const u=(t-a)/(b-a),u2=u*u,u3=u2*u;const d=Math.max(x,Math.min(y,(2*u3-3*u2+1)*x+(u3-2*u2+u)*(b-a)*slopes[k-1]+(-2*u3+3*u2)*y+(u3-u2)*(b-a)*slopes[k])),z0=(lane-2.5)*COURSE.spacing;
 const h=d-COURSE.hurdle,bridge=Math.abs(d-COURSE.bridge);const jump=Math.abs(h)<1.65?.87*Math.cos(h/1.65*Math.PI/2)**2:0;
 const slope=bridge<=.65?.33:bridge<1.72?.33*(1-(bridge-.65)/1.07):0;
 const w=d-COURSE.weave,sw=Math.abs(w)<3.7?Math.min(1,(3.7-Math.abs(w))/.65):0;
 const lateral=.43*Math.sin((d-35)*Math.PI/1.5)*sw;
 return {x:COURSE.start+d,z:z0+lateral,y:jump+slope,finished:seconds>=duration,holding,slowing,moving,d,pose:Math.abs(h)<1.65?'jump':Math.abs(d-18)<1.1?'tunnel':bridge<1.72?'bridge':Math.abs(w)<3.7?'weave':'run',pitch:Math.abs(h)<1.65?-.26*Math.sin(h/1.65*Math.PI):bridge>.65&&bridge<1.72?(d<29?.26:-.26):0};
}
export function motionPose(a,kind,p,sec,i){const rabbit=kind==='rabbit',cat=kind.startsWith('cat'),phase=(p.moving??sec)*(rabbit?8:cat?11:kind==='corgi'?14:10)+i,stop=p.finished||p.holding;const jump=p.pose==='jump',crawl=p.pose==='tunnel';
 a.body.position.y=stop?0:jump?.015:crawl?-.04:Math.abs(Math.sin(phase))*(rabbit?.11:cat?.045:.06);
 a.body.rotation.x=stop?0:p.pitch||0;
 a.body.scale.set(1,crawl?.84:1,stop?1:1+(cat?.055:.025)*Math.sin(phase));
 a.legs.forEach((l,j)=>{l.rotation.x=stop?0:jump?(j%2===0?-.45:.55):Math.sin(phase+(rabbit?(j%2)*Math.PI:(j===0||j===3?0:Math.PI)))*(crawl?.28:rabbit?.63:.52);});
 if(a.head)a.head.rotation.x=stop?Math.sin(sec*3+i)*.04:crawl?.12:Math.sin(phase)*.055;
 if(a.tail)a.tail.rotation.x=a.tailRest+(stop?.10*Math.sin(sec*5):Math.sin(phase)*.18);
}
export function speedFactor({energy,fullness,happiness,bond,fatigue}){return Math.min(1.1,Math.max(.65,1-.18*(100-energy)/100-.10*(100-fullness)/100-.15*fatigue/100+.10*bond/100-.04*(100-happiness)/100));}

// The authoritative boost schedule contains integer elapsed milliseconds.
export function boostedTime(ms,entry){const events=entry?.boosts||[];return ms+events.reduce((sum,start)=>sum+.1*Math.max(0,Math.min(3000,ms-start)),0);}
export function boostActive(ms,entry){return (entry?.boosts||[]).some(start=>ms>=start&&ms<start+3000)&&ms<entry.duration_ms;}
export function officialSample(sec,entry){const end=Number(entry.duration_ms),base=Number(entry.base_duration_ms??end),ms=sec*1000;const finished=sec>=end/1000;const virtual=finished?base:Math.min(base,boostedTime(ms,entry));return {...sampleRace(virtual/1000,base/1000,entry.lane,entry.species,entry),finished,agi:!finished&&boostActive(ms,entry)};}
export function addPracticeBoost(entry,ms){const events=entry.boosts||[],start=Math.ceil(ms)+2000;if(ms<0||events.length>=5||start>=entry.duration_ms||(events.length&&start<events.at(-1)+3000))return false;const saved=Math.min(300,Math.floor((entry.duration_ms-start)/11));if(saved<=0)return false;entry.base_duration_ms??=entry.duration_ms;entry.boosts=[...events,start];entry.duration_ms-=saved;return true;}
export const CHEERS=Object.freeze([name=>`${name} สู้ ๆ!`,name=>`วิ่งเร็ว ๆ เข้าลูก ${name}!`,name=>`${name} ไปเลยลูก!`,name=>`อีกนิดเดียว ${name}!`,name=>`${name} ทำได้แน่!`,name=>`ลุยเลย ${name}!`]);
