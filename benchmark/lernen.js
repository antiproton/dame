// 21.12.2026 · 1.5.0 · Evolutionary search with a separate validation block.
function beginTraining(kind,games,seed,base=parameters()){
 if(!['de','int','en'].includes(kind)||!Number.isInteger(games)||games<40||games>(globalThis.dameConfig?.maxGames??50000)||games%40||
    !Number.isInteger(seed)||seed<0||seed>4294967295||!validWeights(base))throw Error('Einstellungen prüfen')
 return {version:'1.5.0',kind,games,seed,base,best:base,n:0,rounds:[],scores:[0,0]}
}
function proposal(t){
 const rng=tournament().randomStream((t.seed^0xad45ab29)+t.rounds.length)
 const keys=Object.keys(parameters()),key=keys[Math.floor(rng()*keys.length)]
 const delta=1+Math.floor(rng()*3)
 const value=t.best[key],next=value+(rng()<.5?-delta:delta)
 return {...t.best,[key]:next<0||next>20?2*value-next:next}
}
function trainingPair(t){
 const bots=[proposal(t),t.best].map(weights=>({id:'B',depth:3,ms:0,weights}))
 return {cfg:{seed:t.seed,bots},index:t.n/2}
}
function recordPair(t,results){
 const part=t.n%40<20?0:1
 for(const result of results)t.scores[part]+=result===2?.5:result===0?1:0
 t.n+=2
 if(t.n%40===0){
  const candidate=proposal(t),accepted=t.scores.every(x=>x>10)
  t.rounds.push({candidate,accepted,scores:t.scores})
  if(accepted)t.best=candidate
  t.scores=[0,0]
 }
}
