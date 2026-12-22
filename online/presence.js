// 22.12.2026 · 1.6.3 · Shared browser identity, separate from player credentials.
(()=>{
 const key='dame.presence.v1'
 const bars=document.querySelectorAll('[data-presence]')
 let seat={},busy=false,again=false
 function paint(data){
  for(const bar of bars){
   bar.classList.toggle('live',!!data)
   for(const name of ['online','active','waiting']){
    bar.querySelector('[data-'+name+']').textContent=data?.[name]??'–'
   }
  }
 }
 async function pulse(){
  if(busy){again=true;return}
  busy=true
  try{
   if(!localStorage.getItem(key)){
    const bytes=crypto.getRandomValues(new Uint8Array(32))
    localStorage.setItem(key,Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''))
   }
   const response=await fetch('online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},
    signal:AbortSignal.timeout(window.dameConfig.timeoutMs),body:JSON.stringify({action:'presence',token:localStorage.getItem(key),...seat})})
   paint(response.ok?await response.json():null)
  }catch{paint(null)}
  finally{
   busy=false
   if(again){again=false;pulse()}
  }
 }
 window.damePresence=(id,player)=>{
  seat={id,player}
  pulse()
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pulse()})
 window.addEventListener('pageshow',e=>{if(e.persisted)pulse()})
 pulse()
 setInterval(pulse,window.dameConfig.presenceMs)
})()
