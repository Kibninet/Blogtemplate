'use strict'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const dir=$('#directory'),finder=$('#finder'),query=$('#query'),results=$('#results')
const remember={
 get(key,otherwise){try{return JSON.parse(localStorage.getItem('blog:'+key))??otherwise}catch{return otherwise}},
 set(key,value){try{localStorage.setItem('blog:'+key,JSON.stringify(value));return true}catch{return false}}
}
const stacked=matchMedia('(max-width:1079px)')
const marker=id=>document.getElementById(id)

const title=site.title, library=[], practiceIds=new Set()
function renderSite(){
 const main=$('main'), tree=$('#subjectTree')
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const link=(id,name,cls='')=>`<a class="${cls}" href="#${id}">${esc(name)}</a>`
 const empty='<p class="empty">暂无文章</p>'
 const blocks=items=>(items||[]).map(item=>{
  if(typeof item==='string')return `<p>${esc(item)}</p>`
  if(item.code!=null)return `<pre><code>${esc(item.code)}</code></pre>`
  if(item.tex!=null)return `<div class="mathSeed blockSeed">${esc(item.tex)}</div>`
  if(item.link && /^s\d+-\d+(-\d+)?$/.test(item.link))return `<p>${link(item.link,item.text)}</p>`
  return `<p>${esc(item.text)}</p>`
 }).join('')
 const index=(id,name,course,subject,extra,el)=>{
   const tex=Array.from(el.querySelectorAll('.mathSeed'),n=>n.textContent).join(' ')
   library.push({id,name,course,subject,extra:[name,...extra||[]],items:[{text:el.textContent,tex}]})
 }
 const outline=(id,name,body)=>`<section class="screen listPage" id="${id}" hidden>
    <nav class="crumb">${link('year',site.path[0])}</nav><h1>${esc(name)}</h1>${body||empty}</section>`
 const preview=(id,s)=>`<template id="gl-${id}"><p>${esc(s)}</p></template>`
 document.title=title
 $('.brand').setAttribute('aria-label',title+' 首页')
 all('#shelfPath button').forEach((b,i)=>b.textContent=site.path[i])
 if(!site.groups.length)tree.innerHTML=empty
 main.insertAdjacentHTML('beforeend',outline('term',site.path[1],site.groups.map((g,i)=>link('s'+(i+1),g.title,'entry')).join('')))
 for(const [i,group] of site.groups.entries()){
  const course='s'+(i+1),subject=group.title,chapters=group.chapters||[]
  const unit=j=>course+'-'+(j+1)
  let catalog='',questions='',menu=''
  for(const [j,ch] of chapters.entries()){
   const id=unit(j)
   menu+=link(id,ch.title)
   catalog+=link(id,ch.title,'entry')
   const adjacent=(k,label)=>chapters[k]?`<a href="#${unit(k)}">${label}<small>${esc(chapters[k].title)}</small></a>`:'<span></span>'
   const sections=ch.sections?.length?ch.sections:[{title:ch.title}]
   let content='',notes='',options='',local='',quick='',count=0
   for(const [k,part] of sections.entries()){
    const anchor=id+'-'+(k+1)
    local+=link(anchor,part.title)
    let pins=''
    for(const note of part.notes||[]){
     const target='note-'+id+'-'+(++count)
     const lab=Object.hasOwn(site.exercises,note.exercise)&&note.exercise?`<button class="primary" data-lab="${esc(note.exercise)}">编译练习</button>`:''
     pins+=link(target,'注 '+count,'pin')
     options+=`<option value="${target}">${esc(note.title)}</option>`
     notes+=`<section class="worked" id="${target}" data-for="${anchor}" hidden>
       <h3>${esc(note.title)}</h3><div class="problem">${blocks(note.body)}</div>${lab}
       ${note.choices?.length?`<div class="choices" data-answer="${Number(note.answer)}">${note.choices.map((s,i)=>`<button type="button"><span>${i+1}</span>${esc(s)}</button>`).join('')}</div><p class="feedback" role="status"></p>`:''}
       ${note.solution?.length?`<details class="reason"><summary>解题思路</summary>${blocks(note.solution)}</details>`:''}
       <p class="sync">${link(anchor,part.title)}</p></section>`
     questions+=link(target,note.title,'entry')
     practiceIds.add(id)
    }
    const intro=part.summary||part.body?.find(b=>typeof b==='string')
    content+=`<section class="lecture18" data-section="${anchor}"><h4 id="${anchor}">${link(anchor,part.title)}${pins}</h4>
       ${blocks(part.body)}${intro?preview(anchor,intro):''}</section>`
   }
   if(ch.quick?.length){
    local+=link('fast-'+id,'速查','qjump')
    quick=`<section class="fast18" id="fast-${id}"><h2>速查</h2><div class="wide"><table><tbody>${ch.quick.map(row=>`<tr>${row.map(cell=>`<td>${blocks([cell])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`
   }
   main.insertAdjacentHTML('beforeend',`<article class="screen${count?'':' no-notes'}" id="${id}" hidden>
    <div class="lesson"><nav class="crumb">${link('year',site.path[0])}<span>/</span>${link('term',site.path[1])}<span>/</span>${link(course,subject)}</nav>
    <h1>${esc(ch.title)}</h1><nav class="local">${local}${link('end-'+id,'页尾','tail19')}</nav>
    <div class="body"><div class="intro">${blocks(ch.intro)}</div>${content}${quick}</div>
    <nav class="chapterTurn" aria-label="章节切换">${adjacent(j-1,'上一章')}${adjacent(j+1,'下一章')}</nav>
    <footer id="end-${id}">${link(course,subject)}${link(id,'回到页首')}</footer></div>
    <dialog class="margins" aria-label="注释"><div class="nbar"><strong>注释</strong><span class="progress"></span>
    <button class="prevN" aria-label="上一则注释">←</button><button class="nextN" aria-label="下一则注释">→</button>
    <button class="closeN" aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
    <div class="nscroll"><div class="pick"><select aria-label="选择注释">${options}</select></div>${notes}</div></dialog>
   </article>`)
   index(id,ch.title,course,subject,ch.aliases,marker(id).querySelector('.intro'))
   sections.forEach((part,k)=>{
    const anchor=id+'-'+(k+1)
    index(anchor,part.title,course,subject,part.aliases,marker(anchor).parentElement)
   })
   if(quick)index('fast-'+id,ch.title+' · 速查',course,subject,ch.aliases,marker('fast-'+id))
  }
  tree.insertAdjacentHTML('beforeend',`<details data-group="${course}"><summary>${esc(subject)}</summary>
    ${link(course,'索引','alltopics')}${questions?link('papers-'+course,'题目','quizlink'):''}${menu}</details>`)
  main.insertAdjacentHTML('beforeend',outline(course,subject,catalog)+(questions?outline('papers-'+course,subject+' · 题目',questions):''))
 }
}
renderSite()
