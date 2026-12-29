// Reading edges: a pull reveals the adjacent lesson, crossing the line commits.
// touchend never navigates. The preview is separate from the reading history.
;(()=>{
 const passive={passive:true}
 let settling=null,active=null, finger=null, wheelTime=-Infinity, wheelDir=0, wheelTimer, wheelLock=false
 let mouse=null, held=false, unlock, lastDelta=0, armed=false
 const peek=document.createElement('div')
 peek.id='chapterPeek'
 peek.hidden=true
 peek.setAttribute('aria-hidden','true')
 peek.innerHTML='<div><i></i><small></small><b></b><span></span></div>'
 document.body.append(peek)
 const panel=peek.firstElementChild,bar=panel.querySelector('i')
 const view=()=>document.scrollingElement
 function edge(d){
  const r=view()
  return d<0?r.scrollTop<=3:r.scrollTop+r.clientHeight>=r.scrollHeight-3
 }
 function excluded(t){
  if(document.body.classList.contains('drawing33'))return true
  return !reading||!t?.closest?.('.lesson,article.screen')||
    t.closest('button,summary,input,select,textarea,dialog,[contenteditable],.trace,figure,.margins')||
    window.visualViewport?.scale>1.01||modals19.some(d=>d.open)||getSelection()?.isCollapsed===false
 }
 function adjacent(dir){
  const nav=reading?.article.querySelector('.chapterTurn')
  const link=dir<0?nav?.firstElementChild:nav?.lastElementChild
  if(link?.matches('a')&&marker(link.hash.slice(1))?.matches('article'))return link
 }
 function resetScroll(){
  clearTimeout(unlock)
  document.documentElement.classList.remove('turning27')
 }
 function cancel(immediate=false){
  clearTimeout(wheelTimer)
  const g=active
  active=null
  if(!g)return
  const finish=()=>{if(!active)peek.hidden=true}
  const old=panel.style.transform
  panel.style.transform=g.rest
  g.lesson.style.transform=''
  if(immediate||reduceMotion.matches){finish();return}
  const timing={duration:225+140*g.offset/g.height,easing:'cubic-bezier(.2,.74,.26,1)'}
  panel.animate([{transform:old},{transform:g.rest}],timing).onfinish=finish
  settling=g.lesson.animate([{transform:'translateY('+(-g.dir*g.offset)+'px)'},{transform:'none'}],timing)
 }
 function preview(dir,kind){
  const link=adjacent(dir)
  if(!link)return
  const article=marker(link.hash.slice(1)),lesson=reading.article.querySelector('.lesson')
  const box=lesson.getBoundingClientRect(),top=$('header').getBoundingClientRect().bottom
  const bottom=dock.getBoundingClientRect().height
  const height=Math.min(174,Math.max(104,(innerHeight-top-bottom)*.32))
  const rest='translate3d(0,'+dir*height+'px,0)'
  settling?.cancel()
  settling=null
  panel.getAnimations().forEach(a=>a.cancel())
  panel.querySelector('small').textContent=dir>0?'下一章':'上一章'
  panel.querySelector('b').textContent=article.querySelector('h1').textContent
  panel.querySelector('span').textContent=Array.from(article.querySelectorAll('.body h4 a:first-child')).slice(0,3).map(a=>a.textContent).join('　·　')
  peek.classList.toggle('above',dir<0)
  Object.assign(peek.style,{left:box.left+'px',width:box.width+'px',height:height+'px',
    top:dir<0?top+'px':'auto',bottom:dir>0?bottom+'px':'auto'})
  panel.style.transform=rest
  peek.hidden=false
  active={dir,link,lesson,kind,height,rest,offset:0,distance:0}
 }
 function commit(g){
  const {dir,kind,link}=g
  if(kind==='wheel'){
   wheelLock=true
   document.documentElement.classList.add('turning27')
   unlock=setTimeout(resetScroll,260)
  }
  if(kind==='touch'){
   held=true
   document.documentElement.classList.add('turning27')
   unlock=setTimeout(resetScroll,1800)
  }
  // Keep the pulled sheet visible until the old viewport has been captured.
  active=null
  finger=mouse=null
  link.click()
  const finish=()=>{g.lesson.style.transform='';if(!active)peek.hidden=true}
  if(flow28.pending()===null)finish()
  else window.addEventListener('chapterchange',finish,{once:true})
 }
 function pull(dir,distance,kind,limit){
  if(!active)preview(dir,kind)
  const g=active
  if(!g)return
  if(distance<=0||dir!==g.dir||!edge(dir)){cancel();return}
  const ratio=Math.min(1,distance/limit)
  g.distance=distance
  g.offset=g.height*ratio
  panel.style.transform='translate3d(0,'+(dir*(g.height-g.offset))+'px,0)'
  bar.style.transform='scaleX('+ratio+')'
  if(!reduceMotion.matches)g.lesson.style.transform='translateY('+(-dir*g.offset)+'px)'
  if(ratio>=1)commit(g)
 }
 function start(t,x,y){
  if(excluded(t))return null
  cancel(true)
  return {x,y,dir:edge(-1)?-1:edge(1)?1:0,limit:Math.round(Math.max(105,Math.min(160,innerHeight*.19)))}
 }
 function move(g,x,y,kind,e){
  if(!g||g.stop)return
  const dy=g.y-y,dx=Math.abs(x-g.x)
  if(!g.dir){
   const d=Math.sign(dy)
   if(d&&edge(d)){g.dir=d;g.y=y;g.x=x}
   return
  }
  const amount=dy*g.dir
  if(dx>16&&dx>Math.abs(dy)*.85||amount< -7||!edge(g.dir)){
   g.stop=true;cancel();return
  }
  if(!adjacent(g.dir))return
  if(amount>0&&e.cancelable)e.preventDefault()
  if(amount>2||active)pull(g.dir,amount,kind,g.limit)
 }
 function track(e){
  if(held){if(e.cancelable)e.preventDefault();return}
  if(e.touches.length!==1||!finger)return
  const t=e.touches[0]
  move(finger,t.clientX,t.clientY,'touch',e)
 }
 function arm(){
  const should=!!reading&&(edge(-1)||edge(1)||held)
  if(should===armed)return
  armed=should
  if(should)document.addEventListener('touchmove',track,{passive:false})
  else document.removeEventListener('touchmove',track)
 }
 document.addEventListener('touchstart',e=>{
  resetScroll()
  held=false
  if(e.touches.length!==1){cancel();finger=null;return}
  const t=e.touches[0]
  finger=start(e.target,t.clientX,t.clientY)
 },passive)
 function lift(){
  if(held){
   held=false
   clearTimeout(unlock)
   unlock=setTimeout(resetScroll,420)
  }
  finger=null
  if(active?.kind==='touch')cancel()
 }
 document.addEventListener('touchcancel',lift,passive)
 document.addEventListener('touchend',lift,passive)
 document.addEventListener('wheel',e=>{
  if(document.documentElement.dataset.slide45)return
  const now=performance.now(),gap=now-wheelTime,d=Math.sign(e.deltaY)
  const amount=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  const renewed=gap>185||d!==wheelDir||amount>Math.max(20,lastDelta*2.4)
  wheelTime=now;lastDelta=amount
  if(gap>185||wheelDir!==d){
   if(wheelLock)resetScroll()
   wheelLock=false
  }else if(wheelLock){
   clearTimeout(unlock)
   unlock=setTimeout(resetScroll,260)
  }
  wheelDir=d
  if(held||wheelLock||finger||mouse||!d||e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||excluded(e.target))return
  if(active&&active.dir!==d){cancel();return}
  if(!edge(d)||!adjacent(d)){cancel();return}
  if(!active&&!renewed&&amount<65)return
  const distance=(active?.distance||0)+Math.min(100,amount)
  pull(d,distance,'wheel',255)
  clearTimeout(wheelTimer)
  if(active)wheelTimer=setTimeout(()=>cancel(),220)
 },passive)
 // Mouse drags on whitespace also work without taking over text selection.
 document.addEventListener('mousedown',e=>{
  if(e.button!==0||!e.target.matches('.lesson,article.screen,.chapterTurn,footer,.fast18'))return
  mouse=start(e.target,e.clientX,e.clientY)
  if(mouse?.dir)e.preventDefault()
  else mouse=null
 })
 window.addEventListener('mousemove',e=>{if(mouse)move(mouse,e.clientX,e.clientY,'mouse',e)})
 window.addEventListener('mouseup',()=>{mouse=null;if(active?.kind==='mouse')cancel()})
 function clear(){finger=mouse=null;cancel(true)}
 window.addEventListener('chapterchange',()=>{clear();arm()})
 window.addEventListener('scroll',()=>{arm();if(active&&!edge(active.dir))cancel()},passive)
 window.addEventListener('resize',arm,passive)
 for(const name of ['pagehide','blur','keydown'])window.addEventListener(name,()=>{clear();held=false;resetScroll()})
})()
