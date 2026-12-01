const pattern=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|([+-])(\d{2}):(\d{2}))$/;
export function inspectEventDate(value,timezone) {
  let formatter;
  try{if(typeof timezone!=='string'||/^[+-]/.test(timezone))throw new Error();formatter=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});}catch{return {valid:false,reason:'timezone'};}
  const m=typeof value==='string'&&pattern.exec(value);if(!m)return {valid:false,reason:value==null||value===''?'missing':'format'};
  const [year,month,day,hour,minute,second]=m.slice(1,7).map(Number);
  const leap=year%4===0&&(year%100!==0||year%400===0),days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if(year<1||month<1||month>12||day<1||day>days[month-1]||hour>23||minute>59||second>59)return {valid:false,reason:'calendar'};
  const offset=m[8]==='Z'?0:(m[9]==='-'?-1:1)*(Number(m[10])*60+Number(m[11]));
  if(m[8]!=='Z'&&(Number(m[10])>14||Number(m[11])>59||Number(m[10])===14&&Number(m[11])!==0))return {valid:false,reason:'offset'};
  const date=new Date(0);date.setUTCFullYear(year,month-1,day);date.setUTCHours(hour,minute,second,Number((m[7]||'').padEnd(3,'0')));
  const epoch=date.getTime()-offset*60000;
  const local=instant=>{const p=Object.fromEntries(formatter.formatToParts(new Date(instant)).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;};
  if(local(epoch)!==value.slice(0,19))return {valid:false,reason:'zone-offset'};
  // Explicit offset disambiguates repeated wall times. Detect common IANA seasonal folds.
  const ambiguous=[30,60,90,120,180,1440].some(minutes=>[-1,1].some(sign=>local(epoch+sign*minutes*60000)===value.slice(0,19)));
  return {valid:true,epoch,ambiguous};
}
export function formatEventDate(value,timezone,locale='es-MX') {
  const result=inspectEventDate(value,timezone);if(!result.valid)return 'Fecha por definir';
  return new Intl.DateTimeFormat(locale,{timeZone:timezone,dateStyle:'long',timeStyle:'short'}).format(new Date(result.epoch));
}
