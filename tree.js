'use strict';
const treeView=(()=>{
 const W=248,H=100,step=274,row=154;
 let mode='family',origin,overview;
 const folded=new Set();
 const uncertain=t=>t==='work'||t==='hyp';
 const vertical=t=>!t||uncertain(t);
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
   return ({marry:'брак',kin:'родственная связь',brother:'братья по семейным сведениям'}[t]||
    (down?'ребёнок':'родитель')+(uncertain(t)?' (версия)':''));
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
 // Assign generation numbers within each connected component. Keep couples
 // together and centre each group of parents over their children.
 function layout(keys,lines){
  const order='nik marfa petr ir pp gp eli mat zot sta and ivani alexey-mikhalev ivanabr anna-prokopievna-oz sty pavlik yuda ery fed alex aly vikula isai'.split(' ');
  const priority=k=>order.includes(k)?order.indexOf(k):order.length;
  const pos=new Map(),remaining=new Set(keys);
  let width=0,height=0;
  while(remaining.size){
   const ranks=new Map([[remaining.values().next().value,0]]);
   for(const [k,r] of ranks){
    remaining.delete(k);
    for(const [a,b,t] of lines){
     const delta=vertical(t)?1:0;
     if(a===k&&!ranks.has(b))ranks.set(b,r+delta);
     if(b===k&&!ranks.has(a))ranks.set(a,r-delta);
    }
   }
   const lo=Math.min(...ranks.values()),hi=Math.max(...ranks.values());
   let left=Infinity,right=-Infinity;
   for(let r=hi;r>=lo;r--){
    const level=keys.filter(k=>ranks.get(k)===r).sort((a,b)=>priority(a)-priority(b));
    const groups=[];
    for(const k of level){
     const group=groups.find(g=>lines.some(([a,b,t])=>!vertical(t)&&
      ((a===k&&g.includes(b))||(b===k&&g.includes(a)))));
     if(group)group.push(k);else groups.push([k]);
    }
    let cursor=-Infinity;
    for(const group of groups){
     const children=lines.filter(([a,b,t])=>vertical(t)&&group.includes(a)&&pos.has(b)).map(([,b])=>pos.get(b).x);
     const target=children.length?(Math.min(...children)+Math.max(...children))/2:0;
     let x=Math.max(cursor,target-(group.length-1)*step/2);
     for(const k of group){
      pos.set(k,{x,y:(r-lo)*row});
      left=Math.min(left,x);right=Math.max(right,x+W);
      x+=lines.some(([a,b,t])=>(t==='brother'||t==='kin')&&group.includes(a)&&group.includes(b))?step+48:step;
     }
     cursor=x+12;
    }
   }
   // The 1834 household is an independent component beside the later family.
   const offset=ranks.has('alandoz')&&!ranks.has('abr')?(pos.get('abr')?.y??0):0;
   for(const k of ranks.keys()){
    pos.get(k).x+=width-left+24;
    pos.get(k).y+=offset;
   }
   width+=right-left+48;height=Math.max(height,offset+(hi-lo)*row+H+40);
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
  return 'class="'+cls+(k===id?' active':'')+'" role="button" aria-pressed="'+(k===id)+'" aria-label="'+esc(name(k)+' · '+years(k))+'" tabindex="0" data-id="'+k+'"';
 }
 function card(n,p,ancestor){
  const [k,,,first,last]=n;
  const photo=portraits[k],space=photo?168:228;
  function label(value,y,cls,size){
   const fit=value.length*size>space?' textLength="'+space+'" lengthAdjust="spacingAndGlyphs"':'';
   return '<text text-anchor="middle" x="'+(photo?155:124)+'" y="'+y+'" class="'+cls+'"'+fit+'>'+esc(value)+'</text>';
  }
  return '<g transform="translate('+p.x+' '+p.y+')" '+attrs(k,'person'+(ancestor?' ancestor':''))+'><rect width="'+W+'" height="'+H+'" rx="13"/>'+
   (photo?'<image x="10" y="12" width="54" height="76" preserveAspectRatio="xMidYMid slice" style="clip-path:ellipse(50% 50% at 50% 50%)" href="portraits-restored/'+k+'-original.jpg"/>':'')+
   label(last.toUpperCase(),26,'family',10)+label(first,54,'given',10)+label(years(k),81,'meta',7.6)+'</g>'+ '<g transform="translate('+p.x+' '+p.y+')">'+foldControl(k)+'</g>';
 }
 function diagram(nodes,lines){
  const model=layout(nodes.map(n=>n[0]),lines),{pos}=model;
  const ancestors=lineage(lines,true);
  let svg='';
  if(pos.has('alandoz')&&pos.has('abr')){
   const p=pos.get('alandoz');
   svg+='<text x="'+(p.x+W/2)+'" y="'+(p.y-21)+'" text-anchor="middle" fill="#79542b" font-size="13" style="paint-order:stroke;stroke:#f0f1e8;stroke-width:5">Двор № 23 · связь с семьёй Ирины не установлена</text>';
  }
  // Route families on separate tracks so unrelated branches never share a horizontal line.
  const tracks=new Map();
  for(const [a,b,t] of lines){
   if(!vertical(t))continue;
   const y=pos.get(a).y;
   if(!tracks.has(y))tracks.set(y,new Set());
   tracks.get(y).add(a+(uncertain(t)?'?' : ''));
  }
  for(const [a,b,t] of lines){
   const A=pos.get(a),B=pos.get(b),x=A.x+W/2,u=B.x+W/2,y=A.y+H,v=B.y;
   const track=[...(tracks.get(A.y)||[])];
   const mid=y+(v-y)*(track.indexOf(a+(uncertain(t)?'?' : ''))+1)/(track.length+1);
   const d=vertical(t)?'M'+x+' '+y+'V'+mid+'H'+u+'V'+v:
    'M'+(Math.min(x,u)+W/2)+' '+(y-H/2)+'H'+(Math.max(x,u)-W/2);
   svg+='<path class="edge '+(t||'')+((mode==='path'||ancestors.has(a)&&ancestors.has(b))?' highlight':'')+'" d="'+d+'"/>';
   if(t==='brother'||t==='kin')svg+='<text x="'+(x+u)/2+'" y="'+(y-12)+'" text-anchor="middle" font-size="12" fill="#435e69">'+(t==='brother'?'братья':'родня')+'</text>';
  }
  model.svg=svg+nodes.map(n=>card(n,pos.get(n[0]),ancestors.has(n[0]))).join('');
  return model;
 }
 // Divide the available arc among recorded ancestors only.
 function fan(lines){
  const sectors=[];
  function visit(key,a,b,depth,seen){
   const parents=lines.filter(([p,c,t])=>c===key&&vertical(t)&&!seen.has(p));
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
   svg+='<g '+attrs(p,'sector')+'><title>'+esc(name(p)+' · '+years(p))+(t?' · версия':'')+'</title><path d="'+d+'" fill="hsl('+(m<0?153:39)+' 32% '+(92-depth%5*5)+'%)" class="'+(t||'')+'"/>'+
    '<text transform="translate('+point(outer-39,m)+') rotate('+(m*180/Math.PI)+')" text-anchor="middle" font-size="'+size+'"><tspan x="0" y="-14">'+esc(n[3])+'</tspan><tspan x="0" dy="1.2em">'+esc(n[4])+(t?' ?':'')+'</tspan><tspan x="0" dy="1.32em" font-family="Arial" font-size=".84em">'+years(p)+'</tspan></text></g>';
  }
  const left=Math.max(144,...sectors.map(s=>-(144+s.depth*78)*Math.sin(s.start)));
  const right=Math.max(144,...sectors.map(s=>(144+s.depth*78)*Math.sin(s.end)));
  const top=Math.max(144,...sectors.map(s=>(144+s.depth*78)*Math.cos(Math.max(s.start,Math.min(0,s.end)))));
  const pos=new Map([[id,{x:left-W/2,y:top-H/2}]]);
  svg='<g transform="translate('+(left-radius)+' '+(top-radius)+')">'+svg+'</g>';
  return {svg:svg+card(people.get(id).n,pos.get(id),false),pos,width:left+right,height:top+70};
 }
 let previous;
 function draw(fit=false){
  if(previous!==id&&mode!=='family')zoom=null;
  previous=id;
  const [,title,,,members,links]=GROUPS[branch];
  let nodes=members,lines=links,message='';
  if(mode==='family'&&['omelyan-oz','ofonka-oz','mikifor-oz','stenka-oz'].includes(id)){
   message='Клённая Поляна · 1650–1652 годы. Связь семьи Омельяна с Нефёдом не установлена.';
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
  for(const b of modes.children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
  $('hint').hidden=!message;$('hint').textContent=message;
  $('board').classList.toggle('fan',mode==='fan');
  const model=mode==='fan'?fan(lines):diagram(nodes,lines);
  const {width:w,height:h,pos,svg}=model;
  const cw=canvas.clientWidth,ch=canvas.clientHeight;
  const scale=Math.min((cw-6)/w,(ch-6)/h,1.35);
  if(fit||zoom===null&&mode==='fan')zoom=scale;
  const couple=mode==='family'&&branch===0&&['ir','petr','pp'].includes(id);
  if(zoom===null&&couple)zoom=Math.min(1,(cw-30)/(cw<600?W+step:W+step*3+12));
  if(zoom===null)zoom=Math.min(1,Math.max(.78,(cw-16)/Math.min(w,820)));
  const px=Math.max(0,(cw-w*zoom)/2),py=Math.max(0,(ch-h*zoom)/2);
  canvas.innerHTML='<svg width="'+(w*zoom+2*px)+'" height="'+(h*zoom+2*py)+'" aria-label="'+esc(title)+'"><g transform="translate('+px+' '+py+') scale('+zoom+')">'+svg+'</g></svg>';
  $('reset').textContent=Math.round(zoom*100)+'%';
  const n=pos.get(id);
  const focus=couple&&zoom*(step+W)<=cw?(pos.get('ir').x+pos.get('petr').x)/2+(cw>=600?6:0):n.x;
  canvas.scrollTo(px+(focus+W/2)*zoom-cw/2,py+(n.y+H/2)*zoom-ch/2);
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
 canvas.addEventListener('scroll',()=>overview?.());
 return {draw,reset,showDetails:()=>mode==='family'};
})();
render();
