// Baseline for training and benchmark comparisons.
function parameters(){
 return {advance:4,centre:3,support:4,guard:7,race:5,kingCentre:5,pressure:4}
}
function positionValue(g,w){
 let value=0,count=0,balance=0,wx=0,wy=0,bx=0,by=0,white=0,late=0
 const edge=side-1
 for(let i=0;i<g.b.length;i++){
  const p=g.b[i]
  if(!p||p===3)continue
  const x=i%side,y=row(i),s=Math.sign(p),rank=s>0?edge-y:y
  const centre=Math.min(x,edge-x,y,edge-y)
  count++
  if(s>0){wx+=x;wy+=y;white++}else{bx+=x;by+=y}
  if(Math.abs(p)===2){
   value+=s*(265+w.kingCentre*centre)
   balance+=s*265
  }else{
   const rear=i+s*side
   const supported=(x>0&&g.b[rear-1]*s>0)||(x<edge&&g.b[rear+1]*s>0)
   value+=s*(100+w.advance*rank+w.centre*centre+(supported?w.support:0))
   balance+=s*100
   if(!rank)value+=s*w.guard
   late+=s*(rank*w.race+(rank===0?-w.guard:0))
  }
 }
 if(count<=6){
  const red=count-white
  value+=late
  if(white&&red){
   const distance=Math.abs(wx/white-bx/red)+Math.abs(wy/white-by/red)
   value-=Math.sign(balance)*w.pressure*distance
  }
 }
 return g.s*value
}
function strategy(g,ms,depth,random,stat,check,w=parameters()){
 function priority(m){
  const target=m[1],x=target%side,y=row(target)
  return Math.min(x,side-1-x,y,side-1-y)
 }
 function visit(g,d,alpha,beta){
  if(stat)stat.nodes++
  if(check)check()
  if(d<=0&&g.only<0)return !mobile(g.b,g.s)?-10000-d:g.q>=80||kingDraw(g)?0:positionValue(g,w)
  const list=moves(g.b,g.s,g.only)
  if(!list.length)return -10000-d
  if(g.q>=80||kingDraw(g,list))return 0
  if(d>=2)list.sort((a,b)=>priority(b)-priority(a))
  for(const m of list){
   const n=after(g,m)
   const v=n.s===g.s?visit(n,d,alpha,beta):-visit(n,d-1,-beta,-alpha)
   if(v>alpha)alpha=v
   if(alpha>=beta)break
  }
  return alpha
 }
 let best=-Infinity,choice
 for(const m of ms){
  const n=after(g,m),noise=random()*1.8
  // Shift the root bound by the tie breaker before pruning.
  const bound=best-noise
  const score=n.s===g.s?visit(n,depth,bound,Infinity):-visit(n,depth-1,-Infinity,-bound)
  if(score>bound){best=score+noise;choice=m}
 }
 return choice
}
function choose(g,ms,d){
 if(d===1)return ms[Math.floor(Math.random()*ms.length)]
 return strategy(g,ms,d,Math.random,null,null,playingWeights)
}
// At a leaf, one legal move suffices to rule out a loss.
function mobile(b,s){
 for(let a=0;a<b.length;a++){
  if(b[a]*s<=0)continue
  const x=a%side
  for(let dy of Math.abs(b[a])===2||international?[-1,1]:[-s]){
   for(let dx of [-1,1]){
    if(x+dx<0||x+dx>=side)continue
    const t=a+dy*side+dx
    if(b[t]===0&&(dy===-s||Math.abs(b[a])===2))return true
    if(b[t]*s<0&&x+2*dx>=0&&x+2*dx<side&&b[t+dy*side+dx]===0)return true
   }
  }
 }
 return false
}

function modelKey(v){return 'dame.active.v1.'+v}
function validWeights(w){
 return w&&Object.keys(parameters()).every(k=>Number.isInteger(w[k])&&w[k]>=0&&w[k]<=20)
}
function readModel(v){
 try{
  const w=JSON.parse(localStorage.getItem(modelKey(v)))
  if(validWeights(w))return w
 }catch{}
}
const playingWeights=readModel(variant)
