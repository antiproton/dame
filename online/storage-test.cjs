// Exercise default storage in an isolated installation, never against live games.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {spawn,execFileSync}=require('node:child_process')
const php=process.env.PHP_BIN||'php'
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'dame-storage-'))
const root=path.join(tmp,'site'),data=path.join(root,'data')
const env={...process.env,DAME_DATA_DIR:'',TMPDIR:tmp,TMP:tmp,TEMP:tmp}
fs.mkdirSync(data,{recursive:true})
for(const name of ['config.php','online','data/.htaccess'])fs.cpSync(path.join(__dirname,'..',name),path.join(root,name),{recursive:true})
const legacy=execFileSync(php,['-n','-r',`
 require 'online/rules.php';
 $dir=sys_get_temp_dir().'/dame-'.substr(hash('sha256',realpath('online')),0,20);
 mkdir($dir,0700);touch("$dir/games.lock");
 $game=initialGame('de');
 $game['white']=hash('sha256',str_repeat('a',64));
 $game['red']=hash('sha256',str_repeat('b',64));
 $game['chat']=[['side'=>1,'text'=>'test message']];
 $game['chatRev']=1;
 $file=$dir.'/'.str_repeat('c',32).'.json';
 file_put_contents($file,json_encode($game));touch($file,time()-900);echo $file;
`],{env,cwd:root}).toString()
const server=spawn(php,['-n','-S','127.0.0.1:18847','-t',root],{env,stdio:['ignore','ignore','pipe']})
async function run(){
 await new Promise((ok,no)=>{server.stderr.on('data',d=>{if(d.toString().includes('started'))ok()});server.once('exit',()=>no(Error('server failed')))})
 const base='http://127.0.0.1:18847/',id='c'.repeat(32)
 async function api(action,extra={}){
  const res=await fetch(base+'online/api.php',{method:'POST',headers:{'X-Dame':'1'},body:JSON.stringify({action,id,token:'a'.repeat(64),...extra})})
  assert.equal(res.status,200)
  return res.json()
 }
 const game=await api('state'),file=path.join(data,id+'.json.php')
 assert.equal(game.chat[0].text,'test message')
 assert.equal(fs.statSync(file).mtimeMs,fs.statSync(legacy).mtimeMs)
 await api('chat',{text:'hello'})
 assert.equal(fs.statSync(file).mtimeMs,fs.statSync(legacy).mtimeMs)
 await api('move',{move:game.legal[0],rev:game.rev})
 assert.equal((await api('state')).chat.length,2)
 await api('presence')
 for(const name of [id+'.json.php','presence.json.php']){
  const res=await fetch(base+'data/'+name)
  assert.equal(res.status,403)
  assert.equal(await res.text(),'')
 }
 const past=new Date(Date.now()-3700000)
 fs.utimesSync(file,past,past)
 execFileSync(php,['-n','online/cleanup.php'],{cwd:root,env})
 assert(!fs.existsSync(file))
 await api('list')
 assert(!fs.existsSync(file))
 console.log('Migration, chat, access protection and cleanup OK')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.kill();server.once('close',()=>fs.rmSync(tmp,{recursive:true,force:true}))})
