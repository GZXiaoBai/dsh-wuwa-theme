import {signal} from './runtime.js'
import {cast,styles} from '../../catalog.js'
// Nothing project-specific crosses the native boundary. Recreate this
// value explicitly rather than serializing a queue row or the local store.
export function petSnapshot(p,s,rows,dark){
  const a=p.clock?s.clock:null
  return {
    character:p.character,style:p.style,size:p.systemSize==='auto'?p.portraitSize:p.systemSize,
    status:p.reactions?(rows[0]?.type||'idle'):'idle',
    quiet:!!(p.systemQuiet||!p.dialogue||p.density==='quiet'||p.alerts==='off'),
    dark:!!dark,
    clock:a?{type:a.type,paused:!!a.paused,end:a.paused?0:a.end,left:a.paused?a.left:0}:null
  }
}

export function systemBridge(ctx,env,settings,subscribe,options,effective,local,duty,commit){
  const desktop=env.location?.protocol==='dsh-app:'&&env.location.hostname==='app'&&!!ctx.connection?.rpc
  const link=signal({phase:desktop?'off':'unsupported'})
  let stopped=false,run=null,attempts=0,suspended=false,timer,queued=false
  const active=r=>!stopped&&run===r
  function request(r,method,data={},timeout=25000){
    return ctx.connection.rpc.call('/quintet-pet',method,{client:r.id,...data},
      method==='stop'?AbortSignal.timeout(4500):AbortSignal.any([r.abort.signal,AbortSignal.timeout(timeout)]))
     .then(result=>result?.ok?result.value:{error:'denied'})
  }
  function end(){
    clearTimeout(timer);timer=null
    const old=run;run=null
    if(!old)return
    old.abort.abort()
    if(!old.follower)request(old,'stop').catch(()=>{})
  }
  function snapshot(){
    const s=local.get(),p=effective(options(),s)
    return petSnapshot(p,s,duty.queue.get(),ctx.theme.getTheme?.().active?.colorScheme==='dark')
  }
  function failure(r,reason){
    if(!active(r))return
    r.follower=reason==='follower'
    end()
    if(reason==='quit'){
      suspended=true
      link.set({phase:'off'})
      commit('systemPet',false).then(ok=>{if(!ok&&!stopped)link.set({phase:'error',reason:'config'})})
      return
    }
    if(reason==='follower'){
      link.set({phase:'follower'});timer=setTimeout(()=>{timer=null;schedule()},12000)
      return
    }
    const retry=['exited','closed','aborted','transport','busy','pipe'].includes(reason)&&attempts++<2
    suspended=!retry
    link.set({phase:'error',reason,retry})
    if(retry)timer=setTimeout(()=>{timer=null;schedule()},1500*attempts)
  }
  async function action(r,event){
    const {op,value}=event
    if(event.type==='quit'){failure(r,'quit');return}
    const p=options()
    if(op==='desk'||op==='focus'||op==='birds'){
      if(p.room&&(op!=='focus'||p.clock)&&(op!=='birds'||p.journal))duty.navigate(op)
      return
    }
    if(op==='pause'||op==='resume'){
      const a=local.get().clock
      if(event.ackSeq===r.lastAckSeq&&a&&a.id===r.clockId&&a.paused===(op==='resume'))await duty.timer(op,{id:a.id})
      return
    }
    let patch
    if(op==='character'&&cast.includes(value))patch={character:value,rotation:'fixed'}
    if(op==='style'&&styles.includes(value))patch={style:value}
    if(op==='size'&&['small','normal','large'].includes(value))patch={systemSize:value}
    if(!patch)return
    if(!settings().writable||!await commit('patch',patch)){
      if(active(r))duty.announce('oops','桌宠设置未保存，已沿用当前主题')
    }
    if(active(r)){r.last=null;schedule()}
  }
  async function watch(r){
    while(active(r)){
      const reply=await request(r,'next',{},34000)
      if(!active(r))return
      if(reply.error){failure(r,reply.error);return}
      if(reply.event)await action(r,reply.event)
    }
  }
  async function flush(r){
    if(r.busy)return
    r.busy=true
    try{
      while(active(r)){
        const state=snapshot(),key=JSON.stringify(state)
        const clockId=local.get().clock?.id
        if(key===r.last&&clockId===r.clockId)break
        const reply=await request(r,'sync',{state},38000)
        if(!active(r))return
        if(!reply.linked){failure(r,reply.error||'transport');return}
        r.last=key;r.clockId=clockId;r.lastAckSeq=reply.seq
        link.set({phase:'linked',state,seq:reply.seq})
        if(!r.listening){
          r.listening=true
          watch(r).catch(()=>failure(r,'transport'))
        }
      }
    }catch{failure(r,'transport')}
    finally{r.busy=false}
  }
  function sync(){
    queued=false
    if(stopped||!desktop)return
    const config=settings()
    if(!config.value&&config.status!=='ready')return
    if(!options().systemPet){
      end();attempts=0;suspended=false
      if(link.get().phase!=='off')link.set({phase:'off'})
      return
    }
    if(!local.get().loaded||timer||suspended)return
    if(!run){
      run={id:env.crypto.randomUUID(),abort:new AbortController()}
      link.set({phase:'starting'})
    }
    void flush(run)
  }
  function schedule(){
    if(stopped||queued||!desktop)return
    queued=true;queueMicrotask(sync)
  }
  function start(){
    if(!desktop)return ()=>{}
    const off=[subscribe(schedule),local.subscribe(schedule),duty.queue.subscribe(schedule),duty.calendar.subscribe(schedule),
      ctx.on('theme/change',schedule)]
    const hide=()=>{suspended=true;end()}
    const show=()=>{suspended=false;schedule()}
    env.addEventListener('pagehide',hide)
    env.addEventListener('pageshow',show)
    schedule()
    return ()=>{
      stopped=true
      for(const drop of off)drop?.()
      env.removeEventListener('pagehide',hide)
      env.removeEventListener('pageshow',show)
      end()
    }
  }
  function retry(){end();attempts=0;suspended=false;schedule()}
  async function recover(){
    const r=run
    if(!r)return false
    try{return (await request(r,'recover')).ok===true}catch{return false}
  }
  return {link,start,retry,recover,desktop}
}
