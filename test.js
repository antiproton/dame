const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const html = fs.readFileSync(path.join(__dirname, 'index.php'), 'utf8')
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1].split("?")[0])
const engine = files.slice(0,-1).map(file=>fs.readFileSync(path.join(__dirname,file),'utf8')).join('\n')
const {moves,after,kingDraw,weissBot,rotBot} = vm.runInNewContext(engine + '\n;({moves,after,kingDraw,weissBot,rotBot})')
const assert=require('assert')
let b=Array(64).fill(0);b[40]=1;b[33]=-1;b[19]=-1;b[46]=1
assert.deepEqual(moves(b,1),[[40,26,33]])
let n=after({b,s:1,q:0},moves(b,1)[0]);assert.equal(n.only,26);assert.deepEqual(moves(n.b,1,n.only),[[26,12,19]])
b.fill(0);b[8]=1;assert.equal(after({b,s:1,q:0},[8,1,-1]).b[1],2)
b.fill(0);b[40]=2;b[19]=-1;assert.deepEqual(moves(b,1),[[40,12,19]])
for(let j=0;j<12;j++){
let g={b:Array.from({length:64},(_,i)=>(i%8+(i>>3))%2?(i<24?-1:i>=40?1:0):0),s:1,only:-1,q:0},seen={}
for(let i=0;i<500;i++){
let m=moves(g.b,g.s,g.only),key=g.b.join()+g.s
if(!i)assert.equal(m.length,7)
if(!m.length||kingDraw(g,m)||g.q>=80||(seen[key]=(seen[key]||0)+1)>=3){console.log(j,i);break}
g=after(g,(g.s===1?weissBot:rotBot)(g,m,j===0?5:3));assert(i<499)
}}
for(const v of ['en','int']){
 const api=vm.runInNewContext(engine+'\n;({moves,after,side})',{location:{pathname:'/',search:'?v='+v},URLSearchParams})
 const b=Array(api.side**2).fill(0)
 if(v==='en'){
  b[40]=2;assert.equal(api.moves(b,1).length,2)
 }else{
  b[61]=1;b[52]=b[34]=b[72]=-1
  assert.deepEqual(api.moves(b,1),[[61,43,52]])
  b[34]=0;assert.equal(api.moves(b,1).length,2)
  b.fill(0);b[61]=2;b[43]=-1
  assert.equal(api.moves(b,1).length,4)
 }
}
