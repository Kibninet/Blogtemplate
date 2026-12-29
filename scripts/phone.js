const phone=matchMedia('(max-width:760px)')
const dock=$('#readerTools'),noteBtn=$('#openNotes'),outline=$('#outline'),brief=$('#termBrief'),practice=$('#practiceHere')
let refLink=null, mobileFrame=0, lastSection='',resumeTimer
const labelOf=h=>h.matches('article')?h.querySelector('h1').textContent:h.querySelector('a').textContent
const progress=document.createElement('div')
progress.id='mobileProgress'
progress.setAttribute('aria-hidden','true')
$('header').append(progress)
const resume=document.createElement('a')
resume.className='phoneOnly'
resume.id='resume'
resume.innerHTML='<small>继续阅读</small><b></b><span></span>'
$('#homeBelow').prepend(resume)
function refreshResume(){
 const node=marker(remember.get('lastSection',''))
 resume.hidden=!node||!node.matches('.body h4,article')
 if(resume.hidden)return
 const course=node.closest('article').querySelector('.crumb a:last-child')
 resume.href='#'+node.id
 resume.querySelector('b').textContent=labelOf(node)
 resume.querySelector('span').textContent=course.textContent
}
function updateDock(){
 mobileFrame=0
 if(!reading)return
 const a=reading.article, heads=reading.headings
 const line=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))+95
 const topPart=heads[0].getBoundingClientRect().top>line && !hold
 const h=topPart?a:marker(reading.active)||a
 const item=h.matches('article')?a:h
 if(phone.matches){
  const len=Math.max(document.documentElement.scrollHeight-innerHeight,1)
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/len))+')'
 }
 if(item.id===lastSection)return
 lastSection=item.id
 const i=heads.indexOf(item)
 $('#outlineBtn small').textContent='本页目录　'+(i<0?'概述':(i+1)+' / '+heads.length)
 $('#outlineBtn span').textContent=labelOf(item)
 const ref=a.querySelector('.worked[data-for="'+item.id+'"]')||a.querySelector('.worked')
 practice.hidden=!ref
 if(ref)practice.href='#'+ref.id
 clearTimeout(resumeTimer)
 resumeTimer=setTimeout(()=>{remember.set('lastSection',item.id);refreshResume()},650)
}
function syncTools(){
 if(reading&&!flight19&&!mobileFrame)mobileFrame=requestAnimationFrame(updateDock)
}
function phoneRoute(){
 lastSection=''
 if(!reading){
  refreshResume()
  return
 }
 updateDock()
}
function phoneLayout(){
 if(phone.matches)dock.insertBefore(noteBtn,practice)
 else{
  $('.bar .right').prepend(noteBtn)
  for(const d of [brief,outline])if(d.open)d.close()
 }
 phoneRoute()
}
phone.addEventListener('change',phoneLayout)
addEventListener('scroll',syncTools,{passive:true})
addEventListener('resize',syncTools)
$('#outlineBtn').onclick=()=>{
 const a=reading.article, page=[a,...reading.headings], list=$('#outlineList')
 list.replaceChildren()
 $('#outlineTitle').textContent=labelOf(a)
 for(const [i,h] of page.entries()){
  const link=document.createElement('a')
  link.href='#'+h.id
  link.textContent=i?labelOf(h):'概述'
  if(h.id===lastSection)link.setAttribute('aria-current','location')
  list.append(link)
 }
 const quick=a.querySelector('.qjump')
 if(quick)list.append(quick.cloneNode(true),a.querySelector('.tail19').cloneNode(true))
 const pages=all('article[id^="'+a.id.split('-')[0]+'-"]'),at=pages.indexOf(a)
 const adjacent=$('#adjacent')
 adjacent.replaceChildren()
 for(const [offset,label] of [[-1,'上一章'],[1,'下一章']]){
  const article=pages[at+offset]
  const link=document.createElement('a')
  link.textContent=article?label:'分类索引'
  link.href='#'+(article?.id||a.id.split('-')[0])
  adjacent.append(link)
 }
 outline.showModal();sides33.slide(outline,true)
 const active=list.querySelector('[aria-current]')
 list.scrollTop=active?active.offsetTop-list.clientHeight/2:0
}
for(const d of [brief,outline]){
 const close=d.querySelector('[data-dismiss]')
 const hide=()=>sides33.slide(d,false)
 if(close)close.onclick=hide
 d.addEventListener('cancel',e=>{e.preventDefault();hide()})
 d.addEventListener('click',e=>{
   if(!phone.matches||e.target!==d)return
   const r=d.getBoundingClientRect()
   if(e.clientY<r.top||e.clientY>r.bottom)hide()
 })
}
function previewTerm(link){
 const id=link.hash.slice(1),target=marker(id),tmpl=marker('gl-'+id)
 if(!target||!tmpl)return false
 refLink=link
 shutGloss()
 const part=target.closest('article')
 $('#termBrief .sheetHead span').textContent=part.querySelector('.crumb a:last-child').textContent
 $('#briefTitle').textContent=labelOf(target)
 const body=$('#briefCopy')
 body.replaceChildren(tmpl.content.querySelector('p').cloneNode(true))
 $('#briefJump').href=link.hash
 enhance(body);brief.showModal();sides33.slide(brief,true)
 return true
}
const printInMenu=document.createElement('button')
printInMenu.className='phoneOnly'
printInMenu.setAttribute('aria-label','打印或保存为 PDF')
printInMenu.append($('#print svg').cloneNode(true))
printInMenu.onclick=()=>{dir.close();requestAnimationFrame(()=>window.print())}
dir.querySelector('.top').append(printInMenu)
function resizeSearch(){
 if(window.visualViewport)finder.style.setProperty('--vv',Math.round(window.visualViewport.height)+'px')
}
window.visualViewport?.addEventListener('resize',resizeSearch)
resizeSearch()
phoneLayout()
