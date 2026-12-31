export type Group={path:string[];indexes:number[]};
export function mapMatrix(m:any){
 const sources=m.valueSources||[],count=Math.max(1,sources.length),leaves:{path:string[];node:any}[]=[];
 const visit=(nodes:any[],path:string[])=>{for(const n of nodes||[]){const next=[...path,String(n.value??'')];if(n.children?.length)visit(n.children,next);else leaves.push({path:next,node:n})}};
 visit(m.columns?.root?.children||[],[]);if(!leaves.length)leaves.push({path:[],node:m.columns?.root});
 const measureLeaf=leaves.length>1&&count>1&&leaves.length%count===0&&leaves.some(l=>sources.some((s:any)=>String(s.displayName).toLowerCase()===String(l.path[l.path.length-1]).toLowerCase()));
 const groups:Group[]=[];for(let i=0;i<leaves.length;i++){const path=measureLeaf?leaves[i].path.slice(0,-1):leaves[i].path;let group=groups.find(g=>JSON.stringify(g.path)===JSON.stringify(path));if(!group){group={path,indexes:[]};groups.push(group)}group.indexes.push(i)}
 const get=(row:any,gi:number,mi:number):number|null=>{const values=row.values||{},g=groups[gi];if(!g)return null;const candidates=measureLeaf?g.indexes.filter(i=>{const name=leaves[i].path.at(-1);return String(name).toLowerCase()===String(sources[mi]?.displayName).toLowerCase()}):g.indexes.map(i=>i*count+mi);
  for(const i of candidates){const v=values[i];if(typeof v?.value==='number'&&(v.valueSourceIndex===undefined||v.valueSourceIndex===mi))return v.value}
  return null};
 return {groups,get};
}
