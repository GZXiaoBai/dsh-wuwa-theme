import {rowsFor,transitions,clockAction,trimDays,dayKey,earn,observeLook} from './model.js'
export function signal(initial){
  let value=initial
  const handlers=new Set()
  return {get:()=>value,set(v){value=v;for(const fn of handlers)fn()},subscribe(fn){handlers.add(fn);return ()=>handlers.delete(fn)}}
}
export function dutyRuntime(ctx,local,options,env){
  const sessions=ctx.sessions.list,workspaces=ctx.workspaces.list,status=ctx.uiSession.sessionStatus
  const queue=signal([]),notice=signal(null),calendar=signal(dayKey()),tab=signal('desk')
  const starts=new Map(),waiting=new Map(),pending=new Map(),clockError=signal('')
  const mark=id=>{if(options().collect)local.update(s=>{if(s.badges[id])return false;earn(s,id)}).catch(()=>{})}
  let closed=false,baseline=false,groupTimer,fadeTimer,deadline,dayTimer,attempt,started=false
  const lastSeen=new Map()
  function announce(kind,msg){
    if(closed)return
    clearTimeout(fadeTimer)
    notice.set({kind,msg})
    fadeTimer=setTimeout(()=>notice.set(null),8500)
  }
  function deliver(){
    groupTimer=null
    const opt=options()
    if(!opt.room){pending.clear();return}
    const rows=queue.get().filter(row=>pending.get(row.id)===row.type&&opt.alerts!=='off'&&
      (row.type!=='mail'||opt.alerts==='all'&&!focused(local.get(),opt)))
    pending.clear()
    if(!rows.length)return
    const n=rows.length
    const lead=rows[0].type
    announce(lead,n===1?({ask:'有会话等你确认',oops:'有一项任务失败',mail:'收到一条新结果'})[lead]:n+' 个会话有更新')
  }
  function scan(){
    if(closed)return
    const list=sessions.getSnapshot(),ws=workspaces.getSnapshot(),map=status.getSnapshot()
    const now=Date.now()
    const next=rowsFor(list,ws,map,starts,now)
    if(baseline){
      for(const [id,old] of waiting){
        if(!list.ids.includes(id)||ws.archivedSessionIds?.includes(id)){waiting.delete(id);continue}
        if(map.get(id)?.pendingInteraction!==old){
          if(map.has(id)&&!map.get(id).pendingInteraction)mark('answer')
          waiting.delete(id)
        }
      }
      for(const row of transitions(queue.get(),next)){
        const sig=row.id+'|'+row.type
        if(now-(lastSeen.get(sig)||0)<1200)continue
        lastSeen.set(sig,now)
        pending.set(row.id,row.type)
      }
      for(const [key,t] of lastSeen)if(now-t>60000)lastSeen.delete(key)
      if(pending.size&&!groupTimer)groupTimer=setTimeout(deliver,500)
    }
    if(list.phase==='ready'&&ws.phase==='ready')baseline=true
    const prev=queue.get()
    if(prev.length!==next.length||prev.some((p,i)=>Object.keys(p).some(k=>p[k]!==next[i][k])))queue.set(next)
  }
  function open(id){
    scan()
    const row=queue.get().find(r=>r.id===id)
    if(!row)return false
    try{
      const request=status.getSnapshot().get(id)?.pendingInteraction
      ctx.uiWorkspace.openSession(id)
      if(row.type==='oops')mark('return')
      if(request)waiting.set(id,request)
      return true
    }catch{return false}
  }
  function navigate(page='desk'){tab.set(page);ctx.layout.selectPanel('phoebe-duty')}
  function timer(op,arg={}){
    const {collect,journal,style}=options()
    let photoAdded=false
    return local.update((s,save)=>clockAction(s,op,Date.now(),{...arg,style,journal},collect,photo=>{
      save(photo)
      photoAdded=true
    }))
      .then(result=>{
        if(closed)return false
        if(clockError.get())clockError.set('')
        if(result==='completed'&&options().clock){
          const saved=local.get().temporary?'专注完成，相片仅保存在本窗口':'专注完成，西西收好相片了'
          announce('done',photoAdded&&options().journal?saved:'专注完成，查看纪念卡')
        }
        if(result==='rested'&&options().clock)announce('done','休息结束，自由安排下一步')
        return result
      }).catch(()=>{
        if(!closed){
          clockError.set('计时状态未保存，请检查本机空间后重试。')
          announce('oops','计时状态保存失败，请重试')
        }
        return false
      })
  }
  function rearm(){
    clearTimeout(deadline)
    const a=local.get().clock
    if(!closed&&a&&!a.paused)deadline=setTimeout(()=>timer('settle'),Math.max(1,a.end-Date.now()+5))
  }
  function rollover(){
    if(closed)return
    const day=dayKey()
    if(day!==calendar.get()){calendar.set(day);local.update(s=>trimDays(s,Date.now())).catch(()=>{})}
    clearTimeout(dayTimer)
    const d=new Date();d.setHours(24,0,0,30)
    dayTimer=setTimeout(rollover,Math.max(10,+d-Date.now()))
  }
  function wake(){
    if(env.document.hidden||closed)return
    local.refresh();rollover();rearm()
  }
  const disposers=[]
  function start(){
    if(started)return
    started=true
    for(const source of [sessions,workspaces,status])disposers.push(source.subscribe(scan))
    disposers.push(local.subscribe(rearm))
    env.document.addEventListener('visibilitychange',wake)
    env.addEventListener('pageshow',wake)
    scan();rollover();rearm()
    return ()=>{
      closed=true
      for(const cancel of disposers)cancel()
      for(const handle of [deadline,groupTimer,fadeTimer,dayTimer])clearTimeout(handle)
      env.document.removeEventListener('visibilitychange',wake)
      env.removeEventListener('pageshow',wake)
      waiting.clear();starts.clear();pending.clear();lastSeen.clear()
    }
  }
  function record(ch,kind){
    const s=local.get()
    if(!s.loaded||!options().collect)return
    const k=ch+kind
    if(attempt===k)return
    if(s.visits.includes(ch)&&s.artStyles.includes(kind)){attempt=k;return}
    attempt=k
    local.update(state=>observeLook(state,ch,kind,Date.now())).catch(()=>{attempt=null})
  }
  return {start,queue,tab,notice,calendar,clockError,mark,announce,navigate,open,timer,record}
}
export function focused(s,opt){return !!(opt.clock&&s.clock?.type==='work'&&!s.clock.paused)}
