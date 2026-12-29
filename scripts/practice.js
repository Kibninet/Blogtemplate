// Answers and the review queue never leave the browser.
;(()=>{
 const mistakes=new Set(remember.get('review',[]))
 for(const list of all('.choices[data-answer]')){
  const card=list.closest('.worked'), id=card.id
  const status=card.querySelector('.feedback')
  const buttons=[...list.querySelectorAll('button')]
  const correct=buttons[Number(list.dataset.answer)]
  if(!correct)continue
  list.addEventListener('click',e=>{
   const chosen=e.target.closest('button')
   if(!chosen)return
   const ok=chosen===correct
   if(ok)mistakes.delete(id)
   else mistakes.add(id)
   remember.set('review',[...mistakes])
   buttons.forEach(b=>b.disabled=true)
   chosen.classList.add('picked')
   correct.classList.add('correct')
   status.textContent=ok?'回答正确':'已加入错题'
   const details=card.querySelector('.reason')
   if(details)details.open=true
   const reset=document.createElement('button')
   reset.textContent='重新作答'
   reset.onclick=()=>{
    buttons.forEach(b=>{b.disabled=false;b.classList.remove('picked','correct')})
    if(details)details.open=false
    status.replaceChildren()
    buttons[0].focus()
   }
   status.append('　',reset)
  })
 }
 for(const page of all('[id^="papers-s"]')){
  const items=Array.from(page.querySelectorAll('.entry'))
  let filtered=false
  if(!items.some(link=>marker(link.hash.slice(1))?.querySelector('.choices')))continue
  const view=document.createElement('button')
  view.textContent='只看错题'
  function update(){
   view.setAttribute('aria-pressed',String(filtered))
   view.textContent=filtered?'全部题目':'只看错题'
   items.forEach(link=>link.hidden=filtered&&!mistakes.has(link.hash.slice(1)))
  }
  view.onclick=()=>{filtered=!filtered;update()}
  page.querySelector('h1').after(view)
  window.addEventListener('chapterchange',()=>{if(!page.hidden)update()})
 }
})()
