import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
export class Cdp {
  constructor(socket){this.socket=socket;this.next=0;this.pending=new Map();this.events=[];socket.addEventListener('message',event=>{const data=JSON.parse(event.data);if(data.id){const job=this.pending.get(data.id);if(job){clearTimeout(job.timer);this.pending.delete(data.id);data.error?job.reject(new Error(JSON.stringify(data.error))):job.resolve(data.result);}}else this.events.push(data);});}
  static async connect(url){const socket=new WebSocket(url);await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});return new Cdp(socket);}
  send(method,params={}){return new Promise((resolve,reject)=>{const id=++this.next;const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error('CDP timeout: '+method));},20000);this.pending.set(id,{resolve,reject,timer});this.socket.send(JSON.stringify({id,method,params}));});}
  async evaluate(expression){const result=await this.send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||JSON.stringify(result.exceptionDetails));return result.result.value;}
  async navigate(url){await this.send('Page.navigate',{url});for(let i=0;i<60;i++){try{if(await this.evaluate('document.readyState === "complete"'))break;}catch{}await new Promise(r=>setTimeout(r,100));}await new Promise(r=>setTimeout(r,300));}
  close(){this.socket.close();}
}
export async function browserPage(){
 const port=fs.readFileSync(path.join(os.tmpdir(),'celebremos-review-browser-01b1','DevToolsActivePort'),'utf8').split(/\r?\n/)[0];
 const version=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json();
 const browser=await Cdp.connect(version.webSocketDebuggerUrl);
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank'});
 const targets=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 const page=await Cdp.connect(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
 await page.send('Page.enable');await page.send('Runtime.enable');await page.send('Network.enable');await page.send('Network.setCacheDisabled',{cacheDisabled:true});await page.send('Log.enable');
 return {page,browser,targetId,version};
}
