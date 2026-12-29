let noteMotion28
function attachMargin(a,target,preferred){
 const d=a.querySelector('.margins')
 if(!d)return
 let current=d.querySelector('.worked:not([hidden])')
 const direct=target?.closest('.worked')
 const anchor=direct?.dataset.for||target?.id
 const page=preferred||direct||headingChoices.get(anchor)||d.querySelector('.worked[data-for="'+CSS.escape(anchor||'')+'"]')||current||d.querySelector('.worked')
 const notes=[...d.querySelectorAll('.worked')]
 if(!page)return
 const n=notes.indexOf(page)
 if((!stacked.matches||d.open||direct)&&page.querySelector('.mathSeed'))enhance(page)
 if(!direct&&current===page&&reading?.article===a&&reading.active===page.dataset.for)return
 if(reading?.article===a){reading.active=page.dataset.for;syncTools()}
 if(direct)headingChoices.set(page.dataset.for,page)
 for(const l of a.querySelectorAll('.local a')){
   if(l.hash==='#'+page.dataset.for)l.setAttribute('aria-current','location')
   else l.removeAttribute('aria-current')
 }
 if(current&&current!==page)current.hidden=true
 if(page.hidden)page.hidden=false
 d.querySelector('select').value=page.id
 d.querySelector('.progress').textContent=(n+1)+' / '+notes.length
 for(const link of a.querySelectorAll('.pin'))link.classList.toggle('selected',link.hash==='#'+page.id)
 for(const btn of d.querySelectorAll('.prevN,.nextN'))btn.hidden=notes.length<2
 if(direct&&stacked.matches&&!d.open){d.showModal();sides33.slide(d,true)}
 if(direct||current!==page){const scroll=d.querySelector('.nscroll');if(!direct||stacked.matches&&!d.open)requestAnimationFrame(()=>{scroll.scrollTop=0});else scroll.scrollTop=0}
 if(direct&&page.querySelector('details'))page.querySelector('details').open=true
 if(current!==page){
  noteMotion28?.cancel()
  if(current&&reading?.article===a&&!reduceMotion.matches&&(!stacked.matches||d.open)&&!document.documentElement.hasAttribute('data-flow')){
   const dy=notes.indexOf(current)>n?-7:7
   noteMotion28=page.animate([{opacity:.4,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],{duration:345,easing:'cubic-bezier(.2,.72,.25,1)'})
  }
 }
}
function openNote(page,move=false){
 if(!stacked.matches&&document.body.classList.contains('focus33'))sides33.set(true)
 if(move)mathQueue28.flush()
 const a=page.closest('article')
 if(move&&location.hash!=='#'+page.id){
   visited[previous]=scrollY
   history.pushState(null,'','#'+page.id)
   previous=location.hash
 }
 attachMargin(a,page);fit(page)
 if(move){const ref=marker(page.dataset.for)
  glide19(ref===a?null:ref,true)
 }
}
for(const d of all('.margins')){
 const notes=[...d.querySelectorAll('.worked')],select=d.querySelector('select')
 select.onchange=()=>openNote(marker(select.value),true)
 for(const [sel,delta] of [['.prevN',-1],['.nextN',1]])d.querySelector(sel).onclick=()=>openNote(notes[(select.selectedIndex+delta+notes.length)%notes.length],true)
 d.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>{if(el.open&&el.closest('article:not([hidden])'))fit()}))
 d.addEventListener('close',scheduleFollow)
 for(const item of notes){
  if(item.classList.contains('guide'))continue
  const text=item.textContent
  library.push({course:item.closest('article').id.split('-')[0],id:item.id,name:item.querySelector('h3').textContent,subject:item.closest('article').querySelector('.crumb a:last-child').textContent+' · 注释',extra:[],items:[{id:item.id,text,tex:''}],note:true})
 }
}
$('#openNotes').onclick=()=>{
 follow()
 const d=$('article:not([hidden]) .margins')
 if(d&&!d.open&&d.querySelector('.worked')){const page=d.querySelector('.worked:not([hidden])');enhance(page);d.showModal();fit(page);sides33.slide(d,true)}
}
stacked.addEventListener('change',()=>{
 all('.margins[open]').forEach(d=>d.close())
 const visible=reading?.article.querySelector('.worked:not([hidden])')
 if(!stacked.matches&&visible)enhance(visible)
 fit()
})

