// Render static release layouts from local art and the rc.5 capture. No desktop capture.
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import sharp from 'sharp'
const current=process.argv.includes('--rc1')
const {chromium}=createRequire(import.meta.url)(process.env.QA_PLAYER||'playwright-core')
const img=file=>'data:image/'+file.split('.').at(-1)+';base64,'+readFileSync(file).toString('base64')
const face=(id,key,mode='sticker')=>img('assets/'+(id==='phoebe'?'':id+'/')+mode+'/'+key+'.webp')
const cast=['phoebe','nuo','ai','yaya','xixi']
const colors=['#ffc44b','#81c8a2','#ff8fa4','#baa3fb','#ff9754']
const common=`*{box-sizing:border-box}body{margin:0;font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased;color:#183754}section{position:relative;width:1440px;overflow:hidden}b{font-weight:800}.mono{font-family:"SF Mono",Menlo,monospace;letter-spacing:2px;font-size:18px;font-weight:700}.star{position:absolute;clip-path:polygon(50% 0,61% 37%,100% 50%,61% 63%,50% 100%,39% 63%,0 50%,39% 37%);aspect-ratio:1;background:#ffb840}`
const stars=[[65,486,31],[579,78,24],[600,479,16],[541,410,28],[90,549,13],[1343,542,32],[633,450,53],[1350,52,51],[1375,302,18]]
const hero=`<style>
section{height:724px;background:radial-gradient(circle at 89% 28%,#cec6fe 0%,transparent 42%),radial-gradient(circle at 5% 80%,#ffdfa1 0%,transparent 44%),linear-gradient(115deg,#fff4e4 15%,#d5f4f1 60%,#b9d7fa)}
section::before{content:"";position:absolute;inset:0;background:radial-gradient(#33495a1a 1.4px,transparent 1.4px) 0 0/20px 20px}
.copy{position:absolute;left:76px;top:93px}
.eyebrow{display:flex;align-items:center;gap:18px;color:#1b4760}
.ver{color:white;background:#1a4664;padding:7px 13px;border-radius:10px}
h1{font-size:94px;font-weight:900;letter-spacing:-3px;line-height:1.14;margin:33px 0 8px}
h2{font-size:47px;letter-spacing:1px;line-height:1.3;margin:0;font-weight:780;color:#006962}
.os{margin-top:32px;font-size:23px;color:#425069;font-weight:600;display:flex;align-items:center;gap:12px}
.window{position:absolute;right:69px;top:84px;width:733px;border-radius:20px;box-shadow:0 18px 46px #57537740,0 0 0 2px #fff9;overflow:hidden;transform:rotate(1.5deg);background:white}
.title{padding:11px 18px;background:#fafafe;display:flex;gap:9px;align-items:center;border-bottom:1px solid #e3e0eb;color:#364763;font-size:15px}
.title i{width:12px;height:12px;border-radius:9px;background:#fc877b}.title i+i{background:#f2bf4a}.title i+i+i{background:#62c59e}.title b{margin-left:212px}
.window img{width:100%;display:block}
.cut{position:absolute;bottom:50px;width:247px;display:grid;place-items:end center}
.cut:before{content:"";position:absolute;bottom:0;width:190px;height:23px;border-radius:50%;background:#22375329;filter:blur(5px)}
.cut img{width:100%;filter:drop-shadow(0 5px 0 white) drop-shadow(0 -4px 0 white) drop-shadow(-4px 0 0 white) drop-shadow(4px 0 0 white) drop-shadow(0 12px 8px #3a3c6727)}
.line{position:absolute;bottom:0;display:flex;width:100%}.line i{height:10px;flex:1}
</style><section>
<div class="window"><div class="title"><i></i><i></i><i></i><b>DeepSeek Harness</b></div><img src="${img(current?'output/v411/final/desktop-linked.png':'output/v41/host/desktop-five.png')}"></div>
<div class="copy"><div class="eyebrow mono"><span class="ver">${current?'v4.1.1':'v4.1.0'}</span> ${current?'DSH v0.4.0-rc.1':'DEEPSEEK HARNESS'}</div><h1>鸣潮五重奏</h1><h2>系统桌宠 · 实时联动</h2><div class="os">一个插件　/　macOS + Windows</div></div>
${stars.map(([x,y,w],i)=>`<i class="star" style="left:${x}px;top:${y}px;width:${w}px;background:${['#f5a72b','#ffffff','#579fbd'][i%3]}"></i>`).join('')}
${cast.map((id,i)=>`<div class="cut" style="left:${84+253*i}px;transform:rotate(${[-5,3,-2,3,4][i]}deg)"><img src="${face(id,['typing','work0','mail','work2','work3'][i])}"></div>`).join('')}
<div class="line">${colors.map(c=>`<i style="background:${c}"></i>`).join('')}</div></section>`
const states=[['phoebe','typing','正在工作','菲比','任务正在运行'],['nuo','oops','需要检查','糯糯','失败结果未读'],['ai','ask','等待确认','小爱','需要你来决定'],['ai','mail','有新消息','小爱','收到未读结果'],['yaya','work2','专注计时','娅娅','跟随专注钟']]
const board=`<style>
section{height:406px;display:grid;gap:12px;grid-template-columns:repeat(5,1fr);background:#182039;padding:16px}
article{display:flex;flex-direction:column;align-items:center;position:relative;border:1px solid #ffffff18;overflow:hidden;border-radius:18px;color:#fcfbff;background:radial-gradient(ellipse at top,var(--light),transparent 72%),#242d4b}
article:before{position:absolute;top:0;left:30%;width:40%;height:5px;content:"";background:var(--tone);border-radius:0 0 8px 8px}
header{font-size:21px;color:var(--tone);font-weight:700;letter-spacing:3px;margin:21px 0 17px}
.row{height:182px;width:218px;position:relative}.row img{width:174px;position:absolute;left:8px;top:0;filter:drop-shadow(0 9px 5px #090e2166)}
.row img+img{width:86px;top:102px;left:auto;right:0;image-rendering:pixelated;background:#182039;border:3px solid var(--tone);border-radius:14px;padding:4px;filter:none}
strong{margin:21px auto 3px;font-size:31px}small{font-size:21px;color:#d8e0f8}
</style><section>${states.map(([id,k,label,role,sub],i)=>`<article style="--tone:${['#ffd979','#b2dfb9','#ffb5c8','#9ed5ff','#d3baff'][i]};--light:${colors[i]}29"><header>${role}</header><div class="row"><img src="${face(id,k)}"><img src="${face(id,k,'pixel')}"></div><strong>${label}</strong><small>${sub}</small></article>`).join('')}</section>`
const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:750},deviceScaleFactor:1.5})
 for(const [file,layout] of [['cover',hero],['states',board]]){
  if(current&&file==='states')continue
  await page.setContent('<meta charset=utf-8><style>'+common+'</style>'+layout)
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,img=>img.decode()))})
  const bytes=await page.locator('section').screenshot()
  await sharp(bytes).resize(1440).webp({quality:95}).toFile((current?'output/v411/':'output/v41/')+file+'.webp')
 }
}finally{await browser.close()}
