// Reconciles exact element identities after renderer updates. No detached nodes remain observed.
export function createObservationSet(observer){
 const observed=new Set();return {reconcile(elements){const next=new Set(elements.filter(Boolean));for(const old of observed)if(!next.has(old)){observer.unobserve(old);observed.delete(old);}for(const element of next)if(!observed.has(element)){observer.observe(element);observed.add(element);}},clear(){for(const element of observed)observer.unobserve(element);observed.clear();},get size(){return observed.size;}};
}
