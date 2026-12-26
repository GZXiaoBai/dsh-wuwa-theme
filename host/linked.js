import {spawn} from 'node:child_process'
import {cast,styles} from '../catalog.js'
import {childEnv,materialize,supported} from './runtime.js'

const sizes=['small','normal','large']
const states=['idle','typing','ask','mail','oops']
function exact(value,keys){
  return value!=null&&typeof value==='object'&&!Array.isArray(value)&&
    Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k))
}
export function validateState(s){
  if(!exact(s,['character','style','size','quiet','dark','status','clock'])||
    !cast.includes(s.character)||!styles.includes(s.style)||!sizes.includes(s.size)||
    typeof s.quiet!=='boolean'||typeof s.dark!=='boolean'||!states.includes(s.status))return false
  const c=s.clock
  return c===null||(exact(c,['type','paused','left','end'])&&['work','rest'].includes(c.type)&&
    typeof c.paused==='boolean'&&Number.isSafeInteger(c.left)&&Number.isSafeInteger(c.end)&&
    (c.paused?c.end===0&&c.left>=0&&c.left<=7200000:c.left===0&&c.end>0&&c.end<4102444800000))
}
export function actionAllowed(event){
  if(event?.type!=='action')return false
  const vals={character:cast,style:styles,size:sizes}
  if(Object.hasOwn(vals,event.op))return exact(event,['type','op','value'])&&vals[event.op].includes(event.value)
  return exact(event,['type','op'])&&['pause','resume','desk','focus','birds'].includes(event.op)
}
export function desktopPeer(peer,proc=process){
  return proc.connected===true&&/[\\/]dsh-desktop-host[\\/]lib[\\/]index\.js$/i.test(proc.argv[1]||'')&&
    peer?.principal?.kind==='owner'&&peer.signal?.aborted===false&&
    peer.ctx?.fiber?.parent?.fiber?.runtime?.name==='host-authentication-desktop'
}
export function launch(bundle){
  // WinExe has no console. Let the GUI control first-show visibility.
  return spawn(bundle.binary,['--dsh-linked'],{cwd:bundle.dir,env:childEnv(),
    shell:false,stdio:['pipe','pipe','ignore']})
}

