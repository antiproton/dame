// Start a disposable PHP server with its own match directory.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'dame-test-'))
const root=path.dirname(__dirname)
const server=require('node:child_process').spawn(process.env.PHP_BIN||'php',['-n','-S','127.0.0.1:18846','-t',root],{env:{...process.env,DAME_DATA_DIR:temp},stdio:['ignore','ignore','pipe']})
const base='http://127.0.0.1:18846/'
const code=fs.readFileSync(path.join(root,'js/rules.js'),'utf8')
async function run(){
 await new Promise((ok,no)=>{server.once('error',no);server.stderr.on('data',d=>{if(d.toString().includes('started'))ok()});server.once('exit',()=>no(Error('server failed')))})
 const page=await (await fetch(base+'online.php')).text()
 assert(page.includes('online/game.js?v=1.7.2'))
 const clip=await fetch(base+'audio/chat.mp3')
 assert.equal(clip.status,200)
 assert((await clip.arrayBuffer()).byteLength>1000)
 await require('./client-test.cjs')(page,base)
 await require('./presence-test.cjs')(base,temp)
 for(const [,url] of page.matchAll(/(?:src|href)="([^"#]+)"/g))assert.equal((await fetch(base+url)).status,200)
 for(const v of ['de','en','int']){
  const {moves,after,kingDraw}=new Function('location',code+';return {moves,after,kingDraw}')({pathname:'/',search:'?v='+v})
  let id
  const send=async (action,seat,extra={},expected=200)=>{
   const response=await fetch(base+'online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},body:JSON.stringify({id,action,token:seat.repeat(64),v,...extra})})
   const data=await response.json()
   assert.equal(response.status,expected,JSON.stringify(data))
   assert(!('white' in data||'red' in data))
   return data
  }
  const list=async()=> (await send('list','d')).offers.map(x=>x.id)
  id=(await send('create','a',{public:true})).id
  assert((await list()).includes(id))
  await send('cancel','d',{},409)
  const past=new Date(Date.now()-35000)
  fs.utimesSync(path.join(temp,id+'.open'),past,past)
  assert(!(await list()).includes(id))
  await send('join','b',{},404)
  await send('state','a')
  assert((await list()).includes(id))
  await send('cancel','a')
  assert(!(await list()).includes(id))
  await send('join','b',{},404)
  id=(await send('create','a',{public:true})).id
  const race=async seat=>{
   const res=await fetch(base+'online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},body:JSON.stringify({id,action:'join',token:seat.repeat(64)})})
   return res.status
  }
  assert.deepEqual((await Promise.all([race('b'),race('c')])).sort(),[200,403])
  assert(!(await list()).includes(id))
  await send('cancel','a',{},409)
  id=(await send('create','a')).id
  await send('resign','a',{},409)
  const joined=await send('join','b')
  const invite={op:'invite',mode:'voice',round:0}
  await send('call','c',invite,403)
  const {call}=await send('call','a',invite)
  const signal={key:call.key,round:0,op:'accept'}
  await send('call','a',signal,409)
  await send('call','b',{...signal,round:1},409)
  await send('call','b',signal)
  await send('call','b',{...signal,op:'offer',sdp:'v=0'},409)
  await send('call','a',{...signal,op:'offer',sdp:'v=0'})
  await send('resign','c',{},403)
  const loss=await send('resign','a')
  assert(!loss.call)
  await send('call','a',invite,409)
  assert.equal(loss.end,'Red wins!')
  assert.equal(loss.rev,joined.rev+1)
  await send('resign','b',{},409)
  await send('move','a',{rev:loss.rev,move:joined.legal[0]},409)
  assert.equal((await send('state','b')).resigned,1)
  id=(await send('create','a')).id
  await send('chat','a',{text:'Hello'},409)
  const start=await send('join','b')
  const file=path.join(temp,id+'.json')
  const idle=Math.floor(Date.now()/1000)-3500
  fs.utimesSync(file,idle,idle)
  assert.equal((await send('list','a')).resume,true)
  assert.equal((await send('list','b')).resume,true)
  assert.equal((await send('list','c')).resume,false)
  await send('openChat','c',{round:0},403)
  await send('openChat','a',{round:1},409)
  await send('openChat','a',{round:0})
  const opened=await send('state','b',{rev:start.rev})
  assert.equal(opened.chatOpen[1],1)
  assert(!opened.chat&&opened.same)
  assert.equal(fs.statSync(file).mtimeMs/1000,idle)
  await send('chat','c',{text:'Outsider'},403)
  await send('chat','a',{text:'x'.repeat(241)},422)
  await send('chat','a',{text:'Hello'})
  assert.equal(fs.statSync(file).mtimeMs/1000,idle)
  const chat=await send('state','b',{rev:start.rev})
  assert.equal(chat.chat[0].text,'Hello')
  const moved=await send('move','a',{rev:start.rev,move:start.legal[0]})
  assert(fs.statSync(file).mtimeMs/1000>idle)
  assert.equal(moved.chat.length,1)
  fs.utimesSync(file,idle-100,idle-100)
  assert.equal((await send('list','a')).resume,false)
  await send('state','a',{},404)
  assert(!fs.existsSync(file))
  let g=await send('create','a')
  id=g.id
  assert(!(await list()).includes(id))
  assert.equal(g.me,1)
  await send('move','a',{rev:0,move:g.legal[0]},409)
  assert((await send('state','b')).invite)
  await send('join','b')
  await send('join','c',{},403)
  g=await send('state','a')
  await send('move','b',{rev:1,move:g.legal[0]},409)
  await send('move','a',{rev:1,move:[0,1,-1]},422)
  await send('move','a',{rev:0,move:g.legal[0]},409)
  assert((await send('state','b',{rev:1})).same)
  let seed=5
  while(!g.end){
   assert(g.rev<1500)
   const legal=moves(g.b,g.s,g.only)
   assert.deepEqual(g.legal,legal)
   const move=legal[(seed=Math.imul(seed,1664525)+1013904223>>>0)%legal.length]
   const n=after(g,move),seat=g.s===1?'a':'b'
   g=await send('move',seat,{rev:g.rev,move})
   assert.deepEqual(g.b,n.b)
   for(const k of ['s','only','q'])assert.equal(g[k],n[k])
   const other=await send('state',seat==='a'?'b':'a')
   assert.deepEqual(other,{...g,me:-g.me})
   if(kingDraw(n))assert(g.end.includes('Draw'))
  }
  await send('move','a',{rev:g.rev,move:g.legal[0]},409)
  const restored=await send('state','a')
  assert.equal(restored.end,g.end)
  assert.equal(restored.me,1)
  assert.equal((await send('state','b')).me,-1)
  console.log(v,g.rev,g.end)
 }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.kill();fs.rmSync(temp,{recursive:true,force:true})})
