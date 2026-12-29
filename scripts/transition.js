// Use one viewport transition per route; local anchors retain their own scroll.
const flow28=(()=>{
 const root=document.documentElement
 let companion,running,serial=0,requested=null,entry=window.navigation?.currentEntry?.index
 const visible=()=>$('.screen:not([hidden])')
 function clear(){
  delete root.dataset.flow
  delete root.dataset.slide45
 }
 function stop(){
  running?.cancel?.();companion?.cancel();companion=null
  running=null
  clear()
 }
 function route(restore=false,turn=false,afterShow){
  const old=visible(),hash=location.hash,target=marker(hash.slice(1))
  const next=target?.closest('.screen')||$('#year')
  const index=window.navigation?.currentEntry?.index
  const back=restore&&(index==null||entry==null||index<entry)
  entry=index
  const token=++serial
  stop()
  requested=hash
  const chapters=old?.matches('article')&&next.matches('article')
  const depth=a=>a.id==='year'?0:a.id==='term'?1:a.matches('article,.quiz')?3:2
  const direction=chapters?(old.compareDocumentPosition(next)&4?'next':'prev'):
    (depth(next)<depth(old)||back&&depth(next)===depth(old)?'out':'in')
  const apply=()=>{
   if(token!==serial||hash!==location.hash)return
   requested=null
   show(restore,chapters&&turn==='prev')
   afterShow?.()
   if(old!==next)next.querySelectorAll('.question,.feedback,.column.chosen').forEach(n=>n.getAnimations().forEach(a=>a.finish()))
  }
  if(old===next||reduceMotion.matches||document.hidden||!old){
   apply()
   return
  }
  const leave=()=>{if(token===serial){running=null;clear()}}
  root.dataset.flow=direction
  // Keep the outgoing viewport until the new one is laid out at its reading position.
  const slide=chapters||turn==='resume'
  if(slide&&document.startViewTransition&&!$('dialog[open]')){
   root.dataset.slide45=turn||direction
   let view
   try{view=document.startViewTransition(apply)}catch{delete root.dataset.slide45}
   if(view){
    running={cancel:()=>view.skipTransition()}
    view.ready.catch(()=>{})
    view.finished.then(leave,leave)
    return
   }
  }
  apply()
  const sign=direction==='out'||direction==='prev'?-1:1
  if(!next.animate){leave();return}
  const margin=next.querySelector('.margins:not([open])')
  if(margin&&!stacked.matches)companion=margin.animate([{opacity:.1,transform:'translateY('+sign*10+'px)'},{opacity:1,transform:'none'}],{duration:455,easing:'cubic-bezier(.2,.76,.22,1)'})
  const anim=running=(next.querySelector('.lesson')||next).animate([
   {opacity:.14,transform:chapters?'translateY('+sign*(turn?Math.min(330,innerHeight*.38):74)+'px)':'translateX('+sign*(turn==='resume'?Math.min(246,innerWidth*.38):24)+'px)'},
   {opacity:1,transform:'none'}
  ],{duration:slide?590:430,easing:'cubic-bezier(.28,.62,.26,1)'})
  anim.finished.then(leave,leave)
 }
 function interrupt(){if(running&&requested===null)stop()}
 for(const name of ['pointerdown','keydown','touchstart','pagehide'])window.addEventListener(name,interrupt,{passive:true,capture:true})
 window.addEventListener('wheel',()=>{if(!root.classList.contains('turning27')&&!root.dataset.slide45)interrupt()},{passive:true,capture:true})
 reduceMotion.addEventListener('change',stop)
 return {route,pending:()=>requested}
})()

// The first view needs only the lead section. Keep other sections in DOM
// for find-in-page. Later blocks are measured one at a time, in document order.
const mathQueue28=(()=>{
 let job=null
 function discard(){
  if(!job)return
  delete job.article.dataset.built
  job.tail.forEach(el=>el.classList.remove('pending28'))
  job=null
 }
 function flush(){
  if(!job)return
  const {article}=job
  job=null
  article.querySelectorAll('.pending28').forEach(n=>n.classList.remove('pending28'))
  if(article.hidden)return
  enhance(article,false);fit(article)
 }
 function batch(work){
  if(work!==job||work.article.hidden)return

  const section=work.tail[work.index]
  if(!section){job=null;return}
  if(!work.seeds)work.seeds=[...section.querySelectorAll('.mathSeed')].reverse()
  const start=performance.now()
  while(work.seeds.length){
   const el=work.seeds.pop()
   if(!el.closest('details.short18:not([open])')&&el.classList.contains('mathSeed'))typeset28(el)
   if(performance.now()-start>6)break
  }
  if(!work.seeds.length){
   section.classList.remove('pending28')
   fit(section)
   work.index++
   work.seeds=null
  }
  requestAnimationFrame(()=>batch(work))
 }
 function start(article,target){
  const blocks=[...article.querySelectorAll('.lesson .lecture18')]
  if(!blocks.length)return false
  // Render through the requested heading to preserve exact deep-link offsets.
  const begin=target===article?1:blocks.findIndex(el=>el.dataset.section===target.id)+1
  if(!begin)return false
  const tail=blocks.slice(begin)
  const quick=article.querySelector('.fast18')
  if(quick)tail.push(quick)
  if(!tail.some(el=>el.querySelector('.mathSeed')))return false
  tail.forEach(el=>el.classList.add('pending28'))
  enhance(article,false)
  const work=job={article,tail,index:0}
  requestAnimationFrame(()=>requestAnimationFrame(()=>batch(work)))
  return true
 }
 window.addEventListener('scroll',()=>{
  if(!job||job.article.hidden||scrollY<innerHeight*.7)return
  const section=job.tail[job.index]
  if(!section||section.getBoundingClientRect().top>innerHeight*1.45)return
  const atEnd=document.scrollingElement.scrollHeight-scrollY-innerHeight<3
  if(atEnd||section.getBoundingClientRect().bottom<0){
   flush()
   if(atEnd)scrollTo(0,document.scrollingElement.scrollHeight)
  }else{
   section.classList.remove('pending28')
   enhance(section,false)
   fit(section)
   job.index++
   job.seeds=null
  }
 },{passive:true})
 document.addEventListener('click',e=>{
  if(!job)return
  const link=e.target.closest('a[href^="#"]')
  if(e.target.closest('#print')||link&&job.article.contains(marker(link.hash.slice(1))))flush()
 },true)
 window.addEventListener('beforeprint',flush)
 return {start,discard,flush}
})()
