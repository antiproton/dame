const assert=require('node:assert/strict')
const fs=require('node:fs')
const code=['../js/rules.js','../bots/search.js','tournament.js'].map(f=>fs.readFileSync(require('path').join(__dirname,f),'utf8')).join('\n')
const source=new Function(code+';return workerSource')()
for(const variant of ['de','en','int']){
 const worker=new Function('let onmessage,reply;const postMessage=x=>reply=x;'+source(variant)+';return data=>{onmessage({data});return reply}')()
 const cfg={variant,seed:42,bots:['B','A'].map(id=>({id,depth:3,ms:0}))}
 const totals=[0,0,0],metrics=[0,0],times=[0,0]
 for(let index=0;index<Number(process.argv[2]||10);index++){
  const data=worker({cfg,index})
  if(!index){
   const repeat=worker({cfg,index})
   assert.deepEqual(data.results,repeat.results)
   assert.deepEqual(data.book,repeat.book)
   assert.ok(data.book.flat().every(i=>i>=0&&i<(variant==='int'?100:64)))
  }
  data.results.forEach(x=>totals[x]++)
  data.metrics.forEach((v,i)=>{metrics[i]+=v.nodes;times[i]+=v.ms})
 }
 console.log(variant,totals,metrics,times.map(Math.round))
}
// Compare the leaf shortcut to full move generation, including blocked boards.
for(const v of ['de','en','int']){
 const api=new Function('location',code+';return {mobile,moves,side,tournament}')({pathname:'/',search:'?v='+v})
 const rand=api.tournament().randomStream(73)
 for(let i=0;i<2000;i++){
  const b=Array(api.side**2).fill(0)
  for(let n=0;n<i%15;n++)b[Math.floor(rand()*b.length)]=[1,-1,2,-2][Math.floor(rand()*4)]
  for(const s of [-1,1])assert.equal(api.mobile(b,s),api.moves(b,s).length>0)
 }
}
