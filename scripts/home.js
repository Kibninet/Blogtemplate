const verses=site.quotes
const shelf=$('#shelf'),homeSlot=$('#homeMenu'),menuButton=$('#menu')
let depth17=0, dock17=true, home17=true
const crumbs17=$('#shelfPath'),paths17=Array.from(crumbs17.querySelectorAll('button')),subjects17=$('#shelf aside')
function level17(next,animate=true){
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const rects=animate&&!reduced&&paths17.map(el=>el.getBoundingClientRect())
 const prev=+shelf.dataset.depth
 shelf.dataset.depth=next
 if(home17)depth17=next
 paths17.forEach((el,i)=>{
   el.hidden=i>next
   el.setAttribute('aria-expanded',String(i<next))
   if(animate)el.getAnimations().forEach(a=>a.cancel())
 })
 subjects17.hidden=next<2
 if(animate&&!reduced&&next!==prev){
  const opts={duration:470,easing:'cubic-bezier(.2,.72,.24,1)'}
  paths17.forEach((el,i)=>{
   if(el.hidden)return
   const cur=el.getBoundingClientRect(),r=rects[i]
   el.animate([r.width?{transform:'translate('+(r.left-cur.left)+'px,'+(r.top-cur.top)+'px)'}:{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],opts)
  })
  if(next===2)subjects17.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{...opts,delay:90,fill:'backwards'})
 }
}
paths17.forEach((btn,i)=>btn.onclick=()=>{
 settleFolds()
 const next= +shelf.dataset.depth===i ? i+1 : i
 if(next<2)subjects17.querySelectorAll('details[open]').forEach(d=>d.open=false)
 level17(next)
})
function configureShelf(home){
 home17=home
 const parent=home&&(dock17||innerWidth>800)?homeSlot:dir
 if(shelf.parentNode!==parent)parent.append(shelf)
 document.body.classList.toggle('welcome',home)
 const isDocked=home&&dock17
 menuButton.setAttribute('aria-controls',isDocked?'homeMenu':'directory')
 menuButton.setAttribute('aria-label',isDocked?'收起目录':'打开目录')
 menuButton.setAttribute('aria-expanded',String(isDocked))
 if(isDocked)menuButton.removeAttribute('aria-haspopup')
 else menuButton.setAttribute('aria-haspopup','dialog')
 $('#pinShelf').hidden=!home
 homeSlot.inert=!isDocked
 homeSlot.setAttribute('aria-hidden',String(!isDocked))
 $('#year').classList.toggle('closed',!isDocked)
 level17(home?depth17:2,false)
}
function collapse17(){
 dock17=false
 menuButton.focus()
 $('#year').classList.add('closed')
 homeSlot.inert=true
 homeSlot.setAttribute('aria-hidden','true')
 menuButton.setAttribute('aria-expanded','false')
 menuButton.setAttribute('aria-label','打开目录')
 menuButton.setAttribute('aria-controls','directory')
 menuButton.setAttribute('aria-haspopup','dialog')
}
function updateReaderMenu(){
 if(document.body.classList.contains('reading')&&matchMedia('(min-width:1080px)').matches){
  const shown=!document.body.classList.contains('focus33')
  menuButton.setAttribute('aria-expanded',String(shown))
  menuButton.setAttribute('aria-label',shown?'收起目录':'打开目录')
  menuButton.removeAttribute('aria-haspopup')
 }
}
menuButton.onclick=()=>{
 if(sides33.toggle())return
 if(home17&&dock17){collapse17();return}
 visited[previous]=scrollY
 if(home17)configureShelf(true)
 dir.classList.remove('leaving')
 dir.showModal()
 sides33.slide(dir,true)
 menuButton.setAttribute('aria-expanded','true')
}
function hideDirectory(after){
 if(dir.open&&!dir.classList.contains('leaving'))sides33.slide(dir,false,after)
}
dir.addEventListener('cancel',e=>{e.preventDefault();hideDirectory()})
$('#pinShelf').onclick=()=>hideDirectory(()=>{dock17=true;configureShelf(true);menuButton.focus()})
dir.addEventListener('close',()=>{if(!dir.open&&!(home17&&dock17))menuButton.setAttribute('aria-expanded','false')})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.defaultPrevented&&!document.body.classList.contains('signing')&&home17&&dock17&&!$('dialog[open]'))menuButton.click()
})

let lastVerse=-1,remaining19=[]
function chooseVerse(){
 if(!verses.length){
  $('#verse').textContent=site.title
  $('#verse').classList.add('plain')
  return
 }
 try{
  lastVerse=Number(localStorage.getItem('blog-last-verse')??lastVerse)
  const stored=JSON.parse(localStorage.getItem('blog-verses-'+verses.length))
  if(Array.isArray(stored)&&stored.every(i=>Number.isInteger(i)&&verses[i]))remaining19=stored
 }catch{}
 if(!remaining19.length){
   remaining19=verses.map((_,i)=>i)
   for(let j=remaining19.length-1;j>0;j--){
     const k=Math.floor(Math.random()*(j+1))
     ;[remaining19[k],remaining19[j]]=[remaining19[j],remaining19[k]]
   }
 }
 // Spread poems by the same author apart, even across rounds.
 const fresh=remaining19.length===verses.length
 let pick=fresh ? remaining19.findIndex(i=>verses[i][0].includes('\n')&&verses[i][1]!==verses[lastVerse]?.[1]) : -1
 if(pick<0)pick=remaining19.findIndex(i=>i!==lastVerse&&verses[i][1]!==verses[lastVerse]?.[1])
 const i=remaining19.splice(pick<0?0:pick,1)[0]
 lastVerse=i
 try{
   localStorage.setItem('blog-last-verse',String(i))
   localStorage.setItem('blog-verses-'+verses.length,JSON.stringify(remaining19))
 }catch{}
 const [verse,author,poem,source]=verses[i]
 const quote=$('#verse')
 quote.textContent=verse
 quote.classList.toggle('stanza',verse.includes('\n'))
 const credit=$('#verseCredit')
 credit.textContent=(author||'')+(poem?'《'+poem+'》':'')
 if(/^https?:\/\//i.test(source))credit.href=source
 else credit.removeAttribute('href')
}

addEventListener('pageshow',e=>{if(e.persisted&&home17)chooseVerse()})
