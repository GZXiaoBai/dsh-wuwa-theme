import {solo,cast,styles,period} from '../../catalog.js'
export const dayKey=(t=Date.now(),shift=0)=>{
  const d=new Date(t)
  d.setDate(d.getDate()+shift)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
export function assignment(p,state,now=Date.now()){
  if(p.rotation==='fixed'||!state.loaded)return p.character
  const today=dayKey(now)
  if(state.cover?.date===today&&state.cover.rotation===p.rotation&&solo.includes(state.cover.hero))return state.cover.hero
  const day=Date.parse(today)/86400000
  if(p.rotation==='daily')return solo[(day+state.offset)%4]
  const pool=state.heroes.length?state.heroes:solo
  // Date seed is stable across relaunches, windows and repeated renders.
  const pick=((Math.imul(day,0x45d9f3b)^Math.imul(day+13,0x85ebca6b))>>>0)
  return pool[(pick+state.offset)%pool.length]
}
export function blankLocal(){
  return {version:1,rev:0,clock:null,card:null,stats:{minutes:0,rounds:0,days:0},days:{},
    favorites:[],heroes:[],templates:[],stars:[],looks:[],badges:{},visits:[],artStyles:[],offset:0,lastTalk:0,cover:null}
}
export const medalList=[
  ['entry','初次报到','打开值班室'],['first','写完这行就睡','完成一次专注'],['return','糯糯不哭','从值班室打开失败会话'],
  ['answer','信号已接通','从值班室前往待确认会话并观察到请求结束'],['four','四人到齐','使用四位单人角色'],
  ['two','像素旅人','体验两种画风'],['hour','专注一小时','累计专注 60 分钟'],['week','一周同行','在七个不同日期完成专注'],
  ['morning','晨光序曲','早上 6 至 12 点完成专注'],['three','三连音','一天完成三次专注'],
  ['long','耐心校对','完成至少 50 分钟专注'],['ten','十页手帐','完成十次专注'],
  ['break','幕间茶歇','完成一次计时休息'],['like','星星入袋','收藏一张表情'],['five','五色星图','收藏五张不同表情'],
  ['prompt','开工暗号','插入一次提示词'],['write','台词作家','保存自己的提示词'],
  ['look','私人订制','保存第一套搭配'],['team','合影留念','选择四人合照模式'],['photo','今日留影','生成一张纪念卡']
]
export function earn(state,id,now=Date.now()){
  if(!state.badges[id])state.badges[id]=now
}
export function observeLook(s,ch,kind,now){
  if(!s.visits.includes(ch))s.visits.push(ch)
  if(!s.artStyles.includes(kind))s.artStyles.push(kind)
  if(solo.every(c=>s.visits.includes(c)))earn(s,'four',now)
  if(ch==='quartet')earn(s,'team',now)
  if(s.artStyles.length===styles.length)earn(s,'two',now)
}
export function toggleStar(s,key,value,limit=500){
  if(s[key].includes(value))s[key]=s[key].filter(x=>x!==value)
  else if(s[key].length<limit)s[key].push(value)
}
export function clearLocal(s,section){
  const fields={focus:['stats','days','card','clock'],favorites:['favorites','heroes','offset','cover'],templates:['templates','stars'],looks:['looks'],badges:['badges','visits','artStyles']}[section]
  if(!fields)throw Error('未知类别')
  const empty=blankLocal()
  for(const field of fields)s[field]=empty[field]
}
export function trimDays(s,now){
  const cutoff=dayKey(now,-89)
  for(const day of Object.keys(s.days))if(day<cutoff)delete s.days[day]
}
export function remaining(timer,now=Date.now()){
  return !timer?0:Math.max(0,timer.paused?timer.left:timer.end-now)
}
export function displayTime(ms){
  const n=Math.ceil(ms/1000)
  return [Math.floor(n/60),n%60].map(n=>String(n).padStart(2,'0')).join(':')
}
export function clockAction(s,op,now=Date.now(),arg={},collect=true){
  const a=s.clock
  if(a&&!a.paused&&a.end<=now){
    s.clock=null
    if(a.type==='rest'){
      if(collect)earn(s,'break',now)
      return 'rested'
    }
    const date=dayKey(a.end)
    const day=s.days[date]||{minutes:0,rounds:0}
    if(!day.rounds)s.stats.days++
    day.minutes+=a.work;day.rounds++
    s.stats.minutes+=a.work;s.stats.rounds++
    s.days[date]=day
    if(collect){
      earn(s,'first',now)
      if(day.rounds>=3)earn(s,'three',now)
      if(a.work>=50)earn(s,'long',now)
      if(s.stats.minutes>=60)earn(s,'hour',now)
      if(s.stats.days>=7)earn(s,'week',now)
      if(s.stats.rounds>=10)earn(s,'ten',now)
      if(period(new Date(a.end).getHours())==='morning')earn(s,'morning',now)
    }
    s.card={date,work:a.work,rest:a.rest,hero:a.hero,minutes:day.minutes,rounds:day.rounds,id:a.id,offered:true}
    trimDays(s,now)
    return 'completed'
  }
  if(op==='start'&&!a){
    const {work,rest,hero}=arg
    if(!Number.isInteger(work)||work<5||work>120||!Number.isInteger(rest)||rest<1||rest>30||!solo.includes(hero))throw Error('时间或角色无效')
    s.clock={id:now,type:'work',work,rest,hero,end:now+60000*work,paused:false}
    if(s.card)s.card.offered=false
    return 'started'
  }
  if(!a&&s.card?.offered&&['rest','skip'].includes(op)&&s.card.id===arg.id){
    s.card.offered=false
    if(op==='rest')s.clock={id:now,type:'rest',hero:s.card.hero,rest:s.card.rest,work:s.card.work,end:now+60000*s.card.rest,paused:false}
    return op
  }
  if(!a||arg.id!==a.id)return false
  if(op==='pause'&&!a.paused){a.left=remaining(a,now);a.paused=true;return op}
  if(op==='resume'&&a.paused){a.end=now+a.left;a.paused=false;return op}
  if(op==='stop'){s.clock=null;return op}
  return false
}
export function rowsFor(list,workspaces,status,starts,now=Date.now()){
  const order={ask:0,oops:1,typing:2,mail:3}
  const groups=new Map(),archived=new Set(workspaces.archivedSessionIds||[])
  for(const w of workspaces.items||[])for(const key of w.sessionIds||[])groups.set(key,w)
  const result=[],active=new Set()
  for(const id of new Set(list.ids||[])){
    const row=list.byId[id],flags=status.get(id)
    if(!row||archived.has(id)||['subagent','side'].includes(row.origin)||row.blank&&!flags?.running&&!flags?.pendingInteraction)continue
    const running=flags?.running??row.running
    if(running){active.add(id);if(!starts.has(id))starts.set(id,now)}
    const type=flags?.pendingInteraction?'ask':flags?.completionFailed&&flags.completionUnread?'oops':running?'typing':flags?.completionUnread?'mail':null
    if(!type)continue
    const w=groups.get(id)
    result.push({id,type,title:row.displayTitle||row.title||'未命名会话',updatedAt:row.updatedAt,workspace:w?.workspaceId||'-',
      label:w?.title||w?.name||w?.path?.split(/[\\/]/).pop()||'未分组',start:running?starts.get(id):null})
  }
  for(const id of starts.keys())if(!active.has(id))starts.delete(id)
  return result.sort((a,b)=>order[a.type]-order[b.type]||b.updatedAt-a.updatedAt)
}
export function transitions(before,after){
  const previous=new Map(before.map(r=>[r.id,r.type]))
  return after.filter(r=>r.type!=='typing'&&previous.get(r.id)!==r.type)
}
export function insertTemplate(actions,span,text){
  if(!actions||!span||!text.trim())return false
  try{return actions.insertText(text,{...span,start:span.end})===true}catch{return false}
}
