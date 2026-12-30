let manualEnvironment=null, environment=[]
function pairedColors(){
 const [L,C,H]=lch(bases[0]),[a,b,d]=lch(pairs[3][0])
 const shift=signed(H-d)
 const [e,f,g]=lch(pairs[3][1])
 const anchor=manualEnvironment||rgb(e+L-a,f*C/b,g-shift)
 const [E,F,G]=lch(anchor)
 return pairs.map((row,i)=>row.map((hex,column)=>{
 if(i===3)return column?anchor:bases[0]
 const [l,ch,h]=lch(hex)
 const offset=[1,1,0,0,1,1,1.4,.55,.55,1.35][i]*hueOffset([0,1,6,7].includes(i))
 return column?rgb(E+l-e,F*ch/f,h+G-g-offset):rgb(L+l-a,C*ch/b,h+shift+offset)
 }))
}
function castShadow(dx){
 const sign=dx<0?-1:1
 let width=85+77*Math.abs(dx)**.5
 const zone=(i,level,path)=>{
 let [l,c,h]=lch(environment[i])
 let fill=rgb(l*level,gray?0:c,h)
 return '<path d="'+path+'" fill="'+fill+'" data-color="'+fill+'" data-role="投影"/>'
 }
 let svg=zone(3,.94,'M-100 123 L-93 116 -57 110 18 106 31 124 13 136 -44 139 -83 135 -98 130Z')
 if(step>=2)svg+=zone(5,.78,'M-74 117 L-44 110 18 106 31 124 13 136 -44 139 -65 134Z')
 if(step===3)svg+=zone(4,.61,'M-45 125 L-8 114 26 125 11 136 -28 135Z')
 return '<g transform="scale('+sign*width/100+' 1)">'+svg+'</g>'
}
$('environment').oninput=e=>{manualEnvironment=e.target.value;setup()}
$('autoEnv').onclick=()=>{manualEnvironment=null;setup()}
$('pairReset').onclick=()=>{manualEnvironment=null;bases[0]=pairs[3][0];angles=presetOffsets();setup()}
