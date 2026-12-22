const assert=require('node:assert/strict'),fs=require('node:fs')
module.exports=async(base,temp)=>{
 const call=async(action,token,extra={})=>{
  const res=await fetch(base+'online/api.php',{method:'POST',headers:{'X-Dame':'1','Content-Type':'application/json'},
   body:JSON.stringify({action,token:token.repeat(64),...extra})})
  assert.equal(res.status,200)
  return res.json()
 }
 const check=async(user,online,active,waiting,id,seat)=>{
  const data=await call('presence',user,{id,player:seat?.repeat(64)})
  assert.deepEqual(data,{online,active,waiting})
 }
 await check('1',1,0,0)
 await check('1',1,0,0)
 const create=async()=> (await call('create','a',{public:true,v:'de'})).id
 const id=await create(),other=await create()
 await check('1',1,0,1,id,'a')
 await check('1',1,0,1,other,'a')
 await call('cancel','a',{id:other})
 await check('2',2,0,1)
 await call('join','b',{id})
 await check('2',2,0,0,id,'c')
 await check('2',2,1,0,id,'b')
 await check('1',2,1,0)
 const path=temp+'/presence.json'
 const data=JSON.parse(fs.readFileSync(path))
 data.users[data.rooms[id].red[0]]=data.rooms[id].red[1]=Math.floor(Date.now()/1000)-30
 fs.writeFileSync(path,JSON.stringify(data))
 await check('1',1,0,0)
 await check('2',2,1,0,id,'b')
 await call('resign','b',{id})
 await check('1',2,0,0)
 console.log('Presence counts OK')
}
