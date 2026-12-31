export interface ColumnGroup { key:string; path:string[]; cells:{index:number;measure:number}[] }
export interface MatrixMapping { groups:ColumnGroup[]; getValue:(row:any,group:number,measure:number)=>number|null; diagnostics:string[] }
/** Handles both matrix shapes: one leaf per measure or one leaf per column group. */
export function mapMatrix(matrix:any):MatrixMapping {
 const measures=matrix.valueSources||[], mcount=Math.max(1,measures.length);
 const leaves:{path:string[];node:any}[]=[];
 const visit=(nodes:any[],path:string[])=>{for(const n of nodes||[]){const p=path.concat(String(n.value??''));if(n.children?.length)visit(n.children,p);else leaves.push({path:p,node:n})}};
 visit(matrix.columns?.root?.children||[],[]);
 if(!leaves.length)leaves.push({path:[],node:matrix.columns?.root||{}});
 const diagnostics:string[]=[];
 const rows:any[]=[];const walk=(nodes:any[])=>{for(const n of nodes||[]){rows.push(n);walk(n.children||[])}};walk(matrix.rows?.root?.children||[]);
 const sample=rows.find(n=>n.values&&Object.keys(n.values).length>0);
 const sampleValues=sample?.values||{};const keys=Object.keys(sampleValues).map(Number).filter(Number.isFinite).sort((a,b)=>a-b);
 const isMeasureLeaf=leaves.length>1&&mcount>1&&leaves.length%mcount===0&&(
  leaves.some(l=>l.node?.levelValues?.some((v:any)=>v?.valueSourceIndex!==undefined)) ||
  (leaves.length===keys.length&&leaves.some(l=>measures.some((m:any)=>String(l.path[l.path.length-1]).toLowerCase()===String(m.displayName).toLowerCase())))
 );
 const groups:ColumnGroup[]=[];const index=new Map<string,ColumnGroup>();
 for(let i=0;i<leaves.length;i++){
  const leaf=leaves[i],last=leaf.path[leaf.path.length-1]||'';
  const measureMatch=measures.findIndex((m:any)=>String(m.displayName).toLowerCase()===last.toLowerCase());
  const path=isMeasureLeaf?leaf.path.slice(0,-1):leaf.path;
  const groupKey=JSON.stringify(path);let g=index.get(groupKey);if(!g){g={key:groupKey,path,cells:[]};index.set(groupKey,g);groups.push(g)}
  const measure=isMeasureLeaf?(measureMatch>=0?measureMatch:i%mcount):0;
  g.cells.push({index:i,measure});
 }
 const getValue=(row:any,group:number,measure:number):number|null=>{
  const vals=row?.values||{},g=groups[group];if(!g)return null;
  // Power BI matrix may flatten measure leaves, or keep measures within each column leaf.
  const slots=isMeasureLeaf?g.cells.filter(c=>c.measure===measure).map(c=>c.index):g.cells.flatMap(c=>[c.index*mcount+measure,c.index]);
  for(const slot of slots){const cell=vals[slot];if(cell&&cell.valueSourceIndex!==undefined&&cell.valueSourceIndex!==measure)continue;if(typeof cell?.value==='number')return cell.value;}
  // Fallback: select by source index inside the appropriate column block.
  const ordered=Object.keys(vals).map(Number).filter(Number.isFinite).sort((a,b)=>a-b);
  const block=ordered.slice(group*mcount,(group+1)*mcount);
  for(const slot of block){const cell=vals[slot];if(cell?.valueSourceIndex===measure&&typeof cell.value==='number')return cell.value}
  return null;
 };
 if(!sample)diagnostics.push('No matrix row values supplied.');
 if(isMeasureLeaf)diagnostics.push('Measure-leaf column layout detected.');
 else diagnostics.push('Column-group layout detected.');
 return {groups,getValue,diagnostics};
}
