const texCache19=new Map()
function typeset28(el){
   const latex=el.textContent
   if(!window.katex)return
   el.classList.replace('mathSeed','liveEquation')
   el.dataset.tex=latex
   const displayMode=el.classList.contains('blockSeed'),key=(displayMode?'d':'i')+latex
   let html=texCache19.get(key)
   if(!html){
     html=katex.renderToString(latex,{displayMode,throwOnError:false,strict:'warn',trust:false})
     if(html.length<6500){
       if(texCache19.size>=600)texCache19.delete(texCache19.keys().next().value)
       texCache19.set(key,html)
     }
   }
   el.innerHTML=html
}
function enhance(scope,eager=true){
 for(const el of scope.querySelectorAll('.mathSeed')){
   if(!eager&&el.closest('details.short18:not([open]),.worked[hidden],.pending28'))continue
   typeset28(el)
 }

 for(const code of scope.querySelectorAll('pre > code')){
  const pre=code.parentElement
  if(pre.parentElement.classList.contains('sourceC'))continue
  const wrap=document.createElement('div')
  wrap.className='sourceC'
  pre.replaceWith(wrap)
  const button=document.createElement('button')
  button.type='button'
  const compact=!!wrap.closest('.fast18')
  function copyStatus(label){
   if(!compact){button.textContent=label;return}
   button.setAttribute('aria-label',label)
   const icon=label==='复制代码'?'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>':'<path d="m4 12 5 5L20 6"/>'
   button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg>'
  }
  copyStatus('复制代码')
  button.onclick=async()=>{
    try{await navigator.clipboard.writeText(code.textContent);copyStatus('已复制')}
    catch{
      const r=document.createRange();r.selectNodeContents(code)
      const sel=getSelection();sel.removeAllRanges();sel.addRange(r)
      try{copyStatus(document.execCommand('copy')?'已复制':'已选中')}catch{copyStatus('已选中')}
    }
    setTimeout(()=>copyStatus('复制代码'),1450)
  }
  wrap.append(button,pre)
 }
}
const savedRefs=new Set(remember.get('savedRefs',[]).filter(x=>marker(x)?.matches('article,h4')))
const savedList=document.createElement('details')
savedList.id='savedList'
dir.querySelector('aside').prepend(savedList)
const saveCurrent=document.createElement('button')
saveCurrent.id='saveThis'
saveCurrent.type='button'
saveCurrent.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18l-7-4.5L5 21Z"/></svg>'
$('.bar .right').prepend(saveCurrent)
function activeRef(){
 if(!reading)return null
 if(phone.matches&&lastSection)return marker(lastSection)
 const a=reading.article
 if(!hold&&reading.headings[0].getBoundingClientRect().top>$('.bar').getBoundingClientRect().bottom+190)return a
 return marker(reading.active)||a
}
function refreshSaved(){
 const h=activeRef()
 if(saveCurrent.hidden!==!h)saveCurrent.hidden=!h
 if(h){
  const has=savedRefs.has(h.id)
  if(saveCurrent.dataset.ref===h.id&&saveCurrent.getAttribute('aria-pressed')===String(has))return
  saveCurrent.dataset.ref=h.id
  saveCurrent.setAttribute('aria-label',has?'取消收藏':'收藏')
  saveCurrent.setAttribute('aria-pressed',String(has))
  saveCurrent.title=(has?'取消收藏':'收藏')+' · '+labelOf(h)
 }
}
function savedMenu(){
 savedList.replaceChildren()
 savedList.hidden=savedRefs.size===0
 const head=document.createElement('summary')
 head.textContent='我的收藏　'+savedRefs.size
 savedList.append(head)
 for(const id of [...savedRefs].reverse()){
   const link=document.createElement('a')
   link.href='#'+id;link.textContent=labelOf(marker(id));savedList.append(link)
 }
}
savedMenu()
saveCurrent.onclick=()=>{
 const h=activeRef();if(!h)return
 savedRefs.has(h.id)?savedRefs.delete(h.id):savedRefs.add(h.id)
 if(!remember.set('savedRefs',[...savedRefs]))saveCurrent.title='仅本次打开有效'
 savedMenu();refreshSaved()
}
let saveTick=0
addEventListener('scroll',()=>{
 if(!reading||flight19||saveTick)return
 saveTick=requestAnimationFrame(()=>{saveTick=0;refreshSaved()})
},{passive:true})

refreshResume()
