import powerbi from 'powerbi-visuals-api';
import {evaluate,FormulaEnv,Value} from './formula';
import {applyStyle,parseRules,StyleRule} from './rules';
import IVisual = powerbi.extensibility.visual.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;

type Def={title:string;formula:string;format?:string};
type Row={title:string;path:string;depth:number;parent:boolean;key:string;values:any;virtual?:Def};
type Col={title:string;path:string;virtual?:Def};
const parseDefs=(s:string):Def[]=>{try{const x=JSON.parse(s);return Array.isArray(x)?x.filter(z=>z&&typeof z.title==='string'&&typeof z.formula==='string').slice(0,30):[]}catch{return []}};
const norm=(s:string)=>String(s||'').trim().toLowerCase();
export class Visual implements IVisual {
 private root:HTMLElement;private host:any;private collapsed=new Set<string>();private options:VisualUpdateOptions|null=null;private objects:any={};
 constructor(o:VisualConstructorOptions){this.host=o.host;this.root=document.createElement('div');this.root.className='finPivot';o.element.appendChild(this.root)}
 private get(o:string,k:string,d:any):any {const x=this.objects[o];return x&&x[k]!==undefined?x[k]:d}
 private color(o:string,k:string,d:string):string{const x=this.get(o,k,null);return x&&x.solid&&x.solid.color||d}
 public getFormattingModel():any{
  const slice=(objectName:string,propertyName:string,displayName:string,type:string,value:any):any=>({name:propertyName,displayName,control:{type,properties:{descriptor:{objectName,propertyName},value}}});
  const card=(name:string,displayName:string,slices:any[]):any=>({name,displayName,slices});
  return {cards:[
   card('general','General',[slice('general','fontSize','Font size','NumUpDown',this.get('general','fontSize',11)),slice('general','rowHeight','Row height','NumUpDown',this.get('general','rowHeight',22)),slice('general','showGrid','Show grid','ToggleSwitch',this.get('general','showGrid',true)),slice('general','negativeRed','Negative red','ToggleSwitch',this.get('general','negativeRed',true))]),
   card('header','Header',[slice('header','background','Background','ColorPicker',this.color('header','background','#f0f1f5')),slice('header','fontColor','Font color','ColorPicker',this.color('header','fontColor','#1c2654'))]),
   card('rules','Style rules',[slice('rules','definitions','Rules JSON','TextInput',this.get('rules','definitions','[]'))]),
   card('calculatedRows','Calculated rows',[slice('calculatedRows','definitions','Rows JSON','TextInput',this.get('calculatedRows','definitions','[]'))]),
   card('calculatedColumns','Calculated columns',[slice('calculatedColumns','definitions','Columns JSON','TextInput',this.get('calculatedColumns','definitions','[]'))])
  ]};
 }
 public update(o:VisualUpdateOptions):void{
  this.options=o;this.root.innerHTML='';const dv=o.dataViews&&o.dataViews[0],m=dv&&dv.matrix;if(!m){this.root.textContent='Add Rows, Columns and Values to start.';return}
  this.objects=dv.metadata.objects||{};
  const rowDefs=parseDefs(String(this.get('calculatedRows','definitions','[]'))),colDefs=parseDefs(String(this.get('calculatedColumns','definitions','[]')));
  const rules=parseRules(String(this.get('rules','definitions','[]'))),measures=m.valueSources||[];
  const rows:Row[]=[],cols:Col[]=[];
  const visitRows=(nodes:any[],depth:number,path:string,key:string)=>{for(let i=0;i<(nodes||[]).length;i++){const n=nodes[i],title=String(n.value??'Total'),k=key+'/'+i,p=path?path+' / '+title:title;rows.push({title,path:p,depth,parent:!!n.children?.length,key:k,values:n.values||{}});visitRows(n.children||[],depth+1,p,k)}};
  const visitCols=(nodes:any[],path:string)=>{for(const n of nodes||[]){const title=String(n.value??''),p=path?path+' / '+title:title;if(n.children?.length)visitCols(n.children,p);else cols.push({title,path:p})}};
  visitRows(m.rows.root.children||[],0,'','r');visitCols(m.columns.root.children||[],'');if(!cols.length)cols.push({title:'',path:''});
  const sourceRows=rows.slice(),sourceCols=cols.slice();
  const data=new Map<string,Value>();const key=(r:string,c:string,measure:string)=>norm(r)+'\u0001'+norm(c)+'\u0001'+norm(measure);
  const lookup=(r:string,c:string,measure:string):Value=>data.get(key(r,c,measure))??null;
  for(const r of sourceRows)for(let ci=0;ci<sourceCols.length;ci++)for(let mi=0;mi<measures.length;mi++){
   const cell=r.values[ci*measures.length+mi],v=cell&&cell.value;data.set(key(r.title,sourceCols[ci].title,measures[mi].displayName),typeof v==='number'?v:null);
  }
  const env=(r:Row,c:Col,measure:string,value:Value):FormulaEnv=>({rowTitle:r.title,colTitle:c.title,measureTitle:measure,rowPath:r.path,colPath:c.path,value,lookup,rows:sourceRows.map(x=>x.title),columns:sourceCols.map(x=>x.title)});
  const safe=(formula:string,e:FormulaEnv):Value=>{try{return evaluate(formula,e)}catch{return null}};
  // Virtual rows are evaluated sequentially, then virtual columns. No circular references.
  for(const def of rowDefs){if(rows.some(r=>norm(r.title)===norm(def.title)))continue;const r:Row={title:def.title,path:def.title,depth:0,parent:false,key:'virtual/'+rows.length,values:{},virtual:def};for(const c of sourceCols)for(const measure of measures){const v=safe(def.formula,env(r,c,measure.displayName,null));data.set(key(r.title,c.title,measure.displayName),v)}rows.push(r)}
  for(const def of colDefs){if(cols.some(c=>norm(c.title)===norm(def.title)))continue;const c:Col={title:def.title,path:def.title,virtual:def};for(const r of rows)for(const measure of measures){const v=safe(def.formula,env(r,c,measure.displayName,null));data.set(key(r.title,c.title,measure.displayName),v)}cols.push(c)}
  const matches=(rule:StyleRule,e:FormulaEnv):boolean=>!!safe(rule.when,e);
  const style=(el:HTMLElement,target:'row'|'column'|'cell',e:FormulaEnv)=>{for(const rule of rules)if((rule.target||'cell')===target&&matches(rule,e))applyStyle(el,rule)};
  const toolbar=document.createElement('div');toolbar.className='toolbar';for(const [label,expand] of [['Expand all',true],['Collapse all',false]] as const){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{this.collapsed.clear();if(!expand)rows.filter(r=>r.parent).forEach(r=>this.collapsed.add(r.key));this.update(o)};toolbar.appendChild(b)}this.root.appendChild(toolbar);
  const table=document.createElement('table');table.style.fontSize=Math.max(8,Math.min(24,Number(this.get('general','fontSize',11))||11))+'px';const head=document.createElement('thead'),hr=document.createElement('tr');const labelTh=document.createElement('th');labelTh.className='rowhead';labelTh.textContent='Account Description';hr.appendChild(labelTh);
  for(const c of cols)for(const measure of measures){const th=document.createElement('th');th.textContent=(c.path?c.path+' | ':'')+measure.displayName;th.style.background=this.color('header','background','#f0f1f5');th.style.color=this.color('header','fontColor','#1c2654');style(th,'column',env({title:'',path:'',depth:0,parent:false,key:'',values:{}},c,measure.displayName,null));hr.appendChild(th)}head.appendChild(hr);table.appendChild(head);
  const body=document.createElement('tbody');const format=(v:Value,f:string)=>{if(v===null||v===undefined)return '-';if(typeof v!=='number')return String(v);const percent=f==='percent'||f.includes('%');return new Intl.NumberFormat(undefined,{minimumFractionDigits:1,maximumFractionDigits:1}).format(percent?v*100:v)+(percent?'%':'')};
  for(const r of rows){if(!r.virtual&&rows.some(parent=>parent.parent&&this.collapsed.has(parent.key)&&r.key.startsWith(parent.key+'/')))continue;const tr=document.createElement('tr');if(r.parent||r.virtual)tr.className='subtotal';const td=document.createElement('td');td.className='rowhead';td.style.paddingLeft=(8+r.depth*16)+'px';td.style.height=Math.max(18,Math.min(70,Number(this.get('general','rowHeight',22))||22))+'px';if(r.parent){const b=document.createElement('button');b.textContent=this.collapsed.has(r.key)?'▸':'▾';b.onclick=()=>{this.collapsed.has(r.key)?this.collapsed.delete(r.key):this.collapsed.add(r.key);this.update(o)};td.appendChild(b)}td.appendChild(document.createTextNode(r.title));tr.appendChild(td);
   style(tr,'row',env(r,{title:'',path:''},'',null));style(td,'row',env(r,{title:'',path:''},'',null));
   for(const c of cols)for(const measure of measures){const v=lookup(r.title,c.title,measure.displayName),cell=document.createElement('td');const f=r.virtual?.format||c.virtual?.format||measure.format||'';cell.textContent=format(v,f);if(typeof v==='number'&&v<0&&this.get('general','negativeRed',true))cell.classList.add('neg');style(cell,'column',env(r,c,measure.displayName,v));style(cell,'cell',env(r,c,measure.displayName,v));tr.appendChild(cell)}body.appendChild(tr)
  }
  table.appendChild(body);this.root.appendChild(table);if(!this.get('general','showGrid',true))this.root.querySelectorAll('td,th').forEach((el:HTMLElement)=>el.style.borderBottom='none');
 }
}
