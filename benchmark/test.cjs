const assert=require('node:assert/strict')
const fs=require('node:fs')
const load=file=>fs.readFileSync(require('node:path').join(__dirname,file),'utf8')
const {tournament,estimate}=new Function(load('../js/rules.js')+load('../bots/search.js')+load('tournament.js')+';return {tournament,estimate}')()
const {pair}=tournament()
const A={id:'A',depth:3,ms:0},B={id:'B',depth:3,ms:0}
const cfg={seed:42,bots:[B,A]}
const p=pair(cfg,0),q=pair(cfg,0)
assert.deepEqual(p.results,q.results)
assert.deepEqual(p.book,q.book)
assert.notDeepEqual(p.book,pair(cfg,1).book)
assert.equal(estimate(10,20,40).delta,0)
assert.equal(estimate(2,0,2).hi,Infinity)
assert.ok(estimate(500,0,1000).hi<estimate(50,0,100).hi)
const totals=[0,0,0]
for(let i=0;i<50;i++){
 const row=pair(cfg,i)
 row.results.forEach(x=>totals[x]++)
 assert.ok(row.metrics.every(x=>x.turns>0&&x.nodes>0))
}
assert.equal(totals.reduce((a,b)=>a+b),100)
console.log('Seed 42, B / A / draws:',totals)
// Confirm that A matches the original engine with identical random draws.
const reference=new Function('Math',load('../js/rules.js')+load('reference.js')+';return {choose,moves,after}')
const engine=tournament()
const math=Object.create(Math)
math.random=engine.randomStream(88)
const original=reference(math),rng=engine.randomStream(88)
let g={b:Array.from({length:64},(_,i)=>(i%8+(i>>3))%2?(i<24?-1:i>=40?1:0):0),s:1,only:-1,q:0}
for(let i=0;i<80;i++){
 const list=original.moves(g.b,g.s,g.only)
 if(!list.length)break
 const m=original.choose(g,list,3)
 assert.deepEqual(engine.pick(g,list,A,rng,{turns:0,nodes:0,ms:0}),m)
 g=original.after(g,m)
}
