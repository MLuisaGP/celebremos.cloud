// The structural validator executes the checked-in schema, not a second copy of it.
// Deliberately limited to keywords used by our owned schemas; unknown keywords fail closed.
const keywords = new Set(['$schema', '$id', '$defs', '$ref', 'title', 'type', 'const', 'enum', 'anyOf', 'properties', 'required', 'additionalProperties', 'maxProperties', 'items', 'maxItems', 'minItems', 'uniqueItems', 'minLength', 'maxLength', 'pattern', 'minimum', 'maximum']);
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const escape = (key) => String(key).replaceAll('~', '~0').replaceAll('/', '~1');
export function checkSchema(value, schema, path = '', root = schema) {
  const errors = [];
  const issue = (message, at = path) => errors.push({ code: 'INVALID_SHAPE', path: at, message, severity: 'error' });
  for (const key of Object.keys(schema)) if (!keywords.has(key)) throw new Error(`Unsupported owned-schema keyword: ${key}`);
  if (schema.$ref) {
    if (!schema.$ref.startsWith('#/$defs/')) throw new Error('Only local owned $defs are supported');
    const key = schema.$ref.slice(8);
    const target = root.$defs && Object.hasOwn(root.$defs, key) ? root.$defs[key] : undefined;
    if (!target) throw new Error('Missing schema definition');
    return checkSchema(value, target, path, root);
  }
  if (Object.hasOwn(schema, 'const') && !equal(value, schema.const)) issue('Valor constante incorrecto.');
  if (schema.enum && !schema.enum.some((item) => equal(value, item))) issue('Valor fuera del catálogo permitido.');
  if (schema.anyOf && !schema.anyOf.some((branch) => checkSchema(value, branch, path, root).length === 0)) issue('Ninguna alternativa de tipo es válida.');
  const type = schema.type;
  const matches = !type || (type === 'null' ? value === null : type === 'array' ? Array.isArray(value) : type === 'object' ? value !== null && typeof value === 'object' && !Array.isArray(value) : type === 'integer' ? Number.isInteger(value) : type === 'number' ? typeof value === 'number' && Number.isFinite(value) : typeof value === type);
  if (!matches) { issue(`Se esperaba ${type}.`); return errors; }
  if (typeof value === 'string') {
    const length = [...value].length;
    if (schema.minLength !== undefined && length < schema.minLength) issue('Texto demasiado corto.');
    if (schema.maxLength !== undefined && length > schema.maxLength) issue('Texto demasiado largo.');
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) issue('Formato de texto inválido.');
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) issue('Número por debajo del mínimo.');
    if (schema.maximum !== undefined && value > schema.maximum) issue('Número por encima del máximo.');
  }
  if (Array.isArray(value)) {
    if (schema.maxItems !== undefined && value.length > schema.maxItems) issue('Demasiados elementos.');
    if (schema.minItems !== undefined && value.length < schema.minItems) issue('Faltan elementos.');
    if (schema.uniqueItems && new Set(value.map((v) => JSON.stringify(v))).size !== value.length) issue('Elementos duplicados.');
    if (schema.items) value.forEach((v, i) => errors.push(...checkSchema(v, schema.items, `${path}/${i}`, root)));
  } else if (value !== null && typeof value === 'object') {
    if (schema.maxProperties !== undefined && Object.keys(value).length > schema.maxProperties) issue('Demasiadas propiedades.');
    for (const key of schema.required || []) if (!Object.hasOwn(value, key)) issue('Campo obligatorio ausente.', `${path}/${escape(key)}`);
    for (const [key, item] of Object.entries(value)) {
      const property = schema.properties && Object.hasOwn(schema.properties, key) ? schema.properties[key] : undefined;
      if (property) errors.push(...checkSchema(item, property, `${path}/${escape(key)}`, root));
      else if (schema.additionalProperties === false) issue('Propiedad no permitida.', `${path}/${escape(key)}`);
      else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') errors.push(...checkSchema(item, schema.additionalProperties, `${path}/${escape(key)}`, root));
    }
  }
  return errors;
}
export function inspectJson(input) {
  const errors = [], active = new Set();
  const walk = (v, depth, path) => {
    const add = (code, message) => errors.push({code, path, message, severity:'error'});
    if (depth > 12) { add('DEPTH_LIMIT', 'Profundidad máxima: 12.'); return; }
    if (v === null || typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return;
    if (typeof v !== 'object' || (!Array.isArray(v) && Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null)) { add('UNSAFE_VALUE', 'Solo se admiten valores JSON.'); return; }
    if (active.has(v)) { add('CYCLIC_INPUT', 'El documento contiene un ciclo.'); return; }
    if (Array.isArray(v) && Array.from({length:v.length},(_,i)=>i).some(i=>!Object.hasOwn(v,i))) { add('UNSAFE_VALUE','No se admiten arrays dispersos.'); return; }
    active.add(v);
    for (const key of Reflect.ownKeys(v)) {
      if (Array.isArray(v) && key === 'length') continue;
      const descriptor = Object.getOwnPropertyDescriptor(v,key);
      if (typeof key !== 'string' || !descriptor.enumerable || (Array.isArray(v) && !/^(0|[1-9][0-9]*)$/.test(key)) || ['__proto__','prototype','constructor'].includes(key) || descriptor.get || descriptor.set) { add('UNSAFE_KEY', 'Propiedad peligrosa o accessor rechazado.'); continue; }
      walk(descriptor.value, depth + 1, `${path}/${escape(key)}`);
    }
    active.delete(v);
  };
  walk(input, 0, '');
  if (!errors.length && new TextEncoder().encode(JSON.stringify(input)).length > 65536) errors.push({code:'SIZE_LIMIT', path:'', message:'Máximo 64 KiB.', severity:'error'});
  return errors;
}
