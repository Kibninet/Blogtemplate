;(()=>{
const tasks=site.exercises
const lab=$('#lab'),code=$('#labCode'),input=$('#labInput'),run=$('#labRun'),check=$('#labCheck'),status=$('#labStatus'),out=$('#labOutput'),example=$('#labExample'),sample=$('#labSample'),save=$('#labSave')
let key,t,worker,timer,blob,draft,ref=false
const fragment=$('#labFragment')
const picker=$('#casePick'),wantBox=$('#sampleWant'),driver=$('#labDriver')
function storageKey(){return (t.api?'C16:':'C9:')+key}
function syncInput(){
 const i=t.cases.findIndex(c=>input.value===c[0])
 picker.value=String(i)
 wantBox.hidden=!t.api||i<0
 wantBox.querySelector('pre').textContent=i<0?'':t.cases[i][1]||'（空输出）'
}
picker.onchange=()=>{
 if(+picker.value<0){input.focus();input.select();wantBox.hidden=true;return}
 input.value=t.cases[+picker.value][0]
 edit()
}
function persist(){
 if(!ref)draft=code.value
 save.textContent=remember.set(storageKey(),{draft,input:input.value,fragment:fragment.checked})?'草稿已存于此浏览器':'浏览器未保存草稿'
}
function finish(msg='运行结果',text=''){
 clearTimeout(timer)
 worker?.terminate();worker=null
 status.textContent=msg;out.textContent=text
 run.textContent='运行';check.disabled=false
}
function edit(){
 previewCode()
 syncInput()
 if(worker)finish("内容已更改，请重新运行");else finish()
 persist()
}
function view(show){
 syncInput()
 ref=show
 example.textContent=ref?'回到草稿':'参考代码'
 code.value=ref?t.ref:draft
 code.readOnly=ref
 fragment.disabled=ref
 previewCode()
 code.scrollTop=code.scrollLeft=0
 finish()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-lab]')
 if(!button)return
 key=button.dataset.lab
 t=tasks[key]
 if(!t)return
 const q=button.closest('.worked,.question')?.querySelector('.problem,.qprompt')
 const prev=remember.get(storageKey(),{})
 draft=prev.draft??t.start
 input.value=prev.input??t.cases[0]?.[0]??''
 save.textContent=prev.draft!=null?'已恢复草稿':'编辑后自动保存草稿'
 sample.hidden=!!t.api||!t.cases[0]?.[0]
 picker.hidden=!t.api
 picker.replaceChildren(new Option('自定义','-1'))
 t.cases.forEach((c,i)=>picker.add(new Option((i+1)+' · '+(c[2]||'样例'),String(i))))
 driver.open=false
 driver.hidden=false
 $('#fragmentMode').hidden=!t.api
 fragment.checked=!!t.api&&prev.fragment===true
 driver.querySelector('pre').textContent=''
 check.textContent=t.api?'全部测试 · '+t.cases.length:'测试样例'
 check.hidden=!t.cases.length
 example.hidden=!t.ref||t.ref===t.start
 $('#labQuestion').innerHTML=q?.innerHTML||''
 $('#labHint').textContent=t.api?(t.driver?'只需实现指定函数。系统补齐头文件、题目提供的声明和测试程序。':'补全 TODO 后运行完整程序。')+' 按输出比对，忽略末尾一次换行。算法和空间要求需自查。':t.hint
 $('#labQuestion .cTaskTitle')?.remove()
 $('#lab .labTools b').textContent=t.driver?'函数实现':'main.c'
 $('#labTitle').textContent=t.title||'C 语言 · '+button.textContent
 view(false)
 lab.showModal()
 lab.scrollTop=0
 enhance(lab)
})
lab.addEventListener('close',()=>finish())
$('#labClose').onclick=()=>lab.close()
example.onclick=()=>view(!ref)
sample.onclick=()=>{input.value=t.cases[0][0];edit()}
$('#labReset').onclick=()=>{
 if(draft!==t.start&&!confirm('恢复起始代码并清除本题草稿？'))return
 fragment.checked=false
 draft=t.start
 input.value=t.cases[0]?.[0]??''
 view(false);persist()
}
code.oninput=input.oninput=edit
lab.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run.click()}
 if(e.target===code&&!ref&&e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){
  e.preventDefault();code.setRangeText('    ',code.selectionStart,code.selectionEnd,'end');edit()
 }
})
// Restore only scaffolding, never answers. Mask comments and literals before
// matching identifiers; the original draft is untouched, including line breaks.
function maskC(src){
 return src.replace(/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'/g,m=>m.replace(/[^\n]/g,' '))
}
const optionalHeaders={
 'string.h':/\b(?:strlen|strcpy|strcmp|strcat|strncmp|strncpy|strncat|strstr|strr?chr|strtok|strspn|strcspn|strpbrk|memcpy|memmove|memset|memchr|memcmp)\s*\(/,
 'stdlib.h':/\b(?:malloc|calloc|realloc|free|qsort|bsearch|abs|labs|atoi|atol|atof|strtol|strtoul|strtod|exit|rand|srand)\s*\(/,
 'ctype.h':/\b(?:is(?:alpha|alnum|space|digit|lower|upper|xdigit|cntrl|punct|graph|print|blank)|to(?:lower|upper))\s*\(/,
 'limits.h':/\b(?:U?(?:CHAR|SHRT|INT|LONG|LLONG)_(?:MAX|MIN)|CHAR_BIT)\b/,
 'math.h':/\b(?:sin|cos|tan|atan2?|asin|acos|exp|log10|log|sqrt|pow|fabs|ceil|floor|round|fmod)\s*\(/,
 'stdbool.h':/\bbool\b/,
 'stdint.h':/\bu?int(?:8|16|32|64)_t\b/
}
function sourceCode(){
 const src=code.value
 const piece=!ref&&t.api&&fragment.checked
 const body=piece?t.start.replace('/* TODO */',()=>t.bodyOnly?t.api+' {\n'+src+'\n}':src):src
 const masked=maskC(body)
 const includes=s=>[...s.matchAll(/^[ \t]*#[ \t]*include[ \t]*[<"]([\w.]+)[>"]/gm)].map(m=>m[1])
 const seen=new Set(includes(body.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'')))
 const want=new Set(includes(t.start))
 if(t.api)for(const [h,test] of Object.entries(optionalHeaders))if(test.test(masked))want.add(h)
 const hasDefinition=name=>new RegExp('\\b'+name+'\\s*\\([^;{}]*\\)\\s*\\{').test(masked)
 const addDriver=t.driver&&!hasDefinition('main')
 const defs=[],after=[]
 if(addDriver){
  let declared=false
  for(const {kind,name,source} of t.scaffold){
   if(kind==='type'){
    declared=new RegExp('\\btypedef\\b[^;{}]*(?:\\{[^{}]*\\})?\\s*'+name+'\\s*;').test(masked)
    if(!declared)defs.push(source)
   }else if(!hasDefinition(name))(declared?after:defs).push(source)
  }
  // If the student's own typedef precedes the function it must stay first.
  if(!declared&&!masked.includes(t.api+';'))defs.push(t.api+';')
 }
 const head=[...want].filter(h=>!seen.has(h)).map(h=>'#include <'+h+'>')
 // Insert support after leading user includes, preserving includes inside conditional blocks.
 const prefix=masked.match(/^(?:\s*#\s*include[^\n]*(?:\n|$))+/)?.[0].length||0
 const program=defs.length?body.slice(0,prefix)+defs.join('\n')+'\n'+body.slice(prefix):body
 return [...head,program,...after,...(addDriver?[t.driver]:[])].join('\n')
}
function previewCode(){
 if(driver.open)driver.querySelector('pre').textContent=sourceCode()
}
driver.addEventListener('toggle',previewCode)
fragment.onchange=edit

function explainError(message){
 const text=String(message)
 const missing=[...text.matchAll(/[`']([A-Za-z_]\w*)' undeclared/g)].map(m=>m[1])
 const library=missing.filter(n=>/^(?:strlen|memmove|memcpy|memset|memcmp|strcpy|strncpy|strcmp|strncmp|strcat|strncat|strchr|strstr|strtok)$/.test(n))
 if(library.length)return [...new Set(library)].join('、')+' 需要在调用前声明。请检查文件开头的 #include <string.h>。\n\n'+text
 if(missing.length&&text.includes('cannot call except function'))return '找不到 '+missing[0]+' 的声明。请检查拼写、头文件或函数声明。\n\n'+text
 return text
}
function execute(test){
 if(worker){finish('已停止');return}
 if(t.api&&code.value===t.start)return finish('请先完成 TODO 部分')
 if(!code.value.trim())return finish('请先填写源代码')
 let w
 try{
  const data=$('#ccData')
  if(data&&!blob){
   const bytes=Uint8Array.from(atob(data.textContent),c=>c.charCodeAt(0))
   blob=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
  }
  w=new Worker(blob||'cc.js')
 }catch(e){finish('无法启动编译器',e.message);return}
 worker=w
 run.textContent='停止';check.disabled=true
 status.textContent='编译运行中…';out.textContent=''
 timer=setTimeout(()=>finish('运行超时','已停止程序，请检查循环条件和递归出口。'),8000)
 w.onerror=e=>{if(w===worker)finish('无法加载编译器',e.message||'请刷新页面重试。')}
 w.onmessage=({data})=>{
  if(worker!==w)return
  if(data.error)return finish('程序未完成',explainError(data.error))
  let text=data.warnings||'',count=0
  const clean=s=>t.api?s.replace(/\r\n/g,'\n').replace(/\n$/,''):s.replace(/\r\n/g,'\n').trimEnd()
  const visible=s=>clean(s).replace(/\t/g,'⇥').replace(/ +$/gm,x=>'·'.repeat(x.length))||'（空）'
  const entries=Array.from(data.results.entries())
  if(test&&t.api){
   const pass=([i,r])=>Number(!r.status&&clean(r.out)===clean(t.cases[i][1]))
   entries.sort((a,b)=>pass(a)-pass(b))
  }
  for(const [i,r] of entries){
   if(test){
    const [value,want]=t.cases[i]
    const ok=r.status===0&&clean(r.out)===clean(want)
    if(ok) count++
    const name=t.cases[i][2]
    text+=(text?'\n\n':'')+(t.api?'测试点 ':'样例 ')+(i+1)+(name?' · '+name:'')+(ok?'　通过':'　未通过')
    if(!ok){
      text+='\n输入\n'+(value||'（空）')+'\n预期\n'+visible(want)+'\n实际\n'+visible(r.out)
      if(r.status&&t.driver)text+='\n测试程序异常退出，请检查返回值及数据是否符合约定。'
    }else if(!t.api) text+='\n输出  '+visible(r.out)
   }else text+=r.out||'（无输出）'
   if(r.err)text+='\n'+r.err
   if(r.status)text+='\n退出码 '+r.status
  }
  finish(test?'通过 '+count+' / '+t.cases.length:data.results[0].status?'程序异常退出':'运行结果',text)
 }
 w.postMessage({code:sourceCode(),inputs:test?t.cases.map(c=>c[0]):[input.value]})
}
run.onclick=()=>execute(false)
check.onclick=()=>execute(true)
})()
