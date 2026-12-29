const ink33=(()=>{
 const btn=$('#draw33'),tray=document.createElement('div')
 const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag)
 const shapes={
  pen:'M4 16 16 4l4 4-12 12-5 1Zm10-10 4 4',
  erase:'M3 14 14 3l7 7-10 10H9Zm5-5 7 7M10 20h11',
  pan:'M5 12V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l2-3q2-2 3 0l-4 8q-1 2-4 2H9q-4-1-4-9Z',
  undo:'m9 5-6 5 6 5M4 10h10q7 0 7 8',
  redo:'m15 5 6 5-6 5m5-5H10q-7 0-7 8',
  clear:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  done:'m3 12 6 6L21 6'
 }
 const icons={}
 tray.id='inkTools33';tray.hidden=true
 tray.setAttribute('role','group');tray.setAttribute('aria-label','涂鸦工具')
 document.body.append(tray)
 const hint=document.createElement('span');hint.id='inkHint33';hint.setAttribute('role','status');document.body.append(hint)
 let timer
 function say(t){clearTimeout(timer);hint.textContent=t;timer=setTimeout(()=>hint.textContent='',3200)}
 const tools=['画笔','橡皮擦','移动页面','撤销','重做','清空本页个人笔迹','完成']
 Object.keys(shapes).forEach((key,i)=>{
  const b=icons[key]=document.createElement('button')
  b.title=tools[i];b.setAttribute('aria-label',b.title)
  const v=svg('svg'),p=svg('path');v.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',shapes[key]);v.append(p);b.append(v)
  b.onclick=()=>action(key);tray.append(b)
 })
 let host,paper,shared,layer,key,home,tool='pen',active=false,strokes=[],undo=[],redo=[],draft,frame,notice=false
 const sharedInk=null
 const round=x=>Math.round(x*100)/100
 // Floating writing penTools. Only drawing attributes travel with shared strokes.
 const rack=document.createElement('aside'),penTools=document.createElement('div'),swatches=document.createElement('div'),fly=document.createElement('div')
 rack.id='inkRack35';rack.hidden=true;rack.setAttribute('aria-label','书写工具')
 penTools.className='tools35';swatches.className='colors35';fly.className='fly35';fly.hidden=true
 rack.append(swatches,penTools,fly);document.body.append(rack)
 const entries={
  pen:['签字笔','M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4M4 16l4 4'],
  pencil:['铅笔','m3 21 2-7L17 2l5 5L10 19Zm2-7 5 5m4-14 5 5M8 16 16 8'],
  marker:['荧光笔','m6 15 10-12 6 5-10 12Zm1 1-4 3 4 2 3-3M12 8l6 5'],
  nib:['钢笔','m3 21 4-12 7-3 4 4-3 7Zm0 0 7-7m2-10 8 8 2-3-7-7ZM12 13a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 1 1 2.8 0'],
  erase:['橡皮擦',shapes.erase],text:['文字','M3 8V5h12v3M9 5v15m-3 0h6m3-8h6m-4-3v9q0 3 4 1'],
  select:['框选并移动','M3 7V3h4m4 0h2m4 0h4v4m0 4v2m0 4v4h-4m-4 0h-2m-4 0H3v-4m0-4v-2'],
  shapes:['插入图形','M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18Zm0 5v8m-4-4h8'],
  voice:['本地录音','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Zm-4 6v1a7 7 0 0 0 14 0v-1m-7 8v3'],
  pan:['移动页面',shapes.pan],hide:['收起工具栏','m6 9 6 6 6-6'],
  line:['直线','M4 19 20 5'],arrow:['箭头','M4 19 20 5H9m11 0v11'],rect:['矩形','M3 5h18v14H3Z'],oval:['椭圆','M2 12a10 7 0 1 0 20 0 10 7 0 1 0-20 0'],
  copy:['复制选区','M8 8h12v13H8ZM4 16H3V3h12v1'],drop:['删除选区',shapes.clear],edit:['编辑文字','M4 16 16 4l4 4-12 12-5 1Zm10-10 4 4']
 }
 const brushes=['pen','pencil','marker','nib'],figures=['line','arrow','rect','oval']
 const widths={pen:[1.2,2.2,4.5],pencil:[1,1.8,3.5],marker:[9,16,25],nib:[2,4,7],text:[15,21,30]}
 const defaults={marker:'#ffdc54',pencil:'#55585f',pen:'#17181a',nib:'#24416a'}
 const palette=[['墨黑','#17181a'],['石墨','#757982'],['蓝色','#3879d5'],['绿色','#23866b'],['红色','#d75051'],['黄色','#ffdc54'],['紫色','#8657b6']]
 const defaultPrefs={colors:{...defaults},sizes:{},side:'right',y:.48,last:'pen'}
 let pref=defaultPrefs
 try{pref={...defaultPrefs,...JSON.parse(localStorage.getItem('blog:tools35'))}}catch{}
 let picked=[],collapsed=false,paletteOpen=true,gripDrag=null
 let lastBrush=[...brushes,'text',...figures].includes(pref.last)?pref.last:'pen'
 const storePrefs=()=>{try{localStorage.setItem('blog:tools35',JSON.stringify(pref))}catch{}}
 const choice=()=>[...brushes,'text',...figures].includes(tool)?tool:lastBrush
 const strokeColor=()=>pref.colors[choice()]||defaults.pen
 const strokeSize=()=> (widths[choice()]||widths.pen)[pref.sizes[choice()]??1]
 function control(parent,title,d,act){
  const b=document.createElement('button');b.type='button';b.title=title;b.setAttribute('aria-label',title)
  if(d){const v=svg('svg'),p=svg('path');v.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',d);v.append(p);b.append(v)}
  b.onclick=act;parent.append(b);return b
 }
 function icon(parent,k,act){const [label,d]=entries[k];const b=control(parent,label,d,act);b.dataset.k=k;return b}
 // Change the active tool synchronously. Motion only mirrors its confirmed state.
 const motion38=matchMedia('(prefers-reduced-motion:reduce)')
 const animate38=()=>!motion38.matches&&typeof rack.animate==='function'
 const glide38='cubic-bezier(.24,.69,.23,1)'
 let trayMotion,flyMotion,flyFrame
 function palette38(show,immediate){
  if(!immediate&&swatches.inert===!show)return
  swatches.inert=!show
  if(immediate||!animate38()){
   swatches.hidden=!show
   swatches.classList.toggle('shut38',!show)
   return
  }
  if(show&&swatches.hidden){
   swatches.hidden=false
   swatches.classList.add('shut38')
   void swatches.offsetWidth
  }
  swatches.classList.toggle('shut38',!show)
 }
 swatches.addEventListener('transitionend',e=>{
  if(e.target===swatches&&e.propertyName==='width'&&swatches.inert)swatches.hidden=true
 })
 // Keep the edge attached to its dock. Only the glass changes shape, never the glyphs.
 let folding39=null
 function settle39(){
  if(!folding39)return
  const {closing,animations,token}=folding39
  folding39=null
  for(const a of animations){a.onfinish=null;a.cancel()}
  token.remove()
  rack.classList.remove('folding39')
  collapsed=closing
  syncRack()
  if(gripDrag)dockRack()
 }
 rack.addEventListener('click',e=>{
  if(!folding39)return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.detail&&suppressExpand){suppressExpand=false;return}
  fold38()
 },true)
 function fold38(){
  if(folding39){
   folding39.closing=!folding39.closing
   for(const a of folding39.animations)a.reverse()
   return
  }
  trayMotion?.cancel()
  const closing=!collapsed
  if(!animate38()){collapsed=closing;syncRack();if(gripDrag)dockRack();return}
  const scroll=penTools.scrollTop
  rack.classList.add('measure39')
  collapsed=true;syncRack();dockRack()
  const mini=rack.getBoundingClientRect()
  const token=document.createElement('div')
  token.className='token39';token.setAttribute('aria-hidden','true')
  for(const el of penTools.querySelectorAll('.recording35,[data-k=hide]')){
   const glyph=document.createElement('span')
   glyph.append(el.querySelector('svg').cloneNode(true))
   if(el===icons.hide)glyph.style.setProperty('--tone39',el.style.getPropertyValue('--compactInk'))
   else glyph.className='recording35'
   token.append(glyph)
  }
  collapsed=false;syncRack();dockRack()
  penTools.scrollTop=scroll
  const full=rack.getBoundingClientRect()
  for(const el of [penTools,swatches]){
   const rect=el.getBoundingClientRect()
   el.style.setProperty('--expanded39',rect.height+'px')
  }
  rack.append(token)
  rack.classList.add('folding39')
  rack.classList.remove('measure39')
  const animations=[]
  function play(el,frames){
   const a=el.animate(frames,{duration:520,fill:'both',easing:'cubic-bezier(.38,.04,.22,1)',direction:closing?'normal':'reverse'})
   animations.push(a);return a
  }
  const size=(r,rad)=>({height:r.height+'px',width:r.width+'px',borderRadius:rad+'px',transform:'translateY('+(r.top-full.top)+'px)'})
  const glass=play(rack,[size(full,26),size(mini,30)])
  play(penTools,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.84)',offset:.68},{opacity:0}])
  play(swatches,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(pref.side==='left'?-12:12)+'px) scale(.94)',offset:.42},{opacity:0}])
  play(token,[{opacity:0},{opacity:0,transform:'scale(.63)',offset:.54},{opacity:1,transform:'scale(1.06)',offset:.9},{opacity:1,transform:'scale(1)'}])
  folding39={closing,animations,token}
  glass.onfinish=()=>{if(folding39?.token===token)settle39()}
 }

 function clearFly38(){
  delete fly.dataset.leaving
  fly.hidden=true;fly.replaceChildren();fly.style.translate=''
 }
 function dismissFly(immediate=false){
  if(fly.hidden||fly.inert&&!immediate)return
  forgetPlayer()
  cancelAnimationFrame(flyFrame)
  fly.dataset.leaving=fly.dataset.type
  delete fly.dataset.type
  fly.inert=true
  if(icons.erase)icons.erase.setAttribute('aria-expanded','false')
  const {opacity,transform}=getComputedStyle(fly)
  flyMotion?.cancel()
  if(immediate||!animate38()||rack.hidden){clearFly38();return}
  const offset=rack.dataset.side==='left'?-13:13
  flyMotion=fly.animate([{opacity,transform},{opacity:0,transform:'translateX('+offset+'px) scale(.93)'}],{duration:245,easing:'cubic-bezier(.4,0,.65,1)',fill:'forwards'})
  flyMotion.onfinish=()=>{if(fly.inert)clearFly38()}
 }
 function popup(kind){
  dismissFly(true)
  flyMotion?.cancel()
  fly.dataset.type=kind;fly.inert=false;fly.hidden=false
  icons.erase.setAttribute('aria-expanded',String(kind==='eraser'))
  flyFrame=requestAnimationFrame(()=>{
   if(fly.hidden||fly.inert)return
   const r=fly.getBoundingClientRect()
   fly.style.translate='0 '+(Math.max(8-r.top,Math.min(0,innerHeight-r.bottom-8)))+'px'
  })
  if(animate38()){
   const offset=rack.dataset.side==='left'?-16:16
   fly.style.transformOrigin=(offset<0?'left':'right')+' center'
   flyMotion=fly.animate([{opacity:0,transform:'translateX('+offset+'px) scale(.9)'},{opacity:1,transform:'none'}],{duration:345,easing:glide38})
  }
 }

 function activate(k){
  if(draft)finish()
  if((k==='erase'&&fly.dataset.type==='eraser')||(k==='shapes'&&fly.dataset.type==='shapes')||(k==='voice'&&fly.dataset.type==='audio')){dismissFly();return}
  dismissFly(k==='hide')
  if(k==='hide'){fold38();return}
  if(k==='shapes'){
   popup('shapes');for(const f of figures)icon(fly,f,()=>activate(f))
   return
  }
  if(k==='voice'){audioMenu();return}
  picked=[]
  if([...brushes,'text',...figures].includes(k)){
   paletteOpen=tool!==k||!paletteOpen
   lastBrush=pref.last=k;storePrefs()
  }
  tool=k;update();redraw()
  if(k==='erase')eraserChoices()
 }
 const grip=control(penTools,'拖动工具栏','M6 10h12M6 14h12',()=>{})
 grip.className='grip35'
 for(const k of [...brushes,'erase','text','select','shapes','voice','pan','hide']){
  icons[k]?.remove()
  icons[k]=icon(penTools,k,()=>activate(k))
 }
 const custom=document.createElement('input')
 custom.type='color';custom.className='custom35';custom.setAttribute('aria-label','自定义墨色')
 swatches.append(custom)
 const setColor=c=>{
  pref.colors[choice()]=c;storePrefs()
  if(picked.length)editSelection('color',c)
  else if(tool!==choice())activate(choice())
  syncRack()
 }
 custom.onchange=()=>setColor(custom.value)
 for(const [name,color] of palette){
  const b=control(swatches,name,'',()=>setColor(color))
  b.className='dot35';b.dataset.color=color;b.style.setProperty('--tone',color)
 }
 for(const [i,size] of [3,6,10].entries()){
  const b=control(swatches,['细','中','粗'][i]+'笔画','',()=>{
   pref.sizes[choice()]=i;storePrefs()
   if(picked.length)editSelection('width',strokeSize())
   else if(tool!==choice())activate(choice())
   syncRack()
  })
  b.className='size35';b.dataset.size=i;b.style.setProperty('--size',size+'px')
 }
 function dockRack(){
  rack.dataset.side=pref.side
  rack.style.left='';rack.style.right=''
  const room=innerHeight-rack.offsetHeight
  const topSpace=innerWidth<=760?50:8,foot=innerWidth<=760&&document.body.classList.contains('reading')?72:6
  rack.style.top=Math.round(Math.max(topSpace,Math.min(room-foot,pref.y*innerHeight-rack.offsetHeight/2)))+'px'
 }
 // Keep the glass mounted through the last frame, also when quickly toggled.
 let rackSlide45
 function showRack45(show){
  if(show===!rack.inert&&!rack.hidden)return
  const from=rackSlide45?getComputedStyle(rack).transform:null
  rackSlide45?.cancel()
  rackSlide45=null
  rack.inert=!show
  if(!animate38()||document.hidden||!show&&rack.hidden){rack.hidden=!show;return}
  rack.hidden=false
  const outside=rack.dataset.side==='left'?'translateX(calc(-100% - 42px))':'translateX(calc(100% + 42px))'
  const anim=rackSlide45=rack.animate([{transform:from||(show?outside:'none')},{transform:show?'none':outside}],
   {duration:show?580:480,easing:'cubic-bezier(.38,.08,.22,1)',fill:'both'})
  anim.onfinish=()=>{
   if(rackSlide45!==anim)return
   rack.hidden=!show
   rackSlide45=null;anim.cancel()
  }
 }
 function syncRack(){
  if(folding39){if(!active)settle39();return}
  const wasOpen=!rack.hidden&&!rack.inert,folding=rack.classList.contains('compact35')!==collapsed
  if(!active){trayMotion?.cancel();dismissFly(true);showRack45(false);return}
  rack.dataset.side=pref.side
  showRack45(true)
  rack.classList.toggle('compact35',collapsed)
  palette38(!collapsed&&paletteOpen&&!['pan','erase','select'].includes(tool),!wasOpen||folding)
  icons.erase.setAttribute('aria-expanded',String(fly.dataset.type==='eraser'))
  const currentIcon=entries[tool]||entries.pen
  const label=collapsed?'展开工具栏 · '+currentIcon[0]:'收起工具栏'
  icons.hide.querySelector('path').setAttribute('d',collapsed?currentIcon[1]:entries.hide[1])
  icons.hide.setAttribute('aria-expanded',String(!collapsed))
  icons.hide.style.setProperty('--compactInk',tool===choice()?strokeColor():'transparent')
  icons.hide.title=label;icons.hide.setAttribute('aria-label',label)
  for(const b of penTools.querySelectorAll('[data-k]')){
   const k=b.dataset.k
   if(k==='voice'||k==='hide')continue
   b.setAttribute('aria-pressed',String(k==='shapes'?figures.includes(tool):tool===k))
  }
  custom.value=strokeColor()
  for(const b of swatches.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.color?b.dataset.color===strokeColor():+b.dataset.size===(pref.sizes[choice()]??1)))
  rack.style.setProperty('--pen',strokeColor())
  if(!gripDrag)dockRack()
 }
 let suppressExpand=false
 icons.hide.onclick=e=>{
  if(e.detail&&suppressExpand){suppressExpand=false;return}
  activate('hide')
 }
 grip.onpointerdown=icons.hide.onpointerdown=e=>{
  suppressExpand=false
  if(e.currentTarget===icons.hide&&!collapsed)return
  if(!e.isPrimary||e.button!==0)return
  trayMotion?.cancel();e.preventDefault();dismissFly()
  const r=rack.getBoundingClientRect()
  e.currentTarget.setPointerCapture(e.pointerId)
  gripDrag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX-r.left,y:e.clientY-r.top}
  rack.classList.add('dragging35')
 }
 icons.hide.onpointerup=e=>{
  if(e.pointerType!=='touch'||!collapsed||gripDrag?.id!==e.pointerId||gripDrag.moved)return
  suppressExpand=true
  activate('hide')
  dockRack()
 }
 grip.onpointermove=icons.hide.onpointermove=e=>{
  if(!gripDrag||gripDrag.id!==e.pointerId)return
  if(!gripDrag.moved&&Math.hypot(e.clientX-gripDrag.startX,e.clientY-gripDrag.startY)<5)return
  gripDrag.moved=true
  if(collapsed)suppressExpand=true
  rack.style.right='auto'
  rack.style.left=Math.max(4,Math.min(innerWidth-rack.offsetWidth-4,e.clientX-gripDrag.x))+'px'
  rack.style.top=Math.max(4,Math.min(innerHeight-rack.offsetHeight-4,e.clientY-gripDrag.y))+'px'
 }
 grip.onlostpointercapture=icons.hide.onlostpointercapture=()=>{
  if(!gripDrag)return
  if(!gripDrag.moved){gripDrag=null;rack.classList.remove('dragging35');return}
  const r=rack.getBoundingClientRect()
  pref.side=r.left+r.width/2<innerWidth/2?'left':'right'
  pref.y=(r.top+r.height/2)/innerHeight
  gripDrag=null;rack.classList.remove('dragging35')
  storePrefs();dockRack()
  if(animate38()){
   const dest=rack.getBoundingClientRect()
   trayMotion=rack.animate([{transform:'translate('+(r.left-dest.left)+'px,'+(r.top-dest.top)+'px)'},{transform:'none'}],{duration:380,easing:glide38})
  }
 }
 window.addEventListener('resize',()=>{settle39();if(active){dockRack()}})
 document.addEventListener('pointerdown',e=>{if(!rack.contains(e.target)&&!fly.hidden)dismissFly()},true)

 // Voice memos have no network path. Request capture only after an explicit start.
 let recording=null,voiceURL='',asking=false
 const pageId=()=>host?.closest('.screen')?.id
 function memoDB(page,mode,blob){
  return new Promise((ok,bad)=>{
   const db=indexedDB.open('blog-voice35',1)
   db.onerror=()=>bad(db.error)
   db.onupgradeneeded=()=>db.result.createObjectStore('audio')
   db.onsuccess=()=>{
    const tx=db.result.transaction('audio',mode==='get'?'readonly':'readwrite'),store=tx.objectStore('audio')
    const req=mode==='get'?store.get(page):mode==='put'?store.put(blob,page):store.delete(page)
    tx.oncomplete=()=>{ok(req.result);db.result.close()}
    tx.onabort=()=>{bad(tx.error);db.result.close()}
   }
  })
 }
 function silence(){
  if(!recording)return
  const rec=recording;recording=null
  if(rec.state!=='inactive')rec.stop()
  rec.stream.getTracks().forEach(t=>t.stop())
  icons.voice.classList.remove('recording35')
 }
 function forgetPlayer(){
  fly.querySelector('audio')?.pause()
  if(voiceURL)URL.revokeObjectURL(voiceURL)
  voiceURL=''
 }
 function memoButton(title,cb){
  const b=control(fly,title,null,cb);b.textContent=title;return b
 }
 async function audioMenu(){
  const page=pageId()
  popup('audio')
  if(recording){memoButton('停止并保存',silence);return}
  let memo
  try{memo=await memoDB(page,'get')}catch{say('当前浏览器无法保存录音');dismissFly();return}
  if(fly.dataset.type!=='audio'||pageId()!==page)return
  if(memo){
   const player=document.createElement('audio')
   player.controls=true;player.src=voiceURL=URL.createObjectURL(memo);fly.append(player)
   memoButton('删除录音',async()=>{if(confirm('删除这页的本地录音？')){await memoDB(page,'delete');audioMenu()}})
   return
  }
  memoButton('开始本地录音',async()=>{
   if(asking)return
   asking=true
   let mic
   try{
    mic=await navigator.mediaDevices.getUserMedia({audio:true})
    if(!active||pageId()!==page||fly.dataset.type!=='audio'){mic.getTracks().forEach(t=>t.stop());return}
    const rec=recording=new MediaRecorder(mic),chunks=[]
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    rec.onstop=async()=>{
     clearTimeout(rec.expire);mic.getTracks().forEach(t=>t.stop())
     if(recording===rec)recording=null
     icons.voice.classList.remove('recording35')
     if(!chunks.length){say('未录到声音');return}
     try{
      await memoDB(page,'put',new Blob(chunks,{type:rec.mimeType}))
      if(fly.dataset.type==='audio'&&pageId()===page)audioMenu()
     }catch{say('录音未保存，请检查本地空间')}
    }
    rec.start(1000)
    rec.expire=setTimeout(silence,600000)
    icons.voice.classList.add('recording35');audioMenu()
   }catch{mic?.getTracks().forEach(t=>t.stop());recording=null;say('无法启用麦克风')}
   finally{asking=false}
  })
 }
 window.addEventListener('pagehide',silence)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})

 function save(){
  try{localStorage.setItem(key,JSON.stringify(strokes));notice=false}
  catch{notice=true;say('浏览器没有保存空间，笔迹仅在本次打开时可见')}
 }
 function update(){
  for(const name of ['pen','erase','pan'])icons[name].setAttribute('aria-pressed',String(name===tool))
  icons.undo.disabled=!undo.length;icons.redo.disabled=!redo.length
  icons.clear.disabled=!strokes.length
  icons.clear.title=picked.length?'删除选区':'清空本页个人笔迹'
  icons.clear.setAttribute('aria-label',icons.clear.title)
  tray.hidden=!active
  if(!active){silence();picked=[]}
  else handwriting44.stop()
  syncRack()
  btn.setAttribute('aria-pressed',String(active))
  btn.title=active?'结束涂鸦':'涂鸦'
  document.body.classList.toggle('drawing33',active&&tool!=='pan')
  if(paper)paper.dataset.mode=active?tool:'off'
  clearSelection41()
 }
 function before(){undo.push(strokes.slice());if(undo.length>32)undo.shift();redo=[]}
 function action(op){
  ghosts39.replaceChildren()
  if(draft)finish()
  if(op==='done'){active=false;update();redraw();return}
  if(op==='clear'&&tool==='select'&&picked.length){selected38('drop');return}
  picked=[];dismissFly()
  if(op==='undo'&&undo.length){redo.push(strokes);strokes=undo.pop()}
  if(op==='redo'&&redo.length){undo.push(strokes);strokes=redo.pop()}
  if(op==='clear'){
   if(!confirm('清空本页的个人涂鸦？'))return
   before();strokes=[]
  }
  redraw();save();update()
 }
 btn.onclick=()=>{
  if(!host)return
  if(active){action('done');return}
  if(!home)mathQueue28.flush()
  active=true;collapsed=false;paletteOpen=true;tool=lastBrush;update()
 }
 document.addEventListener('keydown',e=>{
  if(!active||$('dialog[open]')||e.target.closest('input,textarea,[contenteditable]'))return
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();action('done')}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();action(e.shiftKey?'redo':'undo')}
 },true)
 document.addEventListener('click',e=>{
  if(active&&e.target.closest('#search,.brand,#menu'))action('done')
 },true)
 // Chapter strokes follow the paragraph they start on, even when earlier math reflows.
 function origin(s,box){
  if(home)return 0
  const a=s.anchor&&host.querySelector('.lecture18[data-section="'+CSS.escape(s.anchor)+'"]')
  const el=a?.children[s.index]||a
  return el?el.getBoundingClientRect().top-box.top:s.y*box.height
 }
 function anchor(e,box){
  if(home)return {p:[]}
  paper.style.pointerEvents='none'
  const el=document.elementsFromPoint(e.clientX,e.clientY).find(n=>n.matches('.lecture18 > *'))
  paper.style.removeProperty('pointer-events')
  const parent=el?.parentElement
  if(parent&&host.contains(el))return {p:[],anchor:parent.dataset.section,index:[...parent.children].indexOf(el),y:(el.getBoundingClientRect().top-box.top)/box.height}
  return {p:[],y:(e.clientY-box.top)/box.height}
 }
 // Erasure stays attached to the original stroke. The mask uses stroke-relative
 // coordinates so that moving a selection also moves its holes.
 const masks38=svg('defs')
 let maskSerial=0
 const maskFor38=new WeakMap()
 const cursor38=svg('circle')
 cursor38.setAttribute('class','rub38')
 function cutSize(){return [12,24,40].includes(pref.rubber)?pref.rubber:24}
 function prepareMask(s,n,top,box){
  if(maskFor38.has(n))return maskFor38.get(n)
  const mask=svg('mask'),white=svg('rect'),group=svg('g')
  mask.id='ink-mask38-'+(++maskSerial)
  mask.setAttribute('maskUnits','userSpaceOnUse')
  const sx=box.width/1000,sy=(home?box.height:box.width)/1000
  const text=s.kind==='text',x=s.p[0],y=s.p[1]
  let x0=x,y0=y,x1=x,y1=y
  for(let i=2;i<s.p.length;i+=2){
   x0=Math.min(x0,s.p[i]);x1=Math.max(x1,s.p[i])
   y0=Math.min(y0,s.p[i+1]);y1=Math.max(y1,s.p[i+1])
  }
  const space=text?{x:x*sx-45,y:top+y*sy-45,width:box.width+90,height:160}:
   {x:x0-45/sx,y:y0-45/sy,width:x1-x0+90/sx,height:y1-y0+90/sy}
  for(const [k,v] of Object.entries(space)){mask.setAttribute(k,v);white.setAttribute(k,v)}
  white.setAttribute('fill','white');white.setAttribute('stroke','none')
  group.setAttribute('transform',text?'translate('+x*sx+' '+(top+y*sy)+')':'translate('+x+' '+y+') scale('+1/sx+' '+1/sy+')')
  group.setAttribute('fill','none');group.setAttribute('stroke','black')
  group.setAttribute('stroke-linecap','round');group.setAttribute('stroke-linejoin','round')
  mask.append(white,group);masks38.append(mask)
  n.setAttribute('mask','url(#ink-mask38-'+maskSerial+')')
  maskFor38.set(n,group)
  return group
 }
 function showCut(s,n,top,box,cut,mark){
  if(!mark){
   mark=svg('polyline');mark.setAttribute('stroke-width',cut[0])
   prepareMask(s,n,top,box).append(mark)
  }
  const sx=box.width/1000,sy=(home?box.height:box.width)/1000
  let pts=''
  for(let j=1;j<cut.length;j+=2)pts+=cut[j]*sx+','+cut[j+1]*sy+' '
  if(cut.length===3)pts+=(cut[1]*sx+.01)+','+cut[2]*sy
  mark.setAttribute('points',pts)
  return mark
 }
 function distSq38(x,y,x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1
  const t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)))
  return (x-x1-t*dx)**2+(y-y1-t*dy)**2
 }
 function inHole(s,n,x,y){
  if(!s.cuts?.length)return false
  const b=paper.getBoundingClientRect(),sx=b.width/1000,sy=(home?b.height:b.width)/1000
  const px=x-b.left-s.p[0]*sx,py=y-b.top-origin(s,b)-s.p[1]*sy
  return s.cuts.some(c=>{
   for(let j=1;j<c.length;j+=2){
    const i=Math.max(1,j-2)
    if(distSq38(px,py,c[i]*sx,c[i+1]*sy,c[j]*sx,c[j+1]*sy)<=c[0]**2/4)return true
   }
   return false
  })
 }
 function rub38(g,e){
  const {box}=g,diam=cutSize(),sx=box.width/1000,sy=(home?box.height:box.width)/1000
  const x=e.clientX,y=e.clientY
  if(!g.targets){
   g.targets=[]
   for(let i=0;i<strokes.length;i++){
    const n=layer.children[i],r=n.getBoundingClientRect(),s=strokes[i]
    const pad=diam/2+(s.width||2)
    if(r.bottom+pad<0||r.top-pad>innerHeight)continue
    g.targets.push({i,n,r,pad,top:origin(s,box)})
   }
   cursor38.setAttribute('r',diam/2);paper.append(cursor38)
  }
  cursor38.setAttribute('cx',x-box.left);cursor38.setAttribute('cy',y-box.top)
  const x0=g.lastX??x,y0=g.lastY??y
  if(g.lastX!=null&&Math.hypot(x-x0,y-y0)<.85)return
  g.lastX=x;g.lastY=y
  for(const t of g.targets){
   const {i,n,r,pad,top}=t
   if(Math.min(x,x0)>r.right+pad||Math.max(x,x0)<r.left-pad||Math.min(y,y0)>r.bottom+pad||Math.max(y,y0)<r.top-pad){t.cut=null;continue}
   const s=strokes[i]
   const ax=box.left+s.p[0]*sx,ay=box.top+top+s.p[1]*sy
   if(!t.cut||t.cut.length>201){
    if(!g.changed){before();g.changed=true}
    t.cut=[diam,round((x0-ax)/sx),round((y0-ay)/sy)]
    t.mark=null
    strokes[i]={...s,cuts:[...(s.cuts||[]),t.cut]}
   }
   if(x!==x0||y!==y0)t.cut.push(round((x-ax)/sx),round((y-ay)/sy))
   t.mark=showCut(s,n,top,box,t.cut,t.mark)
  }
 }
 function eraserChoices(){
  popup('eraser')
  for(const [id,label] of [['stroke','整笔擦除'],['partial','局部擦除']]){
   const b=control(fly,label,null,()=>{pref.eraser=id;storePrefs();syncEraser()})
   b.dataset.eraser=id;b.textContent=label
  }
  for(const [i,size] of [12,24,40].entries()){
   const b=control(fly,['小','中','大'][i]+'号橡皮擦',null,()=>{pref.rubber=size;storePrefs();syncEraser()})
   b.dataset.rubber=size;b.style.setProperty('--diam',size*.5+'px')
  }
  syncEraser()
 }
 function syncEraser(){
  const partial=pref.eraser==='partial'
  for(const b of fly.querySelectorAll('[data-eraser]'))b.setAttribute('aria-pressed',String(b.dataset.eraser===(partial?'partial':'stroke')))
  for(const b of fly.querySelectorAll('[data-rubber]')){
   b.hidden=!partial;b.setAttribute('aria-pressed',String(Number(b.dataset.rubber)===cutSize()))
  }
  icons.erase.title=partial?'局部擦除':'整笔擦除'
 }

 // Paths use the original 1000-unit coordinates, anchored per paragraph.
 function attributes35(s){
  return {kind:s.kind||'pen',color:s.color||'#17181a',width:s.width||2,...(s.cuts?.length?{cuts:s.cuts}:{}),...(s.kind==='text'?{text:s.text}:{})}
 }
 const unpack35=data=>data.lines.map((p,i)=>({...data.styles?.[i],p}))
 function vector(s){
  const p=s.p
  if(!p.length)return ''
  if(p.length===2)return 'M'+p.join(' ')+'l.01 .01'
  if(s.kind!=='pen'&&s.kind!=='nib'||p.length<6)return 'M'+p.join(' ')
  let d='M'+p[0]+' '+p[1]
  for(let i=2;i<p.length-2;i+=2)d+='Q'+p[i]+' '+p[i+1]+' '+(p[i]+p[i+2])/2+' '+(p[i+1]+p[i+3])/2
  return d+'L'+p.at(-2)+' '+p.at(-1)
 }
 function render35(s,top,box,n=svg(s.kind==='text'?'text':'path')){
  const {color,width,kind}=attributes35(s),sx=box.width/1000,sy=(home?box.height:box.width)/1000
  n.dataset.kind=kind
  for(const cut of s.cuts||[])showCut(s,n,top,box,cut)
  if(kind==='text'){
   n.setAttribute('x',s.p[0]*sx);n.setAttribute('y',top+s.p[1]*sy)
   n.style.fill=color;n.style.stroke='none';n.style.fontSize=width+'px'
   n.setAttribute('dominant-baseline','hanging');n.textContent=s.text
  }else{
   n.style.stroke=color;n.style.strokeWidth=width
   // The broad edge of the nib stays at a fixed angle to the page.
   if(kind==='nib'&&s.p.length>=4){
    const p=s.p,dx=.34*width/sx,dy=-.25*width/sy
    let d='M'
    for(let i=0;i<p.length;i+=2)d+=(p[i]+dx)+' '+(p[i+1]+dy)+' '
    for(let i=p.length-2;i>=0;i-=2)d+=(p[i]-dx)+' '+(p[i+1]-dy)+' '
    n.style.strokeWidth=Math.max(.8,width*.24)
    n.style.transform='translateY('+top+'px) scale('+sx+','+sy+')'
    n.style.fill=color;n.setAttribute('d',d+'Z');return n
   }
   n.style.transform='translateY('+top+'px) scale('+sx+','+sy+')'
   n.setAttribute('d',vector(s))
  }
  return n
 }
 // Replay the recorded centreline. Keep animation state outside the saved ink:
 // resize, erase, undo and device sync must all see the original points.
 const handwriting44=(()=>{
  let history=new WeakMap(),frame=0,clock=0,previous=0
  const runs=new Map()
  function shape(s){
   return JSON.stringify([s.kind,s.p,s.text])
  }
  function plan(s){
   const p=s.p,t=[0]
   let length=0,dx=0,dy=0,last=0
   for(let i=2;i<p.length;i+=2){
    const x=p[i]-p[i-2],y=p[i+1]-p[i-1],d=Math.hypot(x,y)
    // Spend a little more time on a change of direction than on a straight run.
    const turn=d&&last?Math.min(2,Math.max(0,1-(dx*x+dy*y)/(last*d))):0
    length+=d+Math.min(10,turn*6)
    t.push(length);dx=x;dy=y;last=d
   }
   const duration=s.kind==='text'?Math.min(1250,220+Array.from(s.text).length*72):
     length?Math.min(1350,124+length*1.34):96
   return {t,length,duration,s,point:1}
  }
  function restore(job){
   const n=job.node
   n.style.removeProperty('visibility')
   if(job.s.kind==='text'){
    n.style.removeProperty('clip-path');n.style.removeProperty('transform-box')
   }else if(job.full)n.setAttribute('d',job.full)
  }
  function paint(job,fraction){
   const {s,node,box,top,t,length}=job
   node.style.removeProperty('visibility')
   // No timestamp data in legacy strokes. Ease gently into contact and lift.
   const f=fraction-.52*Math.sin(2*Math.PI*fraction)/(2*Math.PI)
   if(s.kind==='text'){
    node.style.transformBox='fill-box'
    node.style.clipPath='inset(-10% '+(100-100*f)+'% -20% -5%)'
    return
   }
   if(!length)return
   const d=f*length,p=s.p
   while(job.point<t.length-1&&t[job.point]<=d)job.point++
   const i=job.point,j=i*2,ratio=(d-t[i-1])/(t[i]-t[i-1]||1)
   const front=p.slice(0,j)
   front.push(p[j-2]+ratio*(p[j]-p[j-2]),p[j-1]+ratio*(p[j+1]-p[j-1]))
   // The mask already belongs to the complete path. Do not duplicate its cuts.
   if(s.kind==='nib')render35({...s,p:front,cuts:null},top,box,node)
   else node.setAttribute('d',vector({kind:s.kind,p:front}))
  }
  function stop(){
   cancelAnimationFrame(frame);frame=0
   for(const jobs of runs.values())for(const job of jobs)restore(job)
   runs.clear();clock=previous=0
   paper?.removeAttribute('data-writing')
  }
  function reset(){stop();history=new WeakMap()}
  function tick(time){
   frame=0
   if(!paper?.isConnected||active||motion38.matches){stop();return}
   if(document.hidden||document.getElementById('opening')){
    previous=0;frame=requestAnimationFrame(tick);return
   }
   if(previous)clock+=Math.min(85,time-previous)
   previous=time
   for(const [group,jobs] of runs){
    while(jobs.length){
     const job=jobs[0]
     if(clock<job.start)break
     if(clock<job.end){paint(job,(clock-job.start)/(job.end-job.start));break}
     restore(job);jobs.shift()
    }
    if(!jobs.length)runs.delete(group)
   }
   if(runs.size)frame=requestAnimationFrame(tick)
   else stop()
  }
  function render(group,lines,box,items){
   const old=history.get(group)
   history.set(group,lines)
   if(active||motion38.matches){stop();return}
   const pending=runs.get(group)
   if(old===lines&&!pending)return
   // Match duplicates in order, including across a refresh that removes
   // earlier strokes. Unchanged lines retain their progress on reflow.
   const byStroke=new Map((pending||[]).map(job=>[job.s,job]))
   const pool=new Map()
   if(old&&old!==lines)for(const s of old){
    const k=shape(s)
    if(!pool.has(k))pool.set(k,[])
    pool.get(k).push(s)
   }
   const jobs=[],fresh=[]
   let cost=0,cursor=clock+48
   for(let i=0;i<lines.length;i++){
    const s=lines[i],top=items?items[i][1]:0
    const prior=old===lines?s:old?pool.get(shape(s))?.shift():null
    let job=byStroke.get(prior)
    if(prior&&!job)continue
    if(!job){
     const y=box.top+top+s.p[1]*box.width/1000
     if(!home&&(y< -60||y>innerHeight+60))continue
     job=plan(s);cost+=job.duration+46;fresh.push(job)
    }else cursor=Math.max(cursor,job.end+34)
    const node=group.children[i]
    Object.assign(job,{s,node,top,box,full:node.getAttribute('d')})
    node.style.visibility='hidden'
    jobs.push(job)
   }
   const speed=1/Math.hypot(1,cost/9800)
   for(const job of fresh){
    job.start=cursor;job.end=cursor+job.duration*speed
    cursor=job.end+46*speed
   }
   if(!jobs.length){runs.delete(group);return}
   runs.set(group,jobs)
   paper.dataset.writing='true'
   if(!frame)frame=requestAnimationFrame(tick)
  }
  motion38.addEventListener('change',stop)
  return {reset,stop,render}
 })()
 function redraw(){
  if(!host||draft)return
  const box=paper.getBoundingClientRect()
  if(!box.width)return
  cursor38.remove();masks38.replaceChildren()
  if(masks38.parentNode!==paper)paper.prepend(masks38)
  const items=strokes.map(s=>[s,origin(s,box)])
  layer.replaceChildren(...items.map(([s,top],i)=>{
   const n=render35(s,top,box);if(picked.includes(i))n.classList.add('chosen35');return n
  }))
  handwriting44.render(layer,strokes,box,items)
  if(home&&sharedInk){
   shared.replaceChildren(...sharedInk.map(s=>render35(s,0,box)))
   handwriting44.render(shared,sharedInk,box)
  }
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(redraw)}
 const observer=new ResizeObserver(schedule)
 function hitIndex(e,range=7,textOnly=false){
  const pos=paper.createSVGPoint();pos.x=e.clientX;pos.y=e.clientY
  for(let i=layer.children.length-1;i>=0;i--){
   const n=layer.children[i]
   if(textOnly&&n.tagName!=='text')continue
   const r=n.getBoundingClientRect()
   const m=textOnly?range:Math.max(range,(strokes[i].width||2)/2)
   if(pos.x<r.left-m||pos.y<r.top-m||pos.x>r.right+m||pos.y>r.bottom+m)continue
   if(inHole(strokes[i],n,pos.x,pos.y))continue
   if(n.tagName==='text')return i
   const pt=pos.matrixTransform(n.getScreenCTM().inverse()),w=n.style.strokeWidth
   n.style.strokeWidth=String(2*m)
   const hit=n.isPointInStroke(pt);n.style.strokeWidth=w
   if(hit)return i
  }
  return -1
 }
 // The undo stack and hit testing see a deletion immediately. Only a detached
 // visual copy survives until the wash reaches the ends of the stroke.
 const ghosts39=svg('g')
 ghosts39.setAttribute('pointer-events','none')
 ghosts39.classList.add('vanish39')
 let lastRing39=-Infinity
 function dissolve39(n,e){
  if(!animate38()){n.remove();return}
  const r=n.getBoundingClientRect(),box=draft.box
  const x=e.clientX-box.left,y=e.clientY-box.top
  const reach=Math.hypot(Math.max(Math.abs(r.left-e.clientX),Math.abs(r.right-e.clientX)),Math.max(Math.abs(r.top-e.clientY),Math.abs(r.bottom-e.clientY)))+22
  const duration=Math.min(420,260+reach*.38)
  const group=svg('g'),defs=svg('defs'),ink=svg('g')
  const clip=maskFor38.get(n)?.parentNode
  if(clip)defs.append(clip)
  if(ghosts39.parentNode!==paper)paper.insertBefore(ghosts39,layer)
  while(ghosts39.childElementCount>=8)ghosts39.firstChild.remove()
  ghosts39.append(group);group.append(defs,ink);ink.append(n)
  if(r.width*r.height<1500000){
   const mask=svg('mask'),sheet=svg('rect'),origin=svg('g'),wash=svg('g')
   const serial=++maskSerial
   mask.id='ink-touch39-'+serial
   mask.setAttribute('maskUnits','userSpaceOnUse')
   const bounds={x:r.left-box.left-32,y:r.top-box.top-32,width:r.width+64,height:r.height+64}
   for(const [k,v] of Object.entries(bounds)){sheet.setAttribute(k,v);mask.setAttribute(k,v)}
   sheet.setAttribute('fill','white');sheet.setAttribute('stroke','none')
   origin.setAttribute('transform','translate('+x+' '+y+')')
   for(const [radius,alpha] of [[1,.22],[.91,.5],[.82,1]]){
    const disc=svg('circle')
    disc.setAttribute('r',reach*radius);disc.setAttribute('opacity',alpha)
    disc.setAttribute('stroke','none');disc.setAttribute('fill','black')
    wash.append(disc)
   }
   origin.append(wash);mask.append(sheet,origin);defs.append(mask)
   ink.setAttribute('mask','url(#ink-touch39-'+serial+')')
   wash.style.transformOrigin='0 0'
   wash.animate([{transform:'scale('+Math.min(.25,6/reach)+')'},{transform:'scale(1.24)'}],{duration,easing:'cubic-bezier(.38,.08,.48,1)',fill:'both'})
  }
  const now=performance.now()
  if(now-lastRing39>85){
   lastRing39=now
   const ring=svg('circle')
   ring.setAttribute('cx',x);ring.setAttribute('cy',y);ring.setAttribute('r',13)
   ring.setAttribute('stroke-width',1);ring.setAttribute('vector-effect','non-scaling-stroke')
   ring.setAttribute('fill','#ffffff55');ring.style.transformOrigin=x+'px '+y+'px'
   group.append(ring)
   ring.animate([{transform:'scale(.45)',opacity:.48},{transform:'scale(1.22)',opacity:0}],{duration:260,easing:glide38,fill:'both'})
  }
  group.animate([{opacity:1},{opacity:.77,offset:.26},{opacity:0}],{duration,fill:'both'}).onfinish=()=>group.remove()
 }
 function erase(e){
  const i=hitIndex(e,10)
  if(i<0)return
  if(!draft.changed){before();draft.changed=true}
  strokes.splice(i,1);dissolve39(layer.children[i],e)
 }
 function editSelection(field,value){
  if(!picked.length)return
  before()
  for(const i of picked)strokes[i]={...strokes[i],[field]:value}
  redraw();save();update()
 }
 function shifted(s,x,y){
  const p=s.p.map((v,i)=>round(v+(i%2?y:x)))
  return {...s,p}
 }
 function offsets(which,dx,dy){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
  for(const i of which){
   const p=strokes[i].p
   for(let j=0;j<p.length;j+=2){x0=Math.min(x0,p[j]);x1=Math.max(x1,p[j]);y0=Math.min(y0,p[j+1]);y1=Math.max(y1,p[j+1])}
  }
  return [Math.max(-x0,Math.min(1000-x1,dx)),home?Math.max(-y0,Math.min(1000-y1,dy)):dy]
 }
 function selected38(op){
  if(!picked.length||draft)return
  before()
  if(op==='copy'){
   const [dx,dy]=offsets(picked,22,22)
   picked=picked.map(i=>strokes.push(shifted(strokes[i],dx,dy))-1)
  }else{
   strokes=strokes.filter((s,i)=>!picked.includes(i));picked=[]
  }
  redraw();save();update()
 }
 document.addEventListener('keydown',e=>{
  if(!active||tool!=='select'||!picked.length||$('dialog[open]')||e.target.closest('input,textarea,[contenteditable]'))return
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();selected38('drop')}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'){e.preventDefault();selected38('copy')}
 })
 const textDialog=document.createElement('dialog');textDialog.id='text35'
 textDialog.innerHTML='<form><input aria-label="文字内容" maxlength="160" autocomplete="off" required><div><button type="button">取消</button><button type="submit">完成</button></div></form>'
 document.body.append(textDialog)
 const input35=textDialog.querySelector('input')
 textDialog.querySelector('button').onclick=()=>textDialog.close()
 function textForm(line,i){
  dismissFly()
  const page=host
  input35.value=line?'':strokes[i].text
  textDialog.showModal();input35.focus()
  textDialog.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const text=input35.value.trim()
   if(!text||host!==page)return
   before()
   if(line)strokes.push({...line,text})
   else strokes[i]={...strokes[i],text}
   textDialog.close();redraw();save();update()
  }
 }
 function point(e,g){
  const {box,top}=g
  return [round(1000*Math.max(0,Math.min(1,(e.clientX-box.left)/box.width))),round(1000*(Math.max(0,Math.min(box.height,e.clientY-box.top))-top)/(home?box.height:box.width))]
 }
 function figure(kind,a,b,x,y,box){
  if(kind==='line')return [a,b,x,y]
  if(kind==='rect')return [a,b,x,b,x,y,a,y,a,b]
  if(kind==='arrow'){
   const scale=home?box.height/box.width:1,t=Math.atan2((y-b)*scale,x-a),l=Math.min(15000/box.width,Math.hypot(x-a,(y-b)*scale)*.4)
   const wing=k=>[x-l*Math.cos(t+k),y-l*Math.sin(t+k)/scale]
   return [a,b,x,y,...wing(.54),x,y,...wing(-.54)]
  }
  const p=[]
  for(let i=0;i<=64;i++)p.push((x+a+(x-a)*Math.cos(i*Math.PI/32))/2,(y+b+(y-b)*Math.sin(i*Math.PI/32))/2)
  return p
 }
 function add(e){
  if(!draft||e.pointerId!==draft.id)return
  const g=draft,{box,line,node,top}=g
  if(g.mode==='textMove'){
   const dx=e.clientX-g.x,dy=e.clientY-g.y
   if(!g.moved&&Math.hypot(dx,dy)<5)return
   g.moved=true
   g.dx=Math.max(box.left-g.bounds.left,Math.min(box.right-g.bounds.right,dx))
   g.dy=Math.max(box.top-g.bounds.top,Math.min(box.bottom-g.bounds.bottom,dy))
   node.style.translate=g.dx+'px '+g.dy+'px'
   return
  }
  if(g.mode==='erase'){
   if(pref.eraser==='partial'){
    const events=e.getCoalescedEvents?.()
    for(const v of events?.length?events:[e])rub38(g,v)
   }else{
    const dx=e.clientX-(g.lastX??e.clientX),dy=e.clientY-(g.lastY??e.clientY)
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/9))
    for(let j=steps-1;j>=0;j--)erase({clientX:e.clientX-j*dx/steps,clientY:e.clientY-j*dy/steps})
    g.lastX=e.clientX;g.lastY=e.clientY
   }
   return
  }
  if(g.mode==='select'){
   const dx=e.clientX-g.x,dy=e.clientY-g.y
   if(g.move){
    const [x,y]=offsets(picked,1000*dx/box.width,1000*dy/(home?box.height:box.width))
    g.dx=x;g.dy=y
    for(const i of picked)layer.children[i].style.translate=x*box.width/1000+'px '+y*(home?box.height:box.width)/1000+'px'
   }else{
    node.setAttribute('x',Math.min(e.clientX,g.x)-box.left);node.setAttribute('y',Math.min(e.clientY,g.y)-box.top)
    node.setAttribute('width',Math.abs(dx));node.setAttribute('height',Math.abs(dy))
   }
   return
  }
  const samples=e.getCoalescedEvents?.()
  for(const v of samples?.length?samples:[e]){
   const [x,y]=point(v,g),p=line.p
   if(figures.includes(g.mode)){
    line.p=figure(g.mode,p[0]??x,p[1]??y,x,y,box).map((z,i)=>round(home||i%2===0?Math.min(1000,Math.max(0,z)):z));continue
   }
   if(p.length&&Math.hypot(p.at(-2)-x,p.at(-1)-y)<1.25)continue
   p.push(x,y)
  }
  if(!g.raf)g.raf=requestAnimationFrame(()=>{render35(line,top,box,node);g.raf=0})
 }
 function finish(e){
  if(!draft||e&&e.pointerId!==draft.id)return
  const g=draft
  if(e?.type==='pointerup')add(e)
  if(g.mode==='textMove'){
   draft=null
   if(e?.type!=='pointerup'){redraw();return}
   if(!g.moved){textForm(null,g.index);return}
   const {box,index,dx,dy}=g,old=strokes[index]
   const pos={clientX:box.left+old.p[0]*box.width/1000+dx,clientY:box.top+g.top+old.p[1]*(home?box.height:box.width)/1000+dy}
   const next={...attributes35(old),...anchor(pos,box)}
   next.p=point(pos,{box,top:origin(next,box)})
   before();strokes[index]=next;redraw();save();update()
   return
  }
  let modified=!!g.changed
  if(g.line?.p.length){before();strokes.push(g.line);modified=true}
  if(g.mode==='select'){
   if(g.move){
    if(Math.abs(g.dx)+Math.abs(g.dy)>1){
     before();for(const i of picked)strokes[i]=shifted(strokes[i],g.dx,g.dy)
     modified=true
    }
   }else{
    const r=g.node.getBoundingClientRect()
    picked=[...layer.children].flatMap((n,i)=>{
     const b=n.getBoundingClientRect()
     return r.right>=b.left&&r.left<=b.right&&r.top<=b.bottom&&r.bottom>=b.top?[i]:[]
    })
    g.node.remove()
   }
  }
  cancelAnimationFrame(g.raf);draft=null
  if(modified)save()
  redraw();update()

 }
 function begin(e){
  if(!active||tool==='pan'||draft||e.button!==0||!e.isPrimary)return
  e.preventDefault()
  const box=paper.getBoundingClientRect()
  if(!box.width||!box.height)return
  if(tool==='text'){
   const index=hitIndex(e,e.pointerType==='touch'?8:4,true)
   if(index>=0){
    const node=layer.children[index]
    try{paper.setPointerCapture(e.pointerId)}catch{}
    draft={mode:'textMove',id:e.pointerId,index,box,node,bounds:node.getBoundingClientRect(),top:origin(strokes[index],box),x:e.clientX,y:e.clientY}
    return
   }
   const line={...anchor(e,box),kind:'text',color:strokeColor(),width:strokeSize()}
   line.p=point(e,{box,top:origin(line,box)});textForm(line);return
  }
  try{paper.setPointerCapture(e.pointerId)}catch{}
  const g=draft={box,id:e.pointerId,mode:tool}
  if(tool==='select'){
   g.x=e.clientX;g.y=e.clientY
   const i=hitIndex(e)
   if(i>=0){
    if(!picked.includes(i))picked=[i]
    g.move=true
   }else{
    picked=[];g.node=svg('rect');g.node.classList.add('bounds35');paper.append(g.node)
   }
  }else if(tool!=='erase'){
   const line=g.line={...anchor(e,box),kind:tool,color:strokeColor(),width:strokeSize()}
   g.top=origin(line,box)
   g.node=svg('path');layer.append(g.node)
  }
  add(e)
 }

 window.addEventListener('pagehide',()=>finish())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()})
 // Guard the whole reading surface, including CSS text above the SVG and
 // the gutters where a palm can land. Dialogs and editable fields stay native.
 const native41='input,textarea,select,[contenteditable=true],dialog[open]'
 const inking41=()=>active&&tool!=='pan'&&paper?.isConnected
 const editable41=t=>!!(t?.closest?t:t?.parentElement)?.closest(native41)
 function clearSelection41(){
  if(!inking41())return
  const sel=window.getSelection()
  if(sel?.rangeCount&&!editable41(sel.anchorNode)&&!editable41(sel.focusNode))sel.removeAllRanges()
 }
 for(const name of ['selectstart','contextmenu','dragstart']){
  document.addEventListener(name,e=>{
   if(inking41()&&!editable41(e.target))e.preventDefault()
  },true)
 }
 document.addEventListener('selectionchange',clearSelection41)
 let lastPen41=-Infinity
 function start41(e){
  if(!inking41()||e.button!==0)return
  e.preventDefault()
  clearSelection41()
  if(e.pointerType==='pen'){
   if(draft?.type41==='touch'){
    // A palm can land just before the tip. Discard its provisional stroke.
    if(draft.line){
     cancelAnimationFrame(draft.raf)
     draft.node.remove()
     draft=null
    }else finish()
   }
   lastPen41=performance.now()
  }
  if(e.pointerType==='touch'&&(performance.now()-lastPen41<320||draft?.type41==='pen'))return
  begin(e)
  if(draft?.id===e.pointerId)draft.type41=e.pointerType
 }
 // Listen outside the SVG while a stroke is in flight. A lost capture does
 // not imply that the tip has been lifted.
 function move41(e){
  if(!draft||draft.id!==e.pointerId)return
  if(e.cancelable)e.preventDefault()
  if(e.buttons===0&&e.pointerType!=='touch'){finish();return}
  add(e)
 }
 function end41(e){
  if(!draft||draft.id!==e.pointerId)return
  if(draft.type41==='pen')lastPen41=performance.now()
  finish(e)
 }
 window.addEventListener('pointermove',move41,{capture:true,passive:false})
 window.addEventListener('pointerup',end41,true)
 window.addEventListener('pointercancel',end41,true)
 window.addEventListener('blur',()=>{if(draft)finish()})
 function attach41(){
  paper.onpointerdown=start41
  // Keep Safari's touch-and-hold and drag gestures off the writing surface.
  paper.addEventListener('touchstart',e=>{
   if(inking41()&&e.cancelable)e.preventDefault()
  },{passive:false})
 }
 function mount(){
  const a=$('.screen:not([hidden])')
  const next=a?.querySelector('.lesson,#homeMain')
  if(next===host&&host){
   if(home&&document.getElementById('opening'))handwriting44.reset()
   schedule();return
  }
  handwriting44.reset()
  if(textDialog.open)textDialog.close()
  finish();observer.disconnect();paper?.remove();cancelAnimationFrame(frame)
  btn.removeAttribute('aria-busy');
  host=next;home=a?.id==='year';active=false;undo=[];redo=[];btn.hidden=!host
  if(!host){update();return}
  key='blog:ink33:'+a.id
  try{strokes=JSON.parse(localStorage.getItem(key)||'[]')}catch{strokes=[]}
  if(!Array.isArray(strokes))strokes=[]
  host.classList.add('inkHost33')
  paper=svg('svg');paper.classList.add('paper33');paper.setAttribute('aria-hidden','true')
  shared=svg('g');layer=svg('g');shared.classList.add('shared33')
  paper.append(shared,layer);host.append(paper)
  attach41()
  observer.observe(host);update()
 }
 window.addEventListener('chapterchange',mount)
 return {mount}
})()
