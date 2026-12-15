if(!url.has('still')){
const stage=$('#stage'),journal=$('#journal'),phoneCard=$('#phoneCard'),plant=k=>/^(pine|cone)/.test(k),labels={outhome:'Marin Juršić, home',outwork:'Selected work',outabout:'About',outcontact:'Contact',book:'Open notebook',cup:'Drag espresso or tap to spill',phone:'Open phone',laptop:'Enter the laptop',scroll:'Enter laptop screen',inhome:'Return to desk',inwork:'Selected work',inabout:'About Marin',incontact:'Contact Marin',back:'Back to desk',mail:'Email Marin',wipe:'Wipe coffee from table',pine:'Pick pine cone above sailboat',coneLeft:'Pick left pine cone',coneMid:'Pick pine cone below the fork',coneTip:'Pick cone by the twig',coneFar:'Pick right pine cone',coneHigh:'Pick high pine cone',
resume:'Résumé (PDF)',seeWork:'See selected work',archive:'All projects',deskMail:'Email Marin from the desk',...Object.fromEntries(projects.map(p=>[p.id,'View '+p.name])),contactMail:'Email marin.jursic@gmail.com',linked:'LinkedIn',git:'GitHub',cardLink:'Save contact',topLink:'Back to top'}
const nodes={},media=matchMedia('(prefers-reduced-motion: reduce)'),key='marin-desk-v17'
let live=false,changed=true,raf=0,stamp=0,bookGoal=0,stopping=false,dismissed=false,touch=0,layoutFixed=false,chosen=design,toast,stageTop=0
let unit=1,span=()=>unit
const update=()=>{changed=true;if(!raf)raf=requestAnimationFrame(loop)}
const speak=txt=>{$('#message').textContent=txt;clearTimeout(toast);toast=setTimeout(()=>$('#message').textContent='',1450)}
const announce=txt=>{$('#events').textContent=txt}
function size(){
 if(!detail.hidden)return
 unit=Math.max(1,($('#route').offsetHeight-stage.offsetHeight)/END)
 if(phoneCard.open)measurePhone()
 sizeStage();update()
}
function sizeStage(){
 configure(stage.clientWidth,stage.clientHeight,Math.min(url.get('quality')==='4k'?3840/stage.clientWidth:devicePixelRatio,3840/stage.clientWidth,Math.sqrt(8448000/(stage.clientWidth*stage.clientHeight))))
}
function save(){try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(objects).map(([k,o])=>[k,[o.x,o.y]]))))}catch{}}
try{for(let [k,[x,y]]of Object.entries(JSON.parse(localStorage.getItem(key)||'{}')))if(objects[k]&&Number.isFinite(x+y))position(objects[k],x,y,true)}catch{}
// A guided click is interruptible. Wheel and touch always belong to the native page.
let flight=null,swiping=false,settleTimer,rest=null
// Leave native wheel/touch scrolling intact. Each card has a stationary
// interval, including a little space on either side of the gallery.
const hold=.25
function workStop(p){
 if(rest){
   // Stay on the near card for tiny changes after a pause.
   if(abs(p-rest.position)<.001 || (abs(p-rest.target)<.5*STEP && abs(p-rest.target)<abs(rest.position-rest.target)))return rest.target
   rest=null
 }
 const u=(p-WORK)/STEP
 if(u<0)return Math.min(p+.14*ease(WORK-.62,WORK-.14,p),WORK)
 if(p>LAST)return Math.max(p-.10*(1-ease(LAST+.1,LAST+.58,p)),LAST)
 const i=Math.floor(u),v=cl((u-i-hold)/(1-2*hold))
 return WORK+STEP*(i+.64*v+.36*S(v))
}
// Snap only an unfinished horizontal change. Never intercept section exits,
// taps, active swipes or history navigation.
function settleWork(){
 clearTimeout(settleTimer)
 if(!live||isStatic||flight||expanded||swiping||!detail.hidden)return
 const p=scrollY/span()
 if(p<=WORK||p>=LAST)return
 const u=(p-WORK)/STEP,i=Math.round(u)
 if(abs(i-u)<=hold)return
 settleTimer=setTimeout(()=>{
   if(!live||flight||swiping||expanded||!detail.hidden||isStatic||document.hidden||abs(p-scrollY/span())>.002)return
   // Settle the visual position only. Keep the native offset so a slow
   // sequence of short wheel steps can always reach the next project.
   rest={position:p,target:WORK+STEP*i}
   update()
 },165)
}
addEventListener('scroll',settleWork,{passive:true})
addEventListener('pointerdown',()=>clearTimeout(settleTimer),{capture:true,passive:true})
function cancelFlight(){flight=null}
for(let event of ['wheel','touchstart','pointerdown'])addEventListener(event,cancelFlight,{capture:true,passive:true})
addEventListener('keydown',e=>{if(['Home','End','PageUp','PageDown',' ','ArrowDown','ArrowUp','Tab'].includes(e.key))cancelFlight()})
function go(q){
 rest=null;clearTimeout(settleTimer)
 let dist=abs(q-progress)
 if(isStatic||dist<.012){cancelFlight();scrollTo({top:span()*q,behavior:'instant'})}
 else {
  let duration=dist>2.5?Math.min(1710,980+dist*128):q===1?1040:q===ABOUT?1220:dist>1.55?1050:725
  flight={from:progress,to:q,duration:duration*Math.min(1,Math.sqrt(dist)),start:performance.now()}
 }
 update()
}
function stop(v){if(v)cancelFlight();isStatic=v;update()}
// Small-screen pinecones share a stable set of adjacent 24px cells.
function plantCell(k,r){
 const row=['coneLeft','coneMid','pine','coneTip'].indexOf(k)
 const col=['coneHigh','coneFar'].indexOf(k)
 const first=Math.max(13,W*.167-36.75-Math.max(0,390-W)*.045)
 let cx=r.x+r.w/2,cy=r.y+r.h/2
 if(row!==-1)cx=mix(first+row*24.5,cx,ease(475,610,W))
 if(col!==-1){
   cx=Math.max(W<475?first+98:W*.312,cx)
   cy+=(col-1)*Math.max(0,24.8-W*.04)
 }
 return {x:cx-12,y:cy-12,w:24,h:24,z:r.z}
}
function sync(){
 const inner=progress>.86
 for(let k in nodes){
 let el=nodes[k],r=pageHits[k]
 if(!r||reading>.01||phoneLift>.01||r.x>W||r.y>H||r.x+r.w<0||r.y+r.h<0){if(!el.hidden)el.hidden=true;continue}
 if(k.startsWith('in')&&!inner&&W<=800){if(!el.hidden)el.hidden=true;continue}
 let smallLink=(k.startsWith('in')||k==='mail')&&!inner
 let w=Math.max(r.w,smallLink?24:26),h=Math.max(r.h,smallLink?24:33)
 if(k==='mail'&&W<=680&&r.w<62){if(!el.hidden)el.hidden=true;continue}
 if(plant(k)&&W<=680){r=plantCell(k,r);w=h=24}
 if(objects[k]){h=Math.max(38,h);w=Math.max(44,w)}
 if(objects[k]){let lx=Math.max(0,r.x),ty=Math.max(0,r.y);w=Math.min(W,r.x+w)-lx;h=Math.min(H,r.y+h)-ty;r={...r,x:lx,y:ty,w,h}}
 let st=el.style
 if(!el.hidden&&el._l===r.x&&el._t===r.y&&el._w===w&&el._h===h&&el._z===r.z&&!r.contours&&!plant(k))continue
 el._l=r.x;el._t=r.y;el._w=w;el._h=h;el._z=r.z;el.hidden=false
 st.left=(r.x+(r.w-w)/2)+'px';st.top=(r.y+(r.h-h)/2)+'px';st.width=w+'px';st.height=h+'px';st.zIndex=r.z
if(r.contours&&W>680){
   const x=r.x+(r.w-w)/2,y=r.y+(r.h-h)/2
   let shape=r.contours.map(path=>'M'+path.map(([px,py])=>(px-x).toFixed(1)+' '+(py-y).toFixed(1)).join('L')+'Z').join(' ')
   if(el._edge!==shape){el.style.clipPath='path("'+shape+'")';el._edge=shape}
 }else if(el._edge){el._edge=null;el.style.clipPath=''}

 }

}
function loop(ms){
 raf=0;if(!live||document.hidden||!detail.hidden||expanded)return
 let dt=bounds((ms-stamp)/1000,0,.06);stamp=ms
 let d=()=>isStatic?1:1-Math.exp(-dt/.062)
 if(!isStatic)sceneT+=dt
 let goal=bounds(scrollY/span(),0,END);fastSkip=Math.abs(goal-progress)>2.35&&!flight
 if(abs(goal-1)<.0017)goal=1
 if(grab&&goal>.016)release({pointerId:grab.id},true)
 if(flight){
  const u=cl((ms-flight.start)/flight.duration)
  let travel=.22*u+.78*S(u)
  goal=mix(flight.from,flight.to,travel)
  scrollTo({top:span()*goal,behavior:'instant'})
  progress=goal
  if(u===1)flight=null
 }
 else if(!isStatic&&!swiping)goal=workStop(goal)
 if(isStatic)goal=goal<.45?0:goal<2.55?ABOUT:goal>LAST+.6?END:WORK+STEP*bounds(Math.round((goal-WORK)/STEP),0,FEATURED-1)
 progress+=abs(progress-goal)<.0008?goal-progress:(goal-progress)*(isStatic?1:1-Math.exp(-dt/(rest?.060:goal>=WORK&&goal<=LAST?.036:.062)))
 let k=grab?.k||over||focusItem
 for(let o of Object.values(objects))o.glow=k===o.k&&progress<.05?1:o.glow*(1-d())
 wakePhone(dt);if(isStatic)reading=bookGoal
 else reading=bounds(reading+dt*(bookGoal?1.00:-1.22),0,1)
 for(let [i,id]of projectIDs.entries()){
   const overProject=(hover===id||focusItem===id)&&!isStatic&&!flight&&abs(progress-goal)<.002
   workLift[i]+=((overProject?1:0)-workLift[i])*(isStatic?1:1-Math.exp(-dt/.145))
 }
 render(sceneT,progress);sync()
 const idx=Math.round(workNow)
 if(inGallery()&&idx!==lastAnnounced&&abs(idx-workNow)<.05){
   lastAnnounced=idx;announce(projects[idx].name+', '+(idx+1)+' of '+FEATURED)
 }
 const settled=!flyFilm?._playing&&progress>WORK+STEP*3.23&&progress<LAST+.105&&!workLift.some(v=>v>.001&&v<.999)
 if(flight||phoneLift!==phoneGoal||(!isStatic&&!phoneCard.open&&!journal.open&&!settled)||grab||reading!==bookGoal||abs(progress-goal)>.0005)raf=requestAnimationFrame(loop)
}
document.addEventListener('click',e=>{if(e.detail&&performance.now()-touch<160&&e.target.closest('dialog')){e.preventDefault();e.stopImmediatePropagation()}},true)
function release(e,cancel=false){
 if(!grab||e.pointerId!==grab.id)return
 let g=grab;grab=null
 if(plant(g.k)){
  if(g.moved||!cancel)desk.garden.release(g.k,isStatic,cancel)
  if(!cancel)announce('Dropped behind the desk')
  over=focusItem='';update();return
 }
 if(cancel){position(objects[g.k],g.x,g.y)}
 if(g.moved){if(e.pointerType==='touch')touch=performance.now();if(!cancel)releaseAt(g.k);save();over='';focusItem='';if(!cancel)announce('Placed on the desk')}
 else if(!cancel&&(g.k!=='cup'||performance.now()-g.started<270)){if(g.k==='book'||g.k==='phone'||g.k==='cup'){if(e.pointerType==='touch')touch=performance.now();action(g.k);}else speak('Drag to move or use the arrow keys')}
 update()
}
function drag(k,el){
 el.onpointerdown=e=>{
 if(grab||e.button!==0||progress>.04||plant(k)&&progress>.016)return
 if(k==='cup'&&e.pointerType==='mouse'&&W>680&&!desk.touches(e.clientX,e.clientY,W,H))return
 e.preventDefault();el.setPointerCapture(e.pointerId)
 if(plant(k)){
  let r=pageHits[k]
  grab={k,id:e.pointerId,x:(r.x+r.w/2-cam.x)/cam.s,y:(r.y+r.h/2-cam.y)/cam.sy,c:e.clientX,b:e.clientY,moved:false}
  over=k;update();return
 }
 let o=objects[k];grab={k,started:performance.now(),id:e.pointerId,x:o.x,y:o.y,c:e.clientX,b:e.clientY,moved:false};over=k;update()
 }
 el.onpointermove=e=>{
 if(!grab||grab.id!==e.pointerId)return
 let g=grab,o=objects[k],dx=e.clientX-g.c,dy=e.clientY-g.b
 if(!g.moved&&Math.hypot(dx,dy)<4)return
 if(plant(k)){
   if(!g.moved)desk.garden.start(k)
   g.moved=true;desk.garden.move(k,g.x+dx/cam.s,g.y+dy/cam.sy);update();return
 }
 g.moved=true
 liftAt(o,g.x+dx/cam.s,g.y+dy/cam.sy);update()
 }
 el.onpointerup=e=>release(e);el.onpointercancel=e=>release(e,true)
 el.onlostpointercapture=e=>release(e,true)
 el.onkeydown=e=>{
 if(plant(k))return
 let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return
 e.preventDefault();let o=objects[k]
 position(o,o.x+d[0]*(e.shiftKey?9:53),o.y+d[1]*(e.shiftKey?3:12));space(o.k);save();update()
 }
}
function contact(){
 const now=new Date()
 $('#today').textContent=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long'}).format(now)
 $('#clock').textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}).format(now)
}
let ticking
phoneCard.addEventListener('close',()=>clearInterval(ticking))
const projectIDs=projects.map(p=>p.id),homeIDs=projectIDs.slice(0,FEATURED),detail=$('#detail'),homeTitle=document.title
const description=$('meta[name=description]'),homeDescription=description.content
const file=location.protocol==='file:',rootURL=new URL('.',location.href),startPage=location.href.split('#')[0]
const base=document.createElement('base')
base.href=rootURL.href;document.head.prepend(base)
const routeFor=id=>file?startPage+'#work/'+(id==='archive'?'':id):new URL('work/'+(id==='archive'?'':id+'/'),rootURL).href
if(file)document.querySelector('.skip').href=routeFor('archive')
document.querySelector('.skip').addEventListener('click',e=>{if(plain(e)){e.preventDefault();openPage('archive')}})
const homeAt=k=>({screen:.5,about:ABOUT,work:WORK,contact:END})[k]??(homeIDs.includes(k)?WORK+STEP*projectIDs.indexOf(k):0)
const plain=e=>e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey
let originP=0,lastCard='',lastAnnounced=-1
// The index can be the origin, too. Keep the actual filtered grid and its
// scroll position behind the case while the artwork moves.
const shelf=document.createElement('div')
shelf.id='shelf';shelf.hidden=true;shelf.inert=true
detail.after(shelf)
function parkIndex(id){
 const tile=detail.querySelector('.tile[href="'+routeFor(id)+'"]')
 if(!tile||tile.hidden||isStatic)return null
 const i=projectIDs.indexOf(id),box=tile.firstElementChild,thumb=box.querySelector('img')
 const bounds=box.getBoundingClientRect()
 if(bounds.bottom<=0||bounds.top>=innerHeight)return null
 const offset=scrollY,liveTile=!!box.querySelector('canvas')
 if(i===8)ensureFly()
 const scale=thumb.getBoundingClientRect().width/thumb.offsetWidth||1
 const source=motionSource(id,i,bounds,0,false)
 source.index={offset,thumb,box,tile,liveTile,scale,matte:box.classList.contains('matte')}
 shelf.replaceChildren(...detail.childNodes)
 shelf.querySelector('[data-return]').removeAttribute('data-return')
 return source
}
function resumeIndex(){
 const {offset,tile,box,liveTile}=shared.index
 const index=shared.i
 unmount()
 detail.replaceChildren(...shelf.childNodes)
 detail.querySelector('.return').setAttribute('data-return','')
 shared=null
 const page=$('#page-archive')
 document.title=page.dataset.title;description.content=page.dataset.description
 scrollTo({top:offset,behavior:'instant'})
 if(liveTile)paintTile(index,box.querySelector('canvas'))
 unmount=mountIndex()
 tile.focus({preventScroll:true})
}
function paintTile(i,canvas){
 if(!canvas.isConnected||!canvas.offsetWidth)return
 const w=canvas.offsetWidth,h=canvas.offsetHeight,scale=Math.min(2,devicePixelRatio)
 if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
 }
 const old=ctx
 try{
   ctx=canvas.getContext('2d');ctx.setTransform(scale,0,0,scale,0,0)
   art(i,0,0,w,h,0,sceneT,false)
 }finally{ctx=old}
}
function mountIndex(){
 const dispose=window.mountCase(detail)
 if(isStatic)return dispose
 const active=new Map()
 let frame=0
 const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     const i=Number(target.dataset.index)
     if(isIntersecting){
       active.set(i,target)
       if(i===2)requestCover(i)
       if(i===8){ensureFly();requestCover(i)}
     }else active.delete(i)
   }
   manage()
 })
 function manage(){
   cancelAnimationFrame(frame)
   const play=!document.hidden&&!isStatic
   for(const [i,m] of [[2,motionFilm],[8,flyFilm]])if(m){
     m._playing=play&&active.has(i)
     if(m._playing)m.play().catch(()=>{})
     else m.pause()
   }
   if(play&&active.size)frame=requestAnimationFrame(paint)
 }
 function paint(ms){
   if(isStatic||document.hidden)return
   sceneT+=bounds((ms-stamp)/1000,0,.06);stamp=ms
   for(const [i,canvas] of active){
     paintTile(i,canvas)
   }
   frame=requestAnimationFrame(paint)
 }
 for(const i of [0,2,8]){
   const tile=detail.querySelector('.tile[href="'+routeFor(projectIDs[i])+'"] > div')
   if(!tile)continue
   const c=tile.querySelector('canvas')||tile.appendChild(document.createElement('canvas'))
   c.setAttribute('aria-hidden','true');c.dataset.index=i
   observer.observe(c)
 }
 document.addEventListener('visibilitychange',manage)
 media.addEventListener('change',manage)
 return ()=>{
   observer.disconnect();cancelAnimationFrame(frame);dispose()
   document.removeEventListener('visibilitychange',manage)
   media.removeEventListener('change',manage)
 }
}

