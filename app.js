const $=id=>document.getElementById(id),roles='深暗 冷暗 暖暗 固有色 冷亮 暖亮 高光'.split(' '),materials='金属 布料 皮肤 头发 皮革 石膏'.split(' ')
let page=0,style=1,part=0,step=3,gray=false,line=false,all=true,photo,timer
let bases=[pairs[3][0],...originals]
const defaults=[30,100,100,100,100,50,22,35,14,5]
let settings=defaults.slice()
function buttons(id,names,active,fn){
 $(id).replaceChildren(...names.map((name,i)=>{let b=document.createElement('button');b.textContent=name;b.classList.toggle('active',active===i);b.onclick=()=>{fn(i);setup()};return b}))
}
let linkedPart=2,labGray=false
function index(){if(page===3)return bases.length-1;return page===2?part+1:0}
bases.push('#cf7959')
function setup(){
 $('photoTools').hidden=!photo
 for(let id of ['compare','fill'])$(id).hidden=page!==3||!photo
 $('fill').classList.toggle('active',!gray)
 $('compare').classList.toggle('active',compare)
 $('gray').textContent=page===3?'灰阶分析':'灰阶'
 if(page===3&&photo)groupUI()
 buttons('nav',['色彩实验室','人物块面','照片分析'],[0,2,3].indexOf(page),i=>{
 let target=[0,2,3][i]
 if(target===page)return
 if(page!==3){labAngle=settings[0];labGray=gray}
 if(page===2){linkedPart=part;bases[0]=bases[part+1];if(!head)surface=part}
 if(page===0)bases[linkedPart+1]=bases[0]
 page=target;settings[0]=labAngle;gray=page===3||labGray
 if(page===2){part=linkedPart;head=part===2&&head}
 })
 $('surfaces').hidden=page!==0
 if(page===0)buttons('surfaceGrid',['基础球',...materialNames],surface+1,i=>{surface=i-1;if(surface<0){linkedPart=2;head=true}if(surface>=0&&surface<5){linkedPart=surface;if(surface!==2)head=false}})
 buttons('styles',['自然','冷暖交叉','明丽','灰调'],style,i=>style=i)
 buttons('steps',['01 二分','02 灰面','03 反光','04 闭塞'],page===3&&all?-1:step,i=>{step=i;all=false})
 buttons('parts',page===2?(head?['皮肤']:materials.slice(0,5)):[],page===2&&head?0:part,i=>part=page===2&&head?2:i)
 $('title').textContent=['固有色','材质选择','分区换色','本地照片'][page]
 $('controls').textContent=page===3?'块面归纳':'光影与色彩'
 $('upload').hidden=$('all').hidden=page!==3
 $('line').hidden=page===3
 for(let key of ['line','gray','all'])$(key).classList.toggle('active',({line,gray,all})[key])
 $('sliders').replaceChildren()
 let names=['光源方位','色相偏移','明暗跨度','彩度强度','反光强度','明暗分界','灰面范围','反光面积','闭塞范围','形状概括']
 for(let i of page===3?[5,6,7,8,9]:[0,2,3,4]){
 let label=document.createElement('label')
 label.innerHTML=names[i]+'<output></output><input type=range min="'+([0,0,10,0,0,10,1,0,0,1][i])+'" max="'+[360,180,155,160,150,90,50,70,45,18][i]+'" value="'+settings[i]+'">'
 let slider=label.lastChild
 function update(){settings[i]=+slider.value;label.firstElementChild.value=slider.value+(i===0?'°':i===9?' px':'%')}
 update();slider.oninput=()=>{update();draw()};$('sliders').append(label)
 }
 $('hint').textContent=['切换材质保留固有色。选择材质后可载入其原色。','切换材质，比较高光形状和反光范围。','选择部位修改固有色。各部位共享光源。','修改固有色同步填入四步。切换组数会重新归类。绘画风格仅影响七色配方。'][page]
 $('note').textContent=page===3?'反光与闭塞按局部明度估算。深色固有色可能被误判。':'点击块面复制颜色。双击色块可用它重新配色。'
 studyUI();draw()
}
function pal(hex){
 let p=palette(hex,style,...settings.slice(1,4).map(x=>x/100))
 if(page===3)return p
 let H=lch(hex)[2]
 return p.map((c,i)=>{
 if(i===3)return c
 let [L,C]=lch(c)
 return rgb(L,C,H+angles[i<3?1:0]*[1,.8,.45,0,.45,.8,1][i])
 })
}
async function copyText(s){
 try{await navigator.clipboard.writeText(s);$('message').textContent='已复制 '+s;clearTimeout(timer);timer=setTimeout(()=>$('message').textContent='',1600)}catch{prompt('复制颜色',s)}
}
function setBase(s){if(page===3&&photo){groups[selected].color=s;gray=false}bases[index()]=s;setup()}
$('base').oninput=e=>setBase(e.target.value)
$('hex').onchange=e=>/^#[a-f\d]{6}$/i.test(e.target.value)?setBase(e.target.value):draw()
$('gray').onclick=()=>{gray=page===3?true:!gray;setup()}
$('line').onclick=()=>{line=!line;setup()}
$('all').onclick=()=>{all=!all;setup()}
$('reset').onclick=()=>{settings=defaults.slice();settings[0]=30;style=1;manualEnvironment=null;angles=presetOffsets();setup()}
$('copy').onclick=()=>copyText(pal(bases[index()]).join(' '))
function draw(){
 showWheel()
 $('stepHint').textContent=page===3&&all?'亮部加灰面 · 暗部加反光 · 局部加闭塞':stageHints[step]
 if(page===0)$('hint').textContent='联动人物 · '+materials[linkedPart]+'。切换到人物块面可查看同一光源和配色。'
 if(page===2)$('hint').textContent='当前部位与色彩实验室双向联动。右下角是同光源参考球。'
 let hex=bases[index()],p=pal(hex)
 $('base').value=$('hex').value=hex
 $('info').textContent='OKLCH  '+lch(hex).map(x=>x.toFixed(2)).join(' / ')
 $('colors').innerHTML=p.map((c,i)=>'<button><i style="background:'+c+'"></i><span>'+roles[i]+' <code>'+c+'</code></span></button>').join('')
 Array.from($('colors').children).forEach((b,i)=>{
 b.onclick=()=>copyText(p[i]);b.ondblclick=()=>setBase(p[i])
 b.onmouseenter=()=>document.querySelectorAll('[data-color="'+p[i]+'"]').forEach(el=>el.classList.add('lit'))
 b.onmouseleave=()=>document.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'))
 })
 $('stage').className='';$('read').textContent=''
 if(page===3)return analysisView()
 let a=(settings[0]-90)*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a)
 let svg='<svg viewBox="-170 -165 340 330" stroke-linejoin="round"><circle r="151" fill="none" stroke="#b5bbb4" stroke-dasharray="2 5"/><circle cx="'+151*dx+'" cy="'+151*dy+'" r="7" fill="#fff9dc" stroke="#827960"/>'
 function face(points,x,y,z,mat=-1,occlusion=false){
 let h=x*dx+y*dy+z*.32
 let small=occlusion&&/^(555,485|520,545|352,457) /.test(points)
 if(small)h=Math.min(h,-.15)
 let role=roleFor(h,!small&&(h<-.27||(!occlusion&&y>.15)),small)
 let c=planeColor(bases[mat+1],role,x,lightFraction(h))
 svg+=polygon(points,c,role)
 }
 if(page===2){
 if(!head){
 face('-148,156 -117,92 -48,57 44,56 113,89 148,156',-.3,-.6,.5,1)
 face('100,82 125,111 65,156 23,156',.4,-.4,.3,4)
 face('88,104 108,115 91,134 69,121',-.7,-.8,.5,0)
 face('-103,64 -96,-101 -46,-153 33,-153 86,-100 69,81',.6,.4,.4,3)
 }
 svg+=head?'<g transform="translate(-260 -272) scale(.55)">':'<g transform="translate(-190 -222) scale(.41)">'
 person(face)
 if(!head)face('335,391 340,296 405,248 482,225 554,238 598,265 523,284 452,345 396,365 364,423',-.5,-.8,.5,3)
 svg+='</g><g transform="translate(116 110) scale(.30)">'+studyBall(dx,dy,p)+'</g>'
 }else svg+=castShadow(dx)+(surface>=0?materialBall(surface):studyBall(dx,dy,p))
 $('stage').innerHTML=svg+'</svg>'
 document.querySelectorAll('#stage [data-color]').forEach(el=>{
 let c=el.dataset.color
 el.onclick=()=>copyText(c);el.onmouseenter=()=>{$('read').textContent=(el.dataset.role||'')+' '+c+' · L '+lch(c)[0].toFixed(2)}
 })
}



