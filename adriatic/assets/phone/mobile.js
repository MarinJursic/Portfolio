// The desk renderer stays on larger screens. On a phone the same models
// are rendered ahead of time, with live text, controls and scrolling.
;(()=>{
const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const home=$('#route'),detail=$('#detail'),navStart=new URL('.',location.href)
const base=document.createElement('base')
base.href=navStart
document.head.append(base)
const media=matchMedia('(prefers-reduced-motion: reduce)')
const light=()=>media.matches||navigator.connection?.saveData||/^(2g|3g|slow-2g)$/.test(navigator.connection?.effectiveType)
// Sample the browser's real cadence, including power-saving limits. Never
// hold up the poster, controls or loader while choosing a video source.
function highRefresh(){
 if(light()||!navigator.mediaCapabilities?.decodingInfo)return Promise.resolve(false)
 return new Promise(resolve=>{
   let prev,fast=0,count=0
   function sample(t){
    if(prev!==undefined){
     if(t>prev&&t-prev<13.5)fast++
     if(fast>=4)return resolve(true)
     if(++count>=8)return resolve(false)
    }
    prev=t
    requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
 }).then(async fast=>{
   if(!fast)return false
   const info=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{
     contentType:'video/mp4; codecs="avc1.640020"',width:720,height:610,bitrate:940000,framerate:120
   }})
   return info.supported&&info.smooth
 }).catch(()=>false)
}
const cadence=highRefresh()
let use120=false
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h))
const dir='assets/phone/'
const mail='marin.jursic@gmail.com'
const chosen=projects.slice(0,FEATURED)
const arrow=d=>'<svg class="arr '+d+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M3 13l9 9 9-9"/></svg>'
const film=(file)=>'<video playsinline loop muted preload="none" aria-hidden="true" data-url="'+dir+file+'.mp4"></video>'
function anchor(t,id){return '<a data-go="'+id+'" href="?view='+id+'">'+t+'</a>'}
const plate='<img alt="" class="coast" src="'+dir+'bay.webp" fetchpriority="high">'
const props={book:'Open notebook',cup:'Tip the coffee cup',phone:'Open contacts'}
const obj=(id,label)=>'<button class="prop" id="'+id+'" aria-label="'+label+'" aria-describedby="gesture"><img alt="" draggable="false" src="'+dir+id+'.webp"></button>'
function card(p){
 const cover=$('.hero-art img',$('#page-'+p.id).content)
 const motion=p.id==='cortex'||p.id==='lendii'
 return '<a class="slide '+p.id+'" style="--tone:'+p.tone+'" href="work/'+p.id+'/" data-open="'+p.id+'">'+
 '<div class="art"><img loading="lazy" decoding="async" alt="'+cover.alt+'" src="'+(p.id==='cortex'?dir+'cortex.webp':cover.getAttribute('src'))+'">'+
 (motion?film(p.id):'')+(p.id==='lendii'?'<img class="logotype" loading="lazy" alt="" src="assets/lendLogo.svg">':'')+'</div>'+
 '<div class="facts"><div class="name"><small>Project</small><h3>'+p.name+'</h3></div><div><small>Field</small>'+p.kind+'</div><div class="focus"><small>Focus</small>'+p.short+'</div></div></a>'
}
const grid='<svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M1 1h7.5v7.5H1zm10.5 0H19v7.5h-7.5zM1 11.5h7.5V19H1zm10.5 0H19V19h-7.5z"/></svg>'
home.innerHTML=`
<a class="skip-phone" data-go="work" href="?view=work">Skip to selected work</a>
<header id="mast">${anchor('Marin Juršić','desk')}<nav aria-label="Portfolio">${anchor('Work','work')}${anchor('About','about')}${anchor('Contact '+arrow('down'),'contact')}</nav></header>
<section id="desk" aria-label="Adriatic desk" tabindex="-1">
 <div class="scene">
  <div class="water"><picture><source media="(orientation: landscape)" srcset="assets/phone/shore.webp">${plate}</picture>${film('bay')}</div>
  <div class="needles">
    <button class="cone" aria-label="Drop a pinecone"></button>
    <button class="cone" aria-label="Drop another pinecone"></button>
  </div>
  <div class="intro"><h1>Marin Juršić</h1><p>Software Engineer</p></div>
  <div id="table">
   <picture><source media="(orientation: landscape)" srcset="assets/phone/wide.webp"><img id="surface" src="${dir}desk.webp" alt="" fetchpriority="high" draggable="false"></picture>
   <canvas id="panel-title" width="1036" height="628" aria-hidden="true"></canvas>
   <a id="laptop" data-go="about" href="?view=about" aria-label="Enter laptop and read about Marin"></a>
   <div id="spill" aria-hidden="true"></div>
   ${Object.entries(props).map(args=>obj(...args)).join('')}
   <button id="wipe" hidden>Wipe</button>
  </div>
  <a class="desk-mail" href="mailto:${mail}">${mail}</a>
  <a id="scroll" aria-label="Scroll down to About" data-go="about" href="?view=about">
   <span class="scroll-pill" aria-hidden="true"></span>
  </a>
  <span id="gesture" class="sr">Tap to interact or slide sideways to move. Use the arrow keys to reposition.</span>
  <span id="announce" class="sr" role="status"></span>
 </div>
</section>
<section id="about" aria-label="About" tabindex="-1">
 <div class="story">
  <h2><strong>Hi, I’m Marin.</strong><br>I’m a software engineer from Croatia. <span class="inset"></span> I study artificial intelligence.</h2>
  <span class="ruler" aria-hidden="true"><i></i></span>
 </div>
 <div class="more"><a href="Resume.pdf?v=lemon" target="_blank" rel="noopener" aria-label="Résumé (PDF)">Résumé ${arrow('out')}</a>${anchor('Selected work '+arrow('down'),'work')}</div>
</section>
<section id="work" aria-labelledby="selected" tabindex="-1">
 <div class="label"><div class="ghost" aria-hidden="true">Cortex</div><h2 id="selected">Selected work</h2><a href="work/" data-open="archive">${grid} All projects</a></div>
 <div class="strip" role="region" aria-label="Featured projects, swipe to explore">${chosen.map(card).join('')}</div>
 <div class="track" aria-hidden="true"><i></i></div>
</section>
<section id="contact" aria-labelledby="hello" tabindex="-1">
 ${plate}${film('bay')}
 <div class="reach"><h2 id="hello">Say hello.</h2><a href="mailto:${mail}">${mail} ${arrow('right')}</a></div>
 <div class="links"></div>
 <div class="location"><span>Zagreb, Croatia &nbsp; <time></time></span>${anchor('Back to top '+arrow('up'),'desk')}</div>
</section>`
for(const link of [$('.apps a[aria-label="LinkedIn"]'),$('.apps a[aria-label="GitHub"]'),$('#vcard')]){
 const a=link.cloneNode(true);a.removeAttribute('id')
 if($('span',a))$('span',a).replaceWith($('svg',a))
 $('.links').append(a)
}
const story=$('.story h2')
for(const n of [...story.childNodes]){
 if(n.nodeType!==3)continue
 const part=document.createDocumentFragment()
 for(let word of n.textContent.split(/(\s+)/)){
   if(!word.trim())part.append(word)
   else {let s=document.createElement('span');s.textContent=word;s.className='word';part.append(s)}
 }
 n.replaceWith(part)
}
const words=$$('.word'),strip=$('.strip'),slides=$$('.slide'),work=$('#work'),mast=$('#mast'),scene=$('.scene'),about=$('#about'),contact=$('#contact')
const nativeTrack=CSS.supports('timeline-scope:--cards')&&CSS.supports('animation-timeline:--cards')
work.style.setProperty('--first',1/slides.length)
let selected=-1,step=0,last=-1,scrollFrame=0
function gallery(){
 if(!step||home.hidden)return
 const pos=clamp(strip.scrollLeft/step,0,slides.length-1)
 const index=Math.round(pos)
 if(index!==selected){
   slides[selected]?.classList.remove('active')
   slides[index].classList.add('active')
   selected=index
   const project=chosen[index]
   $('.ghost').textContent=project.name
   work.style.backgroundColor='color-mix(in srgb,'+project.tone+' 43%,#f6f7f2)'
 }
 if(nativeTrack&&!media.matches)return
 const pct=(1+pos)/slides.length
 $('.track i').style.transform='scaleX('+pct+')'
 $('.track').style.setProperty('--p',pct*100+'%')
}
// The native timeline drives the bar continuously. Only update the label
// and wash as cards cross the midpoint, including during a fling.
if(nativeTrack){
 const cards=new IntersectionObserver(gallery,{root:strip,threshold:.5})
 for(const slide of slides)cards.observe(slide)
}
function trackMotion(){
 if(!nativeTrack||media.matches)strip.addEventListener('scroll',gallery,{passive:true})
 else strip.removeEventListener('scroll',gallery)
}
trackMotion()
media.addEventListener('change',trackMotion)
function select(i,instant=false){
 const index=clamp(i,0,slides.length-1)
 strip.scrollTo({left:step*index,behavior:media.matches||instant?'instant':'smooth'})
 if(instant)gallery()
}
strip.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  const i=clamp(slides.indexOf(e.target.closest('.slide'))+(e.key==='ArrowRight'?1:-1),0,slides.length-1)
  slides[i].focus({preventScroll:true});select(i)
 }
})
const nativeScroll=CSS.supports('animation-timeline:scroll(root block)')&&CSS.supports('animation-range:0px 100svh')
const water=$('.water'),title=$('.scene .intro'),hint=$('#scroll'),needles=$('.needles'),ruler=$('.ruler i')
let canopy=0,deskHeight,aboutHeight,workY,contactY,mastH,readStart,readSpan,lastWord=-1
// A marker extends down to each scroll boundary. Even a jump across
// multiple sections crosses the markers, in either direction.
function marker(parent,observer){
 const el=document.createElement('span')
 el.setAttribute('aria-hidden','true')
 el.style.cssText='position:absolute;top:0;left:0;width:1px;pointer-events:none'
 parent.append(el)
 observer.observe(el)
 return el
}
const boundaries=nativeScroll?new IntersectionObserver(paint):null
const marks=boundaries?Array.from({length:4},()=>marker(home,boundaries)):[]
function paint(){
 scrollFrame=0
 if(home.inert)return
 // A marker touching the viewport edge still counts as intersecting.
 // Use matching whole pixels for fractional offsets on high-density screens.
 const y=Math.max(nativeScroll?Math.ceil(scrollY):scrollY,0)
 const open=clamp((y-canopy)/(deskHeight-canopy))
 if(!nativeScroll&&(open<1||last<1)){
  const scale=1+open*1.35+open*open*.65
  table.style.transform=media.matches?'':'translate3d(0,'+(-open*deskHeight*.82)+'px,0) scale('+scale+')'
  water.style.transform=media.matches?'':'scale('+(1+.14*open)+')'
  title.style.opacity=hint.style.opacity=clamp(1-5*open)
  needles.style.opacity=clamp(1-3*open)
 }
 const changed=(open===1)!==(last===1)
 last=open
 if(changed){
  scene.classList.toggle('covered',open===1)
  refresh()
 }
 const section=y+mastH*.88
 const sectionId=section>=contactY?'contact':section>=workY?'work':section>=deskHeight?'about':'desk'
 if(mast.dataset.section!==sectionId){
  mast.dataset.section=sectionId
  for(const a of $$('a',mast))if(a.dataset.go===sectionId)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 }
 if(nativeScroll)return
 const fraction=media.matches?1:clamp((y-readStart)/readSpan)
 const word=fraction*(words.length+2)
 if(word===lastWord)return
 ruler.style.transform='scaleY('+fraction+')'
 for(let i=0;i<words.length;i++){
  const alpha=clamp(word-i,0,2)
  if(lastWord<0||alpha!==clamp(lastWord-i,0,2))words[i].style.opacity=.48+.26*alpha
 }
 lastWord=word
}
// Retain the section and the fraction read through a change in width.
// Capture scrollY before the browser clamps it to a shorter document.
let viewportWidth=innerWidth,viewportHeight=innerHeight,position=scrollY
function reposition(y){
 position=y
 if(home.inert)detail.style.setProperty('--reader-top',position+'px')
 window.scrollTo({top:y,behavior:'instant'})
}
function resize(){
 const oldWork=workY,oldTop=position
 const oldCanopy=canopy,oldContact=contactY
 const i=Math.max(0,selected),oldStep=step,oldHeight=deskHeight,oldAbout=aboutHeight
 step=slides[1].getBoundingClientRect().left-slides[0].getBoundingClientRect().left
 canopy=scene.offsetTop
 mastH=mast.offsetHeight;deskHeight=about.offsetTop;aboutHeight=about.offsetHeight;workY=work.offsetTop;contactY=contact.offsetTop
 if(!step||!deskHeight)return
 if(boundaries){
   const line=mastH*.88
   const ends=[deskHeight-line,workY-line,contactY-line,deskHeight]
   marks.forEach((mark,i)=>mark.style.height=Math.ceil(ends[i])-1+'px')
 }
 if(oldContact!==contactY)home.style.setProperty('--nav-travel',contactY+'px')
 readStart=canopy+.42*(deskHeight-canopy)
 readSpan=deskHeight-readStart
 if(nativeScroll&&(oldCanopy!==canopy||oldHeight!==deskHeight||oldAbout!==aboutHeight)){
   scene.parentElement.style.setProperty('--travel',(deskHeight-canopy)+'px')
   const unit=readSpan/(words.length+2)
   const range=(node,start,end)=>{
     node.style.setProperty('--read-start',start+'px')
     node.style.setProperty('--read-end',end+'px')
   }
   range(ruler,readStart,readStart+readSpan)
   words.forEach((s,i)=>range(s,readStart+unit*i,readStart+unit*(i+2)))
 }
 if(oldStep&&innerWidth!==viewportWidth){
   const before=[oldCanopy,oldHeight,oldWork,oldContact],after=[canopy,deskHeight,workY,contactY]
   const index=oldTop>=oldWork?2:oldTop>=oldHeight?1:0
   const fraction=clamp((oldTop-before[index])/(before[index+1]-before[index]))
   reposition(Math.round(after[index]+fraction*(after[index+1]-after[index])))
 }
 viewportWidth=innerWidth;viewportHeight=innerHeight
 if(!oldStep||Math.abs(step-oldStep)>.75)select(i,true)
 paint()
}
const resizeObserver=new ResizeObserver(resize)
// Only these sizes affect the scroll ranges. Contact follows the dynamic
// viewport as browser controls retract, without moving any boundary.
for(const el of [mast,scene.parentElement,about,work,strip])resizeObserver.observe(el,{box:'border-box'})
// When browser controls retreat, WebKit can clamp scrollY to the old
// page end before Contact has grown. Restore only that precise clamp,
// including a partial stop just short of the bottom.
addEventListener('resize',()=>{
 if(viewportWidth!==innerWidth)return
 const growth=innerHeight-viewportHeight
 viewportHeight=innerHeight
 if(growth>0&&growth<=160&&position>scrollY&&position<=contactY&&Math.abs(scrollY+growth-contactY)<1){
   reposition(position)
 }
})
addEventListener('scroll',()=>{
 // A queued compositor frame may arrive after an in-flight scroll is
 // stopped. Keep the desk still under a reader or an open dialog.
 if(viewportWidth!==innerWidth||viewportHeight!==innerHeight)return
 if(home.inert||journal.open||phoneCard.open){
   if(Math.abs(scrollY-position)>0.5)reposition(position)
   return
 }
 position=scrollY
 refreshTitle()
 if(!nativeScroll&&!scrollFrame)scrollFrame=requestAnimationFrame(paint)
},{passive:true})
function go(id,instant=false){
 const target=document.getElementById(id)
 if(!target||target.parentElement!==home)return
 target.focus({preventScroll:true})
 scrollTo({top:id==='desk'?canopy:target.offsetTop,behavior:media.matches||instant?'instant':'smooth'})
}


