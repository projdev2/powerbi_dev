export interface Col {key:string;path:string[];measure:string;index:number;measureIndex:number}
export interface Row {id:string;title:string;children:Row[];values:(number|null)[];custom?:boolean;spacer?:boolean;formula?:string}
export function parse(matrix:any):{columns:Col[];rows:Row[];error?:string}{
 if(!matrix?.rows?.root||!matrix?.columns?.root)return{columns:[],rows:[],error:'Add Rows and Values'};
 const sources:any[]=matrix.valueSources||[];if(!sources.length)return{columns:[],rows:[],error:'Add at least one measure to Values'};
 const leaves:{node:any;path:string[]}[]=[];
 function walk(n:any,p:string[]){const path=n===matrix.columns.root?p:(n.value==null?p:[...p,String(n.value)]);if(n.children?.length)n.children.forEach((c:any)=>walk(c,path));else if(n!==matrix.columns.root)leaves.push({node:n,path});}
 walk(matrix.columns.root,[]);if(!leaves.length)leaves.push({node:matrix.columns.root,path:[]});
 const measureLeaf=leaves.some(l=>matrix.columns.levels?.[l.node.level]?.sources?.some((s:any)=>s.isMeasure));
 const columns:Col[]=[];
 if(measureLeaf){leaves.forEach((l,i)=>{const j=Number.isInteger(l.node.levelSourceIndex)?l.node.levelSourceIndex:i%sources.length;columns.push({key:'c'+i,path:l.path.slice(0,-1),measure:sources[j]?.displayName||String(l.node.value),index:i,measureIndex:j})});}
 else leaves.forEach((l,i)=>sources.forEach((s,j)=>columns.push({key:'c'+(i*sources.length+j),path:l.path,measure:s.displayName,index:i*sources.length+j,measureIndex:j})));
 function row(n:any,p:string):Row{const title=n.value==null?'':String(n.value),id=p+'/'+(n.identity?.key||title);const values=columns.map(c=>{const v=n.values?.[c.index];return v&&typeof v.value==='number'&&(v.valueSourceIndex==null||v.valueSourceIndex===c.measureIndex)?v.value:null});return{id,title,values,children:(n.children||[]).map((x:any,i:number)=>row(x,id+'/'+i))}}
 const flatten=(rs:Row[]):Row[]=>rs.flatMap(r=>{r.children=flatten(r.children);return r.title.trim()?[r]:r.children});
 return{columns,rows:flatten((matrix.rows.root.children||[]).map((n:any,i:number)=>row(n,String(i))))};
}
export function sum(row:Row,i:number):number|null{if(!row.children.length)return row.values[i]??null;const vals=row.children.map(r=>sum(r,i)).filter((v):v is number=>v!==null);return vals.length?vals.reduce((a,b)=>a+b,0):null}
export function formula(expression:string,lookup:(name:string)=>number|null):number|null{const tokens=expression.match(/ROW\(['"]([^'"]+)['"]\)|[+-]/g);if(!tokens||tokens.join('').replace(/\s/g,'')!==expression.replace(/\s/g,''))return null;let total=0,sign=1;for(const t of tokens){if(t==='+'){sign=1;continue}if(t==='-'){sign=-1;continue}const name=t.slice(5,-2),v=lookup(name);if(v==null)return null;total+=sign*v}return total}
