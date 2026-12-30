const stageHints=['二分 · 只分亮面与暗面','灰面 · 仅在亮部加入转折','反光 · 仅提亮部分暗面，略提彩度','闭塞 · 仅加深少量接触和缝隙']
// One progression for value, hue and chroma. At the light edge it meets the flat lit color.
const lightEdge=.91
function lightFraction(h){return clamp((h-.08)/(lightEdge-.08))}
function planeColor(hex,role,t=0,amount=.5){
 let [L,C,H]=lch(hex)
 const k=settings[4]/100
 let u=clamp(amount)
 let blend=u*u*(3-2*u)
 let levels={亮面:.76,暗面:-.72,灰面:.02+.74*(.55*u+.45*blend),反光:-.72+.39*k,闭塞:-1.1}
 let v=levels[role],scale=[.82,1,1.13,.75][style]*settings[2]/100
 let span=Math.min(.24*scale,(v<0?L:1-L)*.87)
 let chroma={亮面:.85,暗面:.87,灰面:1-.15*blend,反光:1.09,闭塞:.61}[role]
 let turn=angles[v>=0?0:1]*(role==='灰面'?(.1+.9*blend):role==='反光'?.74:1)
 if(role==='灰面')turn+=t*8*(1-blend)
 if(role==='反光')turn+=t*8
 let c=C*chroma*settings[3]/100*[.92,1,1.15,.6][style]
 if(role==='反光'){
 // Blend the reflected hue along the short arc; keep its value within the shadow family.
 let [el,ec,eh]=lch(environment[t<-.32?4:t>.32?3:5])
 let mix=clamp((.38+.12*t)*k)
 turn+=signed(eh-H-turn)*mix*clamp(ec/.045)
 c=c*(1-.5*mix)+ec*mix*.58*settings[3]/100
 return rgb(L+span*(v+(el-.44)*.16*k),c,H+turn)
 }
 return rgb(L+span*v,c,H+turn)
}
function roleFor(light,reflection,closed){
 if(light>=.08)return step>=1&&light<lightEdge?'灰面':'亮面'
 if(step===3&&closed)return '闭塞'
 if(step>=2&&!closed&&reflection&&settings[4]>0)return '反光'
 return '暗面'
}

