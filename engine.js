const clamp=x=>Math.min(1,Math.max(0,x))
function lch(hex){
 let [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 let [l,m,s]=[.41222147*r+.53633254*g+.05144599*b,.2119035*r+.68069955*g+.10739696*b,.08830246*r+.28171884*g+.6299787*b].map(Math.cbrt)
 let a=1.9779985*l-2.4285922*m+.4505937*s,d=.025904*l+.7827718*m-.8086758*s
 return [.21045426*l+.79361779*m-.00407205*s,Math.hypot(a,d),(Math.atan2(d,a)*180/Math.PI+360)%360]
}
function rgb(L,C,H){
 L=clamp(L)
 let lo=0,hi=C,out
 for(let i=0;i<18;i++){
 let c=i?(lo+hi)/2:C,a=c*Math.cos(H*Math.PI/180),b=c*Math.sin(H*Math.PI/180)
 let l=(L+.39633778*a+.21580376*b)**3,m=(L-.10556135*a-.06385417*b)**3,s=(L-.08948418*a-1.29148555*b)**3
 out=[4.07674166*l-3.30771159*m+.23096993*s,-1.268438*l+2.6097574*m-.3413194*s,-.004196*l-.7034186*m+1.7076147*s]
 if(out.every(x=>x>=0&&x<=1)){lo=c;if(!i)break}else hi=c
 }
 return '#'+out.map(clamp).map(x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)).toString(16).padStart(2,'0')).join('')
}
function palette(hex,style=1,hue=1,value=1,chroma=1){
 let [L,C,H]=lch(hex),[h,v,c]=[[.45,.8,.92],[1,1,1],[1.4,1.15,1.2],[.55,.72,.55]][style]
 return [[-.24,.72,-22],[-.13,.96,-15],[-.13,1.03,10],[0],[.12,.88,-10],[.12,1.02,15],[.24,.65,8]].map(([dl,cc,t])=>{
 if(!dl)return hex
 let d=((t>0?65:250)-H+540)%360-180
 let offset=dl*v*value
 if(L<.24*v*value||L>1-.24*v*value)offset*=dl<0?Math.min(1,L/(.24*v*value)):Math.min(1,(1-L)/(.24*v*value))
 return rgb(L+offset,C*cc*c*chroma,H+Math.sign(d)*Math.min(Math.abs(d),Math.abs(t)*h*hue))
 })
}
