;(()=>{
/*! MIT License

Copyright (c) 2026 Kelvin Zhang

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
 const reduced=matchMedia('(prefers-reduced-transparency:reduce)')
 if(!window.ResizeObserver||!CSS.supports('backdrop-filter','url(#ink-test) blur(2px)')||reduced.matches)return
// Lens profile adapted from Glisse 1.0.2 (MIT, license below).
function glassDisplacement(distance, bezel, thickness) {
 const t = Math.min(1,Math.max(.001,distance/bezel));
 const surface = (1-(1-t)**4)**.25;
 const incident = Math.atan((1-t)**3 / surface**3);
 const refracted = Math.asin(Math.sin(incident)/1.5);
 return Math.tan(incident-refracted)*(thickness+surface*bezel);
}

 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
 svg.setAttribute('aria-hidden','true');
 document.body.append(svg);
 const maps=new Map(), active=new Map();
 function lens(width,height,radius){
  const key=width+'-'+height+'-'+radius;
  if(maps.has(key))return maps.get(key);
  const depth=Math.min(15,radius*.65);
  const maxShift=glassDisplacement(0,depth,7);
  const canvas=document.createElement('canvas');
  const scale=width*height>140000?.65:width*height>15000?1:2;
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  const context=canvas.getContext('2d');
  const field=context.createImageData(canvas.width,canvas.height);
  // Interior pixels have no displacement. Only trace the bevel.
  new Uint32Array(field.data.buffer).fill(0xff008080);
  const inner=Math.ceil(radius*scale);
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
   if(x===inner && y>=inner && y<canvas.height-inner && canvas.width>inner*2)x=canvas.width-inner;
   const dx=(x+.5)/scale-width/2,dy=(y+.5)/scale-height/2;
   const nx=Math.sign(dx)*Math.max(0,Math.abs(dx)-width/2+radius);
   const ny=Math.sign(dy)*Math.max(0,Math.abs(dy)-height/2+radius);
   const norm=Math.hypot(nx,ny);
   if(norm<=radius-depth||norm>radius+.5)continue;
   // Bend the background into the edge, keeping all samples inside the clipped pane.
   const shift=-Math.min(1,glassDisplacement(radius-norm,depth,7)/maxShift);
   const i=(y*canvas.width+x)*4;
   field.data[i]=127.5+127.5*shift*nx/(norm||1);
   field.data[i+1]=127.5+127.5*shift*ny/(norm||1);
   field.data[i+3]=255;
  }
  context.putImageData(field,0,0);
  const filter=document.createElementNS(ns,'filter');
  filter.id='ink-refract-'+key;
  filter.setAttribute('color-interpolation-filters','sRGB');
  filter.setAttribute('filterUnits','userSpaceOnUse');
  for(const [attr,value] of Object.entries({x:0,y:0,width,height}))filter.setAttribute(attr,value);
  const map=document.createElementNS(ns,'feImage');
  map.setAttribute('href',canvas.toDataURL());
  map.setAttribute('result','field');
  map.setAttribute('preserveAspectRatio','none');
  const warp=document.createElementNS(ns,'feDisplacementMap');
  for(const [attr,value] of Object.entries({in:'SourceGraphic',in2:'field',scale:2*maxShift,xChannelSelector:'R',yChannelSelector:'G'}))warp.setAttribute(attr,value);
  filter.append(map,warp);
  svg.append(filter);
  maps.set(key,'url(#ink-refract-'+key+')');
  return maps.get(key);
 }

 const pending=new WeakMap()
 const mobile=matchMedia('(max-width:1079px)')
 function refresh(el){
  const w=el.offsetWidth,h=el.offsetHeight
  if(!w||!h||!el.isConnected||reduced.matches)return
  const style=getComputedStyle(el)
  if(!style.getPropertyValue('--glass35'))return
  const radius=Math.min(w/2,h/2,parseFloat(style.borderTopLeftRadius)||20)
  const value=lens(w,h,radius)
  el.style.setProperty('--lens35',value)
  active.set(el,value)
  if(maps.size>12){
   const used=new Set(active.values())
   for(const [key,url] of maps){
    if(used.has(url))continue
    document.getElementById('ink-refract-'+key)?.remove()
    maps.delete(key)
    if(maps.size<=9)break
   }
  }
 }
 const observe=new ResizeObserver(entries=>{
  for(const {target:el,contentRect:r} of entries){
   clearTimeout(pending.get(el))
   active.delete(el)
   el.style.removeProperty('--lens35')
   if(r.width&&r.height)pending.set(el,setTimeout(()=>refresh(el),el.classList.contains('sliding45')?665:80))
  }
 })
 function track(el){
  if(el.matches('dialog')&&(!el.open||!mobile.matches)){
   observe.unobserve(el)
   clearTimeout(pending.get(el))
   el.style.removeProperty('--lens35')
   active.delete(el)
  }else observe.observe(el)
 }
 const panels='dialog:is(#directory,.margins,.sheet)'
 const changes=new MutationObserver(records=>{for(const {target} of records)track(target)})
 document.querySelectorAll(panels).forEach(el=>{track(el);changes.observe(el,{attributes:true,attributeFilter:['open']})})
 mobile.addEventListener('change',()=>document.querySelectorAll(panels).forEach(track))
 document.querySelectorAll('#inkRack35,#inkTools33,#inkRack35 .fly35,#readerTools').forEach(track)
})()
