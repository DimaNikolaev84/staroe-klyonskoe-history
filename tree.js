'use strict';
const treeView=(()=>{
 const W=248,H=100,step=270,row=168;
 let mode='family',origin,overview,offsetX=0,offsetY=0;
 const folded=new Set();
 const uncertain=t=>t==='work'||t==='hyp'||t==='hypkin';
 const vertical=t=>!t||t==='family'||t==='hyp'||t==='work';
 // Spouse order is independent of the order in which relatives were entered.
 const mothers=new Set(['marfa','ir','mat','anna-prokopievna-oz','epis']);
 const directOrder=new Map();
 function placeDirect(k){
  if(directOrder.has(k))return;
  const parents=direct[5].filter(([,b,t])=>b===k&&vertical(t)).map(([a])=>a);
  // Where both parents are present, follow the order recorded on their union.
  if(parents.length===2&&direct[5].some(([a,b,t])=>t==='marry'&&a===parents[1]&&b===parents[0]))parents.reverse();
  if(k===full.focus||k==='irina-nik')parents.sort((a,b)=>Number(a==='lyubov-lep')-Number(b==='lyubov-lep'));
  for(const a of parents)placeDirect(a);
  directOrder.set(k,directOrder.size);
 }
 placeDirect(full.focus);placeDirect('irina-nik');
 const directCompare=(a,b)=>directOrder.get(a)-directOrder.get(b);
 const parentOrder=(a,b)=>branch===directBranch?directCompare(a,b):Number(mothers.has(a))-Number(mothers.has(b));
 const modes=document.querySelector('.modes');
 function reset(){mode='family';origin=null;folded.clear()}
 modes.onclick=e=>{
  const next=e.target.dataset.mode;
  if(!next)return;
  mode=next;origin=id;zoom=null;draw();
 };
 function lineage(lines,up,start=id){
  const found=new Set([start]);
  for(const key of found)for(const [a,b,t] of lines)
   if(vertical(t)&&key===(up?b:a))found.add(up?a:b);
  return found;
 }
 // Prefer documented paths even when a speculative shortcut exists.
 function pathTo(start,end){
  for(const allow of [false,true]){
   const paths=new Map([[start,[]]]);
   for(const [k,path] of paths){
    if(k===end)return path;
    for(const edge of edges){
     const [a,b,t]=edge;
     if(!allow&&uncertain(t))continue;
     const other=a===k?b:b===k?a:null;
     if(other&&!paths.has(other))paths.set(other,[...path,edge]);
    }
   }
  }
  return null;
 }
 function relationship(path){
  let k=origin;
  const labels=path.map(([a,b,t])=>{
   const down=k===a;k=down?b:a;
   return ({marry:'брак',kin:'родственная связь',hypkin:'возможное родство'}[t]||
    (down?'ребёнок':'родитель')+(t==='family'?' (по семейным сведениям)':uncertain(t)?' (версия)':''));
  });
  const summary=[];
  for(let i=0;i<labels.length;){
   const label=labels[i];
   let end=i+1;
   while(end<labels.length&&labels[end]===label)end++;
   const count=end-i;
   const generations=count+' '+(count<5?'поколения':'поколений');
   summary.push(count===1?label:label==='родитель'?generations+' вверх':label==='ребёнок'?generations+' вниз':label+' × '+count);
   i=end;
  }
  return summary.join(' → ')+' → '+name(id);
 }
 // Rank before folding so siblings remain aligned even if their parents disappear.
 function generations(keys,lines){
  const ranks=new Map();
  for(const root of keys){
   if(ranks.has(root))continue;
   const component=new Map([[root,0]]);
   for(const [k,r] of component){
    for(const [a,b,t] of lines){
     const delta=vertical(t)?1:0;
     if(a===k&&!component.has(b))component.set(b,r+delta);
     if(b===k&&!component.has(a))component.set(a,r-delta);
    }
   }
   const lo=Math.min(...component.values());
   const offset=component.has('alandoz')?(ranks.get('abr')??0):0;
   for(const [k,r] of component)ranks.set(k,r-lo+offset);
  }
  return ranks;
 }
 function layout(keys,lines){
  const order='nik marfa petr ir pp gp eli sta and zot mat ivani kor stabr ivanabr anna-prokopievna-oz alexey-mikhalev sty pavlik yuda ery fed alex aly vikula isai'.split(' ');
  order.push('nefed','stepan-nikitin-oz','mikita-stepanov-oz','efim-stepanov-oz','ivan-stepanov-oz');
  const priority=k=>branch===directBranch?(directOrder.get(k)??Infinity):order.includes(k)?order.indexOf(k):order.length;
  const childrenByParent=new Map();
  for(const [a,b,t] of lines)if(vertical(t)){
   if(!childrenByParent.has(a))childrenByParent.set(a,new Set());
   childrenByParent.get(a).add(b);
  }
  const siblings=(a,b)=>[...childrenByParent.values()].some(set=>set.has(a)&&set.has(b));
  const pos=new Map(),remaining=new Set(keys);
  const family=GROUPS[branch];
  const levels=mode==='family'?generations(family[4].map(n=>n[0]),family[5]):generations(keys,lines);
  const firstLevel=Math.min(...keys.map(k=>levels.get(k)));
  let width=0,height=0,shelfX=0,shelfY=0,shelfH=0;
  while(remaining.size){
   const root=remaining.values().next().value;
   const ranks=new Map([[root,levels.get(root)]]);
   for(const k of ranks.keys()){
    remaining.delete(k);
    for(const [a,b] of lines){
     if(a===k)ranks.set(b,levels.get(b));
     if(b===k)ranks.set(a,levels.get(a));
    }
   }
   const lo=Math.min(...ranks.values()),hi=Math.max(...ranks.values());
   for(let r=hi;r>=lo;r--){
    const level=keys.filter(k=>ranks.get(k)===r).sort((a,b)=>priority(a)-priority(b));
    const groups=[];
    for(const k of level){
     const group=groups.find(g=>lines.some(([a,b,t])=>t==='marry'&&
      ((a===k&&g.includes(b))||(b===k&&g.includes(a)))));
     if(group)group.push(k);else groups.push([k]);
    }
    // Keep siblings and spouses together. Only the space between households can grow.
    const blocks=[];
    let previous,cursor=0;
    for(const group of groups){
     group.sort(parentOrder);
     const first=group[0];
     const sibling=previous&&siblings(previous,first);
     const kin=lines.some(([a,b,t])=>t==='kin'&&[a,b].includes(first)&&[a,b].includes(previous));
     if(previous)cursor+=sibling?W+18:step+(kin?48:12);
     if(!sibling)blocks.push({points:[],sum:0,count:0});
     const block=blocks.at(-1);
     const destinations=group.flatMap(k=>[...(childrenByParent.get(k)||[])].map(child=>pos.get(child)));
     const xs=destinations.map(p=>p.x);
     if(xs.length){
      const target=(Math.min(...xs)+Math.max(...xs))/2;
      block.sum+=target-cursor-(group.length-1)*step/2;
      block.count++;
     }
     for(const [i,k] of group.entries()){
      if(i)cursor+=step;
      const point={x:cursor,y:(r-lo)*row};
      block.points.push(point);
      pos.set(k,point);
      previous=k;
     }
    }
    // Each block already includes its minimum gaps. Nondecreasing horizontal
    // shifts keep blocks apart while minimising total squared centring error.
    const pools=[];
    for(const block of blocks){
     if(!block.count)continue;
     pools.push({first:block,sum:block.sum,count:block.count});
     while(pools.length>1){
      const a=pools.at(-2),b=pools.at(-1);
      if(a.sum/a.count<=b.sum/b.count)break;
      a.sum+=b.sum;a.count+=b.count;
      pools.pop();
     }
    }
    let shift=pools.length?pools[0].sum/pools[0].count:0;
    for(const block of blocks){
     if(pools[0]?.first===block){
      const pool=pools.shift();
      shift=pool.sum/pool.count;
     }
     for(const point of block.points)point.x+=shift;
    }
   }
   const xs=[...ranks.keys()].map(k=>pos.get(k).x);
   const left=Math.min(...xs),right=Math.max(...xs)+W;
   const offset=(lo-firstLevel)*row;
   const blockW=right-left+48,blockH=offset+(hi-lo)*row+H+40;
   if(branch===allBranch&&shelfX&&shelfX+blockW>9000){shelfY+=shelfH+80;shelfX=0;shelfH=0;}
   for(const k of ranks.keys()){
    pos.get(k).x+=shelfX-left+24;
    pos.get(k).y+=shelfY+offset;
   }
   shelfX+=blockW;shelfH=Math.max(shelfH,blockH);
   width=Math.max(width,shelfX);height=Math.max(height,shelfY+blockH);
  }
  // Lay out the proposed branch consistently in both family views.
  const nikita=pos.get('mikita-stepanov-oz'), elder=pos.get('stenka-oz');
  const sons=['nefed','stepan-nikitin-oz'].map(k=>pos.get(k)).filter(Boolean);
  if(mode==='family'&&branch!==directBranch&&nikita&&sons.length){
   function align(point,x){
    const level=[...pos.values()].filter(p=>p.y===point.y).sort((a,b)=>a.x-b.x);
    const i=level.indexOf(point),gap=W+18;
    point.x=x;
    for(let j=i-1;j>=0;j--)level[j].x=Math.min(level[j].x,level[j+1].x-gap);
    for(let j=i+1;j<level.length;j++)level[j].x=Math.max(level[j].x,level[j-1].x+gap);
   }
   align(nikita,Math.min(...sons.map(p=>p.x))-52);
   if(elder)align(elder,nikita.x);
   const delta=Math.max(0,24-Math.min(...[...pos.values()].map(p=>p.x)));
   for(const p of pos.values())p.x+=delta;
   width=Math.max(width+delta,...[...pos.values()].map(p=>p.x+W+24));
  }
  // Keep the two 1650–1652 household heads on the same row without adding a family link.
  const lepikhov=pos.get('sty'), omelyan=pos.get('omelyan-oz');
  if(mode==='family'&&lepikhov&&omelyan&&lepikhov.y!==omelyan.y){
   const cousin=pos.get('pavlik');
   const heads=cousin?.y===lepikhov.y?[lepikhov,cousin]:[lepikhov];
   const occupied=[...pos.values()].filter(p=>p.y===omelyan.y).sort((a,b)=>a.x-b.x);
   const gap=W+18;
   let x=Math.max(24,lepikhov.x);
   for(const p of occupied){
    if(x+(heads.length-1)*gap+W+18<=p.x)break;
    if(x<p.x+gap)x=p.x+gap;
   }
   for(const [i,p] of heads.entries()){p.x=x+i*gap;p.y=omelyan.y;}
   width=Math.max(width,x+(heads.length-1)*gap+W+24);
  }
  const header=pos.has('alandoz')&&pos.has('abr')?40:0;
  for(const p of pos.values())p.y+=20+header;
  height+=header;
  return {pos,width,height};
 }
 function foldControl(k){
  if(mode!=='family'||!GROUPS[branch][5].some(([,child,t])=>child===k&&vertical(t)))return '';
  const label=(folded.has(k)?'Развернуть':'Свернуть')+' предков · '+name(k);
  return '<g data-fold="'+k+'" tabindex="0" role="button" class="fold" aria-label="'+esc(label)+'" aria-expanded="'+!folded.has(k)+'" transform="translate(224 0)"><title>'+esc(label)+'</title><circle r="16"/><path d="M-6 0H6'+(folded.has(k)?'M0 -6V6':'')+'"/></g>';
 }
 function toggleFold(e){
  const button=e.target.closest('[data-fold]');
  if(!button)return;
  e.preventDefault();e.stopPropagation();
  const key=button.dataset.fold;
  if(folded.has(key))folded.delete(key);else folded.add(key);
  select(key,branch,false);
  if(e.type==='keydown')canvas.querySelector('[data-fold="'+key+'"]')?.focus({preventScroll:true});
 }
 canvas.addEventListener('click',toggleFold);
 canvas.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key))toggleFold(e)});
 function attrs(k,cls){
  return 'class="'+cls+(k===id?' active':'')+'" role="button" aria-pressed="'+(k===id)+'" aria-label="'+esc(name(k)+' · '+chartYears(k))+'" tabindex="0" data-id="'+k+'"';
 }
 function card(n,p,onDirectLine){
  const [k,,,first,last]=n;
  const photo=portraitThumb(k),space=photo?156:228;
  function label(value,y,cls,size){
   const fit=value.length*size>space?' textLength="'+space+'" lengthAdjust="spacingAndGlyphs"':'';
   return '<text text-anchor="middle" x="'+(photo?155:124)+'" y="'+y+'" class="'+cls+'"'+fit+'>'+esc(value)+'</text>';
  }
  return '<g transform="translate('+p.x+' '+p.y+')" '+attrs(k,'person'+(onDirectLine?' direct-line':''))+'><rect class="person-hit" pointer-events="all" width="'+W+'" height="'+H+'" rx="13"/>'+
   (photo?'<image x="10" y="12" width="54" height="76" preserveAspectRatio="xMidYMid slice" style="clip-path:ellipse(50% 50% at 50% 50%)" href="'+photo+'"/>':'')+
   label(last.toUpperCase(),26,'family',10)+label(first,54,'given',10)+label(chartYears(k),81,'meta',7.6)+'</g>'+ '<g transform="translate('+p.x+' '+p.y+')">'+foldControl(k)+'</g>';
 }
 function diagram(nodes,lines){
  const model=layout(nodes.map(n=>n[0]),lines),{pos}=model;
  // Dotted hypotheses stay visible but never extend the automatic direct highlight.
  const recordedLines=lines.filter(([, ,t])=>!uncertain(t));
  const ancestors=lineage(recordedLines,true);
  const descendants=lineage(recordedLines,false);
  const directCards=new Set([...ancestors,...descendants]);
  // Visually include each spouse but do not traverse their branch.
  const cardsOnLine=new Set(directCards);
  for(const [a,b,t] of lines){
   if(t!=='marry')continue;
   if(directCards.has(a))cardsOnLine.add(b);
   if(directCards.has(b))cardsOnLine.add(a);
  }
  // Vassa is shown as Emelyan's spouse, not as a member of this direct line.
  if(id!=='ged-513')cardsOnLine.delete('ged-513');
  const directEdge=(parent,child)=>
   (ancestors.has(parent)&&ancestors.has(child))||
   (descendants.has(parent)&&descendants.has(child));
  let svg='';
  if(pos.has('alandoz')&&pos.has('abr')){
   const p=pos.get('alandoz');
   svg+='<text x="'+(p.x+W/2)+'" y="'+(p.y-21)+'" text-anchor="middle" fill="#79542b" font-size="13" style="paint-order:stroke;stroke:#f0f1e8;stroke-width:5">Двор № 23 · связь с семьёй Ирины не установлена</text>';
  }
  // Each child has one incoming curve. Couples share a stem at their marriage line.
  const parents=new Map(),unions=new Map();
  const pair=(a,b)=>[a,b].sort().join('|');
  const edge=(d,type,lit)=>'<path class="edge '+(type||'')+(lit?' highlight':'')+'" d="'+d+'"/>';
  for(const [a,b,t] of lines){
   if(vertical(t)){
    if(!parents.has(b))parents.set(b,[]);
    parents.get(b).push([a,t]);
    continue;
   }
   const A=pos.get(a),B=pos.get(b);
   if(t==='hypkin'){
    const left=A.x+W/2,right=B.x+W/2,y=A.y+H/2,v=B.y+H/2;
    svg+=edge('M'+left+' '+y+'L'+right+' '+v,t,mode==='path');continue;
   }
   const left=Math.min(A.x,B.x)+W,right=Math.max(A.x,B.x),y=A.y+H/2;
   svg+=edge('M'+left+' '+y+'H'+right,t,mode==='path');
   if(t==='marry')unions.set(pair(a,b),{x:(left+right)/2,y,children:[]});
   if(t==='kin')svg+='<text x="'+(left+right)/2+'" y="'+(y-10)+'" text-anchor="middle" font-size="12" fill="#435e69">родня</text>';
  }
  function curve(x,y,child,type,lit){
   const end=pos.get(child),u=end.x+W/2,v=end.y;
   const bend=(v-y)*.65;
   return edge('M'+x+' '+y+' C'+x+' '+(y+bend)+' '+u+' '+(v-bend)+' '+u+' '+v,type,lit);
  }
  for(const [child,links] of parents){
   const union=links.length===2&&unions.get(pair(links[0][0],links[1][0]));
   const lit=mode==='path'||links.some(([parent])=>directEdge(parent,child));
   if(union){
    // A missing type and an empty type both mean a recorded link.
    // The junction reflects the least certain of the two parentage links.
    const types=links.map(([,t])=>t||'');
    const type=types.includes('hyp')?'hyp':types.includes('work')?'work':types.includes('family')?'family':'';
    union.children.push({child,type,lit:lit&&!uncertain(type)});
   }else{
    for(const [parent,type] of links){
     const p=pos.get(parent);
     svg+=curve(p.x+W/2,p.y+H,child,type,mode==='path'||directEdge(parent,child));
    }
   }
  }
  for(const {x,y,children} of unions.values()){
   if(!children.length)continue;
   const fork=y+H/2+5;
   svg+=edge('M'+x+' '+y+'V'+fork,'stem',children.some(c=>c.lit));
   svg+='<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="#b88a47"/>';
   for(const c of children){
    const caption=uncertain(c.type)?'<title>Связь с одним или обоими родителями требует подтверждения</title>':'';
    svg+='<g data-union-child="'+c.child+'" data-union-confidence="'+(c.type||'recorded')+'">'+caption+curve(x,fork,c.child,c.type,c.lit)+'</g>';
   }
  }
  model.svg=svg+nodes.map(n=>card(n,pos.get(n[0]),cardsOnLine.has(n[0]))).join('');
  return model;
 }
 // Divide the available arc among recorded ancestors only.
 function fan(lines){
  const sectors=[];
  function visit(key,a,b,depth,seen){
   const parents=lines.filter(([p,c,t])=>c===key&&vertical(t)&&!seen.has(p)).sort(([a],[b])=>parentOrder(a,b));
   const span=(b-a)/parents.length;
   parents.forEach(([p,,t],i)=>{
    const start=a+i*span,end=start+span;
    sectors.push({p,start,end,depth,t});
    visit(p,start,end,depth+1,new Set([...seen,p]));
   });
  }
  visit(id,-Math.PI/2,Math.PI/2,1,new Set([id]));
  const radius=144+Math.max(0,...sectors.map(s=>s.depth))*78;
  const point=(r,a)=>[radius+r*Math.sin(a),radius-r*Math.cos(a)].join(' ');
  let svg='';
  for(const {p,start,end,depth,t} of sectors){
   const outer=124+depth*78,inner=outer-78,m=(start+end)/2;
   const d='M'+point(inner,start)+'L'+point(outer,start)+'A'+outer+' '+outer+' 0 0 1 '+point(outer,end)+'L'+point(inner,end)+'A'+inner+' '+inner+' 0 0 0 '+point(inner,start)+'Z';
   const n=people.get(p).n;
   const width=Math.min(260,2*inner*Math.sin((end-start)/2)-14);
   const size=Math.max(9,Math.min(depth===1?14:16,width/(Math.max(n[3].length,n[4].length+2,years(p).length*.85)*.60)));
   svg+='<g '+attrs(p,'sector')+'><title>'+esc(name(p)+' · '+years(p))+(t==='family'?' · по семейным сведениям':t?' · версия':'')+'</title><path d="'+d+'" fill="hsl('+(m<0?153:39)+' 32% '+(92-depth%5*5)+'%)" class="'+(t==='family'?'family-link':t||'')+'"/>'+
    '<text transform="translate('+point(outer-39,m)+') rotate('+(m*180/Math.PI)+')" text-anchor="middle" font-size="'+size+'"><tspan x="0" y="-14">'+esc(n[3])+'</tspan><tspan x="0" dy="1.2em">'+esc(n[4])+(t?' ?':'')+'</tspan><tspan x="0" dy="1.32em" font-family="Arial" font-size=".84em">'+years(p)+'</tspan></text></g>';
  }
  const left=Math.max(144,...sectors.map(s=>-(144+s.depth*78)*Math.sin(s.start)));
  const right=Math.max(144,...sectors.map(s=>(144+s.depth*78)*Math.sin(s.end)));
  const top=Math.max(144,...sectors.map(s=>(144+s.depth*78)*Math.cos(Math.max(s.start,Math.min(0,s.end)))));
  const pos=new Map([[id,{x:left-W/2,y:top-H/2}]]);
  svg='<g transform="translate('+(left-radius)+' '+(top-radius)+')">'+svg+'</g>';
  return {svg:svg+card(people.get(id).n,pos.get(id),false),pos,width:left+right,height:top+70};
 }
 // Unconnected research lines remain available in their surname tabs and profiles.
 const mainFamily=new Set([full.focus]);
 for(const k of mainFamily)for(const [a,b] of GROUPS[allBranch][5]){
  if(k===a)mainFamily.add(b);
  if(k===b)mainFamily.add(a);
 }
 let previous;
 function draw(fit=false,anchor=null){
  if(previous!==id&&mode!=='family')zoom=null;
  previous=id;
  const [,title,,,members,links]=GROUPS[branch];
  let nodes=members,lines=links,message='';
  if(mode==='family'&&['omelyan-oz','ofonka-oz','mikifor-oz','stenka-oz'].includes(id)){
   message='Клённая Поляна · 1650–1652 годы. Возможная связь с Нефёдом отмечена пунктиром.';
  }
  if(mode==='family'&&['nefed',mikitaKey,'stepan-nikitin-oz'].includes(id)){
    message="Клёнское · Степан записан с отчеством Никитин. Его связь с Микитой Степановым и возможное братство с Нефёдом пока не доказаны. Пунктир означает гипотезу.";
   }
   if(mode==='family'&&household23.has(id)){
   message='Ожерельевы · двор № 23 в 1834 году. Связь с семьёй Ирины не установлена.';
  }
  if(mode==='family'&&folded.size){
   const hidden=new Set();
   for(const k of folded)for(const ancestor of lineage(links,true,k))if(ancestor!==k)hidden.add(ancestor);
   if(hidden.has(id)){folded.clear();hidden.clear()}
   nodes=members.filter(n=>!hidden.has(n[0]));
   lines=links.filter(([a,b])=>!hidden.has(a)&&!hidden.has(b));
  }
  if(mode==='family'&&branch===allBranch){
   nodes=nodes.filter(n=>mainFamily.has(n[0]));
   lines=lines.filter(([a,b])=>mainFamily.has(a)&&mainFamily.has(b));
  }
  if(mode==='up'||mode==='down'||mode==='fan'){
   const filter=lineage(edges,mode!=='down');
   nodes=[...filter].map(k=>people.get(k).n);
   lines=edges.filter(([a,b,t])=>filter.has(a)&&filter.has(b)&&(vertical(t)||t==='marry'));
   if(nodes.length===1)message=mode==='down'?'Потомки пока не указаны':'Предки пока не указаны';
  }
  if(mode==='path'){
   const path=pathTo(origin,id);
   message=name(origin)+' · '+(!path?'Связь не найдена':path.length?relationship(path):'Выберите второго человека на схеме или через поиск');
   if(path?.length){
    lines=path;
    nodes=[...new Set(path.flatMap(([a,b])=>[a,b]))].map(k=>people.get(k).n);
   }
  }
  modes.hidden=branch===directBranch;
  for(const b of modes.children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
  $('hint').hidden=!message;$('hint').textContent=message;
  $('board').classList.toggle('fan',mode==='fan');
  const model=mode==='fan'?fan(lines):diagram(nodes,lines);
  const {width:w,height:h,pos,svg}=model;
  const cw=canvas.clientWidth,ch=canvas.clientHeight;
  const scale=Math.min((cw-6)/w,(ch-6)/h,1.35);
  if(fit||zoom===null&&mode==='fan')zoom=scale;
  const couple=mode==='family'&&(branch===0||branch===allBranch)&&['ir','petr','pp','gp'].includes(id)&&pos.has('ir')&&pos.has('petr');
  const span=pair=>Math.abs(pos.get(pair[1]).x-pos.get(pair[0]).x)+W;
  const pair=['petr','ir'];
  if(zoom===null&&couple){
   zoom=Math.min(1,Math.max(.66,(cw-30)/span(pair)));
  }
  if(zoom===null)zoom=Math.min(1,Math.max(.78,(cw-16)/Math.min(w,820)));
  const px=Math.max(0,(cw-w*zoom)/2),py=Math.max(0,(ch-h*zoom)/2);
  offsetX=px;offsetY=py;
  canvas.innerHTML='<svg width="'+(w*zoom+2*px)+'" height="'+(h*zoom+2*py)+'" aria-label="'+esc(title)+'"><g transform="translate('+px+' '+py+') scale('+zoom+')">'+svg+'</g></svg>';
  $('reset').textContent=Math.round(zoom*100)+'%';
  const n=pos.get(id)||pos.get(full.focus)||pos.values().next().value;
  // Keep the selected person's siblings in view whenever the row fits.
  const relatives=new Set([id]);
  const parents=new Set(lines.filter(([,b,t])=>b===id&&vertical(t)).map(([a])=>a));
  for(const [a,b,t] of lines){
   if(parents.has(a)&&vertical(t))relatives.add(b);
   if(t==='marry'&&(a===id||b===id))relatives.add(a===id?b:a);
  }
  const xs=[...relatives].filter(k=>pos.has(k)).map(k=>pos.get(k).x);
  const left=xs.length?Math.min(...xs):n.x,right=xs.length?Math.max(...xs):n.x;
  const focus=zoom*(right-left+W)<=cw-4?(left+right)/2:
   couple&&zoom*span(pair)<=cw?(pos.get(pair[0]).x+pos.get(pair[1]).x)/2:n.x;
  if(anchor)canvas.scrollTo(px+anchor.x*zoom-anchor.mx,py+anchor.y*zoom-anchor.my);
  else canvas.scrollTo(px+(focus+W/2)*zoom-cw/2,py+(n.y+H/2)*zoom-ch/2);
  const mini=$('mini');
  mini.hidden=mode==='fan'||zoom<=scale||cw<620;
  overview=null;
  if(!mini.hidden){
   const s=Math.min(100/w,38/h);
   mini.innerHTML='<svg width="'+w*s+'" height="'+h*s+'" viewBox="0 0 '+w+' '+h+'">'+[...pos].map(([k,p])=>'<rect x="'+p.x+'" y="'+p.y+'" width="'+W+'" height="'+H+'" fill="'+(k===id?'#a7601e':'#749183')+'"/>').join('')+'<rect fill="#24644922" stroke="#174c3d" stroke-width="'+1.5/s+'"/></svg>';
   const viewport=mini.firstChild.lastChild;
   overview=()=>{
    viewport.setAttribute('x',Math.max(0,(canvas.scrollLeft-px)/zoom));
    viewport.setAttribute('y',Math.max(0,(canvas.scrollTop-py)/zoom));
    viewport.setAttribute('width',Math.min(w,cw/zoom));
    viewport.setAttribute('height',Math.min(h,ch/zoom));
   };
   overview();
   mini.onclick=e=>{
    const r=mini.firstChild.getBoundingClientRect();
    canvas.scrollTo(e.detail?(e.clientX-r.left)/s*zoom+px-cw/2:n.x*zoom+px+(W*zoom-cw)/2,
     e.detail?(e.clientY-r.top)/s*zoom+py-ch/2:n.y*zoom+py+(H*zoom-ch)/2);
   };
  }
 }
 canvas.addEventListener('wheel',e=>{
  if(!e.metaKey||!e.cancelable||!e.deltaY||!zoom||!canvas.firstElementChild)return;
  e.preventDefault();
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
  const next=Math.max(Math.min(.15,zoom),Math.min(2,zoom*Math.exp(-Math.max(-120,Math.min(120,delta))*.0025)));
  if(next===zoom)return;
  const bounds=canvas.getBoundingClientRect();
  const mx=e.clientX-bounds.left-canvas.clientLeft,my=e.clientY-bounds.top-canvas.clientTop;
  const x=(canvas.scrollLeft+mx-offsetX)/zoom,y=(canvas.scrollTop+my-offsetY)/zoom;
  zoom=next;
  draw(false,{x,y,mx,my});
 },{passive:false});
 canvas.addEventListener('scroll',()=>overview?.());
 return {draw,reset,showDetails:()=>mode==='family'};
})();
render();


