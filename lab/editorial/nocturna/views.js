import {connectSimulatedRsvp} from '../../../src/experience/rsvp-service.js';
function line(node){const el=node('div');el.className='line';return el;}
function hero({element,section,node}){
 element.dataset.variant=section.variant;
 const copy=node('div');copy.className='copy';
 const eyebrow=node('div','MIS XV AÑOS · EDICIÓN ESPECIAL');eyebrow.className='eyebrow';
 const heading=node('h1',section.content.hosts.join(' & '));
 const description=node('p',section.content.description),date=node('div',section.content.startsAt?new Intl.DateTimeFormat('es-MX',{timeZone:section.timezone,day:'numeric',month:'long',year:'numeric'}).format(new Date(section.content.startsAt)).replaceAll(' de ',' · '):'Fecha por definir');date.className='micro';
 const link=node('a',section.nextSectionId==='rsvp-main'?'Confirmar asistencia →':'Descubrir el gran día ↓');link.className='jump';link.href='#exp-'+section.nextSectionId;
 copy.append(eyebrow,heading,line(node),description,date);if(section.nextSectionId)copy.append(link);element.append(copy);
 let portrait;
 if(section.variant!=='type-only'&&section.media){const plane=node('div');plane.className='portrait-plane';const clip=node('div');clip.className='portrait-clip';portrait=node('img');if(!section.media.defer)portrait.src=section.media.url;portrait.alt=section.content.cover.alt;portrait.width=section.media.width;portrait.height=section.media.height;portrait.className='portrait';clip.append(portrait);plane.append(clip);element.append(plane);}
 return {heading,content:copy,portrait};
}
function date({element,section,node}){
 const inner=node('div');inner.className='date-inner';const eyebrow=node('div','II · EL ACONTECIMIENTO');eyebrow.className='eyebrow';
 const heading=node('h2',section.content.title),grid=node('div');grid.className='date-grid';const number=node('div');
 const value=section.content.startsAt?new Date(section.content.startsAt):null;
 const parts=value?Object.fromEntries(new Intl.DateTimeFormat('es-MX',{timeZone:section.timezone,day:'numeric',month:'long',year:'numeric'}).formatToParts(value).map(x=>[x.type,x.value])):null;
 const day=node('div',parts?.day||'—');day.className='day';const month=node('div',parts?parts.month+' · '+parts.year:'Fecha por definir');month.className='month';number.append(day,month);
 const details=node('div');details.className='details';details.append(node('strong','Una noche especial'),node('small',section.dateLabel));grid.append(number,details);
 const link=node('a','Confirmar asistencia →');link.className='jump';link.href='#exp-'+section.nextSectionId;inner.append(eyebrow,heading,grid);if(section.nextSectionId)inner.append(link);element.append(inner);return {heading,content:inner};
}
function rsvp({element,section,node,context}){
 const copy=node('div');copy.className='rsvp-copy';const eyebrow=node('div','III · PARTICIPACIÓN');eyebrow.className='eyebrow';
 const heading=node('h2'),words=section.content.title.split(' ');heading.setAttribute('aria-label',section.content.title);heading.append(node('span',words[0]));if(words.length>1)heading.append(node('br'),node('span',words.slice(1).join(' ')));copy.append(eyebrow,heading,line(node),node('p',section.content.description));
 const form=node('form'),label=node('label','Tu nombre'),input=node('input');input.name='demo-name';input.required=true;input.maxLength=80;label.append(input);
 const attendance=node('fieldset');attendance.className='attendance';attendance.append(node('legend','Confirma tu asistencia'));const choices=[];
 for(const [value,text]of [['yes','S\u00ed, ah\u00ed estar\u00e9.'],['no','No podr\u00e9 asistir.']]){const label=node('label'),choice=node('input');choice.type='radio';choice.name='demo-attending';choice.value=value;choice.required=true;choices.push(choice);label.append(choice,node('span',text));attendance.append(label);}
 const button=node('button','Confirmar respuesta');button.type='submit';button.className='submit';const status=node('div');status.className='status';status.setAttribute('role','status');
 const demo=node('p','Demostración · No se envían ni guardan datos.');demo.className='demo';
 context.disposers.push(connectSimulatedRsvp({form,input,choices,status,state:context.state,onSubmit:context.onSubmit}));
 form.append(label,attendance,button,status,demo);element.append(copy,form);return {heading,content:form};
}
const view=(className,mount)=>({className,mount,rendersMedia:true});
export const presentations={'editorial-nocturna-static':{hero:Object.fromEntries(['portrait-full','portrait-close','type-only'].map(id=>[id,view('nocturna-hero',hero)])),date:{'editorial-date':view('nocturna-date-section',date)},rsvp:{'inline-form':view('nocturna-rsvp',rsvp)}}};
