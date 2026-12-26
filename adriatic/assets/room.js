const cv=$('#canvas'),D={w:1672,h:941},url=new URLSearchParams(location.search)
let design=0
if(!Number.isInteger(design)||design<0||design>9)design=0
let W,H,dpr=1,sceneT=0,progress=0,active='',over='',reading=0,hover='',isStatic=false,grab=null,focusItem='',pageHits={},objects={},notice='',bookPose=0,turn=0
const bounds=(x,a,b)=>Math.max(a,Math.min(x,b)),PI=Math.PI
const preset={book:[-.31,.126,.072,.089],cup:[.332,.079,.049,.049],phone:[.224,.134,.034,.067],laptop:[0,.12,.166,.11]}
let desk,screenCanvas=make(1036,628),prev=0
function project(X,Z){
 let dist=.82+.11*sin(.166)-Z*cos(.166)
 return [836+1672*.82*X/dist,534+1672*.82*(.11*cos(.166)+Z*sin(.166))/dist]
}
function ground(x,y){
 let a=(y-534)/(1672*.82),z=(a*(.82+.11*sin(.166))-.11*cos(.166))/(sin(.166)+a*cos(.166))
 return [(x-836)*(.82+.11*sin(.166)-z*cos(.166))/(1672*.82),z]
}
function home(){
 for(let [k,[X,Z,w,h]] of Object.entries(preset)){
 let [x,y]=project(X,Z);objects[k]={k,x,y,X,Z,w,h,tx:X,tz:Z,Y:0,vx:0,vy:0,vz:0,glow:0}
 }
 desk?.clear()
}
home()
function edgeOfDesk(o,z){return .611*(.838-(z+o.h)*.986)-o.w}
function position(o,x,y,snap=false){
 let [X,Z]=ground(bounds(x,0,1672),bounds(y,693,923));Z=bounds(Z,o.h-.026,.285-o.h)
 let edge=edgeOfDesk(o,Z)
 X=bounds(X,-edge,edge)
 o.tx=X;o.tz=Z;[o.x,o.y]=project(X,Z)
 if(snap||isStatic){o.X=X;o.Z=Z;o.Y=0;o.vx=o.vz=o.vy=0}
}
function space(k){
 const list=Object.values(objects).filter(a=>a.k!=='laptop'&&a.k!==k)
 const available=(o,placed)=>{
  let best=Infinity,at=null
  const visit=(x,z)=>{
   if(abs(x)>edgeOfDesk(o,z)+.00001)return
   let cost=(x-o.tx)**2+(z-o.tz)**2
   if(cost>=best)return
   for(let a of placed)if(abs(a.tx-x)<a.w+o.w-.002&&abs(a.tz-z)<a.h+o.h-.002)return
   at={...o,tx:x,tz:z};best=cost
  }
  visit(o.tx,o.tz)
  if(best>0)for(let z=o.h-.026;z<=.284-o.h;z+=.004)for(let x=-.396;x<=.396;x+=.004)visit(x,z)
  return [at,best]
 }
 let best=Infinity,solution
 const o=objects[k]
 // Select a stable resting place. Give the piece in the hand priority over its neighbours.
 for(let seq of [[o,...list],[o,...list.slice().reverse()],[...list,o],[list[0],o,list[1]],[list[1],o,list[0]]]){
  let placed=[objects.laptop],cost=0
  for(let a of seq){
   let [r,v]=available(a,placed);if(!r){cost=Infinity;break}
   cost+=v*(a===o?7:1)
   placed.push(r)
  }
  if(cost<best){best=cost;solution=placed.slice(1)}
  if(cost<1e-12)break
 }
 // If an immediate drop would send a neighbour across the keyboard,
 // search both ends of this side of the table for a nearby landing point.
 if(best>.005){
  let sign=Math.sign(o.tx)||1
  for(let z of [o.h-.026,.285-o.h,.126])for(let x of [o.w+.165,edgeOfDesk(o,z),Math.abs(o.tx)]){
   if(x>edgeOfDesk(o,z)||x<o.w+.164)continue
   let cost=7*((sign*x-o.tx)**2+(z-o.tz)**2)
   if(cost>=best)continue
   let placed=[objects.laptop,{...o,tx:sign*x,tz:z}]
   for(let a of list){
    let [r,v]=available(a,placed);if(!r){cost=Infinity;break}
    cost+=v;placed.push(r)
   }
   if(cost<best){best=cost;solution=placed.slice(1)}
  }
 }
 if(solution)for(let r of solution)position(objects[r.k],...project(r.tx,r.tz))
 else home()
}

