'use strict';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg', W=236,H=76;
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/лепех/g,'лепих').trim(); 
let idx=0,mode=matchMedia('(max-width:720px)').matches?'list':'map',zoom=1,selected='sty',search='',savedMode=mode;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function el(tag,attrs={},str){const a=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);if(str)a.textContent=str;return a}
function cardText(node){const id=node[0];return node[3]+' '+node[4]+' '+node[5]+' '+node[6]+' '+({yuda:'Юдка Юды Юде',alex:'Александрик Юдин',marfa:'Матвеева',petr:'Никитин',ir:'Зотова',aly:'Алексей Юдин'}[id]||'');}
function publicPortrait(id,name){const label={ir:'Фрагмент фото с памятника',petr:'Фрагмент фото с памятника',pp:'Фрагмент алфавитной карточки; опознан семьёй'};return Object.hasOwn(label,id)?'<img class="public-portrait" src="portraits/'+id+'.jpg" alt="'+esc(name)+'"><small class="public-caption">'+label[id]+'</small>':''}
function familyStories(id){const items=STORIES[id];if(!Array.isArray(items))return '';return '<section class="family-stories" aria-label="Истории и документы"><h4>Истории и документы</h4>'+items.map(([heading,body,source])=>'<details><summary>'+esc(heading)+'</summary><p>'+esc(body)+'</p><small>'+esc(source)+'</small></details>').join('')+'</section>'}
function detail(n,branch){if(!n){$('detail').innerHTML='<span class="label">Семейная карточка</span><h3>Выбери человека</h3><p>Здесь появятся родственные связи и архивный источник.</p>';return;}
 let [,x,y,name,surname,meta,body,src]=n;
 const group=GROUPS[branch], relations=new Map();
 for(const [bi,g] of GROUPS.entries())for(const e of g[5]){
  if(e[0]!==n[0]&&e[1]!==n[0])continue;
  const id=e[0]===n[0]?e[1]:e[0], other=g[4].find(x=>x[0]===id);
  if(!other)continue;
  const kind={work:'принято в рабочем древе',hyp:'гипотеза',marry:'брак',kin:'родственная связь',brother:'брат (по семейным сведениям)'}[e[2]]||(e[0]===n[0]?'ребёнок':'родитель');
  if(!relations.has(id)||bi===branch)relations.set(id,{id,bi,other,kind});
 }
 const linked=[...relations.values()].map(({id,bi,other,kind})=>'<li><button type="button" class="quiet relation" data-id="'+esc(id)+'" data-branch="'+bi+'">'+esc(other[3])+'</button> <small>'+esc(kind)+'</small></li>').join('');
 $('detail').innerHTML='<span class="label">'+esc(group[1])+'</span><h3>'+esc(name)+'</h3><p class="meta">'+esc(surname)+' · '+esc(meta)+'</p>'+publicPortrait(n[0],name+' '+surname)+'<p>'+esc(body)+'</p><p class="ref"><b>Источник:</b> '+esc(src)+'</p>'+(linked?'<ul class="relations">'+linked+'</ul>':'')+familyStories(n[0]); 
 $('detail').querySelectorAll('button.relation').forEach(b=>b.onclick=()=>choose(Number(b.dataset.branch),b.dataset.id));
}
function choose(i,id){idx=i;selected=id;if(search){$('query').value='';search='';mode=savedMode}render();requestAnimationFrame(()=>{const heading=$('detail').querySelector('h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}if(window.innerWidth<=768){$('detail').scrollIntoView({block:'nearest'});return;}if(mode==='map'){const view=$('canvas'),n=GROUPS[idx][4].find(x=>x[0]===selected);if(n){view.scrollLeft=Math.max(0,(n[1]+W/2)*zoom-view.clientWidth/2);view.scrollTop=Math.max(0,(n[2]+H/2)*zoom-view.clientHeight/2);}}});}
function linePath(a,b,type,group){
 const ax=a[1]+W/2,bx=b[1]+W/2,ay=a[2],by=b[2]; 
 if(ay===by){let left=a[1]<b[1]?a:b,right=left===a?b:a;return 'M'+(left[1]+W)+','+(ay+H/2)+' H'+right[1];}
 if(group==='main'&&['zot','mat'].includes(a[0])&&['ir','eli'].includes(b[0])){
  let lane=a[0]==='zot'?1074:771;let entry=b[0]==='ir'?by-20:by-12;
  return 'M'+ax+','+(ay+H)+' V'+(ay+H+9)+' H'+lane+' V'+entry+' H'+bx+' V'+by;
 }
 if(group==='main'&&a[0]==='ivanabr'&&['sta','and'].includes(b[0])){
  let lane=1091; return 'M'+ax+','+(ay+H)+' V'+(ay+H+15)+' H'+lane+' V'+(by-11)+' H'+bx+' V'+by;
 }
 if(type==='marry'){const edge=a[1]+W/2;return 'M'+edge+','+(ay+H)+' V'+by;}
 let mid=Math.round((ay+H+by)/2);return 'M'+ax+','+(ay+H)+' V'+mid+' H'+bx+' V'+by;
}
function draw(group){const view=$('canvas'), [key,title,baseW,baseH,nodes,edges,sections=[]]=group; const w=Math.max(baseW,...nodes.map(n=>n[1]+W+28)),h=Math.max(baseH,...nodes.map(n=>n[2]+H+28)); const old=[view.scrollLeft,view.scrollTop]; view.replaceChildren();let g=el('svg',{viewBox:'0 0 '+w+' '+h,width:w*zoom,height:h*zoom,role:'group','aria-label':title});for(const [heading,summary,y] of sections){g.append(el('text',{x:25,y:y+15,class:'branch-title'},heading),el('text',{x:25,y:y+39,class:'branch-summary'},summary),el('path',{d:'M25 '+(y+52)+' H'+(w-25),class:'branch-rule'}));}let dict=Object.fromEntries(nodes.map(n=>[n[0],n]));for(let [a,b,type] of edges)g.append(el('path',{d:linePath(dict[a],dict[b],type,key),class:'edges '+(['work','hyp'].includes(type)?'dash':type==='marry'?'marry':'')}));
 for(const n of nodes){let [id,x,y,name,surname,meta]=n;let p=el('g',{transform:'translate('+x+' '+y+')',class:'person '+((id==='alex'||id==='abr')?'working ':'')+(selected===id?'active':''),tabindex:0,role:'button','aria-label':name+' '+surname,'aria-pressed':String(selected===id),'data-id':id});p.append(el('rect',{x:0,y:0,width:W,height:H,rx:9}),el('text',{x:12,y:23,'font-size':16,'font-weight':700},name),el('text',{x:12,y:43,'font-size':14},surname),el('text',{x:12,y:63,'font-size':13,class:'caption'},meta));p.onclick=()=>choose(idx,id);p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(idx,id);requestAnimationFrame(()=>view.querySelector('[data-id="'+id+'"]')?.focus());}};g.append(p)}view.append(g);view.scrollLeft=old[0];view.scrollTop=old[1];$('reset').textContent=Math.round(zoom*100)+'%';}
function drawList(){let out=$('register'),matches=[],seen=new Set();out.replaceChildren();(search?GROUPS: [GROUPS[idx]]).forEach(group=>group[4].forEach(n=>{if((search&&!search.split(/\s+/).every(word=>norm(cardText(n)).includes(word)))||seen.has(n[0]))return;seen.add(n[0]);matches.push([GROUPS.indexOf(group),n]);})); 
 let pane=-1;for(const [i,n] of matches){const titles=GROUPS[i][6];if(!search&&titles){const j=titles.findLastIndex(section=>section[2]<n[2]);if(j!==pane&&j>=0){pane=j;const h=document.createElement('h3');h.className='branch-divider';h.textContent=titles[j][0];out.append(h);const p=document.createElement('p');p.className='branch-divider-note';p.textContent=titles[j][1];out.append(p);}}let b=document.createElement('button');b.type='button';b.className=i===idx&&n[0]===selected?'active':'';b.innerHTML='<b>'+esc(n[3]+' '+n[4])+'</b><small>'+esc(n[5]+(search?' · '+GROUPS[i][1]:''))+'</small>';b.onClick=()=>choose(i,n[0]);b.onclick=b.onClick;out.append(b)}
 if(!matches.length)out.textContent='Никого не нашёл. Попробуй другое написание имени или фамилии.';return matches.length;
}
function render(){const group=GROUPS[idx];[...$('tabs').children].forEach((b,i)=>b.setAttribute('aria-selected',String(i===idx)));let list=mode==='list'||search.length>0;
 $('mode-map').setAttribute('aria-pressed',String(!list));$('mode-list').setAttribute('aria-pressed',String(list));$('canvas').hidden=list;$('register').hidden=!list;$('zoomers').hidden=list;
 if(list){let m=drawList();$('hint').textContent=search?'Найдено карточек: '+m:'Нажми на имя в списке, чтобы увидеть запись.';}else{draw(group);$('hint').textContent='Карту можно прокручивать в обе стороны. Выбери карточку, чтобы увидеть источник.';}
 detail(group[4].find(n=>n[0]===selected),idx);
}
GROUPS.forEach((g,i)=>{const b=document.createElement('button');b.type='button';b.textContent=g[1];b.setAttribute('role','tab');b.onclick=()=>{idx=i;selected=null;search='';$('query').value='';mode=savedMode;$('canvas').scrollTo(0,0);render()};$('tabs').append(b)});
function setMode(m){mode=savedMode=m;search='';$('query').value='';render();}
$('mode-map').onclick=()=>setMode('map');$('mode-list').onclick=()=>setMode('list');$('query').oninput=e=>{search=norm(e.target.value);render()};$('plus').onclick=()=>{zoom=Math.min(1.85,zoom+.15);draw(GROUPS[idx])};$('minus').onclick=()=>{zoom=Math.max(.6,zoom-.15);draw(GROUPS[idx])};$('reset').onclick=()=>{zoom=1;draw(GROUPS[idx]);$('canvas').scrollTo(0,0)};
function inline(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>')}
function part(s){if(s.startsWith('| ')){const lines=s.trim().split('\n').filter((x,i)=>i!==1);return '<div class="tablewrap"><table>'+lines.map((l,i)=>'<tr>'+l.slice(1,-1).split('|').map(v=>{const t=i?'td':'th';return '<'+t+'>'+inline(v.trim())+'</'+t+'>';}).join('')+'</tr>').join('')+'</table></div>';}if(s.startsWith('## '))return '<h3>'+inline(s.slice(3))+'</h3>';if(s.startsWith('- '))return '<ul>'+s.split('\n').map(l=>'<li>'+inline(l.slice(2))+'</li>').join('')+'</ul>';return '<p>'+inline(s)+'</p>';}
let sections=[],curr;for(let s of NOTES.slice(2)){if(s.startsWith('# ')){curr={name:s.slice(2),children:[]};sections.push(curr);}else if(curr)curr.children.push(s)}$('notes').innerHTML='<p>'+inline(NOTES[0])+'</p>'+sections.map((s,i)=>'<details '+(!i?'open':'')+'><summary>'+esc(s.name)+'</summary>'+s.children.map(part).join('')+'</details>').join('');
function showFromHash(){const id=location.hash.match(/^#person\/([a-z0-9-]+)$/i)?.[1];const index=GROUPS.findIndex(g=>g[4].some(n=>n[0]===id));if(index>=0){idx=index;selected=id;render();return true}return false}
window.addEventListener('hashchange',showFromHash);if(!showFromHash())render();
