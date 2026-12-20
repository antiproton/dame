const nameOf=i=>'abcdefgh'[i%8]+(8-(i>>3))
function moves(b,s,only=-1){
 let jumps=[],steps=[]
 for(let a=0;a<64;a++){
  if(b[a]*s<=0||only>=0&&a!==only)continue
  let king=Math.abs(b[a])===2
  for(let dy of king?[-1,1]:[-s])for(let dx of [-1,1]){
   let x=a%8,y=a>>3
   while(true){
    x+=dx;y+=dy
    if(x<0||x>7||y<0||y>7)break
    let t=y*8+x
    if(!b[t]){if(only<0)steps.push([a,t,-1]);if(king)continue;break}
    if(b[t]*s<0&&x+dx>=0&&x+dx<8&&y+dy>=0&&y+dy<8&&!b[t+dy*8+dx])jumps.push([a,t+dy*8+dx,t])
    break
   }
  }
 }
 return jumps.length?jumps:steps
}
function after(g,[a,t,k]){
 let b=g.b.slice(),s=g.s
 b[t]=b[a];b[a]=0;if(k>=0)b[k]=0
 let crown=b[t]===s&&(t>>3)===(s===1?0:7)
 if(crown)b[t]*=2
 let more=k>=0&&!crown&&moves(b,s,t).length>0
 return {b,s:more?s:-s,only:more?t:-1,q:k>=0||crown?0:g.q+1}
}