const route=$('#route')
let shared=null,expanded=null
// The gallery and the project use one clock, one WebGL scene and the same
// video decoders. The case page is the moving layer, including on the way out.
function selectedCard(id){
 const i=projectIDs.indexOf(id),rect=workRects[id]
 if(isStatic||i<0||!rect||!pageHits[id])return null
 return motionSource(id,i,rect,workNow-i,W/H<1.10)
}
function motionSource(id,i,rect,slide,mobile){
 return {id,i,rect,slide,mobile,x:ux,y:uy,time:sceneT,
   sample(ms,px,py){
     const dt=bounds((ms-stamp)/1000,0,.06)
     stamp=Math.max(stamp,ms)
     sceneT+=dt;this.time=sceneT
     const follow=1-Math.exp(-dt/.08)
     ux=this.x=mix(ux,px,follow);uy=this.y=mix(uy,py,follow)
   }}
}
function holdGallery(on){
 const grid=on&&shared?.index
 shelf.hidden=!grid
 if(grid&&shelf.scrollTop!==grid.offset)shelf.scrollTop=grid.offset
 route.inert=on&&!grid
 route.classList.toggle('underlay',route.inert)
 route.hidden=!route.inert
 detail.classList.toggle('crossing',on)
}
function projectPath(source){
 const {id,i,mobile,index}=source
 let r=source.rect
 if(index){
   const {x,y,width:w,height:h}=index.box.getBoundingClientRect()
   r={x,y,w,h}
 }
 const slide=index?0:workNow-i
 const mediaBox=detail.querySelector('.hero-art'),hero=mediaBox.parentElement
 const frame=mediaBox.getBoundingClientRect()
 const {width:w,height:h}=frame
 const logo=hero.querySelector('h1 img')
 const mark=logo?.getBoundingClientRect()
 const film=id==='lendii'?motionFilm:id==='fly-lab'?flyFilm:null
 const photo=film?.videoWidth?film:id==='dna-atlas'&&mobile?bitmaps['dna-tall']:bitmaps[id]||index?.thumb
 const sw=photo?.videoWidth||photo?.naturalWidth||w,sh=photo?.videoHeight||photo?.naturalHeight||h
 const full=id==='lendii'||id==='seafloor-reconstruction'
 let origin
 if(index&&!index.liveTile){
   const f=index.matte?Math.min(r.w*.86/sw,r.h*.84/sh):Math.max(r.w/sw,r.h/sh)
   origin={x:0,y:0,scale:f*index.scale}
 }else origin=cardPlacement(i,r.w,r.h,slide,mobile,sw,sh)
 // The brain camera fits either axis. Interpolate projected size independently
 // of the rectangle that reveals the page so there is no overshoot on portrait.
 const fit=id==='cortex'?Math.min(h,w*326/428):full?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh)
 const move=(el,x,y,s)=>{el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+s+')'}
 const dx=r.x+r.w/2-frame.left-w/2,dy=r.y+r.h/2-frame.top-h/2
 const badge=logoPlacement(r.w,slide,mobile)
 const initialScale=origin.scale/fit
 const shadowLift=r.h*.408/initialScale-h*.415
 const planes=full?[...mediaBox.children]:[mediaBox]
 if(full)for(const el of planes){
   el.style.width=sw*fit+'px';el.style.height=sh*fit+'px'
   el.style.left=(w-sw*fit)/2+'px';el.style.top=(h-sh*fit)/2+'px'
 }
 const matte=hero.appendChild(document.createElement('div'))
 matte.className='card-matte'
 if(id==='cortex')matte.style.background='radial-gradient(circle '+r.w*.75+'px at '+(r.x+r.w*(.48+.12*slide))+'px '+(r.y+r.h*.36)+'px,#eef5fa,#ccdae7 59%,#93a8c0)'
 else if(!full)matte.style.background=id==='dna-atlas'?'white':id==='fly-lab'?'#efeeeb':'linear-gradient(135deg,#ffffff69,#ffffff0a,#2231411f),var(--tone)'
 if(full)matte.style.background=id==='lendii'?'#32121149':'transparent'
 const title=hero.querySelector(logo?'.role':'.identity'),read=hero.querySelector('.explore')
 const back=detail.querySelector('.return')
 const width=detail.clientWidth,height=detail.clientHeight
 const titleTravel=Math.max(height*.14,r.y+r.h-title.getBoundingClientRect().top+12)
 const neighbors=index?[]:[0,2,8].filter(n=>n!==i&&workRects[projectIDs[n]])
 const films=neighbors.map(n=>n===2?motionFilm:n===8?flyFilm:null).filter(Boolean)
 for(const film of films)if(film.paused){film.play().catch(()=>{});film._playing=true}
 return {
   draw(q,ms){
     // Adjacent cards can still be visible around the opening. Keep just
     // their live portions moving while the clipping edge travels past.
     if(neighbors.length&&q<.99){
       if(i!==0){sceneT+=bounds((ms-stamp)/1000,0,.06);stamp=Math.max(ms,stamp)}
       for(const n of neighbors){
         const cell=workRects[projectIDs[n]]
         art(n,cell.x,cell.y,cell.w,cell.h,workNow-n,sceneT,mobile)
       }
     }
     const k=1-q
     source.slide=slide*k
     detail.style.clipPath='inset('+[r.y,width-r.x-r.w,height-r.y-r.h,r.x].map(v=>Math.max(0,v*k)+'px').join(' ')+')'
     for(const el of planes)move(el,(dx+origin.x)*k,(dy+origin.y)*k,1+(initialScale-1)*k)
     if(mark)move(logo,(r.x+r.w/2+badge.x-mark.x-mark.width/2)*k,(r.y+r.h/2-mark.y-mark.height/2)*k,1+(badge.width/mark.width-1)*k)
     // Only tint and shadow change strength. The artwork is always opaque.
     matte.style.opacity=k
     if(full)mediaBox.style.setProperty('--shade',q)
     if(id==='cortex')mediaBox.style.setProperty('--shadow-lift',shadowLift*k+'px')
     title.style.translate='0 '+k*titleTravel+'px'
     read.style.translate='0 '+k*height*.16+'px'
     back.style.translate='0 '+k*height*.21+'px'
   },
   clear(){
     matte.remove();detail.style.clipPath=''
     for(const el of planes)el.removeAttribute('style')
     mediaBox.style.removeProperty('--shade')
     if(logo)logo.style.transform=''
     title.style.translate=read.style.translate=back.style.translate=''
   }
 }
}
function finishMotion(){
 if(!expanded)return
 const active=expanded;expanded=null
 cancelAnimationFrame(active.raf)
 active.path?.clear()
 detail.classList.remove('flight-art')
 holdGallery(false)
 if(active.returning){
   if(shared?.index)resumeIndex()
   else restoreDesk(active.pos,active.card)
 }
 else if(shared){
   shared.slide=0
   stopOtherFilms(shared.id==='lendii'?motionFilm:shared.id==='fly-lab'?flyFilm:null)
 }
}
function travel(returning,pos,card){
 const prior=expanded
 if(prior)cancelAnimationFrame(prior.raf)
 const from=prior?.q??(returning?1:0)
 const depth=returning?scrollY:0
 const rise=depth?Math.min(390,150+125*Math.sqrt(depth/innerHeight)):0
 const duration=650*(returning?from:1-from)
 const active=expanded={q:from,returning,pos,card,path:prior?.path,raf:0}
 detail.classList.add('flight-art')
 const start=performance.now()
 function frame(ms){
   if(active!==expanded)return
   const elapsed=Math.max(0,ms-start)
   if(elapsed<rise){
     scrollTo({top:depth*(1-S(elapsed/rise)),behavior:'instant'})
   }else{
     if(!active.path){
       holdGallery(true)
       scrollTo({top:0,behavior:'instant'})
       if(returning&&!shared.index&&(stage.clientWidth!==W||stage.clientHeight!==H)){
         sizeStage();render(sceneT,pos);sync()
         shared.rect=workRects[card];shared.mobile=W/H<1.1
         if(!shared.rect){finishMotion();return}
       }
       active.path=projectPath(shared)
     }
     const t=duration?cl((elapsed-rise)/duration):1
     // A single, reversible curve for position, scale and viewport edges.
     const q=t*t/(t*t+(1-t)*(1-t))
     active.q=mix(from,returning?0:1,q)
     active.path.draw(active.q,ms)
     if(t===1){finishMotion();return}
   }
   active.raf=requestAnimationFrame(frame)
 }
 frame(start)
}
for(const ev of ['pointerdown','wheel','touchstart','keydown','resize']){
 addEventListener(ev,e=>{
   if(!expanded)return
   if(ev==='keydown'&&e.key==='Escape')return
   if(expanded.returning||ev==='resize'||ev==='wheel'||ev==='touchstart'||ev==='keydown')finishMotion()
 },{capture:true,passive:true})
}
let imageURLs=[]
function decodeImage(uri){
 const binary=atob(uri.split(',')[1])
 return new Blob([Uint8Array.from(binary,c=>c.charCodeAt(0))],{type:'image/webp'})
}
function clearURLs(){for(let url of imageURLs)URL.revokeObjectURL(url);imageURLs=[]}
let unmount=()=>{}
function stopOtherFilms(current){
 for(const m of [motionFilm,flyFilm])if(m&&m!==current){m.pause();m._playing=false}
}
function showCase(id){
 finishMotion()
 unmount()
 shelf.replaceChildren()
 shared=detail.hidden?selectedCard(id):parkIndex(id)
 clearURLs()
 const template=$('#page-'+id)
 if(!template)return
 cancelFlight()
 const film=id==='fly-lab'?flyFilm:id==='lendii'?motionFilm:null
 if(!shared||shared.index)stopOtherFilms(shared?film:null)
 const fragment=template.content.cloneNode(true)
 if(window.offline)for(const im of fragment.querySelectorAll('img')){
    const name=im.getAttribute('src')
    if(window.offline[name]){im.removeAttribute('srcset');im.src=window.offline[name]}
 }
 // The displayed, decoded image is already available in the gallery.
 if(shared){
   const original=fragment.querySelector('.hero-art .cover')
   const decoded=bitmaps[id==='dna-atlas'&&shared.mobile?'dna-tall':id]
   if(original&&decoded){
     decoded.className=original.className;decoded.alt=original.alt
     original.replaceWith(decoded)
   }
 }
 detail.replaceChildren(fragment)
 const ret=detail.querySelector('[data-return]')
 if(history.state?.viaIndex&&id!=='archive'){
   ret.href=routeFor('archive');ret.querySelector('span').textContent='All projects'
 }
 for(const a of detail.querySelectorAll('a')){
   if(a===ret&&history.state?.viaIndex&&id!=='archive'){
    a.onclick=e=>{if(plain(e)){e.preventDefault();leavePage()}}
    continue
   }
   const path=a.getAttribute('href')
   if(path.startsWith('#'))continue
   if(a.hasAttribute('data-return')){
     if(path.startsWith('index.html'))a.href=file?startPage:rootURL.href+'?view='+path.split('=')[1]
     else a.href=routeFor('archive')
     a.onclick=e=>{if(plain(e)){
        e.preventDefault()
        if(id==='archive'&&history.state?.fromCase)navigate('work')
        else leavePage()
     }}
     continue
   }
   if(path.startsWith('assets/')&&window.offline?.[path]){
     a.href=URL.createObjectURL(decodeImage(window.offline[path]));imageURLs.push(a.href)
   }else if(path.startsWith('work/')){
     const key=path.split('/')[1]==='index.html'?'archive':path.split('/')[1]
     a.href=routeFor(key)
     a.onclick=e=>{if(plain(e)){e.preventDefault();openPage(key)}}
   }else if(path.startsWith('index.html?view=')){
     const section=path.split('=')[1]
     if(!file)a.href=rootURL.href+'?view='+section
     if(file)a.href=startPage.split('?')[0]+'?view='+section
     a.onclick=e=>{if(plain(e)){e.preventDefault();navigate(section)}}
   }
 }
 holdGallery(!!shared)
 document.title=template.dataset.title;description.content=template.dataset.description
 detail.hidden=false
 scrollTo(0,0)
 unmount=id==='archive'?mountIndex():window.mountCase(detail,{desk,sceneT,ux,uy,film,shared,paused:isStatic})
 if(shared)travel(false)
 const heading=detail.querySelector('h1')
 heading.tabIndex=-1;heading.focus({preventScroll:true});heading.style.outline='none'
}
function openPage(id){
 if(expanded?.returning)return
 if(detail.hidden)startTransition()
 const viaIndex=!!detail.querySelector('.catalog')
 if(viaIndex)history.replaceState({...history.state,filter:detail.querySelector('[aria-pressed=true]')?.textContent,indexScroll:scrollY,selected:id},'',location.href)
 if(detail.hidden){
   originP=progress;lastCard=id
   history.replaceState({pos:originP,card:id},'',location.href)
 }
 history.pushState({project:id,viaIndex,fromCase:!detail.hidden,from:originP,card:lastCard},'',routeFor(id))
 showCase(id)
}
function startTransition(){cancelFlight();rest=null;clearTimeout(settleTimer);hover=over=focusItem=''}
function restoreDesk(pos,card){
 unmount();unmount=()=>{};clearURLs();shared=null;shelf.replaceChildren();detail.hidden=true;route.hidden=false
 detail.replaceChildren()
 document.title=homeTitle;description.content=homeDescription
 if(stage.clientWidth!==W||stage.clientHeight!==H)size()
 else unit=Math.max(1,(route.offsetHeight-stage.offsetHeight)/END)
 progress=pos;scrollTo({top:span()*pos,behavior:'instant'})
 stamp=performance.now()
 render(sceneT,progress);sync()
 if(card&&nodes[card])nodes[card].focus({preventScroll:true})
 update()
}
function showDesk(pos,card){
 if(shared&&shared.id===card&&!isStatic&&!expanded?.returning){
   travel(true,pos,card)
 }else{
   finishMotion()
   restoreDesk(pos,card)
 }
}
function navigate(section){
 const q=homeAt(section)
 const destination=file?startPage:new URL(section==='desk'?'./':'?view='+section,rootURL).href
 history.pushState({pos:q},'',destination)
 showDesk(q)
 const target=q===0?'outhome':q===WORK?'inwork':q===ABOUT?'inabout':'incontact'
 nodes[target]?.focus({preventScroll:true})
}
function leavePage(){
 if(expanded?.returning)return
 if(history.state?.project)history.back()
 else {history.replaceState(null,'',startPage);showDesk(originP,lastCard)}
}
history.scrollRestoration='manual'
addEventListener('popstate',e=>{
 if(!live)return
 const id=e.state?.project||(file&&location.hash.startsWith('#work/')?(location.hash.slice(6)||'archive'):'')
 if(id==='archive'&&shared?.index&&!expanded?.returning&&!isStatic){
   travel(true)
 }else if(id&&$('#page-'+id)){
    showCase(id)
    if(id==='archive'&&e.state?.selected){
      scrollTo(0,e.state.indexScroll)
      detail.querySelector('a[href="'+routeFor(e.state.selected)+'"]')?.focus({preventScroll:true})
    }
 }
 else showDesk(e.state?.pos??originP,e.state?.card??lastCard)
})
const measurePhone=()=>{phoneRect=phoneCard.getBoundingClientRect()}
function wakePhone(dt){
 if(phoneLift===phoneGoal)return
 phoneLift=isStatic?phoneGoal:bounds(phoneLift+dt*(phoneGoal?2.16:-2.36),0,1)
 const u=ease(.655,.97,phoneLift)
 phoneCard.style.opacity=u
 phoneCard.style.setProperty('--veil',ease(.3,1,phoneLift)*.41)
 if(phoneLift===0){
   phoneCard.close();requestAnimationFrame(()=>nodes.phone.focus({preventScroll:true}))
 }
}
phoneCard.addEventListener('cancel',e=>{e.preventDefault();dismiss(phoneCard)})

