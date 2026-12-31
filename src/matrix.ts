export type Col={id:string;title:string;path:string[];indexes:number[];custom?:any};
export function mapColumns(m:any):{cols:Col[];get:(node:any,group:number,measure:number)=>number|null}{
 const measures=m.valueSources||[],n=Math.max(1,measures.length),leaves:{path:string[];node:any}[]=[];
 const walk=(nodes:any[],path:string[])=>{for(const x of nodes||[]){const p=[...path,String(x.value??'')];if(x.children?.length)walk(x.children,p);else leaves.push({path:p,node:x})}};
 walk(m.columns?.root?.children||[],[]);if(!leaves.length)leaves.push({path:[],node:m.columns?.root});
 const measureLeaf=leaves.length>1&&n>1&&leaves.length%n===0&&leaves.some(l=>measures.some((v:any)=>String(v.displayName).toLowerCase()===String(l.path[l.path.length-1]).toLowerCase()));
 const cols:Col[]=[];for(let i=0;i<leaves.length;i++){const path=measureLeaf?leaves[i].path.slice(0,-1):leaves[i].path;let c=cols.find(x=>JSON.stringify(x.path)===JSON.stringify(path));if(!c){c={id:JSON.stringify(path),title:path[path.length-1]||'',path,indexes:[]};cols.push(c)}c.indexes.push(i)}
 const get=(node:any,group:number,measure:number):number|null=>{const vals=node?.values||{},col=cols[group];if(!col)return null;const candidates=measureLeaf?col.indexes.filter(i=>String(leaves[i].path[leaves[i].path.length-1]).toLowerCase()===String(measures[measure]?.displayName).toLowerCase()):col.indexes.map(i=>i*n+measure);
  for(const i of candidates){const v=vals[i];if(typeof v?.value==='number'&&(v.valueSourceIndex===undefined||v.valueSourceIndex===measure))return v.value}return null};
 return {cols,get};
}
