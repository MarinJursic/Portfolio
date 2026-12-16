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
  <div class="intro"><h1>Marin Juršić</h1><p>Software engineer</p></div>
  <div id="table">
   <picture><source media="(orientation: landscape)" srcset="assets/phone/wide.webp"><img id="surface" src="${dir}desk.webp" alt="" fetchpriority="high" draggable="false"></picture>
   <a id="laptop" data-go="about" href="?view=about" aria-label="Enter laptop and read about Marin"></a>
   <div id="spill" aria-hidden="true"></div>
   ${Object.entries(props).map(args=>obj(...args)).join('')}
   <button id="wipe" hidden>Wipe</button>
  </div>
  <a class="desk-mail" href="mailto:${mail}">${mail}</a>
  <a id="scroll" data-go="about" href="?view=about">Scroll ${arrow('down')}</a>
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
 <div class="ghost" aria-hidden="true">Cortex</div>
 <div class="label"><h2 id="selected">Selected work</h2><a href="work/" data-open="archive">${grid} All projects</a></div>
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
let selected=-1,step=0,frame=0,last=-1,scrollFrame=0
function gallery(){
 frame=0
 if(!step||home.hidden)return
 const pos=clamp(strip.scrollLeft/step,0,slides.length-1)
 const index=Math.round(pos)
 if(index!==selected){
   slides[selected]?.classList.remove('active')
   slides[index].classList.add('active')
   selected=index
   const project=chosen[index]
   $('.ghost').textContent=project.name
   work.style.setProperty('--wash',project.tone)
 }
 const pct=(1+pos)/slides.length
 $('.track i').style.transform='scaleX('+pct+')'
 $('.track').style.setProperty('--p',pct*100+'%')
}
strip.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(gallery)},{passive:true})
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
let deskHeight,aboutHeight,workY,contactY,mastH,readStart,readSpan,lastWord=-1
function paint(){
 scrollFrame=0
 if(home.inert)return
 const y=Math.max(scrollY,0)
 const open=clamp(y/deskHeight)
 if(!nativeScroll&&(open<1||last<1)){
  const scale=1+open*1.35+open*open*.65
  table.style.transform=media.matches?'':'translate3d(0,'+(-open*deskHeight*.82)+'px,0) scale('+scale+')'
  water.style.transform=media.matches?'':'scale('+(1+.14*open)+')'
  title.style.opacity=hint.style.opacity=clamp(1-5*open)
  needles.style.opacity=clamp(1-3*open)
 }
 const changed=(open===1)!==(last===1)
 last=open
 if(changed)refresh()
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
  if(lastWord<0||alpha!==clamp(lastWord-i,0,2))words[i].style.opacity=.54+.23*alpha
 }
 lastWord=word
}
function resize(){
 const i=Math.max(0,selected),oldStep=step,oldHeight=deskHeight,oldAbout=aboutHeight
 step=slides[1].getBoundingClientRect().left-slides[0].getBoundingClientRect().left
 mastH=mast.offsetHeight;deskHeight=about.offsetTop;aboutHeight=about.offsetHeight;workY=work.offsetTop;contactY=contact.offsetTop
 if(!step||!deskHeight)return
 readStart=.42*deskHeight
 readSpan=.6*aboutHeight
 if(nativeScroll&&(oldHeight!==deskHeight||oldAbout!==aboutHeight)){
   scene.parentElement.style.setProperty('--travel',deskHeight+'px')
   const unit=readSpan/(words.length+2)
   const range=(node,start,end)=>{
     node.style.setProperty('--read-start',start+'px')
     node.style.setProperty('--read-end',end+'px')
   }
   range(ruler,readStart,readStart+readSpan)
   words.forEach((s,i)=>range(s,readStart+unit*i,readStart+unit*(i+2)))
 }
 if(!oldStep||Math.abs(step-oldStep)>.75)select(i,true)
 paint()
}
const resizeObserver=new ResizeObserver(resize)
resizeObserver.observe(home)
resizeObserver.observe(strip)
addEventListener('scroll',()=>{
 if(home.inert)return
 if(nativeScroll)paint()
 else if(!scrollFrame)scrollFrame=requestAnimationFrame(paint)
},{passive:true})
function go(id,instant=false){
 const target=document.getElementById(id)
 if(!target||target.parentElement!==home)return
 target.focus({preventScroll:true})
 scrollTo({top:id==='desk'?0:target.offsetTop,behavior:media.matches||instant?'instant':'smooth'})
}


