// Home page · 29.12.2026
(()=>{
 const variant=document.getElementById('variant')
 const offer=document.getElementById('makeOffer')
 const online=document.getElementById('onlineMode')
 const waiting=document.getElementById('waitingPlayers')
 function links(){
  updateRuleText(variant.value)
  for(const link of document.querySelectorAll('[data-play]')){
   link.href='index.php?play='+link.dataset.play+'&v='+variant.value
  }
  try{sessionStorage.setItem('dame.variant',variant.value)}catch{}
 }
 try{
  const saved=sessionStorage.getItem('dame.variant')
  if(['de','en','int'].includes(saved))variant.value=saved
 }catch{}
 links()
 variant.onchange=links
 // A second click must never accidentally withdraw a published offer.
 online.onclick=()=>offer.hasAttribute('aria-haspopup')?offer.click():waiting.click()
})()
