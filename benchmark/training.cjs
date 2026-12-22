const assert=require('node:assert/strict')
const read=p=>require('node:fs').readFileSync(require('node:path').join(__dirname,p),'utf8')
const source=['../js/rules.js','../bots/search.js','tournament.js','learning.js'].map(read).join('\n')
const api=new Function(source+';return {beginTraining,recordPair,trainingPair,workerSource,parameters}')()
const {beginTraining,recordPair,trainingPair,workerSource,parameters}=api
assert.throws(()=>beginTraining('en',50040,42))
assert.equal(beginTraining('de',50000,0).games,50000)
for(const v of ['de','en','int']){
 const worker=new Function('let onmessage,reply;const postMessage=x=>reply=x;'+workerSource(v)+';return data=>{onmessage({data});return reply}')()
 let t=beginTraining(v,120,42)
 const baseline=parameters()
 for(let i=0;i<60;i++){
  const request=trainingPair(t)
  assert.notDeepEqual(request.cfg.bots[0].weights,request.cfg.bots[1].weights)
  const result=worker(request)
  if(i===13){
   t=JSON.parse(JSON.stringify(t))
   assert.deepEqual(worker(trainingPair(t)).results,result.results)
  }
  recordPair(t,result.results)
 }
 assert.equal(t.n,120)
 assert.equal(t.rounds.length,3)
 for(const r of t.rounds)assert.equal(r.accepted,r.scores.every(x=>x>10))
 console.log(v,t.n,t.rounds.map(r=>r.scores),t.best)
 t=beginTraining(v,80,42)
 for(let i=0;i<20;i++)recordPair(t,i<10?[0,0]:[2,2])
 assert.deepEqual(t.best,baseline)
 for(let i=0;i<20;i++)recordPair(t,[0,0])
 assert.notDeepEqual(t.best,baseline)
 const active=new Function('localStorage',source+';return playingWeights')({getItem:()=>JSON.stringify(t.best)})
 assert.deepEqual(active,t.best)
}