// One linked application per DSH host, even when multiple renderers are
// subscribed. A second window waits for ownership instead of duplicating pets.
export class PetHost{
  constructor({prepare=materialize,run=launch,platform=process.platform,arch=process.arch,
      heartbeat=18000,lease=65000,timeout=16000}={}){
    Object.assign(this,{prepare,run,platform,arch,heartbeat,lease,timeout})
    this.clean=Promise.resolve()
  }
  alive(s){return this.current===s&&!s.closing&&!this.disposed}
  touch(s,delay=this.lease){
    clearTimeout(s.expiry)
    s.expiry=setTimeout(()=>{if(this.current===s)this.end(s)},delay)
    s.expiry.unref?.()
  }
  end(s){
    if(!s)return this.clean
    if(s.closing)return s.closing
    clearTimeout(s.expiry);clearTimeout(s.startup)
    if(this.current===s)this.current=null
    s.resolve?.({error:s.error||'closed'})
    for(const done of s.acks.values())done({error:s.error||'closed'})
    s.acks.clear()
    s.waiter?.({error:s.error||'closed'})
    s.closing=this.clean=(async()=>{
      await s.launching
      if(s.child&&!s.exited){
        const killer=setTimeout(()=>{if(!s.exited)s.child.kill('SIGKILL')},2000)
        try{s.child.stdin.end('{"type":"stop"}\n')}catch{}
        await s.exit
        clearTimeout(killer)
      }
      await s.bundle?.remove()
    })().catch(()=>{})
    return s.closing
  }
  post(s,event){
    if(!this.alive(s))return
    if(s.waiter)s.waiter({event})
    else if(s.events.length<16)s.events.push(event)
  }
  fail(s,reason){
    if(!this.alive(s))return
    s.error=reason
    this.end(s)
  }
  receive(s,msg){
    if(!this.alive(s))return
    if(msg?.type==='ready'&&msg.v===1&&!s.started){
      clearTimeout(s.startup);s.started=true;s.resolve({ready:true})
    }else if(msg?.type==='ack'&&s.acks.has(msg.seq)){
      s.ackSeq=msg.seq
      s.acks.get(msg.seq)({linked:true,seq:msg.seq});s.acks.delete(msg.seq)
    }else if(msg?.type==='quit'){
      // A menu quit may race the OS exit. Keep a short-lived notification
      // until the in-flight renderer request has observed it.
      this.quit={client:s.client,until:Date.now()+this.lease}
      this.post(s,{type:'quit'})
      this.fail(s,'quit')
    }else if(s.started&&actionAllowed(msg)){
      // Guard a delayed click against applying to a later focus round.
      this.post(s,['pause','resume'].includes(msg.op)?{...msg,ackSeq:s.ackSeq}:msg)
    }
  }
  async boot(s,previous){
    try{
      await previous
      if(!this.alive(s))return
      s.bundle=await this.prepare(this.platform,this.arch)
      if(!this.alive(s))return
      const child=s.child=this.run(s.bundle)
      s.exit=new Promise(resolve=>child.once('close',()=>{
        s.exited=true;resolve()
        this.fail(s,'exited')
      }))
      child.on('error',()=>this.fail(s,'launch'))
      child.stdin.on('error',()=>this.fail(s,'pipe'))
      child.stdout.on('error',()=>this.fail(s,'pipe'))
      let pending=''
      child.stdout.setEncoding('utf8')
      child.stdout.on('data',chunk=>{
        if(!this.alive(s))return
        pending+=chunk
        let pos
        while((pos=pending.indexOf('\n'))>=0){
          if(pos>4096)return this.fail(s,'protocol')
          const line=pending.slice(0,pos);pending=pending.slice(pos+1)
          try{this.receive(s,JSON.parse(line))}catch{return this.fail(s,'protocol')}
        }
        if(pending.length>4096)this.fail(s,'protocol')
      })
    }catch{this.fail(s,s.bundle?'launch':'package')}
  }
  async handle(method,payload,signal){
    if(this.disposed||signal?.aborted)return {error:'closed'}
    if(!supported(this.platform,this.arch))return {error:'unsupported'}
    if(!exact(payload,method==='sync'?['client','state']:['client'])||
        typeof payload.client!=='string'||!/^[-a-zA-Z0-9]{16,64}$/.test(payload.client))return {error:'invalid'}
    const {client,state}=payload
    if(this.quit?.client===client&&Date.now()<this.quit.until)return {error:'quit'}
    let s=this.current
    if(s&&s.client!==client)return {error:'follower'}
    if(method==='sync'){
      if(!validateState(state))return {error:'invalid'}
      const first=!s
      if(first){
        s=this.current={client,seq:0,acks:new Map(),events:[]}
        s.ready=new Promise(r=>{s.resolve=r})
        s.startup=setTimeout(()=>this.fail(s,'timeout'),this.timeout)
        s.launching=this.boot(s,this.clean)
      }
      // Closing the renderer during first launch must also release its
      // pending stage, rather than parking a hidden process until expiry.
      const abort=()=>{if(this.alive(s))this.fail(s,'aborted')}
      if(first)signal?.addEventListener('abort',abort,{once:true})
      try{return await this.sendState(s,state,signal)}
      finally{if(first)signal?.removeEventListener('abort',abort)}
    }
    if(!s)return {error:'closed'}
    if(method==='stop'){await this.end(s);return {stopped:true}}
    if(!s.started)return {error:'starting'}
    if(method==='recover'){s.child.stdin.write('{"type":"recover"}\n');return {ok:true}}
    if(method!=='next')return {error:'invalid'}
    this.touch(s)
    if(s.events.length)return {event:s.events.shift()}
    if(s.waiter)return {error:'busy'}
    return new Promise(resolve=>{
      const abort=()=>{
        if(this.alive(s))this.touch(s,Math.min(this.lease,2400))
        done({error:'aborted'})
      }
      const done=value=>{
        clearTimeout(heartbeat)
        signal?.removeEventListener('abort',abort)
        s.waiter=null;resolve(value)
      }
      const heartbeat=setTimeout(()=>done({event:null}),this.heartbeat)
      signal?.addEventListener('abort',abort,{once:true})
      s.waiter=done
    })
  }
  async sendState(s,state,signal){
      this.touch(s)
      const ready=await s.ready
      if(!this.alive(s))return {error:s.error||ready.error||'closed'}
      if(signal?.aborted)return {error:'aborted'}
      if(s.acks.size>=4)return {error:'busy'}
      const seq=++s.seq
      return new Promise(resolve=>{
        const timeout=setTimeout(()=>this.fail(s,'timeout'),this.timeout)
        s.acks.set(seq,v=>{clearTimeout(timeout);resolve(v)})
        s.child.stdin.write(JSON.stringify({type:'state',v:1,seq,...state})+'\n')
      })
  }
  dispose(){this.disposed=true;return this.end(this.current)}
}
export function attachHost(ctx){
  const host=new PetHost()
  ctx.effect(()=>()=>host.dispose())
  ctx.connection.rpc.handle('/quintet-pet',async(method,payload,signal,peer)=>{
    if(!desktopPeer(peer))return {ok:false,error:{code:'quintet/forbidden',message:'Desktop required',details:{}}}
    try{return {ok:true,value:await host.handle(method,payload,signal)}}
    catch{return {ok:true,value:{error:'unavailable'}}}
  })
}