function liftAt(o,x,y){
 // Above the rear boundary, invert the perspective projection at fixed depth.
 // Dragging across the desk first gives control of placement along the stone.
 position(o,x,y)
 if(isStatic)return
 let z=o.tz,a=(y-534)/(1672*.82),c=cos(.166),s=sin(.166)
 let height=bounds(.11-(a*(.82-z*c)-z*s)/(c-a*s),0,.365)
 let minHover=.036
 o.lift=height+minHover*Math.exp(-height/.055)
 let edge=edgeOfDesk(o,z)
 o.tx=bounds((x-836)*(.82+(.11-height)*s-z*c)/(1672*.82),-edge,edge)
 ;[o.x,o.y]=project(o.tx,z)
}
function releaseAt(k){
 const o=objects[k]
 if(!isStatic){
  o.vy=Math.min(0,o.vy);o.vx=o.vz=0
  // Pointer up can arrive between two layout frames. Keep that last requested
  // footprint for quick drags, and drop vertically from a steady hold.
  if(Math.hypot(o.X-o.tx,o.Z-o.tz)<.0014)position(o,...project(o.X,o.Z))
 }
 o.lift=0;space(k)
}
function tick(delta){
 for(let o of Object.values(objects)){
 if(o.k==='laptop')continue
 let up=grab?.moved&&grab.k===o.k
 if(isStatic){position(o,o.x,o.y,true);continue}
 for(let d=delta;d>0;d-=1/180){
 let dt=Math.min(d,1/180),spring=up?47:33
 o.vx+=((o.tx-o.X)*spring*spring-1.86*spring*o.vx)*dt
 o.vz+=((o.tz-o.Z)*spring*spring-1.86*spring*o.vz)*dt
 o.X+=o.vx*dt;o.Z+=o.vz*dt
 let height=0
 for(let a of Object.values(objects))if(a!==o&&abs(a.X-o.X)<a.w+o.w-.009&&abs(a.Z-o.Z)<a.h+o.h-.009&&a.Y<.006)height=Math.max(height,a.k==='cup'?.057:.019)
 if(up){
  let target=Math.max((o.lift||.045),height+.031)
  o.vy+=((target-o.Y)*1900-84*o.vy)*dt;o.Y+=o.vy*dt
 }else{
  o.Y+=o.vy*dt-4.905*dt*dt;o.vy-=9.81*dt
 }
 if(o.Y<height){o.Y=height;o.vy=o.vy<-.26?-o.vy*.108:0}
 }
 }
}
function hit(k,x,y,w,h,z=1){
 if(mapHits){pageHits[k]={x:x+mapHits.xx,y:y+mapHits.yy,w,h,z};return}
 const m=ctx.getTransform()
 let X=(m.a*x+m.c*y+m.e)/dpr,Y=(m.b*x+m.d*y+m.f)/dpr
 pageHits[k]={x:X,y:Y,w:w*m.a/dpr,h:h*m.d/dpr,z}
}
function playLabel(k,s,x,y,size,c,align='left',weight=590,f='Satoshi',touch=true){
 word(s,x,y,size,c,f,weight,-.035,align)
 let l=ctx.measureText(s).width,start=align==='left'?x:align==='right'?x-l:x-l/2
 if(touch&&k){hit(k,start-size*.36,y-size*1.14,l+size*.72,size*1.68,15);if(hover===k)line(start,y+size*.22,start+l,y+size*.22,c,size*.065)}
}
// Labels and artwork use the same local origin, including between cards.
function caption(i,x,y,w,size,room,visibility){
 const {name,kind,short}=projects[i],compact=w<625
 const scale=bounds(w/1060,.79,1.35)
 const title=Math.min(size*.92, w*.086,room*.33)
 const meta=compact?Math.min(13,room*.17):bounds(15.7*scale,13,20)
 const body=compact?bounds(title*.64,13,18):bounds(18.5*scale,14,24)
 const label='#354953',pale='#304851',alpha=ctx.globalAlpha
 let height=0
 function write(text,at,base,px,weight,tracking,c,limit,lines=1){
   ctx.font=weight+' '+px+'px Satoshi, Arial';ctx.letterSpacing=px*tracking+'px'
   let row=[text],width=s=>ctx.measureText(s).width
   if(lines>1&&width(text)>limit){
     let words=text.split(' '),best=Infinity
     for(let cut=1;cut<words.length;cut++){
       const pair=[words.slice(0,cut).join(' '),words.slice(cut).join(' ')]
       const span=Math.max(...pair.map(width))
       if(span<best){row=pair;best=span}
     }
   }
   px*=Math.min(1,limit/Math.max(...row.map(width)))
   row.forEach((s,j)=>word(s,x+at,y+base+px*1.21*j,px,c,'Satoshi',weight,tracking))
   height=Math.max(height,base+(row.length-1)*px*1.21+px*.30)
 }
 const field=(s,l,base,max)=>write(s,l,base,meta,550,-.009,label,max)
 const titleAt=(base,limit)=>{
   ctx.globalAlpha=alpha
   write(name,-.025*title,base,title,557,-.032,INK,limit)
   ctx.globalAlpha=alpha*visibility
 }
 ctx.globalAlpha=alpha*visibility
 if(compact&&room>=105){
   const b=Math.min(25,room*.162),c2=w*.57
   field('Project',0,b,c2-6);field('Field',c2,b,w-c2)
   titleAt(b+title*1.21,c2-10)
   write(kind,c2,b+title*1.13,body*1.15,555,-.024,INK,w-c2)
   const f=b+title*1.21+Math.min(room*.18,34)
   field('Focus',0,f,w)
   write(short,0,f+body*1.43,body,490,-.017,pale,w,2)
 }else{
   const b=Math.min(room*.28,Math.max(meta*1.36,title*.95)),c2=w*.334,c3=w*.586
   const gap=compact?8:18*scale,base=b+title*1.10
   field('Project',0,b,c2-gap);field('Field',c2,b,c3-c2-gap);field('Focus',c3,b,w-c3)
   titleAt(base,c2-gap)
   write(kind,c2,base-2,body*1.17,540,-.028,INK,c3-c2-gap)
   write(short,c3,base-2,body,490,-.017,pale,w-c3,room-base>body*1.52?2:1)
 }
 return height
}
function wash(x,y,w,h,tint){
 inside(()=>{
   ctx.translate(x,y);ctx.scale(w,h)
   const g=ctx.createRadialGradient(0,0,.01,0,0,1)
   g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
   box(-1,-1,2,2,g)
 })
}
function workBackdrop(p){
 const q=bounds((p-WORK)/STEP,0,FEATURED-1),index=Math.floor(q),blend=S(q-index)
 const a=projects[index].wash,z=projects[Math.min(index+1,FEATURED-1)].wash
 const tint='#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(z.slice(i,i+2),16),blend)).toString(16).padStart(2,'0')).join('')
 box(0,0,W,H,'#eff2ee')
 wash(W*(.75+.17*cos(q*1.5)),H*.46,W*.92,H*1.1,tint+'92')
 wash(W*.1,H*.98,W*.62,H*.66,tint+'54')
 for(let i=index;i<=index+1&&i<FEATURED;i++)inside(()=>{
    ctx.globalAlpha=.084*(i===index?1-blend:blend)
    if(ctx.globalAlpha<.002)return
    const name=projects[i].name,mobile=W/H<1.10
    const size=Math.min(H*.34,W*(mobile?1.14:.87)/(name.length*.51))
    word(name,W*((mobile?.56:.69)+(i-q)*.256),H*(mobile?.235:.287),size,INK,'Satoshi',660,-.065,'center')
 })
}

function setName(s,x,y,limit,cap,c,align='center'){
 const f='Satoshi',k=582,d=-.049
 inside(()=>{
   ctx.font=k+' 200px '+f+', Arial';ctx.letterSpacing=d*200+'px'
   const mt=ctx.measureText(s),ht=ctx.measureText('H').actualBoundingBoxAscent||142
   const size=200*Math.min(limit/(mt.actualBoundingBoxLeft+mt.actualBoundingBoxRight),cap/ht)
   word(s,x,y,size,c,f,k,d,align)
 })
}

