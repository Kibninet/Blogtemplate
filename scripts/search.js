// Keep the chapter index immutable. Question targets must exist before the initial hash is resolved.
const search32=(()=>{
 const courses=site.groups.map(g=>g.title)
 const tags=['全部','正文','速查','题目']
 const greek={alpha:'α',beta:'β',gamma:'γ',delta:'δ',epsilon:'ε',varepsilon:'ε',theta:'θ',lambda:'λ',mu:'μ',nu:'ν',xi:'ξ',pi:'π',rho:'ρ',sigma:'σ',tau:'τ',phi:'φ',varphi:'φ',psi:'ψ',omega:'ω',Delta:'Δ',Omega:'Ω',Phi:'Φ',nabla:'∇',int:'∫',sum:'∑',partial:'∂',infty:'∞',times:'×',cdot:'·',perp:'⊥'}
 function clean(s){
  return s.normalize('NFKC').replace(/\\([A-Za-z]+)/g,(m,k)=>greek[k]||m)
   .replace(/\\(?:displaystyle|mathrm|mathbf|vec|left|right|text|frac|dfrac|[,;!])/g,'')
   .replace(/[−–]/g,'-').replace(/ϕ/g,'φ').replace(/ϵ/g,'ε').replace(/[\s\\_{}^$·，、]/g,'')
 }
 const fold=s=>clean(s).toLowerCase()
 const code=e=>e.course
 const rows=[],batch=24
 function index(e,kind,unit=e){
  const row={e,kind,course:code(unit),title:fold(e.name),labels:e.extra,unit}
  row.keys=row.labels.map(label=>label.split(/\s+/).map(clean))
  row.lower=row.keys.map(list=>list.map(w=>w.toLowerCase()))
  rows.push(row)
 }
 let next=0
 function init(){
  for(const e of library)index(e,e.note?3:e.id.startsWith('fast-')?2:1)
 }
 function prepare(r){
  if(r.parts)return
  r.parts=r.e.items.map(item=>({item,text:fold(item.text),tex:item.tex?fold(item.tex):''}))
  r.content=r.parts.map(p=>p.text+'\n'+p.tex).join('\n')
 }
 function warm(){
  const schedule=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:900}):setTimeout(fn,32)
  const slice=()=>{
   const until=performance.now()+4
   while(next<rows.length&&performance.now()<until)prepare(rows[next++])
   if(next<rows.length)schedule(slice)
  }
  schedule(slice)
 }
 const subjects=site.groups.flatMap((g,i)=>[g.title,...g.aliases||[]].filter(Boolean)
  .map(name=>({name:name.normalize('NFKC').toLowerCase(),id:'s'+(i+1)}))).sort((a,b)=>b.name.length-a.name.length)
 function parse(raw){
  let s=raw.normalize('NFKC').trim(),course='',kind=0,mode=''
  const lower=s.toLowerCase()
  for(const {name,id} of subjects){
   const pos=lower.indexOf(name)
   if(pos<0)continue
   const end=pos+name.length
   if(!/[\u4e00-\u9fff]/.test(name)&&((pos&&!/\s/.test(s[pos-1]))||(end<s.length&&!/\s/.test(s[end]))))continue
   course=id
   s=(s.slice(0,pos)+' '+s.slice(end)).trim()
   break
  }
  s=s.replace(/[?？]+$/,'').replace(/^(?:请问|什么是|如何求|怎么求)|(?:是什么|怎么求|怎么用|怎么算|如何计算)$/g,'').trim()
  s=s.replace(/(^|\s)(正文|公式速查|语法速查|速查|公式表|解题思路|注释|题型应用|公式应用|题型|题目|刷题|习题|例题|真题)(?=\s|$)|^(?:正文|公式速查|语法速查|速查|注释|题目|刷题|习题|例题|真题)|(?:正文|公式速查|语法速查|速查|公式表|解题思路|注释|题型应用|公式应用|题型|题目|刷题|习题|例题|真题)$/g,match=>{
   const x=match.trim()
   kind=x==='正文'?1:/速查|公式表/.test(x)?2:3
   if(/注释|解题思路/.test(x))mode='note'
   if(/题型|公式应用/.test(x))mode='practice'
   return ' '
  }).replace(/(\d{4})年/g,'$1')
  s=s.replace(/\s*([=^_\/])\s*/g,'$1').replace(/([a-zA-Z]+)\(\)/g,'$1')
  const words=[...new Set(s.trim().split(/[\s，,、]+/).map(clean).filter(Boolean))]
  const keys=words.map(w=>({w,k:w.toLowerCase(),symbol:/^[a-zA-Zα-ωΑ-Ω]$/.test(w),literal:/^[%a-zA-Z0-9]+$/.test(w)}))
  return {course,kind,mode,keys}
 }
 function score(r,keys){
  let total=0
  for(const {w,k,symbol,literal} of keys){
   const ix=symbol?r.keys.findIndex(list=>list.includes(w)):r.lower.findIndex(list=>list.includes(k))
   if(symbol&&ix<0&&!r.e.items.some(p=>p.tex?.includes(w)))return
   let n=!symbol&&r.title===k?140:ix>=0?110:!symbol&&r.title.includes(k)?85:!symbol&&r.lower.some(list=>list.some(a=>a.includes(k)))?55:0
   if(ix>=0&&r.keys[ix][1]===r.e.name)n+=16
   if(n===0){
    prepare(r)
    if(!r.content.includes(k))return
    let part=r.parts.find(p=>p.text.includes(k))
    n=part?(r.kind===2&&part.text===k?96:26):14
    if(!part)part=r.parts.find(p=>p.tex.includes(k))
    if(!part)return
    if(literal&&!part.item.text.toLowerCase().split(/[^a-z0-9%]+/).includes(k))n-=10
   }
   total+=n
  }
  if(keys.length>1&&r.title.includes(keys.map(t=>t.k).join('')))total+=15
  return {r,total}
 }
 const toolbar=$('#searchKinds'),count=$('#matchCount')
 let scrolled=false
 results.addEventListener('scroll',()=>{scrolled=results.scrollTop>0},{passive:true})
 let filter=0,auto=0,hits=[],shown=0,active=-1,keys=[],anchors=[]
 function highlight(el,s){
  const t=s.toLowerCase(),ranges=[]
  for(const {w,k,symbol} of keys){
   const at=symbol?s.indexOf(w):t.indexOf(k)
   if(at>=0)ranges.push([at,at+w.length])
  }
  let pos=0
  for(const [start,end] of ranges.sort((a,b)=>a[0]-b[0])){
   if(start<pos)continue
   const m=document.createElement('mark');m.textContent=s.slice(start,end)
   el.append(s.slice(pos,start),m);pos=end
  }
  el.append(s.slice(pos))
 }
 function page(){
  results.querySelector('button')?.remove()
  const frag=document.createDocumentFragment(),end=Math.min(hits.length,shown+batch)
  for(;shown<end;shown++){
   const {e,kind,course}=hits[shown].r
   const a=document.createElement('a'),title=document.createElement('b'),meta=document.createElement('span')
   a.href='#'+e.id;a.id='hit32-'+shown
   meta.textContent=courses[+course.slice(1)-1]+' / '+(e.note?'注释':tags[kind])
   highlight(title,e.name.replace(/ · (?:公式|语法|要点)速查$/,''))
   a.append(meta,title)
   frag.append(a);anchors.push(a)
  }
  if(shown<hits.length){
   const button=document.createElement('button');button.textContent='更多结果'
   button.onclick=()=>{const first=shown;page();anchors[first]?.focus({preventScroll:true})}
   frag.append(button)
  }
  results.append(frag)
 }
 function find(reset=false){
  const parsed=parse(query.value)
  if(reset||auto!==parsed.kind)filter=parsed.kind
  auto=parsed.kind;keys=parsed.keys
  const current=marker(location.hash.slice(1))?.closest('article')?.id.split('-')[0]
  hits=[];shown=0;active=-1;anchors=[]
  query.removeAttribute('aria-activedescendant')
  for(const [i,b] of [...toolbar.querySelectorAll('button')].entries())b.setAttribute('aria-pressed',String(filter===i))
  results.replaceChildren()
  if(scrolled){results.scrollTop=0;scrolled=false}
  if(!query.value.trim()&&!filter){
   count.textContent=''
   return
  }
  for(const r of rows){
   if(parsed.course&&parsed.course!==r.course||filter&&filter!==r.kind)continue
   if(filter===3&&(parsed.mode==='note'&&!r.e.note||parsed.mode==='practice'&&!r.e.note&&!practiceIds.has(r.unit.id)))continue
   if(!keys.length&&filter<2&&!/^s\d+-\d+$/.test(r.e.id))continue
   const hit=score(r,keys)
   if(!hit)continue
   if(keys.length)hit.total+=(current===r.course?1:0)+(r.kind===1?6:r.kind===2?3:0)
   hits.push(hit)
  }
  hits.sort((a,b)=>b.total-a.total)
  count.textContent=hits.length+' 条'
  if(hits.length)page()
  else results.textContent=filter?'当前分类没有结果，试试「全部」':'没有找到结果，试试用空格分开关键词'
 }
 function keydown(e){
  if(e.isComposing||e.keyCode===229||!hits.length)return
  if(e.key==='Enter'){e.preventDefault();anchors[Math.max(0,active)]?.click();return}
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  if(active>=0)anchors[active].classList.remove('chosen')
  active=Math.max(0,Math.min(active+(e.key==='ArrowDown'?1:-1),hits.length-1))
  if(active>=shown)page()
  const a=anchors[active];a.classList.add('chosen')
  query.setAttribute('aria-activedescendant',a.id);a.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 toolbar.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  filter=tags.indexOf(button.textContent);find();query.focus({preventScroll:true})
 }
 // Keep focus in the initiating input event so the on-screen keyboard opens.
 let motion=null
 function open(){
  if(finder.open)return
  motion?.cancel()
  finder.classList.remove('closing42')
  query.value=''
  find(true)
  finder.showModal()
  query.focus({preventScroll:true})
  if(reduceMotion.matches||!finder.animate)return
  const phone=matchMedia('(max-width:760px)').matches
  motion=finder.animate([
   {opacity:0,transform:phone?'translateY(56px)':'translateY(-30px) scale(.975)'},
   {opacity:1,transform:'translateY(0) scale(1)'}
  ],{duration:490,easing:'cubic-bezier(.22,.67,.23,1)'})
 }
 function dismiss(){
  if(!finder.open||finder.classList.contains('closing42'))return
  const finish=()=>{
   motion?.cancel();motion=null
   finder.close()
   finder.classList.remove('closing42')
  }
  if(reduceMotion.matches||document.hidden||!finder.animate){finish();return}
  const style=getComputedStyle(finder)
  const start={opacity:style.opacity,transform:style.transform}
  motion?.cancel()
  finder.classList.add('closing42')
  const exit=motion=finder.animate([start,{
   opacity:0,transform:matchMedia('(max-width:760px)').matches?'translateY(36px)':'translateY(-20px) scale(.985)'
  }],{duration:270,easing:'cubic-bezier(.32,0,.52,1)',fill:'both'})
  exit.onfinish=()=>{if(motion===exit)finish()}
 }
 finder.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
 return {init,warm,find,keydown,open,dismiss}
})()
function find(){search32.find()}
