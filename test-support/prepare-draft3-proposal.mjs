// Documentation generator only. Does not change or register the runtime contract.
import fs from 'node:fs';
const destination='docs/fase-02/propuesta-draft3';fs.mkdirSync(destination,{recursive:true});
const read=path=>JSON.parse(fs.readFileSync(path,'utf8').replace(/^\uFEFF/,''));
const schema=JSON.parse(JSON.stringify(read('shared/experience/config.schema.json')).replaceAll('1.0.0-draft.2','1.0.0-draft.3'));
schema.title='PROPOSAL ONLY - ExperienceConfig draft.3';
schema.properties.event.properties.startsAt=structuredClone(schema.$defs.heroContent.properties.startsAt);
schema.properties.event.required.push('startsAt');
for(const key of ['direction','palettePreset','typographyPreset']){
 schema.properties.template.properties[key]={$ref:'#/$defs/ref'};schema.properties.template.required.push(key);
}
delete schema.$defs.heroContent.properties.startsAt;
schema.$defs.heroContent.required=schema.$defs.heroContent.required.filter(key=>key!=='startsAt');
schema.$defs.dateContent={type:'object',properties:{title:{type:'string',minLength:1,maxLength:199},source:{const:'event-start'}},required:['title','source'],additionalProperties:false};
schema.properties.content.additionalProperties.anyOf.push({$ref:'#/$defs/dateContent'});
const config=read('fixtures/experience/essential.json');config.schemaVersion='1.0.0-draft.3';config.configId='proposal-editorial-nocturna-02a';
config.event.startsAt=config.content.hero.startsAt;delete config.content.hero.startsAt;
config.template={familyId:'editorial',version:'0.2.0-proposal',registryVersion:'1.0.0-draft.3',direction:{id:'nocturna',version:'0.1.0-proposal'},palettePreset:{id:'nocturna-base-v24',version:'0.1.0-proposal'},typographyPreset:{id:'nocturna-system-v24',version:'0.1.0-proposal'}};
config.tokens={spacingScale:'comfortable'};
config.sections=[{id:'hero-main',type:'hero',variant:'portrait-full',enabled:true,contentKey:'hero'},{id:'date-main',type:'date',variant:'editorial-date',enabled:true,contentKey:'date'},{id:'rsvp-main',type:'rsvp',variant:'inline-form',enabled:true,contentKey:'rsvp',moduleId:'rsvp'}];
config.content={hero:config.content.hero,date:{title:'Fecha de la celebracion ficticia',source:'event-start'},rsvp:config.content.rsvp};
config.modules=config.modules.filter(module=>['invitation','rsvp'].includes(module.id));
config.experience.registry.version='1.0.0-draft.3';config.experience.profile.id='immersive';
config.experience.opening={id:'editorial-two-piece',version:'0.1.0-proposal',variantId:'portrait-full',assetIds:[]};
config.experience.motionPreset={id:'editorial-native-pilot',version:'0.1.0-proposal'};
const registry={proposalOnly:true,version:'1.0.0-draft.3',family:{id:'editorial',creativeCode:'CC-F01',version:'0.2.0-proposal',status:'planned',implementationId:null},directions:[{id:'nocturna',version:'0.1.0-proposal',status:'experimental'},{id:'intima',version:'0.1.0-proposal',status:'exploration'},{id:'de-autor',version:'0.1.0-proposal',status:'exploration'}],presets:{palette:[{id:'nocturna-base-v24',version:'0.1.0-proposal',directionId:'nocturna',status:'pending-art-approval',implementationId:null}],typography:[{id:'nocturna-system-v24',version:'0.1.0-proposal',directionId:'nocturna',status:'reference-only',implementationId:null}]},representations:[{directionId:'nocturna',type:'hero',variants:['portrait-full','portrait-close','type-only']},{directionId:'nocturna',type:'date',variants:['editorial-date']},{directionId:'nocturna',type:'rsvp',variants:['inline-form']}],contentSchemas:{date:'dateContent'},openings:[{id:'editorial-two-piece',version:'0.1.0-proposal',status:'planned',profiles:['immersive','subtle'],fallback:'none',implementationId:null}],motion:[{id:'editorial-native-pilot',version:'0.1.0-proposal',status:'planned',implementationId:null,passages:[{sourceType:'hero',destinationType:'date',driver:'natural-scroll',fallback:'static',onDisabledSection:'omit'}]}]};
for(const [name,value]of [['config.schema.proposed.json',schema],['config-example.proposed.json',config],['registries.delta.proposed.json',registry]])fs.writeFileSync(destination+'/'+name,JSON.stringify(value,null,2)+'\n');
console.log('Wrote documentation proposals only. Runtime remains draft.2.');
