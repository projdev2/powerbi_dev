/* Restricted, deterministic financial formula language. No eval or network. */
export type Value = string | number | boolean | null;
export interface FormulaEnv {
 rowTitle:string; colTitle:string; measureTitle:string; rowPath:string; colPath:string;
 value:Value;
 lookup:(row:string,col:string,measure:string)=>Value;
 rows:string[]; columns:string[];
}
type Token={kind:string;text:string};
export function tokenize(s:string):Token[]{
 const out:Token[]=[];let i=0;
 while(i<s.length){const x=s.slice(i);if(/^\s/.test(x)){i++;continue}
 const m=x.match(/^(?:\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_][A-Za-z_0-9]*|==|!=|<=|>=|&&|\|\||[()+\-*/%,<>!])/);
 if(!m)throw Error('Invalid token at '+i);const text=m[0];out.push({kind:/^['"]/.test(text)?'string':/^\d/.test(text)?'number':/^[A-Za-z_]/.test(text)?'id':'op',text});i+=text.length;
 if(out.length>500)throw Error('Formula too long');
 }out.push({kind:'end',text:''});return out;
}
export function evaluate(source:string,env:FormulaEnv):Value{
 const tokens=tokenize(source);let pos=0,steps=0;const peek=()=>tokens[pos].text;const take=()=>tokens[pos++];
 const num=(v:Value)=>v===null?0:Number(v);const truth=(v:Value)=>!!v;
 const expression=(min=0):Value=>{
  if(++steps>2000)throw Error('Formula complexity exceeded');let t=take(),left:Value;
  if(t.text==='('){left=expression();if(take().text!==')')throw Error('Expected )')}
  else if(t.text==='-'||t.text==='+'||t.text==='!'||t.text.toUpperCase()==='NOT'){const v=expression(7);left=t.text==='-'?-num(v):t.text==='+'?num(v):!truth(v)}
  else if(t.kind==='number')left=Number(t.text);
  else if(t.kind==='string')left=t.text.slice(1,-1).replace(/\\(['"\\])/g,'$1');
  else if(t.kind==='id'){
   const id=t.text.toUpperCase();if(peek()==='('){take();const args:Value[]=[];if(peek()!==')'){do{args.push(expression());if(peek()!==',')break;take()}while(true)}if(take().text!==')')throw Error('Expected )');left=call(id,args,env)}
   else {const fields:any={ROWTITLE:env.rowTitle,COLTITLE:env.colTitle,MEASURETITLE:env.measureTitle,ROWPATH:env.rowPath,COLPATH:env.colPath,VALUE:env.value,TRUE:true,FALSE:false,BLANK:null};if(!(id in fields))throw Error('Unknown identifier '+t.text);left=fields[id]}
  }else throw Error('Unexpected '+t.text);
  const prec=(op:string)=>({'OR':1,'||':1,'AND':2,'&&':2,'==':3,'!=':3,'<':3,'>':3,'<=':3,'>=':3,'+':4,'-':4,'*':5,'/':5,'%':5}[op]||0);
  while(true){const op=peek().toUpperCase(),p=prec(op);if(!p||p<min)break;take();const right=expression(p+1);switch(op){case 'OR':case '||':left=truth(left)||truth(right);break;case 'AND':case '&&':left=truth(left)&&truth(right);break;case '==':left=left===right;break;case '!=':left=left!==right;break;case '<':left=(left as any)<(right as any);break;case '>':left=(left as any)>(right as any);break;case '<=':left=(left as any)<=(right as any);break;case '>=':left=(left as any)>=(right as any);break;case '+':left=num(left)+num(right);break;case '-':left=num(left)-num(right);break;case '*':left=num(left)*num(right);break;case '/':left=num(right)===0?null:num(left)/num(right);break;case '%':left=num(right)===0?null:num(left)%num(right);break;}}
  return left;
 };
 const result=expression();if(tokens[pos].kind!=='end')throw Error('Unexpected '+peek());return typeof result==='number'&&!Number.isFinite(result)?null:result;
}
function call(name:string,a:Value[],e:FormulaEnv):Value{
 const n=(i:number)=>Number(a[i]??0),s=(i:number)=>String(a[i]??'');
 switch(name){
 case 'IF':return a[0]?a[1]??null:a[2]??null;
 case 'AND':return a.every(Boolean);case 'OR':return a.some(Boolean);case 'NOT':return !a[0];
 case 'ABS':return Math.abs(n(0));case 'ROUND':return Number(n(0).toFixed(Math.max(0,Math.min(10,n(1)))));
 case 'MIN':return Math.min(...a.map(Number));case 'MAX':return Math.max(...a.map(Number));
 case 'DIVIDE':return n(1)===0?(a[2]??null):n(0)/n(1);
 case 'COALESCE':return a.find(x=>x!==null&&x!=='')??null;
 case 'CONTAINS':return s(0).toLowerCase().includes(s(1).toLowerCase());
 case 'STARTSWITH':return s(0).toLowerCase().startsWith(s(1).toLowerCase());
 case 'ENDSWITH':return s(0).toLowerCase().endsWith(s(1).toLowerCase());
 case 'ROW':return e.lookup(s(0),e.colTitle,s(1)||e.measureTitle);
 case 'COL':return e.lookup(e.rowTitle,s(0),s(1)||e.measureTitle);
 case 'CELL':return e.lookup(s(0),s(1),s(2)||e.measureTitle);
 case 'SUMROWS':return e.rows.filter(r=>r.toLowerCase().includes(s(0).toLowerCase())).reduce((v,r)=>v+Number(e.lookup(r,e.colTitle,s(1)||e.measureTitle)||0),0);
 case 'SUMCOLS':return e.columns.filter(c=>c.toLowerCase().includes(s(0).toLowerCase())).reduce((v,c)=>v+Number(e.lookup(e.rowTitle,c,s(1)||e.measureTitle)||0),0);
 default:throw Error('Unknown function '+name);
 }
}