const projectStep=dir=>{
 let n=Math.round((progress-WORK)/STEP)
 go(WORK+STEP*bounds(n+dir,0,FEATURED-1))
}
function swipe(el){
 let start,consumed=false
 el.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  const w=workRects[el.id].w,step=w+Math.min(W*.024,40)-(W-w-2*W*(W/H<1.10?.059:.069))/(FEATURED-1)
  start={x:e.clientX,y:e.clientY,origin:workNow,step}
  consumed=false;el.setPointerCapture(e.pointerId)
 }
 el.onpointercancel=()=>{start=null;swiping=false;settleWork();update()}
 el.onpointermove=e=>{
   if(!start||!e.isPrimary)return
   const x=e.clientX-start.x,y=e.clientY-start.y
   if(!consumed&&Math.abs(x)<=Math.max(7,Math.abs(y)*1.12))return
   consumed=true;swiping=true;rest=null
   if(isStatic)return
   const i=bounds(start.origin-x/start.step,0,FEATURED-1)
   scrollTo({top:(WORK+STEP*i)*span(),behavior:'instant'})
 }
 el.onpointerup=e=>{
   if(!start)return
   const x=e.clientX-start.x
   swiping=false
   if(consumed){
     let i=Math.round(start.origin-x/start.step)
     if(Math.abs(x)>32&&i===Math.round(start.origin))i-=Math.sign(x)
     go(WORK+STEP*bounds(i,0,FEATURED-1))
     if(flight)flight.duration=Math.min(flight.duration,340)
   }
   start=null
 }
 el.addEventListener('click',e=>{if(consumed&&e.detail){consumed=false;e.preventDefault();e.stopImmediatePropagation()}},true)
}
const inGallery=()=>progress>WORK-.135&&progress<LAST+.14&&!document.querySelector('dialog[open]')
stage.addEventListener('wheel',e=>{
 if(!inGallery()||e.ctrlKey||Math.abs(e.deltaY)>=Math.abs(e.deltaX)||e.deltaX===0)return
 e.preventDefault()
 const delta=e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?W:1)
 scrollTo({top:bounds(scrollY+delta,WORK*span(),LAST*span()),behavior:'instant'})
},{passive:false})

