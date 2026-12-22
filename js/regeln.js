const variant=typeof location==='undefined'||!location.pathname.endsWith('/')&&!location.pathname.endsWith('index.php')?'de':new URLSearchParams(location.search).get('v')||globalThis.dameConfig?.variant||'de'
const international=variant==='int',side=international?10:8
const row=i=>Math.floor(i/side)
const nameOf=i=>'abcdefghij'[i%side]+(side-row(i))
function moves(b,s,only=-1){
 let jumps=[],steps=[],best=0
 function capture(a,t,k){
  let length=1
  if(international){
   const next=b.slice()
   next[t]=next[a];next[a]=0;next[k]=3
   const rest=moves(next,s,t)
   length+=rest.depth||0
  }
  if(length>best){best=length;jumps=[]}
  if(length===best)jumps.push([a,t,k])
 }
 for(let a=0;a<b.length;a++){
  if(b[a]===3||b[a]*s<=0||only>=0&&a!==only)continue
  const king=Math.abs(b[a])===2,fly=king&&variant!=='en'
  for(let dy of king||international?[-1,1]:[-s])for(let dx of [-1,1]){
   let x=a%side,y=row(a),victim=-1
   while(true){
    x+=dx;y+=dy
    if(x<0||x>=side||y<0||y>=side)break
    let t=y*side+x
    if(b[t]){
     if(victim>=0||b[t]===3||b[t]*s>0)break
     victim=t
    }else if(victim>=0){
     capture(a,t,victim)
     if(!international||!king)break
    }else{
     if(only<0&&(king||dy===-s))steps.push([a,t,-1])
     if(!fly)break
    }
   }
  }
 }
 if(international&&best)Object.defineProperty(jumps,'depth',{value:best})
 return jumps.length?jumps:steps
}
function after(g,[a,t,k]){
 let b=g.b.slice(),s=g.s
 b[t]=b[a];b[a]=0;if(k>=0)b[k]=international?3:0
 let crown=b[t]===s&&row(t)===(s===1?0:side-1)
 let more=k>=0&&(international||!crown)&&moves(b,s,t).length>0
 if(!more){
  if(crown)b[t]*=2
  if(international)b=b.map(p=>p===3?0:p)
 }
 return {b,s:more?s:-s,only:more?t:-1,q:k>=0||crown?0:g.q+1}
}

// 21.12.2026 · Hausregel / House rule: neither king can capture immediately.
function kingDraw(g,legal){
 if(g.only>=0||!g.b.includes(2)||!g.b.includes(-2))return false
 let count=0
 for(const p of g.b)if(p&&++count>2)return false
 const current=legal||moves(g.b,g.s)
 return current.length>0&&current[0][2]<0&&moves(g.b,-g.s)[0]?.[2]<0
}
