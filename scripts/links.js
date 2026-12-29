const readback=$('#readback'),floating=$('#gloss')
let waiting,overLink
function shutGloss(){
 if(!overLink&&floating.hidden)return
 clearTimeout(waiting)
 if(overLink)overLink.removeAttribute('aria-describedby')
 overLink=null
 floating.hidden=true
}
function isReference(link){
 return link&&link.matches('.body :is(p,li,td,blockquote) a[href^="#"],.worked :is(p,li,td) a[href^="#"],.feedback p a[href^="#"]')&&marker(link.hash.slice(1))?.matches('article,.body h4')
}
function openGloss(link){
 if(!isReference(link)||link===overLink||link.closest('dialog[open]'))return
 const tmpl=marker('gl-'+link.hash.slice(1))
 if(!tmpl)return
 shutGloss()
 overLink=link
 waiting=setTimeout(()=>{
   if(!link.getClientRects().length)return shutGloss()
   const target=marker(link.hash.slice(1))
   const title=target.matches('article')?target.querySelector('h1').textContent:target.querySelector('a').textContent
   const where=target.closest('article').querySelector('.crumb a:last-child').textContent
   floating.replaceChildren(tmpl.content.cloneNode(true))
   floating.querySelector('b').textContent=where+'　'+title
   enhance(floating);floating.hidden=false
   const box=link.getBoundingClientRect(),w=floating.offsetWidth,h=floating.offsetHeight
   const above=box.top-h-10
   const y=above>$('header').getBoundingClientRect().bottom?above:box.bottom+10
   floating.style.left=Math.max(10,Math.min(innerWidth-w-14,box.left+box.width/2-w/2))+'px'
   floating.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px'
   link.setAttribute('aria-describedby','gloss')
 },200)
}
document.addEventListener('pointerover',e=>{
 if(e.pointerType!=='mouse')return
 const anchor=e.target.closest('a')
 if(anchor===overLink)return
 shutGloss()
 openGloss(anchor)
})
document.addEventListener('pointerout',e=>{
 if(overLink&&!overLink.contains(e.relatedTarget))shutGloss()
})
document.addEventListener('focusin',e=>{if(e.target.matches('a:focus-visible'))openGloss(e.target)})
document.addEventListener('focusout',shutGloss)
document.addEventListener('keydown',e=>{if(e.key==='Escape')shutGloss()})
addEventListener('resize',shutGloss)
document.addEventListener('scroll',shutGloss,true)
readback.onclick=()=>history.back()
function updateReadback(){
 shutGloss()
 const label=history.state?.referrer
 readback.hidden=!label
 readback.parentElement.classList.toggle('hasBack31',!!label)
 if(label)readback.querySelector('span').textContent=' · '+label
}
function rememberRef(link){
 const host=link.closest('.screen')
 let title=host.querySelector('h1').textContent
 const note=link.closest('.worked')
 if(note)title=note.querySelector('h3').textContent
 if(link.closest('.body')){
   for(const h of host.querySelectorAll('.body h4')){
    if(h.compareDocumentPosition(link)&Node.DOCUMENT_POSITION_FOLLOWING)title=h.querySelector('a').textContent
   }
 }
 const d=host.querySelector('.margins')
 history.replaceState({...history.state,sourceY:scrollY,
  savedNote:note?.id,offset:note?d.querySelector('.nscroll').scrollTop:0,
  popout:note&&d.open},'')
 return {referrer:title}
}
function restoreRef(a){
 const page=marker(history.state?.savedNote)
 if(!page||!a.contains(page))return
 attachMargin(a,page,page)
 const d=a.querySelector('.margins')
 if(stacked.matches&&history.state.popout&&!d.open){d.showModal();sides33.slide(d,true)}
 fit(page)
 d.querySelector('.nscroll').scrollTop=history.state.offset
 hold={y:scrollY}
}
