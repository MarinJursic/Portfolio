const $=q=>document.querySelector(q),pi=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,x)=>a+(b-a)*x,S=x=>cl(x)**2*(3-2*cl(x)),ease=(a,b,x)=>S((x-a)/(b-a)),{sin,cos,pow,abs}=Math
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const needs=async()=>{};
let ctx,ux=0,uy=0,motion=1,master=false
function inside(fn){ctx.save();fn();ctx.restore()}
function box(x,y,w,h,fill,r=0){ctx.fillStyle=fill;if(!r){ctx.fillRect(x,y,w,h);return}ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function crop(x,y,w,h,r=0){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip()}
function line(x,y,z,w,c,width=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(z,w);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
function ellipse(x,y,w,h,c){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,pi*2);ctx.fillStyle=c;ctx.fill()}
function shadow(c,blur=20,x=0,y=0){ctx.shadowColor=c;ctx.shadowBlur=blur;ctx.shadowOffsetX=x;ctx.shadowOffsetY=y}
function grad(x,y,u,v,...a){let g=ctx.createLinearGradient(x,y,u,v);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
function word(s,x,y,px,col,font='Satoshi',weight=550,spacing=-.04,align='left',italic=false){
 ctx.font=(italic?'italic ':'')+weight+' '+px+'px '+font+', Arial, sans-serif';ctx.letterSpacing=px*spacing+'px';ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=col;ctx.fillText(s,x,y)
}
function type(s,x,y,w,c,f='Satoshi',k=620,d=-.072,h=0,slant=false){
 inside(()=>{ctx.font=(slant?'italic ':'')+k+' 240px '+f+', Arial, sans-serif';ctx.letterSpacing=(d*240)+'px';ctx.textAlign='left';ctx.textBaseline='alphabetic'
 let m=ctx.measureText(s),ww=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,ht=ctx.measureText('H').actualBoundingBoxAscent||170
 let a=w/ww;ctx.translate(x,y);ctx.scale(a,h?h/ht:a);ctx.fillStyle=c;ctx.fillText(s,m.actualBoundingBoxLeft,0)})
}