const SHEET='#f6f5ee',INK='#111719',BLUE='#1353bf'
const ABOUT=1.98,WORK=3.12,STEP=.8,LAST=WORK+STEP*(FEATURED-1),END=LAST+1.30
let phoneGoal=0,phoneLift=0,phoneRect,motionClock=0
function bounce(){
 if(isStatic)return 0
 const t=(motionClock+.12)%2.65
 return t<.69?Math.pow(sin(pi*t/.69),2)*.34:t<1.13?Math.pow(sin(pi*(t-.69)/.44),2)*.12:0
}
const paper=p=>.32*cl(p)+.68*ease(0,1,p)
const sheet=p=>.34*cl(p/.845)+.66*ease(0,.845,p)
const sizeNav=(w,h)=>Math.min(bounds(w*.0106,13,17),Math.min(w*.039,h*.047))
let routeP=0,workNow=0
function nav(w,h,sz,c,id,m,pad){
 const ff='Satoshi',brandWt=646,navWt=534,brandSp=-.025,navSp=-.009
 const bright=c.startsWith('#fff'),outer=id==='out',centre=h*.5,compact=W<444
 const s=Math.min(outer?bounds(w*.01045,13,17):Math.min(sz,bounds(w*.0106,13,17)),w*.0374)
 const wordsize=s*(compact?1.12:1.26)
 const actionH=Math.min(h*.78,Math.max(s*2.52,outer?36:0)),cw=s*(compact?6.59:7.35)
 let end=w-pad,key=id+'contact'
 const tap=(k,x,l)=>{if(m){let h=Math.max(outer||w>=W*.94?43:0,actionH);hit(id+k,x-s*.43,centre-h*.5,l+s*.86,h,15)}}
 word('Marin Juršić',pad,centre+wordsize*.344,wordsize,c,ff,brandWt,brandSp)
 tap('home',pad,ctx.measureText('Marin Juršić').width)
 inside(()=>{
  ctx.shadowColor='transparent'
  const hoverOn=hover===key,contrast=bright?INK:SHEET
  box(end-cw,centre-actionH/2,cw,actionH,hoverOn?(bright?'#dfebee':'#164a8d'):c,actionH*.54)
  word('Contact',end-cw+(compact?.91:1.2)*s,centre+s*.345,s,contrast,ff,navWt+57,navSp)
  let dx=end-s*(compact?1.24:1.54),dy=centre+(hoverOn?.115*s:0),l=.283*s
  arrow(dx,dy,l*1.36,contrast,Math.PI/2)
 })
 tap('contact',end-cw,cw)
 const gap=s*(compact?1.22:2.16)
 end-=cw+gap
 for(let [k,label] of [['about','About'],['work','Work']]){
   const active=(!bright)&&!outer&&(k==='about'?routeP<2.58:routeP>=2.58)
   word(label,end,centre+s*.345,s,c,ff,navWt+(bright?42:0),navSp,'right')
   const len=ctx.measureText(label).width
   if(hover===id+k||active)ellipse(end-len*.5,centre+s*.928,.112*s,.112*s,c)
   tap(k,end-len,len);end-=len+gap
 }
}
function arrow(x,y,r,c,a=0){
 inside(()=>{
 ctx.translate(x,y);ctx.rotate(a);ctx.lineWidth=r*.235;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=c
 ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(r,0);ctx.moveTo(.13*r,-.89*r);ctx.lineTo(r,0);ctx.lineTo(.13*r,.89*r);ctx.stroke()
 })
}
function textLink(k,label,x,y,s,c,a=0,align='left',use=true){
 inside(()=>{
  ctx.font='600 '+s+'px Satoshi, Arial';ctx.letterSpacing=-s*.016+'px'
  let n=ctx.measureText(label).width,l=n+1.6*s,b=x-(align==='right'?l:align==='center'?.5*l:0)
  word(label,b,y+s*.335,s,c,'Satoshi',600,-.016)
  if(use)hit(k,b-s*.32,y-22,l+.64*s,44,17)
  let t=s*((hover===k?.19:0)+(['scroll','seeWork'].includes(k)?bounce():0))
  arrow(b+n+.99*s+t*cos(a),y+t*sin(a),s*.43,c,a)
 })
}
function layer(draw,w,h,x,y,ratio=1){
 const raw=desk.renderer.domElement
 const sc=Math.min(dpr*ratio,raw.width/w,raw.height/h)
 const pw=Math.max(1,Math.floor(w*sc)),ph=Math.max(1,Math.floor(h*sc))
 const canvas=draw(pw,ph)
 const smoothing=ctx.imageSmoothingQuality
 if(!master&&w>=W*.94)ctx.imageSmoothingQuality='low'
 ctx.drawImage(canvas,0,canvas.height-ph,pw,ph,x,y,w,h)
 ctx.imageSmoothingQuality=smoothing
}
let fontLayouts=new Map()
function lettering(lines,size){
 const id=size+'|'+lines.join('/')
 if(fontLayouts.has(id))return fontLayouts.get(id)
 if(fontLayouts.size>40)fontLayouts.clear()
 let pen=0,rows=[]
 ctx.font='645 '+size+'px Satoshi, Arial';ctx.letterSpacing=(-size*.041)+'px';ctx.fontKerning='normal'
 for(let [i,line] of lines.entries()){
  let row=[],prefix='',extra=0
  for(let char of line){
   if(char==='~'){
    row.push({char,x:ctx.measureText(prefix).width,idx:pen});extra=size*1.73;continue
   }
   prefix+=char
   if(char===' '){pen+=.25;continue}
   const x=ctx.measureText(prefix).width-ctx.measureText(char).width+extra
   row.push({char,x,idx:i===0?-1:pen++})
  }
  rows.push(row)
 }
 const layout={rows,pen}
 fontLayouts.set(id,layout);return layout
}
function about(w,h,f,p,phone,t){
 const lines=phone?['Hi, I’m Marin.','I’m a software','engineer from','Croatia. ~','I study artificial','intelligence.']:['Hi, I’m Marin.','I’m a software engineer','from Croatia. ~ I study','artificial intelligence.']
 const size=Math.min(w*(phone?.112:.068),h/(phone?9.32:7.15)),lh=size*1.085
 const x=w*(phone?.059:.069),start=h*.478-(lines.length-1)*lh/2+.315*size
 // Measure each line once at a fixed em size throughout the camera move.
 const {rows,pen}=lettering(lines,500)
 const read=cl((p-.838)/(ABOUT-.92)),cursor=read*(pen+8)-4
 inside(()=>{
  ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.letterSpacing=(-size*.041)+'px'
  for(let [j,row] of rows.entries()){
   const rise=1-ease(.27+.029*j,.737+.02*j,p),y=start+lh*j+rise*.102*h
   if(y-size>h*1.1)continue
   ctx.globalAlpha=ease(.277+.035*j,.539+.035*j,p)
   let weight=-1
   for(let {char,x:em,idx} of row){
    const offset=em*size/500
    if(char==='~'){
      if(p>.44){
        let wide=size*1.69,high=size*.704,tx=x+offset,ty=y-high*.985
        inside(()=>{
          crop(tx,ty,wide,high,size*.042)
          const moving=isStatic?1.8:t
          layer((a,b)=>desk.sea(moving,a,b,419+sin(moving*.35)*9,436,471),wide,high,tx,ty,1.35)
        })
      }
      continue
    }
    const u=idx<0?1:ease(-3.9,3.9,cursor-idx)
    const ink=Math.round(mix(130,17,u)),wt=Math.round(488+157*u)
    if(weight!==wt){
     ctx.fillStyle='rgb('+ink+','+(ink+5)+','+(ink+6)+')';ctx.font=wt+' '+size+'px Satoshi,Arial';weight=wt
    }
    ctx.fillText(char,x+offset,y)
   }
  }
  ctx.globalAlpha=ease(.69,.85,p)
  const rx=w*(phone?.967:.958),ry=h*.246,len=h*.47
  line(rx,ry,rx,ry+len,'#c9cbc8',2.45)
  line(rx,ry,rx,ry+len*read,INK,2.6)
  ellipse(rx,ry+len*read,3.2,3.2,INK)
  let navS=sizeNav(w,h),baseline=h-(phone?Math.max(h*.072,37):h*.081)
  const click=p>=.985&&p<2.18
  textLink('resume','Résumé',x,baseline,navS*1.07,INK,-Math.PI/4,'left',click)
  textLink('seeWork','Selected work',w-x,baseline,navS*1.07,INK,Math.PI*.5,'right',click)
 })
}