function action(k){
 over='';hover='';focusItem=''
 if(plant(k)){desk.garden.release(k,isStatic);announce('Released')}
 else if(k==='book'){bookGoal=1;journal.showModal()}
 else if(k==='phone'){contact();clearInterval(ticking);ticking=setInterval(contact,10000);phoneCard.style.opacity=0;phoneCard.showModal();measurePhone();phoneGoal=1;update()}
 else if(k==='cup'){desk.spill(sceneT,objects.cup.X>0?-1:1);if(isStatic)for(let i=0;i<24;i++)desk.fluid.update(.05,objects);announce('Cup nudged. Press R to refill.')}
 else if(k==='wipe'){desk.fluid.wipe(isStatic);announce('Coffee wiped away');nodes.cup.focus({preventScroll:true})}
 else if(k==='scroll'||k==='laptop')go(isStatic?ABOUT:1)
 else if(k.endsWith('about'))go(ABOUT)
 else if(k.endsWith('work')||k==='seeWork')go(WORK)
 else if(k.endsWith('contact'))go(END)
 else if(k==='topLink')go(0)
 else if(k==='back'||k.endsWith('home'))go(0)
 else if(k==='reset'){home();save();speak('Desk reset')}
 else if(k==='pause')stop(!isStatic)
 else if(k==='cup'||k==='laptop')speak('Use the arrow keys to move')
 update()
}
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
   mailHelp.style.left=bounds((r.left+r.right-mailHelp.offsetWidth)*.5,10,W-mailHelp.offsetWidth-10)+'px'
   mailHelp.style.top=(r.bottom>H-mailHelp.offsetHeight-30?r.top-mailHelp.offsetHeight-9:r.bottom+9)+'px'
 },360)
}
for(const ev of ['blur','scroll','resize'])addEventListener(ev,()=>{
 clearTimeout(composeTimer)
 if((mailHelp.showPopover&&mailHelp.matches(':popover-open')))mailHelp.hidePopover()
},{passive:true})
for(let [k,name]of Object.entries(labels)){
 let href=projectIDs.includes(k)||k==='archive'?routeFor(k):({deskMail:'mailto:marin.jursic@gmail.com',mail:'mailto:marin.jursic@gmail.com',contactMail:'mailto:marin.jursic@gmail.com',git:'https://github.com/MarinJursic',linked:'https://www.linkedin.com/in/marin-jursic/',cardLink:$('#vcard').href,resume:'https://marinjursic.com/Resume.pdf'})[k]
 let el=document.createElement(href?'a':'button');el.id=k;el.ariaLabel=name;el.hidden=true
 if(href){el.href=href;if(k==='cardLink')el.download='Marin-Jursic.vcf';else if(!projectIDs.includes(k)&&k!=='archive'&&href.startsWith('https:')){el.target='_blank';el.rel='noopener'}}
 else el.onclick=e=>{if((!objects[k]&&!plant(k))||k==="laptop"||e.detail===0)action(k)}
 if(href?.startsWith('mailto:'))el.addEventListener('click',compose)
 if(projectIDs.includes(k)){el.className='project';el.draggable=false;swipe(el)}
 if(projectIDs.includes(k)||k==='archive')el.onclick=e=>{if(plain(e)){e.preventDefault();openPage(k)}}
 if((objects[k]&&k!=="laptop")||plant(k)){el.className='object';el.setAttribute('aria-describedby','guide');drag(k,el)}
 if(k==='cup')el.addEventListener('pointermove',e=>{
    if(!grab&&e.pointerType==='mouse'&&W>680){
      let on=desk.touches(e.clientX,e.clientY,W,H)
      el.style.cursor=on?'grab':'default';over=on?'cup':'';update()
    }
 })
 el.onpointerenter=e=>{if(e.pointerType==='mouse'){over=objects[k]||plant(k)?k:'';hover=k;update()}}
 el.onpointerleave=()=>{if(over===k)over='';if(hover===k)hover='';update()}
 el.onfocus=()=>{focusItem=el.matches(':focus-visible')&&(objects[k]||plant(k)||projectIDs.includes(k))?k:'';update()};el.onblur=()=>{focusItem='';update()}
 nodes[k]=el;$('#targets').append(el)
}
function dismiss(d){if(d===phoneCard){phoneGoal=0;if(!phoneLift&&d.open)d.close();update()}else if(d.open)d.close()}
for(let d of [journal,phoneCard]){
 d.querySelector('[data-dismiss]').onclick=()=>dismiss(d)
 d.addEventListener('click',e=>{if(e.target===d&&performance.now()-touch>370){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(d)}})
 d.onclose=()=>{if(d===journal){bookGoal=0;setTimeout(()=>{if(!journal.open&&progress<.04&&!nodes.book.hidden)nodes.book.focus({preventScroll:true})},isStatic?35:870)}update()}
}
addEventListener('keydown',e=>{
 if((mailHelp.showPopover&&mailHelp.matches(':popover-open'))||expanded?.returning)return
 if(!detail.hidden){if(e.key==='Escape')leavePage();return}
 if(e.key==='Escape'&&grab){let g=grab;release({pointerId:g.id},true);return}
 if(document.querySelector('dialog[open]'))return
 if(inGallery()&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();projectStep(e.key==='ArrowLeft'?-1:1);return
 }
 if(e.key==='Escape'&&(flight||progress>.001))go(0)
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey){
 if(e.key.toLowerCase()==='p')stop(!isStatic)
 if(e.key.toLowerCase()==='r'&&!grab)action('reset')
 }
})
stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!isStatic&&!grab){ux=e.clientX/W-.5;uy=e.clientY/H-.5}})
addEventListener('scroll',update,{passive:true});addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{
 if(document.hidden)for(const m of [motionFilm,flyFilm])if(m){m.pause();m._playing=false}
 update()
})
media.onchange=()=>stop(media.matches)
stop(media.matches)
size()
const loader=$('#loading')
window.invalidate=update;stageLoad(.58,'Loading')
ready(design).then(async()=>{
 $('#phoneSea').src=bitmaps.cliff.src
 stageLoad(.86,'Rendering')

 live=true
 const requested=url.get('view')||location.hash.slice(1)
 const initial=history.state?.pos??homeAt(requested)
 if(initial>2.42&&initial<LAST+.5){let j=Math.round((initial-WORK)/STEP);await Promise.all([j,j-1,j+1].filter(i=>i<FEATURED).map(requestCover))}
 if(Number.isFinite(initial))scrollTo({top:span()*initial,behavior:'instant'})
 progress=scrollY/span();stamp=performance.now()
 render(0,progress);sync()
 stageLoad(1,'Ready')
 const direct=file&&location.hash.startsWith('#work/')?(location.hash.slice(6)||'archive'):''
 if(direct&&$('#page-'+direct))showCase(direct)
 if(isStatic)loader.hidden=true
 if(url.has('return')&&homeIDs.includes(requested)&&!direct){
   loader.hidden=true
   const dest=new URL(location.href);dest.searchParams.delete('return')
   history.replaceState({pos:progress,card:requested},'',dest)
   if(!isStatic){
     showCase(requested)
     if(expanded){expanded.q=1;expanded.path.draw(1,performance.now());travel(true,progress,requested)}
   }
 }
 update()
}).catch(error=>{$('#route').replaceWith($('#backup').content.cloneNode(true));console.warn(error)})
}