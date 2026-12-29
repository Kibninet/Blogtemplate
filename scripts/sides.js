// A single opening fraction controls both desktop rails. No reflow of the lesson.
const sides33=(()=>{
 const body=document.body,year=$('#year'),narrow=matchMedia('(max-width:800px)')
 const clamp=x=>Math.min(1,Math.max(0,x))
 let drag,blockClick=0,modalMotion,frame=0
 const reader=()=>!stacked.matches&&body.classList.contains('reading')
 const home=()=>home17&&!narrow.matches
 const rail=()=>reader()?dir:homeSlot
 const notes=()=>$('article:not([hidden]) .margins')
 function sync(){
  const on=!body.classList.contains('focus33')
  dir.inert=reader()&&!on
  const d=notes()
  if(d)d.inert=reader()&&!on
  if(home()&&!dir.open&&shelf.parentNode!==homeSlot)homeSlot.append(shelf)
  if(reader()){
   menuButton.setAttribute('aria-expanded',String(on))
   menuButton.setAttribute('aria-label',on?'收起目录与注释':'展开目录与注释')
   menuButton.setAttribute('aria-controls','directory')
  }
 }
 function set(open){
  if(home17&&narrow.matches){if(!open)collapse17();return}
  if(reader()){
   body.classList.toggle('focus33',!open);sync()
  }else if(home()){
   dock17=open
   if(shelf.parentNode!==homeSlot)homeSlot.append(shelf)
   menuButton.setAttribute('aria-controls','homeMenu')
   menuButton.removeAttribute('aria-haspopup')
   homeSlot.inert=!open
   homeSlot.setAttribute('aria-hidden',String(!open))
   year.classList.toggle('closed',!open)
   menuButton.setAttribute('aria-expanded',String(open))
   menuButton.setAttribute('aria-label',open?'收起目录':'展开目录')
  }
 }
 function toggle(){
  if(reader())set(body.classList.contains('focus33'))
  else if(home())set(!dock17)
  else return false
  return true
 }
 // A sheet has one vertical motion, including dismissal during entry.
 const sheets43=new WeakMap()
 function sheet43(d,opening,after){
  if(!d.open)return
  const old=sheets43.get(d)
  if(old&&!opening&&old.closing)return
  const top=d.style.transform||(old?getComputedStyle(d).transform:opening?'translateY(101%)':'translateY(0)')
  old?.animation.cancel()
  d.style.removeProperty('transform')
  const finish=()=>{
   sheets43.delete(d)
   if(!opening&&d.open){d.close();after?.()}
  }
  if(reduceMotion.matches||!d.animate||document.hidden){finish();return}
  const animation=d.animate([{transform:top},{transform:opening?'translateY(0)':'translateY(101%)'}],
    {duration:opening?485:365,easing:opening?'cubic-bezier(.24,.72,.24,1)':'cubic-bezier(.34,.02,.48,1)',fill:'both'})
  sheets43.set(d,{animation,closing:!opening})
  animation.onfinish=()=>{
   if(sheets43.get(d)?.animation!==animation)return
   finish();animation.cancel()
  }
 }
 for(const panel of all('dialog.sheet,dialog.margins')){
  const head=panel.querySelector('.sheetHead,.nbar')
  if(!head)continue
  let pull
  head.addEventListener('pointerdown',e=>{
   if(!phone.matches||!panel.open||e.button!==0||!e.isPrimary||e.target.closest('button,a,select')||sheets43.get(panel)?.closing)return
   pull={id:e.pointerId,start:e.clientY,dy:0}
   head.setPointerCapture(e.pointerId)
  })
  head.addEventListener('pointermove',e=>{
   if(!pull||pull.id!==e.pointerId)return
   if(!pull.moved){
    if(e.clientY-pull.start<5)return
    pull.moved=true
    pull.start-=panel.getBoundingClientRect().top-(innerHeight-panel.offsetHeight)
    sheets43.get(panel)?.animation.cancel()
    sheets43.delete(panel)
   }
   pull.dy=Math.max(0,e.clientY-pull.start)
   panel.style.transform='translateY('+pull.dy+'px)'
  })
  const release=e=>{
   if(!pull||pull.id!==e.pointerId)return
   const {moved,dy}=pull;pull=null
   if(moved)sheet43(panel,e.type!=='pointerup'||dy<Math.min(106,panel.offsetHeight*.25))
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])head.addEventListener(type,release)
  panel.addEventListener('close',()=>{
   if(panel.open)return
   pull=null;sheets43.get(panel)?.animation.cancel();sheets43.delete(panel)
   panel.style.removeProperty('transform')
  })
 }
 function slide(d,opening,after){
  if(phone.matches&&d.matches('.sheet,.margins'))return sheet43(d,opening,after)
  if(!d.open)return
  const dirSign=d===dir?-1:1
  const fresh=opening&&!d.style.transform
  const start=d.style.transform||(opening?'translateX('+dirSign*102+'%)':getComputedStyle(d).transform)
  modalMotion?.cancel()
  d.classList.add('sliding45')
  d.classList.toggle('leaving',!opening)
  d.style.removeProperty('transform')
  d.style.removeProperty('--shade33')
  const finish=()=>{
   if(!opening&&d.open){d.close();after?.()}
   d.classList.remove('leaving','sliding45')
  }
  if(reduceMotion.matches||!d.animate){finish();return}
  const m=modalMotion=d.animate([{transform:start},{transform:opening?'translateX(0)':'translateX('+dirSign*103+'%)'}],{duration:opening?595:515,easing:'cubic-bezier(.38,.08,.22,1)',fill:'both'})
  // Start after the browser has painted and focused the new modal.
  if(fresh){
   m.pause()
   requestAnimationFrame(()=>{if(m===modalMotion&&m.playState==='paused')m.play()})
  }
  m.finished.then(()=>{if(m===modalMotion){finish();m.cancel();modalMotion=null}},()=>{})
 }
 function paint(g){
  if(g.dialog){
   g.node.style.transform='translateX('+((1-g.p)*g.sign*-102)+'%)'
   g.node.style.setProperty('--shade33',.2*g.p)
  }else{
   const a=g.p
   g.node.style.translate=(a-1)*g.left+'px 0'
   g.node.style.opacity=a
   if(g.right){g.right.style.translate=(1-a)*g.rightWidth+'px 0';g.right.style.opacity=a}
   g.center.style.translate=(1-a)*g.shift+'px 0'
  }
 }
 function end(e,abort=false){
  const g=drag
  if(!g||e&&g.id!==e.pointerId)return
  drag=null;cancelAnimationFrame(frame)
  if(!g.moved)return
  blockClick=performance.now()+100
  if(g.capture?.hasPointerCapture(g.id))g.capture.releasePointerCapture(g.id)
  const open=abort?g.initial:g.initial?g.p>.62:g.p>.38
  paint(g)
  if(g.dialog){slide(g.node,open);return}
  void g.node.offsetWidth
  body.classList.remove('drag33')
  set(open)
  for(const n of [g.node,g.right,g.center])if(n){n.style.removeProperty('translate');n.style.removeProperty('opacity')}
 }
 document.addEventListener('dragstart',e=>{if(drag&&e.target.closest('#directory,#homeMenu,.margins'))e.preventDefault()},true)
 document.addEventListener('pointerdown',e=>{
  blockClick=0
  if(e.button!==0||!e.isPrimary||drag||body.classList.contains('drawing33')||e.target.closest('#inkRack35,#inkTools33,select,input,textarea,pre,[contenteditable],.trace'))return
  const modal=$('dialog[open]')
  let node,right,center,sign=1,initial=true,dialog=false
  const edge=e.clientX<=22?1:e.clientX>=innerWidth-22?-1:0
  if(modal){
   if(phone.matches&&modal.matches('.margins,.sheet'))return
   if(!modal.matches('#directory,.margins')||!modal.contains(e.target))return
   dialog=true;node=modal;sign=node===dir?1:-1
  }else if(reader()||home()){
   node=rail()
   right=reader()?notes():null
   initial=reader()?!body.classList.contains('focus33'):dock17
   center=reader()?$('article:not([hidden]) .lesson'):$('#homeMain')
   if(right?.contains(e.target)||right&&edge===-1)sign=-1
   else if(!node.contains(e.target)&&edge!==1)return
  }else if(edge&&(!home17||!dock17)){
   if(phone.matches&&edge===-1)return
   node=edge===1?dir:notes()
   if(!node)return
   dialog=true;sign=edge;initial=false
  }else if(home17&&dock17&&homeSlot.contains(e.target)){
   node=homeSlot;center=$('#homeMain')
  }else return
  const left=node.offsetWidth, rightWidth=right?.offsetWidth||0
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,sign,initial,p:+initial,dialog,node,right,center,left,rightWidth,
   shift:right?(rightWidth-left)/2:-left/2,span:Math.max(100,Math.min(innerWidth*.64,sign===1?left:rightWidth||left)),capture:e.target}
 },true)
 document.addEventListener('pointermove',e=>{
  const g=drag
  if(!g||g.id!==e.pointerId)return
  const dx=(e.clientX-g.x)*g.sign,dy=e.clientY-g.y
  if(!g.moved){
   if(Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
   if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy)*1.3)return
   if(g.initial?dx>0:dx<0){drag=null;return}
   g.moved=true
   if(g.dialog){
    if(!g.initial){
     if(g.node===dir)menuButton.click()
     else $('#openNotes').click()
    }
    modalMotion?.cancel()
    g.node.classList.add('sliding45')
    g.node.classList.remove('leaving')
    g.capture=g.node
   }else body.classList.add('drag33')
   if(g.capture.isConnected)g.capture.setPointerCapture(e.pointerId)
  }
  if(e.cancelable)e.preventDefault()
  g.p=clamp(+g.initial+dx/g.span)
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>paint(g))
 },true)
 document.addEventListener('pointerup',e=>end(e),true)
 document.addEventListener('pointercancel',e=>end(e,true),true)
 document.addEventListener('click',e=>{
  if(performance.now()<blockClick&&e.detail){e.stopImmediatePropagation();e.preventDefault();blockClick=0}
 },true)
 for(const d of all('.margins')){
  d.querySelector('.closeN').onclick=()=>slide(d,false)
  d.addEventListener('cancel',e=>{e.preventDefault();slide(d,false)})
  d.addEventListener('click',e=>{
   if(e.target!==d)return
   const r=d.getBoundingClientRect()
   if(e.clientX<r.left||e.clientY<r.top||e.clientY>r.bottom){e.stopImmediatePropagation();slide(d,false)}
  },true)
 }
 for(const m of [stacked,narrow])m.addEventListener('change',()=>{end(null,true);sync()})
 window.addEventListener('chapterchange',()=>{end(null,true);sync()})
 window.addEventListener('blur',()=>end(null,true))
 return {toggle,slide,set}
})()
