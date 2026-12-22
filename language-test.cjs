const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const script=fs.readFileSync(__dirname+'/js/language.js','utf8')
const saved=new Map()
function load(){
 const buttons=[]
 let notify
 const item=()=>({nodeType:1,childNodes:[],attrs:{},matches:()=>false,closest:()=>false,
  setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},hasAttribute(k){return k in this.attrs}})
 const group={...item(),append:b=>buttons.push(b)}
 const root=item()
 const text=(data,parentElement=root)=>({data,parentElement,nodeType:3})
 root.setAttribute('title','Board size')
 const original=text('New game')
 const chat=text('White wins!',{closest:q=>q==='#messages',tagName:'DIV'})
 root.childNodes.push(original,chat)
 const ctx={window:{addEventListener(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
  document:{documentElement:root,createElement:item,querySelectorAll:()=>[group]},
  MutationObserver:class{constructor(fn){notify=fn}observe(){}disconnect(){}}}
 vm.runInNewContext(script,ctx)
 function add(value){
  const node=text(value)
  root.childNodes.push(node)
  notify([{type:'childList',addedNodes:[node]}])
  return node
 }
 return {buttons,root,chat,original,add}
}
const {buttons,root,chat,original,add}=load()
assert.equal(original.data,'Neue Partie')
assert.equal(add('Next game').data,'Nächste Partie')
assert.equal(add('End game').data,'Spiel beenden')
assert.equal(add('You won!').data,'Du hast gewonnen!')
assert.equal(add('You lost!').data,'Du hast verloren!')
assert.equal(root.attrs.title,'Spielfeldgröße')
assert.equal(chat.data,'White wins!')
const result=add('White wins!')
assert.equal(result.data,'Weiß gewinnt!')
assert.equal(add('Your turn.').data,'Du bist am Zug.')
assert.equal(add('German checkers · 8×8').data,'Deutsche Dame · 8×8')
assert.equal(add('Game chat').data,'Partiechat')
assert.equal(add('Training in progress').data,'Training läuft')
buttons[1].onclick()
assert.equal(result.data,'White wins!')
assert.equal(root.attrs.title,'Board size')
assert.equal(load().original.data,'New game')
buttons[0].onclick()
assert.equal(load().original.data,'Neue Partie')
console.log('DE/EN switch, updates, chat and persistence OK')
