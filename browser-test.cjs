// Home page smoke test. Run with Playwright and a disposable PHP server.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined})
 try{
 const base='http://127.0.0.1:18849/'
 const p=await b.newPage(),q=await b.newPage()
 const errors=[]
 for(const page of [p,q]){
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(7500)
  await page.goto(base)
 }
 for(const width of [320,390,768,800,1024,1440]){
  await p.setViewportSize({width,height:900})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
 }
 await p.click('button[lang=en]')
 assert.equal(await p.locator('.heading h2').innerText(),'Choose how to play')
 await p.click('button[lang=de]')
 await p.selectOption('#variant','int')
 await p.click('.ruleLink')
 assert.match(await p.innerText('#rules'),/rückwärts/)
 await p.keyboard.press('Escape')
 for(const v of ['int','en','de']){
  await p.selectOption('#variant',v)
  await p.click('[data-play=bots]')
  await p.waitForSelector('#bots.on')
  assert.equal(await p.locator('#board button').count(),v==='int'?100:64)
  await p.click('#human')
  await p.waitForSelector('#human.on')
  assert.equal(await p.inputValue('#variant'),v)
  await p.click('header a')
 }
 await p.click('[data-play=human]')
 await p.waitForSelector('#human.on')
 await p.click('header a')
 await p.click('#onlineMode')
 await p.click('#publish')
 await q.waitForSelector('#openOffers[open]')
 await q.click('#offers button')
 for(const page of [q,p]){
  await page.waitForSelector('#match:not([hidden])')
  assert.equal(await page.locator('#board button').count(),64)
 }
 assert.deepEqual(errors,[])
 console.log('Home, variants, language, rules, local play and two online seats OK')
 }finally{await b.close()}
})()
