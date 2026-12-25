// Optional integration test. Start a disposable PHP server first.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base='http://127.0.0.1:18847/'
async function test(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 try{
  let id
  for(const seat of ['a','b']){
   const res=await fetch(base+'online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},body:JSON.stringify({action:id?'join':'create',id,v:'de',token:seat.repeat(64)})})
   assert.equal(res.status,200)
   id=(await res.json()).id
  }
  const pages=[]
  for(const seat of ['a','b']){
   const page=await browser.newPage()
   page.setDefaultTimeout(30000)
   page.on('pageerror',console.error)
   await page.addInitScript(({id,seat})=>{
    localStorage.setItem('dame.online.player.'+id,seat.repeat(64))
    window.tracks=[]
    const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia=async opts=>{
     const stream=await get(opts)
     tracks.push(...stream.getTracks())
     return stream
    }
   },{id,seat})
   await page.goto(base+'online.php#'+id)
   await page.evaluate(()=>{settings.backgroundMs=settings.gameMs=200})
   pages.push(page)
  }
  const [a,b]=pages
  const idle=()=>Promise.all(pages.map(p=>p.waitForFunction(()=>tracks.every(t=>t.readyState==='ended'))))
  await a.waitForSelector('#callMode')
  for(const p of pages){
   assert.equal(await p.inputValue('#callMode'),'')
   for(const selector of ['#chatBox','#startCall','#callNote','#screens'])assert.equal(await p.isVisible(selector),false)
  }
  await a.selectOption('#callMode','text')
  assert(await a.isVisible('#chatBox'))
  await b.waitForSelector('#chatBox')
  assert.equal(await b.inputValue('#callMode'),'text')
  assert.equal(await b.locator('#messages').innerText(),'')
  await b.selectOption('#callMode','')
  assert(!await a.isVisible('#startCall'))
  await a.selectOption('#callMode','')
  assert(!await a.isVisible('#chatBox'))
  await b.selectOption('#callMode','text')
  await a.waitForSelector('#chatBox')
  await a.selectOption('#callMode','')
  await b.fill('#message','Hello')
  await b.click('#send')
  await a.waitForSelector('#chatBox')
  await a.getByText('Hello',{exact:false}).first().waitFor()
  console.log('Text chat opens in both directions and on incoming messages')
  await a.selectOption('#callMode','video')
  assert.equal(await b.isVisible('#acceptCall'),false)
  await a.click('#startCall')
  await b.click('#declineCall')
  await a.waitForFunction(()=>document.querySelector('#callMode').value==='')
  assert.equal(await b.inputValue('#callMode'),'')
  for(const p of pages)assert.equal(await p.evaluate(()=>tracks.length),0)
  for(const mode of ['voice','video','voice']){
   await a.selectOption('#callMode',mode)
   await a.click('#startCall')
   await b.waitForSelector('#acceptCall')
   await idle()
   await b.click('#acceptCall')
   for(const p of pages){
    await p.waitForSelector('#muteCall')
    assert.equal(await p.inputValue('#callMode'),mode)
    assert.equal(await p.isVisible('#startCall'),false)
    assert.deepEqual(await p.evaluate(()=>tracks.filter(t=>t.readyState==='live').map(t=>t.kind).sort()),mode==='video'?['audio','video']:['audio'])
    if(mode==='video'){
     await p.waitForFunction(()=>document.querySelector('#selfVideo').videoWidth>0)
     assert(await p.evaluate(()=>document.querySelector('#selfVideo').offsetWidth===document.querySelector('#screens').clientWidth))
    }else assert(!await p.isVisible('#screens'))
    if(process.env.SIGNAL_ONLY==='1')continue
    await p.waitForFunction(video=>{
     const v=document.querySelector('#peerVideo')
     return v.srcObject?.getAudioTracks().length===1&&!v.srcObject.getAudioTracks()[0].muted&&!v.paused&&v.currentTime>0&&
      (video?v.videoWidth>0:v.srcObject.getVideoTracks().length===0)
    },mode==='video')
   }
   await a.click('#muteCall')
   assert(await a.evaluate(()=>tracks.filter(t=>t.kind==='audio'&&t.readyState==='live').every(t=>!t.enabled)))
   console.log(mode,process.env.SIGNAL_ONLY==='1'?'signaling and capture only':'media received')
  }
  await b.click('#hangup')
  await idle()
  for(const p of pages){
   await p.waitForFunction(()=>document.querySelector('#callMode').value==='')
   assert(!await p.isVisible('#startCall'))
   assert(!await p.isVisible('#callNote'))
  }
  for(const p of pages){
   const other=p===a?b:a
   for(const selected of ['text','video','voice','']){
    await p.selectOption('#callMode',selected)
    if(selected==='text')await other.waitForSelector('#chatBox')
    assert.equal(await p.isVisible('#chatBox'),selected==='text')
    assert.equal(await p.isVisible('#startCall'),['voice','video'].includes(selected))
   }
  }
  console.log('Decline, consent, mode switch, mute, hangup and chat selection OK')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
