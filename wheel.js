let anchorHex='',anchorLC
const wrapAngle=d=>(d%360+360)%360
const signed=d=>wrapAngle(d+180)-180
let angles=presetOffsets(),drag=-1,originHue=0
function rotateHue(c,d){
 let [l,k,h]=lch(c)
 return rgb(l,k,h+d)
}
function presetOffsets(){
 let h=lch(pairs[3][0])[2]
 return [1,5].map(i=>Math.round(signed(lch(pairs[i][0])[2]-h)))
}
function hueOffset(light){
 let i=light?0:1
 return angles[i]-presetOffsets()[i]
}
const wheel=$('wheel')
wheel.style.background='conic-gradient('+Array.from({length:73},(_,i)=>rgb(.72,.19,i*5)).join(',')+')'
function showWheel(){
 $('theory').hidden=page!==0
 if(page!==0)return
 let [l,c,h]=lch(bases[0])
 if(anchorHex!==bases[0]){anchorLC=[l,c];anchorHex=bases[0];if(c>.00005)originHue=h}
 let markers=[originHue,...angles.map(a=>originHue+a)]
 markers.forEach((d,i)=>{
 let a=d*Math.PI/180,r=[43,34,25][i],el=$('marker'+i)
 el.style.left=50+r*Math.sin(a)+'%';el.style.top=50-r*Math.cos(a)+'%'
 el.style.background=rgb(.69,.2,d)
 let value=i?angles[i-1]:Math.round(wrapAngle(d))%360
 $('angle'+i).value=value
 $('deg'+i).textContent=(i&&value>0?'+':'')+value+'°'
 })
 $('core').style.background=bases[0]
}
function changeAngle(i,value){
 if(i)angles[i-1]=value
 else{
 originHue=wrapAngle(value)
 let [l,c]=anchorLC
 anchorHex=bases[0]=rgb(l,c<.00005?.08:c,originHue)
 }
 studyUI();draw()
}
function moveWheel(e){
 let r=wheel.getBoundingClientRect(),d=wrapAngle(Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY)*180/Math.PI)
 changeAngle(drag,Math.round(drag?signed(d-originHue):d))
}
for(let i=0;i<3;i++){
 $('angle'+i).oninput=e=>changeAngle(i,+e.target.value)
 $('marker'+i).onpointerdown=e=>{drag=i;wheel.setPointerCapture(e.pointerId);e.stopPropagation()}
}
wheel.onpointerdown=e=>{drag=0;wheel.setPointerCapture(e.pointerId);moveWheel(e)}
wheel.onpointermove=e=>{if(drag>=0)moveWheel(e)}
wheel.onlostpointercapture=()=>drag=-1
$('reverse').onclick=()=>{angles=angles.map(a=>-a);setup()}
$('defaultHue').onclick=()=>{angles=presetOffsets();setup()}
