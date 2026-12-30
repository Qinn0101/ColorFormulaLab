let groups=[],selected=0,compare=false,sampled='',ids,sourceBitmap
function toHex(values){return '#'+Array.from(values).slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
function classify(){
 const {data,width,height}=photo,N=width*height
 // Quantized histogram; chromatic differences carry more weight than shading.
 const bins=new Map(),key=new Uint16Array(N)
 for(let i=0;i<N;i++){
 let r=data[i*4],g=data[i*4+1],b=data[i*4+2],k=(r>>3)*1024+(g>>3)*32+(b>>3)
 key[i]=k
 if(!bins.has(k))bins.set(k,{n:0,r:0,g:0,b:0})
 let q=bins.get(k);q.n++;q.r+=r;q.g+=g;q.b+=b
 }
 let pts=[...bins.values()].sort((a,b)=>b.n-a.n)
 for(let p of pts){
 let r=p.r/p.n,g=p.g/p.n,b=p.b/p.n
 p.v=[r-g,b-g,.24*(.21*r+.72*g+.07*b)]
 }
 const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
 let centers=[pts[0].v]
 while(centers.length<+$('count').value){
 let score=0,next
 for(let p of pts){
 let d=Math.min(...centers.map(c=>dist(p.v,c)))
 if(d>36&&d*Math.sqrt(p.n)>score){score=d*Math.sqrt(p.n);next=p.v}
 }
 if(!next)break
 centers.push(next)
 }
 let sums
 for(let iter=0;iter<9;iter++){
 sums=centers.map(()=>({n:0,r:0,g:0,b:0,v:[0,0,0]}))
 for(let p of pts){
 let best=Infinity
 centers.forEach((c,i)=>{let d=dist(p.v,c);if(d<best){p.id=i;best=d}})
 let q=sums[p.id];q.n+=p.n;q.r+=p.r;q.g+=p.g;q.b+=p.b
 for(let j=0;j<3;j++)q.v[j]+=p.v[j]*p.n
 }
 centers=sums.map((q,i)=>q.n?q.v.map(x=>x/q.n):centers[i])
 }
 groups=[]
 sums.forEach(q=>{if(q.n){let color=toHex([q.r/q.n,q.g/q.n,q.b/q.n]);q.id=groups.length;groups.push({color,original:color,n:q.n})}})
 ids=Uint8Array.from(key,k=>sums[bins.get(k).id].id)
 ids=simplifyGroups(ids,width,height);groups.forEach(g=>g.n=0);for(let id of ids)groups[id].n++ 
 selected=groups.findIndex(g=>g.n===Math.max(...groups.map(a=>a.n)))
}
function groupUI(){
 bases[index()]=groups[selected].color
 $('activeGroup').textContent='第 '+(selected+1)+' 组固有色'
 buttons('groups',groups.map((g,i)=>''+(i+1)),selected,i=>selected=i)
 groups.forEach((g,i)=>{
 let el=$('groups').children[i];el.title=g.color
 el.innerHTML='<i style="background:'+g.color+'"></i>'+ (i+1)+' · '+Math.round(100*g.n/ids.length)+'%'
 })
}
function pick(e,el,source){
 const rect=el.getBoundingClientRect(),w=photo.width,h=photo.height
 const W=source?sourceBitmap.width:w,H=source?sourceBitmap.height:h
 let scale=Math.min(rect.width/W,rect.height/H)
 let u=(e.clientX-rect.left-rect.width/2)/(W*scale)+.5,v=(e.clientY-rect.top-rect.height/2)/(H*scale)+.5
 if(u<0||v<0||u>=1||v>=1)return
 let x=Math.floor(u*w),y=Math.floor(v*h)
 if(source){
 let c=document.createElement('canvas');c.width=c.height=1
 let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1,1)
 ctx.drawImage(sourceBitmap,Math.floor(u*W),Math.floor(v*H),1,1,0,0,1,1)
 sampled=toHex(ctx.getImageData(0,0,1,1).data)
 }else sampled=toHex(el.getContext('2d').getImageData(x,y,1,1).data)
 selected=ids[y*w+x]
 $('sample').textContent=sampled
 $('sample').style.cssText='background:'+sampled+';color:'+(lch(sampled)[0]>.65?'black':'white')
 copyText(sampled);setup()
}
$('original').onclick=e=>pick(e,e.target,true)
$('sample').onclick=()=>sampled&&copyText(sampled)
$('applySample').onclick=()=>sampled&&setBase(sampled)
$('undoGroup').onclick=()=>setBase(groups[selected].original)
$('count').onchange=()=>{classify();setup()}
$('compare').onclick=()=>{compare=!compare;setup()}
$('fill').onclick=()=>{gray=false;setup()}
function tones(g){
 let [L,C,H]=lch(g.color)
 return [31,69,100,149,201].map((level,j)=>{
 let l=clamp(.15+.7*L),value=j<3?l*[.3,.56,.76][j]:j===3?l:l+(1-l)*.45
 let c=rgb(value,C*[.48,.82,1.09,1,.83][j],H)
 return c.slice(1).match(/../g).map(x=>parseInt(x,16))
 })
}
function simplifyGroups(labels,w,h){
 // A small majority pass suppresses isolated JPEG speckles without blending colors.
 const out=labels.slice(),counts=new Uint8Array(groups.length)
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
 let i=y*w+x
 if(labels[i]===labels[i-1]&&labels[i]===labels[i+1]&&labels[i]===labels[i-w]&&labels[i]===labels[i+w])continue
 counts.fill(0)
 for(let j=i-w;j<=i+w;j+=w)for(let k=j-1;k<=j+1;k++){
 let id=labels[k];if(++counts[id]>=5)out[i]=id
 }
 }
 return out
}