let fontEpoch=0
const fitted=new WeakMap()
document.fonts.addEventListener('loadingdone',()=>{fontEpoch++;requestAnimationFrame(()=>fit())})
function fit(scope){
 const area=scope instanceof Element?scope:$('.screen:not([hidden])')
 if(!area||area.hidden)return
 const displays=Array.from(area.querySelectorAll('.katex-display'))
 if(!displays.length)return
 const key=innerWidth+'-'+fontEpoch+'-'+document.body.classList.contains('railHidden')
 const todo=displays.filter(d=>fitted.get(d)!==key&&!d.closest(".pending28"))
 for(const d of todo)if(d.style.fontSize)d.style.fontSize=''
 const changes=[]
 for(const d of todo){
  const w=d.clientWidth
  if(w)fitted.set(d,key)
  if(w&&d.scrollWidth>w)changes.push([d,Math.max(12.5,(w-5)/d.scrollWidth*parseFloat(getComputedStyle(d).fontSize))])
 }
 for(const [d,n] of changes)d.style.fontSize=n+'px'
}
// Retire offscreen equations between interactions, never while switching chapters.
const recentArticles=new Set()
const idle31=window.requestIdleCallback?(fn=>requestIdleCallback(fn,{timeout:1200})):(fn=>setTimeout(fn,100))
function retire31(article){
 const token={}
 article.retiring31=token
 let list
 function drop(){
  if(article.retiring31!==token||!article.hidden||recentArticles.has(article))return
  list??=Array.from(article.querySelectorAll('.liveEquation'))
  const limit=performance.now()+4
  delete article.dataset.built
  while(list.length){
   const m=list.pop()
   m.textContent=m.dataset.tex
   m.removeAttribute('data-tex')
   m.classList.replace('liveEquation','mathSeed')
   if(performance.now()>=limit)break
  }
  if(list.length)idle31(drop)
  else article.retiring31=null
 }
 idle31(drop)
}
function ensurePage(a,firstScreen=false){
 if(a.matches('article')){a.retiring31=null}
 if(!a.dataset.built){
  if(!firstScreen||!mathQueue28.start(a,firstScreen))enhance(a,!a.matches('article'))
  a.dataset.built='1'
 }
 if(!a.matches('article'))return
 recentArticles.delete(a)
 recentArticles.add(a)
 if(recentArticles.size>5){
  const victim=recentArticles.values().next().value
  recentArticles.delete(victim)
  retire31(victim)
 }
}
let visited={},previous=''
document.addEventListener('toggle',event=>{
 const d=event.target
 if(!d.matches('details.short18[open]'))return
 enhance(d);fit(d)
},true)
function show(restore=false,fromEnd=false){
 interrupt19()
 settleFolds()
 updateReadback()
 let target=document.getElementById(location.hash.slice(1))
 let a=target?.closest('.screen')||$('#year')
 for(const d of modals19)if(d.open){if(d===finder)search32.dismiss();else if(phone.matches&&d.matches('.margins,.sheet')&&!d.closest('[hidden]'))sides33.slide(d,false);else d.close()}
 if(!restore&&a===reading?.article&&target){
   mathQueue28.flush()
   localJump19(a,target)
   return
 }
 mathQueue28.discard()
 ensurePage(a,!fromEnd&&!restore&&a.matches('article')&&(target===a||target?.matches('h4'))&&target)
 const old=$('.screen:not([hidden])');if(old&&a!==old)old.hidden=true
 a.hidden=false
 attachMargin(a,target)
 if(a.id==='year')chooseVerse()
 if(home17||a.id==='year'||shelf.parentNode!==dir)configureShelf(a.id==='year')
 document.body.classList.toggle('reading',a.tagName==='ARTICLE')
 document.documentElement.classList.toggle('reading31',!!a.querySelector('.chapterTurn a:first-child'))
 if(target?.closest('.worked')&&!stacked.matches)document.body.classList.remove('focus33')
 updateReaderMenu()
 shelf.querySelectorAll('aside details[data-group]').forEach(d=>d.open=(a.id.split('-').find(x=>/^s\d+$/.test(x))===d.dataset.group))
 shelf.querySelectorAll('aside a').forEach(l=>{if(l.hash==='#'+a.id)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current')})
 if(dir.open)dir.scrollTop=0
 document.body.classList.toggle('no-notes',a.classList.contains('no-notes'))
 document.title=a.id==='year'?title:a.querySelector('h1').textContent+' · '+title
 fit(a)
 if(fromEnd)window.scrollTo(0,document.scrollingElement.scrollHeight)
 else if(restore&&(history.state?.sourceY??visited[location.hash])!=null){ window.scrollTo(0,history.state?.sourceY??visited[location.hash]); if(stacked.matches&&a.querySelector('.margins[open]'))a.querySelector('.margins[open]').close() }
 else if(target?.classList.contains('worked'))marker(target.dataset.for)?.scrollIntoView({block:'start'})
 else if(target&&target!==a&&!a.matches('.quiz'))target.scrollIntoView({block:'start'})
 else window.scrollTo(0,0)
 watchArticle(a,target,restore)
 window.dispatchEvent(new Event('chapterchange'))
 if(restore)restoreRef(a)
 phoneRoute()
 refreshSaved()
 previous=location.hash
}
history.scrollRestoration='manual'
document.addEventListener('click',e=>{
 let link=e.target.closest('a[href^="#"]')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(dir.open&&dir.contains(link)){
   // Let the drawer leave before the destination takes ownership of the shelf.
   const from=location.hash
   hideDirectory(()=>{if(location.hash===from&&link.isConnected)link.click()})
   return
 }
 if(link.id==='briefJump'&&refLink){
   sides33.slide(brief,false)
   link=refLink
 }else if(phone.matches&&isReference(link)&&!e.ctrlKey&&previewTerm(link))return
 if(link.matches('.qreturn')&&history.state?.fromReading){
   history.back()
   return
 }
 if(link.classList.contains('pin')){openNote(marker(link.hash.slice(1)),true);return}
 if(!finder.open&&!dir.open)visited[previous]=window.scrollY
 if(link.hash!==(location.hash||'#year'))history.pushState(isReference(link)?rememberRef(link):link.dataset.unit?{unit:link.dataset.unit,fromReading:true}:null,'',link.hash)
 if(link.matches('.brand'))window.replayInk33?.()
 flow28.route(false,link.closest('.chapterTurn') ? (link===link.parentNode.firstElementChild?'prev':'next') : link===resume?'resume':false)
})
window.onpopstate=()=>flow28.route(true)
window.onhashchange=()=>{if(previous!==location.hash&&flow28.pending()!==location.hash)flow28.route()}
for(const d of [dir,finder]){
 const dismiss=()=>d===dir?hideDirectory():search32.dismiss()
 d.querySelector('button').onclick=dismiss
 d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}})
}