// Preserve native page panning and pinch zoom. Sideways motion picks up a prop.
const journal=$('#journal'),phoneCard=$('#phoneCard')
$('#copy',journal).innerHTML='<p class="byline">Marin Juršić</p><h2>Hi, I’m Marin.</h2><p>I’m a software engineer from Croatia. I study artificial intelligence.</p><a href="mailto:'+mail+'">'+mail+'</a>'
$('#phoneSea').decoding='async'
$('#phoneSea').src=dir+'bay.webp'
const clockTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zagreb',hour:'2-digit',minute:'2-digit'})
const clockDate=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Zagreb'})
function localClock(){
 const date=new Date(),time=clockTime.format(date)
 if($('#clock').textContent===time)return
 $('#clock').textContent=time
 $('#today').textContent=clockDate.format(date)
 $('.location time').textContent=time
}
localClock()
setInterval(()=>{if(!document.hidden)localClock()},30000)
// Both dialogs start at the actual prop, even after dragging. The front
// cover pivots on the binding, while the phone display wakes as it rises.
const cover=document.createElement('span')
cover.className='cover'
cover.setAttribute('aria-hidden','true')
journal.prepend(cover)
let raised
function liftFrames(r,dialog){
 const d=dialog.getBoundingClientRect()
 const dx=r.x-d.x+(r.width-d.width)/2,dy=r.y-d.y+(r.height-d.height)/2
 const scale=r.width/d.width
 const tilt=Math.acos(clamp(r.height/(d.height*scale),.25,.84))
 return [
   {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+scale+') rotateX('+tilt+'rad) rotateZ('+(dialog===phoneCard?-8:3)+'deg)',opacity:.8},
   {transform:'translate3d(0,0,0) scale(1) rotateX(0rad) rotateZ(0deg)',opacity:1}
 ]
}
function settleProp(){
 if(!raised)return
 const {dialog,source,animations}=raised
 raised=null
 for(const a of animations){a.onfinish=null;a.cancel()}
 source.classList.remove('raised')
 dialog.classList.remove('closing')
 dialog.inert=false
 if(dialog.open)dialog.close()
}
function dismiss(dialog){
 if(!raised||raised.dialog!==dialog)return dialog.close()
 if(!dialog.open)return
 const {animations}=raised
 if(media.matches||!animations[0]?.currentTime)return settleProp()
 // The desk can rotate while the visitor is reading or saving a contact.
 if(raised.rotated)animations[0].effect.setKeyframes(liftFrames($('img',raised.source).getBoundingClientRect(),dialog))
 // End modality now, so the next tap or pan never targets the backdrop.
 // The same element finishes its return as a non-interactive fixed layer.
 dialog.classList.add('closing')
 dialog.close()
 dialog.inert=true
 for(const a of animations){
   a.effect.updateTiming({fill:'backwards'})
   a.updatePlaybackRate(-1.8)
   a.play()
 }
 animations[0].onfinish=settleProp
}
for(const dialog of [journal,phoneCard]){
 $('[data-dismiss]',dialog).onclick=()=>dismiss(dialog)
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss(dialog)})
 dialog.addEventListener('close',()=>{if(!dialog.open&&!dialog.inert&&dialog===raised?.dialog)settleProp()})
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return
   const box=dialog.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dismiss(dialog)
 })
}
function show(dialog,el){
 if(raised?.dialog.inert)settleProp()
 if(raised||dialog.open)return
 reposition(scrollY)
 const phone=dialog===phoneCard
 const r=$('img',el).getBoundingClientRect()
 if(phone)localClock()
 dialog.showModal()
 dialog.scrollTop=0
 if(media.matches||!dialog.animate)return
 const duration=phone?335:390
 const lift=dialog.animate(liftFrames(r,dialog),{duration,easing:'cubic-bezier(.22,.68,.22,1)'})
 const reveal=phone
   ?$('.wall',dialog).animate([{opacity:0},{opacity:0,offset:.12},{opacity:1,offset:.72},{opacity:1}],duration)
   :cover.animate([
      {transform:'perspective(850px) rotateY(0deg)',opacity:1,offset:0},
      {transform:'perspective(850px) rotateY(0deg)',opacity:1,offset:.18,easing:'cubic-bezier(.42,0,.24,1)'},
      {transform:'perspective(850px) rotateY(-90deg)',opacity:1,offset:.91},
      {transform:'perspective(850px) rotateY(-90deg)',opacity:0}
    ],duration)
 el.classList.add('raised')
 raised={dialog,source:el,animations:[lift,reveal]}
}
function finishLift(){
 if(!raised)return
 if(!raised.dialog.open)return settleProp()
 for(const a of raised.animations)a.finish()
 raised.rotated=true
}
media.addEventListener('change',()=>{if(media.matches)finishLift()})
const table=$('#table'),wipe=$('#wipe'),spill=$('#spill')
function tip(){
 const width=table.clientWidth,height=table.clientHeight
 const cup=$('#cup'),edge=cup.offsetLeft+cup.offsetWidth*.45+cup.dx
 const x=clamp(edge,width*.19,width*.81)
 const y=clamp(cup.offsetTop+cup.offsetHeight+cup.dy+18,height*.69,height*.79)
 const side=edge>width/2?-1:1
 if(!media.matches)cup.animate([{rotate:'0deg'},{rotate:(side*36)+'deg',offset:.36},{rotate:'0deg'}],{duration:540,easing:'ease-in-out'})
 spill.replaceChildren()
 for(let i=0;i<14;i++){
   const drop=document.createElement('i')
   const dx=Math.sin(i*9.31)*i*3,dy=Math.cos(i*4.5)*i
   drop.style.cssText='left:'+(100*(x+dx+side*22)/width)+'%;top:'+(100*(y+dy)/height)+'%;width:'+(i<6?6:1+Math.random()*1.3)+'%;rotate:'+dx+'deg'
   spill.append(drop)
   if(!media.matches)drop.animate([{transform:'translate('+(edge-x-dx-side*22)+'px,-44px) scale(.08,.2)'},{transform:'translate('+(-dx/2)+'px,-54px) scale(.18,.32)',offset:.34},{transform:'scale(1)'}],{delay:125+i*12,duration:320+i*6,fill:'backwards',easing:'ease-in'})
 }
 wipe.hidden=false
 $('#announce').textContent='Coffee spilled. Tap Wipe to clean up.'
}
wipe.onclick=()=>{
 spill.replaceChildren();wipe.hidden=true
 $('#announce').textContent='The table is clean.'
 $('#cup').focus({preventScroll:true})
}
for(const el of $$('.prop')){
 el.dx=el.dy=0
 let down=null,suppress=false
 function limits(){
  const width=table.clientWidth,height=table.clientHeight,left=el.offsetLeft,top=el.offsetTop
  const extra=Math.max(0,(innerWidth-width)/2-12)
  return {minX:-left-extra-10,maxX:width+extra-left-el.clientWidth+10,
          minY:.45*height-top,maxY:.83*height-top-el.clientHeight}
 }
 function place(x,y,bounds=limits()){
  el.dx=clamp(x,bounds.minX,bounds.maxX)
  el.dy=clamp(y,bounds.minY,bounds.maxY)
  el.style.translate=el.dx+'px '+el.dy+'px'
 }
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  suppress=false
  down={x:e.clientX,y:e.clientY,a:el.dx,b:el.dy}
  el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
   if(!down||!e.isPrimary)return
   const x=e.clientX-down.x,y=e.clientY-down.y
   if(!suppress){
    // Leave vertical and diagonal pans to the browser. A horizontal drag
    // measures the table just once, before changing the object's style.
    if(e.pointerType==='touch'&&Math.abs(y)>=Math.abs(x))return
    if(Math.abs(x)<7&&Math.abs(y)<9)return
    down.bounds=limits()
    suppress=true
    el.classList.add('lift')
   }
   place(down.a+x,down.b+y,down.bounds)
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{
   if(down&&suppress)el.classList.remove('lift')
   down=null
 }
 el.onclick=e=>{
  if(suppress&&e.detail)return
  if(el.id==='cup')tip()
  else show(el.id==='book'?journal:phoneCard,el)
 }
 el.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  place(el.dx+(e.key==='ArrowRight'?12:e.key==='ArrowLeft'?-12:0),el.dy+(e.key==='ArrowDown'?12:e.key==='ArrowUp'?-12:0))
 }
}
for(const cone of $$('.cone')){
 cone.onclick=()=>{
  cone.disabled=true
  if(media.matches)cone.hidden=true
  else cone.animate([{transform:'translateY(0)'},{transform:'translate(18px,68svh) rotate(217deg)'}],{duration:880,easing:'cubic-bezier(.34,0,.8,.42)',fill:'forwards'}).finished.then(()=>cone.hidden=true)
 }
}
const wide=matchMedia('(orientation:landscape)')
const seen=new Set(),films=$$('video[data-url]',home)
const panel=$('#panel-title')
const panelContext=panel.getContext('2d')
function paintTitle(){
 panelContext.clearRect(0,0,panel.width,panel.height)
 laptopTitle.draw(panelContext,panel.width,panel.height)
}
const laptopTitle=createLaptopTitle(paintTitle)
let ready=false,halted=false
function refreshTitle(){
 const atDesk=position<=canopy+1&&!home.inert&&!phoneCard.open&&!journal.open
 const loaded=ready&&document.documentElement.hasAttribute('data-phone-ready')
 laptopTitle.play(loaded&&atDesk&&!halted&&!document.hidden,media.matches)
}
function refresh(){
 refreshTitle()
 const play=ready&&!halted&&!document.hidden&&!light()
 for(const v of films){
   const active=play&&seen.has(v)&&(!home.inert||detail.contains(v))&&!(v.parentElement===water&&(wide.matches||last>=1))
   if(!active){if(!v.paused)v.pause();continue}
   if(!v.src){
    v.muted=true
    const url=v.dataset.url
    if(use120&&/\/(bay|cortex)\.mp4$/.test(url)){
      v.onerror=()=>{v.onerror=null;v.src=url;refresh()}
      v.src=url.replace('.mp4','-120.mp4')
    }else v.src=url
    v.onplaying=()=>{v.classList.add('playing');v.closest('.hero-art')?.classList.add('ready')}
   }
   if(v.paused)v.play().catch(()=>{})
 }
}
const watch=new IntersectionObserver(entries=>{
 let changed=false
 for(const {target,intersectionRatio} of entries){
   const visible=intersectionRatio>=.12
   if(visible===seen.has(target))continue
   changed=true
   if(visible)seen.add(target)
   else seen.delete(target)
 }
 if(changed)refresh()
},{threshold:.12})
for(const el of films)watch.observe(el)
document.addEventListener('visibilitychange',refresh)
for(const dialog of [journal,phoneCard]){
 dialog.addEventListener('toggle',refreshTitle)
 dialog.addEventListener('close',refreshTitle)
}
wide.addEventListener('change',()=>{
 finishLift()
 for(const obj of $$('.prop')){obj.dx=obj.dy=0;obj.style.translate=''}
 wipe.hidden=true;spill.replaceChildren();refresh()
})
media.addEventListener('change',()=>{refresh();paint();gallery()})
// Preserve the native mail link. If no client takes focus, provide
// immediate alternatives without navigating away or sending anything.
const mailHelp=document.createElement('div')
mailHelp.id='compose';mailHelp.popover='auto'
mailHelp.innerHTML='<a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=marin.jursic%40gmail.com" target="_blank" rel="noopener">Open Gmail</a><button type="button">Copy email</button><button type="button" aria-label="Close email options">×</button>'
document.body.append(mailHelp)
const copyMail=mailHelp.querySelector('button')
mailHelp.lastElementChild.onclick=()=>mailHelp.hidePopover()
copyMail.onclick=async()=>{
 try{await navigator.clipboard.writeText('marin.jursic@gmail.com');copyMail.textContent='Copied'}
 catch{copyMail.textContent='marin.jursic@gmail.com';const range=document.createRange();range.selectNodeContents(copyMail);getSelection().removeAllRanges();getSelection().addRange(range)}
}
let composeTimer
function cancelCompose(){
 clearTimeout(composeTimer)
 if(mailHelp.showPopover&&mailHelp.matches(':popover-open'))mailHelp.hidePopover()
 removeEventListener('scroll',cancelCompose)
}
mailHelp.addEventListener('toggle',e=>{
 if(e.newState==='closed')removeEventListener('scroll',cancelCompose)
})
function compose(e){
 if(!mailHelp.showPopover||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
 const link=e.currentTarget
 clearTimeout(composeTimer)
 addEventListener('scroll',cancelCompose,{passive:true,once:true})
 composeTimer=setTimeout(()=>{
   if(link.hidden||document.hidden||!document.hasFocus()||!detail.hidden)return cancelCompose()
   copyMail.textContent='Copy email'
   mailHelp.showPopover({source:link})
   const r=link.getBoundingClientRect()
   mailHelp.style.left=clamp((r.left+r.right-mailHelp.offsetWidth)*.5,10,innerWidth-mailHelp.offsetWidth-10)+'px'
   mailHelp.style.top=(r.bottom>innerHeight-mailHelp.offsetHeight-30?r.top-mailHelp.offsetHeight-9:r.bottom+9)+'px'
 },360)
}
for(const ev of ['blur','resize'])addEventListener(ev,cancelCompose)
for(const el of $$('a[href^="mailto:"]',home))el.addEventListener('click',compose)

const view=new URLSearchParams(location.search).get('view')
const init=chosen.findIndex(p=>p.id===view)
const originTitle=document.title,description=$('meta[name=description]'),originText=description.content
history.scrollRestoration='manual'
let page='',previous,dispose,animation,readerY=0,leaving=false
const linkFor=id=>$('[data-open="'+id+'"]')
// Preserve the decoded frame and playback time in both directions. Older
// WebKit can move the same muted inline video synchronously with append().
function carry(movie,parent){
 if(!movie)return
 if(parent.moveBefore)parent.moveBefore(movie,null)
 else parent.append(movie)
 if(parent.classList.contains('hero-art'))parent.classList.toggle('ready',movie.classList.contains('playing'))
 seen.add(movie)
}
function sourceFrame(link){
 const container=link&&$('.art',link)
 if(!container||media.matches)return
 const a=container.getBoundingClientRect()
 if(a.bottom<=0||a.top>=innerHeight||a.right<=0||a.left>=innerWidth)return
 const img=$('img',container),r=img.getBoundingClientRect()
 const ratio=img.naturalWidth/img.naturalHeight
 const full=link.classList.contains('lendii')
 const crop=getComputedStyle(img).objectFit==='cover'
 const fit=crop?Math.max:Math.min
 const logo=full?$('.logotype',container).getBoundingClientRect():null
 const width=ratio?fit(r.width,r.height*ratio):r.width
 return {a,ratio,width,full,logo}
}
function animateCase(from,back,done,elapsed){
 if(!from){done();return}
 const {a,ratio,width,full}=from
 const art=$('.hero-art',detail),b=art.getBoundingClientRect()
 const fit=full?Math.max:Math.min
 const target=ratio?fit(b.width,b.height*ratio):b.width
 const origin='translate3d('+(a.x-b.x+(a.width-b.width)*.5)+'px,'+(a.y-b.y+(a.height-b.height)*.5)+'px,0) scale('+(width/target)+')'
 const frame=detail.getBoundingClientRect()
 const shape='inset('+[a.top-frame.top,frame.right-a.right,frame.bottom-a.bottom,a.left-frame.left].map(n=>n+'px').join(' ')+')'
 const opts={duration:420,easing:'cubic-bezier(.32,.02,.14,1)',direction:back?'reverse':'normal',fill:'both'}
 const mark=from.logo&&$('h1 img',detail)
 const m=mark?.getBoundingClientRect()
 const anims=[detail.animate([{clipPath:shape},{clipPath:'inset(0px)'}],opts),art.animate([{transform:origin},{transform:'none'}],opts)]
 if(mark){
  const l=from.logo
  const transform='translate3d('+(l.x-m.x+(l.width-m.width)/2)+'px,'+(l.y-m.y+(l.height-m.height)/2)+'px,0) scale('+l.width/m.width+')'
  anims.push(mark.animate([{transform},{transform:'none'}],opts))
 }
 // When leaving mid-article, return from the visible content instead of
 // flashing the top of the project. Limit travel to one screen.
 if(back&&readerY){
   const distance=Math.min(readerY,detail.clientHeight)
   const slide={duration:280,easing:'cubic-bezier(.36,0,.2,1)',fill:'both'}
   anims.push($('.hero',detail).animate([{transform:'translateY(-'+distance+'px)'},{transform:'none'}],slide))
 }
 const fade=full?'.role,.explore,.bar,.return':'.project-head,.bar,.return'
 for(const item of $$(fade,detail))anims.push(item.animate([{opacity:0},{opacity:0,offset:.48},{opacity:1}],opts))
 const end=()=>{
  if(animation!==end)return
  animation=null
  for(const a of anims)a.cancel()
  done()
 }
 // A quick Back/Forward reverses the unfinished zoom at its current frame.
 if(elapsed!=null)for(const a of anims)a.currentTime=Math.max(0,opts.duration-elapsed)
 end.elapsed=()=>anims[0].currentTime||0
 animation=end;anims[0].onfinish=end
}
function open(id,source,push=true,elapsed){
 const tmpl=$('#page-'+id)
 if(!tmpl||page)return
 animation?.()
 // A project can be tapped while the document is still coasting.
 // Stop the underlying navigation and keep its location for Back.
 reposition(scrollY)
 previous=source;page=id
 if(push)readerY=0
 const from=readerY>0?null:sourceFrame(source)
 const readerHeight=innerHeight
 const active=source&&$('video',source)
 // During the zoom only the header, return button and hero are visible.
 // Leave the long article and its image requests in the inert template.
 const hero=from&&$('.hero',tmpl.content)
 let body
 if(hero){
   const range=hero.ownerDocument.createRange()
   range.selectNodeContents(tmpl.content)
   range.setEndAfter(hero)
   body=range.cloneContents()
 }else body=tmpl.content.cloneNode(true)
 const art=$('.hero-art',body)
 if(active&&art){
  if(id==='cortex')$('img',art).src=dir+'cortex.webp'
  $('video,canvas',art)?.remove()
 }
 if(push)history.pushState({phoneCase:id},'',location.protocol==='file:'?'#work/'+id:source.href)
 document.title=tmpl.dataset.title;description.content=tmpl.dataset.description
 home.inert=true
 detail.style.setProperty('--reader-top',position+'px')
 detail.style.setProperty('--reader-height',readerHeight+'px')
 detail.classList.add('reader')
 detail.classList.toggle('moving',!!from)
 detail.replaceChildren(body);detail.hidden=false
 detail.scrollTo({top:readerY,behavior:'instant'})
 if(id==='archive'){
   dispose=window.mountCase(detail)
   for(const a of $$('.tile',detail)){
    const url=new URL(a.href);url.searchParams.set('from','archive');a.href=url.href
   }
 }else{
   const bar=$('.bar',detail)
   let solid=false
   if(id==='lendii')bar.classList.add('light')
   const header=()=>{
    const next=detail.scrollTop>10
    if(next===solid)return
    solid=next
    bar.classList.toggle('solid-bar',solid)
    if(id==='lendii')bar.classList.toggle('light',!solid)
   }
   const topEdge=new IntersectionObserver(header,{root:detail})
   const topMark=marker(detail,topEdge)
   topMark.style.height='10px'
   dispose=()=>topEdge.disconnect()
   $('[data-read]',detail).onclick=e=>{
     e.preventDefault();animation?.()
     const overview=$('#overview',detail)
     overview.focus({preventScroll:true})
     // Only the reader should move. scrollIntoView can pan its ancestors.
     const y=detail.scrollTop+overview.getBoundingClientRect().top-$('.bar',detail).offsetHeight
     detail.scrollTo({top:y,behavior:media.matches?'instant':'smooth'})
   }
   carry(active,art)
 }
 refresh()
 animateCase(from,false,()=>{
   if(hero){
     const article=$('article',detail)
     const sections=document.createDocumentFragment()
     for(let next=hero.nextElementSibling;next;next=next.nextElementSibling)sections.append(next.cloneNode(true))
     for(const img of $$('img',sections))img.decoding='async'
     article.append(sections)
   }
   detail.classList.remove('moving')
   const index=slides.indexOf(source)
   if(index>=0&&Math.abs(strip.scrollLeft-step*index)>1)select(index,true)
   const heading=(readerY>0&&$('#overview',detail))||$('h1',detail)
   if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 },elapsed)
}
function close(id,elapsed){
 animation?.()
 readerY=Math.max(0,detail.scrollTop)
 if(Math.abs(scrollY-position)>0.5)reposition(position)
 const vid=$('.hero-art video',detail)
 const from=!id&&sourceFrame(previous)
 dispose?.()
 if(from){
   detail.classList.add('moving')
   if(readerY){
     detail.scrollTo({top:readerY,behavior:'instant'})
     $('.hero',detail).style.translate='0 '+readerY+'px'
   }
   if(vid){seen.add(vid);refresh()}
 }
 animateCase(from,true,()=>{
  home.inert=false
  if(vid)carry(vid,$('.art',previous))
  detail.scrollTo({top:0,behavior:'instant'})
  detail.hidden=true;detail.replaceChildren();detail.classList.remove('reader','moving')
  page='';dispose=null;leaving=false
  document.title=originTitle;description.content=originText
  previous?.focus({preventScroll:true})
  if(previous?.classList.contains('touch-return')){
    previous.addEventListener('blur',e=>e.target.classList.remove('touch-return'),{once:true})
  }
  paint();refresh()
  if(id)go(id,true)
 },elapsed)
}
wide.addEventListener('change',()=>animation?.())
media.addEventListener('change',()=>animation?.())
let destination=''
addEventListener('popstate',e=>{
 const elapsed=animation?.elapsed()
 animation?.()
 if(page){leaving=true;close(destination,elapsed);destination=''}
 else if(e.state?.phoneCase)open(e.state.phoneCase,linkFor(e.state.phoneCase),false,elapsed)
})
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
 const a=e.target.closest('a')
 if(!a)return
 if(a.dataset.go){e.preventDefault();go(a.dataset.go);return}
 if(a.dataset.open){
   e.preventDefault()
   // Safari may apply the keyboard ring after a touch return.
   if(a.classList.contains('slide'))a.classList.toggle('touch-return',e.detail>0)
   open(a.dataset.open,a);return
 }
 if(page&&a.matches('[data-return],.bar a,.end a')&&a.href.includes('?view=')){
   e.preventDefault()
   if(leaving)return
   leaving=true
   destination=a.hasAttribute('data-return')?'':new URL(a.href).searchParams.get('view')
   history.back()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&page&&!leaving){leaving=true;history.back()}
 if(e.key.toLowerCase()==='p'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){halted=!halted;refresh()}
})
resize()
if(init!==-1)select(init,true)
const entry=init!==-1?'work':view||(location.hash==='#work'?'work':'')
if(entry)go(entry,true)
if(canopy){
 paint()
 // Safari can reset an early programmatic scroll when it shows a new tab.
 // Only recover an initial deep link, never a history or gesture position.
 if(entry&&entry!=='desk')addEventListener('pageshow',e=>{
   if(!e.persisted)requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(!page&&scrollY<=canopy&&document.activeElement?.id===entry)go(entry,true)
   }))
 },{once:true})
}
deskLoader.lock(home.children)
home.dataset.mounted=''
Promise.allSettled([document.fonts.load('600 18px Satoshi'),...$$('#desk img').map(el=>el.decode())]).then(()=>{
 if(!home.hidden)resize()
 paintTitle()
 deskLoader.finish().then(()=>{document.documentElement.dataset.phoneReady='';refreshTitle()})
 Promise.race([cadence,new Promise(resolve=>setTimeout(()=>resolve(false),180))]).then(fast=>{
   use120=fast
   ready=true
   refresh()
 })
})
})()
