const vm=require('vm'),assert=require('assert'),html=require('fs').readFileSync('index.php','utf8'),data={}
function boot(v='de'){
 const el=()=>({children:[],hidden:true,focus(){},setAttribute(k){if(k==="open")this.open=true},removeAttribute(k){if(k==="open")this.open=false},append(x){this.children.push(x)},replaceChildren(){this.children=[]},showModal(){assert(!this.open);this.open=true},close(){this.open=false}})
 const c={URLSearchParams,location:{pathname:'/dame/index.php',search:'?v='+v},localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},document:{querySelectorAll:()=>[{}, {}, {}],getElementById:k=>c[k],addEventListener(){},createElement:el,querySelector:()=>({clientWidth:1200}),documentElement:{style:{setProperty(){}}}},window:{matchMedia:()=>({matches:false}),innerHeight:900,addEventListener(){}},clearTimeout(){},setTimeout(){c.timerCount++},timerCount:0}
 for(let m of html.matchAll(/ id="(\w+)"/g))c[m[1]]=el()
 c.level.value='3';c.speed.value='950'
 vm.createContext(c)
 vm.runInContext([...html.matchAll(/<script src="([^"]+)"/g)].map(m=>require("fs").readFileSync(m[1].split("?")[0],"utf8")).join(";"),c)
 return s=>vm.runInContext(s,c)
}
let f=boot()
f('clickCell(42);clickCell(35);slider.value="500";slider.oninput();slider.onchange()')
f=boot();assert(f('notes[0]==="c3–d4"&&g.s===-1&&preferred===500&&timerCount===1'))
f('back();mode(true);paused=true;draw()')
f=boot();assert(f('duel&&paused&&!timerCount&&!notes.length'))
f('mode(false);g.b.fill(0);g.b[40]=1;g.b[33]=-1;g.b[19]=-1;draw();clickCell(40);clickCell(26)')
f=boot();assert(f('sel===26&&g.only===26'));f('clickCell(12)');assert(f('end==="White wins!"'));f=boot();assert(f('end==="White wins!"'))
for(const width of [350,768,1050,1200,1440]){
 f('document.querySelector=()=>({clientWidth:'+width+'});resizeBoard()')
 assert.equal(f('slider.max'),Math.min(800,width))
 for(let i=260;i<=Math.min(800,width);i+=5){
 assert.equal(f('slider.value='+i+';slider.oninput();sizeValue.textContent'),i+' px')
 }
}
for(const v of ['int','en']){
 const run=boot(v)
 assert.equal(run('g.b.length'),v==='int'?100:64)
 assert.equal(run('ms.length'),v==='int'?9:7)
 run('clickCell(ms[0][0]);clickCell(ms[0][1])')
 assert.equal(boot(v)('notes.length'),1)
}
assert(f('summary.open && resultStats.children[1].children[1].textContent===2'))
f('reviewGame.onclick();draw()')
assert(f('!summary.open && !showResult.hidden'))
f('showResult.onclick();restartGame.onclick()')
assert(f('!summary.open && showResult.hidden && !notes.length'))
for(const v of ['de','en','int']){
 const run=boot(v)
 run('resetGame();g.b.fill(0);g.b[side-1]=1;g.b[side]= -1;draw()')
 assert(run('summary.open && end==="Red wins!" && resultTitle.textContent==="You lost!" && reason.textContent.includes("legal moves")'))
 run('restartGame.onclick();mode(true);g.q=80;draw()')
 assert(run('summary.open && end==="Draw" && reason.textContent.includes("80")'))
 run('restartGame.onclick();historyList=[{g,last},{g,last}];draw()')
 assert(run('summary.open && reason.textContent.includes("three times")'))
 run('back()')
 assert(run('!summary.open && !end'))
}
console.log('UI OK')
for(const v of ['de','en','int']){
 const run=boot(v)
 // b6 vs c3 on 8x8, same offsets on 10x10
 run('resetGame();g.b.fill(0);g.b[2*side+1]=-2;g.b[5*side+2]=2;draw()')
 assert(run('end==="Draw" && summary.open && resultTitle.textContent==="Draw – King vs. king"'))
 run('resetGame();g.b.fill(0);g.b[2*side+1]=-2;g.b[3*side+2]=2;draw()')
 assert(run('!end && !summary.open && ms[0][2]>=0'))
 run('play(ms[0])')
 assert(run('end==="White wins!" && resultTitle.textContent==="You won!"'))
 run('finishGame.onclick()')
 assert(run('paused && !summary.open && !notes.length && !end'))
 run('resetGame();g.b.fill(0);g.b[1]=-2;g.b[side+2]=2;draw()')
 assert(run('!end && ms[0][2]===-1 && moves(g.b,-1)[0][2]>=0'))
 run('g.b[1]=0;g.b[4*side+5]=-2;draw()')
 assert.equal(run('end==="Draw"'),v==='en')
 run('g.b[side*side-2]=1;draw()')
 assert(run('!end'))
}
console.log('King draws OK')
// Final capture b4 × d2, red also has a man on h6.
for(const fallback of [false,true]){
 const run=boot()
 run('resetGame();mode(true);g.b.fill(0);g.b[33]=-2;g.b[42]=1;g.b[23]=-1;g.s=-1;draw()')
 if(fallback)run('summary.showModal=()=>{throw Error("unsupported")}')
 run('play(ms.find(m=>m[1]===51))')
 assert(run('summary.open && resultTitle.textContent==="Red wins!" && wc.textContent==="0 pieces" && rc.textContent==="2 pieces"'))
 assert.equal(run('!shade.hidden'),fallback)
 run('reviewGame.onclick();draw()')
 assert(run('shade.hidden && !summary.open'))
 run('showResult.onclick()')
 assert(run('summary.open'))
 const reload=boot()
 assert(reload('summary.open && end==="Red wins!"'))
 run('restartGame.onclick()')
 assert(run('!summary.open && shade.hidden && !end'))
}
console.log('Final capture, fallback and reload OK')
const soundTest=boot()
assert.equal(soundTest('soundButton.textContent'),'Sound off')
assert.equal(soundTest('toggleSound();soundButton.textContent'),'Sound on')
assert.equal(soundTest('toggleSound();soundButton.textContent'),'Sound off')
