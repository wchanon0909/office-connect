// Only instantiated while Storybook World is open. No office background polling.
export function createRaceClient({rpc,onState,onError,clock=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout,visible=()=>!document.hidden,position=()=>null}){
 let closed=false,timer=null,busy=false,state=null,anchor=0,server=0;
 function next(){if(closed)return;if(timer!==null)cancel(timer);const active=state?.race&&!state.race.settled;timer=schedule(()=>{timer=null;if(visible())void request('state');else next();},active?6000:4000);}
 async function request(action='state',payload={}){if(closed||busy)return null;busy=true;const began=clock();if(timer!==null){cancel(timer);timer=null;}try{const data=await rpc(action,action==='state'?{...payload,position:position()}:payload);if(closed)return null;if(data?.server_now){anchor=clock();server=Date.parse(data.server_now)+Math.min(1000,(anchor-began)/2);state=data;onState(data);}return data;}catch(e){if(!closed)onError(e);return null;}finally{busy=false;next();}}
 function stop(){closed=true;if(timer!==null)cancel(timer);timer=null;}
 return {request,stop,now:()=>server+clock()-anchor,state:()=>state,busy:()=>busy};
}
