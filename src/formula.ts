export function calc(source:string,lookup:(type:string,args:string[])=>number|null):number|null{
 const toks=source.match(/\s*(?:\d+(?:\.\d+)?|'[^']*'|"[^"]*"|[A-Za-z_][A-Za-z_0-9]*|[()+\-*/,])\s*/g)?.map(x=>x.trim())||[];
 if(toks.join('')!==source.replace(/\s/g,'')||toks.length>200)return null;let i=0;
 const atom=():number|null=>{const t=toks[i++];if(t==='('){const v=add();if(toks[i++]!==')')throw Error(')');return v}if(t==='-'){const v=atom();return v===null?null:-v}if(/^\d/.test(t||''))return Number(t);if(/^[A-Za-z_]/.test(t||'')){if(toks[i++]!=='(')throw Error('(');const args:string[]=[];while(i<toks.length&&toks[i]!==')'){const x=toks[i++];if(!/^['"]/.test(x))throw Error('arg');args.push(x.slice(1,-1));if(toks[i]===',')i++}if(toks[i++]!==')')throw Error(')');if(!['ROW','COL','CELL'].includes(t.toUpperCase()))throw Error('fn');return lookup(t.toUpperCase(),args)}throw Error('token')};
 const mul=():number|null=>{let a=atom();while(toks[i]==='*'||toks[i]==='/'){const op=toks[i++],b=atom();a=a===null||b===null||op==='/'&&b===0?null:op==='*'?a*b:a/b}return a};
 const add=():number|null=>{let a=mul();while(toks[i]==='+'||toks[i]==='-'){const op=toks[i++],b=mul();a=a===null||b===null?null:op==='+'?a+b:a-b}return a};try{const x=add();return i===toks.length&&x!==null&&Number.isFinite(x)?x:null}catch{return null}
}
