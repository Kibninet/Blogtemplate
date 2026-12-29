// Same-article anchors share a single cancellable animation.
let flight19=0
function finish19(){
 flight19=0
 scheduleFollow()
 syncTools()
 refreshSaved()
}
function interrupt19(){
 if(!flight19)return
 cancelAnimationFrame(flight19)
 hold=null
 finish19()
}
for(const type of ['wheel','touchstart','pointerdown','keydown','pagehide'])
 addEventListener(type,interrupt19,{passive:true,capture:true})
reduceMotion.addEventListener('change',interrupt19)
function glide19(node,keep=false){
 interrupt19()
 const from=scrollY,doc=document.documentElement
 const dest=node?.matches('footer')?Math.max(0,doc.scrollHeight-innerHeight):node?Math.max(0,Math.min(doc.scrollHeight-innerHeight,from+node.getBoundingClientRect().top-(parseFloat(getComputedStyle(node).scrollMarginTop)||$('header').getBoundingClientRect().bottom+18))):0
 const delta=dest-from
 function arrive(){
   window.scrollTo(0,dest)
   hold=keep?{y:scrollY}:null
   finish19()
 }
 if(reduceMotion.matches||Math.abs(delta)<3){arrive();return}
 const duration=Math.min(870,360+125*Math.log2(1+Math.abs(delta)/innerHeight))
 let start
 function step(t){
   start??=t
   const u=Math.min(1,(t-start)/duration)
   if(u>=1){arrive();return}
   window.scrollTo(0,from+delta*u*u*(3-2*u))
   flight19=requestAnimationFrame(step)
 }
 flight19=requestAnimationFrame(step)
}
function localJump19(a,target){
 const note=target.closest('.worked')
 if(note||target.matches('h4')){
   attachMargin(a,target)
   fit(a.querySelector('.worked:not([hidden])'))
 }
 glide19(note?marker(note.dataset.for):target===a?null:target,!!note||target.matches('h4'))
 previous=location.hash
}
