// A restricted numeric expression evaluator: no eval, no arbitrary code.
export function calculate(source:string,lookup:(axis:'row'|'col'|'cell',args:string[])=>number|null):number|null{
 const tokens=source.match(/\s*(?:\d+(?:\.\d+)?|"[^"]*"|'[^']*'|[A-Za-z_][A-Za-z_0-9]*|[()+\-*/,])\s*/g)?.map(x=>x.trim())||[];
 if(tokens.join('').replace(/\s/g,'')!==source.replace(/\s/g,'')||tokens.length>200)return null;
 let i=0;const atom=():number|null=>{const t=tokens[i++];if(t==='('){const n=add();if(tokens[i++]!==')')throw Error(')');return n}if(t==='-'){const n=atom();return n===null?null:-n}if(/^\d/.test(t||''))return Number(t);if(/^[A-Za-z_]/.test(t||'')){if(tokens[i++]!=='(')throw Error('(');const args:string[]=[];while(i<tokens.length&&tokens[i]!==')'){const x=tokens[i++];if(!/^['"]/.test(x))throw Error('string expected');args.push(x.slice(1,-1));if(tokens[i]===',')i++;else if(tokens[i]!==')')throw Error('comma')}if(tokens[i++]!==')')throw Error(')');const fn=t.toUpperCase();if(fn==='ROW'||fn==='COL'||fn==='CELL')return lookup(fn==='ROW'?'row':fn==='COL'?'col':'cell',args);throw Error('function')}throw Error('token')};
 const mul=():number|null=>{let a=atom();while(tokens[i]==='*'||tokens[i]==='/'){const op=tokens[i++],b=atom();a=a===null||b===null||op==='/'&&b===0?null:op==='*'?a*b:a/b}return a};
 const add=():number|null=>{let a=mul();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],b=mul();a=a===null||b===null?null:op==='+'?a+b:a-b}return a};
 try{const v=add();return i===tokens.length&&v!==null&&Number.isFinite(v)?v:null}catch{return null}
}
