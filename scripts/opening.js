;(()=>{
 const original=document.getElementById('opening')
 const template=original.cloneNode(true)
 window.replayInk33=()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.getElementById('opening'))return
  const stage=template.cloneNode(true)
  document.body.append(stage)
  play(stage,true)
 }
 function play(stage,replay){
 const brand=document.querySelector('.brand')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const aborter=new AbortController()
 const finish=event=>{
  if(event?.type==="keydown"&&event.key==="Escape")event.stopPropagation()
  aborter.abort()
  if(!stage.isConnected)return
  stage.remove()
  document.body.classList.remove('signing')
 }
 // Links to notes and repeat visits should be usable immediately.
 let seen=false
 try{seen=sessionStorage.getItem('blog:opened')==='1'}catch{}
 if(!replay&&(seen||(location.hash&&location.hash!=='#year')||reduced.matches||performance.getEntriesByType('navigation')[0]?.type==='back_forward')){
  finish()
  return
 }
 try{sessionStorage.setItem('blog:opened','1')}catch{}
 const svg=stage.querySelector('svg')
 const strokes=[...svg.querySelectorAll('mask path')].map(path=>({
  path,ink:path.parentNode.nextElementSibling,
  at:+path.dataset.at,duration:+path.dataset.length
 }))
 const start=()=>{
  document.body.classList.add('signing')
  stage.hidden=false
  let origin
  const tick=time=>{
   if(!stage.isConnected)return
   if(origin===undefined)origin=time
   const elapsed=(time-origin)*1.04
   for(const s of strokes){
    if(s.done || elapsed<s.at)continue
    const p=Math.min(1,(elapsed-s.at)/s.duration)
    const progress=p-.58*Math.sin(2*Math.PI*p)/(2*Math.PI)
    s.path.setAttribute('stroke-dashoffset',String(1-progress))
    if(p===1){s.done=true;s.ink.removeAttribute('mask')}
   }
   if(elapsed<1880){requestAnimationFrame(tick);return}
   const from=svg.getBoundingClientRect(),to=brand.querySelector('svg').getBoundingClientRect()
   if(!to.width){finish();return}
   const dx=to.left-from.left,dy=to.top-from.top
   const timing={duration:520,easing:'cubic-bezier(.61,0,.17,1)',fill:'forwards'}
   stage.animate([{backgroundColor:'#fff',offset:0},{backgroundColor:'rgba(255,255,255,.94)',offset:.38},{backgroundColor:'rgba(255,255,255,0)',offset:1}],timing)
   const dock=svg.animate([{transform:'translate(0px,0px) scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+(to.width/from.width)+')'}],timing)
   dock.onfinish=finish
  }
  requestAnimationFrame(tick)
 }
 for(const type of ['pointerdown','keydown','wheel','pagehide','hashchange','popstate'])window.addEventListener(type,finish,{once:true,passive:true,capture:true,signal:aborter.signal})
 reduced.addEventListener('change',finish,{once:true,signal:aborter.signal})
 setTimeout(finish,5500)
 if(replay)stage.animate([{opacity:0},{opacity:1}],{duration:240})
 start()
 }
 play(original,false)
})()
