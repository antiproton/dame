// 25.12.2026 · WebRTC test. No capture before both seats opt in.
window.calls=(()=>{
 const $=key=>document.getElementById(key)
 const supported=window.isSecureContext&&navigator.mediaDevices?.getUserMedia&&window.RTCPeerConnection
 const peer=$('peerVideo'),self=$('selfVideo'),note=$('callNote')
 let lastOpen=0
 let current=null,revision=0,round=-1,pending=false
 const stopTracks=stream=>stream?.getTracks().forEach(t=>t.stop())
 // Reserve space for the remote picture only once a frame is available.
 function displayPeer(){
  peer.hidden=!(current?.mode==='video'&&peer.videoWidth>0&&peer.readyState>=2)
 }
 for(const event of ['loadeddata','resize','playing','emptied'])peer.addEventListener(event,displayPeer)
 function release(){
  const old=current
  current=null
  clearTimeout(old?.timer)
  old?.pc?.close()
  stopTracks(old?.stream)
  peer.hidden=true
  peer.srcObject=self.srcObject=null
  $('screens').hidden=$('playCall').hidden=true
 }
 const mode=$('callMode'),start=$('startCall')
 function choice(){
  const media=mode.value==='voice'||mode.value==='video'
  $('chatBox').hidden=mode.value!=='text'
  note.hidden=!media
  $('callChoice').hidden=!!current&&current.stage!=='live'
  for(const option of mode.options){
   if(['voice','video'].includes(option.value))option.hidden=!settings.calls
   else option.disabled=!!current
  }
  mode.disabled=start.disabled=pending
  start.hidden=!media||!supported||current?.mode===mode.value
  start.textContent=current?'Switch mode':'Call now'
 }
 function openText(){
  mode.value='text'
  choice()
  $('messages').scrollTop=$('messages').scrollHeight
 }
 mode.onchange=async()=>{
  if(!current)note.textContent=supported?'Direct connection. Your peer may see your IP address.':'Use HTTPS or localhost with WebRTC.'
  choice()
  if(mode.value!=='text')return
  openText()
  const requestedRound=round
  try{
   const response=await fetch('online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},
    signal:AbortSignal.timeout(settings.timeoutMs),body:JSON.stringify({action:'openChat',id,token,round})})
   if(!response.ok)throw Error()
  }catch{
   if(round===requestedRound)$('chatError').textContent='Could not open chat for your opponent.'
  }
 }
 function show(message){
  const incoming=current?.stage==='invite'&&!current.owner
  const live=current?.stage==='live'
  $('acceptCall').hidden=$('declineCall').hidden=!incoming
  $('hangup').hidden=!current||incoming
  $('muteCall').hidden=!live
  $('muteCall').textContent=current?.muted?'Unmute':'Mute'
  choice()
  note.textContent=message
 }
 function reset(){
  release()
  lastOpen=0
  revision=0
  round=-1
  mode.value=''
  $('chatBox').hidden=true
  $('calls').hidden=true
 }
 async function send(op,c,extra={}){
  const res=await fetch('online/api.php',{method:'POST',keepalive:op==='stop',
   headers:{'Content-Type':'application/json','X-Dame':'1'},
   signal:AbortSignal.timeout(settings.timeoutMs),
   body:JSON.stringify({action:'call',op,id,token,round:c?.round??round,key:c?.key,...extra})})
  if(!res.ok)throw Error('Call state changed')
  return res.json()
 }
 function end(failed=false){
  const c=current
  release()
  if(!failed)mode.value=''
  show(failed?'Call failed. Check permissions and network.':'')
  if(c)send('stop',c).then(data=>{if(c.round===round)update(data)}).catch(()=>{})
 }
 async function command(op,c,extra){
  try{
   const data=await send(op,c,extra)
   if(current===c)update(data)
  }catch{if(current===c)end(true)}
 }
 async function invite(mode){
  if(pending)return
  pending=true
  const previous=current,started=round
  release()
  show('Waiting for consent …')
  try{
   const data=await send('invite',previous,{mode})
   if(started!==round)return
   // Only the tab that initiated this request can authorize caller capture.
   if(revision<=data.callRev){
    release()
    current={key:data.call.key,round,consent:true,owner:true,mode}
    revision=data.callRev-1
    update(data)
   }
  }catch{if(!current)show('Call failed. Check permissions and network.')}
  finally{pending=false;choice()}
 }
 function checkMedia(c){
  if(current!==c||c.stage!=='live')return
  const tracks=peer.srcObject?.getTracks()||[]
  const receiving=kind=>tracks.some(t=>t.kind===kind&&!t.muted&&t.readyState==='live')
  if(c.pc?.connectionState==='connected'&&receiving('audio')&&(c.mode==='voice'||receiving('video'))){
   clearTimeout(c.timer)
   show(c.mode==='video'?'Video call active':'Voice call active')
  }
 }
 async function connect(c,sdp){
  const video=c.mode==='video'
  const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{width:{ideal:640},height:{ideal:480}}:false})
  if(current!==c){stopTracks(stream);return}
  c.stream=stream
  const pc=c.pc=new RTCPeerConnection({iceServers:settings.iceServers})
  for(const track of stream.getTracks()){
   pc.addTrack(track,stream)
   track.onended=()=>{if(current===c)end()}
  }
  if(video){self.srcObject=stream;$('screens').hidden=false}
  pc.ontrack=({track,streams})=>{
   if(current!==c||(!video&&track.kind==='video'))return
   track.onunmute=()=>checkMedia(c)
   if(video&&streams[0])peer.srcObject=streams[0]
   else peer.srcObject=new MediaStream([track])
   peer.play().catch(()=>{if(current===c&&peer.paused)$('playCall').hidden=false})
  }
  pc.onconnectionstatechange=()=>{
   if(current!==c)return
   checkMedia(c)
   if(pc.connectionState==='failed')end(true)
   if(pc.connectionState==='disconnected'){
    show('Connecting …')
    setTimeout(()=>{if(current===c&&pc.connectionState==='disconnected')end(true)},8000)
   }
  }
  if(!c.owner)await pc.setRemoteDescription({type:'offer',sdp})
  await pc.setLocalDescription(c.owner?await pc.createOffer():await pc.createAnswer())
  // Send a complete description in one POST, including gathered ICE candidates.
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
   const timer=setTimeout(resolve,5000)
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);resolve()}}
  })
  if(current===c)await command(c.owner?'offer':'answer',c,{sdp:pc.localDescription.sdp})
 }
 async function advance(c,data){
  if(c.stage==='accept'&&c.owner)await connect(c)
  if(c.stage==='offer'&&!c.owner)await connect(c,data.sdp)
  if(c.stage==='answer'&&c.owner){
   await c.pc.setRemoteDescription({type:'answer',sdp:data.sdp})
   if(current===c)await command('live',c)
  }
 }
 function update(data){
  if(!game?.ready||game.end){reset();return}
  if(round!==(game.round??0)){
   reset()
   round=game.round??0
   $('calls').hidden=false
   show(supported?'Direct connection. Your peer may see your IP address.':'Use HTTPS or localhost with WebRTC.')
  }
  const requested=data.chatOpen?.[-game.me]??0
  if(requested>lastOpen){
   lastOpen=requested
   if(!pending&&!current&&!data.call)openText()
  }
  if(!settings.calls||!supported||!(data.callRev>revision))return
  if(pending&&data.call?.from===game.me&&!current)return
  revision=data.callRev
  const call=data.call
  if(!call){
   // A delayed stop acknowledgement must not overwrite a new selection.
   if(current){
    release()
    mode.value=''
    show('')
   }
   return
  }
  if(current?.key!==call.key){
   release()
   current={key:call.key,round,owner:call.from===game.me,mode:call.mode}
  }
  const c=current
  mode.value=call.mode
  c.stage=call.stage
  clearTimeout(c.timer)
  c.timer=setTimeout(()=>{if(current===c)end(true)},settings.callTimeout*1000)
  if(c.owner&&!c.consent){end();return}
  if(c.stage==='invite'){
   show(c.owner?'Waiting for consent …':c.mode==='video'?'Video call requested':'Voice call requested')
   return
  }
  if(!c.consent){end();return}
  show('Connecting …')
  checkMedia(c)
  advance(c,call).catch(()=>{if(current===c)end(true)})
 }
 start.onclick=()=>invite(mode.value)
 $('acceptCall').onclick=()=>{
  if(!current||current.consent)return
  current.consent=true
  command('accept',current)
 }
 $('declineCall').onclick=$('hangup').onclick=()=>end()
 $('muteCall').onclick=()=>{
  current.muted=!current.muted
  for(const t of current.stream.getAudioTracks())t.enabled=!current.muted
  $('muteCall').textContent=current.muted?'Unmute':'Mute'
 }
 $('playCall').onclick=()=>peer.play().then(()=>$('playCall').hidden=true).catch(()=>{})
 window.addEventListener('pagehide',()=>{if(current)end()})
 return {update,reset,get revision(){return revision}}
})()
