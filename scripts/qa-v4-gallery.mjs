// Exercise an isolated, already running Harness only. Start on the new session
// screen with no focus timer. Never use a normal personal browser/profile.
// Usage: QA_PLAYER=/path/to/playwright-core node scripts/qa-v4-gallery.mjs desktop /tmp/my-sandbox
// sandbox/{desktop/application,chromium}/DevToolsActivePort must belong to test instances.
import {createRequire} from 'node:module'
import {readFileSync, writeFileSync, mkdirSync, realpathSync, existsSync} from 'node:fs'
import {resolve, join} from 'node:path'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {cast,styles} from '../catalog.js'

const [target, root, series='v4'] = process.argv.slice(2)
assert(['desktop','web'].includes(target)&&root&&['v3','v4','preview'].includes(series))
const desktop=target==='desktop', sandbox=realpathSync(root)
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYER || 'playwright-core')
const profile=join(sandbox,desktop?'desktop/application':'chromium')
assert(existsSync(join(sandbox,target,'dsh','profiles',target,'package.json')), 'Missing isolated DSH_HOME')
const port=Number(readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0])
assert(Number.isSafeInteger(port)&&port>1024&&port<=65535)
const storage=resolve(fileURLToPath(new URL('../output/v4',import.meta.url)))
const saveDir=join(storage,series==='preview'?'host/previews'+(desktop?'-desktop':''):series==='v3'?'host':desktop?'screens':'host/screens-web')
mkdirSync(saveDir,{recursive:true})
const browser=await chromium.connectOverCDP('http://127.0.0.1:'+port)
const result={target,series,errors:[],cases:[]}
const count=series==='v3'?6:8
const prefix=series==='v3'?'v3-'+target+'-':''
const file=join(storage,'host',series+'-'+target+'-matrix.json')
mkdirSync(join(storage,'host'),{recursive:true})
const record=()=>writeFileSync(file,JSON.stringify(result,null,2)+'\n')
try{
 const pages=browser.contexts()[0].pages().filter(p=>desktop?p.url()==='dsh-app://app/':/^http:\/\/127\.0\.0\.1:\d+\//.test(p.url()))
 assert.equal(pages.length,1,'Keep one isolated QA page open')
 const page=pages[0]
 page.setDefaultTimeout(8200)
 page.on('pageerror',()=>result.errors.push('pageerror'))
 page.on('response',r=>{if(r.status()>=400&&r.url().includes('dsh-theme-phoebe'))result.errors.push('asset '+r.status())})
 const exact=(name)=>page.getByRole('button',{name,exact:true})
 const room=page.locator('.dq-room'), home=page.locator('.pb-hero img')
 if(await room.isVisible())await page.locator('.dq-header > button').click()
 if(!await home.isVisible())await exact('新建会话').last().click()
 await home.waitFor()
 const roles=await page.locator('.pb-picks .pb-thumb').evaluateAll(xs=>xs.map(x=>x.dataset.person))
 assert.equal(roles.length,count,'Please enable rich sidebar and exit focus before capturing')
 if(series==='v4')assert.deepEqual(roles.slice().sort(),cast.slice().sort())
 const homeMode=await page.locator('body').evaluate(x=>x.dataset)
 const choose=async(role,style,mode)=>{
  await page.emulateMedia({colorScheme:mode})
  await page.waitForFunction(m=>document.documentElement.style.colorScheme===m,mode)
  const button=page.locator('.pb-picks button').filter({has:page.locator('[data-person="'+role+'"]')})
  const look=page.locator('.pb-switcher button').nth(styles.indexOf(style))
  for (const b of [button,look]){
   if(await b.getAttribute('aria-pressed')!=='true')await b.click()
   await page.locator('.pb-picks button:enabled').first().waitFor()
  }
  await page.waitForFunction(([r,s])=>document.body.dataset.pbCast===r && document.body.dataset.phoebe===s,[role,style])
 }
 const capture=async(role,style,mode,isRoom)=>{
   const lookup=(isRoom?'.dq-team':'.pb-hero')+'[data-person="'+role+'"] img'
   await page.locator(lookup).waitFor()
   await page.mouse.move(1,1)
   await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('.pb-art img')].filter(n=>n.offsetWidth).map(x=>x.decode()))
   })
   await page.waitForTimeout(250)
   const data=await page.evaluate(sel=>{
     const img=document.querySelector(sel), rect=img.getBoundingClientRect()
     return {width:innerWidth,height:innerHeight,scheme:document.documentElement.style.colorScheme,
      source:img.getAttribute('src').split('/').at(-1),imageSize:[img.naturalWidth,img.naturalHeight],
      visible:rect.width>0&&rect.height>0&&rect.top>=-1&&rect.left>=-1&&rect.right<=innerWidth+1&&rect.bottom<=innerHeight+1,
      brokenImages:[...document.querySelectorAll('.pb-art img')].filter(x=>x.hidden||!x.naturalWidth).length,
      overflow:Math.max(document.documentElement.scrollWidth-innerWidth,document.body.scrollWidth-innerWidth)}
   },lookup)
   const name=prefix+(isRoom?'room-':'')+[role,style,mode].join('-')+'.png'
   await page.screenshot({path:join(saveDir,name),scale:'css',animations:'disabled'})
   result.cases.push({name,...data});record()
   assert.equal(data.scheme,mode)
   assert.ok(data.source.startsWith(role+'-'+style+'-'),name)
   assert.ok(data.visible&&!data.brokenImages&&data.overflow<=1, name+' '+JSON.stringify(data))
 }
 const cases=series==='v3'?[['quartet','pixel','dark'],['phoebe','sticker','light']]:(series==='preview'?['xixi','quintet']:roles).flatMap(r=>styles.flatMap(s=>['light','dark'].map(m=>[r,s,m])))
 for(const [role,style,mode] of cases){
    await choose(role,style,mode)
    await capture(role,style,mode,false)
    await exact('值班室').click()
    await room.waitFor()
    await page.locator('.dq-header nav').getByText('值班台',{exact:true}).click()
    await capture(role,style,mode,true)
    await page.locator('.dq-header > button').click()
    await home.waitFor()
    console.log(target,role,style,mode,result.cases.length)
 }
 await choose(homeMode.pbCast,homeMode.phoebe,'light')
 await page.emulateMedia({colorScheme:null})
 assert.equal(result.cases.length,cases.length*2)
 assert.deepEqual(result.errors,[])
}finally{
 record()
 await browser.close()
}
