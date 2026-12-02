// Original procedural, rounded pet models; one cached prototype per catalog key.
export const PET_SHAPES=Object.freeze({
 corgi:[.19,.145,.30,.22,.33,.19,.185,.17,.15,'upright','stub'],
 shiba:[.16,.16,.24,.27,.39,.16,.175,.165,.15,'point','curl'],
 beagle:[.175,.16,.26,.25,.37,.17,.175,.16,.16,'flop','up'],
 husky:[.18,.175,.27,.30,.43,.18,.19,.18,.16,'point','plume'],
 poodle:[.15,.16,.22,.27,.40,.15,.18,.17,.15,'fluff','pom'],
 cat:[.119,.132,.255,.235,.345,.155,.167,.139,.134,'cat','cat'],
 cat_black:[.119,.132,.255,.235,.345,.155,.167,.139,.134,'cat','cat'],
 cat_white:[.119,.132,.255,.235,.345,.155,.167,.139,.134,'cat','cat'],
 cat_gray:[.119,.132,.255,.235,.345,.155,.167,.139,.134,'cat','cat'],
 cat_calico:[.119,.132,.255,.235,.345,.155,.167,.139,.134,'cat','cat'],
 rabbit:[.18,.17,.20,.19,.33,.14,.15,.155,.14,'rabbit','stub']
});
export function createPetModelFactory(T,mat,catalog){
 const cache=new Map(),sphere=new T.SphereGeometry(1,20,14),small=new T.SphereGeometry(1,12,8),cone=new T.ConeGeometry(.09,.20,16),earGeo=new T.SphereGeometry(1,16,12);
 const pos=earGeo.attributes.position;for(let i=0;i<pos.count;i++){const y=pos.getY(i);pos.setX(i,pos.getX(i)*(1-.35*y));pos.setZ(i,pos.getZ(i)*(1-.20*y));}earGeo.computeVertexNormals();
 const curves=new Map();function tube(name,points,r){if(!curves.has(name)){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));curves.set(name,new T.TubeGeometry(path,14,r,8,false));}return curves.get(name);}
 function group(p,x=0,y=0,z=0,name=''){const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g;}
 function mesh(g,geo,m,x,y,z,a=1,b=1,c=1){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 const ell=(g,m,x,y,z,a,b,c,detail=true)=>mesh(g,detail?sphere:small,m,x,y,z,a,b,c);
 // Consolidate static pieces of each articulated group by material. Clones share these buffers.
 function mergeStatic(g){for(const child of [...g.children])if(child.isGroup)mergeStatic(child);const by=new Map();for(const o of g.children)if(o.isMesh){const list=by.get(o.material)||[];list.push(o);by.set(o.material,list);}for(const [m,list] of by){if(list.length<2)continue;const ps=[],ns=[],uvs=[],inds=[];let offset=0;for(const o of list){o.updateMatrix();const b=o.geometry.clone().applyMatrix4(o.matrix),p=b.attributes.position,n=b.attributes.normal,u=b.attributes.uv;for(let i=0;i<p.count;i++){ps.push(p.getX(i),p.getY(i),p.getZ(i));ns.push(n.getX(i),n.getY(i),n.getZ(i));uvs.push(u?.getX(i)||0,u?.getY(i)||0);}if(b.index){for(let i=0;i<b.index.count;i++)inds.push(b.index.getX(i)+offset);}else for(let i=0;i<p.count;i++)inds.push(i+offset);offset+=p.count;b.dispose();g.remove(o);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('normal',new T.Float32BufferAttribute(ns,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(inds);geo.computeBoundingSphere();const o=new T.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;g.add(o);}}
 function prototype(kind){const [bw,bh,bl,by,hy,hz,hx,hh,hd,ears,tailType]=PET_SHAPES[kind];const isCat=kind.startsWith('cat'),isRabbit=kind==='rabbit',isDog=!isCat&&!isRabbit;
 const fur=mat(catalog[kind].fur),cream=mat(kind==='cat_black'?0x403d47:kind==='cat_gray'?0xb9c1ca:kind==='cat_white'?0xf6eee4:0xf7e8d4),dark=mat(0x29262e),pink=mat(0xcf8e95),pupil=mat(0x151823),iris=mat(kind==='husky'?0x82c7ee:isCat?0xc3ab50:0x624538),glint=mat(0xfff9f0),collar=mat(0x5b9cba),mark=mat(kind==='cat'?0xb76b30:kind==='cat_gray'?0x687887:0x4c4041);
 const g=group(null),body=group(g,0,0,0,'body');ell(body,fur,0,by,.04,bw,bh,bl);ell(body,cream,0,by+.006,-bl*.49,bw*.79,bh*.94,bl*.49);
 if(kind==='beagle')ell(body,mark,0,by+.075,.08,bw*.97,bh*.7,bl*.70);
 if(kind==='cat_calico'){ell(body,mat(0xc67b44),-.09,by+.04,.08,.067,.11,.14);ell(body,mark,.09,by+.06,.14,.065,.10,.11);}
 const head=group(body,0,hy,-hz,'head');ell(head,fur,0,0,0,hx,hh,hd);
 if(isDog){const long=kind==='beagle'?.13:kind==='shiba'||kind==='husky'?.115:.09;ell(head,cream,0,-.055,-.08,.106,.076,long);ell(head,dark,0,-.035,-.08-long*.9,.039,.027,.030,false);if(kind==='husky'||kind==='corgi'||kind==='shiba'||kind==='beagle')ell(head,cream,0,.048,-hd*.82,.052,.105,.031,false);}
 else{for(const x of [-.038,.038])ell(head,cream,x,-.046,-.097,.051,.040,.046,false);ell(head,pink,0,-.024,-.145,.021,.014,.014,false);if(isCat){for(const side of [-1,1]){const mouth=ell(head,dark,side*.017,-.059,-.14,.023,.004,.005,false);mouth.rotation.z=side*.25;}}}
 for(const side of [-1,1]){const x=side*hx*.48;ell(head,iris,x,.025,-hd*.88,.032,.037,.021,false);ell(head,pupil,x,.026,-hd*.98,isCat?.015:.024,.028,.012,false);ell(head,glint,x-.008,.038,-hd*1.045,.009,.010,.006,false);
 let ex=side*hx*.73,ey=hh*.77,ew=.060,eh=.117,ed=.043,rot=-side*.22;
 if(ears==='upright'){ew=.078;eh=.13;rot=-side*.28;}if(ears==='point'){ew=.065;eh=.14;}if(ears==='cat'){ew=.067;eh=.111;rot=-side*.30;}if(ears==='rabbit'){ex=side*.075;ey=.20;ew=.047;eh=.19;ed=.041;rot=-side*.12;}if(ears==='flop'||ears==='fluff'){ex=side*.164;ey=-.022;ew=ears==='fluff'?.082:.061;eh=.132;ed=.071;rot=side*.13;}
 const ear=mesh(head,ears==='flop'||ears==='fluff'?sphere:earGeo,kind==='beagle'?mark:fur,ex,ey,.015,ew,eh,ed);ear.rotation.z=rot;if(!['flop','fluff'].includes(ears)){const inner=mesh(head,earGeo,pink,ex,ey+.012,.015-ed*.76,ew*.55,eh*.69,ed*.24);inner.rotation.z=rot;}}
 if(kind==='poodle'){for(const [x,y,z] of [[0,.14,0],[-.085,.10,.015],[.085,.10,.015]])ell(head,fur,x,y,z,.095,.095,.090);}
 if(kind==='cat_calico')ell(head,mat(0xc67b44),-.09,.055,-.04,.071,.091,.102);
 if(kind==='cat'||kind==='cat_gray'){for(const x of [-.068,0,.068]){const s=ell(head,mark,x,.105,-.102,.014,.046,.014,false);s.rotation.z=-x*3;}}
 if(isCat){for(const side of [-1,1])for(const y of [-.045,-.063]){const whisk=ell(head,cream,side*.125,y,-.125,.068,.004,.006,false);whisk.rotation.z=side*(y<-.06?-.17:.16);}}
 const legs=[];for(const side of [-1,1])for(const front of [true,false]){const z=front?-bl*.57:bl*.60,top=by-.035,leg=group(body,side*bw*.64,top,z,'leg'+legs.length),height=top+.005;const width=isRabbit&&!front?.085:isCat?.045:kind==='corgi'?.062:.055;ell(leg,fur,0,-height*.43,0,width,height*.60,width*1.1);ell(leg,cream,0,-height+.032,-.024,width*1.04,.038,isRabbit&&!front?.10:.061,false);if(kind==='poodle')ell(leg,fur,0,-height+.07,0,.075,.071,.075,false);legs.push(leg);}
 const tail=group(body,0,by+.04,bl*.86,'tail');if(tailType==='stub')ell(tail,fur,0,.04,.035,.065,.066,.07);else{const configs={cat:[[[0,0,0],[0,.08,.13],[0,.27,.18],[0,.36,.08]],.034],curl:[[[0,0,0],[0,.15,.13],[0,.27,.04],[0,.22,-.085]],.068],plume:[[[0,0,0],[0,.12,.15],[0,.30,.16],[0,.37,.04]],.078],up:[[[0,0,0],[0,.13,.10],[0,.27,.09]],.045],pom:[[[0,0,0],[0,.13,.09],[0,.20,.08]],.036]};const [points,r]=configs[tailType];mesh(tail,tube(tailType,points,r),fur,0,0,0);const end=points.at(-1);ell(tail,tailType==='up'?cream:fur,...end,tailType==='pom'?.075:r,tailType==='pom'?.075:r,tailType==='pom'?.075:r,false);}
 const neckZ=-bl*.72,neckY=by+.055;ell(body,collar,0,neckY,neckZ,bw*.81,.027,bw*.79,false);const extras={};for(const [key,color] of [['red_bow',0xd44854],['blue_bow',0x4188d6]]){const item=group(body,0,neckY-.007,neckZ-bw*.74,key),m=mat(color);for(const side of [-1,1]){const wing=ell(item,m,side*.054,0,0,.060,.040,.024,false);wing.rotation.z=side*.35;}ell(item,m,0,0,-.012,.030,.034,.027,false);extras[key]=item;}
 const bell=group(body,0,neckY-.043,neckZ-bw*.77,'gold_bell');ell(bell,mat(0xe7bc54,.35,.5),0,0,0,.042,.044,.040,false);ell(bell,dark,0,-.013,-.037,.024,.006,.005,false);extras.gold_bell=bell;
 const hat=group(head,0,hh+.008,.018,'party_hat'),hm=mat(0x9670c5);ell(hat,hm,0,.006,0,.09,.014,.09,false);mesh(hat,cone,hm,0,.103,0);ell(hat,mat(0xffd96f),0,.213,0,.025,.025,.025,false);extras.party_hat=hat;for(const o of Object.values(extras))o.visible=false;
 mergeStatic(g);return g;}
 return function build(kind){if(!Object.hasOwn(PET_SHAPES,kind)||!catalog[kind])kind='corgi';if(!cache.has(kind))cache.set(kind,prototype(kind));const g=cache.get(kind).clone(true),get=n=>g.getObjectByName(n),tail=get('tail');return {g,body:get('body'),head:get('head'),legs:Array.from({length:4},(_,i)=>get('leg'+i)),tail,tailRest:tail.rotation.x,patHeight:PET_SHAPES[kind][7]+.012,extras:Object.fromEntries(['red_bow','blue_bow','gold_bell','party_hat'].map(k=>[k,get(k)])),accessory:'none'};};
}
