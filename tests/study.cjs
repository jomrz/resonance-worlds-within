// Node 20+ and Chrome or Edge. Set CHROME_PATH for a nonstandard install.
// Run from the repo root with node tests/study.cjs
const fs = require('node:fs')
const path = require('node:path')
const {spawn} = require('node:child_process')
const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'study-test-'))
const browser = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome','/usr/bin/chromium'].find(x => x && fs.existsSync(x))

// Only the local test server adds these probes to the game's module scope.
async function exercise() {
  const tick = () => new Promise(resolve => requestAnimationFrame(resolve))
  const check = (ok, name) => {
    if (!ok) throw Error(name+' at '+p.toArray())
    console.log('PASS '+name)
  }
  const home = $('home'), act = $('action')
  const pointer = (el,type,id,x,y) => el.dispatchEvent(new PointerEvent('pointer'+type,
    {bubbles:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y,buttons:1}))
  const box = joy.getBoundingClientRect()
  const press = () => pointer(joy,'down',1,box.left+box.width/2,box.top+3)
  await tick()
  check(home.textContent==='To doorway' && act.textContent==='Look','nook controls')
  const start = yaw
  press()
  pointer(cv,'down',2,120,150)
  pointer(cv,'move',2,180,160)
  check(yaw!==start && move.length()>0,'drag while steering')
  pointer(window,'cancel',2)
  check(!drag && stick===1,'cancel drag independently')
  pointer(window,'up',1)
  check(stick===null && !move.length(),'release stick')
  press()
  pointer(window,'cancel',1)
  check(stick===null && !move.length() && !$('nub').style.transform,'cancel stick')
  for (const looking of [false,true]) {
    if (looking) {
      p.set(-11.65,level,34)
      await tick()
      act.click()
      await tick()
      check(viewing && act.textContent==='Back','enter Look')
      act.click()
      await tick()
      check(!viewing && act.textContent==='Look','Back from Look')
      act.click()
      await tick()
      check(viewing,'reenter Look')
    }
    press()
    home.click()
    await tick()
    check(!viewing && Math.hypot(p.x+12.36,p.y-4.1,p.z-27)<.01 && Math.abs(yaw)<.01 &&
      stick===null && !move.length(),'doorway from '+(looking?'Look':'standing'))
    check(home.textContent==='Reset','ramp control')
    home.click()
    await tick()
    check(Math.hypot(p.x-.76,p.y,p.z-3.86)<.01,'study reset')
  }
  for(let i=0;i<3;i++){
    const before=$('quality').textContent
    $('quality').click()
    await tick()
    check(before!==$('quality').textContent && Math.hypot(p.x-.76,p.y,p.z-3.86)<.01,'quality '+$('quality').textContent)
  }
}
function monitor(){
  const log=[]
  window.result = error => fetch('/result',{method:'POST',body:JSON.stringify({log,error:String(error||'')})})
  console.log = msg => log.push(String(msg))
  console.error = (...args) => result(args.join(' '))
  window.onerror = (msg,file,line) => result(msg+' '+file+' '+line)
  window.onunhandledrejection = e => result(e.reason)
}
const server = require('node:http').createServer((req,res)=>{
  const name = req.url.split('?')[0].slice(1)
  if(name==='result' && req.method==='POST'){
    let data=''
    req.on('data',chunk=>data+=chunk)
    req.on('end',()=>{
      res.end()
      const {log,error}=JSON.parse(data)
      console.log(log.join('\n'))
      finish(error)
    })
    return
  }
  const file=path.join('dist',name)
  if(!/^[\w-]+(?:\.\w+)+$/.test(name)||!fs.existsSync(file)){
    res.writeHead(404).end()
    return
  }
  let body=fs.readFileSync(file)
  if(name==='study.js' && process.env.BASELINE)
    body=require('node:child_process').execFileSync('git',['show','HEAD:dist/study.js'])
  if(name==='study.html') body=body.toString().replace('<title>', '<script>('+monitor+')()</script><title>')
  if(name==='study.js') body=body.toString().replace("$('load').remove();requestAnimationFrame(frame)",match=>
    match+';('+exercise+')().then(()=>window.result(),window.result)')
  res.setHeader('Content-Type',({js:'text/javascript',html:'text/html'})[name.split('.').pop()]||'application/octet-stream')
  res.end(body)
})
let child,done=false
const timeout=setTimeout(()=>finish('Timed out waiting for study'),90000)
function finish(error){
  if(done)return
  done=true
  clearTimeout(timeout)
  if(error){console.error(error);process.exitCode=1}
  child?.kill()
  server.close()
  server.closeAllConnections()
}
server.listen(0,'127.0.0.1',()=>{
  if(!browser)return finish('Set CHROME_PATH')
  child=spawn(browser,['--headless','--no-first-run','--disable-background-networking',
    '--enable-unsafe-swiftshader','--window-size=410,850','--user-data-dir='+dir,
    'http://127.0.0.1:'+server.address().port+'/study.html?window=1&quality=light'],
    {stdio:'ignore',windowsHide:true})
  child.on('error',finish)
  child.on('exit',()=>{finish('Browser exited early')
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:5})})
})