// Preserve native page panning and pinch zoom. Sideways motion picks up a prop.
const journal=$('#journal'),phoneCard=$('#phoneCard')
$('#copy',journal).innerHTML='<p class="byline">Marin Juršić</p><h2>Hi, I’m Marin.</h2><p>I’m a software engineer from Croatia. I study artificial intelligence.</p><a href="mailto:'+mail+'">'+mail+'</a>'
$('#phoneSea').loading='lazy'
$('#phoneSea').src=dir+'bay.webp'
function localClock(){
 const date=new Date(),format=opt=>date.toLocaleTimeString('en-GB',{timeZone:'Europe/Zagreb',hour:'2-digit',minute:'2-digit',...opt})
 $('#clock').textContent=format()
 $('#today').textContent=date.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Zagreb'})
 $('.location time').textContent=format()
}
localClock()
setInterval(()=>{if(!document.hidden)localClock()},30000)
for(const dialog of [journal,phoneCard]){
 $('[data-dismiss]',dialog).onclick=()=>dialog.close()
 dialog.addEventListener('click',e=>{
   const box=dialog.getBoundingClientRect()
   if(e.target===dialog&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dialog.close()
 })
}
function show(dialog,el){
 localClock()
 dialog.showModal()
 if(media.matches)return
 const d=dialog.getBoundingClientRect(),r=el.getBoundingClientRect()
 const dx=r.x-d.x+(r.width-d.width)/2,dy=r.y-d.y+(r.height-d.height)/2
 dialog.animate([{transform:'translate('+dx+'px,'+dy+'px) perspective(800px) rotateX(56deg) scale(.24)',opacity:.4},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.18,.85,.25,1)'})
}
const table=$('#table'),wipe=$('#wipe'),spill=$('#spill')
function tip(){
 const cup=$('#cup'),edge=cup.offsetLeft+cup.offsetWidth*.45+cup.dx
 const x=clamp(edge,table.clientWidth*.19,table.clientWidth*.81)
 const y=clamp(cup.offsetTop+cup.offsetHeight+cup.dy+18,table.clientHeight*.69,table.clientHeight*.79)
 const side=edge>table.clientWidth/2?-1:1
 if(!media.matches)cup.animate([{rotate:'0deg'},{rotate:(side*36)+'deg',offset:.36},{rotate:'0deg'}],{duration:540,easing:'ease-in-out'})
 spill.replaceChildren()
 for(let i=0;i<14;i++){
   const drop=document.createElement('i')
   const dx=Math.sin(i*9.31)*i*3,dy=Math.cos(i*4.5)*i
   drop.style.cssText='left:'+(100*(x+dx+side*22)/table.clientWidth)+'%;top:'+(100*(y+dy)/table.clientHeight)+'%;width:'+(i<6?6:1+Math.random()*1.3)+'%;rotate:'+dx+'deg'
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
 function place(x,y){
  const extra=Math.max(0,(innerWidth-table.clientWidth)/2-12)
  el.dx=clamp(x,-el.offsetLeft-extra-10,table.clientWidth+extra-el.offsetLeft-el.clientWidth+10)
  el.dy=clamp(y,.45*table.clientHeight-el.offsetTop,.83*table.clientHeight-el.offsetTop-el.clientHeight)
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
   if(!suppress&&Math.abs(x)<7&&Math.abs(y)<9)return
   suppress=true;el.classList.add('lift');place(down.a+x,down.b+y)
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{down=null;el.classList.remove('lift')}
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
let ready=false,halted=false
function refresh(){
 for(const v of films){
   const active=!((wide.matches||last>=1)&&v.closest('.water'))&&ready&&!halted&&(!home.inert||detail.contains(v))&&!document.hidden&&!light()&&seen.has(v)
   if(!active){v.pause();continue}
   if(!v.src){
    v.muted=true;v.src=v.dataset.url
    v.onplaying=()=>{v.classList.add('playing');v.closest('.hero-art')?.classList.add('ready')}
   }
   if(v.paused)v.play().catch(()=>{})
 }
}
const watch=new IntersectionObserver(entries=>{
 for(const e of entries)e.isIntersecting&&e.intersectionRatio>=.12?seen.add(e.target):seen.delete(e.target)
 refresh()
},{threshold:[0,.12]})
for(const el of films)watch.observe(el)
document.addEventListener('visibilitychange',refresh)
wide.addEventListener('change',()=>{
 for(const obj of $$('.prop')){obj.dx=obj.dy=0;obj.style.translate=''}
 wipe.hidden=true;spill.replaceChildren();refresh()
})
media.addEventListener('change',()=>{refresh();paint()})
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
function compose(e){
 if(!mailHelp.showPopover||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
 const link=e.currentTarget
 clearTimeout(composeTimer)
 composeTimer=setTimeout(()=>{
   if(link.hidden||document.hidden||!document.hasFocus()||!detail.hidden)return
   copyMail.textContent='Copy email'
   mailHelp.showPopover({source:link})
   const r=link.getBoundingClientRect()
   mailHelp.style.left=clamp((r.left+r.right-mailHelp.offsetWidth)*.5,10,innerWidth-mailHelp.offsetWidth-10)+'px'
   mailHelp.style.top=(r.bottom>innerHeight-mailHelp.offsetHeight-30?r.top-mailHelp.offsetHeight-9:r.bottom+9)+'px'
 },360)
}
for(const ev of ['blur','scroll','resize'])addEventListener(ev,()=>{
 clearTimeout(composeTimer)
 if((mailHelp.showPopover&&mailHelp.matches(':popover-open')))mailHelp.hidePopover()
},{passive:true})
for(const el of $$('a[href^="mailto:"]',home))el.addEventListener('click',compose)

const view=new URLSearchParams(location.search).get('view')
const init=chosen.findIndex(p=>p.id===view)
const originTitle=document.title,description=$('meta[name=description]'),originText=description.content
history.scrollRestoration='manual'
let page='',previous,dispose,animation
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
 const crop=full||link.classList.contains('cortex')&&!wide.matches
 const fit=crop?Math.max:Math.min
 const logo=full?$('.logotype',container).getBoundingClientRect():null
 const width=ratio?fit(r.width,r.height*ratio):r.width
 return {a,ratio,width,full,logo}
}
function animateCase(from,back,done){
 if(!from){done();return}
 const {a,ratio,width,full}=from
 const art=$('.hero-art',detail),b=art.getBoundingClientRect()
 const fit=full?Math.max:Math.min
 const target=ratio?fit(b.width,b.height*ratio):b.width
 const origin='translate3d('+(a.x-b.x+(a.width-b.width)*.5)+'px,'+(a.y-b.y+(a.height-b.height)*.5)+'px,0) scale('+(width/target)+')'
 const shape='inset('+[a.top,innerWidth-a.right,innerHeight-a.bottom,a.left].map(n=>n+'px').join(' ')+')'
 const opts={duration:420,easing:'cubic-bezier(.32,.02,.14,1)',direction:back?'reverse':'normal',fill:'both'}
 const mark=from.logo&&$('h1 img',detail)
 const m=mark?.getBoundingClientRect()
 const anims=[detail.animate([{clipPath:shape},{clipPath:'inset(0px)'}],opts),art.animate([{transform:origin},{transform:'none'}],opts)]
 if(mark){
  const l=from.logo
  const transform='translate3d('+(l.x-m.x+(l.width-m.width)/2)+'px,'+(l.y-m.y+(l.height-m.height)/2)+'px,0) scale('+l.width/m.width+')'
  anims.push(mark.animate([{transform},{transform:'none'}],opts))
 }
 const fade=full?'.role,.explore,.bar,.return':'.project-head,.bar,.return'
 for(const item of $$(fade,detail))anims.push(item.animate([{opacity:0},{opacity:0,offset:.48},{opacity:1}],opts))
 const end=()=>{
  if(animation!==end)return
  animation=null
  for(const a of anims)a.cancel()
  done()
 }
 animation=end;anims[0].onfinish=end
}
function open(id,source,push=true){
 const tmpl=$('#page-'+id)
 if(!tmpl||page)return
 animation?.()
 previous=source;page=id
 const from=sourceFrame(source)
 const active=source&&$('video',source)
 const body=tmpl.content.cloneNode(true)
 const art=$('.hero-art',body)
 if(active&&art){
  if(id==='cortex')$('img',art).src=dir+'cortex.webp'
  $('video,canvas',art)?.remove()
 }
 if(push)history.pushState({phoneCase:id},'',location.protocol==='file:'?'#work/'+id:source.href)
 document.title=tmpl.dataset.title;description.content=tmpl.dataset.description
 home.inert=true
 detail.classList.add('reader')
 detail.classList.toggle('moving',!!from)
 detail.replaceChildren(body);detail.hidden=false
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
   detail.addEventListener('scroll',header,{passive:true})
   dispose=()=>detail.removeEventListener('scroll',header)
   $('[data-read]',detail).onclick=e=>{
     e.preventDefault();animation?.()
     const overview=$('#overview',detail)
     overview.focus({preventScroll:true})
     overview.scrollIntoView({behavior:media.matches?'instant':'smooth',block:'start'})
   }
   carry(active,art)
 }
 refresh()
 animateCase(from,false,()=>{
   detail.classList.remove('moving')
   const heading=$('h1',detail)
   if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 })
}
function close(id){
 animation?.()
 const vid=$('.hero-art video',detail)
 const from=!id&&sourceFrame(previous)
 dispose?.()
 detail.scrollTop=0
 if(from){
   detail.classList.add('moving')
   $('.bar',detail).classList.remove('solid-bar')
   if(page==='lendii')$('.bar',detail).classList.add('light')
   if(vid){seen.add(vid);refresh()}
 }
 animateCase(from,true,()=>{
  home.inert=false
  if(vid)carry(vid,$('.art',previous))
  detail.hidden=true;detail.replaceChildren();detail.classList.remove('reader','moving')
  page='';dispose=null
  document.title=originTitle;description.content=originText
  previous?.focus({preventScroll:true})
  paint();refresh()
  if(id)go(id,true)
 })
}
wide.addEventListener('change',()=>animation?.())
media.addEventListener('change',()=>animation?.())
let destination=''
addEventListener('popstate',e=>{
 animation?.()
 if(page){close(destination);destination=''}
 else if(e.state?.phoneCase)open(e.state.phoneCase,linkFor(e.state.phoneCase),false)
})
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
 const a=e.target.closest('a')
 if(!a)return
 if(a.dataset.go){e.preventDefault();go(a.dataset.go);return}
 if(a.dataset.open){e.preventDefault();open(a.dataset.open,a);return}
 if(page&&a.matches('[data-return],.bar a,.end a')&&a.href.includes('?view=')){
   e.preventDefault()
   destination=a.hasAttribute('data-return')?'':new URL(a.href).searchParams.get('view')
   history.back()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&page)history.back()
 if(e.key.toLowerCase()==='p'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){halted=!halted;refresh()}
})
resize()
if(init!==-1)select(init,true)
if(view)go(init!==-1?'work':view,true)
if(!view&&location.hash==='#work')go('work',true)
home.dataset.mounted=''
Promise.allSettled([document.fonts.load('600 18px Satoshi'),...$$('#desk img').map(el=>el.decode())]).then(()=>{
 if(!home.hidden)resize()
 document.documentElement.dataset.phoneReady=''
 requestAnimationFrame(()=>requestAnimationFrame(()=>{ready=true;refresh()}))
})
})()