const lendiiIndex=projects.findIndex(p=>p.id==='lendii')
let motionFilm,flyFilm,workLift=projects.map(()=>0)
// The same source rectangle drives both the canvas gallery and the case hero.
// x and y are offsets from the centre of the frame, scale is uniform.
function cardPlacement(i,w,h,slide,mobile,sw,sh){
 const id=projects[i].id,z=workLift[i]*.045
 const contain=Math.min(w/sw,h/sh)
 if(id==='cortex')return {x:slide*w*.21,y:0,scale:Math.min(h,w*326/428)*(1+z)}
 if(id==='fly-lab'||id==='dna-atlas')return {x:0,y:0,scale:contain}
 if(id==='lendii'||id==='seafloor-reconstruction'){
   const scale=Math.max(w/sw,h/sh)*(1+z+abs(slide)*(id==='lendii'?.07:.032))
   return {x:(w-sw*scale)*bounds(slide*.22,-.45,.45),y:0,scale}
 }
 return {x:w*.026*bounds(slide,-1,1),y:0,scale:Math.min((mobile?.93:.88)*w/sw,.845*h/sh)*(1+z*.66)}
}
function logoPlacement(w,slide,mobile){
 const width=w*(mobile?.64:.421)
 return {x:slide*w*.1,width}
}
function drawCover(i,im,w,h,slide){
 const sw=im.videoWidth||im.naturalWidth,sh=im.videoHeight||im.naturalHeight
 const {x,scale}=cardPlacement(i,w,h,slide,false,sw,sh)
 ctx.drawImage(im,(w-sw*scale)/2+x,(h-sh*scale)/2,sw*scale,sh*scale)
}
function art(i,x,y,w,h,slide,t,mobile){
 inside(()=>{
  crop(x,y,w,h);ctx.translate(x,y)
  if(!master)ctx.imageSmoothingQuality='low'
  const z=workLift[i]*.045,{id,tone}=projects[i]
  if(id==='cortex'){
   const g=ctx.createRadialGradient(w*(.48+.12*slide),h*.36,0,w*.5,h*.5,w*.75)
   g.addColorStop(0,'#eef5fa');g.addColorStop(.59,'#ccdae7');g.addColorStop(1,'#93a8c0')
   box(0,0,w,h,g)
   const dx=cardPlacement(i,w,h,slide,mobile,1,1).x
   inside(()=>{
    ctx.translate(w*.5+dx,h*.908);ctx.scale(1,.092)
    const s=ctx.createRadialGradient(0,0,0,0,0,w*.26)
    s.addColorStop(0,'#05204135');s.addColorStop(1,'#09203900');box(-w/2,-w/2,w,w,s)
   })
   const aw=w*(1+z),ah=h*(1+z)
   layer((a,b)=>desk.brain(t,a,b,slide,ux,uy),aw,ah,dx+(w-aw)/2,(h-ah)/2)
  }else if(id==='lendii'){
   const video=motionFilm?.readyState>=2&&!isStatic?motionFilm:bitmaps.window
   if(video)drawCover(i,video,w,h,slide);else box(0,0,w,h,'#7f4e3a')
   box(0,0,w,h,'#32121149')
   const {width:ww,x:offset}=logoPlacement(w,slide,mobile)
   if(bitmaps.lendLogo)ctx.drawImage(bitmaps.lendLogo,(w-ww)*.5+offset,h*.5-ww*93/976,ww,ww*93/488)
  }else{
   const photo=id==='dna-atlas'&&mobile?bitmaps['dna-tall']||bitmaps[id]:bitmaps[id]
   box(0,0,w,h,tone)
   if(photo){
    if(id==='dna-atlas'){
      const f=Math.min(w/photo.naturalWidth,h/photo.naturalHeight)
      const width=f*photo.naturalWidth,height=f*photo.naturalHeight
      box(0,0,w,h,id==='rocketwizard'?'#f7f4fd':'#fff')
      ctx.drawImage(photo,(w-width)/2,(h-height)/2,width,height)
    }else if(id==='fly-lab'){
      const film=flyFilm?.readyState>=2&&!isStatic?flyFilm:bitmaps.flyStill||photo
      const aw=film.videoWidth||film.naturalWidth,ah=film.videoHeight||film.naturalHeight
      const f=Math.min(w/aw,h/ah)
      box(0,0,w,h,'#efeeeb')
      ctx.drawImage(film,(w-aw*f)*.5,(h-ah*f)*.5,aw*f,ah*f)
    }else if(['penprom','honeycomb','siteboost','ebankc','rocketwizard'].includes(id)){
      const aw=photo.naturalWidth,ah=photo.naturalHeight
      const {scale:factor,x:offset}=cardPlacement(i,w,h,slide,mobile,aw,ah)
      const px=aw*factor,py=ah*factor,dx=(w-px)*.5+offset,dy=(h-py)*.5
      box(0,0,w,h,grad(0,0,w,h,'#ffffff69','#ffffff0a','#2231411f'))
      box(dx,dy+py,px,py*.067,grad(0,dy+py,0,dy+py*1.067,'#1724362a','#17243600'))
      crop(dx,dy,px,py,3);ctx.drawImage(photo,dx,dy,px,py)
    }else drawCover(i,photo,w,h,slide)
   }
  }
 })
}
const MIST='#e5edf0'
let workRects={},near=-1,fastSkip=false
function works(t,p,canClick){
 const ff='Satoshi',navWt=534,headingWt=558,headingSp=-.038
 const mob=W/H<1.10,count=FEATURED,u=bounds((p-WORK)/STEP,0,count-1)
 // Keep finger travel proportional across every card.
 const slide=u
 workNow=slide
 const active=Math.round(slide)
 if((near!==active||works.mob!==mob)&&!fastSkip){
   near=active;works.mob=mob
   for(let j of [0,1,-1,2,-2])if(active+j>=0&&active+j<FEATURED){requestCover(active+j)}
 }
 const pad=W*(mob?.059:.069),gap=Math.min(W*.024,40)
 const cw=W*(mob?.838:.706)
 const top=H*(mob?.218:.25)
 const rule=Math.min(H*.937,top+cw*(mob?1.13:.5625)+(mob?186:158))
 const maxH=rule-top-(cw<625&&H>495?137:Math.min(110,H*.145))
 const ch=Math.min(cw*(mob?1.13:.5625),H*(mob?.52:.55),maxH)
 const hs=Math.min(W*(mob?.070:.039),H*.071)
 const leftY=top-H*(mob?.069:.072),right=W-pad
 const sz=sizeNav(W,H)
 word('Selected work',pad,leftY+.324*hs,hs,INK,ff,headingWt,headingSp)
 const rowY=leftY,allX=right,align='right'
 word('All projects',allX,rowY+.34*sz,sz,INK,ff,navWt+14,-.012,align)
 const tw=ctx.measureText('All projects').width,bx=allX-tw
 const gx=bx-1.26*sz,gy=rowY-.38*sz
 for(let a=0;a<4;a++)box(gx+(a%2)*sz*.485,gy+Math.floor(a/2)*sz*.485,.35*sz,.35*sz,INK,.04*sz)
 if(hover==='archive')line(bx,rowY+.58*sz,bx+tw,rowY+.58*sz,INK,1)
 if(canClick)hit('archive',gx-5,rowY-22,tw+1.26*sz+10,44,18)
 const origin=mix(pad,W-cw-pad,slide/(count-1))
 let size=Math.min(mob?W*.068:W*.027,H*.048)
 workRects={}
 for(let i=0;i<FEATURED;i++){
   const pr=projects[i],x=origin+(cw+gap)*(i-slide),k=pr.id
   if(x>W||x+cw<0)continue
   art(i,x,top,cw,ch,slide-i,t,mob)
   let extent
   inside(()=>{
     const visible=Math.min(x+cw,W-x)/cw
     ctx.globalAlpha=.4+.6*ease(.18,.63,visible)
     extent=caption(i,x,top+ch,cw,size,rule-top-ch-7,ease(.38,.80,visible))
   })
   if(canClick){
    let a=Math.max(0,x),b=Math.min(x+cw,W)
    workRects[k]={x,y:ctx.getTransform().f/dpr+top,w:cw,h:ch}
    if(b-a>28)hit(k,a,top,b-a,ch+extent+8,13)
   }
 }
 // The same stroke and moving dot as the reading indicator in About.
 const dot=mix(pad,right,slide/(count-1))
 line(pad,rule,right,rule,'#1b313c30',2.45)
 if(dot>pad)line(pad,rule,dot,rule,INK,2.6)
 ellipse(dot,rule,3.2,3.2,INK)
}
const paths={}
function contactLink(k,label,x,y,s,c,align='left',use=true){
 inside(()=>{
   ctx.font='600 '+s+'px Satoshi, Arial';ctx.letterSpacing=-s*.016+'px'
   const len=ctx.measureText(label).width,m=k==='contactMail'?0:1.55*s,w=len+m+(m?0:1.55*s),b=x-(align==='right'?w:0)
   word(label,b+m,y+s*.335,s,c,'Satoshi',600,-.016)
   if(use)hit(k,b-s*.32,y-Math.max(22,.6*s),w+.64*s,Math.max(44,1.2*s),17)
   if(hover===k)line(b+m,y+.55*s,b+w,y+.55*s,c,Math.max(1,s*.041))
   if(!m){arrow(b+len+s*(hover===k?1.04:.895),y,s*.413,c);return}
   ctx.translate(b,y-s*.53);ctx.scale(s*.045,s*.045)
   if(k==='cardLink'){
    ctx.beginPath();ctx.moveTo(12,2);ctx.lineTo(12,15);ctx.moveTo(6,10);ctx.lineTo(12,16);ctx.lineTo(18,10)
    ctx.moveTo(3,15);ctx.lineTo(3,21);ctx.lineTo(21,21);ctx.lineTo(21,15);ctx.lineWidth=2;ctx.strokeStyle=c;ctx.lineCap=ctx.lineJoin='round';ctx.stroke()
   }else{
    if(!paths[k])paths[k]=new Path2D(document.querySelector('.apps a[aria-label="'+label+'"] path').getAttribute('d'))
    ctx.fillStyle=c;ctx.fill(paths[k])
   }
 })
}
const hrClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zagreb',hour:'2-digit',minute:'2-digit',hour12:false})
function farewell(t,p,shift){
 const mobile=W/H<1.1,x=W*(mobile?.057:.069),s=sizeNav(W,H),ink='#fffef7'
 const ready=p>END-.12
 inside(()=>{
   crop(0,0,W,H)
   const sw=Math.min(1640,W/H*663)/(1+.15*shift)
   const cx=mobile?Math.max(sw/2+15,405):842
   layer((a,b)=>desk.sea(t,a,b,cx,338,sw),W,H,0,0,master?1:Math.min(1,1.3/dpr))
   box(0,0,W,H,grad(0,0,0,H,'#031d38aa','#06284991','#001d3e8b','#001634bb'))
   const z=H*shift*.175
   const title=Math.min(W*(mobile?.186:.144),H*.263)
   word('Say hello.',x-title*.034,H*.485+z,title,ink,'Satoshi',616,-.056)
   let fs=Math.min(W*(mobile?.061:.038),H*.067)
   contactLink('contactMail','marin.jursic@gmail.com',x,H*.485+fs*1.42+z,fs,ink,'left',ready)
   const yy=H-Math.max(49,H*.081)
   const fs2=mobile?Math.min(s*1.04,W*.037):s*1.04
   let yy0=yy-(mobile?74:0)
   line(x,yy0-Math.max(32,H*.051),W-x,yy0-Math.max(32,H*.051),'#ffffff85',1)
   contactLink('linked','LinkedIn',x,yy0,fs2,ink,'left',ready)
   contactLink('git','GitHub',x+fs2*7.5,yy0,fs2,ink,'left',ready)
   contactLink('cardLink','Save contact',mobile?W-x:x+fs2*14.4,yy0,fs2,ink,mobile?'right':'left',ready)
   if(mobile||W>1000)word('Zagreb, Croatia   '+hrClock.format(new Date()),mobile?x:W*.682,yy+fs2*.35,fs2,ink,'Satoshi',535,-.013,mobile?'left':'center')
   textLink('topLink','Back to top',W-x,yy,fs2,ink,-pi/2,'right',ready)
 })
}
function ensureFly(){
 if(flyFilm)return
 flyFilm=document.createElement('video');flyFilm.muted=flyFilm.loop=flyFilm.playsInline=true
 flyFilm.hidden=true;document.body.append(flyFilm)
 flyFilm.src=$('#page-fly-lab').content.querySelector('video').dataset.film
}
// Choose line breaks and navigation spacing from the viewport, once per
// layout. The projected laptop changes size and aspect during the zoom.
function panelLayout(w,h){
 const tall=W/H<1.17
 const pad=w*(tall?.055:.039)
 const ny=tall?Math.min(h*.112,Math.max(h*.083,60)):Math.max(h*.088,Math.min(h*.117,86))
 // Fit the miniature header and meet the full-page size continuously.
 const full=sizeNav(W,H)
 const sz=Math.min(full,w*Math.max(.018,full/W),h*Math.max(.033,full/H))
 return {tall,pad,ny,sz}
}
function pages(t,p){
 const move=ease(2.07,WORK,p),last=ease(LAST+.11,END,p)
 const {tall,pad,ny,sz}=panelLayout(W,H)
 const playing=!fastSkip&&abs((p-WORK)/STEP-lendiiIndex)<1.35&&!isStatic&&!url.has('still')&&!document.querySelector('dialog[open]')
 if(motionFilm&&playing!==motionFilm._playing){
   motionFilm._playing=playing
   if(playing)motionFilm.play().catch(()=>{});else motionFilm.pause()
 }
 if(flyFilm?._playing){flyFilm.pause();flyFilm._playing=false}
 if(move<1)inside(()=>{
   box(0,0,W,H,SHEET)
   crop(0,0,W,H*(1-move))
   ctx.translate(0,-H*move*.69)
   about(W,H,0,p,tall,t)
 })
 if(move>0&&last<1)inside(()=>{
   ctx.translate(0,H*(1-move)-last*H*.37)
   workBackdrop(p)
   works(t,p,move>.965&&last<.08)
 })
 if(last>0)inside(()=>{ctx.translate(0,H*(1-last));farewell(t,p,1-last)})
 const horizon=H*(1-last)
 if(horizon>0)inside(()=>{
   crop(0,0,W,horizon)
   if(move<1)box(0,0,W,Math.min(ny,H*(1-move)),SHEET)
   const cover=H*(1-move)
   if(cover>0)inside(()=>{crop(0,0,W,cover);nav(W,ny,sz,INK,'in',true,pad)})
   if(cover<ny)inside(()=>{crop(0,cover,W,ny-cover);nav(W,ny,sz,INK,'in',true,pad)})
 })
 if(horizon<ny)inside(()=>{
   crop(0,horizon,W,ny)
   nav(W,ny,sz,'#fffdf6','in',true,pad)
 })
}
const laptopTitle=createLaptopTitle()
const loader=$('#loading')
function display(w,h,t,p,on=true){
 const aboutIn=sheet(p)
 const {tall,pad,ny,sz}=panelLayout(w,h)
 const c='#fffdf6',yStart=h*(1-aboutIn)
 // Align the baseline with the waterline at rest and keep it fixed to the panel during zoom.
 if(aboutIn<1)inside(()=>{
   laptopTitle.draw(ctx,w,h)
   if(aboutIn<.12){
     ctx.globalAlpha=1-ease(.016,.052,aboutIn)
     const y=h-.49*ny,fs=Math.min(sz*.915,w*.024,16)
     word('Software Engineer',pad,y,fs,c,'Satoshi',565,-.03)
     playLabel('mail','marin.jursic@gmail.com',w-pad,y,fs,c,'right',563,'Satoshi',on&&aboutIn<.042)
   }
 })
 if(aboutIn>0)inside(()=>{
   ctx.translate(0,yStart);box(-2,0,w+4,h+1,'#f6f5ee');crop(0,0,w,h)
   about(w,h,0,p,tall,t)
 })
 // The header changes colour only at the moving paper boundary.
 if(yStart>0)inside(()=>{crop(0,0,w,yStart);nav(w,ny,sz,c,'in',on,pad)})
 if(yStart<ny)inside(()=>{crop(0,yStart,w,h);nav(w,ny,sz,'#141414','in',on,pad)})
}
function scrollCue(y,enable,onPaper=false){
  const height=bounds(Math.round(H*.07),32,60),width=Math.max(24,Math.round(height*.68))
  const x=W/2,unit=height/60
  const mid=Math.min(y,H-bounds(H*.047,20,44))
  const weight=hover==='scroll'?2:1.5
  // Match the phone wheel cycle, with a stationary mark for reduced motion.
  const t=isStatic?0:(motionClock%2.4)/2.4
  inside(()=>{
    ctx.translate(x,mid)
    // On the ivory portrait page give just the strokes a fine contrasting edge.
    const stroke=w=>{
      if(onPaper){
        ctx.strokeStyle='#10181ba0'
        ctx.lineWidth=w+1.6
        ctx.stroke()
      }
      ctx.lineWidth=w
      ctx.strokeStyle='#fff'
      ctx.stroke()
    }
    if(!onPaper)shadow('#10181b99',3,0,1)
    ctx.beginPath()
    ctx.roundRect((weight-width)/2,(weight-height)/2,width-weight,height-weight,(width-weight)/2)
    stroke(weight)
    const opacity=ctx.globalAlpha
    ctx.lineCap='round'
    const wheel=(offset,alpha)=>{
      if(!alpha)return
      ctx.globalAlpha=opacity*alpha
      ctx.beginPath()
      ctx.moveTo(0,(offset-14)*unit)
      ctx.lineTo(0,(offset-4)*unit)
      stroke(Math.max(2.5,3.8*unit))
    }
    wheel(16*ease(.08,.69,t),1-ease(.52,.81,t))
    wheel(0,ease(.58,.88,t))
  })
  if(enable)hit('scroll',x-42,Math.min(mid-30,H-60),84,60,17)
}
function recede(a){
 const near=1/(1-.48*a)
 ctx.translate(W*.5,H*.711);ctx.scale(near,near);ctx.translate(-W*.5,-H*.711)
}
// Portrait uses a book-like title page around the complete panorama.
// Keep the scene at its natural aspect ratio so every prop stays reachable.
function titlePage(p,margin,sz,y,fade,a){
 const ink='#10181b'
 const spare=H-W*941/1672,top=.614*spare,low=H-.386*spare
 const edge=Math.max(margin,W*.055)
 const h=Math.min(y,top*.75),room=top-h
 inside(()=>{
  ctx.globalAlpha=1-ease(.04,.146,p)
  ctx.translate(W*.5,H*.28-a*H*.38)
  const near=1/(1-.48*a)
  ctx.scale(near,near);ctx.translate(-W*.5,-H*.28)
  nav(W,h,sz,ink,'out',p<.145,edge)
 })
 if(room>38)inside(()=>{
  ctx.globalAlpha=1-ease(.04,.275,p)
  ctx.translate(0,-a*H*.32)
  const two=room>.5*W
  const head=two?Math.min(W*.288,room*.38):Math.min(W*.148,room*.79)
  const lead=head*.885,x=edge-.037*head
  const base=h+room*.51+head*.326
  if(two){
    setName('Marin',edge,base-lead*.5,W-2*edge,head*.735,ink,'left')
    setName('Juršić',edge,base+lead*.5,W-2*edge,head*.735,ink,'left')

  }else setName('Marin Juršić',edge,base,W-2*edge,head*.735,ink,'left')

 })
 inside(()=>{
  ctx.globalAlpha=1-ease(.015,.245,p)
  recede(a)
  const roomy=H-low>135,mid=low+(H-low)*.52
  const fs=Math.min(sz*1.04,W*.034,(H-low)*.24)
  const ty=low+Math.min(40,(H-low)*.34)
  if(H-low>76){
   word('Software Engineer',edge,ty,fs,ink,'Satoshi',565,-.021)
   playLabel('deskMail','marin.jursic@gmail.com',W-edge,ty,fs,ink,'right',565,'Satoshi',p<.12)
  }
  scrollCue(H-low>76?H-Math.min(52,Math.max(25,(H-low)*.285)):mid,p<.12,true)
 })
}
function outside(p,t){
 if(reading>.012||p>.71)return
 const margin=Math.min(W*.043,74),sz=bounds(.0107*W,14,17),y=bounds(.112*H,77,112),foot=H-Math.min(.043*H,41)
 const a=cl(p/.48),fade=1-ease(.35,.54,p)
 if(W/H<1.13)return titlePage(p,margin,sz,y,fade,a)
 inside(()=>{
  ctx.globalAlpha=fade;box(0,0,W,y*1.72,grad(0,0,0,y*1.72,'#051424e5','#07172900'))
  ctx.translate(W*.5,H*.289)
  const near=1/(1-.48*a)
  ctx.scale(near,near)
  ctx.translate(-W*.5,-H*.289)
  shadow('#06223ebd',4,0,1.3);nav(W,y,sz,'#fffdf5','out',p<.145,margin)
 })
 inside(()=>{
  ctx.globalAlpha=1-ease(.045,.375,p)
  const base=H/W>1.16?Math.min(foot,H*.5+W*.282+65):foot
  box(0,base-y*.88,W,2*y,grad(0,base-y*.88,0,base+24,'#15100600','#130d0aeb'))
  recede(a)
  shadow('#06131aaf',6,1,1.4)
  const fs=Math.min(sz,W*.021),c='#fffdf5'
  word('Software Engineer',margin,base,fs,c,'Satoshi',625,-.016)
  playLabel('deskMail','marin.jursic@gmail.com',W-margin,base,fs,c,'right',625,'Satoshi',p<.12)
  scrollCue(Math.min(base-.07*fs,H-1.6*fs),p<.12)
 })
}
let cam={},mapHits=null,panelKey='',panelHits={}
function render(t,p){
 routeP=p;motionClock=t
 laptopTitle.play(p===0&&loader.hidden&&!reading&&!phoneLift,isStatic||url.has('still'))
 if(p<1&&flyFilm?._playing){flyFilm.pause();flyFilm._playing=false}
 if(p<1&&motionFilm?._playing){motionFilm.pause();motionFilm._playing=false}
 pageHits={}
 ctx.setTransform(dpr,0,0,dpr,0,0)
 const r=W/H,wide=r>=1.13,g=paper(p)
 const sx=wide?W/1672:Math.min(W/1672,H/941)
 const startY=wide?H/941:sx
 const sizeX=W/(1672*.31),sizeY=H/(1672*.188)
 const scale=Math.max(sizeX/sx,sizeY/startY)**g
 const s=sx*scale,sy=startY*scale
 const x=W/2-s*836,y=H/2+(wide?0:.114*(H-W*941/1672)*(1-ease(0,.64,p))*(1-ease(0,.64,reading)))-sy*mix(470.5,534,ease(0,.84,p))
 cam={x,y,s,sy}
 let dt=Math.min(.05,Math.max(0,t-prev));prev=t;tick(dt)
 if(p>=1.0&&!reading){pages(t,p);return}
 let ww=Math.min(W,1672*.31*s),hh=Math.min(H,1672*.188*sy),xx=x+836*s-ww/2,yy=y+534*sy-hh/2
 let old=ctx
 // One physical panel and one colour pipeline from the first frame to the last.
 const key=[ww,hh,xx,yy,p,reading>0,!!grab?.moved,hover,laptopTitle.revision].join('/')
 // At rest the display is a texture, so lifted objects can occlude it.
 // On approach paint once at output resolution, avoiding per-frame texture
 // uploads and mipmap generation for the entire animated page.
 const direct=p>0
 const dirtyPanel=!direct&&panelKey!==key
 if(dirtyPanel){
 panelKey=key
 ctx=screenCanvas.getContext('2d')
 ctx.resetTransform();ctx.clearRect(0,0,screenCanvas.width,screenCanvas.height)
 ctx.setTransform(screenCanvas.width/ww,0,0,screenCanvas.height/hh,0,0)
 mapHits={xx,yy,ww,hh}
 display(ww,hh,t,p,!reading&&!grab?.moved)
 mapHits=null;ctx=old;panelHits={...pageHits}
 }else if(!direct)Object.assign(pageHits,panelHits)
 let {canvas,hits}=desk.draw({w:W,h:H,dpr:sceneScale(),cam,t,g,objects,reading,dt,phoneLift,phoneRect,p,ux,uy,progressPaper:sheet(p),dirtyPanel,hints:!isStatic&&!url.has('still')&&p<.02&&!reading&&!phoneLift&&!over&&!grab&&!focusItem,selected:p<.02&&!reading&&!phoneLift&&!grab?.moved?grab?.k||over||focusItem:''})
 inside(()=>{
   if(!wide)box(0,0,W,H,SHEET)
   if(!master)ctx.imageSmoothingQuality='low'
   ctx.drawImage(canvas,0,0,W,H)
 })
 if(direct)inside(()=>{
   ctx.translate(xx,yy)
   const r=.006*1672*s*(1-ease(.76,1,g))
   ctx.beginPath();ctx.roundRect(0,0,ww,hh,[r,r,0,0]);ctx.clip()
   display(ww,hh,t,p,!reading&&!grab?.moved)
 })
 if(reading>0&&wide){
   const cutoff=.825
   box(0,H*cutoff,W,H*(1-cutoff),grad(0,H*cutoff,0,H,'#10131300','rgba(12,15,14,'+(.71*ease(.08,.82,reading))+')'))
 }
 Object.assign(pageHits,hits)
 // The label sits directly on its object. Small touch layouts use tap, not hover.
 const k=grab?.k||over||focusItem,a=hits[k]
 if(k&&a&&!reading&&p<.02&&!grab?.moved){
   const msg=({book:'Open book',phone:'Contact',cup:'Drag'})[k]
   if(msg&&a.w>64)inside(()=>{
     const size=bounds(W*.00685,10,12)
     ctx.font='550 '+size+'px Satoshi,Arial';ctx.letterSpacing=-size*.012+'px'
     const len=ctx.measureText(msg).width+23
     const cx=bounds(a.x+a.w*(k==='book'?.51:k==='phone'?.48:.493),6+len/2,W-6-len/2)
     const mid=a.y+a.h*(k==='cup'?.44:k==='phone'?.49:.53)
     const half=size*.5+4
     box(cx-len/2,mid-half,len,half*2,'rgba(8,16,24,.84)',half)
     ellipse(cx-len/2+8.8,mid,1.96,1.96,'#fff')
     word(msg,cx-len/2+15,mid+size*.35,size,'#fafaf7','Satoshi',550,-.012)
   })
 }
 if(p<.02&&!reading&&!grab&&hits.cup&&desk.fluid.dirty())inside(()=>{
   const a=hits.cup,x=bounds(a.x+a.w/2,44,W-44),y=bounds(a.y+a.h+20,24,H-24)
   const size=bounds(W*.0084,12,16),u=size/13
   hit('wipe',x-39*u,y-18*u,78*u,36*u,23)
   ctx.translate(x,y);ctx.scale(u,u)
   box(-35,-13,70,26,hover==='wipe'?'#102333':'rgba(15,27,36,.88)',14)
   ctx.strokeStyle='#fffef9';ctx.lineWidth=1.28;ctx.lineJoin='round'
   ctx.beginPath();ctx.moveTo(-26,5);ctx.lineTo(-22,-5.5);ctx.lineTo(-12.5,-5.5);ctx.lineTo(-16,5);ctx.closePath();ctx.stroke()
   line(-24,1.5,-15,1.5,'#fffef9',1.1)
   word('Wipe',-6,4.2,13,'#fffef9','Satoshi',570,-.026)
 })
 outside(p,t)
}
function sceneScale(){
 return master||url.get('quality')==='4k'||url.has('still')?dpr:Math.min(dpr,Math.sqrt(4200000/(W*H)))
}
function configure(w,h,ratio=1){
 panelKey=''
 W=w;H=h;dpr=ratio;cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);ctx=cv.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high'
 if(desk)desk.renderer.setSize(Math.round(W*sceneScale()),Math.round(H*sceneScale()),false)
 const k=Math.min(ratio,3840/w,2400/h)
 screenCanvas.width=Math.max(680,Math.round(w*k));screenCanvas.height=Math.max(520,Math.round(h*k))
}
const idle=(fn)=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:850}):setTimeout(fn,60)
const loads={}
function picture(k,v){
 if(!loads[k]){
   let m=new Image();m.decoding='async';m.src=window.offline?.[v]||v
   loads[k]=m.decode().then(()=>{bitmaps[k]=m;window.invalidate?.();return m}).catch(err=>{delete loads[k];console.warn(k,err)})
 }
 return loads[k]
}
function requestCover(i){
 const id=projects[i]?.id
 if(!id||id==='cortex')return
 if(id==='lendii')return Promise.all(['window','lendLogo'].map(k=>picture(k,window.maps[k])))
 if(id==='fly-lab')picture('flyStill','assets/fly.webp')
 if(id==='dna-atlas'&&W/H<1.10)return picture('dna-tall','assets/portfolio/dna-atlas-portrait.webp')
 return picture(id,'assets/portfolio/'+id+'-cover.webp')
}
async function ready(i){
 window.bitmaps={}
 window.compactMaps=W<=680&&!master&&!url.has('still')&&!window.offline&&url.get('quality')!=='4k'
 await Promise.all([picture('plate',window.coast),...['cliff','crown','page0','page1','page2','linen','alloy'].map(k=>picture(k,window.compactMaps?'assets/small/'+k+'.webp':maps[k])),document.fonts.load('600 18px Satoshi','Marin Juršić')])
 desk=await window.createDesk(bitmaps.plate,screenCanvas)
 desk.renderer.setSize(Math.round(W*sceneScale()),Math.round(H*sceneScale()),false)
 motionFilm=$('#film')
 if(url.has('still'))await Promise.all(projects.map((_,i)=>requestCover(i)))
 else idle(()=>{
   if(!isStatic&&progress<2.1&&!document.hidden)desk.brain(0,128,80,0,0,0)
   requestCover(1);requestCover(2);requestCover(3)
   
 })
}
