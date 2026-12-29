// A single contact animation per control, including controls inserted by dialogs.
;(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const selector='button,[role="button"],summary,.custom35,a.brand,nav a,.column a,.chapter-nav a,.bar a,.chapters a,#results a'
 const running=new WeakMap()
 let down=null
 function release(cancel=false){
  if(!down)return
  const {a,node,factor}=down
  down=null
  const value=1+(factor-1)*(a.effect.getComputedTiming().progress||0)
  a.cancel()
  if(!node.isConnected||reduce.matches)return
  const frames=cancel?[{scale:String(value)},{scale:'1'}]:
   [{scale:String(value)},{scale:String(Math.min(value,1-(1-factor)*.8)),offset:.13},{scale:String(1+(1-factor)*.17),offset:.65},{scale:'1'}]
  const finish=node.animate(frames,{duration:cancel?130:335,easing:'cubic-bezier(.24,.6,.32,1)'})
  running.set(node,finish)
 }
 function press(e,key){
  if(!e.target.closest||reduce.matches||!Element.prototype.animate)return
  const node=e.target.closest(selector)
  if(!node||node.matches(':disabled,[aria-disabled=true]')||node.closest('[inert],.folding39'))return
  release(true)
  const w=node.offsetWidth
  const factor=1-Math.min(.105,5/Math.max(1,w))
  running.get(node)?.cancel()
  const a=node.animate([{scale:'1'},{scale:String(factor)}],{duration:115,easing:'cubic-bezier(.18,.72,.28,1)',fill:'forwards'})
  down={node,a,factor,id:key||e.pointerId,x:e.clientX,y:e.clientY}
 }
 const watch=(kind,handler)=>document.addEventListener(kind,handler,{capture:true,passive:true})
 watch('pointerdown',e=>{if(e.isPrimary&&e.button===0)press(e)})
 watch('pointermove',e=>{if(down?.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)release(true)})
 watch('pointerup',e=>{if(down?.id===e.pointerId)release()})
 watch('pointercancel',e=>{if(down?.id===e.pointerId)release(true)})
 watch('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))press(e,e.key)})
 watch('keyup',e=>{if(down?.id===e.key)release()})
 watch('visibilitychange',()=>release(true))
 window.addEventListener('blur',()=>release(true))
})()
