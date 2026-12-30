// Change display text only. Game state, chat content and server messages stay intact.
(()=>{
'use strict'
const german={
  "Players online": "Spieler online",
  "Home": "Startseite",
  "Choose how to play": "Spielmodus wählen",
  "Three variants. One board.": "Drei Varianten. Ein Brett.",
  "Play online, challenge a bot or watch two bots compete.": "Spiele online, fordere einen Bot heraus oder beobachte zwei Bots im Duell.",
  "Watch two bots play. Set the difficulty and move speed.": "Lass zwei Bots spielen. Bestimme Spielstärke und Zugtempo.",
  "Play White against the bot at one of three difficulty levels.": "Spiele mit Weiß gegen den Bot in einer von drei Spielstärken.",
  "Meet another player online with optional text, voice or video chat.": "Spiele online mit Text-, Sprach- oder Videochat nach Wahl.",
  "Watch game": "Partie ansehen",
  "Play against bot": "Gegen Bot spielen",
  "Offer a game": "Spiel anbieten",
  "Local": "Lokal",
  "Human vs Human": "Mensch vs Mensch",
  "Human vs Bot": "Mensch vs Bot",
  "Could not open chat for your opponent.": "Der Chat konnte beim Gegner nicht geöffnet werden.",
  "Choose chat": "Chat auswählen",
  "Text chat": "Textchat",
  "Call mode": "Anrufart",
  "Call now": "Anrufen",
  "Switch mode": "Wechseln",
  "Calls \u00b7 Test": "Anrufe · Test",
  "Voice chat": "Sprachchat",
  "Video chat": "Videochat",
  "Accept": "Annehmen",
  "Decline": "Ablehnen",
  "Play audio": "Ton abspielen",
  "Mute": "Stummschalten",
  "Unmute": "Mikrofon an",
  "Hang up": "Auflegen",
  "Voice call requested": "Anfrage für Sprachchat",
  "Video call requested": "Anfrage für Videochat",
  "Waiting for consent \u2026": "Warte auf Zustimmung …",
  "Connecting \u2026": "Verbindung wird aufgebaut …",
  "Voice call active": "Sprachchat aktiv",
  "Video call active": "Videochat aktiv",
  "Use HTTPS or localhost with WebRTC.": "Bitte HTTPS oder localhost mit WebRTC verwenden.",
  "Call ended.": "Anruf beendet.",
  "Call failed. Check permissions and network.": "Anruf fehlgeschlagen. Berechtigungen und Netzwerk prüfen.",
  "Direct connection. Your peer may see your IP address.": "Direktverbindung. Dein Gegenüber kann deine IP-Adresse sehen.",
  "Read aloud": "Vorlesen an",
  "Stop reading": "Vorlesen aus",
  "Speech unavailable": "Sprachausgabe nicht verfügbar",
  "Withdraw your offer before joining another game.": "Ziehe zuerst dein eigenes Angebot zurück, um einer anderen Partie beizutreten.",
  "Create online game offer": "Online-Spielangebot machen",
  "Open game offers": "Offene Spielangebote",
  "Matching offers start automatically. The first player plays White, the second Red.": "Bei gleicher Variante startet die Partie automatisch. Wer zuerst anbietet, spielt Weiß, der zweite Spieler Rot.",
  "Publish offer": "Angebot veröffentlichen",
  "Resume online game": "Online-Partie fortsetzen",
  "Back to home": "Zur Startseite",
  "No open offers.": "Keine offenen Spielangebote.",
  "Offer published. Waiting for Red …": "Angebot veröffentlicht. Warten auf Rot …",
  "Unable to connect. Please try again.": "Keine Verbindung. Bitte erneut versuchen.",
  "Cancel": "Abbrechen",
  "Close": "Schließen",
  "Next game": "Nächste Partie",
  "End game": "Spiel beenden",
  "You won!": "Du hast gewonnen!",
  "You lost!": "Du hast verloren!",
  "Waiting for your opponent to accept.": "Warte auf die Zustimmung deines Gegners.",
  "Your opponent wants another game.": "Dein Gegner möchte eine weitere Partie spielen.",
  "Your opponent left the table.": "Dein Gegner hat den Tisch verlassen.",
  "Accept rematch": "Revanche annehmen",
  "Waiting …": "Warten …",
  "Connection lost. Please try again.": "Verbindung unterbrochen. Bitte erneut versuchen.",
  "/20 · Validation": "/20 · Kontrolle",
  "80 turns": "80 Halbzüge",
  "80 turns without a capture or promotion.": "80 Halbzüge ohne Schlag oder Beförderung.",
  "95% interval": "95 %-Intervall",
  "A is the fixed 1.4.0 reference at depth 3 (1,500 internal Elo). B adds positional and endgame evaluation. R plays random moves.": "A ist die feste Referenz aus Dame 1.4.0 auf Stufe Mittel (Tiefe 3, 1.500 interne Elo). B bewertet zusätzlich Zentrum, Grundreihe, Deckung und im Endspiel den Weg zur Dame und den Abstand zum Gegner. R zieht zufällig. Die Ergebnisse messen die Leistung gegen den gewählten Gegner.",
  "A man ending its turn on the far rank becomes a king. Kings": "Wer den Zug am gegnerischen Rand beendet, wird Dame. Damen",
  "A man reaching the far rank becomes a king and ends its turn. Kings move any distance diagonally and land immediately beyond a captured piece.": "Am gegenüberliegenden Rand wird der Stein zur Dame. Der Zug endet dort. Damen ziehen diagonal beliebig weit und landen beim Schlagen direkt hinter dem übersprungenen Stein.",
  "A player with no legal move loses. House rules for all variants: The game is drawn if only two opposing kings remain and neither can capture, if the same position occurs three times with the same side to move, or after 80 turns without a capture or promotion.": "Wer keinen Zug mehr hat, verliert. Hausregel für alle Varianten: Bleibt auf jeder Seite nur eine Dame und kann keine der beiden sofort schlagen, endet die Partie remis. Dreimal dieselbe Stellung mit gleicher Zugfarbe oder 80 Halbzüge ohne Schlag oder Beförderung ergeben ein Remis.",
  "Activate model": "Modell aktivieren",
  "Activation failed.": "Aktivierung fehlgeschlagen.",
  "Active games": "Aktive Partien",
  "Advancement": "Vormarsch",
  "Allow local storage for this site.": "Bitte den lokalen Browserspeicher für diese Seite erlauben.",
  "Applies to both colors on Medium and Hard after reloading the game. Benchmark weights stay fixed.": "Gilt ab dem nächsten Laden für beide Farben auf Mittel und Schwer. Der Benchmark behält seine festen Vergleichswerte.",
  "Avg. ms / turn": "Ø ms / Zug",
  "Avg. nodes / turn": "Ø Knoten / Zug",
  "Back rank": "Grundreihe",
  "Back to Dame": "Zurück zu Dame",
  "Back to local game": "Zurück zum lokalen Spiel",
  "Board size": "Spielfeldgröße",
  "Bot 1 plays white": "Bot 1 weiß",
  "Bot benchmark": "Bot-Benchmark",
  "Bot is thinking …": "Bot berechnet den nächsten Zug …",
  "Bot training": "Bot-Training",
  "Both seats are taken. Reopen this game in your original browser.": "Beide Plätze sind belegt. Öffne die Partie im ursprünglichen Browser.",
  "Browser storage unavailable. Reloading will clear this game.": "Browser-Speicher nicht verfügbar. Die Partie bleibt nur bis zum Neuladen erhalten.",
  "Calculation failed": "Berechnung fehlgeschlagen",
  "Calculation interrupted. Progress retained.": "Berechnung unterbrochen. Der letzte Stand bleibt erhalten.",
  "Capture required": "Schlagpflicht",
  "Capture required. Select a highlighted piece.": "Schlagpflicht – wähle einen markierten Stein.",
  "Captures": "Geschlagen",
  "Captures and follow-up jumps are mandatory.": "Schlagen und Weiterschlagen sind Pflicht.",
  "Captures are mandatory. Choose any available capture, then keep jumping with the same piece until no further capture is possible.": "Schlagen ist Pflicht. Bei mehreren Möglichkeiten wählst du frei. Kann derselbe Stein weiterschlagen, muss er das tun.",
  "Center": "Zentrum",
  "Chat is only available during the game.": "Chat nur während der Partie möglich.",
  "Check settings": "Einstellungen prüfen",
  "Choose a highlighted square.": "Wähle ein markiertes Zielfeld.",
  "Choose a sequence that captures the most pieces. Captured pieces block the board until the turn ends.": "Wähle die Folge mit den meisten geschlagenen Steinen. Geschlagene Steine blockieren bis zum Zugende.",
  "Choose any available capture sequence.": "Bei mehreren Schlagfolgen wählst du frei.",
  "Complete": "Abgeschlossen",
  "Connection lost. Retrying in": "Verbindung unterbrochen. Neuer Versuch in",
  "Continue capturing with the same piece.": "Mit demselben Stein weiterschlagen.",
  "Could not create game. Please try again.": "Erstellen fehlgeschlagen. Bitte erneut versuchen.",
  "Could not save your seat. Keep this page open.": "Spielerplatz konnte nicht gespeichert werden. Diese Seite geöffnet lassen.",
  "Could not save. Export JSON.": "Speicherung fehlgeschlagen. Bitte JSON sichern.",
  "Could not start training.": "Training konnte nicht gestartet werden.",
  "Create public game": "Öffentlich anbieten",
  "Created by ChatGPT and Dr. R. Urban": "Erstellt von ChatGPT mit Dr. R. Urban",
  "Default": "Standard",
  "Default model active": "Standardmodell aktiv",
  "Delivery unconfirmed. Check your connection.": "Versand nicht bestätigt. Bitte Verbindung prüfen.",
  "Depth for B": "Tiefe für B",
  "Difficulty": "Spielstärke",
  "Draw": "Remis",
  "Draw – 80 turns": "Remis – 80 Halbzüge",
  "Draw – King vs. king": "Remis – Dame gegen Dame",
  "Draw – Threefold repetition": "Remis – dreifache Wiederholung",
  "Draws": "Remis",
  "Each opening is played twice with colors reversed. A win scores one point and a draw scores half a point.": "Eine Eröffnung, zwei Partien mit Farbwechsel. Jeder Sieg zählt einen Punkt, jedes Remis einen halben.",
  "Each pair starts with six seeded moves. Statistics start on move seven. Nodes count search calls. The time limit applies to each decision by B, including follow-up jumps.": "Jeder Paar-Seed erzeugt sechs zufällige Halbzüge. Beide Partien beginnen mit derselben Zugfolge. Die Statistik zählt ab dem siebten Halbzug, einschließlich aller Sprünge pro Zug. Knoten sind Aufrufe der Suchfunktion. Das optionale Zeitbudget gilt pro Entscheidung für B, auch bei Folgesprüngen.",
  "Each round uses 20 test games and 20 validation games on Medium. The new weight must score over 50% in both sets.": "Je Runde 20 Testpartien und 20 weitere zur Kontrolle auf Stufe Mittel. Nur bei mehr als 50 % der Punkte in beiden Gruppen wird die Änderung übernommen.",
  "Easy": "Leicht",
  "Elo difference (1 vs. 2)": "Elo-Differenz 1 gegenüber 2",
  "Elo difference = 400 × log₁₀(p / (1 − p)), where p is the score fraction. The 95% Hoeffding interval assumes independent pairs and a fixed sample size. Interim estimates are provisional. A perfect or zero score has no finite Elo estimate.": "Elo-Differenz = 400 × log₁₀(p / (1 − p)) für die Punktequote p. Die 95-%-Grenzen nutzen die Hoeffding-Ungleichung für unabhängige Paare bei festem Stichprobenumfang. Bei Zwischenständen sind sie nur eine Orientierung. Eine reine Sieg- oder Niederlagenserie liefert keinen endlichen Elo-Wert.",
  "Elo estimates appear after the first pair.": "Elo-Auswertung nach dem ersten Paar.",
  "Endgame pressure": "Endspieldruck",
  "English": "Englisch",
  "English checkers": "Englische Dame",
  "Enter 1 to": "Bitte 1 bis",
  "Enter a message.": "Bitte Text eingeben.",
  "Export JSON": "JSON speichern",
  "Fast": "Schnell",
  "Feature": "Bewertung",
  "Finished": "Beendet",
  "Game": "Partie",
  "Game chat": "Partiechat",
  "Game deleted due to inactivity.": "Partie wegen Inaktivität gelöscht.",
  "Game mode": "Spielmodus",
  "Game not found or expired.": "Partie nicht gefunden oder abgelaufen.",
  "Game paused": "Partie pausiert",
  "Game rules": "Unsere Spielregeln",
  "Game storage unavailable.": "Partiespeicher nicht verfügbar.",
  "Game summary": "Partieübersicht",
  "Games": "Partien",
  "Games (40 to": "Partien (40 bis",
  "German": "Deutsch",
  "German checkers": "Deutsche Dame",
  "Got it": "Verstanden",
  "Hard": "Schwer",
  "Hello": "Hallo",
  "Host a game": "Eigene Partie anbieten",
  "How are results calculated?": "Wie wird gemessen?",
  "Human vs. Bot": "Mensch vs. Bot",
  "Human vs. Human": "Mensch vs. Mensch",
  "Illegal move.": "Ungültiger Zug.",
  "In-game model": "Modell im Spiel",
  "Internal Elo for": "Interne Elo für",
  "International draughts": "Internationale Dame",
  "Invalid invitation link.": "Ungültiger Einladungslink.",
  "Invalid link.": "Ungültiger Link.",
  "Invalid opening": "Ungültige Eröffnung",
  "Join": "Beitreten",
  "Join as Red": "Als Rot beitreten",
  "Join game": "Partie beitreten",
  "Join the game first.": "Zuerst beitreten.",
  "Keep capturing with the same piece.": "Mit derselben Figur weiterschlagen.",
  "Keep playing": "Weiterspielen",
  "Keep the tab open. Starting a new tournament replaces saved progress in this browser.": "Bis zu 50.000 Partien. Der letzte Stand bleibt lokal gespeichert, solange der Browser Speicher zulässt. Ein neues Turnier ersetzt ihn. Für lange Läufe das Fenster offen lassen.",
  "King centralization": "Dame im Zentrum",
  "Kings remaining": "Davon Damen",
  "Last move": "Letzter Zug",
  "Last move ·": "Letzter Zug ·",
  "Last move:": "Letzter Zug:",
  "Last round": "Letzte Runde",
  "Local game": "Lokales Spiel",
  "Local storage failed. Save the JSON file.": "Lokale Speicherung fehlgeschlagen. Bitte JSON speichern.",
  "Looking for open games …": "Suche nach offenen Partien …",
  "Losses": "Niederlagen",
  "Maximum": "Maximal",
  "Medium": "Mittel",
  "Message": "Nachricht",
  "Messages": "Nachrichten",
  "Metric": "Messwert",
  "Missing player key.": "Spielerschlüssel fehlt.",
  "Move": "Zug",
  "Move history": "Zugverlauf",
  "Move speed": "Zugtempo",
  "Moves": "Züge",
  "Neither king can capture immediately.": "Keine der beiden Damen kann sofort schlagen.",
  "New game": "Neue Partie",
  "New run": "Neuer Lauf",
  "No game in progress.": "Keine laufende Partie.",
  "No games available right now.": "Derzeit keine freien Partien.",
  "No moves yet": "Noch keine Züge",
  "No open games yet. Start one!": "Noch keine offene Partie. Biete die erste an!",
  "Offer expired.": "Angebot abgelaufen.",
  "Online counts browser profiles. Active games have both players present.": "Online zählt Browserprofile. Aktiv sind Partien mit zwei anwesenden Spielern.",
  "Online game": "Online-Partie",
  "Open games": "Offene Partien",
  "Open seat": "Freier Platz",
  "Opponent": "Gegner",
  "Outsider": "Fremd",
  "POST required.": "POST erforderlich.",
  "Paired games, Bot 1 plays white first.": "Paarweise, zuerst Bot 1 weiß.",
  "Paused": "Pausiert",
  "Pausing after this pair": "Pause nach diesem Paar",
  "Pieces left": "Steine übrig",
  "Please wait a moment.": "Bitte kurz warten.",
  "Presence service at capacity.": "Anzeige ausgelastet.",
  "Previous model active": "Früheres Modell aktiv",
  "Progress": "Fortschritt",
  "Progress saved in this browser.": "Zwischenstand im Browser gespeichert.",
  "Promotion race": "Weg zur Dame",
  "Random": "Zufall",
  "Ready": "Bereit",
  "Red": "Rot",
  "Red first": "zuerst Rot",
  "Reference (1,500 Elo)": "Referenz (1.500 Elo)",
  "Reference (1.500 Elo)": "Referenz (1.500 Elo)",
  "Reset failed.": "Zurücksetzen fehlgeschlagen.",
  "Resign": "Aufgeben",
  "Resign this game?": "Partie aufgeben?",
  "Results": "Ergebnisse",
  "Resume": "Weiter",
  "Resume last game": "Letzte Partie öffnen",
  "Return using the same browser and site address. Your seat is linked to your browser data.": "Zum Weiterspielen denselben Browser und dieselbe Webadresse verwenden. Der Platz ist an die gespeicherten Browserdaten gebunden.",
  "Round": "Runde",
  "Rules": "Spielregeln",
  "Running": "Läuft",
  "Saved run unavailable.": "Gespeicherter Lauf nicht verfügbar.",
  "Score": "Punktequote",
  "Seed": "Startseed",
  "Select a white piece.": "Wähle einen weißen Stein.",
  "Send": "Senden",
  "Slow": "Langsam",
  "Sound off": "Ton aus",
  "Sound on": "Ton an",
  "Start tournament": "Turnier starten",
  "Start training": "Training starten",
  "Stop": "Stoppen",
  "Stopped": "Gestoppt",
  "Strategy": "Strategie",
  "Support": "Deckung",
  "Table": "Tisch",
  "Target": "Ziel",
  "The bot changes one weight at a time and plays against its previous model. Each opening is played with both colors.": "Der Bot verändert jeweils ein Gewicht und spielt gegen sein bisheriges Modell. Jede Eröffnung wird mit beiden Farben gespielt.",
  "The game has already started.": "Die Partie hat bereits begonnen.",
  "The game state has changed.": "Spielstand hat sich geändert.",
  "The same position occurred three times with the same side to move.": "Dieselbe Stellung trat dreimal mit derselben Zugfarbe auf.",
  "Time for B": "Zeit für B",
  "Timed results may vary by device.": "Mit Zeitlimit können Ergebnisse je nach Rechner abweichen.",
  "Timeouts": "Zeitlimits erreicht",
  "To move": "Am Zug",
  "Tournament": "Turnier",
  "Trained": "Gelernt",
  "Trained model active": "Gelerntes Modell aktiv",
  "Trained model · Medium and Hard": "Trainiertes Modell · Mittel und Schwer",
  "Training in progress": "Training läuft",
  "Training run": "Trainingslauf",
  "Undo": "Zurück",
  "Unknown variant.": "Unbekannte Variante.",
  "Unlimited": "Unbegrenzt",
  "Use defaults": "Standard nutzen",
  "Validation": "Kontrolle",
  "Variant": "Variante",
  "View board": "Brett ansehen",
  "Waiting for Red …": "Warten auf Rot …",
  "Waiting players": "Wartende Spieler",
  "White": "Weiß",
  "White first": "zuerst Weiß",
  "White starts at the bottom and moves first. Men move one square diagonally forward and capture": "Weiß beginnt unten. Einfache Steine ziehen ein Feld diagonal vorwärts und schlagen",
  "White starts at the bottom and moves first. Men move one square diagonally forward and capture by jumping forward.": "Weiß beginnt unten. Ein einfacher Stein zieht ein Feld schräg vorwärts und schlägt vorwärts durch Überspringen.",
  "Wins": "Siege",
  "Cancel game offer": "Spielangebot abbrechen",
  "Without a time limit, the same seed and settings reproduce the same moves.": "Gleicher Seed und gleiche Einstellungen ergeben dieselben Spielzüge ohne Zeitlimit.",
  "Worker unavailable": "Worker nicht verfügbar",
  "Wrong side to move": "Falsche Zugfarbe",
  "You": "Du",
  "You play Red. White moves first.": "Du spielst Rot. Weiß beginnt.",
  "Your turn · Capture required": "Du bist am Zug · Schlagpflicht",
  "Your turn.": "Du bist am Zug.",
  "accepted": "übernommen",
  "and": "und",
  "changes accepted": "Änderungen übernommen",
  "characters.": "Zeichen.",
  "for Red. Remaining pieces:": "für Rot. Übrig bleiben",
  "forward and backward.": "vorwärts und rückwärts.",
  "forward only.": "vorwärts.",
  "has no legal moves.": "kann nicht mehr ziehen.",
  "has no pieces left.": "hat keine Steine mehr.",
  "king": "Dame",
  "move any distance diagonally and can land on any empty square beyond a captured piece up to the next obstacle.": "ziehen diagonal beliebig weit und dürfen hinter dem Gegner auf jedem freien Feld bis zum nächsten Hindernis landen.",
  "move one square diagonally in either direction and jump adjacent opponents.": "ziehen ein Feld diagonal in beide Richtungen und überspringen direkt benachbarte Gegner.",
  "moves for White,": "Züge für Weiß,",
  "no finite estimate yet": "noch kein endlicher Wert",
  "pieces": "Steine",
  "points out of 20 each": "von je 20 Punkten",
  "red.": "rote Steine.",
  "rejected": "verworfen",
  "resigned.": "hat aufgegeben.",
  "seconds …": "Sekunden …",
  "to": "bis",
  "to move.": "ist am Zug.",
  "white and": "weiße und",
  "wins the game. This cannot be undone.": "gewinnt die Partie. Deine Entscheidung ist endgültig.",
  "wins!": "gewinnt!",
  "· 95% interval": "· 95 %-Intervall",
  "· Random": "· Zufall",
  "· Reference": "· Referenz",
  "· Strategy": "· Strategie"
}
const key='dame.language'
const fallback=window.dameConfig?.language==='en'?'en':'de'
let language=fallback
try{
 const saved=localStorage.getItem(key)
 if(saved==='en'||saved==='de')language=saved
}catch{}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const phrases=new RegExp('(?<![a-zA-Z])(?:'+Object.keys(german).sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?![a-zA-Z])','g')
function translate(text){
 return text.replace(phrases,phrase=>german[phrase])
  .replace(/(Partien \(40 bis )([\d,]+)/,(_,prefix,value)=>prefix+value.replaceAll(',','.'))
}
// Retain original strings across language changes, even for newly rendered results.
const originals=new WeakMap()
const attributes=['title','aria-label','placeholder']
function update(node,attr,current){
 if(!current||!/[A-Za-z]/.test(current))return
 const values=originals.get(node)||{}
 const old=values[attr]
 const source=old?.shown===current?old.source:current
 const shown=language==='de'?translate(source):source
 values[attr]={source,shown}
 originals.set(node,values)
 if(shown===current)return
 if(attr==='text')node.data=shown
 else node.setAttribute(attr,shown)
}
function visit(node){
 if(node.nodeType===3){
  const parent=node.parentElement
  if(!parent||parent.closest('script,style,[data-language]'))return
  if(parent.closest('#messages')&&parent.tagName!=='STRONG')return
  update(node,'text',node.data)
 }else if(node.nodeType===1&&!node.matches('script,style,[data-language]')){
  for(const name of attributes)if(node.hasAttribute(name))update(node,name,node.getAttribute(name))
  for(const child of node.childNodes)visit(child)
 }
}
const observer=new MutationObserver(records=>{
 observer.disconnect()
 for(const change of records){
  if(change.type==='childList'){
   for(const node of change.addedNodes)visit(node)
  }else visit(change.target)
 }
 watch()
})
function watch(){
 observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributeFilter:attributes})
}
const buttons=[]
function apply(next){
 observer.disconnect()
 language=next
 document.documentElement.lang=language
 for(const button of buttons)button.setAttribute('aria-pressed',String(button.lang===language))
 visit(document.documentElement)
 watch()
}
for(const group of document.querySelectorAll('[data-language]')){
 group.setAttribute('role','group')
 group.setAttribute('aria-label','Sprache / Language')
 for(const [code,label] of [['de','Deutsch'],['en','English']]){
  const button=document.createElement('button')
  button.type='button'
  button.textContent=code.toUpperCase()
  button.lang=code
  button.title=label
  button.setAttribute('aria-label',label)
  button.onclick=()=>{
   try{localStorage.setItem(key,code)}catch{}
   apply(code)
  }
  group.append(button)
  buttons.push(button)
 }
}
window.addEventListener('storage',e=>{
 if(e.key===key)apply(['de','en'].includes(e.newValue)?e.newValue:fallback)
})
apply(language)
})()
