// Fixed 1.2.2 search for A. B adds positional bonuses. No game UI state.
function tournament(){
 function randomStream(seed){
  return ()=>{
   let a=seed=(seed+0x6D2B79F5)|0
   a=Math.imul(a^(a>>>15),a|1)
   a^=a+Math.imul(a^(a>>>7),a|61)
   return ((a^(a>>>14))>>>0)/4294967296
  }
 }
 function evaluate(g,strategy){
  let v=0
  g.b.forEach((p,i)=>{
   if(!p)return
   const x=i%8,y=i>>3,s=Math.sign(p),rank=p>0?7-y:y
   let value=Math.abs(p)===2?265:100+4*rank
   if(strategy){
    if(x>=2&&x<=5&&y>=2&&y<=5)value+=6
    if(rank===0&&Math.abs(p)===1)value+=7
    if(x>0&&g.b[i+8*s-1]*s>0)value+=3
    if(x<7&&g.b[i+8*s+1]*s>0)value+=3
   }
   v+=s*value
  })
  return g.s*v
 }
 function pick(g,ms,bot,rand,stat){
  const start=performance.now(), stop=start+bot.ms, timeout={}
  function score(g,d,lo,hi){
   stat.nodes++
   if(bot.ms&&performance.now()>=stop)throw timeout
   const list=moves(g.b,g.s,g.only)
   if(!list.length)return -10000-d
   if(g.q>=80)return 0
   if(d<=0&&g.only<0)return evaluate(g,bot.id==='B')
   for(const m of list){
    const n=after(g,m)
    const v=n.s===g.s?score(n,d,lo,hi):-score(n,d-1,-hi,-lo)
    lo=Math.max(lo,v)
    if(lo>=hi)break
   }
   return lo
  }
  function search(d){
   let best=-Infinity,choice
   for(const m of ms){
    const n=after(g,m)
    const v=(n.s===g.s?1:-1)*score(n,d-(n.s!==g.s),-Infinity,Infinity)+rand()*1.8
    if(v>best){best=v;choice=m}
   }
   return choice
  }
  let choice=ms[0]
  if(bot.id==='R')choice=ms[Math.floor(rand()*ms.length)]
  else if(!bot.ms)choice=search(bot.depth)
  else try{
   for(let d=1;d<=bot.depth;d++)choice=search(d)
  }catch(e){if(e!==timeout)throw e;stat.timeouts++}
  stat.ms+=performance.now()-start
  if(g.only<0)stat.turns++
  return choice
 }
 function pair(cfg,index){
  const seed=(cfg.seed+Math.imul(index,0x9e3779b9))>>>0
  const rng=randomStream(seed)
  let initial={b:Array.from({length:64},(_,i)=>(i%8+(i>>3))%2?(i<24?-1:i>=40?1:0):0),s:1,only:-1,q:0}
  const book=[],history=[]
  const key=g=>g.b.join(',')+':'+g.s
  for(let turn=0;turn<6;turn++){
   history.push(key(initial))
   do{
    const list=moves(initial.b,initial.s,initial.only)
    if(!list.length)throw Error('Ungültige Eröffnung')
    const m=list[Math.floor(rng()*list.length)]
    book.push(m.slice(0,2))
    initial=after(initial,m)
   }while(initial.only>=0)
  }
  const metrics=cfg.bots.map(()=>({ms:0,nodes:0,turns:0,timeouts:0}))
  function game(white){
   let g=initial
   const seen=new Map(history.map(k=>[k,1]))
   const streams=[randomStream(seed^0x36fa21),randomStream(seed^0xafdd97)]
   while(true){
    const list=moves(g.b,g.s,g.only)
    const player=g.s===1?white:1-white
    if(!list.length)return 1-player
    if(g.only<0){
     const k=key(g),count=(seen.get(k)||0)+1
     if(count>=3||g.q>=80)return 2
     seen.set(k,count)
    }
    g=after(g,pick(g,list,cfg.bots[player],streams[player],metrics[player]))
   }
  }
  return {seed,book,results:[game(0),game(1)],metrics}
 }
 return {pair,pick,randomStream}
}
// A conservative two-sided bound for independent opening pairs, not individual games.
function estimate(wins,draws,n){
 if(!n)return null
 const p=(wins+draws/2)/n
 const radius=Math.sqrt(Math.log(40)/n)
 const elo=x=>x<=0?-Infinity:x>=1?Infinity:400*Math.log10(x/(1-x))
 return {p,delta:elo(p),lo:elo(p-radius),hi:elo(p+radius)}
}
function work(){
 const engine=tournament()
 onmessage=e=>postMessage(engine.pair(e.data.cfg,e.data.index))
}
