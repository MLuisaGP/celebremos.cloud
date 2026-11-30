// Minimal DOM double for lifecycle assertions. This is NOT browser or visual QA.
export class Element {
  constructor(tag,doc){this.tagName=tag.toUpperCase();this.ownerDocument=doc;this.children=[];this.parentNode=null;this.attributes={};this.dataset={};this.listeners=new Map();this.text='';this.value='';const values=new Map();this.style={setProperty:(k,v)=>values.set(k,v),removeProperty:k=>values.delete(k),getPropertyValue:k=>values.get(k)};this.classList={add:k=>this.attributes.class=k,remove:()=>delete this.attributes.class};}
  set textContent(value){this.replaceChildren();this.text=String(value);}
  get textContent(){return this.text+this.children.map(c=>c.textContent).join('');}
  set id(v){this.attributes.id=v;}get id(){return this.attributes.id;}
  setAttribute(k,v){this.attributes[k]=String(v);}
  getAttribute(k){return this.attributes[k]??null;}
  contains(other){return this===other||this.children.some(child=>child.contains(other));}
  append(...nodes){for(const node of nodes){node.remove();node.parentNode=this;this.children.push(node);}}
  insertBefore(node,before){node.remove();node.parentNode=this;if(before===null)this.children.push(node);else this.children.splice(this.children.indexOf(before),0,node);}
  remove(){if(this.parentNode){const siblings=this.parentNode.children;siblings.splice(siblings.indexOf(this),1);this.parentNode=null;}}
  replaceChildren(...nodes){for(const node of this.children)node.parentNode=null;this.children=[];this.text='';this.append(...nodes);}
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());if(this.listeners.get(type).has(fn))return;this.listeners.get(type).add(fn);this.ownerDocument.handlers.add({element:this,type,fn});}
  removeEventListener(type,fn){this.listeners.get(type)?.delete(fn);for(const entry of this.ownerDocument.handlers)if(entry.element===this&&entry.type===type&&entry.fn===fn)this.ownerDocument.handlers.delete(entry);}
  dispatch(type){const event={target:this,preventDefault(){}};for(const fn of this.listeners.get(type)||[])fn(event);}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
  querySelectorAll(selector){const tags=selector.split(',').map(t=>t.toUpperCase());return this.children.flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(selector)]);}
  closest(selector){if(selector==='[data-section-id]'&&this.dataset.sectionId)return this;return this.parentNode?.closest(selector)||null;}
  focus(){this.ownerDocument.activeElement=this;}
}
export function documentDouble(){const doc={handlers:new Set(),activeElement:null};doc.createElement=tag=>new Element(tag,doc);return doc;}
