// 25.12.2026 · Shared local and online sound effects.
function createMoveSounds(isEnabled){
let audioCtx
function unlock(){
 if(!isEnabled())return
 try{
  audioCtx??=new AudioContext()
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
 }catch{}
}
document.addEventListener('click',unlock,true)
document.addEventListener('keydown',unlock,true)
function tone(...notes){
 if(!isEnabled()||!audioCtx)return
 try{
 notes.forEach((hz,i)=>{
  const t=audioCtx.currentTime+i*.12, osc=audioCtx.createOscillator(), gain=audioCtx.createGain()
  osc.type='sine'
  osc.frequency.value=hz
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.14,t+.006)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
  osc.connect(gain).connect(audioCtx.destination)
  osc.start(t);osc.stop(t+.17)
 })
 }catch{}
}
function move(m,before,after,end){
 unlock()
 if(end)end.startsWith('Draw')?tone(440,440):tone(523,659,784,1047)
 else if(Math.abs(before)<Math.abs(after))tone(523,784,1047)
 else if(m[2]>=0)tone(340,190)
 else tone(260)
}
return {unlock,tone,move}
}
