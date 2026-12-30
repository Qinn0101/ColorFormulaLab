let surface=-1,labAngle=30
let head=true
const matIds=[2,0,12,11,8,0,1,3,5,6,9,10,4,7,13,14,15]
const materialNames=['金属','布料','皮肤','头发','皮革','石膏','塑料','镜铬','橙子','葡萄','紫晶','玉石','红肉','鱼肉','鱼鳞','岩石','熔岩']
const originals=matIds.map((id,i)=>i===1?'#538788':samples[id][3])
function studyUI(){
 $('board').hidden=page!==0
 $('view').hidden=page!==2
 $('view').textContent=head?'切换半身':'切面头像'
 $('source').hidden=page!==0||surface<0
 $('source').onclick=()=>{setBase(originals[surface])}
 $('view').onclick=()=>{head=!head;part=2;setup()}
 let current=pairedColors()
 environment=current.map(row=>row[1])
 if(page!==0)return
 $('environment').value=environment[3]
 $('objectChip').value=bases[0]
 $('objectChip').oninput=e=>setBase(e.target.value)
 $('autoEnv').classList.toggle('active',!manualEnvironment)
 $('autoEnv').textContent=manualEnvironment?'恢复联动':'环境联动中'
 let chip=(c,column)=>'<button data-env="'+column+'" data-c="'+c+'" style="background:'+c+';color:'+(lch(c)[0]>.63?'#222':'white')+'">'+c+'</button>'
 $('pairGrid').innerHTML=current.slice(0,6).map(([a,b],i)=>chip(a,0)+'<small>0'+(i+1)+'</small>'+chip(b,1)).join('')
 $('extra').innerHTML=current.slice(6).flat().map((c,i)=>chip(c,i%2)).join('')
 $('board').querySelectorAll('[data-c]').forEach(b=>{
 b.onclick=()=>copyText(b.dataset.c);b.ondblclick=()=>{if(b.dataset.env==='1'){manualEnvironment=b.dataset.c;setup()}else setBase(b.dataset.c)}
 b.title='OKLCH '+lch(b.dataset.c).map(x=>x.toFixed(3)).join(' / ')
 })
}
function polygon(points,c,role=''){
 if(gray)c=rgb(lch(c)[0],0,0)
 return '<polygon points="'+points+'" data-role="'+role+'" data-color="'+c+'" fill="'+c+'" stroke="'+(line?'#283342':c)+'" stroke-width="'+(line?.65:.6)+'"/>'
}
function mixColor(a,b,t){
 let q=lch(a),p=lch(b);t=clamp(t)
 return rgb(q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t,q[2]+((p[2]-q[2]+540)%360-180)*t)
}
function studyBall(dx,dy,p){
 let s='',ring=(r,n,off)=>Array.from({length:n},(_,i)=>[Math.cos((i+off)*2*Math.PI/n)*r,Math.sin((i+off)*2*Math.PI/n)*r])
 let prev=[[0,0]]
 for(let k=1;k<=7;k++){
 let next=ring(135*Math.sin(k*.215),k*6,k%2*.35),i=0,j=0
 while(j<next.length||k>1&&i<prev.length){
 let a=prev[i%prev.length],b=next[j%next.length]
 let tri=[a,b,k===1||(j+1)/next.length<(i+1)/prev.length?next[++j%next.length]:prev[++i%prev.length]]
 let [x,y]=[0,1].map(d=>tri.reduce((sum,v)=>sum+v[d],0)/405)
 let z=Math.sqrt(Math.max(0,1-x*x-y*y)),h=.79*(x*dx+y*dy)+.61*z,t=y*dx-x*dy
 let contact=h<-.56&&z<.27&&Math.abs(t)<.24
 let role=roleFor(h,h<-.25&&z<.57,contact)
 let c=planeColor(p[3],role,t,lightFraction(h))
 s+=polygon(tri.join(' '),c,role)
 }
 prev=next
 }
 return s
}
function materialBall(part){
 let m=matIds[part],colors=samples[m],s='',base=lch(bases[index()]),orig=lch(originals[part])
 function paint(pts,id,delta=0){
 let c=typeof id==='string'?id:colors[id]
 let [l,ch,h]=lch(c)
 let tint=part===1||bases[index()]!==originals[part]
 if(tint){
 let diff=l-orig[0]
 l=base[0]+diff*(diff>0?(1-base[0])/Math.max(.001,1-orig[0]):base[0]/Math.max(.001,orig[0]))
 ch=base[1]*(1-Math.abs(diff)*.75);h=base[2]
 }
 h+=angles[l>=base[0]?0:1]*clamp(Math.abs(l-base[0])*4)
 let shade=lch(typeof id==='string'?id:colors[id])[0]+delta
 let middle=lch(colors[3])[0]
 let lit=shade>=middle-.005
 let role=lit?(step>=1&&shade<middle+.105?'灰面':'亮面'):'暗面'
 let tone=planeColor(bases[index()],role,0,clamp((shade-middle)*7))
 if(role==='灰面')tone=mixColor(tone,rgb(l,ch,h),.22)
 s+=polygon(pts,tone,role)
 }
 let edge=Array.from({length:36},(_,i)=>[133*Math.cos(i*Math.PI/18),133*Math.sin(i*Math.PI/18)])
 paint(edge.join(' '),3)
 function band(i,j,pts,id,d=0){paint(edge.concat(edge).slice(i,j+1).join(' ')+' '+pts,id,d)}
 band(0,18,'-92,27 -24,45 48,39 105,21',4)
 band(2,16,'-57,75 14,88 81,70',5)
 band(18,36,'86,-31 22,-48 -53,-38 -99,-18',2)
 band(21,33,'73,-60 10,-71 -60,-57',m===2?'#b9bdc1':0)
 if(m===13){
 for(let y=-105;y<=105;y+=27)for(let x=-105+(y%2?12:0);x<115;x+=24){
 if(Math.hypot(x,y)>116)continue
 let tile=([a,b])=>[x+a,y+b]
 paint([[0,-15],[12,-6],[8,6],[-4,15],[-12,4],[-10,-8]].map(tile).join(' '),y<0?1:4,-y/1200)
 paint([[-10,-8],[0,-15],[9,-8],[-2,-9],[-9,2]].map(tile).join(' '),y<0?0:2)
 }
 }else if(m===14){
 paint('-126,-39 -45,-95 -15,-79 -50,81 -98,63',1)
 paint('-82,-78 13,-123 56,-94 -27,-45',0)
 paint('-27,-45 56,-94 31,-44 -13,58',2)
 paint('32,-31 102,-76 119,-29 82,4',7)
 paint('82,4 119,-29 92,65 44,71',1)
 paint('-112,22 -63,-16 -28,66 -83,87',6)
 paint('-65,104 -22,62 34,51 79,82 15,122',4)
 }else if(m===15){
 band(18,34,'62,-12 13,-20 -56,-7',6)
 paint('-113,-47 -45,-110 38,-118 69,-96 14,-47 -20,-31',2)
 paint('-94,-55 -39,-102 47,-105 10,-66 -46,-49',1)
 paint('-57,-75 -20,-96 28,-96 -18,-73','#ffeb55')
 paint('-103,-35 -41,12 9,-5 -42,24',2)
 paint('-61,102 29,66 92,7 111,54 47,109',1)
 paint('-26,96 58,66 89,30 78,74 32,105','#ffd238')
 }else if(m===3){
 band(1,17,'-68,59 22,69 95,53','#a7927f')
 band(30,37,'95,13 85,-48 64,-84',7)
 paint('97,-80 122,-32 129,10 112,9','#f6ffff')
 paint('-22,-104 9,-106 23,-93 -16,-92','#ffffff')
 }else if(m===11){
 for(let i=0;i<16;i++){
 let a=i*Math.PI/8,b=a+.36
 let point=(r,t)=>[r*Math.cos(t),r*Math.sin(t)]
 paint([[-29,-59],point(82,a),point(130,a+.18),point(130,b),point(78,b)].join(' '),[3,7,4,5,6,5,4,7,3,3,1,0,1,1,3,7][i],i%2?.04:0)
 }
 paint('-112,-39 -85,-64 -65,-49 -33,-28 28,-45 74,-69 54,-29 12,-8 -36,0 -89,-24',2)
 paint('-76,-46 -28,-24 21,-33 -20,-13','#ffd17a')
 }else{
 if(part===1)paint('-121,18 -54,-98 -75,4 -34,92 -85,50',4)
 if([1,2,8,12,5,4,7].includes(m)){
 paint('-105,-58 -56,-111 19,-115 84,-67 64,-22 12,2 -68,-9',m===2?'#cecece':1)
 paint('-69,-74 -21,-111 37,-90 55,-54 6,-30 -53,-41',0)
 if(m===2){band(4,14,'-37,111 46,108',4);paint('-56,-69 -22,-94 23,-80 32,-55 -10,-38 -44,-46',1)}
 if(m===12)band(32,35,'104,-26 92,-66','#ed8e67')
 }
 if([6,9,10,12,1].includes(m))paint(m===9?'-60,-98 -12,-119 48,-108 25,-80 -45,-78':'-48,-83 -29,-93 -13,-81 -24,-68 -46,-70',m===6?1:'#fff9ec')
 if(m===9||m===10)band(4,14,'-42,69 21,85 74,57',m===9?'#dc51b0':'#83896a')
 if(m===10)paint('-99,-9 -85,-43 -64,-54 -74,-26 -65,2 -77,29 -81,-8','#d1e8a7')
 }
 // Both additions stay within the lower shadow band.
 let shadow=planeColor(bases[index()],'暗面')
 s+=polygon('-88,95 -46,94 15,87 85,96 66,113 23,129 -23,129 -66,113',shadow,'暗面')
 if(step>=2&&settings[4]>0)s+=polygon('-88,95 -46,94 15,87 85,96 54,105 8,110 -52,106',planeColor(bases[index()],'反光'),'反光')
 if(step===3)s+=polygon('-34,121 0,118 36,122 22,128 -22,128',planeColor(bases[index()],'闭塞'),'闭塞')
 return '<g transform="rotate('+settings[0]+')">'+s+'</g>'
}



