function score(g,d,lo,hi){
 let ms=moves(g.b,g.s,g.only)
 if(!ms.length)return -10000-d
 if(g.q>=80)return 0
 if(d<=0&&g.only<0){
  let v=0
  g.b.forEach((p,i)=>{if(p)v+=Math.sign(p)*(Math.abs(p)==2?265:100+4*(p>0?side-1-row(i):row(i)))})
  return g.s*v
 }
 for(let m of ms){
  let n=after(g,m)
  let v=n.s===g.s?score(n,d,lo,hi):-score(n,d-1,-hi,-lo)
  lo=Math.max(lo,v);if(lo>=hi)break
 }
 return lo
}
function choose(g,ms,d){
 if(d===1)return ms[Math.floor(Math.random()*ms.length)]
 let best=-Infinity,choice
 for(let m of ms){
  let n=after(g,m),v=(n.s===g.s?1:-1)*score(n,d-(n.s!==g.s),-Infinity,Infinity)+Math.random()*1.8
  if(v>best){best=v;choice=m}
 }
 return choice
}
