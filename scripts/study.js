// Follow the last concept crossing the reading line. Only the main scroll drives this.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let reading=null,frame=0,hold=null
const headingChoices=new Map()
const modals19=all('dialog')
function currentHeading(){
 const list=reading.headings
 const top=$('header').getBoundingClientRect().bottom
 const line=top+Math.min(215,Math.max(80,(innerHeight-top)*.29))
 if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2)return list.at(-1)
 let lo=0,hi=list.length
 while(lo<hi){const mid=(lo+hi)>>1;if(list[mid].getBoundingClientRect().top<=line)lo=mid+1;else hi=mid}
 return list[Math.max(0,lo-1)]
}
function follow(){
 frame=0
 if(!reading||flight19||modals19.some(d=>d.open))return
 if(hold&&Math.abs(scrollY-hold.y)<3)return
 hold=null
 const h=currentHeading()
 if(!h||reading.active===h.id)return
 const {article}=reading
 const page=headingChoices.get(h.id)||article.querySelector('.worked[data-for="'+h.id+'"]')
 if(!page)return
 attachMargin(article,h,page)
 if(!stacked.matches)fit(page)
}
function scheduleFollow(){if(reading&&!flight19&&!frame)frame=requestAnimationFrame(follow)}
addEventListener('scroll',scheduleFollow,{passive:true})
addEventListener('resize',()=>{hold=null;scheduleFollow()})
const observer=new ResizeObserver(scheduleFollow)
function watchArticle(a,target,restore){
 observer.disconnect()
 reading=null;hold=null
 if(!a.matches('article'))return
 const panel=a.querySelector('.margins')
 reading={article:a,headings:[...a.querySelectorAll('.body h4')],active:panel.querySelector('.worked:not([hidden])')?.dataset.for}
 observer.observe(a.querySelector('.lesson'))
 const direct=target?.closest('.worked')
 if(!restore&&(direct||target?.matches('h4'))){
   if(direct)headingChoices.set(direct.dataset.for,direct)
   hold={y:scrollY}
 }else follow()
 scheduleFollow()
}
