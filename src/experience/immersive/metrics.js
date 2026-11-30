export function createMetrics(){
 const counters={listeners:0,observers:0,timers:0,raf:0,animations:0,audio:0};
 const peaks={...counters};const frameTimes=[],errors=[];
 return {counters,peaks,frameTimes,errors,add(key,n=1){counters[key]+=n;if(counters[key]<0)throw new Error('Counter underflow '+key);peaks[key]=Math.max(peaks[key],counters[key]);},error(error){errors.push(String(error));},snapshot(){return {counters:{...counters},peaks:{...peaks},frameTimes:[...frameTimes],errors:[...errors]};}};
}
export function listen(target,type,fn,metrics,options){target.addEventListener(type,fn,options);metrics.add('listeners');let removed=false;return()=>{if(!removed){removed=true;target.removeEventListener(type,fn,options);metrics.add('listeners',-1);}};}
