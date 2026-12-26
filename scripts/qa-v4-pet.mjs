// Exercise an isolated, already running Harness only. Start on the new session
// screen with no focus timer or active pet. Never use a normal personal browser/profile.
// Usage: QA_PLAYER=/path/to/playwright-core node scripts/qa-v4-pet.mjs desktop /tmp/my-sandbox
// sandbox/{desktop/application,chromium}/DevToolsActivePort must belong to test instances.
import {createRequire} from 'node:module'
import {readFileSync, writeFileSync, mkdirSync, realpathSync, existsSync} from 'node:fs'
import {resolve, join} from 'node:path'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {cast,styles} from '../catalog.js'

const [target, root] = process.argv.slice(2)
assert(['desktop','web'].includes(target)&&root)
const desktop=target==='desktop', sandbox=realpathSync(root)
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYER || 'playwright-core')
const profile=join(sandbox,desktop?'desktop/application':'chromium')
assert(existsSync(join(sandbox,target,'dsh','profiles',target,'package.json')), 'Missing isolated DSH_HOME')
const port=Number(readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0])
assert(Number.isSafeInteger(port)&&port>1024&&port<=65535)
const storage=resolve(fileURLToPath(new URL('../output/v4',import.meta.url)))
const dir=join(storage,'host')
mkdirSync(dir,{recursive:true})
const browser=await chromium.connectOverCDP('http://127.0.0.1:'+port)
const report={target,errors:[]}
try {
 const pages=browser.contexts()[0].pages().filter(p=>desktop?p.url()==='dsh-app://app/':/^http:\/\/127\.0\.0\.1:\d+\//.test(p.url()))
 assert.equal(pages.length,1,'Keep a single isolated page open')
 const p=pages[0]
 p.setDefaultTimeout(8000)
 const sleep=n=>p.waitForTimeout(n), pet=p.locator('[data-quintet-pet-root]'), pick=pet.locator('.qp-pick')
 const btn=(name,root=p)=>root.getByRole('button',{name,exact:true})
 const shot=async name=>{
   await p.mouse.move(2,2)
   await p.evaluate(()=>Promise.all([...document.querySelectorAll('.pb-art img')].filter(n=>n.offsetWidth).map(x=>x.decode())))
   await p.screenshot({path:join(dir,target+'-pet'+name+'.png'),scale:'css'})
 }
 const open=async()=>{await btn('桌宠口袋',pet).click();await pet.locator('.qp-pocket').waitFor();await sleep(240)}
 const close=async()=>{await btn('关闭口袋',pet).click();await sleep(200)}
 const home=async()=>{
   if(await p.locator('.dq-room').isVisible())await p.locator('.dq-header > button').click()
   if(!await p.locator('.pb-hero').isVisible())await btn('新建会话').last().click()
   await p.locator('.pb-hero').waitFor()
 }
 const move=async(x,y)=>{
   const q=await pick.boundingBox()
   await p.mouse.move(q.x+q.width/2,q.y+q.height/2)
   await p.mouse.down()
   try{await p.mouse.move(x,y,{steps:12})}finally{await p.mouse.up()}
   await sleep(380);return pick.boundingBox()
 }
 p.on('pageerror',e=>{report.errors.push(e.name)})
 await home()
 report.initial=await pet.count();assert.equal(report.initial,0,'Pet must be off before this scenario')
 await p.locator('.pb-picks [data-person=xixi]').click()
 await sleep(450)
 await p.locator('.pb-switcher button').nth(desktop?0:1).click()
 await sleep(400)
 await btn('值班室').click()
 await p.locator('.dq-header nav').getByText('主题工坊',{exact:true}).click()
 await btn('让桌宠出来').click()
 await pick.waitFor()
 await btn('找回位置').click()
 await sleep(360);await home();await sleep(440)
 if(!desktop){
   report.send=[]
   for(const [width,height] of [[390,600],[390,844],[768,670],[1024,768],[1920,1080],[1280,550],[1280,820]]){
     await p.setViewportSize({width,height});await sleep(400)
     const reachable=await btn('发送消息').evaluate(el=>{
       const r=el.getBoundingClientRect()
       return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
     })
     report.send.push({width,height,reachable})
   }
   assert(report.send.every(x=>x.reachable),'pet overlaps native send')
 }
 report.start=await pick.boundingBox()
 await p.locator('[data-composer-input]').click()
 await pick.click()
 await pet.locator('.qp-speech').waitFor()
 report.pat=await pet.locator('.qp-speech').innerText()
 report.keepsFocus=await p.locator('[data-composer-input]').evaluate(e=>document.activeElement===e)
 await shot('')
 const pt=await pick.boundingBox()
 await p.mouse.move(pt.x+pt.width/2,pt.y+pt.height/2);await p.mouse.down()
 try{
   await sleep(670);report.held=await pick.boundingBox()
   assert(Math.abs(pt.x-report.held.x)<20&&Math.abs(pt.y-report.held.y)<20,'long press moved the pet')
 }finally{await p.mouse.up()}
 await sleep(140)
 report.hug=await pet.locator('.qp-speech').innerText()
 assert.notEqual(report.pat,report.hug)
 const a=await pick.boundingBox()
 await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down()
 try {
   report.bounds=[]
   for(const [x,y] of [[8,8],[1273,810]]){
     await p.mouse.move(x,y,{steps:10});await sleep(240)
     const bubble=await pet.locator('.qp-speech').boundingBox()
     report.bounds.push(bubble)
     assert(bubble&&bubble.x>=-1&&bubble.y>=-1&&bubble.x+bubble.width<=1281&&bubble.y+bubble.height<=821,'drag bubble overflow')
   }
 }finally{await p.mouse.up()}
 await sleep(400)
 report.center=await move(421,370)
 assert(Math.abs(report.center.x-report.start.x)>75)
 report.edge=await move(32,420)
 assert(report.edge.x<=20)
 await pick.press('ArrowRight')
 await sleep(420)
 report.nudged=await pick.boundingBox();assert(report.nudged.x>report.edge.x)
 await move(1140,402)
 await pick.click({button:'right'})
 await pet.locator('.qp-pocket').waitFor()
 await shot('-menu')
 await btn('喂小橘子',pet).click()
 await sleep(250);report.feed=await pet.locator('.qp-speech').innerText()
 await open()
 await btn('喊大家',pet).click()
 await pet.locator('[data-person=quintet] img').waitFor()
 await sleep(260)
 await shot('-party')
 await open()
 for (const name of ['菲比啾比','弗糯糯','小爱','娅娅','西西']){
   await btn('召唤'+name,pet).click();await sleep(230)
   assert((await pick.getAttribute('aria-label')).startsWith(name))
 }
 for(const [label,art] of [['手帐','sticker'],['像素','pixel']]){
   await btn(label,pet).click()
   await pet.locator('.qp-pet[data-art="'+art+'"]').waitFor()
 }
 await btn('跟随',pet).click()
 await btn('打个盹',pet).click();await sleep(300)
 assert.match(await pick.getAttribute('title'),/小憩/)
 await pick.click();await sleep(250);assert.doesNotMatch(await pick.getAttribute('title'),/小憩/)
 await open()
 if(!desktop){
   const request=p.waitForEvent('download')
   await btn('导出外观',pet).click()
   const dl=await request
   const data=JSON.parse(readFileSync(await dl.path(),'utf8'))
   assert.deepEqual(Object.keys(data).sort(),['character','size','style'])
   report.export=data
   await close()
   await p.setViewportSize({width:390,height:844});await sleep(350);await open()
   report.narrow=await pet.locator('.qp-pocket').boundingBox()
   assert(report.narrow.x>=0&&report.narrow.x+report.narrow.width<=391)
   await shot('-mobile')
   await p.setViewportSize({width:1280,height:820});await sleep(340);await open()
 }
 await btn('收起桌宠',pet).click()
 await pet.waitFor({state:'detached'})
 await sleep(380);report.end=await pet.count();assert.equal(report.end,0)
 assert.deepEqual(report.errors,[])
 report.passed=true
}finally{
 console.log(report)
 writeFileSync(join(dir,target+'-pet.json'),JSON.stringify(report,null,2)+'\n')
 await browser.close()
}
