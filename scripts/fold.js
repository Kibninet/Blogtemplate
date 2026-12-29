const folds=new Map()
function finishFold(d,settle=true){
 const f=folds.get(d)
 if(!f)return
 folds.delete(d)
 if(settle)d.open=f.expand
 for(const animation of f.fx)animation.cancel()
 d.classList.remove('folding','closing')
}
function settleFolds(){for(const d of folds.keys())finishFold(d)}
document.addEventListener('click',e=>{
 const summary=e.target.closest('#shelf details > summary,.worked details.reason > summary')
 if(!summary||e.defaultPrevented||e.target.closest('a,button,input'))return
 const d=summary.parentElement, last=folds.get(d)
 if(!d.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 e.preventDefault()
 const expand=last?!last.expand:!d.open
 const from=d.getBoundingClientRect().height
 const section=summary.nextElementSibling
 const alpha=last&&section?Number(getComputedStyle(section).opacity):expand?0:1
 finishFold(d,false)
 d.open=true
 d.classList.add('folding')
 d.classList.toggle('closing',!expand)
 const trim=parseFloat(getComputedStyle(d).paddingTop)||0
 const closed=trim+summary.getBoundingClientRect().height
 const full=d.getBoundingClientRect().height
 const to=expand?full:closed
 const span=Math.min(1,Math.abs(to-from)/Math.max(1,full-closed))
 const opts={duration:Math.max(165,(expand?460:390)*Math.sqrt(span)),easing:'cubic-bezier(.25,.7,.25,1)',fill:'both'}
 const height=d.animate([{height:from+'px'},{height:to+'px'}],opts)
 const fx=[height]
 const children=Array.from(d.children).slice(1)
 for(const child of children){
  fx.push(child.animate([{opacity:alpha,transform:'translateY('+(-4*(1-alpha))+'px)'},{opacity:expand?1:0,transform:expand?'translateY(0)':'translateY(-4px)'}],opts))
 }
 folds.set(d,{fx,expand})
 height.onfinish=()=>{if(folds.get(d)?.fx===fx)finishFold(d)}
})
addEventListener('beforeprint',settleFolds)
addEventListener('resize',settleFolds)
