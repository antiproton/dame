// 24.12.2026 · Serialize announcements and chat without interrupting messages on moves.
(()=>{
 const cfg=window.dameConfig
 const synth=window.speechSynthesis
 const supported=!!(synth&&window.SpeechSynthesisUtterance)
 let current=null,pending=false,queue=[]
 function language(){
  try{return localStorage.getItem('dame.language')||cfg.language}catch{return cfg.language}
 }
 function next(){
  if(current||!queue.length||!supported)return
  const job=queue.shift()
  current=job
  function done(error){
   if(current!==job)return
   current=null
   if(error&&job.chat)job.failed?.()
   if(!job.chat&&error?.error==='not-allowed')pending=true
   next()
  }
  try{
   const line=new window.SpeechSynthesisUtterance(job.text)
   job.line=line
   line.lang=language()==='en'?'en-US':'de-DE'
   const voice=synth.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(line.lang.slice(0,2)))
   if(voice)line.voice=voice
   if(job.chat){
    line.rate=Math.max(0.1,Math.min(10,cfg.chatSpeechRate??1))
    line.volume=Math.max(0,Math.min(1,cfg.chatSpeechVolume??1))
   }
   line.onend=()=>done()
   line.onerror=done
   synth.speak(line)
  }catch(error){done(error)}
 }
 function cancel(chat){
  queue=queue.filter(job=>job.chat!==chat)
  if(current?.chat===chat){
   current=null
   synth.cancel()
   next()
  }
 }
 function stop(){pending=false;cancel(false)}
 function announce(){
  stop()
  if(!supported||!cfg.startAnnouncement)return
  queue.push({chat:false,text:language()==='en'?'White to move.':'Weiß ist am Zug.'})
  next()
 }
 function read(text,failed){
  if(!supported)return
  queue.push({chat:true,text,failed})
  next()
 }
 for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{
  if(pending)announce()
 })
 window.addEventListener('pagehide',()=>{queue=[];stop();cancel(true)})
 window.openingVoice={announce,stop}
 window.chatVoice={read,supported,stop:()=>cancel(true)}
})()
