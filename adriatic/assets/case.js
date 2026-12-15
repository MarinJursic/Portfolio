window.mountCase=function(root,options={}){
 const controller=new AbortController(),on=(el,event,f)=>el.addEventListener(event,f,{signal:controller.signal})
 const bar=root.querySelector('.bar'),hero=root.querySelector('.hero')
 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)')
 let pause=options.paused??smallMotion.matches
 if(!hero){
   const filters=root.querySelector('.filters')
   function select(name){
     for(let btn of filters.children)btn.setAttribute('aria-pressed',String(btn.textContent===name))
     for(let a of root.querySelectorAll('.tile'))a.hidden=name!=='All'&&a.dataset.kind!==name
   }
   for(let b of filters.children)on(b,'click',()=>{select(b.textContent);history.replaceState({...history.state,filter:b.textContent},'',location.href)})
   select(history.state?.filter||'All');filters.hidden=false
   return ()=>controller.abort()
 }
 const art=hero.querySelector('.hero-art'),canvas=art.querySelector('canvas')
 let movie=art.querySelector('video'),relay=null,videoFrame=0
 const shared=options.shared
 // The gallery film has already been decoded and is playing. Keep its timeline,
 // including on browsers where reparenting a video would restart playback.
 if(movie&&shared&&options.film){
   const slot=movie
   movie=options.film
   if(art.moveBefore){
     art.moveBefore(movie,slot);movie.hidden=false;slot.remove()
   }else{
     relay=document.createElement('canvas');relay.setAttribute('aria-hidden','true')
     slot.replaceWith(relay)
   }
 }
 const overview=root.querySelector('#overview')
 on(hero.querySelector('[data-read]'),'click',e=>{
    e.preventDefault();overview.tabIndex=-1;overview.focus({preventScroll:true})
    overview.scrollIntoView({behavior:pause?'instant':'smooth'})
 })
 const dark=hero.closest('.lendii,.seafloor-reconstruction,.gaia-star-clusters')
 let intersect=true,draw,frame=0,last=0,clock=options.sceneT??1.3,px=options.ux||0,py=options.uy||0
 let loaded=false,width,height
 const measure=()=>{
   let scale=Math.min(2,devicePixelRatio,2400/art.clientWidth,1500/art.clientHeight)
   if(options.desk)scale=Math.min(scale,options.desk.renderer.domElement.width/art.clientWidth,options.desk.renderer.domElement.height/art.clientHeight)
   width=Math.max(1,Math.floor(art.clientWidth*scale));height=Math.max(1,Math.floor(art.clientHeight*scale))
 }
 if(canvas)try{
   measure()
   if(options.desk){
     const paint=canvas.getContext('2d')
     draw=(t,w,h,x,y)=>{
       const im=options.desk.brain(t,w,h,shared?.slide||0,x,y)
       if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
       else paint.clearRect(0,0,w,h)
       paint.drawImage(im,0,im.height-h,w,h,0,0,w,h)
     }
   }else if(window.caseStudyView)draw=window.caseStudyView(canvas)
   on(hero,'pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5})
   on(window,'resize',measure)
 }catch{draw=null}
 function tick(ms){
   if(last)clock+=Math.min(.06,Math.max(0,ms-last)/1000)
   if(shared){
     shared.sample(ms,px,py)
     clock=shared.time
   }
   last=ms;draw(clock,width,height,shared?.x??px,shared?.y??py)
   if(!loaded){art.classList.add('ready');loaded=true}
   frame=requestAnimationFrame(tick)
 }
 function relayFrame(){
   videoFrame=0
   if(!relay||pause||document.hidden||!intersect)return
   if(movie.readyState>=2){
     if(relay.width!==movie.videoWidth||relay.height!==movie.videoHeight){
       relay.width=movie.videoWidth;relay.height=movie.videoHeight
     }
     relay.getContext('2d').drawImage(movie,0,0)
     art.classList.add('ready')
   }
   videoFrame=movie.requestVideoFrameCallback?movie.requestVideoFrameCallback(relayFrame):requestAnimationFrame(relayFrame)
 }
 function refresh(){
   const move=intersect&&!document.hidden&&!pause
   if(draw){
     if(move&&!frame)frame=requestAnimationFrame(tick)
     else if(!move){cancelAnimationFrame(frame);frame=last=0}
   }
   if(movie){
     if(move){
       if(!movie.src){
         movie.src=options.film?.currentSrc||options.film?.src||movie.dataset.film
         if(options.film?.currentTime)movie.currentTime=options.film.currentTime
       }
       if(movie.paused)movie.play().catch(()=>{})
       if(relay&&!videoFrame)relayFrame()
       else if(!relay&&movie.readyState>=2)art.classList.add('ready')
     }else movie.pause()
   }
 }
 if(movie&&!relay)on(movie,'playing',()=>art.classList.add('ready'))
 // Discount the part obscured by the fixed bar, including after a resize.
 const visibility=()=>{
   const next=scrollY<hero.offsetHeight-bar.offsetHeight-1
   if(next!==intersect){intersect=next;refresh()}
 }
 on(document,'visibilitychange',refresh)
 on(smallMotion,'change',()=>{pause=smallMotion.matches;refresh()})
 on(window,'keydown',e=>{
   if(e.key.toLowerCase()==='p'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){pause=!pause;refresh()}
 })
 const header=()=>{
   bar.classList.toggle('solid-bar',scrollY>10)
   bar.classList.toggle('light',!!dark&&scrollY<=10)
 }
 on(window,'scroll',header);header()
 if(draw||movie){on(window,'scroll',visibility);on(window,'resize',visibility);visibility()}
 if(shared&&draw&&!pause)tick(performance.now())
 refresh()
 return ()=>{
   controller.abort();cancelAnimationFrame(frame)
   if(relay&&videoFrame){
     if(movie.cancelVideoFrameCallback)movie.cancelVideoFrameCallback(videoFrame)
     else cancelAnimationFrame(videoFrame)
   }
   if(shared&&movie){
     if(!relay){movie.hidden=true;document.body.moveBefore(movie,null)}
     movie._playing=!movie.paused
   }else movie?.pause()
 }
}
if(document.body.classList.contains('document')){
 addEventListener('DOMContentLoaded',()=>{
  window.mountCase(document.querySelector('#detail'))
  if(document.querySelector('.catalog')){
    for(const a of document.querySelectorAll('.tile')){
     const url=new URL(a.href)
     url.searchParams.set('from','archive');a.href=url.href
    }
  }else if(new URLSearchParams(location.search).get('from')==='archive'){
    const a=document.querySelector('[data-return]')
    a.href=new URL('../index.html',location.href);a.querySelector('span').textContent='All projects'
    if(document.referrer&&new URL(document.referrer).pathname.replace(/index.html$/,'')===new URL('../',location.href).pathname){
      a.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();history.back()}}
    }
  }
  const ret=document.querySelector('[data-return]')
  if(ret.href.includes('?view=')&&!ret.href.endsWith('=work'))ret.href+='&return=1'
  addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('[data-return]').click()})
 })
}
