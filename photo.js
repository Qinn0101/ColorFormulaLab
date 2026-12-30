$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 try{
 let im=await createImageBitmap(f),scale=Math.min(1,900/Math.max(im.width,im.height))
 let c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale))
 let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);sourceBitmap?.close();sourceBitmap=im
 if($('original').src)URL.revokeObjectURL($('original').src)
 $('original').src=URL.createObjectURL(f)
 sampled='';$('sample').textContent='尚未取色';$('sample').style.cssText=''
 photo=ctx.getImageData(0,0,c.width,c.height);all=true;gray=true;classify();setup()
 }catch{alert('无法读取图片，请选择 JPG、PNG 或 WebP')}
}
function analysisView(){
 let stage=$('stage');stage.replaceChildren()
 if(!photo){let b=document.createElement('button');b.textContent='＋ 选择照片，查看四步分析';b.onclick=()=>$('file').click();stage.append(b);return}
 let {width:w,height:h,data}=photo,n=w*h
 let [cut,mid,bounce,dark,r]=settings.slice(5)
 let ch=Array.from({length:3},()=>new Float32Array(n))
 for(let k=0;k<3;k++){
 let v=ch[k],tmp=new Float32Array(n)
 for(let i=0;i<n;i++)v[i]=data[i*4+k]
 function blur(src,dst,count,len,stride,base){
 for(let j=0;j<count;j++){
 let sum=0,start=j*base
 for(let t=-r;t<len;t++){
 if(t+r<len)sum+=src[start+(t+r)*stride]
 if(t>r)sum-=src[start+(t-r-1)*stride]
 if(t>=0)dst[start+t*stride]=sum/(Math.min(len-1,t+r)-Math.max(0,t-r)+1)
 }
 }}
 blur(v,tmp,h,w,1,w);blur(tmp,v,w,h,w,h,1)
 }
 stage.className=all?'grid':compare?'compare':''
 if(compare){
 let fig=document.createElement('figure'),img=document.createElement('img')
 img.src=$('original').src;img.style.cssText='width:100%;display:block;object-fit:contain;cursor:crosshair;max-height:'+(all?'47vh':'62vh')
 img.onclick=e=>pick(e,img,true)
 if(all)fig.style.gridColumn='1 / -1'
 fig.append(img,'原图 · 点击吸色');stage.append(fig)
 }
 let colors=groups.map(tones)
 let reach=Math.max(2,Math.round(Math.min(w,h)*.04))
 function recessed(i,l){
 let x=i%w,y=Math.floor(i/w),count=0
 for(let j of [x>=reach?i-reach:i,x+reach<w?i+reach:i,y>=reach?i-reach*w:i,y+reach<h?i+reach*w:i]){
 if((ch[0][j]*.2126+ch[1][j]*.7152+ch[2][j]*.0722)/2.55>l+5)count++
 }
 return count>=2
 }
 // Reserve only the darkest recessed pixels. Equal tones stay together.
 let regions=new Uint8Array(n),hist=new Uint32Array(256),grayCount=0,bounceCount=0
 for(let i=0;i<n;i++){
 let y=ch[0][i]*.2126+ch[1][i]*.7152+ch[2][i]*.0722,l=y/2.55
 if(l>=cut){regions[i]=l<cut+mid?149:201;if(regions[i]===149)grayCount++}
 else if(l>=cut*(1-bounce/100)){regions[i]=100;bounceCount++}
 else if(l<cut*dark/70&&recessed(i,l)){regions[i]=31;hist[Math.floor(y)]++}
 else regions[i]=69
 }
 let cap=Math.floor(Math.min(n*.025,grayCount*.45,bounceCount*.45)),used=0,limit=0
 while(limit<256&&used+hist[limit]<=cap)used+=hist[limit++]
 for(let i=0;i<n;i++)if(regions[i]===31&&Math.floor(ch[0][i]*.2126+ch[1][i]*.7152+ch[2][i]*.0722)>=limit)regions[i]=69
 for(let s of all?[0,1,2,3]:[step]){
 let fig=document.createElement('figure'),c=document.createElement('canvas');c.width=w;c.height=h
 let ctx=c.getContext('2d'),im=ctx.createImageData(w,h)
 for(let i=0;i<n;i++){
 let level=regions[i]
 if(level===149&&s<1)level=201
 if(level===100&&s<2||level===31&&s<3)level=69
 let tone=gray?[level,level,level]:colors[ids[i]][level===31?0:level===69?1:level===100?2:level===149?3:4]
 im.data[4*i]=tone[0];im.data[4*i+1]=tone[1];im.data[4*i+2]=tone[2];im.data[4*i+3]=255
 }
 ctx.putImageData(im,0,0)
 c.onclick=e=>pick(e,c,false)
 fig.append(c,['01 二分','02 灰面','03 反光','04 闭塞'][s]);stage.append(fig)
 }
}
setup()

