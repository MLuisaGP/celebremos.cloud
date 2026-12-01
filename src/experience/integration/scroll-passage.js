// Scroll is observed, never controlled. The handle is exclusive to this passage.
export function passageProgress(source,destination) {
  const distance=destination.top-source.top;
  return distance>0?Math.max(0,Math.min(1,-source.top/distance)):1;
}
export function createScrollPassage({source,destination,handle,environment=globalThis,reduced=false,onError=()=>{}}) {
  let disposed=false,raf=null,observer=null,suspended=false;
  const listen=(target,type,callback,options)=>{target?.addEventListener(type,callback,options);return ()=>target?.removeEventListener(type,callback,options);};
  function sample(){
    if(disposed||suspended)return;
    try{if(reduced)handle.cancel();else handle.seek(passageProgress(source.getBoundingClientRect(),destination.getBoundingClientRect()));}
    catch(error){handle.cancel();onError(error);}
  }
  function clearFrame(){if(raf!==null)environment.cancelAnimationFrame(raf);raf=null;}
  function schedule(){if(!disposed&&!reduced&&!suspended&&raf===null)raf=environment.requestAnimationFrame(()=>{raf=null;sample();});}
  function refresh(){if(disposed||suspended||reduced)return;try{handle.refresh?.();}catch(error){handle.cancel();onError(error);}schedule();}
  const cleanups=[listen(environment,'scroll',schedule,{passive:true}),listen(environment,'resize',refresh),listen(environment,'orientationchange',refresh),listen(source.ownerDocument?.fonts,'loadingdone',refresh)];
  if(environment.ResizeObserver){observer=new environment.ResizeObserver(refresh);observer.observe(source);observer.observe(destination);}
  sample();
  return {refresh,setReduced(value){if(disposed)return;reduced=!!value;clearFrame();sample();},setSuspended(value){if(disposed)return;suspended=!!value;clearFrame();if(suspended)handle.cancel();else sample();},dispose(){if(disposed)return;disposed=true;clearFrame();observer?.disconnect();cleanups.forEach(fn=>fn());handle.dispose();}};
}
