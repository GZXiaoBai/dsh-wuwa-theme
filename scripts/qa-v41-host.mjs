// Run only with a temporary profile on an isolated test machine. The desktop
// scenario briefly opens a real native companion, then closes it in finally.
// QA_PLAYER=/path/to/playwright-core node scripts/qa-v41-host.mjs desktop /tmp/...
import {createRequire} from 'node:module'
import {readFileSync, writeFileSync, mkdirSync, realpathSync, existsSync, readdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {resolve, join} from 'node:path'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'

const [target,root]=process.argv.slice(2)
assert(['desktop','web'].includes(target)&&root)
const desktop=target==='desktop', sandbox=realpathSync(root)
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYER || 'playwright-core')
const profile=join(sandbox,desktop?'desktop/application':'chromium')
const pkg=join(sandbox,target,'dsh','profiles',target,'node_modules/@local/dsh-theme-phoebe')
assert(existsSync(join(pkg,'package.json')),'Missing isolated Harness plugin')
const version=JSON.parse(readFileSync(join(pkg,'package.json'))).version
const tmp=join(sandbox,target,'tmp')
assert(existsSync(tmp),'Set TMPDIR for the isolated Host under <target>/tmp')
const port=Number(readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0])
assert(Number.isSafeInteger(port)&&port>1024&&port<=65535)
const dir=resolve(fileURLToPath(new URL('../output/v41/host',import.meta.url)))
mkdirSync(dir,{recursive:true})
const browser=await chromium.connectOverCDP('http://127.0.0.1:'+port)
const report={target,version,errors:[]}
const copies=()=>readdirSync(tmp).filter(x=>x.startsWith('QuintetPet-'))
function children(){
 const ids=new Set()
 for(const path of new Set([tmp,join(root,target,'tmp')])){
   const literal=path.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
   const matches=spawnSync('pgrep',['-f','^'+literal+'/QuintetPet-[^/]+/QuintetPet[.]app/Contents/MacOS/QuintetPet --dsh-linked([[:space:]]|$)'],{encoding:'utf8'})
   if(matches.status===0)for(const line of matches.stdout.trim().split('\n'))ids.add(line)
   else assert.equal(matches.status,1,'Could not verify QA companion process')
 }
 return ids.size
}
try{
 const matches=browser.contexts()[0].pages().filter(p=>desktop?p.url()==='dsh-app://app/':/^http:\/\/127\.0\.0\.1:\d+\//.test(p.url()))
 assert.equal(matches.length,1,'Keep a single isolated page open')
 const p=matches[0]
 p.setDefaultTimeout(6500)
 const sleep=ms=>p.waitForTimeout(ms)
 const btn=(name,where=p)=>where.getByRole('button',{name,exact:typeof name==='string'})
 const screenshot=async name=>p.screenshot({path:join(dir,target+'-'+name+'.png'),scale:'css',animations:'disabled'})
 const status=p.locator('.dq-native')
 async function state(){
   await status.waitFor()
   return await status.evaluate(el=>el.dataset.link || el.querySelector('[data-link]')?.dataset.link)
 }
 async function appearance(){
   return (await status.locator('.dq-native-meta small').innerText()).trim()
 }
 p.on('pageerror',e=>report.errors.push(e.name))
 if(await p.locator('.dq-room').isVisible())await p.locator('.dq-header > button').click()
 await p.locator('.pb-picks [data-person=xixi]').click()
 await p.locator('body[data-pb-cast=xixi]').waitFor()
 await p.locator('.pb-switcher button').first().click()
 await p.locator('body[data-phoebe=sticker]').waitFor()
 await btn('值班室').click()
 await p.locator('.dq-header nav').getByText('主题工坊',{exact:true}).click()
 await status.waitFor()
 await status.scrollIntoViewIfNeeded()
 await sleep(400)
 report.initial=await state()
 assert.equal(copies().length,0,'Unexpected prior native launch copy')
 if(desktop){
   assert.equal(report.initial,'off')
   await btn('让桌宠出来').click()
   await p.locator('[data-quintet-pet-root] .qp-pick').waitFor()
   await sleep(240)
   const start=Date.now()
   try{
     await btn('开启系统桌宠',status).click()
     await p.waitForFunction(()=>document.querySelector('.dq-native[data-link="linked"], .dq-native [data-link="linked"]'),null,{timeout:8000})
     report.launchMs=Date.now()-start
     report.linked=await state()
     report.first=await appearance()
     report.windowPetWhileLinked=await p.locator('[data-quintet-pet-root]').count()
     report.processes=children()
     report.launchCopies=copies().length
     await screenshot('linked')
     await p.locator('.pb-switcher button').nth(report.first.includes('像素')?0:1).click()
     await p.waitForFunction(()=>document.querySelector('.dq-native-meta small')?.textContent.includes('像素'),null,{timeout:3200})
     await sleep(150)
     report.changed=await appearance()
     await screenshot('changed')
     await p.locator('.pb-picks [data-person=nuo]').click()
     await p.waitForFunction(()=>document.querySelector('.dq-native-meta small')?.textContent.includes('弗糯糯'),null,{timeout:3800})
     report.character=await appearance()
     await screenshot('role')
   }finally{
     const stop=btn(/关闭系统桌宠|收起系统桌宠|停止系统桌宠/,status).first()
     if(await stop.isVisible())await stop.click()
     for(let i=0;i<24;i++){
       if(await state()==='off'&&!copies().length&&!children())break
       await sleep(200)
     }
   }
   report.end=await state()
   report.left=children()
   report.copies=copies().length
   await p.locator('[data-quintet-pet-root] .qp-pick').waitFor()
   report.windowPetResumed=await p.locator('[data-quintet-pet-root]').count()
   await screenshot('off')
   await btn('收起桌宠',p.locator('.dq-studio-pet')).click()
   await p.locator('[data-quintet-pet-root]').waitFor({state:'detached'})
   assert.equal(report.windowPetWhileLinked,0)
   assert.equal(report.windowPetResumed,1)
   assert.equal(report.processes,1)
   assert.equal(report.launchCopies,1)
   assert.match(report.first,/西西.*手帐/)
   assert.match(report.changed,/西西.*像素/)
   assert.match(report.character,/弗糯糯.*像素/)
   assert.equal(report.left,0)
   assert.equal(report.copies,0)
   assert.equal(report.end,'off')
 }else{
   await screenshot('unsupported')
   assert.equal(report.initial,'unsupported')
   assert.equal(await btn('开启系统桌宠',status).count(),0)
   // Exercise our own read-only endpoint in the sandbox. Localhost web
   // clients must still be refused, even though the DSH account is owner.
   const endpoint=new URL('/quintet-pet/next',p.url())
   const check=await p.request.post(endpoint.toString(),{data:{
      type:'client-request',rpcId:'theme-qa-check',method:'next',
      payload:{client:'sandbox-roundtrip-test'}
   }})
   const packet=await check.json()
   report.webRPC=packet.result?.error?.code
   assert.equal(report.webRPC,'quintet/forbidden')
   assert.equal(copies().length,0)
   assert.equal(children(),0)
 }
 assert.deepEqual(report.errors,[])
 report.passed=true
}finally{
 console.log(report)
 writeFileSync(join(dir,target+'-link.json'),JSON.stringify(report,null,2)+'\n')
 await browser.close()
}
