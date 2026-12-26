// The same panel is a WebGL texture on the desk, a direct canvas draw
// during the zoom and a small transparent canvas on phones.
function createLaptopTitle(repaint){
 const titles=['Marin Juršić','Software Engineer','Applied AI','Data Science','3D Interfaces','AI research']
 let index=0,letters=titles[0].length,erasing=false,timer,playing=false,revision=0
 let blinkTimer,caretVisible=true
 function changed(){
   revision++
   repaint?.()
 }
 function schedule(delay){
   timer=setTimeout(advance,delay)
 }
 function blink(){
   caretVisible=!caretVisible
   changed()
 }
 function advance(){
   const length=titles[index].length
   if(!playing){
     // Complete a partial phrase quickly as the camera moves in.
     letters=Math.min(length,letters+3)
     if(letters<length)schedule(20)
   }else if(erasing){
     letters--
     if(!letters){
       index=(index+1)%titles.length
       erasing=false
     }
     schedule(letters?40:76)
   }else{
     letters++
     erasing=letters===length
     schedule(erasing?(index?2300:3300):72)
   }
   changed()
 }
 function play(active,reduce){
   // Keep one blink cadence through typing, erasing and the pauses between them.
   if(playing&&(!active||reduce)){
     clearInterval(blinkTimer)
     if(!caretVisible)blink()
   }
   if(reduce){
     if(!playing&&index===0&&letters===titles[0].length)return
     clearTimeout(timer)
     playing=false
     if(index||letters!==titles[0].length){
       index=0
       letters=titles[0].length
       changed()
     }
     return
   }
   if(playing===active)return
   playing=active
   clearTimeout(timer)
   erasing=letters===titles[index].length
   if(active){
     blinkTimer=setInterval(blink,500)
     schedule(erasing?(index?2300:3300):72)
   }else if(!erasing)advance()
 }
 function draw(context,w,h){
   const phrase=titles[index],typed=phrase.slice(0,letters)
   context.save()
   const font=size=>{
     context.font='582 '+size+'px Satoshi, Arial, sans-serif'
     context.letterSpacing=(-.049*size)+'px'
   }
   // Size and anchor the complete phrase, even while only its first
   // character is visible. The baseline stays on the sea horizon.
   font(200)
   context.textAlign='left'
   context.textBaseline='alphabetic'
   const metrics=context.measureText(phrase)
   const width=metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight
   const cap=context.measureText('H').actualBoundingBoxAscent||142
   const limit=w*.845
   const size=200*Math.min(limit/width,Math.min(h*.252,limit*.139)*1.04/cap)
   font(size)
   const gap=size*.068,caret=Math.max(size*.046,w*.0045)
   const left=(w-context.measureText(phrase).width-gap-caret)/2,base=h*.58
   context.fillStyle='#fffdf6'
   context.fillText(typed,left,base)
   if(caretVisible){
     const end=context.measureText(typed)
     const x=left+Math.max(end.width,end.actualBoundingBoxRight)+gap
     context.fillRect(x,base-size*.72,caret,size*.75)
   }
   context.restore()
 }
 return {play,draw,get revision(){return revision}}
}
