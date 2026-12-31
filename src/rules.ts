export interface StyleRule { when:string; target?:'row'|'column'|'cell'; background?:string; color?:string; bold?:boolean; italic?:boolean; align?:'left'|'center'|'right'; }
export interface RuleContext {rowTitle:string; rowPath:string; colTitle:string; colPath:string; measureTitle:string; value:any;}
// Restricted expression language. No eval or arbitrary JavaScript execution.
export function matches(expression:string, context:RuleContext):boolean {
 const atoms=expression.split(/\s+OR\s+/i);
 return atoms.some(group=>group.split(/\s+AND\s+/i).every(part=>{
  const m=part.trim().match(/^(rowTitle|rowPath|colTitle|colPath|measureTitle)\s*(==|!=|contains|startsWith|endsWith)\s*(["'])(.*?)\3$/i);
  if(!m)return false;
  const actual=String((context as any)[m[1]]||'').toLowerCase(), expected=m[4].toLowerCase();
  switch(m[2].toLowerCase()) {case '==':return actual===expected;case '!=':return actual!==expected;case 'contains':return actual.includes(expected);case 'startswith':return actual.startsWith(expected);case 'endswith':return actual.endsWith(expected);default:return false;}
 }));
}
export function applyStyle(element:HTMLElement, rule:StyleRule):void {
 if(rule.background && /^#[0-9a-f]{6}$/i.test(rule.background))element.style.background=rule.background;
 if(rule.color && /^#[0-9a-f]{6}$/i.test(rule.color))element.style.color=rule.color;
 if(rule.bold!==undefined)element.style.fontWeight=rule.bold?'700':'400';
 if(rule.italic!==undefined)element.style.fontStyle=rule.italic?'italic':'normal';
 if(rule.align && ['left','center','right'].includes(rule.align))element.style.textAlign=rule.align;
}
export function parseRules(json:string):StyleRule[] {try {const v=JSON.parse(json);return Array.isArray(v)?v.filter(r=>r&&typeof r.when==='string').slice(0,100):[]}catch{return []}}