$('#search').onclick=()=>{visited[previous]=scrollY;search32.open()}
query.oninput=e=>{if(!e.isComposing)find()}
query.oncompositionend=find
query.onkeydown=search32.keydown
document.onkeydown=e=>{if((e.key==='/'&&!e.ctrlKey&&!e.metaKey||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')&&!e.target.matches('input,select,textarea,[contenteditable]')&&!$('dialog[open]')){e.preventDefault();$('#search').click()}}
$('#print').onclick=()=>window.print()
let reopen=[]
window.onbeforeprint=()=>{all('article').forEach(a=>{enhance(a)});reopen=all('.reason:not([open])');reopen.forEach(d=>d.open=true);all('.katex-display').forEach(d=>d.style.fontSize='')}
window.onafterprint=()=>{fontEpoch++;reopen.forEach(d=>d.open=false);fit()}
let sizeTick=0,lastWidth=innerWidth
window.onresize=()=>{if(innerWidth!==lastWidth){lastWidth=innerWidth;clearTimeout(sizeTick);sizeTick=setTimeout(()=>fit(),110)}}
search32.init()
show()
search32.warm()
const initial=location.hash
document.fonts.ready.then(()=>{if(initial&&initial===location.hash)(marker(marker(initial.slice(1))?.dataset.for)||marker(initial.slice(1))?.closest(".body h4"))?.scrollIntoView()})
