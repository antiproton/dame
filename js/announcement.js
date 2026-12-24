// 24.12.2026 · Use the browser voice matching the current interface.
(()=>{
 let current=null,pending=false
 const stop=()=>{
  pending=false
  if(current){
   current=null
   window.speechSynthesis?.cancel()
  }
 }
 function announce(){
  stop()
  if(!window.dameConfig.startAnnouncement)return
  const synth=window.speechSynthesis
  if(!synth||!window.SpeechSynthesisUtterance)return
  let lang=window.dameConfig.language
  try{lang=localStorage.getItem('dame.language')||lang}catch{}
  const en=lang==='en'
  try{
   const line=new window.SpeechSynthesisUtterance(en?'White to move.':'Weiß ist am Zug.')
   line.lang=en?'en-US':'de-DE'
   const voice=synth.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(en?'en':'de'))
   if(voice)line.voice=voice
   line.onend=()=>{if(current===line)current=null}
   line.onerror=event=>{
    if(current!==line)return
    current=null
    pending=event.error==='not-allowed'
   }
   current=line
   synth.speak(line)
  }catch{current=null}
 }
 // Retry a blocked opening announcement only while White is still to move.
 for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{
  if(pending)announce()
 })
 window.addEventListener('pagehide',stop)
 window.openingVoice={announce,stop}
})()
