// Shared by the variant selector and the local board · 29.12.2026
function updateRuleText(variant){
 const international=variant==='int'

 const paragraphs=document.querySelectorAll('#rules p')
 if(variant==='de'){
  if(updateRuleText.original)updateRuleText.original.forEach((text,i)=>paragraphs[i].textContent=text)
  return
 }
 updateRuleText.original??=Array.from(paragraphs).slice(0,3).map(p=>p.textContent)
 paragraphs[0].textContent='White starts at the bottom and moves first. Men move one square diagonally forward and capture '+(international?'forward and backward.':'forward only.')
 paragraphs[1].textContent='Captures and follow-up jumps are mandatory. '+(international?'Choose a sequence that captures the most pieces. Captured pieces block the board until the turn ends.':'Choose any available capture sequence.')
 paragraphs[2].textContent='A man ending its turn on the far rank becomes a king. Kings '+(international?'move any distance diagonally and can land on any empty square beyond a captured piece up to the next obstacle.':'move one square diagonally in either direction and jump adjacent opponents.')
}
